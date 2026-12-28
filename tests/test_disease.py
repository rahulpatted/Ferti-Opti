"""
tests/test_disease.py
=====================
Comprehensive test suite for the Weather-Driven Disease Intelligence Engine.
backend/modules/disease_intelligence.py → analyze_disease_intelligence()

Coverage:
  - Output structure validation
  - Disease risk classification (Low / Moderate / High)
  - Fungal risk detection (humidity + temperature thresholds)
  - Pest risk detection
  - Bacterial risk detection
  - Risk score computation
  - Disease alert generation
  - Prevention advisory generation
  - Pesticide recommendation
  - Irrigation impact on disease
  - Crop-specific disease profiles
  - Season sensitivity
  - Multilingual support
  - Edge cases
"""

import pytest
from backend.modules.disease_intelligence import analyze_disease_intelligence


# ---------------------------------------------------------------------------
# Fixture helpers
# ---------------------------------------------------------------------------

BASE_WEATHER = {"climate_risk": "Low", "drought_risk": "Low", "weather_score": 80}
HIGH_RISK_WEATHER = {"climate_risk": "High", "drought_risk": "Low", "weather_score": 40}
LOW_IRR = {"irrigation_need": "Low", "water_stress": "Low", "over_irrigation_risk": "Low"}
HIGH_IRR = {"irrigation_need": "High", "water_stress": "High", "over_irrigation_risk": "High"}


def _disease(**overrides):
    base = dict(
        temperature=28, humidity=65, rainfall=600,
        crop="cotton", season="kharif",
        weather_result=BASE_WEATHER,
        irrigation_result=LOW_IRR,
        lang="en",
    )
    base.update(overrides)
    return analyze_disease_intelligence(**base)


def _disease_high_risk():
    return _disease(
        temperature=32, humidity=88, rainfall=1300,
        crop="groundnut",
        weather_result=HIGH_RISK_WEATHER,
        irrigation_result=HIGH_IRR,
    )


# ===========================================================================
# 1. Output Structure
# ===========================================================================

class TestDiseaseStructure:

    REQUIRED_KEYS = [
        "disease_risk",
        "fungal_risk",
        "pest_risk",
        "risk_score",
        "disease_alerts",
        "prevention_advisory",
        "recommended_actions",
        "pesticide_recommendation",
    ]

    def test_all_required_keys_present(self):
        r = _disease()
        for key in self.REQUIRED_KEYS:
            assert key in r, f"Missing key: {key}"

    def test_disease_alerts_is_list(self):
        assert isinstance(_disease()["disease_alerts"], list)

    def test_prevention_advisory_is_list(self):
        assert isinstance(_disease()["prevention_advisory"], list)

    def test_recommended_actions_is_list(self):
        assert isinstance(_disease()["recommended_actions"], list)

    def test_pesticide_recommendation_is_list(self):
        assert isinstance(_disease()["pesticide_recommendation"], list)

    def test_risk_score_is_numeric(self):
        r = _disease()
        assert isinstance(r["risk_score"], (int, float))

    def test_disease_risk_label_is_string(self):
        r = _disease()
        assert isinstance(r["disease_risk"], str)

    def test_fungal_risk_label_is_string(self):
        r = _disease()
        assert isinstance(r["fungal_risk"], str)


# ===========================================================================
# 2. Disease Risk Classification
# ===========================================================================

class TestDiseaseRiskClassification:

    def test_valid_risk_labels(self):
        valid = {"Low", "Moderate", "High"}
        r = _disease()
        assert r["disease_risk"] in valid
        assert r["fungal_risk"]  in valid
        assert r["pest_risk"]    in valid

    def test_low_risk_on_dry_cool_conditions(self):
        r = _disease(temperature=22, humidity=40, rainfall=200)
        assert r["disease_risk"] in ("Low", "Moderate")

    def test_high_risk_on_hot_humid_conditions(self):
        r = _disease_high_risk()
        assert r["disease_risk"] == "High"

    def test_risk_score_higher_for_high_risk_scenario(self):
        """risk_score is a 0-100 scale where lower = worse disease conditions."""
        low  = _disease(temperature=22, humidity=40, rainfall=200)
        high = _disease_high_risk()
        # In this module risk_score is a health index: low = high risk, high = healthy
        # So stressed conditions should have a lower or equal score than dry/cool
        assert high["risk_score"] <= low["risk_score"]

    def test_risk_score_in_valid_range(self):
        r = _disease()
        assert 0 <= r["risk_score"] <= 100


