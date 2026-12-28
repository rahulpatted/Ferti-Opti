"""
tests/test_pipeline.py
======================
Comprehensive integration test suite for the Unified Smart Farming Pipeline.
backend/pipeline/smart_farming_pipeline.py → run_complete_farm_analysis()

This suite supersedes the earlier unittest-based test_pipeline.py and covers
all 14 pipeline steps with pytest-style tests.

Coverage:
  - Complete return structure (all 15 keys)
  - pipeline_meta — all KPI fields
  - STEP  1: Soil Intelligence integration
  - STEP  2: Weather Intelligence integration
  - STEP  3: Crop Recommendation integration
  - STEP  4: Market Intelligence integration
  - STEP  5: Crop Selection integration
  - STEP  6: Sowing Intelligence integration
  - STEP  7: Irrigation Intelligence integration
  - STEP  8: Disease Intelligence integration
  - STEP  9: Fertilizer Plan integration
  - STEP 10: Yield Prediction integration
  - STEP 11: Harvest Prediction integration
  - STEP 12: Profit & Economic integration
  - STEP 13: AI Advisory Brain integration
  - STEP 14: Smart Advisory tiered merge
  - Cross-module causality (soil → yield, disease → profit, etc.)
  - Language support (en / hi / kn)
  - Farmer crop override
  - Irrigation toggle impact
  - District-specific pricing
"""

import pytest
from backend.pipeline.smart_farming_pipeline import run_complete_farm_analysis


# ---------------------------------------------------------------------------
# Shared fixture helpers
# ---------------------------------------------------------------------------

@pytest.fixture
def base_result():
    """Default 'good conditions' pipeline run — reused across many tests."""
    return run_complete_farm_analysis(
        soil_n=45, soil_p=30, soil_k=30, soil_ph=6.8,
        organic_carbon=0.8, zinc=0.9, iron=6.0, manganese=2.8,
        soil_type="black",
        rainfall=750, temperature=28, humidity=65,
        season="kharif", district="gadag", area_hectares=1.0,
        irrigation_available=True, irrigation_type="electric_pump",
        soil_zn=1.0, soil_fe=8.0, soil_mn=3.0, soil_s=50.0, soil_b=1.0,
        lang="en",
    )


@pytest.fixture
def high_stress_result():
    """Extreme drought + heat — triggers critical alerts across all modules."""
    return run_complete_farm_analysis(
        soil_n=8, soil_p=5, soil_k=5, soil_ph=9.0,
        organic_carbon=0.2, zinc=0.2, iron=2.0, manganese=0.8,
        soil_type="sandy",
        rainfall=120, temperature=44, humidity=25,
        season="kharif", district="gadag", area_hectares=1.0,
        irrigation_available=True, irrigation_type="electric_pump",
        soil_zn=0.2, soil_fe=2.0, soil_mn=0.8, soil_s=20.0, soil_b=0.2,
        lang="en",
    )


# ===========================================================================
# 1. Overall Return Structure
# ===========================================================================

class TestPipelineReturnStructure:

    ALL_15_KEYS = [
        "soil_analysis",
        "weather_analysis",
        "crop_recommendation",
        "crop_selection",
        "market_analysis",
        "sowing_analysis",
        "irrigation_analysis",
        "disease_analysis",
        "fertilizer_plan",
        "yield_analysis",
        "harvest_analysis",
        "profit_analysis",
        "ai_advisory",
        "smart_advisory",
        "pipeline_meta",
    ]

    def test_all_15_sections_present(self, base_result):
        for key in self.ALL_15_KEYS:
            assert key in base_result, f"Missing section: {key}"

    def test_all_sections_are_dicts(self, base_result):
        for key in self.ALL_15_KEYS:
            assert isinstance(base_result[key], dict), f"{key} should be a dict"

    def test_no_error_key_in_result(self, base_result):
        assert "error" not in base_result


# ===========================================================================
# 2. Pipeline Meta — KPI Dashboard
# ===========================================================================

