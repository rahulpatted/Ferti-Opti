"""
Tests for Unified Stage 15 Smart Advisory AI Engine
backend/modules/smart_advisory_ai.py

Validates S15-1 Data Contract & Governance Invariants:
1. No-Invention / None-Safety & No-Default-50 Substitution (§15.1, §15.3)
2. Rule-Driven Conflict Resolution Precedence (CR-IRR-RAIN-01, CR-ECON-DISEASE-01, CR-SOW-DROUGHT-01)
3. FIS Normalization & Strict Completeness (S15_DERIVED_SCORE_RULE:FIS-ECON-01)
4. Multilingual Semantic & Entity Invariance (EN, HI, KN)
5. Provenance Preservation Across Structured Advisory Objects
6. Hallucination Regression Guard (Omitted Upstream -> NOT_ISSUED)
"""

import pytest
from backend.modules.smart_advisory_ai import (
    generate_smart_advisory_ai,
    normalize_economic_score,
    normalize_yield_score,
    calculate_strict_fis,
    resolve_cross_stage_conflicts
)

# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

@pytest.fixture
def base_inputs():
    return dict(
        soil_result={"soil_health_score": 72, "fertility_class": "Moderate"},
        weather_result={
            "weather_score": 80,
            "climate_risk": "Low",
            "crop_climate_match": "Good",
            "drought_risk": "Low",
        },
        crop_result={"recommended_crop": "cotton", "confidence": 85.0},
        market_result={"market_risk": "Low", "market_score": 78},
        irrigation_result={"irrigation_need": "Medium", "water_efficiency_score": 82},
        disease_result={"disease_risk": "Low", "fungal_risk": "Low", "pest_risk": "Low"},
        fertilizer_result={"micronutrient_plan": {"Zn": {"dose_kg_ha": 5}}},
        yield_result={
            "yield_score": 81,
            "predicted_yield": 24.5,
            "yield_confidence": 85.0,
            "yield_potential": "Good",
            "yield_potential_localized": "Good",
        },
        harvest_result={
            "expected_harvest_month": "November",
            "expected_harvest_days": 145,
            "harvest_readiness": "On Schedule",
            "harvest_readiness_localized": "On Schedule",
        },
        economic_result={
            "economic_score": 88,
            "economic_risk": "Low",
            "roi": 120.0,
            "net_profit": 65000,
            "investment_recommendation": "Highly Recommended",
            "revenue": {"profit_per_acre": 26000},
        },
        sowing_result={
            "sowing_status": "Suitable",
            "establishment_score": 84,
            "sowing_window": "June 15 - July 10",
        },
        lang="en",
    )


# ---------------------------------------------------------------------------
# Suite 1: Output Structure & Basic Contracts
# ---------------------------------------------------------------------------

def test_output_keys_present(base_inputs):
    result = generate_smart_advisory_ai(**base_inputs)
    expected_keys = [
        "overall_farm_status",
        "farm_intelligence_score",
        "is_strict_fis_complete",
        "fis_metadata",
        "overall_risk",
        "overall_risk_localized",
        "critical_alerts",
        "warnings",
        "priority_actions",
        "structured_advisory_objects",
        "economic_advisory",
        "recommendations",
        "ai_farming_assistant",
        "statutory_disclaimer"
    ]
    for key in expected_keys:
        assert key in result, f"Missing key: {key}"


def test_score_range(base_inputs):
    result = generate_smart_advisory_ai(**base_inputs)
    score = result["farm_intelligence_score"]
    assert score is not None
    assert 10 <= score <= 100


def test_farm_status_is_string(base_inputs):
    result = generate_smart_advisory_ai(**base_inputs)
    assert isinstance(result["overall_farm_status"], str)
    assert len(result["overall_farm_status"]) > 0


def test_all_list_fields_are_lists(base_inputs):
    result = generate_smart_advisory_ai(**base_inputs)
    for key in ["critical_alerts", "warnings", "priority_actions", "economic_advisory", "recommendations", "ai_farming_assistant", "structured_advisory_objects"]:
        assert isinstance(result[key], list), f"{key} should be a list"


# ---------------------------------------------------------------------------
# Suite 2: FIS Normalization & Strict Completeness (No Default-50 Substitution)
# ---------------------------------------------------------------------------

def test_economic_score_rule_fis_econ_01():
    """Validates S15_DERIVED_SCORE_RULE:FIS-ECON-01 formula and clamping."""
    # Score = 30 + (ROI * 0.7)
    assert normalize_economic_score(100.0) == 100
    assert normalize_economic_score(0.0) == 30
    assert normalize_economic_score(-50.0) == 0    # Clamped to 0
    assert normalize_economic_score(200.0) == 100  # Clamped to 100
    assert normalize_economic_score(50.0) == 65
    assert normalize_economic_score(None) is None  # No default 50


def test_yield_score_normalization_benchmark():
    """Validates yield score normalization using PoP benchmark ratio."""
    # (Y_pred / Y_bench) * 80
    assert normalize_yield_score(None, 25.0, 25.0) == 80
    assert normalize_yield_score(None, 35.0, 25.0) == 100  # Clamped to 100
    assert normalize_yield_score(None, None, 25.0) is None
    assert normalize_yield_score(None, 25.0, None) is None


