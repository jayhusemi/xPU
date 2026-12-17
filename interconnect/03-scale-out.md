# AI scale-out networks: from accelerator memory to the last rank

December 16, 2026 · 28 product and family reports

An eight-GPU machine can have 3.2 Tb/s of scale-out connectivity through eight dedicated InfiniBand links, sixteen RoCE links, or a pool of cloud network interfaces shared with IP traffic. Those machines have different answers to a practical question: **when seven GPUs have finished sending, what is holding up the eighth?** It could be one congested receiver, a poorly placed network adapter, a delayed retransmission, or traffic from an unrelated checkpoint.

This book follows data beyond the local accelerator fabric. The unit of comparison changes deliberately: a switch chip determines the possible topology, an adapter determines what the host can inject, and a cloud instance determines what the application can actually use. A product and a system containing that product are two views of the same path. Their rates do not add. Regions identify the vendor or development base, not where equipment is manufactured or service capacity is available.

## Reading the numbers and the protocols

**Count bandwidth at a boundary.** Unless marked otherwise, physical link rates below are nominal decimal bits per second in one direction. A 400 Gb/s link carries at most 50 GB/s before overhead; a 1 GB transfer takes at least 20 ms on that link. A 64 × 800 Gb/s switch has 51.2 Tb/s of one-way port capacity, or 102.4 Tb/s if transmit and receive are added. With 32 ports down and 32 up, only 25.6 Tb/s can leave the leaf toward the spines. Count logical ports, optical modules and independent failure domains separately. Cloud maxima retain the provider's stated scope.

**Separate the memory operation from the wire protocol.** Remote direct memory access (RDMA) lets a network interface move data to or from registered memory. It does not establish that the memory is on a GPU, that the path avoids a CPU root complex, or that every rank can transfer at line rate at once.

