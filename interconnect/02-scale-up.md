# Off-chip AI scale-up: from a pair of dies to a pod

**16 December 2026 · 24 product and family reports**

## What makes a useful scale-up domain?

An eight-GPU AMD MI300X board and an eight-GPU NVIDIA HGX H100 advertise almost the same peak bandwidth per GPU: 896 and 900 GB/s, counting both directions. Give one GPU a single busy peer and the similarity disappears. The AMD board dedicates one of seven links to that peer. The NVIDIA board lets traffic to one peer use the switched fabric. Give every GPU seven equally busy peers and the comparison changes again. The right starting point for a purchase or a simulation is **who sends how many bytes to whom, and when**.

Here, *scale-up* means the tightly coupled domain used to split a model or operation across accelerators. A physical server is not a reliable boundary. A Google TPU slice can span many cabinets; an Ethernet port can connect two accelerators on one board. *Scale-out* is the next communication domain, usually reached through a network adapter or separate ports. This book also covers the boundaries of scale-up: die-to-die links, host I/O, memory expansion, and the engineering products used to build a fabric. None is credited with the capabilities of a complete accelerator network.

The reports describe specific builds. A production machine, a cloud configuration, an orderable switch, demonstrated interface IP and a test instrument answer different procurement questions. Regions identify the vendor or engineering origin, not manufacturing sites or availability. Links point to vendor specifications, operator documentation or engineering papers. A published peak is not a benchmark; all experiments below are proposals, not reported results.

## How to read the numbers

Use decimal GB/s and TB/s unless the source says GiB/s. Divide Gb/s by eight to get GB/s, before protocol overhead. A **bidirectional** sum counts send and receive together. Where symmetric, half that number is the one-way ceiling. A **per-chip** sum covers all the chip's ports, a **pair** rate covers a route between two endpoints, and a **cut** counts only links crossing a specified partition. An endpoint sum counts a delivered byte at both the sender and receiver. Adding up port ratings is not a measurement of useful data delivered.

Build a directed graph with separate send and receive limits, links, switch ports and destination memory paths. For a communication phase, let `V(e)` be routed bytes on resource `e`, `B(e)` its one-way payload rate, and `L` the latency of the longest chain of dependent operations without queueing. A useful lower bound is `max(L, max_e V(e)/B(e))`. Include endpoints and shared cuts among the resources. For a remote read, charge the request and response to opposite directions. For a multicast, count one copy before replication and multiple copies after it.

A reproducible comparison starts with a single pair, a permutation of disjoint pairs, uniform all-to-all, then a skewed mixture-of-experts (MoE) dispatch and return. Keep useful bytes per rank fixed when changing placement. Sweep 4 KiB, 1 MiB and 64 MiB per rank to separate startup from sustained transfer. Record the slowest rank, p50 and p99 completion time, useful bytes/s and utilization of the busiest resource. Add measured compute overlap only after the communication model matches those tests.

## NVIDIA: five generations of switched GPU communication

### NVIDIA — DGX-2 and HGX-2, NVLink 2 and first-generation NVSwitch (United States)

DGX-2 made all 16 V100 GPUs reachable at full endpoint width by joining two switched eight-GPU boards. This historical production design is a useful counterexample to the idea that uniform peak bandwidth implies identical physical paths.