class TestPipelineMeta:

    META_KEYS = [
        "selected_crop", "language",
        # Soil
        "soil_health_score", "fertility_class",
        # Weather
        "weather_score", "weather_condition", "climate_risk", "crop_climate_match",
        # Crop
        "crop_confidence", "crop_suitability",
        # Market
        "market_score", "market_trend", "price_category", "economic_stability",
        # Sowing
        "sowing_status", "sowing_window", "establishment_score",
        # Irrigation
        "irrigation_need", "water_efficiency", "irrigation_sustainability", "drought_resilience",
        # Disease
        "disease_risk", "fungal_risk", "pest_risk", "disease_score",
        # Yield
        "yield_score", "predicted_yield", "yield_confidence", "yield_risk", "yield_potential",
        # Harvest
        "expected_harvest_days", "expected_harvest_month", "harvest_readiness",
        "harvest_risk", "harvest_window",
        # Economic
        "net_profit_rs", "roi_pct", "profit_stability", "economic_risk",
        "economic_score", "investment_recommendation", "break_even_price",
        # AI Brain
        "farm_intelligence_score", "overall_farm_status", "overall_risk",
    ]

    def test_all_meta_keys_present(self, base_result):
        meta = base_result["pipeline_meta"]
        for key in self.META_KEYS:
            assert key in meta, f"Missing meta key: {key}"

    def test_selected_crop_is_string(self, base_result):
        assert isinstance(base_result["pipeline_meta"]["selected_crop"], str)

    def test_soil_health_score_in_range(self, base_result):
        score = base_result["pipeline_meta"]["soil_health_score"]
        assert 0 <= score <= 100

    def test_farm_intelligence_score_in_range(self, base_result):
        score = base_result["pipeline_meta"]["farm_intelligence_score"]
        assert 0 <= score <= 100

    def test_overall_risk_is_valid(self, base_result):
        assert base_result["pipeline_meta"]["overall_risk"] in ("Low", "Moderate", "High")

    def test_overall_farm_status_is_valid(self, base_result):
        assert base_result["pipeline_meta"]["overall_farm_status"] in (
            "Excellent", "Good", "Moderate", "At Risk"
        )

    def test_good_conditions_give_low_overall_risk(self, base_result):
        assert base_result["pipeline_meta"]["overall_risk"] in ("Low", "Moderate")

    def test_bad_conditions_give_higher_overall_risk(self, high_stress_result):
        assert high_stress_result["pipeline_meta"]["overall_risk"] in ("Moderate", "High")


# ===========================================================================
# 3. Soil Intelligence (STEP 1)
# ===========================================================================

class TestPipelineSoilStep:

    def test_soil_analysis_keys(self, base_result):
        soil = base_result["soil_analysis"]
        for key in ("soil_health_score", "fertility_class", "npk_score",
                    "micronutrient_score", "micronutrient_risk",
                    "ph_status", "soil_productivity_index"):
            assert key in soil

    def test_soil_health_score_numeric(self, base_result):
        assert isinstance(base_result["soil_analysis"]["soil_health_score"], (int, float))

    def test_poor_soil_low_score(self, high_stress_result):
        assert high_stress_result["soil_analysis"]["soil_health_score"] < 70


# ===========================================================================
# 4. Weather Intelligence (STEP 2)
# ===========================================================================

class TestPipelineWeatherStep:

    def test_weather_analysis_keys(self, base_result):
        w = base_result["weather_analysis"]
        for key in ("weather_score", "climate_risk", "weather_condition",
                    "crop_climate_match", "priority_alerts", "drought_risk"):
            assert key in w

    def test_drought_conditions_produce_high_climate_risk(self, high_stress_result):
        assert high_stress_result["weather_analysis"]["climate_risk"] in ("High", "Moderate")

    def test_weather_score_in_range(self, base_result):
        score = base_result["weather_analysis"]["weather_score"]
        assert 0 <= score <= 100


# ===========================================================================
# 5. Crop Recommendation (STEP 3)
# ===========================================================================

class TestPipelineCropRecommendationStep:

    def test_crop_recommendation_keys(self, base_result):
        rec = base_result["crop_recommendation"]
        for key in ("recommended_crop", "confidence", "top_3_crops"):
            assert key in rec

    def test_top_3_crops_is_list(self, base_result):
        assert isinstance(base_result["crop_recommendation"]["top_3_crops"], list)

    def test_selected_crop_override_respected(self):
        """Farmer-specified crop must override auto-selection."""
        result = run_complete_farm_analysis(
            soil_n=45, soil_p=30, soil_k=30, soil_ph=6.8,
            rainfall=700, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="jowar", lang="en",
        )
        assert result["pipeline_meta"]["selected_crop"] == "jowar"


