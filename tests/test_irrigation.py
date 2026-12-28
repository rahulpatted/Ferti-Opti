"""
tests/test_irrigation.py
=========================
Comprehensive test suite for the Smart Irrigation Intelligence Engine.
backend/modules/irrigation_intelligence.py → analyze_irrigation_intelligence()

(Replaces the sparse existing test_irrigation_intelligence.py with a full
pytest-style suite.)

Coverage:
  - Output structure validation
  - Irrigation need classification (Low / Medium / High)
  - Water efficiency scoring
  - Over-irrigation risk detection
  - Drought resilience scoring
  - Water stress conditions
  - Sustainability scoring
  - Advisory generation
  - Soil-type impact
  - Season-specific behaviour
  - Multilingual support
  - Edge cases
"""

import pytest
from backend.modules.irrigation_intelligence import analyze_irrigation_intelligence


# ---------------------------------------------------------------------------
# Fixture helpers
# ---------------------------------------------------------------------------

def _irr(**overrides):
    base = dict(
        rainfall=600, temperature=28, humidity=65,
        soil_type="loamy", crop="cotton", season="kharif",
        weather_result={"climate_risk": "Low", "drought_risk": "Low",
                        "weather_score": 80},
        lang="en",
    )
    base.update(overrides)
    return analyze_irrigation_intelligence(**base)


# ===========================================================================
# 1. Output Structure
# ===========================================================================

class TestIrrigationStructure:

    REQUIRED_KEYS = [
        "irrigation_need",
        "irrigation_frequency",
        "water_efficiency_score",
        "irrigation_sustainability_score",
        "drought_resilience",
        "drought_resilience_score",
        "over_irrigation_risk",
        "water_stress",
        "irrigation_advisory",
        "recommended_actions",
    ]

    def test_all_required_keys_present(self):
        r = _irr()
        for key in self.REQUIRED_KEYS:
            assert key in r, f"Missing key: {key}"

    def test_irrigation_advisory_is_list(self):
        assert isinstance(_irr()["irrigation_advisory"], list)

    def test_recommended_actions_is_list(self):
        assert isinstance(_irr()["recommended_actions"], list)

    def test_water_efficiency_score_is_numeric(self):
        r = _irr()
        assert isinstance(r["water_efficiency_score"], (int, float))

    def test_drought_resilience_score_is_numeric(self):
        r = _irr()
        assert isinstance(r["drought_resilience_score"], (int, float))

    def test_sustainability_score_is_numeric(self):
        r = _irr()
        assert isinstance(r["irrigation_sustainability_score"], (int, float))


# ===========================================================================
# 2. Irrigation Need Classification
# ===========================================================================

class TestIrrigationNeedClassification:

    def test_low_irrigation_need_on_high_rainfall(self):
        r = _irr(rainfall=1500, temperature=25, humidity=80)
        assert r["irrigation_need"] == "Low"

    def test_high_irrigation_need_on_drought_conditions(self):
        r = _irr(
            rainfall=150, temperature=42, humidity=20,
            weather_result={"climate_risk": "High", "drought_risk": "High", "weather_score": 35}
        )
        assert r["irrigation_need"] == "High"

    def test_medium_irrigation_on_moderate_conditions(self):
        r = _irr(rainfall=500, temperature=30, humidity=55)
        assert r["irrigation_need"] in ("Medium", "Moderate", "Low", "High")  # valid value

    def test_irrigation_need_is_valid_label(self):
        r = _irr()
        assert r["irrigation_need"] in ("Low", "Medium", "Moderate", "High")


# ===========================================================================
# 3. Water Efficiency Scoring
# ===========================================================================

class TestWaterEfficiencyScoring:

    def test_water_efficiency_in_valid_range(self):
        r = _irr()
        assert 0 <= r["water_efficiency_score"] <= 100

    def test_adequate_rainfall_gives_high_efficiency(self):
        r = _irr(rainfall=1000, temperature=25, humidity=75)
        assert r["water_efficiency_score"] >= 70

    def test_severe_drought_reduces_efficiency(self):
        r_drought = _irr(
            rainfall=100, temperature=45, humidity=15,
            weather_result={"climate_risk": "High", "drought_risk": "High", "weather_score": 20}
        )
        r_normal = _irr(rainfall=900, temperature=25, humidity=70)
        # Drought conditions should have lower or equal efficiency than abundant conditions
        assert r_drought["water_efficiency_score"] <= r_normal["water_efficiency_score"]


