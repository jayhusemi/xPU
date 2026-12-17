"""Publish the book and CSV appendices. Run with the dependencies in requirements.txt."""
import csv
import math
from collections import Counter
from pathlib import Path
from xml.sax.saxutils import escape

import reportlab
from pypdf import PdfReader
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

from xpu import (GROUPS, LOCAL, METRICS, ROOT, SCENARIOS, catalog, evaluate,
                 local_test, write_csv)

OUT = ROOT / "report"
BOOK = OUT / "AI-Processor-Atlas.pdf"
W, H = A4
X, WIDTH = 40, W-80
INK, MUTED, TEAL, PALE, LINE = "#12283C", "#485F70", "#006E68", "#EAF5F3", "#CCD9DF"
for name, file in [("Body", "Vera"), ("Bold", "VeraBd")]:
    pdfmetrics.registerFont(TTFont(name, str(Path(reportlab.__file__).parent / "fonts" / (file+".ttf"))))


def number(n):
    return "—" if n is None else f"{n:.4f}".rstrip("0").rstrip(".")


def para(c, x, y, width, text, size=10, color=INK, bold=False, link=None):
    style = ParagraphStyle("p", fontName="Bold" if bold else "Body", fontSize=size,
                           leading=size*1.36, textColor=HexColor(color))
    p = Paragraph(escape(text), style)
    _, height = p.wrap(width, H)
    bottom = y-height
    if bottom < 43:
        raise ValueError(f"Overflow on page {c.getPageNumber()}: {text[:70]}, y={bottom}")
    p.drawOn(c, x, bottom)
    if link:
        box = (x, bottom, x+width, y)
        if link.startswith("#"):
            c.linkRect("", link[1:], box, relative=0, thickness=0)
        else:
            c.linkURL(link, box, relative=0, thickness=0)
    return bottom


def rule(c, y):
    c.setStrokeColor(HexColor(LINE))
    c.setLineWidth(0.6)
    c.line(X, y, W-X, y)


def page(c, tag, title, label, level=0):
    c.bookmarkPage(tag)
    c.addOutlineEntry(title, tag, level=level, closed=False)
    para(c, X, H-28, WIDTH, f"xPU    /    ENGINEERING FIELD GUIDE      +      {label.upper()}", 8, TEAL, True)
    rule(c, H-46)
    rule(c, 41)
    c.setFillColor(HexColor(MUTED))
    c.setFont("Body", 8)
    c.drawString(X, 24, "AI Processor Atlas     /     16 December 2026")
    c.drawRightString(W-X, 24, f"Contents     /     {c.getPageNumber():02}")
    c.linkRect("", "contents", (W-X-85, 17, W-X, 36), relative=0, thickness=0)
    return para(c, X, H-63, WIDTH, title, 21, INK, True)-14


def section(c, y, title, text, size=10):
    y = para(c, X, y, WIDTH, title, 9, TEAL, True)-4
    return para(c, X, y, WIDTH, text, size)-15


def table(c, y, widths, headers, rows, size=9, links=None, spacing=7):
    assert abs(sum(widths)-WIDTH) < .01
    for i, row in enumerate([headers]+rows):
        x, bottom = X, y
        if not i:
            c.setFillColor(HexColor(PALE))
            c.rect(X, y-24, WIDTH, 24, stroke=0, fill=1)
        for j, (value, width) in enumerate(zip(row, widths, strict=True)):
            link = links[i-1] if i and links and j == 0 else None
            end = para(c, x+4, y-(spacing if i else 6), width-8, str(value),
                       size if i else 8, TEAL if link or not i else INK,
                       not i or bool(link), link)
            bottom = min(bottom, end)
            x += width
        y = bottom-spacing if i else min(y-24, bottom-5)
        rule(c, y)
    return y-14


def export_csv(filename, rows):
    with (OUT/filename).open("w", encoding="utf-8", newline="") as stream:
        write_csv(rows, stream)


