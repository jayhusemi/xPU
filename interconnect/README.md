# AI Interconnects — From Silicon to Sites

**xPU research series · 16 December 2026**

[Interactive HTML book and simulator](AI-interconnects.html) · [Field guide](00-field-guide.md) · [Vendor and product index](products.md) · [Collected edition (EPUB 3)](AI-interconnects.epub) · [C++20 modeling plan](05-modeling-plan.md)

Start with the operation that is waiting. A stalled tile, a remote accelerator load, a synchronized cluster reduction and a checkpoint sent to a second site can all look like low GPU utilization. Their limiting resources are different. The field guide maps the protocols to those resources and works through a 64-accelerator example.

## The four books

1. [On-chip networks](01-on-chip.md) — What can a chip designer license, and what is built into a particular processor? Compare topology, coherence, data movement, QoS and physical implementation.
2. [Scale-up](02-scale-up.md) — What can one accelerator do with another's memory? Compare direct links, switches and integrated systems. Treat chiplet interfaces, PCIe attachment and CXL memory as distinct parts of the path.
3. [Scale-out](03-scale-out.md) — How do many hosts communicate at once? Compare endpoints, switching, transport and integrated networks under collectives and congestion.
4. [Scale-across](04-scale-across.md) — What can span a campus or region? Separate client ports, optical line systems, routed services and the synchronization behavior of the application.

Each product or family has a dedicated subsection with source links. In the EPUB, expand the contents to the third level to jump to a product. For implementation, the [engineering plan](05-modeling-plan.md) specifies how to reuse a functional model across analytical, flow-level and detailed timing runs, with calibration and acceptance tests.

## Run a model

Open `AI-interconnects.html` directly in a browser with JavaScript and WebAssembly enabled. The file includes the complete book, product presets and compiled C++20 engine. No installation, HTTP server or internet connection is required to simulate. An editor preview may disable scripts; use a browser in that case.

1. Search for a product, then choose **Open model**, or select it in the simulator. Selecting a preset runs a timed example. Change endpoints, topology, offered bytes, one-way rate, or the parameters under **Timing & chunks**. Reselecting a different product replaces edits.
2. **Functional** generates message rounds, routes and checks per-message delivery without timing. **Run timed** replays the workload with per-link FIFO queues, chunk serialization, propagation, finite in-flight windows and barriers. The result includes the completion time, a lower bound, the busiest directed resource and maximum queue wait.
3. Use **Pin for comparison** before changing a parameter. Save the current and pinned configurations, counters and per-round timing as JSON. **Run all 105 presets** exports all original timed scenarios, not user edits. Preset workloads differ, so comparing their raw times is not a vendor ranking.

**Try reproducing a result.** Select MI300X, set Copy, 2 endpoints, 64 MiB, 64 GB/s, 100% efficiency, zero launch and hop delay, 0 km, 8 chunks and 8 in flight. The direct path takes 1.048576 ms. Pin it, then select Fan-out with 8 endpoints: the seven parallel direct links move seven times as much payload in the same ideal time. Change topology to Shared bus: all seven messages now serialize, requiring 7.340032 ms. This is a topology experiment, not a measured GPU throughput.

The lab implements a bounded subset of the engineering plan, not full vendor-specific protocol emulation. The [preset registry](lab/profiles.psv) marks the rate as specified, derived or assumed. The associated report supplies the sources. Each profile selects one scenario or representative family member. A switch, optical module or software framework is modeled as part of a communication path, not as a stand-alone accelerator. Replace illustrative timing defaults with measurements before drawing conclusions. The model excludes compute, storage, packet loss, detailed coherence, adaptive control and training convergence.

## Reading the evidence

- **Coverage:** a curated global survey of publicly documented designs and offerings, not an inventory of every regional vendor, SKU, OEM rebadge or private deployment. Selections emphasize distinct architectures, deployment roles and evidence useful for modeling. Family reports group related variants. Geography refers to the named organization or design context, not necessarily where a chip is fabricated or equipment assembled.
- **Evidence:** linked vendor documents establish advertised features for the named configuration. Standards describe possible implementations. A licensing announcement establishes selection, not volume shipping. A research system is not necessarily orderable. Do not treat edition date as a guarantee of current availability. Source links require internet access; the books themselves do not.
- **Comparison:** `Gb/s` means decimal gigabits per second; `GB/s` means decimal gigabytes per second. `MiB` means 1,048,576 bytes. Unless explicitly normalized, retain the source's direction and scope. A sum over ports is not the bandwidth between two endpoints. Unknown quantities are not zero.
- **Analysis:** workload recommendations, bottleneck hypotheses, parameter sweeps and experiments are the authors' engineering interpretations. The series does not report new hardware measurements, audit market shares or certify protocol compliance.

## Rebuild

The six numbered Markdown files are the source of record. From this directory run `python3 publish.py` with Python 3, Pandoc 3 and a C++20 compiler (`CXX` defaults to `c++`). The publisher builds the product index and EPUB, checks for a source link in each product section, syntax-checks the C++ sketch and validates the generated archive and XML. It does not crawl external links or verify the vendors' claims.

For the HTML edition, run `python3 build_html.py` here with Python 3.10+, Pandoc 3.9, a native C++20 compiler and Zig 0.14.1 (`ZIG` defaults to `zig`). It compiles [model.cpp](lab/model.cpp) to freestanding WebAssembly and inlines it with the text, profiles, styles and controls. Edit `lab/` and the numbered chapters, not the generated HTML. Every report must match one unique chapter and heading prefix in the registry.

Optional integration test with Node.js 22+ and `jsdom@26`:

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" --ignore-scripts jsdom@26
NODE_PATH="$deps/node_modules" node lab/test.cjs
```

The test runs the generated HTML in a local DOM, executes the embedded WebAssembly in both modes for every product, verifies the batch export and tests analytical cases. It does not require a browser driver or hardware access.