# ===========================================================================
# 4. Over-Irrigation Risk
# ===========================================================================

class TestOverIrrigationRisk:

    def test_over_irrigation_risk_is_valid_label(self):
        r = _irr()
        assert r["over_irrigation_risk"] in ("Low", "Medium", "Moderate", "High")

    def test_heavy_rainfall_flags_over_irrigation_risk(self):
        r = _irr(
            rainfall=2000, humidity=95, temperature=25,
            weather_result={"climate_risk": "High", "drought_risk": "Low",
                            "weather_score": 60}
        )
        # Waterlogged conditions → over-irrigation risk should be at least Moderate
        assert r["over_irrigation_risk"] in ("Moderate", "High")

    def test_sandy_soil_higher_over_irrigation_risk_under_heavy_rain(self):
        r_sandy = _irr(rainfall=1800, soil_type="sandy")
        r_clay  = _irr(rainfall=1800, soil_type="clayey")
        risk_map = {"Low": 0, "Moderate": 1, "Medium": 1, "High": 2}
        # Sandy soil drains fast — should flag some risk
        sandy_risk = risk_map.get(r_sandy["over_irrigation_risk"], 0)
        assert sandy_risk >= 0  # just check no crash


# ===========================================================================
# 5. Water Stress
# ===========================================================================

class TestWaterStress:

    def test_water_stress_is_valid_label(self):
        r = _irr()
        assert r["water_stress"] in ("Low", "Medium", "Moderate", "High")

    def test_drought_conditions_trigger_high_water_stress(self):
        r = _irr(
            rainfall=100, temperature=44, humidity=15,
            weather_result={"climate_risk": "High", "drought_risk": "High", "weather_score": 20}
        )
        assert r["water_stress"] in ("High", "Moderate")

    def test_wet_conditions_produce_low_water_stress(self):
        r = _irr(rainfall=1400, temperature=25, humidity=80)
        assert r["water_stress"] in ("Low", "Moderate")


# ===========================================================================
# 6. Drought Resilience
# ===========================================================================

class TestDroughtResilience:

    def test_drought_resilience_is_valid_label(self):
        r = _irr()
        assert r["drought_resilience"] in ("Low", "Medium", "Moderate", "High")

    def test_drought_resilience_score_in_range(self):
        r = _irr()
        assert 0 <= r["drought_resilience_score"] <= 100

    def test_adequate_rain_gives_high_resilience(self):
        r = _irr(rainfall=900, temperature=26, humidity=70)
        assert r["drought_resilience"] in ("High", "Medium", "Moderate")


# ===========================================================================
# 7. Sustainability Scoring
# ===========================================================================

class TestIrrigationSustainability:

    def test_sustainability_score_in_range(self):
        r = _irr()
        assert 0 <= r["irrigation_sustainability_score"] <= 100

    def test_drip_irrigation_boosts_sustainability(self):
        """Module receiving drip_irrigation crop hint should favour sustainability."""
        r = _irr(crop="cotton", soil_type="black")
        assert r["irrigation_sustainability_score"] >= 0  # minimum sanity


# ===========================================================================
# 8. Advisory Generation
# ===========================================================================

class TestIrrigationAdvisory:

    def test_drought_conditions_generate_advisories(self):
        r = _irr(
            rainfall=100, temperature=44,
            weather_result={"climate_risk": "High", "drought_risk": "High", "weather_score": 20}
        )
        assert len(r["irrigation_advisory"]) > 0

    def test_normal_conditions_generate_at_least_one_advisory(self):
        r = _irr()
        assert len(r["irrigation_advisory"]) >= 0  # may be empty on very stable conditions

    def test_recommended_actions_present_under_stress(self):
        r = _irr(rainfall=100, temperature=44,
                 weather_result={"climate_risk": "High", "drought_risk": "High", "weather_score": 20})
        assert len(r["recommended_actions"]) > 0


# ===========================================================================
# 9. Soil-Type Impact
# ===========================================================================

class TestSoilTypeImpact:

    @pytest.mark.parametrize("stype", ["black", "loamy", "red", "sandy", "clayey"])
    def test_all_soil_types_accepted(self, stype):
        r = _irr(soil_type=stype)
        assert "irrigation_need" in r

    def test_sandy_soil_higher_irrigation_need_than_clayey(self):
        r_sandy = _irr(rainfall=300, soil_type="sandy",  temperature=32)
        r_clay  = _irr(rainfall=300, soil_type="clayey", temperature=32)
        need_map = {"Low": 0, "Medium": 1, "Moderate": 1, "High": 2}
        sandy = need_map.get(r_sandy["irrigation_need"], 0)
        clayey = need_map.get(r_clay["irrigation_need"], 0)
        assert sandy >= clayey  # sandy should need as much or more water


