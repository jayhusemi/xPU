# xPU · AI Processor Atlas

16 December 2026 edition. Start with the [85-page book](report/AI-Processor-Atlas.pdf).
Pages 3–7 cover findings, benchmark evidence, model assumptions, comparisons and calibration.
Pages 8–17 compare advantages and limitations. Select a name to open its profile and source links.

The 68 profiles cover 41 vendor labels and 11 countries. This is a selected engineering sample,
not a complete inventory of every accelerator. Units include chips, packages, modules and specific
system configurations. Country indicates vendor/design origin, not manufacturing location.

## Data

- [comparison.csv](report/comparison.csv) — one row per profile, including pros, cons, specification scope and proposed experiment.
- [references.csv](report/references.csv) — join on `id` and the local bracketed citation number `ref`.
- [measurements.csv](measurements.csv) — three published eight-accelerator MLPerf results. No local hardware was benchmarked.
- [scenarios.csv](report/scenarios.csv) — five synthetic experiments across every profile. Empty timing fields are intentional.
- [placement.csv](report/placement.csv) — local-store screens for 256 KiB and 16 GB across 26 documented stores.

`catalog/*.json` contains the editable profiles. The `year` field indexes a public evidence milestone,
not necessarily first shipment. `status` is the more precise statement. `provisional` flags selected
announcements, roadmap or integration evidence; false does not guarantee current availability.
The book contains the assumptions behind the numbers. Source pages can change.

## Run an experiment

Python 3.10+; the model and tests use only the standard library. Run from this directory.

```sh
python3 -m unittest -v
python3 xpu.py --case decode --billions 70 --batch 1 --context 4096 \
  --chip nvidia-h200 --chip amd-mi300x --chip google-tpu7x
python3 xpu.py --case decode --batch 16 --context 8192 --bandwidth-eff 0.7 \
  --compute-eff 0.6 --reserve 0.1 --chip nvidia-b200
python3 xpu.py --case gemm --shape 8192 8192 4096 --chip aws-trainium3
python3 xpu.py --case local --bytes 16000000000 --chip groq-groqchip-lpu
```

Omit `--chip` to run all applicable profiles. Output is CSV on stdout. `--case suite` (default)
uses the five fixed workloads in `SCENARIOS`; custom workload dimensions require the matching
`--case`. Efficiency and reserve are fractions; local placement uses raw capacity without reserve.

## What the model can answer

- **18 BF16 rooflines:** dense matrix and main-memory ceilings with a capacity gate. The timing
  is `max(FLOPs / FLOPs_per_second, bytes / bytes_per_second)` under the stated assumptions.
- **25 traffic models:** nominal fit and time for the specified bytes to cross main memory,
  not a prediction of executable BF16 throughput.
- **10 capacity-only profiles:** nominal main-memory fit without a time estimate.
- **10 local-store-only profiles:** minimum number of the named stores to hold a byte count.
  Use `--case local`; some profiles with external memory also expose a local store.
- **5 awaiting inputs:** Trainium4, Trainium3SR, Journey 5, PSOC Edge E84 and MN-Core L1000.
  The relevant absolute inputs are missing, dependent on the board or contradictory.

These are analytical screens, not calibrated or cycle-accurate simulators. The decode model reads
the full BF16 weights once per synchronous batch and includes grouped-query KV reads and writes.
It omits prefill, activation traffic, runtime workspace, cache hits, host overhead, interconnect and
queueing. `aggregate_tokens_s` counts the whole batch. `min_capacity_units` is a storage lower
bound, not a feasible sharding plan. Blank means unknown or not applicable, never zero.

To extend a profile, retain its `id`, add the exact source, and record units, precision, density,
configuration and derivation in `notes`. Use decimal GB, TB/s and TFLOPS, converting explicit GiB.
Keep unconfirmed fields null. Check `LOCAL` and `PROVISIONAL` in `xpu.py` for scope changes.
Keep future measured runs separate from peaks, recording hardware count, compiler, format, workload,
accuracy, latency distribution, power boundary and provenance. Calibrate on one set of workloads
and check prediction error on unseen shapes before using estimates for deployment decisions.

## Rebuild the publication

The PDF and companion CSVs are already generated. The build was tested with Python 3.14.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python build.py
```

The build validates catalog structure, reference numbering, page layout bounds, profile identifiers
and embedded PDF source URLs. It does not require a network connection or test live URL availability.
