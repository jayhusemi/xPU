# On-chip interconnect for AI: from shared memory to tensor distribution

16 December 2026

An accelerator needs the right operand at the right arithmetic unit before the current tile finishes. A network can miss that deadline even when most of its links are idle. Four engines might be waiting for one SRAM bank, a hundred cores might be reading lines owned by one coherence controller, or one slow recipient might be holding up a broadcast. The first design question is therefore **which transfers share a bottleneck, and when?**

Consider a 4 KiB weight tile consumed by eight compute blocks. Eight independent reads can return 32 KiB across a common link. A multicast that branches beyond the link sends 4 KiB across it, but still delivers 32 KiB to destinations. Staging the tile in one shared SRAM can also reduce upstream traffic to 4 KiB, at the cost of eight local reads. The three implementations can compute exactly the same answer and have very different limits. This chapter uses that distinction to compare 32 designs.

## What belongs on the same diagram

The boundary here is the on-die path between compute, storage and I/O endpoints, including local fabrics within an accelerator and the exceptional case of a wafer-scale array. A memory controller is an endpoint; its external memory bus is a separate resource. A chiplet bridge is another endpoint. Package links, accelerator-to-accelerator links and rack networks have their own framing, flow control and budgets. A vendor supporting all these layers does not make their bandwidth interchangeable.

Three decisions are independent:

- **Semantics:** A coherent requester can hold a cached copy that the system tracks. An I/O-coherent master can access data consistently with CPU caches without itself being a fully coherent cache. A non-coherent path needs an ownership and visibility contract, potentially including cache maintenance. Coherence alone does not order a producer's data and its completion notification.
- **Transport:** An AXI transaction may cross a small switch matrix or be packetized and carried through many routers. A flit is the unit admitted by link flow control. Virtual channels separate queues sharing wires; physical planes provide distinct wires. Neither creates extra ports at a shared destination.
- **Placement and scheduling:** Data may move on demand, on a direct memory access (DMA) command, in a compiler-scheduled exchange, or as an explicitly routed stream. This choice determines where congestion is visible and who can fix it.

The first fifteen reports cover commercial interconnect IP and generators, including two switch-matrix alternatives. Thirteen describe fabrics inside silicon platforms, and four cover open implementations or research designs. A product brief establishes offered features, a joint announcement establishes only the integration it names, and a paper's implementation result belongs to its stated configuration. Regions identify the vendor's operating base or the research institutions, not the foundry, shareholder nationality or every design office. The UK and Switzerland are identified separately from EU countries.

## Merchant IP for packet transport and heterogeneous SoCs

### Arteris — FlexNoC 5 and FlexGen (United States)

FlexNoC makes physical placement part of non-coherent network design; FlexGen automates topology selection on that foundation.

