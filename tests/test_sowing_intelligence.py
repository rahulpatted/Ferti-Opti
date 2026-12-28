"""
Unit tests for Sowing Intelligence Engine (Stage 6)
backend/modules/sowing_intelligence.py

Validates 17-crop audited agronomic baseline (UAS Dharwad PoP 2023),
seed rate conversions (ha to acre), spacing, depth, seed treatments,
risk evaluation, and multi-lingual support (en, hi, kn).
"""

import unittest
from backend.modules.sowing_intelligence import analyze_sowing_intelligence
from backend.config.settings import CROP_SOWING_PROFILES


class TestSowingIntelligence(unittest.TestCase):
    def test_optimal_sowing(self):
        # Optimal parameters -> High score, Suitable, Low risks
        res = analyze_sowing_intelligence(
            crop="cotton",
            season="kharif",
            rainfall=800,
            temperature=28,
            humidity=65,
            lang="en"
        )
        self.assertEqual(res["sowing_status"], "Suitable")
        self.assertIn("June", res["sowing_window"])
        self.assertEqual(res["monsoon_status"], "Good")
        self.assertEqual(res["early_sowing_risk"], "Low")
        self.assertEqual(res["delayed_sowing_risk"], "Low")
        self.assertEqual(res["establishment_score"], 100)
        self.assertEqual(res["climate_suitability"], "Highly Suitable")
        self.assertEqual(res["sowing_risk_score"], 0)
        self.assertEqual(res["sowing_confidence"], 100)
        self.assertIn("Gadag region currently highly suitable for Kharif sowing.", res["district_message"])
        self.assertTrue(any("Suitable conditions for immediate sowing." in adv for adv in res["sowing_advisory"]))

    def test_poor_rainfall_risks(self):
        # Inadequate rainfall (< 500 annual / < trigger) -> Poor monsoon, High early risk, penalty in score
        res = analyze_sowing_intelligence(
            crop="cotton",
            season="kharif",
            rainfall=350,
            temperature=28,
            humidity=65,
            lang="en"
        )
        self.assertEqual(res["monsoon_status"], "Poor")
        self.assertEqual(res["early_sowing_risk"], "High")
        self.assertEqual(res["establishment_score"], 75)
        self.assertEqual(res["climate_suitability"], "Moderately Suitable")
        self.assertEqual(res["sowing_risk_score"], 25)
        self.assertEqual(res["sowing_confidence"], 75)
        self.assertIn("Gadag region currently moderately suitable for Kharif sowing.", res["district_message"])
        self.assertTrue(any("Wait for adequate rainfall before sowing." in adv for adv in res["sowing_advisory"]))
        self.assertTrue(any("Ensure seedbed has adequate moisture" in act for act in res["recommended_actions"]))

    def test_delayed_sowing_heat_stress(self):
        # Temperature > 38 -> High delayed risk, penalty in score
        res = analyze_sowing_intelligence(
            crop="wheat",
            season="rabi",
            rainfall=500,
            temperature=40,
            humidity=50,
            lang="en"
        )
        self.assertIn("October", res["sowing_window"])
        self.assertEqual(res["delayed_sowing_risk"], "High")
        self.assertEqual(res["establishment_score"], 85)
        self.assertTrue(any("Delayed sowing may reduce final yield." in adv for adv in res["sowing_advisory"]))
        self.assertTrue(any("Sow in the early morning or evening" in act for act in res["recommended_actions"]))

    def test_all_17_crops_profile_presence(self):
        # Verify that all 17 authoritative crops are present and have valid agronomic parameters
        crops_17 = [
            # Batch 1
            "bengal_gram", "rabi_jowar", "sunflower_rabi", "wheat_rainfed", "wheat_irrigated",
            # Batch 2
            "kharif_jowar", "maize_irrigated", "maize_rainfed", "bajra",
            # Batch 3
            "red_gram", "green_gram", "groundnut_rainfed", "groundnut_summer", "soybean",
            # Batch 4
            "cotton_rainfed", "cotton_bt_irrigated", "chilli_byadgi"
        ]
        for crop in crops_17:
            self.assertIn(crop, CROP_SOWING_PROFILES, f"Crop {crop} missing from CROP_SOWING_PROFILES")
            profile = CROP_SOWING_PROFILES[crop]
            self.assertIsNotNone(profile.get("seed_rate_kg_ha_min"), f"Missing seed rate min for {crop}")
            self.assertIsNotNone(profile.get("seed_rate_kg_acre_min"), f"Missing seed rate acre min for {crop}")
            self.assertIsNotNone(profile.get("spacing_row_cm"), f"Missing spacing row for {crop}")
            self.assertIsNotNone(profile.get("spacing_plant_cm"), f"Missing spacing plant for {crop}")
            self.assertIsNotNone(profile.get("depth_cm_min"), f"Missing depth min for {crop}")
            self.assertIsNotNone(profile.get("seed_treatment"), f"Missing seed treatment for {crop}")

    def test_batch1_agronomic_specs(self):
        # Bengal Gram
        bg = analyze_sowing_intelligence("bengal_gram", "rabi", 500, 24, 55)["agronomic_specs"]
        self.assertEqual(bg["seed_rate_kg_ha_min"], 50.0)
        self.assertEqual(bg["seed_rate_kg_ha_max"], 60.0)
        self.assertEqual(bg["spacing_row_cm"], 30.0)
        self.assertEqual(bg["spacing_plant_cm"], 10.0)
        self.assertEqual(bg["depth_cm_min"], 5.0)
        self.assertEqual(bg["depth_cm_max"], 7.5)

        # Rabi Jowar
        rj = analyze_sowing_intelligence("rabi_jowar", "rabi", 500, 24, 55)["agronomic_specs"]
        self.assertEqual(rj["seed_rate_kg_ha_min"], 7.5)
        self.assertEqual(rj["spacing_row_cm"], 45.0)
        self.assertEqual(rj["spacing_plant_cm"], 15.0)

    def test_batch2_agronomic_specs(self):
        # Bajra
        bajra = analyze_sowing_intelligence("bajra", "kharif", 600, 28, 55)["agronomic_specs"]
        self.assertEqual(bajra["seed_rate_kg_ha_min"], 3.75)
        self.assertEqual(bajra["seed_rate_kg_ha_max"], 5.0)
        self.assertEqual(bajra["depth_cm_min"], 2.0)
        self.assertEqual(bajra["depth_cm_max"], 3.0)
        self.assertIn("20% Common Salt Brine", bajra["seed_treatment"])

    def test_batch3_agronomic_specs(self):
        # Soybean
        sb = analyze_sowing_intelligence("soybean", "kharif", 600, 26, 60)["agronomic_specs"]
        self.assertEqual(sb["seed_rate_kg_ha_min"], 50.0)
        self.assertEqual(sb["seed_rate_kg_ha_max"], 62.5)
        self.assertEqual(sb["spacing_row_cm"], 30.0)
        self.assertEqual(sb["spacing_plant_cm"], 10.0)
        self.assertIn("Bradyrhizobium", sb["seed_treatment"])

    def test_batch4_agronomic_specs(self):
        # Cotton Bt Irrigated
        cbt = analyze_sowing_intelligence("cotton_bt_irrigated", "kharif", 600, 28, 55)["agronomic_specs"]
        self.assertEqual(cbt["seed_rate_kg_ha_min"], 1.875)
        self.assertEqual(cbt["seed_rate_kg_ha_max"], 2.25)
        self.assertEqual(cbt["spacing_row_cm"], 90.0)
        self.assertEqual(cbt["spacing_plant_cm"], 60.0)
        self.assertEqual(cbt["seed_rate_practical"], "2 packets/acre (900g)")

        # Chilli Byadgi
        chilli = analyze_sowing_intelligence("chilli_byadgi", "kharif", 600, 26, 60)["agronomic_specs"]
        self.assertEqual(chilli["seed_rate_kg_ha_min"], 1.0)
        self.assertEqual(chilli["seed_rate_kg_ha_max"], 1.25)
        self.assertEqual(chilli["spacing_row_cm"], 75.0)
        self.assertEqual(chilli["spacing_plant_cm"], 45.0)
        self.assertEqual(chilli["transplanting_start"], "June 15")
        self.assertEqual(chilli["transplanting_end"], "July 15")

    def test_multilingual_translations(self):
        # Hindi
        res_hi = analyze_sowing_intelligence(
            crop="groundnut_rainfed",
            season="kharif",
            rainfall=300,
            temperature=42,
            humidity=30,
            lang="hi"
        )
        self.assertEqual(res_hi["sowing_status_localized"], "मध्यम तनाव")
        self.assertEqual(res_hi["monsoon_status_localized"], "कमज़ोर")
        self.assertTrue(any("बुआई से पहले पर्याप्त वर्षा की प्रतीक्षा करें।" in adv for adv in res_hi["sowing_advisory"]))

        # Kannada
        res_kn = analyze_sowing_intelligence(
            crop="kharif_jowar",
            season="kharif",
            rainfall=800,
            temperature=28,
            humidity=60,
            lang="kn"
        )
        self.assertEqual(res_kn["sowing_status_localized"], "ಸೂಕ್ತ")
        self.assertEqual(res_kn["monsoon_status_localized"], "ಉತ್ತಮ")


if __name__ == "__main__":
    unittest.main()