def test_strict_fis_missing_component_never_defaults_to_50():
    """Governance Invariant: Missing upstream score results in None FIS, never 50."""
    fis, is_complete, meta = calculate_strict_fis(
        soil_score=80.0,
        weather_score=80.0,
        market_score=None,  # Missing Market
        yield_score=80.0,
        econ_score=80.0
    )
    assert fis is None
    assert is_complete is False
    assert "market" in meta["missing_components"]


def test_strict_fis_all_components_present():
    """All 5 components present yields mathematically sound rounded average."""
    fis, is_complete, meta = calculate_strict_fis(
        soil_score=70.0,
        weather_score=80.0,
        market_score=75.0,
        yield_score=85.0,
        econ_score=90.0
    )
    assert is_complete is True
    assert fis == round((70 + 80 + 75 + 85 + 90) / 5)


def test_strict_fis_partial_metadata_tracks_available_and_missing():
    """Metadata correctly categorizes available vs missing components without fabricating scores."""
    fis, is_complete, meta = calculate_strict_fis(
        soil_score=75.0,
        weather_score=None,
        market_score=80.0,
        yield_score=None,
        econ_score=90.0
    )
    assert fis is None
    assert is_complete is False
    assert set(meta["missing_components"]) == {"weather", "yield"}
    assert set(meta["available_components"].keys()) == {"soil", "market", "economic"}


# ---------------------------------------------------------------------------
# Suite 3: Rule-Driven Conflict Resolution Precedence
# ---------------------------------------------------------------------------

def test_conflict_rule_cr_irr_rain_01_suspends_irrigation():
    """CR-IRR-RAIN-01: High irrigation need + Heavy rainfall -> Suspend irrigation."""
    irrigation_result = {"irrigation_need": "High", "water_efficiency_score": 80}
    weather_result = {"climate_risk": "High", "rainfall": 1200, "weather_score": 30}
    
    conflicts, overrides = resolve_cross_stage_conflicts(
        irrigation_result=irrigation_result,
        weather_result=weather_result,
        disease_result=None,
        economic_result=None,
        sowing_result=None
    )
    assert len(conflicts) >= 1
    assert any(c["conflict_id"] == "CR-IRR-RAIN-01" for c in conflicts)
    assert overrides.get("irrigation") == "SUSPEND_IRRIGATION_WATERLOGGING"


def test_conflict_rule_cr_econ_disease_01_downgrades_rating():
    """CR-ECON-DISEASE-01: High ROI (120%) + High Disease Outbreak -> Downgrade investment rating."""
    economic_result = {"roi": 120.0, "investment_recommendation": "Highly Recommended"}
    disease_result = {"disease_risk": "High", "fungal_risk": "High", "pest_risk": "Low"}
    
    conflicts, overrides = resolve_cross_stage_conflicts(
        irrigation_result=None,
        weather_result=None,
        disease_result=disease_result,
        economic_result=economic_result,
        sowing_result=None
    )
    assert len(conflicts) >= 1
    assert any(c["conflict_id"] == "CR-ECON-DISEASE-01" for c in conflicts)
    assert overrides.get("economic") == "DOWNGRADE_INVESTMENT_RECOMMENDATION"


def test_auditable_conflict_schema_structure():
    """Verifies that conflict records strictly match the auditable governance schema."""
    irrigation_result = {"irrigation_need": "High"}
    weather_result = {"climate_risk": "High", "rainfall": 1500}
    conflicts, _ = resolve_cross_stage_conflicts(
        irrigation_result=irrigation_result,
        weather_result=weather_result,
        disease_result=None,
        economic_result=None,
        sowing_result=None
    )
    assert len(conflicts) > 0
    c = conflicts[0]
    required_fields = ["conflict_detected", "conflict_id", "sources", "resolution_rule", "selected_action_source", "provenance_class"]
    for f in required_fields:
        assert f in c, f"Missing required conflict schema field: {f}"


# ---------------------------------------------------------------------------
# Suite 4: Provenance Preservation in Structured Advisory Objects
# ---------------------------------------------------------------------------

def test_structured_advisory_objects_preserve_provenance(base_inputs):
    """Verifies that Stage 15 preserves original provenance rather than changing to generic MODEL_OUTPUT."""
    result = generate_smart_advisory_ai(**base_inputs)
    objs = result["structured_advisory_objects"]
    assert len(objs) >= 1
    
    for obj in objs:
        assert "advisory_item_id" in obj
        assert "source_stage" in obj
        assert "original_provenance" in obj
        assert "stage15_operation" in obj
        assert "final_provenance" in obj
        assert obj["final_provenance"] in ["PRIMARY_HISTORICAL", "DERIVED", "ENGINE_RISK_SIGNAL", "MODEL_OUTPUT"]


