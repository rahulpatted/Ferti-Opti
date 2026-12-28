"""
Test suite for profit estimation and economic intelligence module
tests/test_profit_module.py
"""

import unittest
from backend.modules.profit_estimation import estimate_profit


class TestProfitEstimation(unittest.TestCase):
    """Test cases for profit estimation module"""
    
    def test_profit_estimation_basic(self):
        """Test basic profit estimation"""
        fertilizer_plan = {
            'Urea': 50,
            'DAP': 40,
            'MOP': 30
        }
        
        result = estimate_profit('maize', fertilizer_plan, area_hectares=1.0)
        
        self.assertIn('costs', result)
        self.assertIn('revenue', result)
        self.assertIn('crop', result)
        self.assertGreater(result['revenue']['total_revenue'], 0)
    
    def test_invalid_crop(self):
        """Test with invalid crop"""
        fertilizer_plan = {
            'Urea': 50,
            'DAP': 40,
            'MOP': 30
        }
        
        result = estimate_profit('invalid_crop', fertilizer_plan, area_hectares=1.0)
        self.assertIn('error', result)
    
    def test_different_areas(self):
        """Test with different farm areas"""
        fertilizer_plan = {
            'Urea': 50,
            'DAP': 40,
            'MOP': 30
        }
        
        result_1ha = estimate_profit('maize', fertilizer_plan, area_hectares=1.0)
        result_2ha = estimate_profit('maize', fertilizer_plan, area_hectares=2.0)
        
        # 2 hectares should have roughly 2x the cost and revenue
        self.assertAlmostEqual(
            result_2ha['costs']['total_cost'] / result_1ha['costs']['total_cost'],
            2.0,
            places=1
        )

    def test_advanced_economic_intelligence(self):
        """Test advanced economic intelligence adjusters and indicators"""
        fertilizer_plan = {
            'Urea': 50,
            'DAP': 40,
            'MOP': 30
        }

        # Setup mock intermediate outputs
        yield_res = {
            "predicted_yield": 35.0,
            "yield_score": 85,
            "yield_risk": "Low"
        }
        disease_res = {
            "disease_risk": "High"
        }
        irrigation_res = {
            "irrigation_need": "High"
        }
        market_res = {
            "market_score": 90,
            "market_price": 7500,
            "market_risk": "Low"
        }

        result = estimate_profit(
            crop='cotton',
            fertilizer_plan=fertilizer_plan,
            yield_result=yield_res,
            disease_result=disease_res,
            irrigation_result=irrigation_res,
            market_result=market_res,
            area_hectares=1.0,
            lang='en'
        )

        # Asserts yield was disease adjusted (35.0 * 0.8 = 28.0)
        self.assertEqual(result["revenue"]["yield"], 28.0)
        # Asserts price override (7500) was applied
        self.assertEqual(result["effective_price"], 7500)
        self.assertEqual(result["revenue"]["total_revenue"], 28.0 * 7500)
        # Asserts irrigation high surcharge was added (+5000)
        self.assertGreaterEqual(result["costs"]["irrigation_cost"], 5000)
        # Asserts break-even analysis price
        self.assertAlmostEqual(result["break_even_price"], result["costs"]["total_cost"] / 28.0, places=2)
        # Asserts economic score, stability, and recommendations exist
        self.assertIn("economic_score", result)
        self.assertIn("profit_stability", result)
        self.assertIn("risk_adjusted_roi", result)
        self.assertIn("investment_recommendation", result)


if __name__ == '__main__':
    unittest.main()
