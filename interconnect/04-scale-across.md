# AI scale-across networks: which work can cross a site boundary?

December 16, 2026 · 21 product and family reports

A training job has 100 ms of useful work left when its last 8 GB of gradients are ready to leave the building. One 800 Gb/s path can serialize those bytes in 80 ms at line rate. At 80% payload efficiency it takes the whole 100 ms, before the receiver has finished anything. A shorter fiber cannot rescue that schedule. Conversely, if the job makes hundreds of small, dependent exchanges, another wavelength may save almost no time.

Scale-across means coordinating AI work between separate data center sites, from neighboring campus buildings to sites on different continents. The first design decision is **what has to finish remotely before local computation can continue**. The second is who controls the path: the cluster operator, an optical network team, a carrier or a cloud provider. Those decisions narrow the product choice more usefully than a ranking by advertised bandwidth.

Regions identify the vendor or development base, not a service footprint. A product specification, a customer selection, a field trial and a completed training run establish different facts. The experiments below are proposals for the [xPU modeling plan](05-modeling-plan.md), not measurements made for this book.

## Three distances, three placement decisions

**Campus.** Start with the actual cable route between buildings. [Meta's AI Backbone design](https://engineering.fb.com/2025/10/16/data-center-engineering/10x-backbone-how-meta-is-scaling-backbone-connectivity-for-ai/) uses short direct optics where fiber is plentiful, longer-reach optics around 10 km and amplified dense wavelength-division multiplexing (DWDM) beyond that. Meta explicitly changes connector and loss assumptions to stretch a nominal 2 km FR design to about 3 km. That exception is not an extension of another supplier's rating. For a single job, place tensor-parallel groups and heavily communicating experts together. Test whether a site-local reduction can leave only one aggregate per site to exchange.

**Metro.** A metro link can have plenty of capacity and still stall a decoder. At approximately [5 microseconds per kilometer in glass](https://developer.nvidia.com/blog/how-to-connect-distributed-data-centers-into-large-ai-factories-with-scale-across-networking/), a 100 km route costs about 1 ms round trip before transceivers, switching and queues. Twenty serialized cross-site request–response dependencies cost at least 20 ms. Compare that with moving a request once to a complete replica. For disaggregated inference, explicitly size the key/value cache transfer between prefill and decode and measure time to first token as well as time between tokens.

**Regional and long-haul WAN.** At 1,000 route-km the propagation floor is about 10 ms round trip. A pipeline boundary can still be useful if several microbatches remain in flight and the return gradients fit. For independent jobs, it is simpler to place computation near staged data, replicate checkpoints asynchronously and route requests among model replicas. When training must span sites, compare ordinary synchronous training with less frequent model exchange at a fixed quality target. Changing the optimizer changes the experiment.

## From a port label to a job-time estimate

**Draw a cut between sites.** Count bytes in each direction after local reductions and sharding. For two sites with a full-duplex link, exchanging an 8 GB local sum in both directions concurrently takes at least 80 ms at 800 Gb/s, not 160 ms. A later dependent reply is a separate phase. A ring crossing the boundary multiple times needs its actual traffic matrix. Include checkpoint and storage flows that share the same egress.

**Account for the path once.** Bound sustained payload rate by the slowest of the source, usable outbound ports, provisioned transport, service limits, receiver and storage. Apply overhead only where it occurs. A router, its pluggable and the wavelength carrying its packets are in series. Parallel wavelengths add capacity only when the traffic can use them. A standby circuit adds none in normal operation.

**Keep distance and rate separate.** For an isolated continuous transfer of `B` bytes at payload rate `R` bits/s, the last bit arrives no earlier than `8B/R + one-way propagation`. Add identifiable setup, processing, queueing and dependent acknowledgments. A window-limited flow with `W` bytes outstanding cannot sustain more than `8W/RTT` bits/s. At 800 Gb/s and 1 ms RTT the bandwidth–delay product is 100 MB; at 10 ms it is 1 GB. This is data in flight, not a requirement to put that much queue memory in each router.

**Qualify both routes.** Client Ethernet speed, capacity per optical wavelength, chassis throughput and total fiber capacity are separate quantities. A wavelength needs enough received power and optical signal-to-noise ratio after losses, amplification, filtering and loading by neighboring channels. A reconfigurable optical add/drop multiplexer (ROADM) directs wavelengths; it does not restore every signal to its original quality. Use qualified line modes for the working and protection routes separately. Two logical paths in one conduit share a failure.

## Extending the AI fabric or routing between fabrics

### NVIDIA — Spectrum-XGS Ethernet (United States)

Spectrum-XGS uses distance information at both the switch and the sending SuperNIC to regulate cross-site GPU traffic.

NVIDIA's [technical account](https://developer.nvidia.com/blog/how-to-connect-distributed-data-centers-into-large-ai-factories-with-scale-across-networking/) describes Spectrum-X switches, ConnectX-8 SuperNICs, telemetry-based injection control and adaptive routing. Its engineers report up to **1.9× NCCL all-reduce bandwidth at 10 km** against their off-the-shelf Ethernet baseline, with larger messages benefiting most. The [launch announcement](https://nvidianews.nvidia.com/news/nvidia-introduces-spectrum-xgs-ethernet-to-connect-distributed-data-centers-into-giga-scale-ai-super-factories) names CoreWeave as a planned adopter.

This is evidence about a collective on a particular fabric. It does not give a 100 km training speedup or establish that an intervening carrier network exposes the same telemetry. A campus operator controlling both endpoints can evaluate this approach against buffering bursts at a routed boundary.

**Validate:** Replay identical all-reduce buckets at 1, 10 and 100 route-km with equal path counts and rates. Compare fixed and distance-sensitive pacing under a competing checkpoint. Record the final rank's completion time and exposed step delay. Treat the pacing model as a proxy unless calibrated against hardware.

### Cisco — 8223 Series (United States)

The 8223 concentrates 64 ports of 800 GbE and deep packet buffering in a fixed 3U router.

Cisco's [8200 Series data sheet](https://www.cisco.com/c/en/us/products/collateral/routers/8000-series-routers/8200-series-routers-ds.html) lists QSFP-DD and OSFP variants with 51.2 Tb/s of port capacity and MACsec. The [8223 introduction](https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2025/m10/cisco-sets-benchmark-with-industry-most-scalable-efficient-51-2t-routing-systems-for-distributed-ai-workloads.html) identifies Silicon One P200 and distributed AI interconnect as the design target. Splitting the ports evenly between site and WAN leaves at most 25.6 Tb/s outbound before protection and overhead.

Buffering can absorb a synchronized flush while senders react. It cannot sustain a persistent mismatch. At one 800 Gb/s egress, 100 MB already queued ahead of an inference packet adds 1 ms of service time under first-in, first-out scheduling.

**Validate:** Drive two 800 Gb/s inputs into one 800 Gb/s output for 1 ms, initially empty. Check for 100 MB of excess arrivals before feedback or drops. Sweep queue limits and scheduling priorities; measure lost bytes and p99 inference delay. The sweep is not a claim about installed buffer depth.

### Arista — 7280R3 with 400ZR DCI (United States)

Arista puts the metro amplifier in a pluggable module alongside router-hosted coherent optics.

The [7280R3 routing portfolio](https://www.arista.com/en/products/7280r3-series) supports Ethernet VPN (EVPN) interconnection, traffic engineering and the ZR line system. The [400ZR solution data sheet](https://www.arista.com/assets/data/pdf/Datasheets/400ZR_DCI_Solution_Datasheet.pdf) specifies a passive eight-channel coupler/splitter, pluggable amplification and up to eight 400 Gb/s wavelengths over 120 km of single-mode fiber. That is 3.2 Tb/s per pair in the described point-to-point design.

This is a compact way to connect two storage or training fabrics without a separate line-system shelf. It consumes host resources for amplification, and all eight channels share optical components. It does not provide eight independent routes or a dynamically switched metro mesh.

**Validate:** Map eight simultaneous checkpoint shards onto eight wavelengths. Compare losing one transceiver with losing the shared amplifier or fiber pair. Track the last durable shard and the host slots needed for a second independent path.

### Nokia — 7750 Service Router (Finland)

The 7750 SR can terminate a data center overlay and translate it into a carrier WAN service at the same boundary.

Nokia's [gateway design](https://www.nokia.com/data-center-networks/data-center-gateway/) describes EVPN interworking with IP VPNs and virtual private LAN services, IP/MPLS or SRv6 transport, class preservation and encryption options. Its [ResetData announcement](https://www.nokia.com/newsroom/nokia-networking-backbone-to-connect-resetdatas-ai-factory-data-centers-across-australia/) identifies the FP5-based 7750 SR-1x as the planned front-end gateway for Australian GPU clusters, with connectivity up to 800 Gb/s.

The named role matters: this is evidence for connecting customers, clouds and sites, not a measurement of back-end GPU collectives. Combining the border leaf and provider edge removes a handoff but puts more services behind the same maintenance event.

**Validate:** Give interactive inference and bulk dataset distribution separate traffic classes. Compare a combined gateway with independent border and WAN devices under the same egress budget, then withdraw one gateway. Measure request deadline misses, bulk goodput and time to restore routes.

## Campus optics and coherent modules

The [OIF 800ZR agreement](https://oiforum.com/wp-content/uploads/OIF-800ZR-01.0.pdf) targets one 800 Gb/s wavelength on a single amplified, point-to-point 80–120 km DWDM span. It specifies a line interface, not a guarantee for arbitrary fiber or a particular host cage. For extended reach, compare the exact modulation, forward error correction (FEC), frequency slot and interoperable mode at both ends. The label “ZR+” alone does not settle those choices.

### InnoLight — 800G-2xFR4 QSFP112-DD (China)

This campus module carries two groups of four optical lanes over short single-mode fiber runs.

InnoLight's [800G QSFP112-DD catalog](https://www.innolight.com/data-center-networking/800g-qsfp112-dd) lists eight 100G PAM4 electrical channels, two four-lane coarse wavelength multiplexers and a maximum reach of 2 km. The same catalog rates its 800G-2xDR4 at 500 m. Identical host throughput does not make those cable plants interchangeable.

For nearby halls with available strands, direct optics avoid a separate amplified transport layer. Both groups share a module, however, and the shortest working path can obscure a longer emergency route. Check connector loss, patching and the host's supported port modes before counting usable links.

**Validate:** Route a campus training rail over a 1.6 km primary path and a 2.3 km detour. Reject the detour under the published limit even if the buildings are adjacent. Compare adding a qualified longer-reach path with pausing the job during repair.

### Cisco / Acacia — 800ZR and 800G ZR+ (United States)

This family gives a router port a choice between a standardized metro wavelength and extended-reach coherent modes.

Cisco's [module data sheet](https://www.cisco.com/c/en/us/products/collateral/interfaces-modules/transceiver-modules/qsfp-dd-osfp-800g-zr-zr-plus-coherent-optics.html) lists QSFP-DD and OSFP options. At 800 Gb/s it quotes up to 120 km amplified for 800ZR and beyond 1,000 km on suitable amplified systems for ZR+. Its unamplified figures are up to 75 and 80 km respectively. [Acacia's design note](https://acacia-inc.com/blog/800zr-and-800g-zr-with-interoperable-pcs-in-qsfp-dd-and-osfp/) describes the OpenROADM probabilistic constellation shaping mode for multi-span operation.

Direct termination can remove a separate transponder pair from an AI backbone. It moves heat and optical diagnostics into the router and makes the selected host, firmware and remote-end mode part of route qualification. The longest figure does not apply to an unamplified dark pair.

**Validate:** Compare a 100 km amplified primary route and a multi-span protection route. Admit only modes qualified at both ends. If the latter qualifies at 600 rather than 800 Gb/s, compute the extra backlog during a 30-second, 700 Gb/s replication burst and the drain time after restoration.

### Acacia — Coherent Interconnect Module 8 (United States)

CIM 8 trades bits per symbol for reach while keeping multiple Ethernet clients on one optical carrier.

Acacia's [module specification](https://acacia-inc.com/product/coherent-interconnect-module-8/) describes the Jannu digital signal processor, up to 140 GBaud and 1.2 Tb/s in a 150 GHz channel. Its [shipping and operating-mode discussion](https://acacia-inc.com/blog/be-part-of-the-terabit-era-today/) maps three 400 GbE clients to a metro carrier, two to an 800 Gb/s long-haul carrier and lower-order modulation to ultra-long-haul applications. These are transport configurations, not an assertion that CIM 8 fits a standard 800ZR router socket.

This distinction affects a regional training network with fixed 400 GbE handoffs. A route upgrade can add client capacity without changing accelerator interfaces, but one optical fault can interrupt several independent jobs.

**Validate:** Pack six 400 GbE clients into two qualified 1.2 Tb/s carriers or three 800 Gb/s carriers. Assign replicas to minimize simultaneous loss, then remove one carrier. Compare stranded clients and surviving transfer deadlines at equal offered load.

### Ciena — WaveLogic 6 Nano (United States)

WaveLogic 6 Nano separates interoperable metro operation from higher-performance modes in a pluggable optical family.

Ciena's [product description](https://www.ciena.com/products/wavelogic/wavelogic-6/wavelogic-6-nano) lists 400, 600 and 800 Gb/s modes, including OIF 800ZR and extended-reach options. In a [November 2026 Internet2 trial](https://www.ciena.com/about/newsroom/press-releases/ciena-and-internet2-reach-industry-record-for-longest-terrestrial-800-gbs-coherent-pluggable-link), 800 Gb/s traversed a 2,104 km path from Chicago to Kansas City and back using 135 GBaud PKT-MAX and a Ciena line system with optical fiber amplifiers.

The distance is the entire demonstration path, not the separation of those cities or a standard 800ZR specification. Such reach can remove an intermediate regeneration site for data staging. It cannot remove propagation delay for a synchronous collective.

**Validate:** Compare a qualified transparent path with a regenerated path of equal length and client rate. Vary only measured regeneration delay, equipment power and failure events. Check whether the operational savings change checkpoint completion or merely reduce the equipment count.

### Nokia — ICE-X 400G XR (Finland)

ICE-X can split one coherent hub wavelength into independently assigned digital subcarriers for several sites.

The [400G XR CFP2 data sheet](https://www.nokia.com/asset/i/214582/) describes sixteen 25 Gb/s subcarriers at the hub. Nokia's [ICE-X portfolio](https://www.nokia.com/optical-networks/icex-100g-400g-pluggable-coherent-optics/) supports point-to-point and point-to-multipoint operation, software allocation and optical management independent of the host.

This fits a central model repository serving remote inference sites with unequal demand. Four 100 Gb/s allocations exhaust one 400 Gb/s hub; they do not give every spoke access to 400 Gb/s simultaneously. Check receiver capabilities and the optical split budget. A common hub also concentrates outages.

**Validate:** Give four suitably equipped spokes different model-update deadlines. Compare equal allocation with a schedule that reassigns 25 Gb/s units between batches. Include measured reconfiguration time, cap the total at sixteen units and report stale-model minutes per site.

## Optical line systems and transport terminals

A line system combines, amplifies and sometimes switches wavelengths. A transponder converts a client signal to a line signal; a muxponder can combine several clients. These functions may share a chassis. For the simulator, track which clients share a card, which wavelengths share an amplifier and which fiber routes share construction. Do not treat an optical shelf as a packet switch with an independent copy of the link bandwidth.

### Adtran / ADVA — FSP 3000 DCI Open Line System (United States and Germany)

The FSP 3000 DCI OLS lets coherent modules from different suppliers share a separately managed amplified line.

ADVA's [system introduction](https://www.adtran.com/en/newsroom/press-releases/20210330-adva-unveils-new-dci-ols-for-the-400zr-era) specifies 75 or 100 GHz spacing, optical channel monitoring and fiber diagnostics. Its [Acacia–Inphi demonstration](https://www.adtran.com/en/newsroom/press-releases/20210413-adva-showcases-400zr-dci-solution-with-acacia-and-inphi) tested 400ZR in both vendor directions on an amplified 120 km link, including a loaded spectrum. The stated 26 Tb/s per fiber applies to the dense 75 GHz configuration.

An operator expanding a metro dataset network can keep the optical plant separate from the router refresh cycle. The 2021 test establishes a specific interoperability result, not automatic qualification for subsequent 800G modules or every host platform.

**Validate:** Allocate a fixed usable spectrum at 75 and 100 GHz spacing, reserving actual guard bands. Apply measured per-channel margins at partial and full loading. Compare supported checkpoint traffic and the incremental gain from lighting the last channels.

### Ciena — 6500 with WaveLogic 6 Extreme (United States)

WaveLogic 6 Extreme puts a 1.6 Tb/s line channel behind lower-rate client services on a dedicated transport platform.

Ciena describes [Vodafone Idea's 6500 deployment in India](https://www.ciena.com/about/newsroom/press-releases/vodafone-idea-deploys-cienas-wavelogic-6-extreme-to-deliver-high-capacity-connectivity) and a 1.6 Tb/s single-channel trial between two data centers, with services up to 800G as the objective. A separate [Arelion field trial](https://www.ciena.com/about/newsroom/press-releases/arelion-achieves-worlds-first-live-1.6-tbs-wave-data-transmission-with-cienas-wavelogic-6-extreme) used a 470 km Virginia route and the 6500 Reconfigurable Line System. The Indian deployment and the US distance are distinct observations.

Combining services is attractive when spectrum is scarce. Two 800 Gb/s client paths on the same carrier still fail together, and a single 800 Gb/s client cannot consume the full line by itself.

**Validate:** Compare two 800 Gb/s checkpoint streams sharing one qualified 1.6 Tb/s wavelength with two separate 800 Gb/s wavelengths. Inject a terminal failure and then a common fiber outage. Measure remote checkpoint age and the number of independent components needed for protection.

### Nokia — 1830 PSI-M with PSE-6s (Finland)

PSE-6s can pair two optical channels to carry three 800 GbE services on one transport card.

Nokia's [PSE-6s description](https://www.nokia.com/optical-networks/pse-6s/) identifies the compact 1830 PSI-M as a supported host and specifies up to 2.4 Tb/s per multi-channel card. The [GlobalConnect field trial](https://www.nokia.com/newsroom/nokia-and-globalconnect-demonstrate-record-12tbs-coherent-transmission-over-a-single-wavelength-in-live-network/) demonstrated the engine at 1.2 Tb/s over 118 km using 150 GHz, and separately at 800 Gb/s over 2,019 km. Neither trial establishes 1.2 Tb/s at the longer distance.

Pairing solves an awkward mapping problem: a 1.2 Tb/s wavelength is one and a half 800 GbE clients. The [paired-channel example](https://www.nokia.com/blog/how-more-is-less-enabling-greater-scale-and-lower-tco/) uses 300 GHz for three clients. Loss of a constituent channel requires the actual mapping and protection behavior, not a blanket assumption that every flow slows by half.

**Validate:** Fit three 800 GbE training rails into a 300 GHz allocation. Compare the paired mapping with independent 150 GHz-per-client channels. Count admitted rails, then test card loss and single-channel loss separately using the configured service map.

### Huawei — OptiXtrans DC908 Pro (China)

DC908 Pro combines high-rate transmission with integrated C- and L-band wavelength switching for enterprise DCI.

Huawei's [2024 launch specification](https://e.huawei.com/en/news/2024/solutions/enterprise-optical-network/defining-next-generation-dci-network) advertises up to 1.2 Tb/s on one wavelength over 240 km and up to 96 Tb/s on a fiber. Its [MEEZA case study in Qatar](https://e.huawei.com/en/case-studies/solutions/enterprise-optical-network/202412-meeza-dc908-pro) describes selection for a multi-data-center operator. It does not report a fully loaded 96 Tb/s AI workload or establish that every channel reaches the maximum distance at the maximum rate.

An enterprise operating several facilities can use wavelength switching to separate backup and production paths. This requires checking whether alternative paths have suitable spectrum and optical margin; spare throughput elsewhere in the network may be unusable on the required route.

**Validate:** Build a three-site triangle with a direct path and a longer two-leg detour. Reserve contiguous spectrum on each traversed link, then remove the direct path. Compare reserved versus on-demand restoration by counting admitted replicas and minutes outside the recovery objective.

### ZTE — ZXONE 7000 DCI-BOX (China)

ZXONE 7000 offers adjustable optical line rates in a compact terminal with separate client and line interfaces.

ZTE's [product specification](https://www.zte.com.cn/global/product_index/optical-network-en/ZXONE_7000/ZXONE_7000/ZXONE_7000.html) lists a 2U subrack, up to 12.8 Tb/s per subrack, 100–800 Gb/s line rates and Ethernet clients including 400 GbE. The [Master Internet deployment in Brazil](https://www.zte.com.cn/global/about/news/ztes-new-gen-dci-box-successfully-commercialized-by-master-internet-a-leading-brazilian-isf.html) distinguishes the first commissioned 200G link from the C2D design's potential 40 × 800G, or 32 Tb/s per fiber.

The initial link, subrack and filled fiber give three very different estimates of dataset staging time. The product page describes 1.6T as an evolution path; it is excluded from the installed-capacity model.

**Validate:** Start with one 200 Gb/s line and a 10 TB staging job. Check the ideal 400-second serialization floor. Add qualified line cards and client ports incrementally, enforcing the subrack limit, and locate the point at which storage becomes the bottleneck.

### Fujitsu / 1Finity — 1FINITY T900 Series (Japan)

The T900 uses programmable symbol rates and error correction to trade metro channel capacity for long-haul reach.

[Fujitsu's 150 GBaud announcement](https://www.fujitsu.com/us/products/network/newsroom/fujitsu-150gbaud-ultra-optical.html) reports 1.2 Tb/s per wavelength over 336 km in a commercial-network demonstration. [1Finity and FiberLight](https://www.1finity.com/newsroom/press-release/1finity-and-fiberlight-meet-ai-hyperscaler-demand-with-sustainable-high-bandwidth-network-solutions) separately describe T900 deployment for 800G services to hyperscale data centers. Symbol rate measures signaling events, not delivered Ethernet bits.

For an operator connecting a metro training cluster and a remote archive, using different line profiles can avoid unnecessary regeneration. The same nominal transponder does not imply identical throughput on both paths, nor does a percentage reach improvement define an absolute route limit.

**Validate:** Feed an archive from a faster metro ingest path. If payload arrives at 1.2 Tb/s and drains at 800 Gb/s for 60 seconds, check for 3 TB of accumulated data before overhead. Compare source pacing with explicit disk staging and measure the time until the archive is durable.

## Buying inter-site connectivity and testing distributed GPUs

### Colt — Wave (United Kingdom)

Colt sells a dedicated wavelength service, leaving the underlying optical plant with the provider.

The [Wave service description](https://www.colt.net/products/networking/wavelength) lists standard Ethernet handoffs including 100, 400 and 800 Gb/s. Colt's [November 2026 announcement](https://www.colt.net/resources/insights/colt-brings-ultra-high-capacity-networking-into-the-mainstream-as-ai-drives-bandwidth-demand) makes 800G orderable on selected European, Asian, US and transatlantic routes. An orderable route is not evidence of availability at every building or of equal working and restoration latency.

A dedicated channel is a straightforward unit for steady replication. For bursty jobs, compare the cost of reserving capacity all month with the cost of waiting for a larger transfer window. Obtain the actual endpoint access, protection terms and route diversity before counting two circuits as independent.

**Validate:** Replay a month of checkpoint arrivals over one 800G circuit and over two 400G circuits with verified diverse paths. Fail one path during a peak. Compare deadline misses, paid idle capacity and the oldest unreplicated checkpoint.

### Amazon Web Services — Direct Connect SiteLink (United States)

SiteLink connects customer sites across the AWS network without first routing their traffic through an AWS Region.

The [Direct Connect FAQ](https://aws.amazon.com/directconnect/faqs/) requires BGP and at least two enabled virtual interfaces at different Direct Connect locations attached to a common Direct Connect gateway. The [interface guide](https://docs.aws.amazon.com/directconnect/latest/UserGuide/WorkingWithVirtualInterfaces.html) specifies eligible private and transit interfaces, same-partition scope and exclusions including China Regions and AWS GovCloud (US).

This is a routed option for moving weights or datasets between existing access points. [SiteLink pricing](https://aws.amazon.com/directconnect/pricing/sitelink/) separates enabled interface-hours from transfer by location pair. In the published example, four interfaces at $0.50 per hour for 730 hours cost $1,460 before traffic, ports and access. At the listed US–Europe rate of $0.0282 per billed GB, 100,000 GB adds $2,820.

**Validate:** Hold the deadline constant while varying full versus incremental model copies. Charge for billable bytes in both directions and for idle enabled interfaces. Compare total cost and completion time with a separately quoted wavelength, including last-mile access in both alternatives.

### Google Cloud — Cross-Site Interconnect (United States)

Cross-Site Interconnect gives two customer networks a Layer 2 service across Google's backbone while leaving routing to the customer.

Google's [service overview](https://docs.cloud.google.com/network-connectivity/docs/interconnect/concepts/cross-site-overview) specifies 10 or 100 Gb/s physical connections, two wires per group and four connections split across two metros and distinct edge availability domains. It lists a 10 Gb/s maximum per traffic flow on a wire. Check [wire and metro-pair quotas](https://cloud.google.com/network-connectivity/quotas) separately. These connections are not VLAN attachments to a Google VPC.

A large physical port alone will not speed a single serialized checkpoint stream past the flow limit. Configured wire bandwidth applies separately in each direction, and a surviving wire needs enough headroom for failover. Aggregate transfers may also be limited by the sender or receiving store.

**Validate:** On an approved wire allocation, vary concurrent object transfers from one to sixteen. Enforce flow, wire and port caps independently. Remove one wire during the copy; compare predicted completion with a single-stream test and with an intentionally overcommitted workload.

### NTT DOCOMO BUSINESS — GPU over APN Testbed (Japan)

This testbed puts GPUs at eight Japanese sites on an all-photonics network for distributed workload experiments.

The [July 2026 launch in Japanese](https://www.ntt.com/about-us/press-releases/news/article/2026/0706.html) names four greater Tokyo locations plus Sapporo, Kanazawa, Fukuoka and Osaka, with 100 Gb/s-class connectivity and tests including remote direct memory access (RDMA). [NTT's English briefing](https://group.ntt/en/corporate/press_conference/2026/08/260806.html) confirms access for distributed training, inference and large transfers.

This is a collaborative test environment. Eight locations do not establish a full mesh of dedicated 100 Gb/s links, and a successful transfer does not establish a production latency guarantee. Its distinctive value is the ability to compare workload placement across real site pairs.

**Validate:** On one nearby pair and one distant pair, measure unloaded RTT and transfer rate versus message size. Replay the same prompts with local and remote decode, logging cache bytes, queueing and time to first token. Calibrate on one pair and test the prediction on the other.

## Changing how often the sites communicate

### Prime Intellect — PRIME (United States)

PRIME lets tightly connected GPU groups take local optimizer steps between global exchanges of model changes.

The [framework description](https://www.primeintellect.ai/blog/intellect-1) explains elastic process groups and a DiLoCo configuration with 100 local steps between int8 pseudo-gradient synchronizations. The [INTELLECT-1 release report](https://www.primeintellect.ai/blog/intellect-1-release) documents a completed 10-billion-parameter, one-trillion-token run across five countries with up to 112 H100s. Its median synchronization times were 103 seconds for the US configuration and 469 seconds globally. These are whole synchronization phases, not link RTTs.

The run demonstrates a way to use disconnected pools of capacity without a cross-ocean all-reduce on every step. It changes optimization, membership and recovery behavior. A lower communication volume is useful only if the resulting model reaches the required quality.

**Validate:** Sweep 1, 10 and 100 local steps per exchange with fixed training data and a controlled node departure. Record bytes, idle GPU-hours, recovery traffic and wall time to a common validation loss. Supply convergence curves from real training runs; a network simulator alone cannot generate them.

### NVIDIA — FLARE (United States)

FLARE coordinates training across independently administered sites while keeping source datasets under local control.

NVIDIA's [open-source SDK guide](https://nvidia.github.io/NVFlare/) describes federated averaging, a local simulator and deployment across participating sites. The [deployment guide](https://developer.nvidia.com/blog/federated-learning-from-simulation-to-production-with-nvidia-flare/) covers site provisioning and locally enforced authorization policies. This is a software workflow for organizations sharing updates, not a faster path for remote accelerator memory.

The server can become the bottleneck even when every participant has a fast access circuit. With eight sites each returning a 2 GB update, one round brings 16 GB into the aggregator before overhead. Restricting data movement does not by itself prove that shared updates meet an organization's privacy requirements.

**Validate:** Model eight clients with unequal training times and independent access rates. Compare waiting for all eight with a six-response policy where permitted. Measure round duration, cumulative server traffic and participation by site. Check held-out quality per site so that consistently excluding a slower participant is visible.

## Choosing a design by the work that must finish

**One synchronous job.** Start with a single-site trace. Mark each collective's ready time and the first operation that consumes its result. Replay the actual rank placement, then group ranks by site. If one aggregation per site fits the remaining compute window but per-layer exchanges do not, change placement before buying more bandwidth. Compare distance-aware endpoint control with a routed gateway under the same workload and fiber route.

**A model-serving fleet.** Compare three alternatives: a whole request sent to a remote replica, a single prefill-to-decode state transfer and a remote dependency on every decode step. Vary queue depth as well as distance. A remote replica is useful when its shorter wait pays for the extra transit; repeatedly crossing the boundary consumes that saving on every token.

**A replicated training estate.** A 4 TB checkpoint every five minutes needs at least 106.7 Gb/s of sustained payload in one direction. A perfect 100 Gb/s service takes 320 seconds per copy, so the queue grows even with no failures. One 400 Gb/s service at 80% payload efficiency takes 100 seconds. That leaves 200 seconds per interval for other traffic or recovery only if storage keeps up. Count a checkpoint as recoverable after all required shards and metadata are durable at the destination.

The most useful comparison is the same job on the normal path, on the protection path and during the transition. Report p50 and p99 exposed wait, useful tokens per second at fixed quality, oldest recoverable state, and cost per completed unit of work. Keep unknown route margins, service guarantees and recovery times explicit. A field trial can justify testing a line mode; only the site's own workload and failure measurements can justify a placement decision.