def exports(chips):
    columns = ("vendor","chip","country","pro","con","tier","provisional",*METRICS,
               "unit","role","status","architecture","software","notes","experiment","year","group","id")
    export_csv("comparison.csv", ({k:p[k] for k in columns} |
                                  {"references": " | ".join(s["url"] for s in p["sources"])}
                                  for p in chips))
    export_csv("references.csv", (dict(id=p["id"], ref=i, **s) for p in chips
                                  for i,s in enumerate(p["sources"], 1)))
    export_csv("scenarios.csv", (evaluate(p,w) for p in chips for w in SCENARIOS))
    export_csv("placement.csv", (local_test(k, size) for k in LOCAL
                                for size in (262144, 16_000_000_000)))


def cover(c, chips):
    c.bookmarkPage("front")
    c.setFillColor(HexColor(INK))
    c.rect(0, 0, W, H, fill=1, stroke=0)
    white, mint = "#FFFFFF", "#80E3CE"
    para(c, X, H-64, WIDTH, "xPU    /    ARCHITECTURE RESEARCH                                      2026.12", 10, mint, True)
    para(c, X, H-162, WIDTH, "AI Processor", 48, white, True)
    para(c, X, H-225, WIDTH, "Atlas", 48, white, True)
    para(c, X, H-330, WIDTH-30, "How memory, compute and communication shape training and inference", 20, white)
    c.setStrokeColor(HexColor(mint))
    c.line(X, 330, W-X, 330)
    for i, (value, text) in enumerate([(len(chips), "profiles"), (len({p['vendor'] for p in chips}), "vendors"),
            (len({p['country'] for p in chips}), "countries")]):
        x = X + i*175
        para(c,x,305,160,str(value),30,mint,True)
        para(c,x,258,160,text,12,white)
    para(c,X,151,WIDTH,"16 DECEMBER 2026     /     FIRST EDITION",10,white,True)
    para(c,X,120,WIDTH,"Open the contents and comparison tables   >",11,mint,True,"#contents")
    c.showPage()


def overview(c, chips, groups):
    tiers = Counter(p["tier"] for p in chips)
    y = page(c, "contents", "How to use this atlas", "Reader's guide")
    y = section(c,y,"Scope and selection",
        "This is a purposive sample of named processors and reproducible configurations, not a census. It covers cloud ASICs, GPUs, dataflow and wafer-scale engines, programmable cards, edge NPUs and sensor processors. Historical baselines and future designs are included when they explain an architectural choice. Country denotes the vendor or design origin, not the foundry, parent company or sales territory.")
    y = section(c,y,"What counts as a profile",
        "A profile is a specific comparison unit. Multiple generations, packages and boards may share a vendor or die. The 8tx is a system variant; Atlas is represented by its Archer accelerator. A launch date does not prove retail stock. Status statements describe the linked evidence as of this edition.")
    entries = [("synthesis","01    Main findings"), ("measured","02    Measured systems"),
               ("method","03    Model equations"), ("bounds","04    Numerical comparison"),
               ("validation","05    Calibration plan"), ("matrix0","06    Pros and cons — all profiles")]
    for tag,title in entries:
        y = para(c,X,y,WIDTH,title,10,TEAL,True,"#"+tag)-7
    y -= 10
    for g, rows in groups.items():
        y = para(c,X,y,WIDTH, f"{GROUPS[g]}   /   {len(rows)} profiles",10,TEAL,True,"#"+rows[0]["id"])-7
    y -= 12
    y = section(c,y,"Evidence coverage",
        f"{tiers['BF16 roofline']} profiles have a usable BF16 matrix rate, capacity and main-memory bandwidth; {tiers['Memory traffic']} more have a capacity and traffic model; {tiers['Capacity']} have only main capacity; {tiers['Local store']} have only local placement; {tiers['Needs inputs']} need more inputs. The groups are exclusive. {len({s['url'] for p in chips for s in p['sources']})} distinct source URLs are linked from the profiles.")
    section(c,y,"Reading the evidence",
        "Bracketed citations restart on each profile. Teal reference titles open the source. Advantages, limitations and experiments are engineering judgments. A dash means unverified or inapplicable, never zero. The footer returns to this page.")
    c.showPage()

    y = page(c,"synthesis","What changes the decision?","01    /    Synthesis")
    for heading, text in [
        ("First check whether the working set fits.",
         "A nominal 70B model needs 140 GB for BF16 weights alone. At batch one and 4,096 prior tokens the example on page 5 reaches 141.343 GB before workspace. That narrowly exceeds a 141 GB H200 under the stated decimal convention. A 192 GB MI300X clears this screen. Confirm actual allocatable bytes: even a small change in model size or GB convention can reverse this result."),
        ("Look for controlled pairs before comparing unrelated chips.",
         "H100 and H200 SXM share a 989.5 TFLOPS BF16 ceiling, yet bandwidth rises from 3.35 to 4.8 TB/s. The model allows a 1.43x gain for pure streaming but none for ideal compute-bound GEMM. B200 and B300 instead share the modeled 8 TB/s and 2,250 TFLOPS ceilings. Extra capacity matters when it avoids another shard or permits a larger batch."),
        ("Training and serving have different communication patterns.",
         "Google's 8t uses a torus and SparseCore for large training and embedding work. The 8i favors short reductions and more SRAM. The later 8tx changes the host and network; 8i Max changes packaging. Huawei's 950PR and 950DT separate prefill and decode through memory choice. Model the KV handoff before claiming a split deployment wins."),
        ("Not all bandwidth serves the same bytes.",
         "The d-Matrix Corsair card advertises 150 TB/s from 2 GB SRAM and 0.4 TB/s from up to 256 GB LPDDR5. A 16 GB weight set cannot stay wholly in that SRAM. Similarly, a first-generation GroqChip would need at least 70 chips to store those bytes in 230 MB stores. This is a storage bound, not a viable pipeline plan. Cerebras adds tile-local code and mesh constraints even when the wafer total fits."),
        ("A regional survey needs more than a single leaderboard.",
         "European profiles range from VSORA's HBM accelerator to Innatera's event-driven processor. Japan includes in-sensor inference and PFN's explicit scheduling; Korea includes both HBM systems and compact modules. China's selection spans GPUs, NPUs and automotive inference. For a camera, evaluate joules per accepted frame and tail latency, not the throughput of a server decoder."),
        ("Choose the first hardware experiments by uncertainty.",
         "Begin with a documented GPU pair, an accessible TPU or Trainium slice, then a manually scheduled device such as Blackhole. These test three assumptions separately: sustained bandwidth, compiled placement and local-memory reuse. Each profile proposes a follow-up that can falsify its proposed advantage.")]:
        y = section(c,y,heading,text,9.8)
    c.showPage()