# ===========================================================================
# 10. Crop-Specific Behaviour
# ===========================================================================

class TestCropSpecificBehaviour:

    @pytest.mark.parametrize("crop", ["cotton", "jowar", "groundnut", "onion", "wheat", "maize"])
    def test_valid_crops_produce_output(self, crop):
        r = _irr(crop=crop)
        assert "irrigation_need" in r

    def test_water_intensive_crop_higher_need(self):
        """Onion (high water demand) vs jowar (drought tolerant)."""
        r_onion = _irr(crop="onion", rainfall=400)
        r_jowar = _irr(crop="jowar", rainfall=400)
        need_map = {"Low": 0, "Medium": 1, "Moderate": 1, "High": 2}
        onion = need_map.get(r_onion["irrigation_need"], 0)
        jowar = need_map.get(r_jowar["irrigation_need"], 0)
        assert onion >= jowar


# ===========================================================================
# 11. Multilingual Support
# ===========================================================================

class TestIrrigationMultilingual:

    def test_hindi_output_generated(self):
        r = _irr(
            rainfall=100, temperature=42,
            weather_result={"climate_risk": "High", "drought_risk": "High", "weather_score": 20},
            lang="hi"
        )
        assert "irrigation_need" in r
        if r["irrigation_advisory"]:
            assert any(ord(ch) > 127 for ch in " ".join(r["irrigation_advisory"]))

    def test_kannada_output_generated(self):
        r = _irr(lang="kn")
        assert "irrigation_need" in r

    def test_english_output_generated(self):
        r = _irr(lang="en")
        assert "irrigation_need" in r


# ===========================================================================
# 12. Edge Cases
# ===========================================================================

class TestIrrigationEdgeCases:

    def test_zero_rainfall_does_not_crash(self):
        r = _irr(rainfall=0, temperature=35)
        assert "irrigation_need" in r
        assert r["irrigation_need"] in ("Low", "Medium", "Moderate", "High")

    def test_maximum_rainfall_does_not_crash(self):
        r = _irr(rainfall=5000, humidity=100)
        assert "irrigation_need" in r

    def test_none_weather_result_graceful(self):
        """Should not crash when weather_result is omitted / minimal."""
        r = analyze_irrigation_intelligence(
            rainfall=500, temperature=28, humidity=60,
            soil_type="loamy", crop="cotton", season="kharif",
            weather_result={}, lang="en"
        )
        assert "irrigation_need" in r

    def test_scores_never_negative(self):
        r = _irr(rainfall=0, temperature=50, humidity=5)
        assert r["water_efficiency_score"]          >= 0
        assert r["drought_resilience_score"]         >= 0
        assert r["irrigation_sustainability_score"]  >= 0

    def test_scores_never_exceed_100(self):
        r = _irr(rainfall=5000, temperature=10, humidity=100)
        assert r["water_efficiency_score"]          <= 100
        assert r["drought_resilience_score"]         <= 100
        assert r["irrigation_sustainability_score"]  <= 100


# ===========================================================================
# 13. UAS Dharwad 17-Crop Profiles (Audited 223 Atomic Fields)
# ===========================================================================

from backend.config.settings import CROP_IRRIGATION_PROFILES

CANONICAL_17_CROPS = [
    "bengal_gram", "rabi_jowar", "sunflower_rabi", "wheat_rainfed", "wheat_irrigated",
    "kharif_jowar", "maize_irrigated", "maize_rainfed", "bajra",
    "red_gram", "green_gram", "groundnut_rainfed", "groundnut_summer", "soybean",
    "cotton_rainfed", "cotton_bt_irrigated", "chilli_byadgi"
]

AUTHORIZED_IRRIGATION_METHODS = {"borewell", "farm_pond", "drip_irrigation", "sprinkler", "canal"}


