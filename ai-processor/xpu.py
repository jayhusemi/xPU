"""Catalog loader and first-order single-unit experiments. Python 3.10+, no dependencies."""
import argparse
import csv
import json
import math
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
GROUPS = {
    "cloud": "Cloud and in-house silicon",
    "compute": "GPUs and merchant training accelerators",
    "specialists": "Specialized architectures",
    "china": "China",
    "europe": "Europe",
    "asia": "Japan and South Korea",
}
FIELDS = set("id vendor chip country year status role unit architecture software pro con "
             "experiment memory_gb bandwidth_tb_s bf16_tflops notes sources".split())
METRICS = ("memory_gb", "bandwidth_tb_s", "bf16_tflops")
# Keep pre-production evidence visible in every export, including memory-only probes.
PROVISIONAL = set("""google-tpu-8i-max google-tpu-8tx google-tpu-8i google-tpu-8t
meta-mtia-400 meta-mtia-450 meta-mtia-500 aws-trainium4 aws-trainium3sr
positron-asimov sambanova-sn50 biren-br100 huawei-950pr huawei-950dt vsora-jotunn8
preferred-networks-mn-core-l1000 rebellions-rebel100""".split())
# Local data stores for a separate placement test. Units and scope follow each profile's
# architecture / notes; these are never substituted for external memory bandwidth.
LOCAL = {
    "cerebras-wse-3": (44e9, "wafer SRAM"),
    "groq-groqchip-lpu": (230e6, "chip SRAM"),
    "nvidia-groq-3-lpu": (500e6, "chip SRAM"),
    "graphcore-bow-ipu": (900e6, "IPU SRAM"),
    "d-matrix-corsair-pcie": (2e9, "card SRAM"),
    "tenstorrent-blackhole-p150a": (1.5e6, "one Tensix core"),
    "sony-imx500": (8388480, "shared camera budget"),
    "renesas-rz-v2h": (6e6, "chip SRAM"),
    "st-stm32n657x0h3q": (4.2e6, "chip SRAM"),
    "greenwaves-gap9": (1.5e6, "L2"),
    "innatera-pulsar": (384e3, "embedded SRAM"),
    "xmos-xu316-1024-qf60b-c24": (512e3, "one tile"),
    "google-tpu-8i-max": (768e6, "package SRAM"),
    "google-tpu-8i": (384e6, "vector SRAM"),
    "google-tpu-8t": (128e6, "vector SRAM"),
    "microsoft-maia-200": (272e6, "aggregate SRAM"),
    "intel-gaudi3": (96e6, "chip SRAM"),
    "aws-trainium2": (224*2**20, "aggregate SBUF"),
    "aws-trainium3": (256*2**20, "aggregate SBUF"),
    "sambanova-sn40l": (520*2**20, "distributed SRAM"),
    "sambanova-sn50": (432e6, "distributed SRAM"),
    "kalray-coolidge-2-k300": (40e6, "chip-local memory"),
    "edgecortix-sakura-ii-m2-16gb": (20e6, "chip SRAM"),
    "rebellions-atom-ca12": (64e6, "chip SRAM"),
    "rebellions-rebel100": (4e6, "one neural core"),
    "furiosaai-rngd": (32e6, "one processing element"),
}


def catalog():
    rows = {}
    for group in GROUPS:
        for p in json.loads((ROOT / "catalog" / f"{group}.json").read_text(encoding="utf-8")):
            key = p["id"]
            if set(p) != FIELDS or key in rows or not re.fullmatch("[a-z0-9-]+", key):
                raise ValueError(f"Duplicate or malformed record: {key}")
            for k in FIELDS - set(METRICS) - {"year", "sources"}:
                if not isinstance(p[k], str) or not p[k].strip():
                    raise ValueError((key, k))
                for ref in re.findall(r"\[([\d, ]+)\]", p[k]):
                    if any(not 1 <= int(n) <= len(p["sources"]) for n in ref.split(",")):
                        raise ValueError((key, ref))
            if not 2000 <= p["year"] <= 2026 or not p["sources"]:
                raise ValueError(key)
            for s in p["sources"]:
                url = urlsplit(s["url"])
                if not s["title"] or url.scheme not in ("https", "http") or not url.netloc:
                    raise ValueError((key, s))
            for k in METRICS:
                x = p[k]
                if x is not None and (type(x) not in (int, float) or not math.isfinite(x) or x <= 0):
                    raise ValueError((key, k))
            tier = ("BF16 roofline" if all(p[k] for k in METRICS) else
                    "Memory traffic" if p["bandwidth_tb_s"] and p["memory_gb"] else
                    "Capacity" if p["memory_gb"] else
                    "Local store" if key in LOCAL else "Needs inputs")
            rows[key] = dict(p, group=group, tier=tier, provisional=key in PROVISIONAL)
    unknown = (set(LOCAL) | PROVISIONAL) - rows.keys()
    if unknown:
        raise ValueError(f"Orphan profile metadata: {unknown}")
    return rows


@dataclass(frozen=True)
class Work:
    name: str
    flops: int
    traffic: int
    resident: int
    outputs: int = 0