def methods(c):
    with (ROOT/"measurements.csv").open(encoding="utf-8") as stream:
        runs = list(csv.DictReader(stream))
    y = page(c,"measured","Measured systems, not chip peaks","02    /    External evidence")
    y = section(c,y,"Matched comparison   /   MLPerf Inference v5.0",
        "Three selected Available submissions in the Datacenter Closed division, LLAMA2-70B-99. Each is an eight-accelerator system. The Server scenario imposes latency constraints; Offline measures throughput for batched input. Values are published output tokens per second, not local measurements or per-user generation speed.")
    y = table(c,y,[145,94,73,94,WIDTH-406],["Accelerators","Submission","Count","Server tok/s","Offline tok/s"],
        [[r["id"],r["submission"],r["accelerators"],f"{float(r['server_tokens_s']):,.1f}",f"{float(r['offline_tokens_s']):,.1f}"] for r in runs],
        links=["#"+r["id"] for r in runs])
    y = para(c,X,y,WIDTH,"Source: MLCommons results — select Available / Closed / Datacenter",9,TEAL,True,runs[0]["source"])-20
    y = section(c,y,"What the comparison shows",
        "The DGX B200 entry served 2.98x the H200 entry's throughput and 3.20x the MI325X entry's. H200 exceeded the MI325X entry by 7.6% despite lower nominal HBM bandwidth. That is a useful counterexample to ranking complete serving systems by one chip specification. The three entries are illustrative, not every submission or the latest benchmark release.")
    y = section(c,y,"What it cannot isolate",
        "The QuantaGrid D74A-7U, NVIDIA H200 TensorRT and DGX B200 TensorRT systems differ in runtime, precision policy, batching, host and device configuration. A common accuracy target does not enforce identical numerical formats. Do not divide by eight and fit the result as single-chip BF16 throughput. No pricing or wall-energy data are paired with these rows.")
    y = section(c,y,"How to reproduce a meaningful comparison",
        "Freeze the workload version, accuracy threshold, prompt and output distributions, latency limits, accelerator count, compiler, model format and host topology. Keep Server and Offline separate. Retain per-request latency distributions and power samples. For training, compare time and energy to a fixed quality target, not just examples per second.")
    para(c,X,y,WIDTH,"Further reading: NVIDIA's v5.0 submission analysis, Table 1",9,TEAL,True,
         "https://developer.nvidia.com/blog/nvidia-blackwell-delivers-massive-performance-leaps-in-mlperf-inference-v5-0/")
    c.showPage()

    y = page(c,"method","A single-unit model","03    /    Method")
    for heading,text in [
        ("Units and evidence",
         "GB and TB/s are decimal. Explicit GiB values are multiplied by 1.073741824 to obtain GB; ambiguous vendor GB labels stay decimal. Capacity is nominal, not necessarily allocatable. A native BF16 matrix rate, a documented non-sparse row or an explicit dense conversion is required. Unqualified mixed, sparse and integer claims are kept in prose. For B200/B300 a documented homogeneous board rate and density factor give an ideal per-GPU share."),
        ("Capacity screen",
         "For footprint S bytes, capacity C bytes and reserve r, minimum units = ceil(S / (C × (1 − r))). This ignores duplication, alignment, workspace and topology. Only a nominal single-unit fit proceeds to timing. A local-store test applies the same ceiling division to a named store. A fit is necessary, never sufficient; distributed SRAM is not one flat buffer."),
        ("Matrix and memory ceilings",
         "Given work F FLOPs and traffic D bytes, compute seconds = F / (peak FLOP/s × compute efficiency); transfer seconds = D / (bandwidth × memory efficiency). Take the larger assuming perfect overlap. At unit efficiencies the crossover intensity is peak TFLOPS / TB/s in FLOP/byte. A transfer-only result is a byte-movement scenario, not a claim that the device runs BF16."),
        ("Dense BF16 GEMM",
         "For A[M,K] times B[K,N], F = 2MNK and D = S = 2(MK + KN + MN). Count a multiply-add as two operations. Read both operands once, write one BF16 result, no prior output read. The default 4,096 cube has 137.44 GFLOP, 100.66 MB and 1,365 FLOP/byte. Real tiling, reloads and output precision can change this."),
        ("Synthetic dense decoder with grouped-query attention",
         "Use P = 8 or 70 billion parameters, (layers L, width d) = (32, 4096) or (80, 8192), eight KV heads of width 128, batch B and T prior tokens. One output step reads all weights once for the batch and all cached keys and values, then writes the new pair. D = S = 2P + 4LB × 8 × 128 × (T + 1) bytes. F = 2PB + 4LdB(T + 1) includes attention score and value products. Aggregate output tokens/s = B / step seconds."),
        ("Interpretation",
         "This is a conditional roofline, not cycle simulation or a universal latency bound. It assumes no persistent weight caching, no extra activation traffic and no prefill, sampling, routing, communication or queueing. Efficiencies below one are user scenarios, not measured coefficients. A model does not establish operator support.")]:
        y = section(c,y,heading,text,9.6)
    para(c,X,y,WIDTH,"Method reference: Williams, Waterman and Patterson, Roofline (2009)",9,TEAL,True,
         "https://doi.org/10.1145/1498765.1498785")
    c.showPage()