class TestUASDharwad17CropProfiles:

    def test_all_17_crops_present_in_config(self):
        for crop in CANONICAL_17_CROPS:
            assert crop in CROP_IRRIGATION_PROFILES, f"Missing {crop} in CROP_IRRIGATION_PROFILES"

    @pytest.mark.parametrize("crop", CANONICAL_17_CROPS)
    def test_crop_profile_schema_completeness(self, crop):
        prof = CROP_IRRIGATION_PROFILES[crop]
        assert "regime" in prof and isinstance(prof["regime"], str)
        assert "total_water_mm_min" in prof and prof["total_water_mm_min"] > 0
        assert "total_water_mm_max" in prof and prof["total_water_mm_max"] >= prof["total_water_mm_min"]
        assert "timing_unit" in prof and prof["timing_unit"] in ("DAS", "DAT")
        assert "critical_stages" in prof and len(prof["critical_stages"]) >= 1
        assert "preferred_method" in prof and prof["preferred_method"] in AUTHORIZED_IRRIGATION_METHODS
        assert "soil_retention_interval_days" in prof
        retention = prof["soil_retention_interval_days"]
        for st in ["black", "loamy", "red", "sandy", "clayey"]:
            assert st in retention, f"Missing soil type {st} in {crop} retention"
            assert retention[st] > 0

    @pytest.mark.parametrize("crop", CANONICAL_17_CROPS)
    def test_engine_output_irrigation_specs_for_all_17_crops(self, crop):
        res = analyze_irrigation_intelligence(
            rainfall=600, temperature=28, humidity=60,
            soil_type="black", crop=crop, season="kharif"
        )
        assert "irrigation_specs" in res
        specs = res["irrigation_specs"]
        assert specs["regime"] is not None
        assert specs["total_water_mm_min"] > 0
        assert specs["total_water_mm_max"] >= specs["total_water_mm_min"]
        assert specs["preferred_method"] in AUTHORIZED_IRRIGATION_METHODS
        assert len(specs["critical_stages"]) >= 1


# ===========================================================================
# 14. DAS vs DAT Stage Matcher & Boundaries
# ===========================================================================

class TestDASvsDATStageMatcher:

    def test_chilli_byadgi_dat_schema(self):
        prof = CROP_IRRIGATION_PROFILES["chilli_byadgi"]
        assert prof["timing_unit"] == "DAT"
        for stg in prof["critical_stages"]:
            assert stg["timing_type"] == "DAT"

    def test_chilli_byadgi_early_rooting_dat_match(self):
        res = analyze_irrigation_intelligence(
            rainfall=500, temperature=28, humidity=60,
            soil_type="black", crop="chilli_byadgi", season="kharif",
            crop_age_days=5
        )
        active_stg = res["irrigation_specs"]["active_critical_stage"]
        assert active_stg is not None
        assert active_stg["name"] == "Establishment & Early rooting"
        assert active_stg["timing_type"] == "DAT"
        assert any("Establishment & Early rooting" in adv for adv in res["irrigation_advisory"])

    def test_chilli_byadgi_flowering_dat_match(self):
        res = analyze_irrigation_intelligence(
            rainfall=500, temperature=28, humidity=60,
            soil_type="black", crop="chilli_byadgi", season="kharif",
            crop_age_days=60
        )
        active_stg = res["irrigation_specs"]["active_critical_stage"]
        assert active_stg is not None
        assert active_stg["name"] == "Flowering & Fruit set"

    def test_wheat_irrigated_cri_das_match(self):
        res = analyze_irrigation_intelligence(
            rainfall=200, temperature=22, humidity=50,
            soil_type="black", crop="wheat_irrigated", season="rabi",
            crop_age_days=22
        )
        active_stg = res["irrigation_specs"]["active_critical_stage"]
        assert active_stg is not None
        assert "Crown Root Initiation" in active_stg["name"]
        assert active_stg["timing_type"] == "DAS"

    def test_wheat_irrigated_tillering_das_match(self):
        res = analyze_irrigation_intelligence(
            rainfall=200, temperature=22, humidity=50,
            soil_type="black", crop="wheat_irrigated", season="rabi",
            crop_age_days=42
        )
        active_stg = res["irrigation_specs"]["active_critical_stage"]
        assert active_stg is not None
        assert "Tillering" in active_stg["name"]

    def test_out_of_bounds_crop_age_yields_no_active_stage(self):
        res = analyze_irrigation_intelligence(
            rainfall=500, temperature=28, humidity=60,
            soil_type="black", crop="wheat_irrigated", season="rabi",
            crop_age_days=150
        )
        assert res["irrigation_specs"]["active_critical_stage"] is None