- **InfiniBand** combines a managed fabric, link credits and native RDMA. Adaptive routing can redistribute load; supported reductions can also change how many bytes cross a cut. Neither mechanism increases the speed of a congested final port.
- **RoCEv2** carries InfiniBand transport over UDP/IP on Ethernet. Equal-cost multipath (ECMP) commonly hashes flows onto paths. Explicit Congestion Notification (ECN) marks packets to trigger end-to-end feedback; Priority Flow Control (PFC) pauses a priority on one link. They operate over different distances and timescales. A paused priority can delay unrelated senders. [NVIDIA's RoCE guide](https://docs.nvidia.com/doca/sdk/rdma-over-converged-ethernet.pdf) and [Cumulus configuration guide](https://docs.nvidia.com/networking-ethernet-software/cumulus-linux-59/Layer-1-and-Switch-Ports/Quality-of-Service/RDMA-over-Converged-Ethernet-RoCE/) describe the wire format and deployment choices.
- **Ultra Ethernet** is the specification family from the Ultra Ethernet Consortium (UEC); **UET** is its transport. [Specification 1.1](https://ultraethernet.org/wp-content/uploads/sites/20/2026/10/UE-Specification-1.1.pdf) defines, among other modes, reliable unordered delivery with duplicate suppression. It distinguishes network-signal-based congestion control from receiver-controlled admission. Optional packet trimming forwards a short congestion indication in place of a full packet; the missing payload still needs recovery. Packet spraying alone proves none of these semantics.
- **TCP/IP** can carry an ordinary socket stream, an optimized GPU payload path, or RDMA through iWARP. TCP preserves byte order within each connection, so a missing range can block delivery of later bytes on that stream. Compare the number of streams, CPU work and memory copies, not just the protocol name. [TCP specification](https://www.rfc-editor.org/rfc/rfc9293.html) · [RDMA over TCP applicability](https://www.rfc-editor.org/rfc/rfc5045.html).

**Read the evidence literally.** An operating guide establishes a configurable path; a product brief describes a design; a volume-shipment statement is stronger evidence of supply. A vendor demonstration is not a fleet-wide performance distribution. The validation exercises below are proposed experiments, not measurements made for this book.

## InfiniBand switches and the accelerator endpoint

### NVIDIA — Quantum-2 QM9700 (United States)

The QM9700 can combine contributions to a reduction inside the network before they compete for the same uplink.

NVIDIA's [QM97XX manual](https://docs.nvidia.com/networking/display/qm97xx-1u-ndr-400gbps-infiniband-switch-systems-user-manual.pdf) lists mass-production QM9700 configurations with 64 NDR 400 Gb/s ports in 32 OSFP cages. The 1U switch provides 25.6 Tb/s per direction, or 51.2 Tb/s bidirectional. Splitting to 128 NDR200 ports doubles attachment count at the same aggregate rate. The switch supports adaptive routing and third-generation Scalable Hierarchical Aggregation and Reduction Protocol (SHARP).

For data-parallel training, an eligible sum can leave a subtree as one partial result. For mixture-of-experts dispatch, every distinct token still needs its destination. Even reductions compete for resources: the [SHARP 3.15 guide](https://docs.nvidia.com/nvidia-scalable-hierarchical-aggregation-and-reduction-protocol-sharp-rev-3-15-0.pdf) specifies one active streaming tree per port on Quantum-2. A model that grants every job an independent reduction engine will miss interference.

**Validate:** Replay two simultaneous all-reduces with disjoint and then overlapping uplinks. Verify offload selection, count bytes above the leaves and compare the slower job's completion time. Repeat with all-to-all as a control for gains due solely to routing.

### NVIDIA — Quantum-X800 Q3400-RA (United States)

The Q3400-RA changes the size of a two-tier InfiniBand network as much as it changes individual link speed.

NVIDIA documents 144 XDR ports over 72 OSFP cages in its [tested switch list](https://docs.nvidia.com/networking/display/nvidia-connectx-8-supernic-firmware-release-notes-v40-44-0208.0208.pdf). At 800 Gb/s per direction that is 115.2 Tb/s of port capacity. The [DGX B300 SuperPOD reference architecture](https://docs.nvidia.com/dgx-superpod/reference-architecture/scalable-infrastructure-b300-xdr/latest/_downloads/f2d6423ee942e3f144511f5df58e3080/RA11339001-DSPB300-XDR-ReferenceArch.pdf) uses a twin-plane, rail-aligned fat tree and describes 72-node groups in a 576-node design. This is a documented system design, not a measured application scaling result.

Within a group, peers on the same rail can meet at a leaf. Crossing groups uses spines. A placement decision can therefore concentrate expert traffic on uplinks even when many edge ports are idle. A [twin-port optical module](https://docs.nvidia.com/networking/display/nvidia-mms4a00-1600gbps-2xdr4-twin-port-osfp-2xmpo-1310nm-single-mode-transceiver-up-to-500m.pdf) also couples the fate of two links.

**Validate:** Preserve the same traffic matrix while permuting ranks within and across groups. Compare spine counters and the last rank's completion time, then remove one logical link versus both links sharing a module. Keep the two planes explicit.

### NVIDIA — ConnectX-8 SuperNIC (United States)

ConnectX-8 puts an 800 Gb/s network endpoint and PCIe switching resources next to the GPU data path.

The [firmware release notes](https://docs.nvidia.com/networking/display/nvidia-connectx-8-supernic-firmware-release-notes-v40-45-1200.1200.pdf) document PCIe Gen6, adapter form factors and up to 48 PCIe lanes for uses including internal switching. That lane count is not a single host link. NVIDIA describes [GPUDirect RDMA and direct data placement](https://developer.nvidia.com/blog/powering-next-generation-ai-networking-with-nvidia-supernics/) for the SuperNIC, and [Spectrum-X](https://www.nvidia.com/en-us/networking/spectrumx/) specifies a 2 × 400 Gb/s Ethernet arrangement. The adapter budget is 800 Gb/s total, not 800 Gb/s on each of those rails.

At 100 GB/s nominal injection, contention between GPU reads, NIC writes and other PCIe traffic can dominate an otherwise idle network. Direct placement handles arrivals from unequal paths, but the application still waits for every required byte and the completion notification.

**Validate:** Measure GPU-buffer reads and writes separately, then simultaneously on both rails. Repeat with a GPU behind a different PCIe path. Fit a shared DMA ceiling only if the aggregate plateaus while the Ethernet links retain spare capacity.

## Ethernet endpoints and accelerator-integrated networking

### AMD — Pensando Pollara 400 (United States)

Pollara makes the NIC a programmable point of control for path choice and loss recovery on a 400 Gb/s Ethernet fabric.

The [adapter brief](https://www.amd.com/content/dam/amd/en/documents/pensando-technical-docs/product-briefs/pollara-product-brief.pdf) specifies PCIe Gen5 ×16, a P4-programmable engine and configurations including 1 × 400, 2 × 200 and 4 × 100 Gb/s. It lists RoCEv2 compatibility, packet spraying, ordered message delivery, selective retransmission and path-aware congestion avoidance. AMD publishes a [driver and firmware installation procedure](https://instinct.docs.amd.com/projects/system-acceptance/en/latest/network/nic-installation.html) and [RCCL integration instructions](https://docs.amd.com/r/en-US/ug1801-ai-nic-pollara-400-ops-guide/RCCL-and-ANP-Installation-and-Configuration).

Spreading a few large GPU transfers can relieve collisions on a conventional ECMP network. Path delay variation then becomes a receiver problem. AMD's “UEC ready” description does not establish which enhancements survive a connection to an arbitrary RoCEv2 peer.

**Validate:** Record the active firmware, peer and RCCL transport. Compare single-path and supported multipath modes while adding delay to one path in the model. Check out-of-order arrival depth, retransmitted bytes and time to complete a full tensor, not just aggregate port utilization.

### AMD — Pensando Vulcano 800 (United States)

Vulcano separates the choice of who distributes packets from the choice of how many NICs serve a GPU.

AMD's [Vulcano product brief](https://www.amd.com/content/dam/amd/en/documents/pensando-business-docs/product-brief/product-brief-amd-pensando-vulcano-800-ai-nic.pdf) describes an 800 Gb/s adapter, NIC-driven spraying, source routing and switch-driven spraying. It lists RoCEv2, MetaRoCE and Multipath Reliable Connection (MRC). Its custom four- and six-NIC boards provide 3.2 and 4.8 Tb/s respectively. The advertised maximum of 2.4 Tb/s **per GPU** requires three NICs per GPU. These are specified configurations, not threefold measured application speedups.

An expert-parallel workload with many destinations can use independent rails; an overloaded expert cannot absorb three times the traffic merely because its senders have three NICs. The board choice also changes cabling, cooling and the number of paths the collective runtime must use. [AMD and Arista's cluster design](https://docs.amd.com/api/khub/documents/5svVJKgHvyQcE2iFkT0AfA/content) distinguishes MRC from UET.

**Validate:** Scale from one to three adapters while holding GPU memory traffic and receiver capacity fixed. Compare uniformly distributed tokens with one hot expert. Plot completed tokens per second against bytes on each rail to locate the first shared bottleneck.

### Broadcom — Thor Ultra (United States)

Thor Ultra exposes both sender- and receiver-driven congestion control at an 800 Gb/s Ethernet endpoint.

Broadcom's [October 2025 introduction](https://www.broadcom.com/company/news/product-releases/63641) reported sampling, PCIe Gen6 ×16, packet-level multipathing, out-of-order delivery into accelerator memory, selective retransmission and switch-assisted trimming and congestion signaling. Broadcom also included the NIC in its [OFC 2026 portfolio](https://www.broadcom.com/company/news/product-releases/64036). Its compliance claim at introduction predates UEC 1.1; procurement should identify the exact transport revision and tested peers.

These controls address two different queues. An oversubscribed spine needs senders to react to congestion along the route. A burst from many workers to one embedding shard needs senders to respect what the receiver can drain. A balanced spine can coexist with severe receiver incast.

**Validate:** Calibrate those cases separately using the selected UET profile. Compare receiver admission, sender feedback and their supported combination. Track useful bytes, outstanding requests and completion tails. In a trim-enabled run, account for both the indication and the replacement payload.

### Intel — Ethernet Network Adapter E810-CQDA2 (United States)

The E810-CQDA2 lets a team compare TCP-based iWARP and RoCEv2 on the same server adapter.

Intel lists this [launched dual-port adapter](https://www.intel.com/content/www/us/en/products/sku/192558/intel-ethernet-network-adapter-e810cqda2/specifications.html) with two 100 Gb/s ports and PCIe 4.0 ×16. Its [RDMA support matrix](https://edc.intel.com/content/www/us/en/design/products/ethernet/adapters-and-devices-user-guide/remote-direct-memory-access-rdma/) documents the Linux `ice` and `irdma` drivers and excludes RDMA on E810-C configurations with more than four ports. Two active 100 Gb/s ports offer 25 GB/s combined in one direction, well below an 800 Gb/s GPU rail.

That makes the card a useful baseline for CPU-based preprocessing, storage clients and smaller inference workers. iWARP preserves RDMA operations over TCP, whereas sockets expose the byte stream directly. Neither capability establishes a direct GPU-memory path for a particular server.

**Validate:** Transfer identical host-resident batches through sockets, iWARP and RoCEv2, keeping MTU, CPU affinity and outstanding bytes constant. Compare CPU time per GB and p99 batch readiness at the consumer. Separate single-port tests from two-port throughput.

### Intel — Gaudi 3 integrated Ethernet, HLS-3 (United States / Israel)

Gaudi 3 reserves three of its 24 integrated 200 Gb/s ports per accelerator for communication outside the eight-device server.

Intel's [network configuration guide](https://docs.habana.ai/en/latest/Management_and_Monitoring/Network_Configuration/index.html) assigns the other 21 ports to seven local peers, three links apiece. External injection is therefore 600 Gb/s, or 75 GB/s, per accelerator and 600 **GB/s** per fully connected eight-accelerator box in each direction. The guide describes hierarchical collectives; [HCCL also documents a host-NIC path](https://docs.habana.ai/en/latest/API%5FReference%5FGuides/HCCL%5FAPIs/Scale%5FOut%5Fvia%5FHost%5FNIC.html).

Local reduction can shrink data before it crosses the box boundary. An all-to-all with unique payloads has no such opportunity. A model using all 24 ports for scale-out overstates external bandwidth eightfold, and replacing the native path with host networking changes where data moves.

**Validate:** Trace HCCL all-reduce and all-to-all across two boxes. Measure external link bytes and overlap with the local phase. Fit per-accelerator injection first, then test whether all eight can sustain that rate together.

### Meta — MetaRoCE (United States)

MetaRoCE moves multipath selection and recovery into the endpoints and permits packets to arrive out of order.

[Meta's transport description](https://engineering.fb.com/2026/08/24/networking-traffic/metaroce-rdma-transport-ai-ethernet/) describes per-path windows and round-trip estimates, packet destination information for direct placement, selective acknowledgments and receiver fair-share hints. Contrast its lossy-fabric assumptions with the [earlier deployment study](https://engineering.fb.com/wp-content/uploads/2024/08/sigcomm24-final246.pdf). This is an operator-designed transport, not a claim that a generic RoCEv2 adapter supports these extensions.

Packet spraying can keep a multi-plane fabric busy even when the number of flows is small. The remaining bottleneck may be the receiving accelerator. Independent path windows, a shared receiver budget and completion of the entire tensor are three separate constraints.

**Validate:** Compare one congested plane with a congested receiver at equal aggregate offered load. Record the window per path, time to recover a missing fragment and the completion time of the last sender. A single rate limiter per connection cannot represent both cases faithfully.

## Ethernet switching: packet paths, scheduled fabrics and chassis

### NVIDIA — Spectrum-X Ethernet (United States)

Spectrum-X couples switch decisions about packet paths to a SuperNIC that can place the resulting out-of-order arrivals.

NVIDIA's [architecture description](https://developer.nvidia.com/blog/powering-next-generation-ai-networking-with-nvidia-supernics/) explains Spectrum-4 packet spraying, direct placement and telemetry-driven rate control. One documented hardware example is the [SN5600 in the ConnectX-8 test matrix](https://docs.nvidia.com/networking/display/nvidia-connectx-8-supernic-firmware-release-notes-v40-45-1200.1200.pdf), with 64 800GbE OSFP ports, or 51.2 Tb/s one way. The [platform guide](https://www.nvidia.com/en-us/networking/spectrumx/) identifies supported SuperNIC generations; features depend on the actual pairing.

When only a few large flows leave a leaf, ECMP can put several on the same uplink. Spraying can redistribute individual packets without waiting for a new flow. It also makes the distribution of path delays and the receiver's handling of gaps central to job completion. Generic Ethernet connectivity alone does not reproduce the coordinated behavior.

**Validate:** Deliberately choose flow identifiers that collide under ECMP. Repeat with adaptive routing on a supported pair. Measure maximum versus mean uplink occupancy, receiver completion spread and the tail latency of a second, smaller job sharing the leaf.

### Broadcom — Tomahawk 6 BCM78910 series (United States)

Tomahawk 6 uses high single-chip radix to trade port speed for the number of endpoints reachable without another switch tier.

The [102.4 Tb/s ASIC family](https://www.broadcom.com/products/ethernet-connectivity/switching/strataxgs/bcm78910-series) supports configurations of 128 × 800, 256 × 400 or 512 × 200 Gb/s. It includes adaptive routing, dynamic load balancing and hardware link failover. Broadcom [reported volume shipments in March 2026](https://www.broadcom.com/company/news/product-releases/64031). A system vendor still determines accessible breakouts, optics and which controls the operating system exposes.

For a balanced two-tier fabric built entirely with 128-port switches, 64 uplinks on each leaf can reach 64 spines. Each spine can serve 128 leaves, for 8,192 single-port 800 Gb/s attachments. At 512 ports the same construction yields 131,072 attachments at 200 Gb/s. They are different designs, not two claims about one 800 Gb/s cluster.

**Validate:** Generate both wiring graphs before simulating traffic. Check every port assignment and the leaf cut, then compare the same offered bytes per endpoint under uniform and skewed traffic. Charge additional breakout links and failed-link rerouting explicitly.

### Broadcom — Jericho3-AI and Ramon3 (United States)

Jericho3-AI separates Ethernet packet processing at the edge from cell switching in a dedicated internal fabric.

The [BCM88890 network interface](https://www.broadcom.com/products/ethernet-connectivity/switching/stratadnx/bcm88890) supports 18 × 800 or 36 × 400 Gb/s: 14.4 Tb/s facing the network in one direction. Its 160 fabric SerDes lanes feed devices such as the [active BCM88920 Ramon3](https://www.broadcom.com/products/ethernet-connectivity/switching/stratadnx/bcm88920), a 51.2 Tb/s cell fabric element. The two numbers describe different interfaces. Broadcom explains the [scheduled fabric architecture](https://docs.broadcom.com/doc/Unleashing-the-Power-of-AI-ML) separately from a conventional packet Clos.

Scheduling can spread a single large transfer across internal links and keep packets for a blocked destination from obstructing other outputs. The cost is coordination across the fabric and buffering at its edges. Treating Ramon3 as an interchangeable Ethernet spine loses that distinction.

**Validate:** Simulate ingress queues by destination, a finite grant delay and cell service across available links. Stall one output while keeping another busy from the same ingress. Compare unaffected throughput and burst drain time against a single FIFO and a flow-hashed packet network.

### Arista — 7700R4 Distributed Etherlink Switch (United States)

The 7700R4 makes a physically distributed leaf-spine installation behave as a single scheduled forwarding system.

Arista's [system data sheet](https://www.arista.com/assets/data/pdf/Datasheets/7700R4-Distributed-Etherlink-Switch-Datasheet.pdf) specifies 18 host and 20 fabric ports at 800 Gb/s on the 7700R4C-38PE leaf, with 128 fabric ports on the 7720R4-128PE spine. The [platform description](https://www.arista.com/en/products/7700r4-series) documents virtual output queues, distributed credits, cell spraying and deep buffering. A two-tier configuration supports over 4,600 host ports; the frequently used 16 accelerator ports per leaf leave two host ports for other functions.

Nominal fabric-facing capacity is 16 Tb/s against 14.4 Tb/s host-facing per leaf. That margin can absorb lost capacity, but it does not guarantee that every destination retains its paths after a failure. Logical single-hop forwarding also does not erase cable delay or grant latency.

**Validate:** Fill all 18 host ports, then reduce fabric connectivity by one, two and three 800 Gb/s equivalents. Compare the simple aggregate cut with actual grant utilization and per-output throughput. Look for a particular destination slowing before aggregate capacity runs out.

### Cisco — Nexus 9364E-SG2 (United States)

Cisco publishes enough buffer and port information for this switch to put a useful upper bound on how long it can absorb incast.

The [9364E-SG2 data sheet](https://www.cisco.com/c/en/us/products/collateral/switches/nexus-9000-series-switches/nexus-9364e-sg2-switch-ds.html) lists 64 × 800 Gb/s, 256 MB of on-die packet buffer, dynamic load balancing, ECN and PFC. The [NX-OS platform notes](https://www.cisco.com/c/en/us/td/docs/dcn/g200/Cisco-Nexus-9364E-SG2-README-FIRST.html) describe the OSFP and QSFP-DD models and release-specific features. Port arithmetic gives 51.2 Tb/s per direction, consistent with the data sheet's 102.4 Tb/s counting both directions.

Suppose eight 800 Gb/s senders simultaneously target one 800 Gb/s output. Excess arrival is 700 GB/s. Even if the entire 256 MB were free for that queue, it would fill in about 366 µs. Real headroom and per-queue limits reduce that budget. Load balancing upstream cannot change this final-port arithmetic.

**Validate:** Sweep burst duration around the observed first mark and first pause. Fit the effective queue allocation and feedback delay from ECN, PFC and occupancy counters. Never allocate the full chip buffer independently to each port.

### Marvell — Teralynx 10 (United States)

Teralynx 10 offers a way to study path selection and early loss notification as separate switch mechanisms.

Marvell's [silicon brief](https://www.marvell.com/content/dam/marvell/en/public-collateral/switching/marvell-teralynx-10-data-center-ethernet-switch-product-brief.pdf) specifies up to 51.2 Tb/s, 512 100G SerDes, a programmable forwarding pipeline and Flashlight telemetry. Marvell [reported volume production](https://www.marvell.com/content/dam/marvell/en/company/media-kit/ethernet-switching/marvell-teralynx-10-media-deck-july-2024.pdf). Its [Keysight validation account](https://www.marvell.com/blogs/marvell-teralynx-packet-trimming-alb-uet-validation.html) describes UET traffic emulation, packet trimming and auto load balancing informed by queues and link utilization.

Balancing can prevent an avoidable queue from forming. Trimming signals that payload did not make it through an already congested path. The latter only helps when the endpoint interprets the indication and recovers efficiently. A traffic-generator demonstration establishes a test case, not the response of every production NIC.

**Validate:** Compare all four combinations of balancing and trimming with a compatible receiver. Use both path collisions and unavoidable many-to-one incast. Count trim indications, payload retransmissions and p99 collective duration separately to establish which mechanism helped.

### Huawei — CloudEngine XH16800 (China)

The XH16800 concentrates a large number of RoCE links in a chassis with its own internal Clos network.

Huawei's [Chinese product catalog](https://e.huawei.com/cn/products/switches/data-center-switches/xh16800) lists eight- and sixteen-service-slot models, nine fabric slots, cell switching, virtual output queues and a 40 × 400GE line card. Sixteen such cards imply 640 ports or 256 Tb/s of external one-way port capacity before reserving uplinks. The catalog lists RoCEv2, PFC, AI ECN and network-level load balancing (NSLB). This calculation uses listed 400GE cards, not a future interface rate or the chassis's internal capacity figure.

A high-density core can reduce the number of external switching stages. It also groups many destinations behind common cards and fabric modules. External path balancing and internal cell distribution operate at different boundaries; neither tells an operator how the host congestion algorithm will respond.

**Validate:** Split equal-size transfers into same-card and cross-card pairs. Repeat with synchronized checkpoint traffic and collect queue marks, pause time and cross-card latency. Model a line card as a shared resource if only flows using that card slow together.

### H3C — S9827 data center switches (China)

H3C offers three physical layouts for essentially the same one-way Ethernet port budget.

The [S9827 specifications](https://www.h3c.com/en/Products_and_Solutions/InterConnect/Switches/Products/Data_Center/Aggregation/S9800/H3C_S9827/) list 64 QSFP-DD800 ports on the 2U S9827-64E, 64 OSFP800 ports on the 4U -64EP and 128 400GE QSFP112 ports on the -128DH. Each sums to 51.2 Tb/s per direction. The family supports RoCEv2, PFC, ECN, enhanced transmission selection and telemetry. H3C also publishes [hardware installation specifications](https://www.h3c.com/en/d_202507/2584033_294551_0.htm).

For a mixed-generation training cluster, native 400G and split 800G connections can offer the same rate yet differ in module sharing, spares and cabling. A leaf with 400G receivers can queue traffic from faster upstream links even at a balanced aggregate oversubscription ratio.

**Validate:** Compare native 400G and 2 × 400G breakout layouts with identical offered traffic. Check serialization at the slower receivers, correlate RoCE alarms with p99 latency and remove a single optical module in each graph to count affected ranks.

## HPC fabrics and locality

### HPE — Slingshot 200 Gb/s fabric (United States)

Slingshot can route an MPI message header and its bulk payload at different granularities.

HPE's [Slingshot QuickSpecs](https://www.hpe.com/us/en/collaterals/collateral.a50002546enw.html) describe 64 × 200 Gb/s through 32 QSFP-DD connectors, 25.6 Tb/s bidirectional, a Dragonfly topology and hardware feedback intended to throttle congestion sources. The [host software guide](https://support.hpe.com/hpesc/public/docDisplay?docId=dp00008090en_us&docLocale=en_US&page=user%2Fhpe_slingshot_nic_rdma_protocol_and_traffic_classes.html) specifies per-flow routing for MPI headers and TCP/UDP, but per-packet routing for matched MPI bulk transfers. The transition is tunable, typically around 8 KB for MPI bulk.

This matters for scientific AI jobs that interleave short synchronization messages with distributed array transfers. Group-local traffic and traffic crossing the Dragonfly's global links face different contention. A single average switch latency hides both the routing transition and competition for those global links.

**Validate:** Sweep MPI payloads across the configured transition with communicating ranks placed inside one group and then across groups. Add a background bulk exchange. Compare small-message tails, global-link utilization and the throughput of uninvolved ranks.

### Fujitsu and RIKEN — Tofu Interconnect D on Fugaku (Japan)

Tofu D gives a Fugaku node ten network directions but only six interfaces for injecting local data.

RIKEN's [installed-system description](https://www.r-ccs.riken.jp/en/fugaku/about/) documents 158,976 A64FX nodes and ten two-lane ports per node. The [Fugaku codesign report](https://www.r-ccs.riken.jp/assets/uploads/2022/03/fs2020-report-e.pdf) gives a six-dimensional mesh/torus, 6.8 GB/s per link and six Tofu Network Interfaces for 40.8 GB/s of node injection. It explains why a separate all-to-all network was rejected on cost grounds. Ten link rates would overstate injection by two thirds.

Neighbor-heavy simulation or spatially partitioned AI can exploit short routes. Randomizing the same partners can turn a local exchange into transit traffic that competes with other nodes. This deployed CPU supercomputer is a useful counterexample to treating scale-out as a flat pool of switch ports.

**Validate:** Map a fixed halo exchange onto adjacent coordinates and then shuffle the processes. Limit injection to six DMA interfaces while charging transit traffic to each traversed link. Compare maximum link load and iteration time with a uniform all-to-all of equal total bytes.

### Bull — BullSequana eXascale Interconnect V3 (France, EU)

BXI V3 distinguishes 400 Gb/s connections to adapters from 800 Gb/s switch-to-switch links.

The [BXI V3 datasheet](https://www.bull.com/hubfs/Documents/Factsheets/Bull-BXI-V3-Datasheet.pdf) describes 64 OSFP 800G ports, 51.2 Tb/s aggregate switch throughput and two 400G switch-to-NIC links per broken-out port. [Bull describes RDMA, atomics and Ethernet interoperability](https://www.bull.com/fr/produits/reseaux/interconnect); the [Alice Recoque announcement](https://www.bull.com/en/press-releases/alice-recoque) names BXI V3 as the interconnect for both scalar and accelerated partitions. Selection is not an application benchmark.

A coupled simulation and AI job may need to distribute intermediate data from the scalar partition while the accelerator partition runs a reduction. The intersection of those routes matters more than the sum of the two partition bandwidths. Ethernet compatibility alone does not establish UET semantics.

**Validate:** Hold the number of occupied switch ports fixed and change how many serve pairs of hosts versus uplinks. Plot accelerators waiting on input against the reduction tail. Count each 800G port once, including when it is split.

## Cloud fabrics as delivered to the application

### NAVER Cloud — Fabric Cluster for KVM GPU servers (South Korea)

NAVER documents materially different InfiniBand interface counts for three generations of its GPU servers.

The [KVM GPU guide](https://guide.ncloud-docs.com/docs/en/server-gpuserver-vpc-kvm) lists 2 × 200 Gb/s HDR on A100 servers, 4 × 400 Gb/s NDR on H100 and 8 × 400 Gb/s NDR on H200. The [Korean Fabric Cluster page](https://guide.ncloud-docs.com/docs/server-fabriccluster-vpc) describes up to 140 servers and separately quotes up to 400 Gb/s between servers. Do not assume that a single communicating pair obtains the sum of all local interfaces.

For a distributed fine-tuning run, moving from the H100 to H200 shape could double local aggregate injection if the software uses all rails. It cannot be credited with doubling the throughput of a single stream. Confirm the service version and region before assigning a pairwise cap.

**Validate:** Measure a single peer, one sender to several peers, then simultaneous disjoint pairs. Compare the number of active interfaces and actual payload rates against both documented scopes. Keep a range for pairwise throughput until the provider or measurements resolve it.

### Scaleway — Nabuchodonosor 2023 (France, EU)

Scaleway's DGX H100 SuperPOD is a deployed example of a European GPU service built around Quantum-2 InfiniBand.

The [launch disclosure](https://www.scaleway.com/en/news/scaleway-releases-the-details-of-its-offering-based-on-nabuchodonosor-its-dedicated-ai-supercomputer-built-on-nvidia-dgx-h100-infrastructure/) lists 127 systems and 1,016 H100 GPUs. The [cluster description](https://www.scaleway.com/en/custom-built-clusters/) distinguishes 400 Gb/s NDR links from 3.2 Tb/s per eight-GPU node. This is one named installation, not a guarantee that every rented Scaleway GPU has its topology.

The 127-node count matters for schedules that assume powers of two. Simply padding a trace to 128 physical nodes creates an extra set of network resources. A logical idle participant must not contribute ports or bandwidth.

**Validate:** Compare a 64-node allocation to a 127-node run using a ring and an explicitly specified uneven tree. Measure the last rank's finish time and any redistribution work. Verify which interfaces carry storage before overlaying a checkpoint burst.

### AWS — Elastic Fabric Adapter on EC2 P5 (United States)

EFA on P5 shares an instance bandwidth budget with ordinary IP traffic while giving collective libraries a different transport.

AWS describes [EFA's OS-bypass and Libfabric interface](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/efa.html) and its [Scalable Reliable Datagram transport](https://aws.amazon.com/blogs/hpc/in-the-search-for-performance-theres-more-than-one-way-to-build-a-network/), which can use multiple paths and tolerate out-of-order arrival. The [EC2 configuration guide](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/efa-acc-inst-types.html) lists 32 network card indices on `p5.48xlarge`, 3,200 Gb/s total and up to 800 Gb/s of IP traffic within that total. It gives a concrete example: 400 Gb/s of IP leaves at most 2,800 Gb/s for EFA.

For a training job, asynchronous checkpoint upload can therefore stretch a collective despite the use of distinct interfaces. Exposing all card indices and loading the [NCCL integration](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/efa-start-nccl.html) are deployment requirements, not evidence of independent physical paths.

**Validate:** Measure all-reduce with no upload and with controlled IP loads. Check provider selection and per-interface activity. Fit the shared ceiling first; attribute any remaining slowdown to host or network effects only after measuring them.

### Microsoft Azure — ND H100 v5 InfiniBand (United States)

Azure assigns one dedicated 400 Gb/s InfiniBand connection to each H100 in an ND H100 v5 VM.

The [VM size documentation](https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/gpu-accelerated/ndh100v5-series) specifies eight GPUs, ConnectX-7 connections with GPUDirect RDMA and 3.2 Tb/s per VM. Azure configures the connections between VMs in the same virtual machine scale set. Intra-VM NVLink is a separate resource. Microsoft provides [InfiniBand setup guidance](https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/high-performance-compute/setup-infiniband) for the guest environment.

One active GPU using its own connection has a nominal 50 GB/s scale-out path, not the VM's 400 GB/s aggregate. A collective that deliberately redistributes traffic locally to use other adapters must pay for that movement. The guest can verify device affinity more readily than it can observe physical spine queues.

**Validate:** Run one GPU pair across VMs, then eight concurrent pairs. Compare local and deliberately permuted GPU-to-adapter assignments. Record RDMA link counters and GPU-peer traffic so local forwarding is not misidentified as a faster external link.

### Oracle Cloud Infrastructure — BM.GPU.H100.8 cluster networking (United States)

Oracle exposes a 3.2 Tb/s H100 scale-out budget as eight pairs of 200 Gb/s RDMA links.

The [OCI shape catalog](https://docs.oracle.com/en-us/iaas/Content/Compute/References/computeshapes.htm) specifies 8 × 2 × 200 Gb/s RDMA plus a separately listed 100 Gb/s general network connection. The [H100 deployment guide](https://docs.oracle.com/en-us/iaas/Content/Compute/gpu-quick-start/nvidia/H100/README-H100.htm) describes RoCE-capable bare metal, software requirements and onboarding checks. The same catalog lists 8 × 400 Gb/s RDMA on BM.GPU.H200.8. Identical totals do not justify copying the H200 port graph into the H100 model.

For a transfer assigned to a single 200 Gb/s link, the ideal payload ceiling before overhead is 25 GB/s. A balanced pair can reach twice that nominal rate. A collective library that leaves a link unused or sends both large chunks down one path creates a straggler without saturating the node.

**Validate:** Enumerate active RDMA devices and measure one link, one pair and all pairs. Vary the number of simultaneous channels and inspect bytes by interface. Simulate a missing link using the measured assignment policy rather than reducing every rank's rate equally.

### Google Cloud — GPUDirect-TCPX and TCPXO on A3 (United States)

Google's A3 family shows that a direct GPU payload path need not imply RoCE transport.

The [GPUDirect setup guide](https://docs.cloud.google.com/compute/docs/gpus/gpudirect) describes TCPX as optimized guest TCP on A3 High and TCPXO as an offloaded stack on A3 Mega. Both move payloads directly between GPU memory and the NIC. The [machine networking guide](https://docs.cloud.google.com/compute/docs/gpus/gpu-network-bandwidth) lists four GPU NICs plus one other NIC on `a3-highgpu-8g`, versus eight plus one on `a3-megagpu-8g`. Maximum total instance bandwidth is 1,000 and 1,800 Gb/s respectively, including non-GPU networking.

Two H100s share each data NIC on A3 High; A3 Mega aligns one data NIC per GPU. Comparing their end-to-end times changes both protocol processing and physical contention. Attributing the whole difference to TCP offload would confound the two.

**Validate:** On A3 High, compare two active GPUs sharing a NIC with two on different NICs. Repeat on A3 Mega at matched offered rates. Measure guest CPU time, TCP retransmissions and per-GPU completion spread before increasing the number of streams.

### Google Cloud — A5X eight-plane RoCE network (United States)

A5X stripes each GPU's external connectivity across eight planes while keeping a 72-GPU subblock on NVLink.

Google's [A5X network description](https://docs.cloud.google.com/compute/docs/gpus/gpu-network-bandwidth) lists four GPUs and eight ConnectX-9 NICs per bare-metal instance. Each GPU has two 800 Gb/s NICs, each split into four 200 Gb/s ports. That gives 1.6 Tb/s per GPU and 6.4 Tb/s per instance for GPU traffic. Another 800 Gb/s of host connectivity explains the 7.2 Tb/s instance maximum. Google directs customers to reserve capacity through their account team and documents the [RoCEv2 bare-metal VPC profile](https://docs.cloud.google.com/vpc/docs/rdma-network-profiles).

An 18-instance subblock is the important locality boundary. Sending across two hosts inside it need not exercise RoCE at all. Outside it, loss of one physical NIC removes four of one GPU's eight paths, unlike the loss of one plane across the subblock.

**Validate:** Compare matched transfers inside and across subblocks, confirming actual RoCE byte counts. Model one plane unavailable and then one NIC unavailable. Compare the slowest GPU's completion time under both cases, including the runtime's redistribution policy.

### Google Cloud — H4D Cloud RDMA over Falcon (United States)

H4D offers hardware-assisted RDMA to CPU-based HPC workloads through Falcon rather than the RoCE profile used by Google's GPU instances.

Google [announced general availability in March 2026](https://cloud.google.com/blog/products/compute/h4d-vms-now-ga) and describes [200 Gb/s Cloud RDMA on Titanium](https://cloud.google.com/blog/products/compute/new-h4d-vms-optimized-for-hpc). The [IRDMA setup guide](https://docs.cloud.google.com/compute/docs/networking/using-irdma) requires one Cloud RDMA virtual interface on a Falcon network and a separate regular gVNIC. The [network profile matrix](https://docs.cloud.google.com/vpc/docs/rdma-network-profiles) distinguishes Falcon/IRDMA from RoCEv2/MRDMA. The driver name alone does not identify the wire transport.

For a coupled simulation and learning pipeline, CPU ranks can exchange field data through RDMA. Moving that output to a GPU service on another network is a separate transfer. A single RDMA bandwidth figure cannot price both phases or establish direct compatibility between them.

**Validate:** Benchmark MPI halo exchanges within the Falcon network, then measure the actual handoff to the next stage independently. Vary the amount of computation between exchanges and compare exposed communication time with a conventional TCP run.

## What changes the outcome across vendors

**Radix changes cabling before it changes training time.** In an ideal two-tier, full-bandwidth leaf-spine with even radix `r`, reserve half of every leaf for uplinks and connect each leaf once to each of `r/2` spines. A spine accepts `r` leaves, so the design serves `r²/2` endpoint ports. The QM9700 example gives 2,048 at 400 Gb/s, Tomahawk 6 gives 8,192 at 800 Gb/s and Q3400-RA gives 10,368 at 800 Gb/s. These are derived wiring limits for one plane, not installed GPU counts. Divide by actual attachments per GPU in that plane and account for ports reserved for other functions. The formula does not apply to a scheduled cell fabric or a torus.

**The scarce resource depends on the collective.** In an ideal ring all-reduce of `S` bytes per rank across `N` ranks, each rank sends `2 × (N−1) × S / N` bytes across the two phases. With eight ranks, 1 GB per rank and one dedicated 400 Gb/s link each, serialization alone costs at least 35 ms if all phases use that link. A local reduction or in-network reduction changes the bytes on the external cut. For personalized all-to-all, compute each destination's incoming bytes instead. If one expert receives 2 GB over one 400 Gb/s port, its 40 ms lower bound survives perfect path balancing.

**Ask where the coordination happens.** Pollara and Vulcano can move path decisions to the endpoint. Spectrum-X coordinates switches and receivers. Jericho/Ramon and Arista DES schedule traffic inside the fabric. Slingshot changes routing granularity with message semantics. These choices move state and observability to different places. If a switch reports balanced links but the application still stalls, examine receiver admission, outstanding operations and local DMA before adding spines.

**Demand evidence at the same layer.** A 102.4 Tb/s chip shipment, an 800 Gb/s NIC sampling notice and an emulated UET workload answer three different questions. For a mixed-vendor purchase, request the exact delivery mode, congestion algorithm, trimming behavior, driver/firmware versions and peer matrix. Use the [UEC compliance material](https://ultraethernet.org/compliance/) and [collective benchmark specification](https://ultraethernet.org/wp-content/uploads/sites/20/2026/10/UEC-Performance-Spec-v1.0.pdf) to define acceptance tests. Keep a verified RoCEv2 baseline where the proposed endpoints support it.

## Choosing a fabric and validating a pod

1. **Trace the workload before specifying ports.** Capture per-rank bytes, readiness times, destinations and compute dependencies for one representative training step, one skewed expert batch and one checkpoint. Mark traffic that stays inside the local fabric. For inference, include the latency of the slowest shard on the request path.
2. **Select a candidate for the observed bottleneck.** For frequent eligible reductions, compare a SHARP-enabled InfiniBand path against the same workload without reduction offload. For a few large flows colliding on uplinks, evaluate adaptive or scheduled Ethernet. For receiver incast, compare admission control and application-level expert placement. For an existing CPU fleet, test TCP and host RDMA before funding a GPU-specific fabric.
3. **Build the physical graph.** Record GPU-to-NIC affinity, PCIe sharing, breakout groups, leaf uplinks, planes and receiver limits. For each phase, start with the largest of source bytes divided by injection rate, destination bytes divided by drain rate, and bytes crossing each directed cut divided by its capacity. This is a lower bound. Add startup, dependencies and measured overlap; do not sum delays for stages known to run concurrently.
4. **Calibrate in increasing order of contention.** Start with one pair and a message-size sweep. Add concurrent local pairs, cross-leaf permutations, many-to-one bursts and competing jobs. Reserve a different placement and a failed-link case for validation. Compare predicted and observed p50 and p99 step times, per-link bytes and peak queue occupancy where visible. In clouds, retain a range for hidden topology rather than inventing switch internals.
5. **Buy against useful work delivered.** Compare tokens or completed steps per hour at the required tail latency, including retries, degraded operation and recovery. Charge for switches, adapters, optics, cables, power, spares and operations, or the actual reserved cloud configuration. A faster network is worth its premium only to the extent that it reduces exposed waiting or meets a service objective that the cheaper design misses.

The most informative acceptance test is often a deliberate change of placement with the same model, batch and nominal bandwidth. If the result changes materially, the missing variable is somewhere in the path between ranks. Find that shared resource before multiplying the advertised rate by the next pod size.