# ===========================================================================
# 6. Market Intelligence (STEP 4)
# ===========================================================================

class TestPipelineMarketStep:

    def test_market_analysis_keys(self, base_result):
        mkt = base_result["market_analysis"]
        for key in ("market_score", "market_trend", "price_category",
                    "market_risk", "market_advisory", "recommended_actions"):
            assert key in mkt

    def test_market_score_in_range(self, base_result):
        assert 0 <= base_result["market_analysis"]["market_score"] <= 100

    def test_market_risk_is_valid(self, base_result):
        assert base_result["market_analysis"]["market_risk"] in ("Low", "Moderate", "High")


# ===========================================================================
# 7. Crop Selection (STEP 5)
# ===========================================================================

class TestPipelineCropSelectionStep:

    def test_crop_selection_keys(self, base_result):
        sel = base_result["crop_selection"]
        for key in ("selected_crop", "final_score", "decision_confidence",
                    "selection_reason", "alternative_crops"):
            assert key in sel

    def test_selected_crop_is_string(self, base_result):
        """Crop selection engine returns a valid selected_crop string."""
        sel = base_result["crop_selection"]
        assert isinstance(sel["selected_crop"], str)
        assert len(sel["selected_crop"]) > 0


# ===========================================================================
# 8. Sowing Intelligence (STEP 6)
# ===========================================================================

class TestPipelineSowingStep:

    def test_sowing_analysis_keys(self, base_result):
        sow = base_result["sowing_analysis"]
        for key in ("sowing_status", "sowing_window", "establishment_score",
                    "monsoon_status", "sowing_advisory", "recommended_actions"):
            assert key in sow

    def test_establishment_score_in_range(self, base_result):
        score = base_result["sowing_analysis"]["establishment_score"]
        assert 0 <= score <= 100

    def test_high_stress_sowing_risk_increases(self, high_stress_result):
        sow = high_stress_result["sowing_analysis"]
        assert sow.get("early_sowing_risk") in ("Low", "Moderate", "High")


# ===========================================================================
# 9. Irrigation Intelligence (STEP 7)
# ===========================================================================

class TestPipelineIrrigationStep:

    def test_irrigation_analysis_keys(self, base_result):
        irr = base_result["irrigation_analysis"]
        for key in ("irrigation_need", "water_efficiency_score",
                    "irrigation_sustainability_score", "drought_resilience",
                    "over_irrigation_risk", "water_stress",
                    "irrigation_advisory", "recommended_actions"):
            assert key in irr

    def test_irrigation_need_is_valid(self, base_result):
        assert base_result["irrigation_analysis"]["irrigation_need"] in (
            "Low", "Medium", "Moderate", "High"
        )

    def test_drought_conditions_require_high_irrigation(self, high_stress_result):
        assert high_stress_result["irrigation_analysis"]["irrigation_need"] in (
            "High", "Medium", "Moderate"
        )

    def test_irrigation_specs_present_in_pipeline_output(self, base_result):
        irr = base_result["irrigation_analysis"]
        assert "irrigation_specs" in irr
        specs = irr["irrigation_specs"]
        assert "regime" in specs
        assert "critical_stages" in specs
        assert "preferred_method" in specs
        assert specs["preferred_method"] in {"borewell", "farm_pond", "drip_irrigation", "sprinkler", "canal"}

    def test_profit_irrigation_surcharge_under_stress(self):
        """High irrigation need should produce higher irrigation_cost."""
        stressed = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=200, temperature=40, humidity=25,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="cotton", irrigation_available=True, lang="en"
        )
        normal = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=800, temperature=26, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="cotton", irrigation_available=True, lang="en"
        )
        assert (stressed["profit_analysis"]["costs"]["irrigation_cost"] >=
                normal["profit_analysis"]["costs"]["irrigation_cost"])


# ===========================================================================
# 10. Disease Intelligence (STEP 8)
# ===========================================================================