def results(c, chips):
    y = page(c,"bounds","Same work, different ceilings","04    /    Modeled results")
    y = para(c,X,y,WIDTH,"Ideal milliseconds per operation or synchronous decode step. BF16; one unit; 100% compute and bandwidth; no reserve. G = 4096³ GEMM. D1 and D16 = 8B decode at batch 1 and 16. L1 = 70B at batch 1. All use 4,096 prior tokens. Fit failures have no timing.",9.6)-12
    eligible = [p for p in chips if p["bf16_tflops"]]
    values = []
    for p in eligible:
        runs = [evaluate(p,w) for w in SCENARIOS[:4]]
        values.append([p["chip"],f"{p['bf16_tflops']/p['bandwidth_tb_s']:.0f}"]+
                      [f"{r['roofline_ms']:.4f}" if r["roofline_ms"] else "No fit" for r in runs])
    y = table(c,y,[145,90,66,67,70,WIDTH-438],
              ["Profile","Ridge F/B","G ms","D1 ms","D16 ms","L1 ms"],values,
              8.5,["#"+p["id"] for p in eligible],5)
    y = section(c,y,"How to read the switch",
        "The ridge is the crossover in FLOP/byte. G is compute-bound for every row; D1 is about 1.10 FLOP/byte and memory-bound wherever it fits. D16 takes longer per step but emits 16 tokens, sharing a single weight read. It does not imply lower latency per user.",9.3)
    y = section(c,y,"Sensitivity",
        "An 8B D1 step moves 16.537 GB. H100 at 3.35 TB/s implies 4.94 ms. At 70% bandwidth efficiency this becomes 7.05 ms even before launch or queueing. The fifth CSV scenario, 70B with 16 sequences at 32,768 prior tokens, requires 311.804 GB. Capacity is tested before timing.",9.3)
    para(c,X,y,WIDTH,"Source: xpu.py / SCENARIOS and the linked device specifications. Figures are not benchmark results.",8.5,MUTED)
    c.showPage()

    y = page(c,"validation","From bounds to calibrated models","05    /    Evaluation protocol")
    for heading, text in [
        ("1   Pin the unit and evidence",
         "Version each profile by board, die count, firmware, enabled cores, clock policy, memory configuration and software stack. Record source version, precision, accumulation, sparsity pattern, and whether bandwidth is one-way or bidirectional. Treat provisional specifications as a separate sensitivity study."),
        ("2   Measure the primitive operations",
         "Start with contiguous and strided copy tests larger than cache, GEMM shape sweeps, reductions, and kernel launch overhead. Measure sustained bytes/s and useful FLOPs/s separately. Warm up until compilation completes, synchronize before timing, repeat and report medians and p95. Compare device events with host wall time."),
        ("3   Extend the relevant memory model",
         "For GPUs and TPUs, add a cache hit model and per-kernel launch costs. For an SRAM pipeline, allocate code, weights, buffers and KV by stage; distinguish first-token latency from the slowest stage's steady-state interval. For a wafer, charge mesh hops and boundary traffic. For tiered memory, include migration and cache misses."),
        ("4   Model a system only after placement",
         "Describe data, tensor, pipeline and expert parallel groups explicitly. Calibrate each collective with startup latency plus message bytes divided by measured effective bandwidth. Account for exposed communication after overlap. For recommendation, sweep skew; for mixture-of-experts, model the slowest route. Never multiply chip throughput by a rack count without a communication model."),
        ("5   Match the end metric to the task",
         "Training: time to target quality, energy and total accelerator-hours. Serving: time to first token, inter-token latency, throughput under a p99 objective and joules per output token. Edge: accepted frames per second, accuracy, sleep duty cycle and energy per decision. Include the full host and cooling boundary for cost or energy comparisons."),
        ("6   Validate out of sample",
         "Fit the efficiency terms on one shape subset; freeze them before predicting unseen batches, sequence lengths and device counts. Report median absolute percentage error and worst misses, with fit failures separate. Revisit the missing mechanism rather than tuning a coefficient per example. Keep the MLPerf rows on page 4 independent from these synthetic examples.")]:
        y = section(c,y,heading,text,9.8)
    para(c,X,y,WIDTH,"Benchmark definitions: MLCommons Inference documentation",9,TEAL,True,
         "https://docs.mlcommons.org/inference/index_gh/")
    c.showPage()