The [FlexNoC specification](https://www.arteris.com/products/non-coherent-interconnect-ip/flexnoc/) describes repeatable network interface units, virtual channels, long-distance source-synchronous connections, multiple clock and power domains, and bandwidth regulators. [FlexGen's design-flow description](https://www.arteris.com/products/non-coherent-interconnect-ip/flexgen/) distinguishes automatic topology generation from the manually specified FlexNoC topology. Both use physical information to place pipeline stages. These are related offerings from a [California-headquartered company](https://www.arteris.com/locations/); the automation is a design-time aid, not an inference-time routing engine.

For a row of accelerator tiles beside memory controllers, compare a repeated interface tile against a topology optimized around actual SRAM blockages. Keep endpoints and traffic fixed. Record routed wire length, added pipeline cycles, usable clock and worst loaded path. Shorter total wire can coexist with a slower critical read, especially if many DMA returns now share one trunk. A design-iteration speedup is not a tensor-throughput result.

### Arm — CoreLink NI-700 (United Kingdom)

NI-700 carries heterogeneous AMBA traffic through a configurable non-coherent packet network with explicit queue isolation.

Arm's [technical reference manual](https://support.arm.com/documentation/101566/) specifies source-based routing, wormhole forwarding, flit credits and up to four Resource Planes. In wormhole forwarding, consecutive flits can occupy several hops while the packet is in flight. A stalled head flit can therefore obstruct otherwise independent transfers behind it. Arm positions the [NI family](https://www.arm.com/products/silicon-ip-system/corelink-interconnect/nic) for designs ranging to more than 100 interfaces; that count does not specify simultaneous throughput.

Separate register reads from bulk activation writes, then deliberately stall a write destination in simulation. Measure the control path's 99th-percentile latency with one and several planes. If latency still tracks the write burst, inspect the shared bridge, downstream arbitration and clock crossing. Adding queues inside the network cannot undo blocking that already occurred before packetization.

### OPENEDGES Technology — On-Chip Interconnect OIC (South Korea)

OIC coordinates traffic priority in the on-chip network with scheduling in the memory controller.

The [Korean product page](https://www.openedges.com/ko/noc-bus-interconnect) describes precomputed paths, long-distance asynchronous bridges and ActiveQoS, which adjusts priority using observed latency and bandwidth in OIC and the OMC memory controller. OPENEDGES quotes over 1.5 GHz at 5 nm; neither link width nor the operating conditions of a particular customer design follow from that claim. The vendor also documents a [memory-subsystem licensing engagement with VisioNexT](https://www.openedges.com/post/news0919) for vision AI.

A camera pipeline competes for DRAM with inference bursts and output writes. Replay the sensor's actual periodic arrivals, including line blanking, against a long write drain. Compare fixed priority, network-only regulation and coordinated regulation. Report missed frame deadlines and inference progress together. A policy that protects every frame by indefinitely postponing the accelerator has failed the system requirement.

### Baya Systems — WeaveIP Custom AI Fabric (United States)

WeaveIP lets a designer carry application-defined messages and standard bus traffic on a common transport.

The [WeaveIP portfolio](https://bayasystems.com/weaveip/) describes a protocol-neutral soft network with tiling, multicast, scatter/gather and shared transport with AMBA. Baya's [coherent fabric specification](https://bayasystems.com/coherent-fabric/) separately describes CHI agents, system cache, weighted allocation, virtual-channel isolation and rate limiting. Those coherent options should not be silently assigned to a custom-message configuration.

The practical selection test is a mixed trace: rectangular weight fan-out, sparse indexed reads, and completion messages competing for egress. Ask where multicast copies are made, what an acknowledgment covers, and whether a blocked recipient holds other branches. A single software send can still expand to multiple packets at the source. Require a generated instance and a trace of its link occupancy before budgeting a multicast saving.

### InCore Semiconductors — SoC Generator interconnect (India)

InCore generates the interconnect as part of a configured RISC-V SoC, alongside the CPU and peripheral integration.

The Chennai company's [silicon bring-up announcement](https://incoresemi.com/news/incore-unveils-soc-generator-platform-from-idea-tofpga-validation-in-minutes-demonstrates-silicon-proofof-auto-generated-soc/) describes a 40 nm test chip with six heterogeneous cores and an in-house NoC. The [Indian government release](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2163622&lang=2&reg=48) identifies automatic protocol bridging. Successful RTOS bring-up tests basic integration; it does not measure scalability to an array of tensor engines.

For an edge NPU, generate one configuration with control and activation transfers sharing a bridge and another with separate paths, if the tool permits. Compare the generated RTL's burst splitting, bridge wait cycles and arbitration under concurrent register reads. Include software-visible setup latency when comparing with a manually integrated controller.

### Truechip — TileLink NoC Silicon IP (India)

Truechip announced a modular RTL generator for uncached TileLink traffic, distinct from its verification products.

The [2021 early-adopter release](https://www.truechip.net/news-events/truechip-introduces-silicon-ip-for-network-on-chip-noc-focussed-for-tilelink-risc-v-chips/626959669) identifies TL-UL and TL-UH support. It lists coherent TL-C as future work; this source does not establish its subsequent delivery or current orderability. An uncached requester still needs explicit synchronization with cached producers.

Evaluate a RISC-V control core programming a DMA engine alongside burst accesses to an accelerator scratchpad. Keep the byte count fixed and vary how many operations can be in flight. Measure source-ID occupancy, response blocking and interrupt-to-next-launch latency. Require a current feature matrix before selecting the IP for a coherent CPU–accelerator design.

## Merchant IP for coherent sharing

### Arteris — Ncore (United States)

Ncore supports heterogeneous cache coherence and offers a proxy cache for accelerators that lack a native coherent interface.

Arteris lists [up to 16 coherent initiators with an option for 32](https://www.arteris.com/products/coherent-noc-ip/ncore/), CHI and ACE processor interoperability, configurable last-level caching and a proxy cache. The [datasheet](https://explore.arteris.com/datasheet-ncore) describes directory-based coherence and snoop filtering. An initiator can represent a cluster; the limit is not a processor-core count. The proxy is an architectural component with its own capacity and behavior, not a declaration that arbitrary device-private storage is coherent.

Test a CPU producing descriptors and an accelerator consuming them alongside a large read-once tensor. Measure ownership changes, snoops, cache occupancy and writebacks separately for each class. A proxy can simplify frequent handoffs while streaming data evicts the very descriptors that benefit from caching. Compare cached and bypassed bulk paths where the integration supports both.

### Arm — Neoverse CMN-700 (United Kingdom)

CMN-700 distributes coherence homes and optional system-cache slices across a two-dimensional mesh.

Arm's [crosspoint description](https://support.arm.com/documentation/102308/0307/Functional-description/Components-and-structural-configuration/Components/Crosspoint) specifies up to 12 × 12 crosspoints, with request, response, snoop and data channels. An interior crosspoint with four mesh neighbors supports two device ports; a corner can support four. The [component selection guide](https://support.arm.com/documentation/102308/0307/What-is-CMN-700-/Configurable-options/System-component-selection) distinguishes cached RN-F requesters, RN-I I/O bridges and HN-F home nodes with snoop filters and optional cache capacity. The 144-crosspoint ceiling is neither a core count nor a cache-slice count.

For a key/value cache, vary page placement and stride while holding useful bytes constant. Record the busiest home, memory interface and directed data link. A remote read can visit a home for permission and obtain its data from a different source. Simulating every transaction as a requester-to-DRAM round trip loses both the directory bottleneck and possible cache-to-cache transfers.

### StarFive — StarNoC-500 / 昉·星路-500 (China)

StarNoC-500 combines fully coherent master ports, I/O coherence and snoop filtering for multicore SoCs.

The [product sheet](https://www.starfivetech.com/en/index.php?c=show&id=6&s=ip) cites MESI tracking, a typical configurable 4 MB cache, a customizable 256-bit bus and 1.2 GHz as a 12 nm reference. At one full beat per cycle that width and clock would give 38.4 GB/s on a single such path. This derived ceiling is not a published aggregate or sustained rate. Do not import the larger 700's topology or protocol revision.

For a CPU producer and coherent I/O consumer, sweep a reuse window across the cache capacity while streaming unrelated weights. Track hits, writebacks and snoop requests avoided. If the bottleneck is reuse distance, moving to a larger requester count alone need not help.

### StarFive — StarNoC-700 / 昉·星路-700 (China)

StarNoC-700 exposes ring and mesh alternatives with programmable address mapping and configurable coherent data paths.

The [Chinese specifications](https://www.starfivetech.com/index.php?c=show&id=7&s=ip) and [English product sheet](https://www.starfivetech.com/en/index.php?c=show&id=7&s=ip) describe CHI-E-based transport, 128-, 256- or 512-bit data links, up to a 12 × 12 mesh, up to 256 fully coherent requesters and up to 128 distributed coherence-control nodes. The design includes configurable transaction trackers, QoS controls and performance counters. These are parameter limits; the sources do not demonstrate every maximum operating together.

For a modest CPU-plus-NPU configuration, first compare ring and mesh at the same endpoint placement and clock target. Then sweep tracker depth. If throughput scales with outstanding transactions but not width, the system is latency-limited. A wider mesh alone will not cure that. Matching interface names or dimensions across vendors is not evidence of shared implementation or IP licensing.

### SignatureIP — C-NoC (United States)

C-NoC combines generated ring or mesh RTL with distributed coherence homes and optional system-level cache.

The [compute IP description](https://signatureip.ai/compute) specifies CHI revision E.b, configurable QoS and RTL generation through iNoCulator. Spanish processor developer Semidynamics [reports joint compatibility testing](https://semidynamics.com/newsroom/press-releases/post/semidynamics-and-signatureip-create-a-fully-tested-risc-v-multi-core-environment-and-chi-interconnect) and describes the directory architecture. That is useful evidence of integration with RISC-V cores, not a measured production clock or a reason to classify the [Milpitas-based supplier](https://signatureip.ai/about) as Spanish.

An evaluation should include a producer repeatedly transferring cache-line ownership to a consumer, then many readers sharing immutable weights. Compare the two cases at equal data volume. Count directory allocations, invalidations and outstanding misses, and repeat with the optional cache disabled. This separates the cost of enforcing ownership from the benefit of avoiding memory reads.

### EXTOLL — NOC-X (Germany, EU)

NOC-X extends the same logical 2D mesh across a chiplet boundary while carrying CHI packets inside network packets.

The [NOC-X description](https://www.extoll.com/noc) specifies four network links and two device ports per crosspoint, credit flow control, dimension-order routing and multicast on the snoop channel. The [technology portfolio](https://www.extoll.com/technology) distinguishes this digital IP from the physical die-to-die options. Snoop multicast does not establish support for general tensor broadcast.

Partition an identical mesh twice, moving the busiest home node across the die boundary in the second layout. Model additional serialization and delayed credits at the seam. Measure whether the sender runs out of credits before the package link reaches line rate. A software-transparent partition can have a visible latency penalty.

### InfiniNode Technologies — InfiniNoC (Sweden, EU)

InfiniNoC offers an optional coherence directory and a configurable system cache, including a compression-enabled variant.

The [portfolio](https://infininode.com/products/) identifies ZeroPoint's compression engine as an option. The [Ubitium license announcement](https://infininode.com/ubitium-infininode-coherent-interconnect-ip/) describes integration support for a future German processor. It does not say the earlier UB108 used this interconnect, or that the license includes every optional feature.

Compare a vision pipeline that shares activations with a controller against a stream of already compressed weights. Measure hit rate, bytes beyond the cache, compression-engine service and time to first useful word. Reducing stored size can increase effective capacity without reducing traffic on links upstream of compression. Keep the compression ratio workload-dependent.

## Merchant switch matrices for local and control paths

### Synopsys — DesignWare DW_axi (United States)

DW_axi is a configurable AXI interconnect matrix that can dedicate high-demand paths while sharing less active channels.

The [component directory](https://www.synopsys.com/dw/ipdir.php?c=DW_axi) identifies AMBA 3 and 4 AXI support. Synopsys describes [multiple address and data paths, per-channel arbitration and up to two internal pipeline stages per channel](https://www.synopsys.com/designware-ip/soc-infrastructure-ip/amba/amba-fabric.html). Its [hybrid architecture](https://www.synopsys.com/designware-ip/soc-infrastructure-ip/amba/dw-amba-hybrid.html) trades dedicated connectivity against shared resources. This is a matrix baseline, not a claim that DW_axi is a packet mesh or that Synopsys owns a partner's NoC.

For two DMA engines, local SRAM and a register block, remove illegal requester–target pairs before comparing against a routed network. Dedicated data channels help when transfers terminate on distinct banks. If both engines write the same single-port SRAM, extra crossbar connectivity cannot raise that port's service rate. Include address arbitration and write responses in the comparison.

### Nuclei System Technology — Bus_Fab (China)

Bus_Fab groups ports behind configurable local arbitration and a second level of crossbar arbitration.

Nuclei's [Chinese product announcement](https://www.nucleisys.com/newsdetail.php?id=416) describes individually configurable AXI, AHB, APB and ICB ports, round-robin and priority options, and standalone or subsystem licensing. It explicitly presents Bus_Fab as a bus matrix. Treat it as a candidate for an edge accelerator's control and peripheral island, not as evidence of a distributed tensor network.

A low-rate command source can lose twice: first within its group, then at the requested target. Compare grouping by physical proximity against grouping by service deadline. Inject command bursts while DMA and peripheral traffic are both active, and measure the maximum time between successful grants at each level. Fairness among groups need not imply equal service among individual requesters.

## Embedded silicon: shared-memory and programmable SoC paths

### Renesas — R-Car Gen 5 (Japan)

R-Car Gen 5 brings AI inference, application CPUs and real-time workloads onto a shared automotive platform.

[Renesas describes](https://www.renesas.com/en/blogs/advance-development-centralized-car-compute-and-sdv-architectures-r-car-gen-5-soc) integrated NPU and DSP resources with optional AI and graphics chiplet extensions. [Arteris identifies FlexNoC deployment](https://www.arteris.com/press-releases/arteris-network-on-chip-ip-deployed-in-renesas-next-gen-r-car-automotive-technology/) in the Gen 5 series with resilience and memory traffic management. That is evidence of a commercial Japanese integration, not of a second licensable Japanese NoC. Compute TOPS do not establish the memory service available to the NPU.

Replay periodic sensor input and simultaneous display, CPU and NPU bursts. Measure deadlines missed by each class as the AI workload increases. Add the extension as a separate bridge and memory contender; doubling compute resources can worsen latency when they share a saturated return path.

### Socionext — 5 nm automotive SoC family (Japan)

Socionext's integration is a case study in selecting a fabric partly for the physical implementation and reliability options.

The [joint disclosure](https://www.arteris.com/press-releases/arteris-ip-supports-socionexts-5nm-automotive-chip-production/) identifies FlexNoC with the Resilience Package in multiple automotive chips, including a 5 nm design for applications such as driver assistance. It does not disclose a sellable model number, router graph, selected features per path or neural-network throughput. Treat this as a family deployment, not a benchmark or an independently purchasable IP block.

Compare two layouts of an image pipeline with identical endpoints and traffic. One minimizes pipeline stages and the other shortens long paths by inserting stages. Obtain post-route clock and maximum transaction latency before ranking them; cycle count without operating frequency can reverse the result. Keep any added reliability overhead explicit until measured.

### Andes Technology — QiLai SoC (Taiwan)

QiLai documents the boundary between a multicore processor cluster, a vector engine and a commercial top-level NoC.

In its [platform announcement](https://www.andestech.com/en/2024/05/21/andes-technology-and-arteris-partner-to-accelerate-risc-v-soc-adoption/), Andes explicitly identifies Arteris FlexNoC for on-chip connectivity. The development platform combines a four-core AX45MP cluster at 2.2 GHz with an NX27V vector processor at 1.5 GHz and AXI-connected DDR, SRAM, PCIe and general I/O subsystems. These are processor clocks, not NoC clocks. This is a named integration, not a second independently offered fabric.

Time a vector kernel with inputs staged in SRAM and again with DDR-resident inputs while the CPU streams data. Account for launch, buffer handoff and synchronization separately. AXI connectivity and internal CPU coherence do not establish the vector engine's cache visibility for every mapping; verify the platform's memory attributes and synchronization rules before assigning zero-cost sharing.

### AMD — Versal programmable NoC (United States)

Versal exposes a hardened packet network whose published link ceilings make packetization costs directly testable.

In [PG313's physical-link specification](https://docs.amd.com/r/en-US/pg313-network-on-chip/Physical-Link-Raw-Bandwidth), a 1 GHz link carries up to 16.0 GB/s of read responses in the return direction. In the write-request direction a header flit reduces the corresponding payload limit to 12.8 GB/s for 64-byte writes or 15.06 GB/s for 256-byte writes. The [packet switch](https://docs.amd.com/r/en-US/pg313-network-on-chip/NoC-Packet-Switch) supports eight virtual channels per port in each direction. These numbers describe the PG313 architecture, not all Versal generations.

Use this as a simulator unit test: four 16-byte payload flits plus one header deliver 80% of raw rate; sixteen plus one deliver about 94.1%. The read request still takes space on its own path. A model that starts at the derated write number and then injects another header charges the overhead twice.

### Axelera AI — Metis AIPU (Netherlands, EU)

Metis uses a packet network to connect four in-memory-compute AI cores to a substantial shared SRAM tier.

Axelera's [technical description](https://community.axelera.ai/product-updates/the-metis-ai-platform-a-technical-deepdive-125) identifies 4 MiB of L1 and 1 MiB of computational memory per core, plus 32 MiB of shared L2 SRAM. The NoC separates control and data transfers and offers over **1 Tb/s aggregate** to shared memories. That is over 125 GB/s in decimal bytes across the stated aggregate, not 1 TB/s, not per core, and not a specified one-way bisection. The [platform announcement](https://axelera.ai/news/axelera-ai-announces-metis-ai-platform) also distinguishes the external memory controller.

Evaluate independent camera streams on separate cores against a pipeline partitioned across cores. The first duplicates some weights; the second moves intermediate activations through shared storage. Compare data crossing L1 boundaries per frame and overlapping L2 demand, especially at feature-map size changes. The quoted aggregate alone cannot select the better mapping.

### Cambricon — MLU270 / 思元270 (China)

MLU270 exposes cluster-local staging as a software technique for reducing contention on the chip-wide memory network.

The [BANG C developer guide, §4.4](https://forum.cambricon.com/uploadfile/user/file/20201125/1606289569710855.pdf) describes 16 compute cores in four clusters, a NoC and four DDR controllers. The four cores in each cluster share on-chip SRAM. Cambricon's [matrix multiplication walkthrough](https://forum.cambricon.com/index.php?a=show&c=index&catid=33&id=492&m=content) uses a memory core to stage data from global memory into SRAM, then distribute it to local memories while pipelining transfers and compute.

This is a documented earlier-generation implementation. For four consumers of the same block, compare four independent global reads with one staged read, a cluster barrier and four local reads. For disjoint blocks, staging may still improve transfer scheduling but cannot remove duplicate bytes that never existed. Neither case proves router-level multicast or a particular mesh topology.

### FuriosaAI — RNGD memory networks (South Korea)

RNGD makes the distinction between chip-wide memory reach and local slice bandwidth visible to kernel authors.

Furiosa's [Hot Chips account](https://furiosa.ai/blog/hot-chips-2024-recap-the-global-unveiling-of-rngd) describes channel interleaving across 16 HBM channels and 1.5 TB/s of chip memory bandwidth. Its [memory guide](https://developer.furiosa.ai/furiosa-opt/book/moving-tensors/memory-performance.html) describes two clusters, each with eight Data Memory Networks (DMNs) of 32 ring-connected slices. A DMN supplies 128 B/cycle on its shared path; a 256-byte transfer occupies it for two cycles. Interleaving a pair can sustain 256 B/cycle. The [DMA guide](https://developer.furiosa.ai/furiosa-opt/book/moving-tensors/dma-engine.html) assigns one engine per pair.

Alternate requests across the pair, then sweep the slice and bank stride. The guide gives DMA lower priority than fetch and commit, so an apparently balanced stream can still stall at one bank. Count per-bank service gaps as well as bytes per cycle. The chip's HBM rate is a shared resource, not a private allowance for every processing element.

## Embedded silicon: explicit exchange, multicast and local cooperation

### NVIDIA — Hopper H100 thread-block cluster network (United States)

Hopper allows co-scheduled thread blocks to access one another's shared memory over a dedicated local network.

NVIDIA's [Hopper architecture description](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/) locates this streaming-multiprocessor network within a GPU Processing Cluster. The [CUDA programming guide](https://docs.nvidia.com/cuda/cuda-programming-guide/pdf/cuda-programming-guide.pdf) defines a portable maximum of eight thread blocks per cluster, subject to smaller hardware or partition limits. Distributed shared memory supports remote loads, stores and atomics. [Asynchronous copies](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/async-copies.html) also support multicast to multiple blocks' shared memories.

Compare placing one copy of a reused operand in a peer block against replicating it by multicast. The first saves destination storage but incurs repeated remote accesses; the second consumes more storage and can reduce occupancy. Include cluster synchronization and keep owning blocks alive until all peer accesses finish. This programming contract reveals neither a chip-wide router graph nor a numerical per-link bandwidth.

### Tenstorrent — Wormhole B0 dual NoCs (United States)

Wormhole B0 exposes two physically separate torus networks traveling in opposite directions.

Tenstorrent's [NoC specification](https://github.com/tenstorrent/tt-isa-documentation/blob/main/WormholeB0/NoC/README.md) defines a 32-byte flit and a packet containing one header followed by up to 256 data flits. The [routing specification](https://github.com/tenstorrent/tt-isa-documentation/blob/main/WormholeB0/NoC/RoutingPaths.md) sends unicast traffic right then down on NoC 0, up then left on NoC 1, with wraparound. Broadcasts can use different major axes. The company [identifies its headquarters in Santa Clara and an office in Toronto](https://tenstorrent.com/en/newsroom/tenstorrent-announces-groundbreaking-engineering-training-program-commissioned-by-japanese-governmen).

A tile one position to the left can be a single hop on one network and almost a full row away on the other. Compute each route on its actual directed graph; a shortest-path bidirectional torus is the wrong abstraction. For a read, trace the small request and the large return separately. Minimizing request hops can put the bulk response on an already overloaded path.

### Graphcore — GC200 IPU exchange fabric (United Kingdom)

GC200 organizes communication as a scheduled exchange between local-compute phases.

Graphcore's [hardware guide](https://docs.graphcore.ai/projects/ipu-programmers-guide/en/latest/about_ipu.html) describes 1,472 tiles with 624 KB of local SRAM per tile. Its [programming model](https://docs.graphcore.ai/projects/memory-performance-optimisation/en/latest/understand-ipu-programming-model.html) describes bulk-synchronous execution and quotes about 47 TB/s for exchange within an IPU. This is a fabric-level figure, not pairwise service or evidence of physically dedicated wires between every pair of tiles.

For a sparse layer, calculate the maximum tile compute time before synchronization and the busiest receiver during exchange. Balancing nonzero weights can reduce the first while increasing the second if many partitions send to the same tile. Compare whole supersteps, including barrier wait, against a placement that duplicates a small read-only tensor to reduce exchange demand.

### Preferred Networks — MN-Core 2 (Japan)

MN-Core 2 exposes a tree of explicitly scheduled memory transfers, including broadcast, distribution and reduction.

The [Japanese developer manual](https://projects.preferred.jp/mn-core/assets/mncore2_dev_manual_ja.pdf) describes eight level-2 blocks per chip, eight level-1 blocks beneath each, 16 matrix arithmetic blocks per level-1 block and four processing elements per matrix block: 4,096 processing elements. The [white paper](https://projects.preferred.jp/mn-core/assets/MN-Core_2_whitepaper_ja.pdf) describes transfers under instruction control rather than cache replacement. The [programming exercise](https://mncore-challenge.preferred.jp/mnist/problem/dram_dl_16) illustrates a limit: one DRAM cannot directly broadcast across groups to all eight level-2 memories in a single instruction.

Partition a matrix by a dimension that permits repeated use below one tree branch. Compare reducing partial sums locally against sending all partials upward. Charge the actual transfer instructions, including any rearrangements at group boundaries. The number of descendant processors is not the number of independent unicast channels available at the root.

### Cerebras Systems — WSE-3 fabric (United States)

WSE-3 distributes computation across a wafer-scale grid whose routers forward small messages on software-configured routes.

Cerebras reports [900,000 cores and 214 petabits/s of aggregate peak fabric bandwidth](https://www.cerebras.ai/blog/supercharge-your-hpc-research-with-the-cerebras-sdk). The [SDK architecture notes](https://labs.cerebras.ai/reference/architecture/) describe four neighbor ports plus the local compute port, 32-bit data wavelets with routing metadata, and 24 virtual channels called colors. Each port moves one wavelet per cycle per direction, shared by the colors. A broadcast head waits for every selected output to accept its copy.

This is a useful boundary case for locality. A stencil can exploit many short links concurrently; a transpose must send traffic across a much narrower cut. Introduce one delayed consumer in a fan-out tree and watch how far backpressure propagates. Separate colors may protect unrelated traffic, but they cannot multiply the throughput of a shared physical port. The wafer aggregate is not an off-wafer or bisection rate.

### Kalray — MPPA-256 data and control networks (France, EU)

MPPA-256 provides a historical example of physically distinct, explicitly addressed data and control networks.

In the [design team's HPEC paper](https://ieee-hpec.org/2013/index_htm_files/44.pdf), 16 compute clusters and four I/O subsystems connect to two bidirectional 2D tori with wormhole route encoding. The data network provides source regulation; the two networks differ in buffering and endpoint interfaces. Each cluster has 2 MB of shared memory in 16 banks and a DMA engine quoted at **3.2 GB/s total full duplex**. That figure belongs to the cluster DMA, not each direction of every router link.

Use this general-purpose manycore as a reference for a streaming inference pipeline, not a current AI benchmark. Compare independent control wires with virtual channels sharing the tensor path. Separate networks can preserve notification latency during a burst, but control messages that trigger DMA still wait for the cluster's memory and DMA resources.

## Open RTL and research architectures

### PULP Platform — FlooNoC (Switzerland and Italy)

FlooNoC dedicates wide physical channels to bulk AXI4 transfers and narrow channels to latency-sensitive traffic.

The [open RTL and generator](https://github.com/pulp-platform/FlooNoC) separate transaction handling at network interfaces from forwarding at routers. The [ETH Zurich and University of Bologna study](https://arxiv.org/html/2409.17606v2) reports an 8 × 4 mesh in a 12 nm implementation. At 1.26 GHz a 512-bit data path has a peak of about 645 Gb/s in one direction, or 1.29 Tb/s duplex. The authors report 0.15 pJ **per byte per hop** at 0.8 V. These are implementation and simulation results, not production measurements across process corners.

Use this as a reproducible wide-link baseline. Hold delivered bytes and clock constraints fixed while varying channel separation and placement. Include interface reorder storage, high-metal routing pressure and activity when the wide path is mostly empty. Treat a per-hop energy estimate separately from SRAM, DMA and endpoint energy.

### RV-BOSC — OpenNoC (China)

OpenNoC exposes the implementation details needed to model a coherent transaction as multiple routed messages.

The [Chinese README and RTL](https://github.com/RV-BOSC/OpenNoC) target AMBA CHI 0050E.b and include HN-F, HN-I, RN-I, SN-F and crosspoint logic, testbenches, and mesh and ring generation tools. The documented HN-F has a fixed 64-byte L3 line and a 256-bit data field. The single-channel crosspoint primitive requires integration by channel type; its internal snoop routing adds a target identifier. That addition is an implementation detail, not a universal CHI wire field.

Start with a full-line response: the data alone needs two 32-byte beats. Then account for requests, snoops, completions and any retries from the actual transaction. Compare RTL traces against the abstract model one channel at a time. An available repository is evidence of inspectable logic, not proof of exhaustive protocol compliance or a production-ready coherent subsystem.

### MIT — Eyeriss v2 hierarchical mesh (United States)

Eyeriss v2 changes the distribution pattern independently for different operands as layer reuse changes.

The [research paper](https://arxiv.org/html/1807.07928v2) and [MIT publication](https://eems.mit.edu/wp-content/uploads/2019/04/2019_jetcas_eyerissv2.pdf) describe an 8 × 2 mesh of 16 clusters with 12 processing elements each. Local all-to-all connectivity remains small; the upper mesh connects clusters. The hierarchical network supports unicast, broadcast, grouped multicast and interleaved multicast. These are configured data paths, not a general cache-coherent network.

The authors' examples explain why a single broadcast benchmark misleads. In their depthwise mapping, weights can be broadcast while activations differ; a small-batch fully connected mapping reverses those roles. Replay both with the same number of active processing elements. Compare source reads and link traffic for weights and activations separately, then check whether partial-sum movement becomes dominant.

### TU Dresden and collaborators — SpiNNaker2 (Germany, EU)

SpiNNaker2 separates narrow configuration traffic from a data network that transfers a complete packet in one flit.

The [developer documentation](https://spinnaker2.gitlab.io/external/documentation/hardware/11-NoC/) specifies 32-bit wormhole flits on the configuration network and 192-bit packets on the data network, with dimension-order or lookup routing and local multicast to processing elements within a quad. A packet can contain up to 128 data bits; 192 bits is not the application payload. The [research team's system description](https://fis.tu-dresden.de/portal/files/59466308/2412.15021v2.pdf) identifies 152 processing elements per chip and distinguishes the separate router for communication between chips.

For event-driven inference, preserve both mean firing rate and burst correlation. A synchronized population can overload one router output despite a low long-term average. Compare random placement with placement that puts frequent recipients in one quad, and report event delivery before the simulation timestep expires. This research platform offers a different service objective from dense tensor streaming.

## Choosing a fabric for an AI workload

The strongest division across these designs is **who decides where a copy lives**. A coherent home tracks cached copies at runtime. A DMA program transfers ownership between buffers. A compiler can arrange simultaneous delivery to a known set of peers. Choosing the wrong contract often costs more than an extra router hop.

- **Prefill and dense matrix multiplication:** First map operand reuse. If a row of tiles needs the same panel, compare source replication with a branching path and private copies with shared staging. Eyeriss and MN-Core expose the distribution pattern directly; Hopper constrains it to a cluster. If the operands differ, favor independent injection and enough SRAM ports over wider broadcast.
- **Autoregressive decode:** Small batches expose fixed latency and the number of reads that can be outstanding. Sweep context length, page size and address mapping. A coherent descriptor path can coexist with explicitly moved key/value blocks. If a home or memory bank saturates while most links are idle, change placement or interleaving before adding links.
- **Mixture of experts:** Dispatch is a skewed many-to-many exchange followed by a combine phase. Replay actual expert choices, including consecutive hot tokens. Compare expert replication, batching and alternate routes; charge replica updates and the delay needed to form a batch. Track the last token to finish, not just mean link utilization.
- **Training reductions:** Distinguish multicast from arithmetic combination. A router that replicates weights need not add gradients. Compare partial reduction near producers with forwarding all partials to a root; include accumulator bandwidth, precision, synchronization and any required numerical ordering.
- **Edge vision and event processing:** Measure deadline misses under interference. A physically separate control network, virtual queues and a memory-aware priority policy solve different problems. Choose between them after locating the first shared queue at which urgent traffic waits.

Commercial NoCs offer configurable endpoints, timing assistance and integration collateral. Embedded fabrics often expose stronger workload-specific operations but only inside a particular programming model. Open RTL lets a team change those operations and inspect the cost, while shifting integration and verification work to the team. A sensible comparison therefore starts with a local matrix, a non-coherent DMA network and a coherent or collective-capable alternative, all serving the same placement and workload.

## Building a simulator that preserves the bottleneck

Start with a directed graph. Give each physical edge a width, clock, pipeline delay, flow-control unit and available queue space. Keep request, response, snoop and data classes distinct even when they later contend for one physical edge. Give endpoints injection and ejection limits, outstanding transaction slots, bank mappings and service times. Connect the external memory model at the controller queue, not at each tile.

Represent each operation by its release dependency, source, destination set, useful bytes, address, operation type, ordering domain and completion rule. A layer trace should distinguish “issued,” “data arrived,” “all consumers ready” and “buffer reusable.” A static timestamp replay is useful for measuring offered load, but it can issue dependent work impossibly early after congestion changes. For end-to-end timing, let completions release successors.

**1. Check serialization.** For one directed link moving one flit per cycle, raw bandwidth is `W × f / 8` bytes/s for `W` bits at `f` Hz. If a packet carries `P` useful bytes in `ceil(P / F)` data flits of `F` bytes plus `H` same-sized overhead flits, the useful fraction is `P / ((ceil(P / F) + H) × F)`. Account separately for sideband headers, partial beats and traffic in the reverse direction. Do not impose a separate header flit on hardware that carries metadata beside the data.

**2. Find the overloaded cut.** For each directed edge, sum the transmitted bytes of flows crossing it during a phase, counting a multicast once before each branch and separately after it. For fixed routes, `max(edge bytes / edge raw rate)` is a lower bound on phase duration. Apply the same test to injection ports, SRAM banks and controller queues. For unknown routes, compare the bytes that must cross a partition with the sum of link rates crossing in the required direction.

**3. Check concurrency.** A path with a 100 ns request-to-completion time needs at least `64 GB/s × 100 ns = 6,400 bytes` outstanding to sustain 64 GB/s of payload. With independent 64-byte responses that is 100 live requests, assuming no other limit. Sixteen such slots cap the ideal rate at 10.24 GB/s. This is a latency–bandwidth bound, not a prediction that 100 slots suffice under contention. Also check each hop's credit-return delay against available flit buffers.

**4. Revisit the opening example.** On a hypothetical 256-bit, 1 GHz trunk, ignoring headers and stalls, each cycle transfers 32 bytes. Eight 4 KiB copies need 1,024 cycles on that trunk. One copy branching after it needs 128 cycles. If the alternative is staging in shared SRAM, eight reads through a single 32-byte/cycle port still need 1,024 cycles. With eight independent downstream ports, each needs only 128. The apparent eightfold gain becomes real only if the downstream paths and receivers keep up.

**5. Estimate energy at the right boundary.** Count link byte-hops, router traversals, buffer reads and writes, directory probes and memory accesses. Multiply by calibrated costs for the same implementation, adding static power over elapsed time. Avoid counting routers twice when a published per-hop number already includes them. For wide idle links, test activity and clock-gating assumptions rather than scaling energy from peak bandwidth.

## Validation, maturity and limits of the evidence

Validate from a single transfer outward. A project can use [gem5 Garnet](https://www.gem5.org/documentation/general_docs/ruby/garnet-2/) and its [synthetic traffic tester](https://www.gem5.org/documentation/general_docs/debugging_and_testing/directed_testers/garnet_synthetic_traffic/) for conventional routed baselines. Explicit branch replication, a scheduled exchange or a collective tree requires corresponding model logic; a generic mesh configuration does not supply those semantics automatically.

1. **Calibrate the idle path.** Sweep message size, distance and direction. Fit fixed injection/ejection delay, hop delay and serialization separately. Reproduce the Versal header example, Wormhole direction changes and the two-beat OpenNoC data transfer before adding queueing.
2. **Force a single bottleneck.** Run one-to-one, all-to-one, transpose, nearest-neighbor and fan-out with one slow receiver. Sweep offered load through saturation. Record admitted and delivered payload, per-direction occupancy, queue depth, credit stalls and time to drain after injection stops. A network delivering more useful data than its limiting cut allows needs an accounting explanation.
3. **Check correctness under backpressure.** Verify exactly the intended deliveries, ordering, data visibility, credit conservation and eventual drain under fair service. Test responses blocked behind requests and simultaneous evictions at full directory occupancy. Review channel dependencies for cycles; a finite run without a stall is not a deadlock proof.
4. **Cross-check independent evidence.** Compare a small generated configuration against RTL waveforms, then map counters or hardware microbenchmarks onto the same events. Fit on one traffic mix and reserve different sizes, strides and fan-outs for validation. Report absolute latency error, throughput error and whether the predicted bottleneck matches observation. Keep a range for undisclosed queue depths or arbitration rules.
5. **Make a workload decision.** Publish the workload shape, mapping, precision, batch, warm-up, measurement interval and random seeds alongside tokens/s or frames/s, tail latency, energy per useful operation and resource cost. Compare candidates at equal area or power where possible, and show whether the ranking changes under plausible clocks and buffering.

The public evidence supports architectural choices more strongly than vendor rankings. An IP ceiling is not a routed customer instance; a documented instruction is not a disclosure of the underlying switch; a post-layout estimate is not a silicon measurement. For a purchasing decision, request the generated topology, protocol options, implementation corner, verification scope and workload traces for the configuration being offered. For an architectural decision, retain the simplest design that meets both the steady-state throughput target and the worst relevant handoff deadline.
