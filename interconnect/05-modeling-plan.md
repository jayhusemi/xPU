# Engineering plan: a scalable C++ interconnect model for xPU

**Design proposal, not a calibrated simulator.** Build one functional description of a workload and several interchangeable ways to assign time to it. Start with a single-threaded, deterministic C++20 library. Use detailed models only where they can change the decision. It should be possible to compare two pods with the same trace, change a single link group and explain which dependency changed the time to the next token.

## 1. Define the experiment before the devices

The first end-to-end experiment is the field guide's 64-rank reduction. The second is a mixture-of-experts (MoE) dispatch/combine with a skewed traffic matrix. The third is checkpoint replication during training, followed by a site failover. They expose three different bottlenecks: shared injection, tail latency and sustained service under disturbance.

Design inputs as four independently versioned records:

- **Workload:** a directed acyclic graph (DAG) of compute, memory, point-to-point, collective, wait and checkpoint operations. Record producer, consumers, stream, ranks, tensor shape, dtype, bytes, reduction operator, data version and dependencies. Use a synthetic generator first, then import [Chakra execution traces](https://astra-sim.github.io/astra-sim-docs/getting-started/argument-workload-config.html). Do not use observed communication durations as both input delays and validation targets.
- **Placement:** rank → site → pod → host → device → die → tile; buffer → memory tier/bank/home; communication queue → NIC and rail. Allow many ranks to share a port. Keep logical group membership independent of physical placement.
- **Machine:** nested templates of endpoints, directed links, switches, queues, memory ports, copy engines, reduction engines and shared capacity constraints. Each instance has a unique physical resource ID. Protocol capabilities are attached to endpoints and traversable paths, not inferred from the vendor name.
- **Run policy:** functional data mode, fidelity per domain, collective algorithm, routing, arbitration, retry and failure policies, RNG seed and output sampling interval. Record the source URL or measurement ID, scope, units, direction, firmware, uncertainty and provenance (`specified`, `measured`, `derived`, `assumed`) of every calibrated parameter. Refuse missing mandatory values; an unknown latency is not zero.

Keep product dossiers separate from executable profiles. A profile may cite a product, but cannot silently turn a vendor's aggregate rate into the capacity of every edge. Save the resolved input, schema version, code revision, compiler settings and seed alongside each output.

## 2. Functional layer: decide what must happen

The functional layer owns data, permissions, membership, ordering, side effects and completion rules. It does not know that a link is 800 Gb/s. The timing layer receives **eligible** units of work and returns events. It cannot make a write visible just because its first byte was injected.

**Two data modes.** In reference mode keep small byte arrays, exact integer reductions, address ranges and versions. Check floating-point reductions against the chosen order and tolerance. In large mode keep `(tensor, version, range, contributing ranks)` metadata, using intervals or compact group descriptors. Model multicast as a shared immutable source with multiple destination commits. A checksum alone cannot validate a reduction. A summary run cannot verify arbitrary arithmetic or data races; require an explicit reduction tree or a deterministic reference case.

**Completion contract.** Separate submission, local buffer reuse, remote placement, visibility under the selected memory model, delivery notification and durable storage. An operation can emit several of these, but exactly one terminal success or failure. The dependent op specifies which milestone it consumes. A posted PCIe write has no ordinary read-like completion; if observability is required, add the appropriate ordering operation. For RDMA, do not equate a sender completion with remote GPU synchronization. For a checkpoint use acknowledgment of the configured persistence boundary.

**Lowering rules:**

1. Validate source and destination capabilities, address ranges, group agreement and the dependency graph. Reject unsupported atomics, coherence modes and unreachable peers rather than silently replacing them with copies. If staging is allowed, expand it into explicit copies and buffers.
2. Lower a collective into a **lazy** generator of per-rank chunks, reduction tasks and dependencies. Provide ring, binary tree, hierarchical and variable-length all-to-all schedules. Use actual uneven shard sizes; handle zero bytes, one rank and non-power-of-two groups. Do not count a captured collective twice if the trace already expands its sends.
3. Translate a transfer into protocol work. A read creates a small request, target service and a response. A write may create a separate acknowledgment. A coherence miss may branch to a home lookup, snoops, acknowledgments and a dirty owner. A network reduction consumes switch state until the required operands arrive.
4. Assign each unit a route and resource demands. Inject when dependencies and admission constraints hold. On delivery, validate sequence, suppress duplicates where required and commit each effect once. Match retries using `(operation, fragment, attempt)` while deduplicating effects by logical operation and fragment. Fail ambiguous non-idempotent operations unless the chosen protocol resolves them.
5. Release dependents only on the requested milestone. New operations can be generated by responses; they are not extra work precharged to the original link.

**Example across all four domains.** A completed tile writes a shard to local SRAM. A DMA reads it through the NoC, then a local peer reduce-scatter uses a scale-up switch. The NIC reads the reduced shard over its actual attachment path and sends it through the scale-out fabric. A border gateway forwards the subset assigned to the second site over a leased circuit. The receiving NIC writes memory; the remote kernel waits for visibility. Decompose each leg into resources, but if the gateway is cut-through, pipeline chunks instead of forcing whole-tensor storage there. A locally satisfied read traverses none of the external domains.

## 3. C++20 boundaries

Suggested targets: `xpu_core` (IDs, checked units, event queue, deterministic RNG), `xpu_semantics` (buffers, protocol rules and collectives), `xpu_fabric` (topology, routes and timing backends), `xpu_trace` (input adapters and statistics), `xpu_sim` (CLI) and `xpu_tests`. Keep configuration parsing out of the hot path. Use stable IDs into arenas, immutable topology templates and per-run mutable state. The following interface sketch illustrates the seam between an eligible transfer and its timing; it is not the full workload schema.

```cpp
#include <cstdint>
#include <variant>

namespace xpu {
using Id = std::uint64_t;
struct Tick { std::uint64_t ps; };
struct Bytes { std::uint64_t value; };
enum class Kind { request, data, response, snoop, ack, credit };
struct Transfer {
    Id operation, fragment, attempt, src, dst, route, ordering_domain;
    Bytes payload, wire;
    Kind kind;
};
struct Accepted { Id ticket; };
struct Blocked { Id wakeup_resource; };
struct Rejected { Id reason; };
using Admission = std::variant<Accepted, Blocked, Rejected>;
struct Event { Tick at; Id target, ticket, generation; };
struct EventSink {
    virtual void schedule(Event) = 0;
    virtual void delivered(Id ticket, Tick at) = 0;
    virtual void failed(Id ticket, Id reason, Tick at) = 0;
    virtual void wake(Id resource, Tick at) = 0;
    virtual ~EventSink() = default;
};
struct Timing {
    virtual Admission submit(Transfer, Tick now, EventSink&) = 0;
    virtual void advance(Event, EventSink&) = 0;
    virtual ~Timing() = default;
};
} // namespace xpu
```

An accepted ticket belongs to one backend until delivery or failure. `Blocked` retains **no** partial reservation; register the producer before the next event dispatch, and retry only after a wakeup. `Rejected` is terminal. Enqueue callbacks, never recursively re-enter a producer from `submit`. Ticket generations invalidate stale finish events after a rate change or cancellation. Use type-safe wrappers for other units at the parser boundary; convert to integer ticks and bytes once. In mixed stacks `wire` is **per segment**: a gateway decapsulates and constructs a new transfer for the next framing domain.

## 4. Timing models and their error envelopes

Start with the simplest model that can falsify a design hypothesis. Expose the selected fidelity in every result.

### L0 · untimed reference

Topologically execute ready work in a stable order. Produce final data, milestone history, payload/replica counts and per-edge byte demands. Ignore resource timing. This gives the golden result for deterministic, race-free inputs. Exercise alternate legal orderings for concurrent atomics; compare allowed outcomes rather than demanding one universal order.

### L1 · analytical bounds

For an isolated transfer with payload `M`, fitted startup `α` and sustained payload rate `B`, use `T = α + M/B`. Fit slopes by size regime if the transport changes protocols. Do not also add headers and fixed per-hop delays already absorbed in an end-to-end fit. For a physical path model, add source and destination service, propagation, switch pipeline delays and serialization according to forwarding mode.

- For each directed resource `e`, a service lower bound is `demand_bytes[e] / capacity_bytes_per_second[e]`. For a cut, sum bytes crossing in the chosen direction and divide by the **usable** parallel capacity in that direction. Also compute the longest dependency path ignoring contention. Take the maximum of independent lower bounds, not their sum.
- A balanced ring all-reduce on `p` ranks, message `M` per rank and independent uniform edges costs approximately `2(p−1)α + 2(p−1)M/(pB)` without overlap between rounds or extra reduction cost. For `p=1` it costs zero. Report algorithm bandwidth `M/T` separately from normalized ring bus bandwidth `2(p−1)M/(pT)`; neither is a link counter.
- A set of `K` outstanding reads of `S` bytes at request-to-data latency `L` is capped at `K×S/L` payload bytes/s as well as by response capacity. A throughput plateau can be a tag or window limit before it is a link limit.

L1 cannot predict head-of-line blocking, tail loss, dynamic path selection or pause propagation. Use it to reject impossible numbers and to choose L2 scenarios.

### L2 · event-driven flows and queues

Default for full pods. Store a priority queue ordered by `(time_ps, delta_cycle, phase, stable_sequence)`. At the same time process resource releases and failures under a documented tie rule, then arrivals, arbitration and notifications. If a callback needs an earlier phase at that time, increment the delta cycle. Bound zero-time loops. Use absolute clock edges for rational clock ratios to avoid cumulative rounding drift. Unsigned 64-bit picoseconds cover about **213.5 days**; reject overflow or rebase long runs at quiescent checkpoints. Use checked wide arithmetic for `ceil(8 × wire_bytes × 10^12 / rate_bits_per_s)`.

For a single FIFO serializer, start at `max(ready, next_free)`, reserve through `start + serialization`, then add one-way propagation to the receiver event. Propagation does **not** hold the serializer. Full duplex uses two serializers. For store-and-forward the next hop waits for the last byte; for cut-through, model a header threshold and pace the tail so it never outruns upstream arrivals. Avoid a whole-message serialization at every cut-through hop.

For overlapping large flows, use weighted max-min sharing across shared bottlenecks. Each flow is constrained by all resources on its chosen path and any endpoint/window caps. Raise unfrozen rates in proportion to weights until a resource saturates, freeze its contributing flows, subtract their usage and repeat. Account for different wire bytes per payload byte on each segment. This is a resource-sharing approximation, not a TCP implementation.

On each start, finish, failure or cap change:

1. Advance remaining bytes to `now` at the **old** rates, preserving fractional service.
2. Update the affected flow/resource incidence graph. Include the old and new connected components on route removal or change.
3. Recompute rates only in those components, invalidate old finish tickets and schedule the next completion or policy timer. Park zero-rate flows pending a wakeup. Drain the final propagation delay separately.
4. Integrate resource utilization and queue occupancy over simulated time. If blocked work remains with no future release or timer, emit a wait-for graph and report a stall, not success.

Use FIFO packets or fluid flows for a resource, not two independent copies of its capacity. When mixing fidelity, let one arbiter own the boundary and grant service to both classes. An average-rate model on its own cannot justify p99 packet latency.

### L3 · selective protocol detail

Use a flit, packet or explicit transaction model only for selected paths or short windows. Freeze fidelity between synchronization points. Switch at an empty boundary, or checkpoint credits, buffered bytes, in-flight fragments, rate-controller state and outstanding callbacks explicitly. Replay the same offered traffic with L2 and L3, comparing both the decision and the numerical difference. If backpressure changes upstream compute, replay a closed-loop dependency graph rather than fixed injection timestamps.

## 5. Domain-specific modules

### On-chip

Implement a tiled mesh with configurable width, frequency, router pipeline, injection/ejection ports, virtual networks, virtual channels (VCs), buffers, arbitration and clock crossings. Start with deterministic dimension-order routes. L2 uses measured service curves by source/destination class. L3 models flits, input buffering, VC allocation, switch arbitration, downstream credits and delayed credit return. Track each credit as available, reserved/in flight, occupying a slot or returning. Their sum must equal configured depth.

Add explicit bank/home hashing and multicast branch points. A blocked branch may stall its siblings or use replication buffers; make that a parameter. For coherent traffic, start with a documented small directory subset (invalid/shared/modified, per-line serialization, invalidation acknowledgments, dirty forwarding). Reject unsupported CHI transactions. Do not claim full CHI conformance. Check routing **and** request/response dependency cycles before introducing adaptive routing.

Test uniform random, transpose, hot bank, weight broadcast and synchronized reduction. With 32 B/cycle, 1 GHz, one flit per cycle and no framing, 256 B serializes in 8 ns; a separate 3-cycle pipeline gives 11 ns to last byte. Halving width doubles serialization, not pipeline latency. Compare loaded saturation and fairness with [Garnet](https://www.gem5.org/documentation/general_docs/ruby/garnet-2/) or [HeteroGarnet](https://www.gem5.org/documentation/general_docs/ruby/heterogarnet/) under matched assumptions.

### Scale-up and memory attachment

Create adapters for chiplet bridges, switched PCIe DMA, CXL memory, direct peer links and switched accelerator domains. Configure directed link bundles, striping, switch cut capacity, peer reachability, tags, request/completion credits, maximum payload, ordering and optional multicast/reduction. Treat proprietary internals as black boxes with a fitted response surface indexed by bytes, path class, concurrency and operation type. Never turn an NVLink profile into a UALink profile by changing only bandwidth.

For CXL Type 3, model address interleaving, request and return queues, memory controller service and local-versus-remote placement. Extra capacity might prevent paging while worsening a cache-miss path. For switch reductions, allocate finite group contexts, fan-in queues and reduction throughput by dtype. Account for both operand ingress and result replication; specify fallback when the group cannot be offloaded.

Test unidirectional and bidirectional peer copies, dependent reads, read/write mixes, concurrent disjoint pairs, all peers targeting one accelerator and hierarchical reductions. With 64 outstanding 256 B reads and 400 ns round trip the window caps payload at **40.96 GB/s**, even on a nominally faster link.

### Scale-out

Generate rail-aware Clos and oversubscribed leaf–spine graphs. Represent NIC DMA, packet-rate limits, work and completion queues, per-priority buffers, path hashing and egress scheduling. A send and its receive must agree on the endpoint semantics. At L2, use calibrated caps by message size and active flows; at L3 select a transport-specific state machine:

- InfiniBand: service level to virtual lane mapping, per-hop credits, arbitration and a selected transport service.
- RoCEv2: queue pairs, packet sequence, receiver acknowledgments, explicit rate feedback and recovery. Model ECN marking, sender reaction delay and optional PFC thresholds, headroom and pause propagation separately.
- TCP: connection setup/reuse, congestion and receive windows, ACK clock, loss recovery and one named congestion controller. Match a [reference TCP model](https://www.nsnam.org/docs/models/singlehtml/) before interpreting loss results.
- UET or provider-specific transport: select a documented delivery mode, routing entropy and reassembly behavior. Use a fitted provider envelope if the internals are not public.

Test synchronized incast, permutation, elephant/mice coexistence, variable-size MoE all-to-all and a failed uplink. Report p50/p95/p99 flow completion by size, slowest rank per collective, ECN/pause/retransmit counters and achieved cut throughput. A 400 Gb/s egress can serialize 4,000 wire bytes in 80 ns; eight simultaneous such packets require at least 640 ns of egress service.

### Scale-across

Use site gateways and directional service paths with actual route km, optical/FEC delay, committed and burst rates, queue policy, round-trip feedback, window limits and failover events. Represent shared-risk groups so two services on one conduit can fail together. An optical system can be a calibrated delay and capacity constraint; optical waveform simulation is outside scope. Do not infer an independent path from a second service ID.

For sustained payload use `min(path_goodput, effective_window / RTT, endpoint_caps)` as a baseline. Compute startup and last-byte flight separately; a short transfer can fit entirely in the initial window. Model asynchronous checkpoints with a finite staging buffer and a durability event. A backlog grows if checkpoint bytes per interval exceed drain capacity. Compare a synchronous barrier, a hierarchical site reduction and a local-step optimizer under the same failure trace; the latter needs external convergence data.

Test delay asymmetry, temporary capacity loss, protection switchover, stale acknowledgments and an interrupted checkpoint. Verify the field guide's 50 MB bandwidth–delay product. A site producing 1 TB every 60 s cannot sustain replication at 100 Gb/s even before overhead: 16.67 GB/s offered exceeds 12.5 GB/s, growing the backlog by at least 250 GB per interval.

## 6. Scale without hiding bottlenecks

- Share topology templates and route by coordinate or next-hop group. Cache only active paths. Do not construct an all-pairs path matrix: at 65,536 endpoints a dense 8-byte entry per ordered pair would use **32 GiB** before storing any edges.
- Generate collective chunks on demand with bounded outstanding work per endpoint. Use a sparse traffic matrix for MoE and a generator for regular all-to-all. Truly dense independent traffic still has quadratic information content; sample or aggregate only with an explicit error budget.
- With `E` explicit resources, `A` live flow-to-resource incidences and `Q` queued events, aim for `O(E + A + Q)` timing state plus workload and endpoint state. A heap costs `O(log Q)` per insertion/removal. This is not a bound on the fairness solver: measure component size, solve time and stale-event fraction. Compact the heap when invalid entries dominate.
- Run independent scenarios in parallel first. Later partition by site or pod using conservative time windows bounded by minimum cross-partition delay. Exchange events in deterministic order. Co-locate zero-lookahead neighbors and any globally shared instantaneous rate solver. Never use arbitrary long synchronization periods that can advance past an incoming credit.
- Collect histograms and interval counters by default; sample detailed traces by operation ID. Stream completed nodes out of memory. Measure wall time, peak resident memory, events per simulated step and reproducibility at 8, 64, 1,024 and 65,536 ranks. These are test sizes, not demonstrated scale claims.

## 7. Calibration and release gates

**Reference ecosystem.** Reuse trace formats and cross-check outputs before adopting large dependencies. [ASTRA-sim's analytical topology](https://astra-sim.github.io/astra-network-analytical-docs/2.0/input-format/input-format.html) and [ns-3 backend](https://astra-sim.github.io/astra-sim-docs/network-backend/ns3-network-backend.html) provide distributed-AI baselines; [SimGrid](https://simgrid.org/doc/latest/Models.html) illustrates flow-model tradeoffs; [ns-3 events](https://www.nsnam.org/docs/manual/html/events.html) document a C++ event kernel. Agreement between simulators checks implementation assumptions, not silicon accuracy.

**Calibration sequence.** Measure idle one-way or round-trip delay with the measurement boundary identified. Sweep message sizes from cache lines to large tensors and fit startup and asymptotic slope separately. Sweep concurrency, direction, placement and skew to identify shared resources. Fit link and controller parameters only where identifiable; otherwise keep joint bounds. Preserve raw counters and confidence intervals. Hold out entire topologies or workload shapes, not random rows from the same sweep. Sweep uncertain values over documented ranges and report when a design ranking reverses.

**Proposed acceptance targets, not results:** exact deterministic functional checks and byte accounting; no capacity or credit violations; analytical unit tests within one tick per rounded service; on held-out measured cases target median absolute relative error ≤10% for nonzero step times and ≤20% for p99 collective time, with sample counts and confidence intervals. For near-zero timings use absolute error. If a target fails, mark the affected regime unsupported or promote it to higher fidelity. Without hardware label the profile uncalibrated.

**Delivery order and exit conditions:**

1. **Kernel and L0.** Build CMake targets, schema validation, deterministic queue, reference buffers and trace replay. Exit when a read-after-write, retry, multicast, barrier, uneven reduction and invalid topology all produce expected outcomes.
2. **L1 and the first pod.** Generate the 8 × 8 case, compare a flat and hierarchical schedule, export per-resource traffic. Exit when the guide's byte counts and times match under its assumptions, and a deliberately shared port cannot be counted eight times.
3. **L2 across all four domains.** Introduce contention, pacing, finite windows, backpressure and site events. Exit when an isolated flow accelerates after a competitor drains, a reverse-direction flow is independent on a full-duplex link, and interruption cannot acknowledge an incomplete checkpoint.
4. **Targeted L3.** Implement one NoC credit path, one tagged peer-read path and one congested NIC path. Compare the same workload against L2. Require agreement on functional results and an explanation of every material timing difference.
5. **Calibrate and scale.** Version the first measured profiles, publish errors and resource usage, run larger scenarios, then decide whether partitioned execution is necessary. Add further vendor profiles only after the relevant contract and measurements exist.

The deliverable for each experiment is a reproducible manifest, per-rank critical path, per-resource byte and time breakdown, a list of assumptions that dominate uncertainty and a counterfactual run that changes one constraint. A single bandwidth number is not an adequate simulator result.