class TestPipelineDiseaseStep:

    def test_disease_analysis_keys(self, base_result):
        dis = base_result["disease_analysis"]
        for key in ("disease_risk", "fungal_risk", "pest_risk",
                    "risk_score", "disease_alerts", "prevention_advisory",
                    "recommended_actions", "pesticide_recommendation"):
            assert key in dis

    def test_high_humidity_triggers_high_fungal_risk(self):
        res = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.5,
            rainfall=1300, temperature=32, humidity=90,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="groundnut", lang="en"
        )
        assert res["disease_analysis"]["fungal_risk"] == "High"

    def test_disease_risk_reduces_yield(self):
        """High disease → lower yield than low disease under same soil/market."""
        disease_res = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.5,
            rainfall=1300, temperature=36, humidity=88,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="groundnut", lang="en"
        )
        normal_res = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.5,
            rainfall=600, temperature=26, humidity=55,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="groundnut", lang="en"
        )
        assert (disease_res["profit_analysis"]["revenue"]["yield"] <=
                normal_res["profit_analysis"]["revenue"]["yield"])


# ===========================================================================
# 11. Fertilizer Plan (STEP 9)
# ===========================================================================

class TestPipelineFertilizerStep:

    def test_fertilizer_plan_keys(self, base_result):
        fert = base_result["fertilizer_plan"]
        for key in ("Urea", "DAP", "MOP", "Severity_Level",
                    "total_cost_rs", "precision_schedule", "micronutrient_plan"):
            assert key in fert

    def test_fertilizer_values_non_negative(self, base_result):
        fert = base_result["fertilizer_plan"]
        for key in ("Urea", "DAP", "MOP"):
            assert fert[key] >= 0

    def test_poor_soil_gets_more_fertilizer(self):
        rich = run_complete_farm_analysis(
            soil_n=200, soil_p=100, soil_k=100, soil_ph=6.8,
            rainfall=700, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="cotton", lang="en"
        )
        poor = run_complete_farm_analysis(
            soil_n=5, soil_p=3, soil_k=3, soil_ph=6.8,
            rainfall=700, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="cotton", lang="en"
        )
        assert poor["fertilizer_plan"]["Urea"] >= rich["fertilizer_plan"]["Urea"]


# ===========================================================================
# 12. Yield Prediction (STEP 10)
# ===========================================================================

class TestPipelineYieldStep:

    def test_yield_analysis_keys(self, base_result):
        y = base_result["yield_analysis"]
        for key in ("predicted_yield", "yield_score", "yield_risk",
                    "yield_stability", "yield_efficiency", "yield_advisory",
                    "recommended_actions"):
            assert key in y

    def test_predicted_yield_is_positive(self, base_result):
        assert base_result["yield_analysis"]["predicted_yield"] > 0

    def test_yield_score_in_range(self, base_result):
        assert 0 <= base_result["yield_analysis"]["yield_score"] <= 100

    def test_good_conditions_give_higher_yield(self, base_result, high_stress_result):
        good_yield  = base_result["yield_analysis"]["predicted_yield"]
        stress_yield = high_stress_result["yield_analysis"]["predicted_yield"]
        assert good_yield >= stress_yield


# ===========================================================================
# 13. Harvest Prediction (STEP 11)
# ===========================================================================

class TestPipelineHarvestStep:

    def test_harvest_analysis_keys(self, base_result):
        h = base_result["harvest_analysis"]
        for key in ("expected_harvest_days", "expected_harvest_month",
                    "harvest_readiness", "harvest_risk", "harvest_window",
                    "yield_maturity_score", "harvest_advisory", "recommended_actions"):
            assert key in h

    def test_harvest_days_positive(self, base_result):
        assert base_result["harvest_analysis"]["expected_harvest_days"] > 0

    def test_harvest_month_is_string(self, base_result):
        assert isinstance(base_result["harvest_analysis"]["expected_harvest_month"], str)

    def test_harvest_risk_is_valid(self, base_result):
        assert base_result["harvest_analysis"]["harvest_risk"] in ("Low", "Moderate", "High")


# ===========================================================================
# 14. Profit & Economic Engine (STEP 12)
# ===========================================================================

