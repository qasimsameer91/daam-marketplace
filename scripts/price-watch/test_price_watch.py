"""Run: python3 -m unittest scripts/price-watch/test_price_watch.py"""
import importlib.util, pathlib, unittest

spec = importlib.util.spec_from_file_location("pw", pathlib.Path(__file__).with_name("price_watch.py"))
pw = importlib.util.module_from_spec(spec); spec.loader.exec_module(pw)
CFG = {"round_to": 100, "percent_tiers": [{"from": 100000, "percent": 13}, {"from": 300000, "percent": 18}, {"from": 500000, "percent": 25}]}

class DaamPrice(unittest.TestCase):
    def test_fixed_tiers_below_one_lakh(self):
        self.assertEqual(pw.daam_price(50000, CFG), 56000)
    def test_percent_bands(self):
        self.assertEqual(pw.daam_price(100000, CFG), 113000)
        self.assertEqual(pw.daam_price(300000, CFG), 354000)
        self.assertEqual(pw.daam_price(600000, CFG), 750000)
    def test_rounds_up(self):
        self.assertEqual(pw.daam_price(150001, CFG), 169600)

if __name__ == "__main__":
    unittest.main()