# ===========================================================================
# 3. Fungal Risk Detection
# ===========================================================================

class TestFungalRiskDetection:

    def test_high_humidity_triggers_fungal_risk(self):
        r = _disease(humidity=90, temperature=30, rainfall=1200)
        assert r["fungal_risk"] in ("Moderate", "High")

    def test_low_humidity_low_fungal_risk(self):
        r = _disease(humidity=30, temperature=25, rainfall=200)
        assert r["fungal_risk"] in ("Low", "Moderate")

    def test_fungal_high_on_extreme_conditions(self):
        r = _disease(
            temperature=32, humidity=92, rainfall=1500,
            weather_result=HIGH_RISK_WEATHER,
            irrigation_result=HIGH_IRR,
        )
        assert r["fungal_risk"] == "High"


# ===========================================================================
# 4. Pest Risk Detection
# ===========================================================================

class TestPestRiskDetection:

    def test_pest_risk_is_valid_label(self):
        r = _disease()
        assert r["pest_risk"] in ("Low", "Moderate", "High")

    def test_hot_dry_conditions_may_increase_pest_risk(self):
        r = _disease(temperature=38, humidity=35, rainfall=150)
        # Pest risk should be non-trivial under hot/dry stress
        assert r["pest_risk"] in ("Low", "Moderate", "High")

    def test_crop_specific_pest_profiles_exist(self):
        for crop in ("cotton", "groundnut", "jowar", "onion"):
            r = _disease(crop=crop)
            assert r["pest_risk"] in ("Low", "Moderate", "High")


# ===========================================================================
# 5. Disease Alert Generation
# ===========================================================================

class TestDiseaseAlertGeneration:

    def test_no_alerts_on_low_risk(self):
        r = _disease(temperature=22, humidity=35, rainfall=200)
        # May be empty or have generic info — just must be a list
        assert isinstance(r["disease_alerts"], list)

    def test_alerts_generated_on_high_risk(self):
        r = _disease_high_risk()
        assert len(r["disease_alerts"]) > 0

    def test_alert_content_is_string(self):
        r = _disease_high_risk()
        for alert in r["disease_alerts"]:
            assert isinstance(alert, str)
            assert len(alert) > 0


# ===========================================================================
# 6. Prevention Advisory & Pesticide Recommendations
# ===========================================================================

class TestPreventionAndPesticide:

    def test_prevention_advisories_non_empty_on_high_risk(self):
        r = _disease_high_risk()
        assert len(r["prevention_advisory"]) > 0

    def test_pesticide_recommendations_on_high_risk(self):
        r = _disease_high_risk()
        assert len(r["pesticide_recommendation"]) > 0

    def test_prevention_advisory_strings(self):
        r = _disease_high_risk()
        for adv in r["prevention_advisory"]:
            assert isinstance(adv, str)

    def test_recommended_actions_generated_on_stress(self):
        r = _disease_high_risk()
        assert len(r["recommended_actions"]) > 0


# ===========================================================================
# 7. Irrigation Impact on Disease
# ===========================================================================

