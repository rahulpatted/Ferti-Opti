import unittest
from backend.modules.market_intelligence import analyze_market_intelligence


class TestMarketIntelligence(unittest.TestCase):
    def test_high_price_high_profit(self):
        # Highly profitable, high price, low risk -> Favorable, High stability, score 100
        res = analyze_market_intelligence(
            crop="cotton",
            district="gadag",
            market_price=8000,
            expected_profit=60000,
            production_cost=25000,
            risk_level="Low Risk",
            lang="en"
        )
        self.assertEqual(res["price_category"], "High")
        self.assertEqual(res["profitability_status"], "Highly Profitable")
        self.assertEqual(res["market_risk"], "Low")
        self.assertEqual(res["market_score"], 100)
        self.assertEqual(res["market_trend"], "Favorable")
        self.assertEqual(res["economic_stability"], "High")
        self.assertFalse(res["msp_support"])
        self.assertTrue(any("conditions favor Cotton" in adv for adv in res["market_advisory"]))

    def test_low_price_low_profit(self):
        # Low price, low profit, high risk -> Unfavorable, Low stability, score 35
        res = analyze_market_intelligence(
            crop="onion",
            district="gadag",
            market_price=3000,
            expected_profit=15000,
            production_cost=45000,
            risk_level="High Risk",
            lang="en"
        )
        self.assertEqual(res["price_category"], "Low")
        self.assertEqual(res["profitability_status"], "Low Profit")
        self.assertEqual(res["market_risk"], "High")
        self.assertEqual(res["market_score"], 35)  # 100 - 20 (low profit) - 25 (high risk) - 20 (low price)
        self.assertEqual(res["market_trend"], "Unfavorable")
        self.assertEqual(res["economic_stability"], "Low")
        self.assertTrue(any("volatility risk is high" in adv for adv in res["market_advisory"]))
        self.assertTrue(any("High production cost detected" in adv for adv in res["market_advisory"]))
        self.assertTrue(any("contract farming options" in act for act in res["recommended_actions"]))

    def test_msp_support_and_stability(self):
        # Wheat has MSP support, high profit, moderate risk -> High stability, score 75
        res = analyze_market_intelligence(
            crop="wheat",
            district="dharwad",
            market_price=5000,
            expected_profit=40000,
            production_cost=20000,
            risk_level="Moderate Risk",
            lang="en"
        )
        self.assertTrue(res["msp_support"])
        self.assertEqual(res["price_category"], "Medium")
        self.assertEqual(res["profitability_status"], "Profitable")
        self.assertEqual(res["market_risk"], "Moderate")
        self.assertEqual(res["market_score"], 75)  # 100 - 10 (profit) - 10 (risk) - 5 (medium price)
        self.assertEqual(res["economic_stability"], "High")  # High because MSP is True and moderate risk
        self.assertTrue(any("MSP protection is available" in adv for adv in res["market_advisory"]))
        self.assertTrue(any("APMC market channels or e-NAM" in act for act in res["recommended_actions"]))

    def test_multilingual_translations(self):
        # Hindi
        res_hi = analyze_market_intelligence(
            crop="groundnut",
            district="gadag",
            market_price=7500,
            expected_profit=55000,
            production_cost=25000,
            risk_level="Low Risk",
            lang="hi"
        )
        self.assertEqual(res_hi["price_category_localized"], "उच्च")
        self.assertEqual(res_hi["profitability_status_localized"], "अत्यधिक लाभदायक")
        self.assertEqual(res_hi["market_risk_localized"], "कम")
        self.assertEqual(res_hi["market_trend_localized"], "अनुकूल")
        self.assertEqual(res_hi["economic_stability_localized"], "उच्च")
        self.assertTrue(any("मूंगफली की खेती के अनुकूल" in adv for adv in res_hi["market_advisory"]))

        # Kannada
        res_kn = analyze_market_intelligence(
            crop="jowar",
            district="gadag",
            market_price=8000,
            expected_profit=60000,
            production_cost=22000,
            risk_level="Low Risk",
            lang="kn"
        )
        self.assertEqual(res_kn["price_category_localized"], "ಹೆಚ್ಚು")
        self.assertEqual(res_kn["profitability_status_localized"], "ಹೆಚ್ಚು ಲಾಭದಾಯಕ")
        self.assertEqual(res_kn["market_risk_localized"], "ಕಡಿಮೆ")
        self.assertEqual(res_kn["market_trend_localized"], "ಅನುಕೂಲಕರ")
        self.assertEqual(res_kn["economic_stability_localized"], "ಹೆಚ್ಚು")
        self.assertTrue(any("ಜೋಳ ಬೇಸಾಯಕ್ಕೆ" in adv for adv in res_kn["market_advisory"]))


if __name__ == "__main__":
    unittest.main()