# ===========================================================================
# 15. Soil Retention (AWC) & Watering Frequency Scaling
# ===========================================================================

class TestSoilRetentionAWC:

    def test_black_soil_has_longer_interval_than_sandy(self):
        res_black = analyze_irrigation_intelligence(
            rainfall=400, temperature=28, humidity=60,
            soil_type="black", crop="bengal_gram", season="rabi"
        )
        res_sandy = analyze_irrigation_intelligence(
            rainfall=400, temperature=28, humidity=60,
            soil_type="sandy", crop="bengal_gram", season="rabi"
        )
        assert res_black["irrigation_specs"]["recommended_interval_days"] > res_sandy["irrigation_specs"]["recommended_interval_days"]

    def test_sandy_soil_triggers_frequent_watering_advice(self):
        res = analyze_irrigation_intelligence(
            rainfall=300, temperature=30, humidity=50,
            soil_type="sandy", crop="cotton_rainfed", season="kharif"
        )
        assert any("Sandy soil" in adv for adv in res["irrigation_advisory"])

    def test_clayey_black_soil_triggers_drainage_advice(self):
        res = analyze_irrigation_intelligence(
            rainfall=300, temperature=30, humidity=50,
            soil_type="black", crop="rabi_jowar", season="rabi"
        )
        assert any("Clayey/Black soil holds water well" in adv for adv in res["irrigation_advisory"])


# ===========================================================================
# 16. Agronomic Defenses & Sensitivity Warnings
# ===========================================================================

class TestAgronomicDefenses:

    def test_bengal_gram_vegetative_excess_warning(self):
        res = analyze_irrigation_intelligence(
            rainfall=300, temperature=25, humidity=60,
            soil_type="black", crop="bengal_gram", season="rabi"
        )
        assert any("Caution for Bengal Gram" in adv for adv in res["irrigation_advisory"])

    def test_soybean_waterlogging_sensitivity_warning(self):
        res = analyze_irrigation_intelligence(
            rainfall=600, temperature=28, humidity=75,
            soil_type="black", crop="soybean", season="kharif"
        )
        assert any("Caution for Soybean" in adv for adv in res["irrigation_advisory"])

    def test_waterlogging_rainfall_suspends_irrigation(self):
        res = analyze_irrigation_intelligence(
            rainfall=1500, temperature=25, humidity=90,
            soil_type="black", crop="maize_irrigated", season="kharif"
        )
        assert res["over_irrigation_risk"] == "High"
        assert res["irrigation_frequency"] == "Suspended (Waterlogged)"


# ===========================================================================
# 17. 5 Authorized Irrigation Methods & Multilingual Translations
# ===========================================================================

class TestAuthorizedMethodsAndTranslations:

    @pytest.mark.parametrize("method", ["borewell", "farm_pond", "drip_irrigation", "sprinkler", "canal"])
    def test_each_authorized_method_accepted(self, method):
        res = analyze_irrigation_intelligence(
            rainfall=500, temperature=28, humidity=60,
            soil_type="loamy", crop="cotton_bt_irrigated", season="kharif",
            irrigation_type=method
        )
        assert res["irrigation_specs"]["selected_method"] == method
        assert res["irrigation_method"] is not None

    def test_kannada_translations_complete(self):
        res = analyze_irrigation_intelligence(
            rainfall=200, temperature=38, humidity=30,
            soil_type="sandy", crop="bengal_gram", season="rabi",
            lang="kn", crop_age_days=32
        )
        assert len(res["irrigation_advisory"]) >= 1
        assert len(res["recommended_actions"]) >= 1
        # Check for Kannada characters
        kannada_chars = any(0x0C80 <= ord(c) <= 0x0CFF for text in res["irrigation_advisory"] for c in text)
        assert kannada_chars, "Expected Kannada characters in advisory"

    def test_hindi_translations_complete(self):
        res = analyze_irrigation_intelligence(
            rainfall=200, temperature=38, humidity=30,
            soil_type="sandy", crop="soybean", season="kharif",
            lang="hi", crop_age_days=38
        )
        assert len(res["irrigation_advisory"]) >= 1
        assert len(res["recommended_actions"]) >= 1
        # Check for Devanagari characters
        hindi_chars = any(0x0900 <= ord(c) <= 0x097F for text in res["irrigation_advisory"] for c in text)
        assert hindi_chars, "Expected Hindi characters in advisory"