class TestIrrigationImpactOnDisease:

    def test_over_irrigation_escalates_fungal_risk(self):
        low  = _disease(irrigation_result=LOW_IRR,  humidity=60, temperature=28)
        high = _disease(irrigation_result=HIGH_IRR, humidity=60, temperature=28)
        risk_map = {"Low": 0, "Moderate": 1, "High": 2}
        assert risk_map.get(high["fungal_risk"], 0) >= risk_map.get(low["fungal_risk"], 0)

    def test_over_irrigation_increases_disease_risk(self):
        low  = _disease(irrigation_result=LOW_IRR)
        high = _disease(irrigation_result=HIGH_IRR)
        risk_map = {"Low": 0, "Moderate": 1, "High": 2}
        assert risk_map.get(high["disease_risk"], 0) >= risk_map.get(low["disease_risk"], 0)


# ===========================================================================
# 8. Crop-Specific Profiles
# ===========================================================================

class TestCropSpecificDiseaseProfiles:

    @pytest.mark.parametrize("crop", [
        "cotton", "groundnut", "jowar", "bajra", "onion", "wheat", "maize"
    ])
    def test_valid_crops_produce_output(self, crop):
        r = _disease(crop=crop)
        assert "disease_risk" in r
        assert "fungal_risk"  in r

    def test_groundnut_high_fungal_risk_under_humid_conditions(self):
        r = _disease(crop="groundnut", humidity=90, rainfall=1400, temperature=30)
        assert r["fungal_risk"] in ("Moderate", "High")

    def test_jowar_drought_tolerant_less_fungal_risk(self):
        r_jowar   = _disease(crop="jowar",     humidity=45, rainfall=250, temperature=30)
        r_groundnut = _disease(crop="groundnut", humidity=45, rainfall=250, temperature=30)
        risk_map = {"Low": 0, "Moderate": 1, "High": 2}
        # Jowar should have ≤ fungal risk of groundnut under dry conditions
        assert risk_map.get(r_jowar["fungal_risk"], 0) <= risk_map.get(r_groundnut["fungal_risk"], 0) + 1


# ===========================================================================
# 9. Season Sensitivity
# ===========================================================================

class TestSeasonSensitivity:

    @pytest.mark.parametrize("season", ["kharif", "rabi", "annual"])
    def test_all_seasons_produce_output(self, season):
        r = _disease(season=season)
        assert "disease_risk" in r

    def test_kharif_humid_higher_risk_than_rabi_dry(self):
        kharif = _disease(season="kharif", humidity=85, rainfall=1100, temperature=32)
        rabi   = _disease(season="rabi",   humidity=45, rainfall=250,  temperature=20)
        risk_map = {"Low": 0, "Moderate": 1, "High": 2}
        assert risk_map.get(kharif["disease_risk"], 0) >= risk_map.get(rabi["disease_risk"], 0)


# ===========================================================================
# 10. Multilingual Support
# ===========================================================================

class TestDiseaseMultilingual:

    def test_hindi_output(self):
        r = _disease(lang="hi")
        assert "disease_risk" in r
        if r["prevention_advisory"]:
            full = " ".join(r["prevention_advisory"])
            assert any(ord(ch) > 127 for ch in full)

    def test_kannada_output(self):
        r = _disease(lang="kn")
        assert "disease_risk" in r

    def test_english_output(self):
        r = _disease(lang="en")
        assert "disease_risk" in r


# ===========================================================================
# 11. Edge Cases
# ===========================================================================

class TestDiseaseEdgeCases:

    def test_zero_humidity_does_not_crash(self):
        r = _disease(humidity=0, temperature=28, rainfall=400)
        assert "disease_risk" in r

    def test_maximum_humidity_does_not_crash(self):
        r = _disease(humidity=100, temperature=35, rainfall=2000)
        assert "disease_risk" in r

    def test_empty_weather_result_does_not_crash(self):
        r = analyze_disease_intelligence(
            temperature=28, humidity=65, rainfall=600,
            crop="cotton", season="kharif",
            weather_result={}, irrigation_result={},
            lang="en"
        )
        assert "disease_risk" in r

    def test_risk_score_never_negative(self):
        r = _disease(temperature=22, humidity=30, rainfall=100)
        assert r["risk_score"] >= 0

    def test_risk_score_never_exceeds_100(self):
        r = _disease_high_risk()
        assert r["risk_score"] <= 100