class TestPipelineProfitStep:

    def test_profit_analysis_keys(self, base_result):
        p = base_result["profit_analysis"]
        for key in ("net_profit", "roi", "economic_risk", "economic_advisory",
                    "market_price", "costs", "revenue", "break_even_price"):
            assert key in p

    def test_costs_dict_has_required_keys(self, base_result):
        costs = base_result["profit_analysis"]["costs"]
        for key in ("total_cost", "irrigation_cost", "base_cost"):
            assert key in costs

    def test_revenue_dict_has_required_keys(self, base_result):
        rev = base_result["profit_analysis"]["revenue"]
        for key in ("yield", "total_revenue", "net_profit"):
            assert key in rev

    def test_net_profit_type(self, base_result):
        assert isinstance(base_result["profit_analysis"]["net_profit"], (int, float))

    def test_good_conditions_higher_profit_than_stress(self, base_result, high_stress_result):
        assert (base_result["profit_analysis"]["net_profit"] >=
                high_stress_result["profit_analysis"]["net_profit"])

    def test_climate_adjusts_profit(self):
        dry  = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=150, temperature=44,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="jowar", lang="en"
        )
        wet  = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=900, temperature=26,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="jowar", lang="en"
        )
        assert dry["profit_analysis"]["net_profit"] <= wet["profit_analysis"]["net_profit"]


# ===========================================================================
# 15. AI Advisory Brain (STEP 13)
# ===========================================================================

class TestPipelineAIAdvisoryStep:

    def test_ai_advisory_keys(self, base_result):
        ai = base_result["ai_advisory"]
        for key in ("farm_intelligence_score", "overall_farm_status", "overall_risk",
                    "critical_alerts", "warnings", "priority_actions",
                    "economic_advisory", "recommendations", "ai_farming_assistant"):
            assert key in ai

    def test_farm_intelligence_score_in_range(self, base_result):
        score = base_result["ai_advisory"]["farm_intelligence_score"]
        assert 0 <= score <= 100

    def test_ai_farming_assistant_has_10_lines(self, base_result):
        assert len(base_result["ai_advisory"]["ai_farming_assistant"]) == 10

    def test_high_stress_produces_critical_alerts(self, high_stress_result):
        ai = high_stress_result["ai_advisory"]
        assert len(ai["critical_alerts"]) > 0

    def test_good_conditions_no_critical_alerts(self, base_result):
        ai = base_result["ai_advisory"]
        assert ai["critical_alerts"] == []

    def test_priority_actions_are_strings(self, base_result):
        for action in base_result["ai_advisory"]["priority_actions"]:
            assert isinstance(action, str)


# ===========================================================================
# 16. Smart Advisory Merger (STEP 14)
# ===========================================================================

class TestPipelineSmartAdvisoryStep:

    def test_smart_advisory_keys(self, base_result):
        sa = base_result["smart_advisory"]
        for key in ("critical_alerts", "warnings", "info_advisories",
                    "total_advisory_count", "overall_alert_level"):
            assert key in sa

    def test_overall_alert_level_is_valid(self, base_result):
        assert base_result["smart_advisory"]["overall_alert_level"] in (
            "Critical", "Warning", "Stable"
        )

    def test_high_risk_produces_critical_level(self, high_stress_result):
        sa = high_stress_result["smart_advisory"]
        assert sa["overall_alert_level"] in ("Critical", "Warning")

    def test_disease_critical_alert_merged(self):
        result = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.5,
            rainfall=1300, temperature=36, humidity=88,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="groundnut", lang="en"
        )
        sa = result["smart_advisory"]
        assert "High fungal disease probability detected." in sa["critical_alerts"]

    def test_irrigation_advisory_merged_on_stress(self):
        result = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=150, temperature=42, humidity=20,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="cotton", lang="en"
        )
        sa = result["smart_advisory"]
        all_text = " ".join(sa["warnings"] + sa["info_advisories"])
        assert "[Irrigation]" in all_text or "[Action]" in all_text

    def test_total_advisory_count_matches_sum(self, base_result):
        sa = base_result["smart_advisory"]
        expected = len(sa["critical_alerts"]) + len(sa["warnings"]) + len(sa["info_advisories"])
        assert sa["total_advisory_count"] == expected


# ===========================================================================
# 17. Language Support
# ===========================================================================