def test_conflict_override_provenance_is_risk_signal():
    """CR-IRR-RAIN-01 conflict override object carries ENGINE_RISK_SIGNAL provenance."""
    result = generate_smart_advisory_ai(
        weather_result={"weather_score": 30, "climate_risk": "High", "rainfall": 1500},
        irrigation_result={"irrigation_need": "High", "water_efficiency_score": 40},
        crop_result={"recommended_crop": "cotton"}
    )
    objs = result["structured_advisory_objects"]
    conflict_obj = next((o for o in objs if o.get("resolution_rule_id") == "CR-IRR-RAIN-01"), None)
    assert conflict_obj is not None
    assert conflict_obj["final_provenance"] == "ENGINE_RISK_SIGNAL"
    assert conflict_obj["stage15_operation"] == "RESOLVED_CONFLICT"


# ---------------------------------------------------------------------------
# Suite 5: Multilingual Semantic & Entity Invariance (EN, HI, KN)
# ---------------------------------------------------------------------------

def test_multilingual_hindi_semantic_invariance(base_inputs):
    base_inputs["lang"] = "hi"
    result = generate_smart_advisory_ai(**base_inputs)
    assert result["overall_farm_status"] in ["उत्कृष्ट", "अच्छा", "मध्यम", "जोखिम में"]
    assert result["overall_risk_localized"] in ["उच्च", "मध्यम", "कम"]
    assert len(result["ai_farming_assistant"]) == 10
    assert any("कपास" in line or "COTTON" in line for line in result["ai_farming_assistant"])


def test_multilingual_kannada_semantic_invariance(base_inputs):
    base_inputs["lang"] = "kn"
    result = generate_smart_advisory_ai(**base_inputs)
    assert result["overall_farm_status"] in ["ಅತ್ಯುತ್ತಮ", "ಉತ್ತಮ", "ಮಧ್ಯಮ", "ಅಪಾಯದಲ್ಲಿದೆ"]
    assert result["overall_risk_localized"] in ["ಹೆಚ್ಚು", "ಮಧ್ಯಮ", "ಕಡಿಮೆ"]
    assert len(result["ai_farming_assistant"]) == 10
    assert any("ಹತ್ತಿ" in line or "COTTON" in line for line in result["ai_farming_assistant"])


def test_multilingual_kannada_all_10_points_populated(base_inputs):
    base_inputs["lang"] = "kn"
    result = generate_smart_advisory_ai(**base_inputs)
    assistant = result["ai_farming_assistant"]
    assert len(assistant) == 10
    for line in assistant:
        assert isinstance(line, str) and len(line.strip()) > 0


def test_multilingual_hindi_all_10_points_populated(base_inputs):
    base_inputs["lang"] = "hi"
    result = generate_smart_advisory_ai(**base_inputs)
    assistant = result["ai_farming_assistant"]
    assert len(assistant) == 10
    for line in assistant:
        assert isinstance(line, str) and len(line.strip()) > 0


def test_multilingual_invalid_lang_falls_back_to_english(base_inputs):
    base_inputs["lang"] = "es"
    result = generate_smart_advisory_ai(**base_inputs)
    assert result["overall_farm_status"] in ["Excellent", "Good", "Moderate", "At Risk"]


# ---------------------------------------------------------------------------
# Suite 6: No-Invention / Hallucination Regression Guard
# ---------------------------------------------------------------------------

def test_omitted_upstream_results_produce_unavailable_not_invented():
    """
    Hallucination Regression Test:
    When upstream stages are omitted, the engine reports Information Unavailable
    and never invents agronomic numbers or recommendations.
    """
    result = generate_smart_advisory_ai(
        soil_result=None,
        weather_result=None,
        crop_result=None,
        market_result=None,
        irrigation_result=None,
        disease_result=None,
        fertilizer_result=None,
        yield_result=None,
        harvest_result=None,
        economic_result=None,
        sowing_result=None,
        lang="en"
    )
    assert result["farm_intelligence_score"] is None
    assert result["is_strict_fis_complete"] is False
    assert result["overall_farm_status"] == "Information Unavailable"
    
    # 10 lines of AI assistant are present but state unavailable
    assistant_text = " ".join(result["ai_farming_assistant"])
    assert "unavailable" in assistant_text.lower()
    assert len(result["ai_farming_assistant"]) == 10


def test_critical_alerts_on_high_risks():
    result = generate_smart_advisory_ai(
        weather_result={"weather_score": 75, "climate_risk": "Low", "drought_risk": "Low"},
        disease_result={"disease_risk": "High", "fungal_risk": "High", "pest_risk": "High"},
        crop_result={"recommended_crop": "cotton"}
    )
    assert len(result["critical_alerts"]) >= 2
    assert any("disease" in a.lower() for a in result["critical_alerts"])
    assert any("fungal" in a.lower() for a in result["critical_alerts"])
    assert any("pest" in a.lower() for a in result["critical_alerts"])


def test_statutory_disclaimer_always_present(base_inputs):
    """Verifies that non-prescriptive disclaimer is unconditionally present in output."""
    result = generate_smart_advisory_ai(**base_inputs)
    assert "statutory_disclaimer" in result
    assert "UAS Dharwad PoP" in result["statutory_disclaimer"]
    assert "model outputs" in result["statutory_disclaimer"]
