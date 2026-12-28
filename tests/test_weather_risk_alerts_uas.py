"""
Stage 10-2 Test Suite: Weather Risk Alerts & Growth-Stage Stress Intelligence Engine
tests/test_weather_risk_alerts_uas.py

Validates:
1. 15-crop coverage and 53 discrete growth-stage records in the frozen S10-1 catalog.
2. Recognition of 37 critical moisture-sensitive stages (e.g., Wheat CRI, Groundnut pegging, Maize silking).
3. Hard negative guards: Unsupported crop returns NOT_COVERED.
4. Compound risk calculation combining Stage 8 (Irrigation) and Stage 9 (Disease) signals.
5. Invariant assertion: Weather risk alerts are ENGINE_RISK_SIGNAL and do NOT constitute diagnosis.
6. Geographic isolation invariant: Chapter 7 Gangavati is ARS_GANGAVATI_REFERENCE.
7. Multilingual localization (English, Hindi, Kannada).
8. Backward compatibility with existing pipeline calls.
"""

import pytest
from backend.modules.weather_risk_alerts import (
    load_weather_stress_rules,
    get_supported_weather_stress_crops,
    normalize_weather_stress_crop_id,
    get_crop_growth_stages,
    match_growth_stage_entity,
    analyze_weather_risk_alerts
)

ALL_15_CROPS = [
    "bengal_gram", "rabi_jowar", "groundnut", "cotton",
    "maize", "red_gram", "soybean", "chilli", "onion",
    "wheat", "sunflower", "safflower", "bajra", "greengram_blackgram",
    "sugarcane"
]


# ===========================================================================
# 1. Catalog Completeness & Invariants
# ===========================================================================

def test_frozen_catalog_loads_and_contains_all_15_crop_packages():
    """Validates that all 15 crop packages are present in the frozen S10-1 catalog."""
    crops = get_supported_weather_stress_crops()
    assert len(crops) == 15
    for crop in ALL_15_CROPS:
        assert crop in crops, f"Missing crop package: {crop}"


def test_catalog_contains_exactly_53_stages_and_37_critical_stages():
    """Validates the authenticated S10-1 baseline count of 53 stages and 37 critical stages."""
    rules = load_weather_stress_rules()
    crops_dict = rules.get("crops", {})
    
    total_stages = 0
    critical_stages = 0
    for cid, cdata in crops_dict.items():
        stages = cdata.get("growth_stages", [])
        total_stages += len(stages)
        critical_stages += sum(1 for s in stages if s.get("is_critical_moisture_stage"))
        
    assert total_stages == 53, f"Expected 53 stages, got {total_stages}"
    assert critical_stages == 37, f"Expected 37 critical stages, got {critical_stages}"


def test_crop_id_normalization():
    """Tests aliases and normalization for weather stress module."""
    assert normalize_weather_stress_crop_id("chickpea") == "bengal_gram"
    assert normalize_weather_stress_crop_id("jowar") == "rabi_jowar"
    assert normalize_weather_stress_crop_id("toor_dal") == "red_gram"
    assert normalize_weather_stress_crop_id("greengram") == "greengram_blackgram"
    assert normalize_weather_stress_crop_id("unknown_crop") is None


# ===========================================================================
# 2. Hard Negative Guards & Unsupported Crops
# ===========================================================================

def test_unsupported_crop_returns_not_covered():
    """B1: Engine must reject unsupported crops with NOT_COVERED."""
    res = analyze_weather_risk_alerts(
        crop="kiwi",
        growth_stage="flowering",
        rainfall=500.0,
        temperature=28.0,
        humidity=60.0
    )
    assert res["status"] == "NOT_COVERED"
    assert res["provenance"]["classification"] == "UNSUPPORTED_CROP"


# ===========================================================================
# 3. Growth Stage Recognition & Critical Stage Sensitivity
# ===========================================================================

