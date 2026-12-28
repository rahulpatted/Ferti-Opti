"""
Stage 11-2 Test Suite: Authoritative UAS Chapter 1 Yield Prediction Engine
tests/test_yield_prediction_uas.py

Validates:
1. 15-crop coverage and 31 benchmark records (30 Auth, 1 Not-Specified) in the frozen S11-1 catalog.
2. 33 authenticated varietal records lookup.
3. Hard negative guards: Unsupported crop returns NOT_COVERED.
4. Layer separation: PRIMARY benchmark vs DERIVED scaling vs MODEL_OUTPUT vs ENGINE_RISK_SIGNAL.
5. Non-guaranteed invariant: Predicted yield is MODEL_OUTPUT and never presented as guaranteed.
6. Rainfed vs Irrigated production context differentiation.
7. Missing fields preserved as NOT_SPECIFIED_IN_SOURCE (e.g., rainfed sugarcane).
8. Multilingual localization (en, hi, kn).
"""

import pytest
from backend.modules.yield_prediction import (
    load_yield_benchmarks,
    get_supported_yield_crops,
    normalize_yield_crop_id,
    get_crop_yield_benchmarks,
    get_varietal_yield_potential,
    predict_yield
)

ALL_15_CROPS = [
    "bengal_gram", "rabi_jowar", "groundnut", "cotton",
    "maize", "red_gram", "soybean", "chilli", "onion",
    "wheat", "sunflower", "safflower", "bajra", "greengram_blackgram",
    "sugarcane"
]

BASE_SOIL = {"soil_health_score": 85, "soil_type": "Black"}
BASE_WEATHER = {"climate_risk": "Low", "drought_risk": "Low", "weather_score": 80}
BASE_SOWING = {"sowing_risk_score": 10, "status": "OPTIMAL"}
BASE_IRR = {"water_stress": "Low", "over_irrigation_risk": "Low"}
BASE_DISEASE = {"disease_risk": "Low", "fungal_risk": "Low"}
BASE_FERT = {"Severity_Level": "Optimal"}


# ===========================================================================
# 1. Catalog Completeness & Invariants
# ===========================================================================

def test_frozen_catalog_loads_and_contains_all_15_crops():
    """Validates that all 15 crop packages are present in the frozen S11-1 catalog."""
    crops = get_supported_yield_crops()
    assert len(crops) == 15
    for crop in ALL_15_CROPS:
        assert crop in crops, f"Missing crop package: {crop}"


def test_catalog_contains_exactly_31_benchmarks_and_33_varieties():
    """Validates the authenticated S11-1 baseline count of 31 benchmarks and 33 varieties."""
    rules = load_yield_benchmarks()
    crops_dict = rules.get("crops", {})
    
    total_benchmarks = 0
    auth_benchmarks = 0
    unspec_benchmarks = 0
    total_vars = 0
    for cid, cdata in crops_dict.items():
        b_list = cdata.get("benchmarks", [])
        total_benchmarks += len(b_list)
        auth_benchmarks += sum(1 for b in b_list if b.get("classification") == "AUTHENTICATED_PRIMARY")
        unspec_benchmarks += sum(1 for b in b_list if b.get("classification") == "NOT_SPECIFIED_IN_SOURCE")
        total_vars += len(cdata.get("authenticated_varieties", []))
        
    assert total_benchmarks == 31
    assert auth_benchmarks == 30
    assert unspec_benchmarks == 1
    assert total_vars == 33


def test_crop_id_normalization():
    """Tests normalization of crop names and aliases."""
    assert normalize_yield_crop_id("chickpea") == "bengal_gram"
    assert normalize_yield_crop_id("jowar") == "rabi_jowar"
    assert normalize_yield_crop_id("toor_dal") == "red_gram"
    assert normalize_yield_crop_id("shenga") == "groundnut"
    assert normalize_yield_crop_id("kabbu") == "sugarcane"
    assert normalize_yield_crop_id("unknown_fruit") is None


# ===========================================================================
# 2. Hard Negative Guards & Unsupported Crops
# ===========================================================================

def test_unsupported_crop_returns_not_covered():
    """B1: Engine must reject unsupported crops with NOT_COVERED."""
    res = predict_yield(
        crop="dragonfruit",
        soil_result=BASE_SOIL,
        weather_result=BASE_WEATHER,
        sowing_result=BASE_SOWING,
        irrigation_result=BASE_IRR,
        disease_result=BASE_DISEASE,
        fertilizer_result=BASE_FERT
    )
    assert res["status"] == "NOT_COVERED"
    assert res["provenance"]["classification"] == "UNSUPPORTED_CROP"


# ===========================================================================
# 3. Layer Separation & Governance Disclaimers
# ===========================================================================