def gemm(m=4096, n=4096, k=4096):
    """Cold BF16 A and B, no prior C read; one BF16 output write."""
    if min(m, n, k) < 1:
        raise ValueError("GEMM dimensions must be positive")
    size = 2 * (m*k + k*n + m*n)
    return Work(f"gemm-{m}x{n}x{k}", 2*m*n*k, size, size)


def decode(billions=8, batch=1, context=4096):
    """Synthetic GQA, one synchronous BF16 decode step. No prefill or communication."""
    if billions not in (8, 70) or batch < 1 or context < 0:
        raise ValueError("Expected an 8B or 70B workload, positive batch and nonnegative context")
    layers, width = {8: (32, 4096), 70: (80, 8192)}[billions]
    params = billions * 10**9
    # 2 projections (K,V) x layers x 8 KV heads x head width x BF16 bytes.
    kv = 2 * layers * 8 * 128 * 2 * batch * (context + 1)
    size = 2*params + kv
    # Dense weights plus QK and AV for the current token, including self attention.
    ops = batch * (2*params + 4*layers*width*(context+1))
    return Work(f"decode-{billions}B-b{batch}-c{context}", ops, size, size, batch)


SCENARIOS = [gemm(), decode(), decode(8, 16), decode(70), decode(70, 16, 32768)]


def evaluate(p, w, compute=1.0, bandwidth=1.0, reserve=0.0):
    """Efficiencies scale ceilings. Missing inputs stay blank; no extrapolation across units."""
    if not (0 < compute <= 1 and 0 < bandwidth <= 1 and 0 <= reserve < 1):
        raise ValueError("Efficiencies must be in (0,1] and memory reserve in [0,1)")
    cap, bw, peak = (p[k] for k in METRICS)
    budget = cap * 1e9 * (1-reserve) if cap else None
    units = math.ceil(w.resident / budget) if budget else None
    result = dict(id=p["id"], vendor=p["vendor"], chip=p["chip"], unit=p["unit"],
                  provisional=p["provisional"], tier=p["tier"], scenario=w.name,
                  compute_eff=compute, bandwidth_eff=bandwidth, reserve=reserve,
                  flops=w.flops, traffic_bytes=w.traffic, footprint_gb=w.resident/1e9,
                  min_capacity_units=units, outcome="unknown capacity", transfer_ms=None,
                  math_ms=None, roofline_ms=None, aggregate_tokens_s=None)
    if units is None:
        return result
    if units > 1:
        result["outcome"] = "does not fit"
        return result
    result["outcome"] = "capacity only"
    if not bw:
        return result
    transfer = w.traffic / (bw*1e9*bandwidth)
    result.update(outcome="traffic only", transfer_ms=transfer)
    if not peak:
        return result
    math_time = w.flops / (peak*1e9*compute)
    total = max(transfer, math_time)
    result.update(outcome="memory" if transfer >= math_time else "compute",
                  math_ms=math_time, roofline_ms=total,
                  aggregate_tokens_s=1000*w.outputs/total if w.outputs else None)
    return result


def local_test(key, byte_count):
    if byte_count <= 0:
        raise ValueError("Local footprint must be positive")
    size, scope = LOCAL[key]
    return dict(id=key, store=scope, capacity_bytes=int(size), working_bytes=byte_count,
                min_stores=math.ceil(byte_count/size), provisional=key in PROVISIONAL)


def write_csv(rows, stream):
    rows = iter(rows)
    first = next(rows)
    writer = csv.DictWriter(stream, fieldnames=list(first))
    writer.writeheader()
    writer.writerow(first)
    writer.writerows(rows)


def main():
    chips = catalog()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chip", action="append", choices=list(chips), metavar="ID")
    parser.add_argument("--case", choices=["suite", "decode", "gemm", "local"], default="suite")
    parser.add_argument("--billions", type=int, choices=[8, 70], default=8)
    parser.add_argument("--batch", type=int, default=1)
    parser.add_argument("--context", type=int, default=4096)
    parser.add_argument("--shape", type=int, nargs=3, default=[4096]*3, metavar=("M","N","K"))
    parser.add_argument("--bytes", type=int, default=16_000_000_000)
    parser.add_argument("--compute-eff", type=float, default=1)
    parser.add_argument("--bandwidth-eff", type=float, default=1)
    parser.add_argument("--reserve", type=float, default=0)
    args = parser.parse_args()
    keys = args.chip or list(chips)
    try:
        if args.case == "local":
            selected = [k for k in keys if k in LOCAL]
            if not selected or (args.chip and len(selected) != len(keys)):
                parser.error("No documented local-store input for one or more selected chips")
            write_csv((local_test(k, args.bytes) for k in selected), sys.stdout)
            return
        jobs = SCENARIOS
        if args.case == "gemm":
            jobs = [gemm(*args.shape)]
        if args.case == "decode":
            jobs = [decode(args.billions, args.batch, args.context)]
        write_csv((evaluate(chips[k], w, args.compute_eff, args.bandwidth_eff, args.reserve)
                   for k in keys for w in jobs), sys.stdout)
    except ValueError as e:
        parser.error(str(e))


if __name__ == "__main__":
    main()