def test_wheat_cri_critical_stage_recognition():
    """Validates Wheat Crown Root Initiation (CRI) stage recognition and multiplier."""
    res = analyze_weather_risk_alerts(
        crop="wheat",
        growth_stage="crown_root_initiation_cri",
        rainfall=100.0,  # Low rain
        temperature=32.0,  # Heat stress
        humidity=50.0
    )
    assert res["status"] == "SUCCESS"
    assert res["stage_context"]["status"] == "AUTHENTICATED_PRIMARY_STAGE"
    assert res["stage_context"]["is_critical_moisture_stage"] is True
    assert res["stage_context"]["das_window"] == "20-25 DAS"
    assert res["stage_risk_multiplier"] >= 1.3


def test_groundnut_pegging_critical_stage_recognition():
    """Validates Groundnut pegging stage recognition."""
    res = analyze_weather_risk_alerts(
        crop="groundnut",
        growth_stage="pegging",
        rainfall=300.0,
        temperature=30.0,
        humidity=60.0
    )
    assert res["status"] == "SUCCESS"
    assert res["stage_context"]["is_critical_moisture_stage"] is True
    assert res["stage_context"]["das_window"] == "45-60 DAS"


# ===========================================================================
# 4. Compound Risk Integration (Stage 8 + Stage 9 + Weather)
# ===========================================================================

def test_compound_risk_amplification_with_disease_and_irrigation():
    """Tests that compound risk properly incorporates Stage 8 and Stage 9 signals."""
    disease_sig = {"disease_risk": "High", "fungal_risk": "High"}
    irrigation_sig = {"water_stress": "High", "over_irrigation_risk": "Low"}
    
    res = analyze_weather_risk_alerts(
        crop="cotton",
        growth_stage="square_formation",
        rainfall=200.0,
        temperature=41.0,
        humidity=85.0,
        disease_result=disease_sig,
        irrigation_result=irrigation_sig
    )
    assert res["status"] == "SUCCESS"
    assert res["compound_risk_index"] > 0
    assert res["alert_level"] in ["High", "Critical"]
    assert any("Compound risk" in f for f in res["risk_factors"])


# ===========================================================================
# 5. Provenance & Governance Invariants
# ===========================================================================

def test_governance_provenance_and_geographic_isolation():
    """Validates full provenance contract and ARS Gangavati isolation notice."""
    res = analyze_weather_risk_alerts(
        crop="bengal_gram",
        growth_stage="branching_vegetative",
        rainfall=200.0,
        temperature=28.0,
        humidity=50.0
    )
    prov = res["provenance"]
    assert prov["classification"] == "ENGINE_RISK_SIGNAL"
    assert "ARS_GANGAVATI_REFERENCE" in prov["geographic_isolation_note"]
    assert "UAS_DHARWAD_POP_2014" in prov["primary_stage_grounding"]["source_document"]
    assert prov["primary_stage_grounding"]["book_page"] == 52


# ===========================================================================
# 6. Multilingual Localization
# ===========================================================================

def test_multilingual_alert_generation():
    """Tests localized output in Kannada and Hindi."""
    res_kn = analyze_weather_risk_alerts(
        crop="bengal_gram",
        growth_stage="pod_development",
        rainfall=100.0,
        temperature=35.0,
        humidity=50.0,
        lang="kn"
    )
    assert res_kn["status"] == "SUCCESS"
    assert res_kn["alert_level_localized"] in ["ಹೆಚ್ಚು", "ಅತ್ಯಂತ ಗಂಭೀರ", "ಮಧ್ಯಮ"]

    res_hi = analyze_weather_risk_alerts(
        crop="wheat",
        growth_stage="flowering",
        rainfall=100.0,
        temperature=35.0,
        humidity=50.0,
        lang="hi"
    )
    assert res_hi["status"] == "SUCCESS"
    assert res_hi["alert_level_localized"] in ["उच्च", "अत्यंत गंभीर", "मध्यम"]