def test_layer_separation_and_provenance():
    """Validates that PRIMARY, DERIVED, MODEL_OUTPUT, and ENGINE_RISK_SIGNAL are segregated."""
    res = predict_yield(
        crop="bengal_gram",
        soil_result=BASE_SOIL,
        weather_result=BASE_WEATHER,
        sowing_result=BASE_SOWING,
        irrigation_result=BASE_IRR,
        disease_result=BASE_DISEASE,
        fertilizer_result=BASE_FERT,
        production_context="irrigated",
        variety="JG-11",
        land_area=2.5,
        area_unit="acre"
    )
    assert res["status"] == "SUCCESS"
    prov = res["provenance"]
    
    # Layer 1: Primary Benchmark
    primary_bg = prov["primary_benchmark_grounding"]
    assert primary_bg["classification"] == "AUTHENTICATED_PRIMARY"
    assert primary_bg["production_context"] == "irrigated"
    assert "20 - 25" in primary_bg["primary_value_range"]
    assert primary_bg["book_page"] == 51
    assert "ಕಡಲೆ" in primary_bg["source_text_kannada"] or "ನೀರಾವರಿ" in primary_bg["source_text_kannada"]

    # Layer 2: Varietal Context
    var_bg = prov["varietal_benchmark_grounding"]
    assert var_bg["status"] == "AUTHENTICATED_VARIETY"
    assert var_bg["variety_name"] == "JG-11"
    assert var_bg["duration_days"] == "95-100"

    # Layer 3: Model Output & Non-Guaranteed Disclaimer
    assert prov["model_output_classification"] == "MODEL_OUTPUT"
    assert "NEVER be represented as a UAS-prescribed yield or guaranteed harvest" in prov["governance_invariant_disclaimer"]

    # Layer 4: Derived area scaling
    assert res["predicted_yield_per_acre"] > 0
    assert res["farmer_area_unit"] == "acre"


# ===========================================================================
# 4. Production Context & Missing Fields
# ===========================================================================

def test_rainfed_vs_irrigated_benchmarking():
    """Validates distinct benchmark retrieval for rainfed vs irrigated."""
    res_rf = predict_yield(
        crop="wheat",
        soil_result=BASE_SOIL,
        weather_result=BASE_WEATHER,
        sowing_result=BASE_SOWING,
        irrigation_result=BASE_IRR,
        disease_result=BASE_DISEASE,
        fertilizer_result=BASE_FERT,
        production_context="rainfed"
    )
    res_irr = predict_yield(
        crop="wheat",
        soil_result=BASE_SOIL,
        weather_result=BASE_WEATHER,
        sowing_result=BASE_SOWING,
        irrigation_result=BASE_IRR,
        disease_result=BASE_DISEASE,
        fertilizer_result=BASE_FERT,
        production_context="irrigated"
    )
    assert res_rf["provenance"]["primary_benchmark_grounding"]["primary_value_range"] == "12 - 16"
    assert res_irr["provenance"]["primary_benchmark_grounding"]["primary_value_range"] == "35 - 45"


def test_sugarcane_rainfed_missing_field_preserved():
    """Validates that rainfed sugarcane is NOT_SPECIFIED_IN_SOURCE."""
    res = predict_yield(
        crop="sugarcane",
        soil_result=BASE_SOIL,
        weather_result=BASE_WEATHER,
        sowing_result=BASE_SOWING,
        irrigation_result=BASE_IRR,
        disease_result=BASE_DISEASE,
        fertilizer_result=BASE_FERT,
        production_context="rainfed"
    )
    assert res["provenance"]["primary_benchmark_grounding"]["classification"] == "NOT_SPECIFIED_IN_SOURCE"


# ===========================================================================
# 5. Multilingual Localization
# ===========================================================================

def test_multilingual_yield_prediction():
    """Tests localized classifications across Kannada and Hindi."""
    res_kn = predict_yield(
        crop="cotton",
        soil_result=BASE_SOIL,
        weather_result=BASE_WEATHER,
        sowing_result=BASE_SOWING,
        irrigation_result=BASE_IRR,
        disease_result=BASE_DISEASE,
        fertilizer_result=BASE_FERT,
        lang="kn"
    )
    assert res_kn["status"] == "SUCCESS"
    assert res_kn["yield_risk_localized"] in ["ಕಡಿಮೆ", "ಮಧ್ಯಮ", "ಹೆಚ್ಚು"]

    res_hi = predict_yield(
        crop="cotton",
        soil_result=BASE_SOIL,
        weather_result=BASE_WEATHER,
        sowing_result=BASE_SOWING,
        irrigation_result=BASE_IRR,
        disease_result=BASE_DISEASE,
        fertilizer_result=BASE_FERT,
        lang="hi"
    )
    assert res_hi["status"] == "SUCCESS"
    assert res_hi["yield_risk_localized"] in ["कम", "मध्यम", "उच्च"]