def matrix(c, chips):
    chunk = 7
    count = math.ceil(len(chips)/chunk)
    for i in range(count):
        batch = chips[i*chunk:(i+1)*chunk]
        y = page(c, f"matrix{i}", f"Advantages and limits   /   {i+1:02} of {count:02}",
                 "06    /    Comparison")
        y = para(c,X,y,WIDTH,"Select a profile for the unit boundary, status, specifications and sources. An asterisk flags provisional evidence. Trade-offs concern the named use case, not a universal ranking.",9.5,MUTED)-14
        rows = [[p["vendor"]+" / "+p["chip"]+(" *" if p["provisional"] else ""),p["pro"],p["con"]] for p in batch]
        y = table(c,y,[130,191,WIDTH-321],["Profile","Advantage","Limitation"],rows,9.2,
                  ["#"+p["id"] for p in batch],10)
        if i+1 < count:
            para(c,X,y,WIDTH,"Next comparison page   >",9,TEAL,True,f"#matrix{i+1}")
        c.showPage()


def profile(c, p, i, first):
    key = p["id"]
    if first:
        c.bookmarkPage("group-"+p["group"])
        c.addOutlineEntry(GROUPS[p["group"]], "group-"+p["group"], level=0, closed=True)
    y = page(c,key,p["vendor"]+"  /  "+p["chip"],f"{i+1:02}    /    {GROUPS[p['group']]}",1)
    badge = "   /   PROVISIONAL" if p["provisional"] else ""
    y = para(c,X,y,WIDTH,f"{p['country']}   /   {p['tier'].upper()}{badge}   /   {key}",8.5,TEAL,True)-9
    y = para(c,X,y,WIDTH,p["role"],11,INK,True)-7
    y = para(c,X,y,WIDTH,p["status"],9.4,MUTED)-11
    y = table(c,y,[160,173,WIDTH-333],["Main memory · GB","Main bandwidth · TB/s","Dense BF16 · TFLOPS"],
              [[number(p[k]) for k in METRICS]],11)
    y = para(c,X,y,WIDTH,"Unit: "+p["unit"],9.2,MUTED)-13
    for title,field in [("Architecture","architecture"),("Software and access","software")]:
        y = section(c,y,title,p[field],9.5)
    sides = []
    for col,(title,field) in enumerate([("Advantage","pro"),("Limitation","con")]):
        x=X+col*(WIDTH/2+6)
        top = para(c,x,y,WIDTH/2-7,title,9,TEAL,True)-4
        sides.append(para(c,x,top,WIDTH/2-7,p[field],9.3))
    y = section(c,min(sides)-14,"Experiment to run",p["experiment"],9.5)
    y = section(c,y,"Model boundary",p["notes"],9.1)
    if key in LOCAL:
        size,scope=LOCAL[key]
        y=para(c,X,y,WIDTH,f"Placement input: {int(size):,} bytes / {scope}. No external bandwidth inferred.",8.5,MUTED)-11
    y=para(c,X,y,WIDTH,"Sources   /   open reference",9,TEAL,True)-5
    for n,s in enumerate(p["sources"],1):
        y=para(c,X,y,WIDTH,f"[{n}]   {s['title']}",8.5,TEAL,False,s["url"])-3
    para(c,X,59,WIDTH,"<   Back to comparison table",8,TEAL,True,f"#matrix{i//7}")
    if y < 61:
        raise ValueError(f"References collide with navigation: {key} at {y}")
    c.showPage()