Each V100 had six links, each rated at 25 GB/s per direction. Each board had six 18-port crossbar chips. A GPU used one link to each switch; each switch also used eight ports toward the opposite board. The resulting 48 inter-board links give **1.2 TB/s each way**, or the 2.4 TB/s bidirectional bisection in [NVIDIA's HGX-2 design](https://developer.nvidia.com/blog/hgx-2-fuses-ai-computing/). A local transfer traverses one switch; a remote transfer traverses two and a bridge. The [NVSwitch implementation](https://developer.nvidia.com/blog/nvswitch-leveraging-nvlink-to-maximum-effect/) describes the crossbar and port allocation.

**Experiment.** Pair the eight GPUs on each board locally, then pair every GPU with its opposite-board counterpart. A full-width model should preserve the large-message throughput ceiling while exposing the extra hop in the small-message test. Reduce bridge capacity alone to see when placement starts to dominate.

### NVIDIA — DGX A100, NVLink 3 and second-generation NVSwitch (United States)

DGX A100 doubled V100's endpoint bandwidth by doubling the link count, not the bytes per logical link. The production eight-GPU system used six switch chips, with two links from every A100 to each switch.

The [Ampere architecture description](https://developer.nvidia.com/blog/nvidia-ampere-architecture-in-depth/) specifies 12 links at 25 GB/s each way: **300 GB/s transmit and 300 GB/s receive per GPU**. The [DGX A100 system design](https://developer.nvidia.com/blog/defining-ai-innovation-with-dgx-a100/) quotes 4.8 TB/s for eight endpoints in both directions. Under a permutation, all eight senders together can inject at most 2.4 TB/s. A different [four-GPU HGX A100 board](https://developer.nvidia.com/blog/introducing-hgx-a100-most-powerful-accelerated-server-platform-for-ai-hpc/) uses direct links and specifies 200 GB/s bidirectional per pair. The GPU name alone does not select the topology.

**Experiment.** Compare four active ranks on the switched eight-GPU machine with four ranks on the direct board. Run one large pair transfer and then concurrent exchanges with all three peers. Measure how much capacity the switched build can concentrate on an idle peer.

### NVIDIA — HGX H100 and H200, NVLink 4 and third-generation NVSwitch (United States)

Hopper brought reduction and multicast engines into the GPU switch, changing the traffic generated by eligible collectives. The production eight-GPU [HGX H100 and H200 systems](https://developer.nvidia.com/blog/nvidia-nvlink-and-nvidia-nvswitch-supercharge-large-language-model-inference/) have four switch chips.

Each H100 has 18 links totaling **900 GB/s bidirectional**, or 450 GB/s per direction. Each [third-generation NVSwitch](https://developer.nvidia.com/blog/?p=53977) has 64 ports and a 3.2 TB/s full-duplex port sum. NVIDIA's SHARP hardware can combine operands and replicate results in the switch. This can reduce GPU work and transmitted bytes for a supported reduction; a personalized expert exchange still has to deliver distinct payloads. Switch arithmetic is a separate resource from port bandwidth.

**Experiment.** For eight ranks, compare a conventional ring all-reduce of an `M`-byte vector, with `2 × 7/8 × M` bytes sent per rank, against a modeled switch reduction followed by multicast. Sweep the reduction engine's service rate. Run all-to-all as a control with no arithmetic offload.

### NVIDIA — GB200 and GB300 NVL72, NVLink 5 Switch (United States)

Blackwell moved the nonblocking GPU domain from a baseboard to a 72-GPU liquid-cooled rack. Both the [DGX GB200 fabric](https://docs.nvidia.com/dgx-superpod/reference-architecture-scalable-infrastructure-gb200/latest/network-fabrics.html) and [GB300 reference design](https://docs.nvidia.com/reference-architectures/nvl72-ai-factory/components) document 18 compute trays and nine switch trays.

Each switch tray holds two ASICs. Each GPU has one copper connection to each of the 18 ASICs for **1.8 TB/s bidirectional per GPU**. The often-quoted 130 TB/s is `72 × 1.8 = 129.6 TB/s` rounded. Even an ideal one-way 36-to-36 exchange is bounded by `36 × 0.9 = 32.4 TB/s`. This design makes large expert groups practical within a rack, but the [cable cartridges, cooling and switch management](https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html) are shared infrastructure. A second rack does not automatically join the first NVLink domain.

**Experiment.** Simulate a balanced 72-expert dispatch, then double demand for one expert at fixed total tokens. Compare the value of replicating that expert inside the rack with moving it across the separate scale-out network. Track destination queues and remote bytes, not just average NVLink utilization.

### NVIDIA — Vera Rubin NVL72, NVLink 6 Switch (United States)

Vera Rubin keeps the 72-GPU domain but doubles the number of switch ASICs per tray and supports servicing switch trays during operation. The [hardware guide](https://docs.nvidia.com/dgx/dgxvr-user-guide/hardware.html) lists nine trays with four 72-port ASICs each. NVIDIA [reported production racks and early customer use at CoreWeave](https://blogs.nvidia.com/blog/coreweave-agentic-ai-vera-rubin/) in September 2026.

There is a material specification discrepancy. The [NVLink comparison page](https://www.nvidia.com/en-us/data-center/nvlink/) labels its figures preliminary and lists **3.0 TB/s bidirectional per GPU**; the [rack reference architecture](https://docs.nvidia.com/reference-architectures/vera-rubin-nvl72-ai-factory/system-hardware) agrees on 216 TB/s aggregate and 36 links per GPU. The [March launch description](https://developer.nvidia.com/blog/nvidia-vera-rubin-pod-seven-chips-five-rack-scale-systems-one-ai-supercomputer/) instead quotes 3.6 TB/s and about 260 TB/s. These are different sizing inputs, not independent capacities. Confirm the installed configuration before committing to a throughput target.

**Experiment.** Run the same permutation at both published rates. Then model one tray under maintenance: removing four of 36 equal-width paths leaves an ideal 8/9 of the original injection capacity. Compare that bound with completion time under uneven rerouting; hot serviceability does not guarantee unchanged latency.

## Direct GPU and processor fabrics

### AMD — Instinct MI250 and MI250X Infinity Fabric (United States)

MI250 exposes two compute dies per module as separate GPU devices, so even the first step in rank placement crosses a meaningful hardware boundary. In AMD's [documented four-module node](https://rocm.docs.amd.com/en/latest/reference/gpu-arch/mi250.html), eight graphics compute dies share neither one uniform memory path nor one uniform peer link.

Four 16-wide Infinity Fabric links join the dies inside each module, delivering **200 GB/s one way, 400 GB/s bidirectional**. An external xGMI link provides 50 GB/s one way; selected inter-module pairs have two. Those widths apply to the pictured wiring, not every system sold with an MI250. The mature design offers a fast partner for pairwise tensor splitting, but a poor rank numbering scheme can send that same traffic over a quarter-width path.

**Experiment.** Map four communicating pairs first within modules, then across double-link and single-link external routes. Use a 64 MiB exchange and compare serialization time with an eight-rank ring. A model that collapses each module into one endpoint cannot distinguish the first two placements.

### AMD — Instinct MI300X and MI350X eight-GPU Infinity Fabric platforms (United States)

These baseboards dedicate a physical xGMI path to each of seven peers instead of routing through a central GPU switch. The eight-GPU complete graph has 28 physical pair connections and no intermediate switch arbitration on a direct transfer.

For MI300X, [AMD's RCCL measurements](https://rocm.blogs.amd.com/software-tools-optimization/mi300x-rccl-xgmi/README.html) show **64 GB/s theoretical one way per pair** and about 45–48 GB/s achieved in its tests. Seven paths yield 448 GB/s theoretical one-way injection. The [MI350X platform brief](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/product-briefs/amd-instinct-mi350x-platform-brochure.pdf) specifies seven **144 GB/s bidirectional** links, giving 504 GB/s one way in aggregate. These figures are for those board specifications, not a universal setting for every MI350-series SKU.

**Experiment.** Hold each rank's payload at 64 MiB and spread it across one, three and seven peers. Compare direct sends with a software relay through otherwise idle GPUs, charging the relay for extra reads, writes and link use. Fit MI300X efficiency to the measured range; do not carry it over to MI350X without calibration.

### Graphcore — IPU-M2000 IPU-Link and IPU-POD (United Kingdom)

Graphcore extended a switchless processor fabric across stackable machines while keeping the host connection separate. The historical [IPU-M2000 data sheet](https://docs.graphcore.ai/projects/graphcore-ipu-m2000-datasheet/en/latest/product-description.html) describes four GC200 processors in a 1U machine with eight external IPU-Links. The Graphcore figures in this section come from indexed documentation; the original pages could not be retrieved directly for this edition.

The quoted **2 Tb/s bidirectional** for that set of links is 250 GB/s per machine, not per IPU. The directly connected stack supports up to eight machines. Gateway links extend connectivity over 100GbE, while the RoCEv2 host interface serves another purpose. A [POD16 deployment](https://docs.graphcore.ai/projects/ipu-pod16-datasheet/en/latest/product-description.html) is a useful example of why dividing a host NIC rate by accelerator count can give the wrong answer for a parallel program's exchange phase.

**Experiment.** Partition a 16-stage graph over four machines, first in contiguous blocks and then round-robin. Count bytes crossing machine boundaries and measure the longest exchange at each synchronization barrier. Increase input traffic separately to identify whether the bottleneck is host delivery or the IPU fabric.

## Cloud scale-up: topology is part of the instance

### Google — Cloud TPU v6e Trillium ICI (United States)

Trillium exposes a two-dimensional torus whose published bisection is much smaller than its endpoint sum. The [Cloud TPU v6e configuration](https://docs.cloud.google.com/tpu/docs/v6e) lists four inter-chip interconnect (ICI) ports, **800 GB/s bidirectional per chip** and a 256-chip Pod.

A 16 × 16 torus with four equal links per chip has 100 GB/s per directed neighbor edge. A straight half-Pod cut crosses two sets of 16 edges because the grid wraps. Its one-way capacity is therefore `32 × 100 = 3,200 GB/s`, matching Google's 3.2 TB/s bisection figure. The same page lists 102.4 TB/s for Pod all-reduce bandwidth. That metric is not the capacity available to shuffle arbitrary data between the two halves.

**Experiment.** Compare nearest-neighbor halo exchange with a permutation sending every chip's data eight columns away. Balance equal-length paths in both directions, then force all ties in one direction. Observe how routing affects the cut even when the number of bytes per chip never changes.

### Google — TPU7x Ironwood ICI and optical circuit switching (United States)

Ironwood builds a three-dimensional scale-up fabric from 64-chip cubes joined by reconfigurable optical circuits. The [TPU7x service documentation](https://docs.cloud.google.com/tpu/docs/tpu7x) specifies **six links at 200 GB/s bidirectional each**, 400 GB/s per axis and 1,200 GB/s per chip. A Pod contains up to 144 cubes, or 9,216 chips; the service documents separate arrangements for slices above 2,048 chips.

Google's [TPU architecture guide](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm) describes copper within a cube and optical links through circuit switches at cube boundaries. An optical circuit selects neighbors in a torus or twisted torus. It does not give each packet a direct route to any of 9,215 peers. The extra dimension improves placement options, while slice shape and inter-cube traffic still determine congestion.

**Experiment.** On a documented 4 × 8 × 8 slice, assign contiguous 64-rank groups to cubes, then stripe each group over all four cubes. Replay the same tensor reductions and expert exchanges. Count optical crossings, maximum link load and p99 phase time with the circuit map fixed for the job.

### AWS — EC2 Trn2 UltraServer NeuronLink-v3 (United States)

Trainium2 adds a third torus dimension by connecting matching chip coordinates across four EC2 instances. Each `trn2u.48xlarge` contains 16 chips on a 4 × 4 torus. Four-instance rings join the planes into a 64-chip UltraServer, as shown in the [Trn2 architecture guide](https://awsdocs-neuron.readthedocs-hosted.com/en/latest/about-neuron/arch/neuron-hardware/trn2-arch.html).

AWS lists **1,024 GiB/s per chip within an instance and 256 GiB/s per chip between instances**. The [collectives guide](https://awsdocs-neuron.readthedocs-hosted.com/en/latest/neuron-runtime/about/collectives.html) describes bidirectional neighbor links; the Trn2 table does not label these totals as one-way rates. Keep the two budgets separate and preserve binary units. The additional dimension increases the size of tightly coupled jobs, but it gives fewer aggregate bytes to traffic leaving a plane. Elastic Fabric Adapter (EFA) networking is a separate path.

**Experiment.** Place a 16-way tensor group inside a plane and then across four planes. Compare a flat reduction against reduction within each plane followed by an inter-plane exchange. Fit send-only and simultaneous send/receive rates independently, and report the fraction of time the third dimension is busy.

### AWS — EC2 Trn3 UltraServer NeuronLink-v4 and NeuronSwitch-v1 (United States)

Trainium3 replaces the regular torus with address-routed DMA over a mix of switches and direct links. AWS [announced general availability](https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-ec2-trn3-ultraservers/) and documents two physical configurations: 64 chips in Gen1 and 144 in Gen2.

In the [versioned Neuron architecture guide](https://awsdocs-neuron.readthedocs-hosted.com/en/v2.34.0/about-neuron/arch/neuron-hardware/trn3-arch.html), Gen2 has two racks, each with 18 four-chip servers. Per chip, **1,024 GB/s** goes to a four-port local switch, **1,280 GB/s** to a 36-port rack switch and **256 GB/s** to a matching peer in the opposite rack. All are sums of both directions. The 2,560 GB/s total is not available on any single route. The broader [EC2 product page](https://aws.amazon.com/ec2/instance-types/trn3/) quotes 2 TB/s per chip; use the configuration-specific figures for topology studies and validate against the assigned hardware.

**Experiment.** Route a 144-rank expert exchange using rack-local experts, then randomize expert placement. Bound one-way cross-rack delivery by `72 × 128 GB/s = 9.216 TB/s` before overhead. Compare replication cost with time saved on that cut, including synchronization of any duplicated expert state.

## China: a supernode and a bridged server

### Huawei — Atlas 900 A3 SuperPoD and CloudMatrix384 UnifiedBus (China)

Huawei uses a switched UnifiedBus (UB) domain to connect hundreds of NPUs and their CPUs before traffic reaches the external RDMA network. The [CloudMatrix384 deployment paper](https://arxiv.org/html/2506.12708v3) describes 384 Ascend NPUs, 192 Kunpeng CPUs, a UB plane for internal communication and a RoCE plane between supernodes.

Huawei's [Atlas 900 A3 specifications](https://support.huawei.com/enterprise/zh/doc/EDOC1100401572/de187aa3) give a theoretical **784 GB/s bidirectional between two NPU modules**; the [product page](https://e.huawei.com/cn/products/computing/ascend/atlas-900-a3-superpod) lists 200 ns for one hop. Neither number describes a full loaded collective. The [StrataCL engineering study](https://arxiv.org/html/2607.26444) describes 48 eight-NPU nodes and two switch levels. Shared addressing simplifies remote data access, but inter-node routes and CPU traffic still consume fabric resources.

**Experiment.** Simulate an eight-way local tensor group and a 384-way expert group with separate intra-node and inter-node hops. Add CPU-originated weight fetches during expert return. Measure p99 completion and the maximum shared uplink load; do not assign every simultaneous peer pair an independent 784 GB/s pipe.

### Moore Threads — MTT S4000 MTLink and MCCX D800 X1 (China)

Moore Threads combines dedicated bridge connections with PCIe peer-to-peer paths in an eight-card server. The [S4000 product description](https://en.mthreads.com/product/S4000) supports two-, four- and eight-card MTLink bridges and quotes **up to 240 GB/s inter-card bandwidth**. It does not give a directional split or a complete per-pair matrix.

The [MCCX D800 X1 configuration](https://en.mthreads.com/product/D800) lists eight 48 GB S4000 cards, MT-Link 1.0 and PCIe Gen5 P2P. [MCCL documentation](https://docs.mthreads.com/musa-sdk/version-4.3.x/programming_guide/Chapter08/) describes topology discovery and path selection. The combination provides multiple transport options, but knowing the card count is insufficient to infer a uniform eight-way network. A cluster built from these servers is not one cluster-wide MTLink bridge.

**Experiment.** Measure all 56 directed GPU pairs with isolated and simultaneous copies. Group results by observed bridge and PCIe route, then compare a topology-aware ring with numeric rank order. Reserve simultaneous host traffic on the PCIe branches to test whether the selected ring remains optimal.

## Ethernet inside the scale-up boundary

### Intel — Gaudi 3 HLS-3 integrated Ethernet fabric (United States / Israel)

Gaudi 3 uses Ethernet directly between accelerators on the baseboard, without an external switch on those paths. Intel's [Gaudi network configuration guide](https://docs.habana.ai/en/latest/Management_and_Monitoring/Network_Configuration/index.html) divides each accelerator's 24 integrated 200 Gb/s ports into 21 local ports and three external ports.

In the eight-accelerator HLS-3, every pair has three links: **600 Gb/s or 75 GB/s one way per peer**, before framing. Seven peers give 525 GB/s one-way scale-up injection. The three external ports supply only 75 GB/s one way **in total per accelerator**. Integrating both roles removes the need for a separate local switch but commits much of the port budget to specific peers. More external switch capacity cannot widen the baseboard's external ports.

**Experiment.** Compare an eight-rank local exchange with a two-box exchange at fixed bytes per rank. Sweep the remote fraction from zero to one. For evenly distributed local traffic, the external serialization bound overtakes the local bound when `f/75 > (1−f)/525`, or above 12.5% remote bytes, assuming independent concurrent paths.

### Broadcom — Tomahawk Ultra BCM78920 (United States)

Tomahawk Ultra is merchant Ethernet switch silicon designed to sustain small packets as well as large transfers. Broadcom [announced shipments in July 2025](https://www.broadcom.com/company/news/product-releases/63341), specifying **51.2 Tb/s switching throughput**, 64-byte frames at line rate and 250 ns switch latency.

The [BCM7892 product brief](https://docs.broadcom.com/doc/78920-PB) describes credit-based flow control, link-layer retry and compact AI fabric headers. A 64 × 800 Gb/s port configuration accounts for the stated switch rate. A single 800 Gb/s endpoint port still carries at most 100 GB/s one way before overhead. Compact formats and credit handling need compatible endpoints; the switch does not turn a conventional network adapter into a coherent accelerator interface. Its latency excludes endpoint processing, cabling and queueing.

**Experiment.** Compare a permutation with eight senders converging on one output, using 64-byte frames and then 4 KiB messages. Enforce both a packet-rate ceiling and a byte-rate ceiling. Vary credit return delay and plot the receiver's idle time against queueing delay at the senders.

## UALink: distinguish the standard, implementation and test hardware

The [UALink Consortium's 200G 1.0 specification](https://ualinkconsortium.org/specification/) defines a scale-up connection at 200 Gb/s per lane for up to 1,024 accelerators. Its [protocol overview](https://ualinkconsortium.org/blog/ualink-200g-1-0-specification-overview-802/) describes 64–256 byte transactions, reads, writes, atomics and software-managed coherence. The endpoint count is an addressing and architecture limit, not a switch radix or a deployed pod. Common 2.0 adds in-network compute; do not enable it merely because an endpoint implements 1.0.

The relevant procurement milestones are different: a controller design can exist before a switch is available; silicon can pass electrical tests before two vendors interoperate; a working pair can precede a qualified rack. For example, [Synopsys lists controller, PHY, security and verification IP](https://www.synopsys.com/designware-ip/interface-ip/ualink.html). This describes building blocks for a chip designer, not an accelerator system. The following two reports examine evidence at the silicon and protocol-test levels.

### Cadence — UALink-200G Controller and PHY IP (United States)

Cadence demonstrated its UALink 1.0 controller and physical interface running in 3 nm silicon. Its [April 2026 implementation report](https://community.cadence.com/cadence_blogs_8/b/data-center/posts/industry-first-ualink-200g-controller-and-phy-running-in-3nm) describes read, write, atomic and message operations, link-level retry, credit flow control and programmable forward-error-correction interleaving.

The controller supports **one ×4, two ×2 or four ×1** configurations at 212.5 or 106.25 Gb/s serial rates. At the 200G protocol rate, four lanes represent a nominal 800 Gb/s, or 100 GB/s in one direction before transaction overhead. Serial signaling, nominal service rate and application bytes are distinct. Splitting the lanes increases the number of independent connections but reduces the width devoted to one destination. The demonstration establishes implementation maturity, not the delivered bandwidth of a commercial multivendor pod.

**Experiment.** Hold four lanes constant and compare one busy target with four independent targets. Sweep request size and outstanding tags. For a read workload, require at least `payload rate × round-trip time / bytes per request` outstanding operations to keep the return path busy, rounded up.

### Teledyne LeCroy — Xena Z2244 UALink Traffic Generator (United States / Denmark)

The Z2244 emulates both ends of UALink transactions so a team can measure a device before a complete accelerator pod exists. [Announced in November 2026](https://www.teledynelecroy.com/pressreleases/document.aspx?capid=107&mid=554&news_id=2306), it is validation equipment, not a forwarding switch or a source of production compute.

The [instrument specification](https://www.teledynelecroy.com/protocolanalyzer/xena-z2244) lists **up to 800 Gb/s per device**, 200/400/800G modes with 224G-class SerDes and 100/200/400G modes with 112G-class SerDes. Stateful originator and completer functions plus transaction- and data-link capture let engineers separate protocol stalls from serialization. A single generator cannot reproduce the destination contention of hundreds of independent accelerators.

**Experiment.** Capture latency distributions for 64- and 256-byte reads at increasing request depth. Fit the simulator's fixed turnaround and maximum outstanding-byte window on the first series, then predict the second without refitting. Use the residual error to decide whether to model flit packing explicitly.

## PCIe switching: I/O fanout and conditional peer paths

PCIe switches connect GPUs, NICs, processors and storage. Peer transfers can stay below a switch when the endpoint, driver and platform permit it. Some paths require upstream traversal or host staging. Verify the route on the intended system; the [Linux PCI peer-to-peer DMA documentation](https://docs.kernel.org/driver-api/pci/p2pdma.html) explains why topology and host-bridge support matter. A PCIe lane count alone says nothing about reduction offload or coherent access to another GPU's HBM.

### Microchip — Switchtec PFX PM50100 PCIe Gen5 (United States)

The PM50100 divides a fixed 100-lane budget into independently managed PCIe fanout trees. Microchip lists the [PM50100 as in production](https://www.microchip.com/en-us/product/pm50100); the [Gen5 family brief](https://ww1.microchip.com/downloads/aemDocuments/documents/DCS/ProductDocuments/Brochures/00003776D.pdf) specifies up to 52 ports and 26 virtual switch partitions for the largest configuration.

A Gen5 ×16 link at 32 GT/s per lane provides about **63.0 GB/s one way** after 128b/130b encoding and before packet overhead. Four ×16 endpoints and one ×16 host connection consume 80 lanes. If all four stream to that host, their offered lane width exceeds the uplink by 4:1. The unused 20 lanes do not relieve that bottleneck without a different route. Partitioning helps assign devices to hosts but also constrains which peers can communicate locally.

**Experiment.** Run four simultaneous device-to-host transfers, then replace two with a permitted local peer transfer. Count uplink bytes in both cases. Repeat with host staging and charge for both DMA legs and host DRAM traffic. Treat this as a lane-budget scenario pending board-specific port mapping.

### Astera Labs — Scorpio P-Series PCIe 6 Fabric Switches (United States)

Scorpio P-Series targets mixed-generation GPU, NIC, CPU and storage traffic in an AI server. The [product catalog](https://www.asteralabs.com/products/scorpio-smart-fabric-switch/) lists PCIe 6 parts from **32 to 320 lanes**, including the 64-lane PF60641L, 160-lane PF61601L and 320-lane PF63201L. Astera [reported family shipments](https://ir.asteralabs.com/news-releases/news-release-details/astera-labs-reports-first-quarter-2026-financial-results); individual SKU and platform qualification remain separate questions.

The [portfolio brief](https://www.asteralabs.com/wp-content/uploads/2026/05/FB_Scorpio_Smart_Fabric_Switches.pdf) distinguishes P-Series PCIe fanout from customized X-Series accelerator fabrics. Grouping 320 lanes into ×16 bundles gives twenty lane-equivalents, including upstream ports, not twenty guaranteed accelerators. Matching a fast upstream port to slower downstream devices can improve utilization, but no traffic manager can raise the negotiated rate of a Gen5 endpoint.

**Experiment.** Give a GPU-to-NIC stream a latency deadline while storage DMA shares its upstream port. Compare equal lane widths with a mixed Gen5/Gen6 layout at the same offered load. Measure deadline misses and completion stalls separately from bulk bytes/s; then move the NIC under the GPU's local branch.

## CXL memory and switching: adjacent capacity, not a GPU collective

For a capacity problem, the useful question is how many expensive misses can be avoided by keeping data in a slower, larger memory tier. A CXL memory device exposes storage through memory transactions; a CXL switch connects and assigns resources. Neither component by itself makes all GPUs coherent peers. A model must state which processor can access the memory, where data is staged and who owns each region.

### Samsung — CMM-D CXL 2.0 memory modules (South Korea)

Samsung's CMM-D adds DDR5 capacity over a host's PCIe 5.0 ×8 interface for workloads such as offloaded inference state. Samsung's [KV-cache offload study and device specifications](https://download.semiconductor.samsung.com/resources/white-paper/Optimizing_KV_Cache_Offloading_to_CMM-D_in_a_CXL_Switch-based_Memory_Pool.pdf) cover **128 GB and 256 GB** E3.S 2T modules and list **36 GB/s at two reads per write**.

That is a mixed read/write figure, not a 36 GB/s read-only guarantee. Samsung's [CMM-B evaluation](https://download.semiconductor.samsung.com/resources/white-paper/CMM-B_whitepaper-V2.pdf) reports up to 28 GB/s for reads on one local-socket path versus 15 GB/s from a remote socket in its tested switch setup. This is measured system behavior, not an intrinsic DIMM constant. The demonstrated benefit is extra working-set capacity; fetching hot attention state on every token can expose both memory latency and a second transfer to the accelerator.

**Experiment.** Keep the active key/value blocks in HBM and vary the fraction of requests that resume from CMM-D. Compare prefetched recovery with recomputing the prefix. Include socket affinity, host-to-GPU copy time and contention from other sessions; report the break-even prefix length and p99 time to first token.

### Marvell — Structera S 20256 CXL switch (United States)

Structera S 20256 turns a collection of memory expanders into resources that a fabric manager can assign to hosts. Marvell identifies the 20256 as [in production](https://www.marvell.com/company/newsroom/marvell-next-gen-cxl-switch-memory-pooling-breaks-ai-memory-wall.html), distinct from the next-generation part discussed in the same announcement.

The [XC50256_3 product brief](https://www.marvell.com/content/dam/marvell/en/public-collateral/switching/marvell-structera-s-20256-cxl-switch-product-brief.pdf) specifies **256 CXL 2.0 lanes**, 16 ×16 or 32 ×8 ports, flexible upstream/downstream assignment and up to 2 TB/s switching capacity. That last figure is switch-wide, not a host read rate. Pooling can reduce idle capacity across servers. It does not imply that every host may simultaneously modify every byte, or that a GPU has a direct route to every allocated region.

**Experiment.** Budget eight ×16 host links and sixteen ×8 device links. Replay staggered and synchronized model-loading bursts with fixed partitions, then allow capacity reassignment between jobs. Measure unused GB, maximum queue depth at one expander and the pause required to transfer ownership. An allocation that saves capacity may still miss a latency target.

## Package and module links: where a logical device begins

### NVIDIA — GH200 Grace Hopper NVLink-C2C (United States)

GH200 uses a coherent CPU–GPU link to let Hopper access Grace memory without migrating an entire page for every sparse access. The [Grace Hopper architecture description](https://developer.nvidia.com/blog/nvidia-grace-hopper-superchip-architecture-in-depth/) specifies **450 GB/s per direction, 900 GB/s total**, with address translation services and native CPU/GPU atomic operations.

This is the local connection within a superchip, separate from Hopper's similarly rated GPU-to-GPU NVLink 4 interface. The [GH200 NVL2 reference implementation](https://developer.nvidia.com/blog/simplify-system-memory-management-with-the-latest-nvidia-gh200-nvl2-enterprise-ra/) illustrates why both may appear in one system. Coherence makes pointer sharing and fine-grained synchronization practical. It does not give CPU-attached LPDDR the bandwidth of local HBM; repeated remote reads still occupy C2C and the CPU memory controller.

**Experiment.** Compare demand reads of sparse embedding rows in Grace memory against copying complete pages into HBM. Sweep useful bytes per page and reuse count. Charge cache-line transfers, translation misses and CPU memory contention, and identify where a bulk copy amortizes its setup cost.

### Apple — M3 Ultra UltraFusion (United States)

UltraFusion presents two M3 Max dies to software as one logical chip using an embedded silicon interposer. Apple's [M3 Ultra description](https://www.apple.com/newsroom/2025/03/apple-reveals-m3-ultra-taking-apple-silicon-to-a-new-extreme/) specifies **more than 10,000 signals and over 2.5 TB/s interprocessor bandwidth** in the [2025 Mac Studio](https://support.apple.com/en-us/122211). It does not publish a directional split in that description.

This is a shipping package design, not a port for attaching a third die or another Mac. The software abstraction removes the need to launch an explicit two-rank collective. It also hides physical placement from applications, so a simulator that equates the interposer rate with DRAM bandwidth or assumes every memory access crosses the interposer will misstate the bottleneck.

**Experiment.** Represent two compute and memory partitions behind one logical device. Vary the assumed fraction of cross-die reads from zero to one while holding total DRAM bytes fixed. Compare streaming weights with repeated activation reuse. Report a sensitivity range rather than claiming an undocumented routing policy or a measured one-way rate.

## Choosing a fabric and validating the decision

**For tensor-parallel decoding, start with the shortest recurring synchronization.** A model that executes dozens of small reductions per token may gain more from lower startup latency and supported reduction offload than from a higher peak link rate. Measure a single decoding step at the intended batch size. If most time is spent launching operations, a bandwidth-only upgrade has a hard limit.

**For expert routing, ask how much width can follow a hot pair.** The MI300X and HGX H100 example provides a simple check. Sending 64 MiB to one peer has a raw serialization floor of about **1.05 ms** at 64 GB/s on a direct MI300X link versus **0.15 ms** at the H100's 450 GB/s one-way switched ceiling. Distribute that same payload evenly across seven peers and the ideal floors converge to about **0.15 ms** on both systems. These are arithmetic bounds, not predictions: measured efficiency, routing, memory traffic and synchronization determine the result. Repeating the comparison with real expert histograms is more informative than comparing rack totals.

**For regular parallel grids, price the cut and the shape.** A torus works particularly well when the compiler keeps large exchanges among neighbors. Check actual slice dimensions, wrap links, the cost of leaving a cube or plane, and the largest topology the operator will allocate. On a switched machine, check the same boundaries under another name: tray, rack, uplink and gateway. All-to-all reachability does not imply uniform route capacity.

**For capacity pressure, locate the first avoidable transfer.** A coherent CPU link can make sparse remote access practical. CXL can keep more state resident near the host. A PCIe switch can keep eligible peer DMA off the upstream path. Quantify saved recomputation or storage reads, then subtract the cost of getting each reused byte to its consumer. If every generated token must wait for the slower tier, extra capacity alone is unlikely to help tail latency.

**For a new platform, buy evidence at the right level.** Require a named endpoint, switch, cable or board, supported compiler and collective library, and a measured route matrix for the proposed build. A standard establishes semantics, a controller establishes an implementation, and a traffic generator can establish link behavior. None substitutes for a loaded application test. Preserve the source revision, link direction, actual domain size and software configuration beside every simulation input. Where published figures disagree, carry separate cases until a measurement resolves them.
