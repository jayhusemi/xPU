import csv
import unittest

from xpu import ROOT, SCENARIOS, Work, catalog, decode, evaluate, gemm, local_test


class AtlasTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.chips = catalog()

    def test_scope_and_references(self):
        vendors = {p["vendor"] for p in self.chips.values()}
        self.assertTrue({"Google", "Microsoft", "Meta", "Amazon AWS", "NVIDIA", "AMD",
                         "Tenstorrent", "Cerebras", "Groq", "Positron"} <= vendors)
        self.assertTrue({"France", "Netherlands", "Germany", "China", "Japan", "South Korea"}
                        <= {p["country"] for p in self.chips.values()})
        with (ROOT/"measurements.csv").open() as source:
            for row in csv.DictReader(source):
                self.assertIn(row["id"], self.chips)
                self.assertEqual(row["accelerators"], "8")
                self.assertGreater(float(row["server_tokens_s"]), 0)

    def test_units_and_density(self):
        self.assertEqual(self.chips["nvidia-b200"]["bf16_tflops"], 36_000/2/8)
        self.assertEqual(self.chips["google-tpu7x"]["memory_gb"], 192*2**30/1e9)
        self.assertAlmostEqual(self.chips["tenstorrent-blackhole-p150a"]["bandwidth_tb_s"], .512)
        self.assertEqual(self.chips["d-matrix-corsair-pcie"]["bandwidth_tb_s"], .4)

    def test_gemm(self):
        job = gemm(2, 3, 4)
        self.assertEqual(job.flops, 48)
        self.assertEqual(job.traffic, 2*(8+12+6))
        r = evaluate(self.chips["nvidia-h100"], gemm())
        self.assertEqual(r["outcome"], "compute")
        self.assertAlmostEqual(r["roofline_ms"], 2*4096**3 / 989.5e9)
        self.assertIsNone(r["aggregate_tokens_s"])

    def test_decode_weight_reuse_and_kv(self):
        self.assertEqual(decode(context=0).traffic, 16_000_000_000+131072)
        self.assertEqual(decode(70).resident, 141_342_504_960)
        w = decode(8, 16)
        self.assertEqual(w.traffic, 16_000_000_000 + 16*4097*131072)
        r = evaluate(self.chips["nvidia-h100"], w)
        self.assertEqual(r["outcome"], "memory")
        self.assertAlmostEqual(r["roofline_ms"], w.traffic/3.35e9)
        self.assertAlmostEqual(r["aggregate_tokens_s"], 16_000/r["roofline_ms"])

    def test_capacity_and_reserve(self):
        p = self.chips["nvidia-h100"]
        full = Work("boundary", 100, 80_000_000_000, 80_000_000_000)
        self.assertEqual(evaluate(p, full)["min_capacity_units"], 1)
        self.assertEqual(evaluate(p, full, reserve=.1)["min_capacity_units"], 2)
        self.assertIsNone(evaluate(self.chips["nvidia-h200"], decode(70))["roofline_ms"])
        self.assertEqual(evaluate(self.chips["amd-mi300x"], decode(70))["min_capacity_units"], 1)

    def test_incomplete_evidence(self):
        a = evaluate(self.chips["google-tpu-8i-max"], decode())
        self.assertTrue(a["provisional"])
        self.assertEqual(a["outcome"], "traffic only")
        self.assertGreater(a["transfer_ms"], 0)
        self.assertIsNone(a["aggregate_tokens_s"])
        self.assertEqual(evaluate(self.chips["google-tpu-8tx"], decode())["outcome"], "capacity only")
        self.assertEqual(evaluate(self.chips["aws-trainium4"], decode())["outcome"], "unknown capacity")
        self.assertIsNone(evaluate(self.chips["cerebras-wse-3"], gemm())["transfer_ms"])
        self.assertEqual(local_test("groq-groqchip-lpu", 16_000_000_000)["min_stores"], 70)

    def test_scenarios(self):
        for p in self.chips.values():
            for w in SCENARIOS:
                with self.subTest(chip=p["id"], workload=w.name):
                    r = evaluate(p,w)
                    if r["roofline_ms"] is not None:
                        self.assertEqual(p["tier"], "BF16 roofline")
                        self.assertEqual(r["min_capacity_units"], 1)
                        self.assertAlmostEqual(evaluate(p,w,.5,.5)["roofline_ms"],2*r["roofline_ms"])
                    else:
                        self.assertIsNone(r["aggregate_tokens_s"])

    def test_invalid_inputs(self):
        for kwargs in [{"batch":0},{"context":-1},{"billions":7}]:
            self.assertRaises(ValueError, decode, **kwargs)
        for kwargs in [{"reserve":1},{"compute":0},{"bandwidth":1.1},{"reserve":float("nan")}]:
            self.assertRaises(ValueError, evaluate, self.chips["nvidia-h100"], gemm(), **kwargs)
        self.assertRaises(ValueError, gemm, 1, -1, 3)
        self.assertRaises(ValueError, local_test, "groq-groqchip-lpu", 0)


if __name__ == "__main__":
    unittest.main()
