import unittest
from backend.modules.weather_intelligence import analyze_weather_intelligence
from backend.modules.crop_recommendation import recommend_crop
from backend.modules.advisory_engine import generate_combined_advisory, generate_integrated_advisory
from backend.modules.crop_selection import select_crop


class TestWeatherIntegration(unittest.TestCase):
    """
    Test suite to verify tight connection of Weather outputs with
    Crop Recommendation, Smart Advisory, and Crop Selection engines.
    """

    def test_drought_case(self):
        # 1. Weather Intelligence
        # Drought condition: extremely low rainfall (300 mm)
        weather_result = analyze_weather_intelligence(
            rainfall=300.0,
            temperature=28.0,
            humidity=60.0,
            crop="cotton",
            season="kharif",
            lang="en"
        )
        self.assertEqual(weather_result["drought_risk"], "High")
        self.assertEqual(weather_result["climate_risk"], "High")

        # 2. Crop Recommendation Suitability Penalties
        rec_with_weather = recommend_crop(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            rainfall=300.0, temperature=28.0, humidity=60.0,
            season="kharif", soil_type="black", district="gadag", lang="en",
            weather_data=weather_result
        )
        rec_no_weather = recommend_crop(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            rainfall=300.0, temperature=28.0, humidity=60.0,
            season="kharif", soil_type="black", district="gadag", lang="en",
            weather_data=None
        )
        
        # Get the top recommended crop dynamically
        best_crop = rec_with_weather["recommended_crop"]
        crop_with = next(c for c in rec_with_weather["top_3_crops"] if c["crop"] == best_crop)
        crop_no = next(c for c in rec_no_weather["top_3_crops"] if c["crop"] == best_crop)

        # Drought penalty (+30) should make confidence with weather lower than without weather
        self.assertLess(crop_with["confidence"], crop_no["confidence"])
        self.assertEqual(crop_with["climate_penalty"] - crop_no["climate_penalty"], 30)

        # 3. Combined Smart Advisory
        advisory = generate_combined_advisory(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            weather_result=weather_result, crop=best_crop, lang="en"
        )
        self.assertIn("Use moisture conservation techniques.", advisory)

        # 4. Crop Selection Formula Summation
        candidates = [
            {
                "crop": best_crop,
                "soil_score": 80.0,
                "climate_score": float(weather_result["weather_score"]),
                "economic_score": 75.0,
                "market_score": 70.0,
                "sustainability_score": 85.0
            }
        ]
        sel_report = select_crop(candidates, irrigation_available=True, district="gadag")
        
        # Account for resilience bonus, risk_score, and irrigation penalty in decision score math
        expected_score = (
            80.0 
            + weather_result["weather_score"] 
            + 70.0 
            + 75.0 
            + 85.0 
            - sel_report["risk_score"]
            + sel_report["resilience_bonus"] 
            - sel_report["irrigation_penalty"]
        )
        self.assertEqual(sel_report["final_score"], expected_score)
        self.assertEqual(sel_report["economic_score"], 75.0)

    def test_flood_case(self):
        # 1. Weather Intelligence
        # Flood condition: torrential rainfall (1600 mm)
        weather_result = analyze_weather_intelligence(
            rainfall=1600.0,
            temperature=25.0,
            humidity=65.0,
            crop="cotton",
            season="kharif",
            lang="en"
        )
        self.assertEqual(weather_result["flood_risk"], "High")

        # 2. Crop Recommendation Suitability Penalties
        rec_with_weather = recommend_crop(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            rainfall=1600.0, temperature=25.0, humidity=65.0,
            season="kharif", soil_type="black", district="gadag", lang="en",
            weather_data=weather_result
        )
        rec_no_weather = recommend_crop(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            rainfall=1600.0, temperature=25.0, humidity=65.0,
            season="kharif", soil_type="black", district="gadag", lang="en",
            weather_data=None
        )
        
        best_crop = rec_with_weather["recommended_crop"]
        crop_with = next(c for c in rec_with_weather["top_3_crops"] if c["crop"] == best_crop)
        crop_no = next(c for c in rec_no_weather["top_3_crops"] if c["crop"] == best_crop)

        # Flood penalty (+30) should make confidence with weather lower than without weather
        self.assertLess(crop_with["confidence"], crop_no["confidence"])
        self.assertEqual(crop_with["climate_penalty"] - crop_no["climate_penalty"], 30)

        # 3. Combined Smart Advisory
        advisory = generate_combined_advisory(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            weather_result=weather_result, crop=best_crop, lang="en"
        )
        self.assertIn("Clear drainage channels immediately to prevent waterlogging.", advisory)

    def test_fungal_risk_case(self):
        # 1. Weather Intelligence
        # Fungal risk condition: warm and high humidity (90%)
        weather_result = analyze_weather_intelligence(
            rainfall=800.0,
            temperature=28.0,
            humidity=90.0,
            crop="cotton",
            season="kharif",
            lang="en"
        )
        self.assertEqual(weather_result["fungal_risk"], "High")

        # 2. Crop Recommendation Suitability Penalties
        rec_with_weather = recommend_crop(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            rainfall=800.0, temperature=28.0, humidity=90.0,
            season="kharif", soil_type="black", district="gadag", lang="en",
            weather_data=weather_result
        )
        rec_no_weather = recommend_crop(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            rainfall=800.0, temperature=28.0, humidity=90.0,
            season="kharif", soil_type="black", district="gadag", lang="en",
            weather_data=None
        )
        
        best_crop = rec_with_weather["recommended_crop"]
        crop_with = next(c for c in rec_with_weather["top_3_crops"] if c["crop"] == best_crop)
        crop_no = next(c for c in rec_no_weather["top_3_crops"] if c["crop"] == best_crop)

        # Fungal risk penalty (+15)
        self.assertEqual(crop_with["climate_penalty"] - crop_no["climate_penalty"], 15)

        # 3. Combined Smart Advisory
        advisory = generate_combined_advisory(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            weather_result=weather_result, crop=best_crop, lang="en"
        )
        self.assertIn("Apply preventive bio-fungicides to control fungal spread.", advisory)

    def test_optimal_climate_case(self):
        # 1. Weather Intelligence
        # Favorable weather parameters
        weather_result = analyze_weather_intelligence(
            rainfall=800.0,
            temperature=28.0,
            humidity=60.0,
            crop="cotton",
            season="kharif",
            lang="en"
        )
        self.assertEqual(weather_result["weather_condition"], "Favorable")
        self.assertEqual(weather_result["climate_risk"], "Low")

        # 2. Crop Recommendation — good weather should improve or maintain confidence
        rec_with_weather = recommend_crop(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            rainfall=800.0, temperature=28.0, humidity=60.0,
            season="kharif", soil_type="black", district="gadag", lang="en",
            weather_data=weather_result
        )
        rec_no_weather = recommend_crop(
            soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5,
            rainfall=800.0, temperature=28.0, humidity=60.0,
            season="kharif", soil_type="black", district="gadag", lang="en",
            weather_data=None
        )

        best_crop = rec_with_weather["recommended_crop"]
        crop_with = next(c for c in rec_with_weather["top_3_crops"] if c["crop"] == best_crop)
        crop_no = next(c for c in rec_no_weather["top_3_crops"] if c["crop"] == best_crop)

        # No extra risk penalty under optimal conditions
        self.assertEqual(crop_with["climate_penalty"], crop_no["climate_penalty"])

        # Weather score bonus (weather_score >= 80 → score -= 10 → confidence improves)
        if weather_result["weather_score"] >= 80:
            self.assertGreaterEqual(crop_with["confidence"], crop_no["confidence"])
            self.assertEqual(crop_with["weather_score_bonus"], 10)
        else:
            self.assertEqual(crop_with["confidence"], crop_no["confidence"])
            self.assertEqual(crop_with["weather_score_bonus"], 0)

        # 3. New output fields present in top-level result
        self.assertIn("crop_climate_match", rec_with_weather)
        self.assertIn("weather_score", rec_with_weather)
        self.assertIn("climate_risk", rec_with_weather)
        self.assertIn("weather_score_bonus", rec_with_weather)

        # Under optimal conditions, climate match should be Highly Suitable
        self.assertEqual(rec_with_weather["crop_climate_match"], "Highly Suitable")

        # weather_score and climate_risk are populated from the weather result
        self.assertEqual(rec_with_weather["weather_score"], weather_result["weather_score"])
        self.assertEqual(rec_with_weather["climate_risk"], weather_result["climate_risk"])

        # When no weather_data → these fields are None
        self.assertIsNone(rec_no_weather["weather_score"])
        self.assertIsNone(rec_no_weather["climate_risk"])

    def test_generate_integrated_advisory(self):
        # Scenario 1: Drought (weather_result["drought_risk"] == "High")
        soil_res = {"soil_improvement_advisory": [], "micronutrient_risk": "Low"}
        weather_res = {"drought_risk": "High", "weather_advisory": ["Dry weather."], "recommended_actions": []}
        crop_res = {"recommended_crop": "cotton", "risk_level": "Low Risk"}
        
        adv = generate_integrated_advisory(soil_res, weather_res, crop_res, lang="en")
        self.assertIn("Use moisture conservation techniques.", adv["recommended_actions"])
        
        # Scenario 2: Onion + Fungal (weather_result["fungal_risk"] == "High" + onion)
        weather_res = {"fungal_risk": "High"}
        crop_res = {"recommended_crop": "onion"}
        adv = generate_integrated_advisory(soil_res, weather_res, crop_res, lang="en")
        self.assertIn("High fungal disease probability for onion crop.", adv["risk_alerts"])
        
        # Scenario 3: High pH / Zinc Deficiency (soil zinc_deficient or alkaline / micronutrient_risk == "High")
        soil_res = {"micronutrient_risk": "High", "soil_improvement_advisory": []}
        weather_res = {}
        crop_res = {"recommended_crop": "cotton"}
        adv = generate_integrated_advisory(soil_res, weather_res, crop_res, lang="en")
        self.assertIn("Apply ZnSO4 before sowing.", adv["soil_advisory"])
        
        # Scenario 4: Flood (weather_result["flood_risk"] == "High")
        soil_res = {}
        weather_res = {"flood_risk": "High", "weather_advisory": []}
        crop_res = {}
        adv = generate_integrated_advisory(soil_res, weather_res, crop_res, lang="en")
        self.assertIn("Avoid excess irrigation due to high rainfall.", adv["weather_advisory"])
        
        # Scenario 5: High Risk Crop (crop_result["risk_level"] == "High Risk")
        soil_res = {}
        weather_res = {}
        crop_res = {"recommended_crop": "cotton", "risk_level": "High Risk"}
        adv = generate_integrated_advisory(soil_res, weather_res, crop_res, lang="en")
        self.assertIn("Consider climate-resilient crop alternatives.", adv["crop_advisory"])
        
        # Multilingual Verification (Kannada)
        soil_res = {}
        weather_res = {"drought_risk": "High"}
        crop_res = {"recommended_crop": "cotton", "risk_level": "High Risk"}
        adv_kn = generate_integrated_advisory(soil_res, weather_res, crop_res, lang="kn")
        self.assertIn("ಮಣ್ಣಿನ ತೇವಾಂಶ ಸಂರಕ್ಷಣಾ ವಿಧಾನಗಳನ್ನು ಬಳಸಿ.", adv_kn["recommended_actions"])
        self.assertIn("ಹವಾಮಾನ ಬದಲಾವಣೆಯನ್ನು ತಡೆದುಕೊಳ್ಳುವ ಪರ್ಯಾಯ ಬೆಳೆಗಳನ್ನು ಪರಿಗಣಿಸಿ.", adv_kn["crop_advisory"])


if __name__ == "__main__":
    unittest.main()