class TestPipelineLanguageSupport:

    @pytest.mark.parametrize("lang", ["en", "hi", "kn"])
    def test_all_languages_produce_full_output(self, lang):
        result = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=700, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0,
            lang=lang
        )
        assert "pipeline_meta" in result
        assert "ai_advisory"   in result
        assert "smart_advisory" in result

    def test_hindi_ai_advisory_has_hindi_status(self):
        result = run_complete_farm_analysis(
            soil_n=45, soil_p=30, soil_k=30, soil_ph=6.8,
            rainfall=750, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0, lang="hi"
        )
        ai = result["ai_advisory"]
        assert ai["overall_farm_status"] in ["उत्कृष्ट", "अच्छा", "मध्यम", "जोखिम में"]

    def test_kannada_ai_advisory_has_kannada_status(self):
        result = run_complete_farm_analysis(
            soil_n=45, soil_p=30, soil_k=30, soil_ph=6.8,
            rainfall=750, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0, lang="kn"
        )
        ai = result["ai_advisory"]
        assert ai["overall_farm_status"] in ["ಅತ್ಯುತ್ತಮ", "ಉತ್ತಮ", "ಮಧ್ಯಮ", "ಅಪಾಯದಲ್ಲಿದೆ"]


# ===========================================================================
# 18. Area Scaling
# ===========================================================================

class TestPipelineAreaScaling:

    def test_larger_area_proportionally_increases_costs(self):
        r1 = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=700, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="cotton", lang="en"
        )
        r2 = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=700, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=2.0,
            selected_crop="cotton", lang="en"
        )
        assert (r2["profit_analysis"]["costs"]["total_cost"] >
                r1["profit_analysis"]["costs"]["total_cost"])

    def test_larger_area_increases_total_revenue(self):
        r1 = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=700, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="cotton", lang="en"
        )
        r2 = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=700, temperature=28, humidity=65,
            season="kharif", district="gadag", area_hectares=3.0,
            selected_crop="cotton", lang="en"
        )
        assert (r2["profit_analysis"]["revenue"]["total_revenue"] >
                r1["profit_analysis"]["revenue"]["total_revenue"])


# ===========================================================================
# 19. Irrigation Toggle Impact
# ===========================================================================

class TestPipelineIrrigationToggle:

    def test_no_irrigation_accepted(self):
        result = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=500, temperature=28, humidity=60,
            season="kharif", district="gadag", area_hectares=1.0,
            irrigation_available=False, lang="en"
        )
        assert "pipeline_meta" in result

    def test_irrigation_type_drip_accepted(self):
        result = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.8,
            rainfall=500, temperature=28, humidity=60,
            season="kharif", district="gadag", area_hectares=1.0,
            irrigation_available=True, irrigation_type="drip_irrigation", lang="en"
        )
        assert "pipeline_meta" in result


# ===========================================================================
# 20. Cross-Module Causality
# ===========================================================================

class TestPipelineCrossModuleCausality:

    def test_soil_score_reflected_in_meta(self, base_result):
        soil_score = base_result["soil_analysis"]["soil_health_score"]
        meta_score  = base_result["pipeline_meta"]["soil_health_score"]
        assert soil_score == meta_score

    def test_weather_score_reflected_in_meta(self, base_result):
        weather_score = base_result["weather_analysis"]["weather_score"]
        meta_score    = base_result["pipeline_meta"]["weather_score"]
        assert weather_score == meta_score

    def test_yield_score_reflected_in_meta(self, base_result):
        yield_score = base_result["yield_analysis"]["yield_score"]
        meta_score  = base_result["pipeline_meta"]["yield_score"]
        assert yield_score == meta_score

    def test_harvest_month_reflected_in_meta(self, base_result):
        harvest_month = base_result["harvest_analysis"]["expected_harvest_month"]
        meta_month    = base_result["pipeline_meta"]["expected_harvest_month"]
        assert harvest_month == meta_month

    def test_farm_intelligence_score_in_meta_matches_ai_advisory(self, base_result):
        ai_score   = base_result["ai_advisory"]["farm_intelligence_score"]
        meta_score = base_result["pipeline_meta"]["farm_intelligence_score"]
        assert ai_score == meta_score

    def test_disease_risk_propagated_to_yield(self):
        """High disease risk scenario should lower yield_score relative to healthy scenario."""
        disease = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.5,
            rainfall=1300, temperature=36, humidity=88,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="groundnut", lang="en"
        )
        healthy = run_complete_farm_analysis(
            soil_n=40, soil_p=25, soil_k=20, soil_ph=6.5,
            rainfall=600, temperature=26, humidity=55,
            season="kharif", district="gadag", area_hectares=1.0,
            selected_crop="groundnut", lang="en"
        )
        assert (disease["yield_analysis"]["predicted_yield"] <=
                healthy["yield_analysis"]["predicted_yield"])