def main():
    chips=list(catalog().values())
    groups = {g:[p for p in chips if p["group"]==g] for g in GROUPS}
    OUT.mkdir(exist_ok=True)
    exports(chips)
    c=Canvas(str(BOOK),pagesize=A4,invariant=1, pageCompression=1)
    c.setTitle("AI Processor Atlas | Engineering Field Guide")
    c.setAuthor("xPU research")
    cover(c,chips)
    overview(c,chips,groups)
    methods(c)
    results(c,chips)
    matrix(c,chips)
    for i,p in enumerate(chips):
        profile(c,p,i,p==groups[p["group"]][0])
    c.save()
    pdf=PdfReader(BOOK)
    offset=7+math.ceil(len(chips)/7)
    assert len(pdf.pages)==offset+len(chips)
    for p, sheet in zip(chips,list(pdf.pages)[offset:],strict=True):
        text=sheet.extract_text()
        assert p["id"] in text and "Experiment to run" in text, p["id"]
        urls=[a.get_object().get("/A",{}).get("/URI") for a in sheet["/Annots"]]
        assert all(s["url"] in urls for s in p["sources"]), p["id"]
    print(f"{len(pdf.pages)} pages, {len(chips)} profiles, all profile references embedded: {BOOK}")


if __name__ == "__main__":
    main()
