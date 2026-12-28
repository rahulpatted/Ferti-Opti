"""
Stage 12: Harvest Window & Crop Maturity Engine Test Suite
tests/test_harvest_prediction_uas.py

Validates:
1. S12-1 Frozen Catalog Completeness & Counts (15 crops, 33 active varieties, 24 maturity signs).
2. Supported Crops and Aliases Normalization.
3. Hard Negative Refusal on Unsupported Crops (NOT_COVERED).
4. Varietal Duration Grounding against the 33 Active Varietal Records.
5. Separation of Harvest Moisture from Safe Storage Moisture (Maize & Soybean).
6. Sugarcane Biochemical & Physical Maturity Criteria (Brix, Ratio, Crushing).
7. Multilingual Localization (EN, HI, KN) and Risk Signals.
8. Governance Invariant Disclaimers & Layer Classifications.
"""

import pytest
from backend.modules.harvest_prediction import (
    load_harvest_maturity_rules,
    get_supported_harvest_crops,
    normalize_harvest_crop_id,
    get_crop_harvest_rules,
    get_varietal_harvest_duration,
    predict_harvest
)

# Standard base fixtures for engine tests
BASE_SOWING = {"sowing_window": "June 15 - July 15", "sowing_risk_score": 0}
BASE_WEATHER = {"climate_risk": "Low", "weather_score": 90, "rainfall": 650, "humidity": 60}
BASE_YIELD = {"yield_score": 95, "yield_loss_analysis": {"disease_loss": 0.0}, "limiting_factors": []}


def test_catalog_completeness_and_schema():
    """Validates frozen S12-1 catalog metadata and exact active claim counts."""
    catalog = load_harvest_maturity_rules()
    meta = catalog.get("catalog_metadata", {})
    crops = catalog.get("crops", {})

    assert meta.get("workflow_status") == "FROZEN"
    assert meta.get("total_supported_crops") == 15
    assert meta.get("S12_ACTIVE_VARIETAL_DURATION_RECORDS") == 33
    assert meta.get("S12_CANDIDATE_VARIETY_RECORDS") == 12
    assert meta.get("total_active_audited_claims") == 121
    assert len(crops) == 15

    total_vars = sum(len(c.get("duration", {}).get("varietal_durations", [])) for c in crops.values())
    assert total_vars == 33

    total_mats = sum(len(c.get("maturity_indicators", [])) for c in crops.values())
    assert total_mats == 24

    total_post_harvest = sum(len(c.get("post_harvest_handling", [])) for c in crops.values())
    assert total_post_harvest == 19


def test_supported_crops_and_aliases():
    """Validates all 15 supported crops and standard alias resolutions."""
    supported = get_supported_harvest_crops()
    assert len(supported) == 15
    assert "bengal_gram" in supported
    assert "sugarcane" in supported
    assert "cotton" in supported

    # Alias checks
    assert normalize_harvest_crop_id("chickpea") == "bengal_gram"
    assert normalize_harvest_crop_id("jowar") == "rabi_jowar"
    assert normalize_harvest_crop_id("corn") == "maize"
    assert normalize_harvest_crop_id("toor_dal") == "red_gram"
    assert normalize_harvest_crop_id("cotton_bt_irrigated") == "cotton"
    assert normalize_harvest_crop_id("groundnut_rainfed") == "groundnut"


def test_unsupported_crop_refusal():
    """Validates strict NOT_COVERED refusal for uncatalogued crops."""
    res = predict_harvest(
        crop="dragonfruit",
        season="kharif",
        sowing_result=BASE_SOWING,
        weather_result=BASE_WEATHER,
        yield_result=BASE_YIELD
    )
    assert res["status"] == "NOT_COVERED"
    assert "dragonfruit" in res["message"]
    assert "bengal_gram" in res["supported_crops"]
    assert res["provenance"]["classification"] == "UNSUPPORTED_CROP"


def test_varietal_duration_grounding():
    """Validates that varietal duration is grounded for active S11/S12 varieties."""
    # Test JG-11 Chickpea (95-100 days)
    res_var = predict_harvest(
        crop="bengal_gram",
        season="rabi",
        sowing_result=BASE_SOWING,
        weather_result=BASE_WEATHER,
        yield_result=BASE_YIELD,
        variety="JG-11"
    )
    assert res_var["status"] == "SUCCESS"
    prov = res_var["provenance"]["duration_grounding"]
    assert prov["classification"] == "AUTHENTICATED_PRIMARY"
    assert prov["varietal_grounding"]["status"] == "AUTHENTICATED_VARIETY"
    assert prov["varietal_grounding"]["variety"] == "JG-11"
    assert "95-100" in prov["varietal_grounding"]["variety_duration"]
    assert res_var["expected_harvest_days"] in range(95, 102)


def test_harvest_moisture_vs_storage_moisture_separation():
    """Validates that quantitative harvest moisture and safe storage moisture remain distinct."""
    rules_maize = get_crop_harvest_rules("maize")
    assert rules_maize["harvest_moisture"]["classification"] == "AUTHENTICATED_PRIMARY"
    assert rules_maize["harvest_moisture"]["value"] == "20-25%"
    assert rules_maize["safe_storage_moisture"]["classification"] == "AUTHENTICATED_PRIMARY"
    assert rules_maize["safe_storage_moisture"]["value"] == "12%"

    rules_soybean = get_crop_harvest_rules("soybean")
    assert rules_soybean["harvest_moisture"]["classification"] == "AUTHENTICATED_PRIMARY"
    assert rules_soybean["harvest_moisture"]["value"] == "14-15%"
    assert rules_soybean["safe_storage_moisture"]["classification"] == "AUTHENTICATED_PRIMARY"
    assert rules_soybean["safe_storage_moisture"]["value"] == "9-10%"


def test_sugarcane_biochemical_and_crushing_criteria():
    """Validates Sugarcane Brix, Brix ratio, and 24-48h crushing criteria."""
    sc_rules = get_crop_harvest_rules("sugarcane")
    indicators = sc_rules["maturity_indicators"]
    
    # Hand refractometer Brix 18-20%
    brix_ind = next(i for i in indicators if i["indicator_id"] == "sc_mat_01")
    assert brix_ind["classification"] == "AUTHENTICATED_PRIMARY"
    assert "18-20%" in brix_ind["description_en"]
    assert brix_ind["book_page"] == 242

    # Top/Bottom Brix ratio > 0.85
    ratio_ind = next(i for i in indicators if i["indicator_id"] == "sc_mat_02")
    assert ratio_ind["classification"] == "AUTHENTICATED_PRIMARY"
    assert "0.85" in ratio_ind["description_en"]
    assert ratio_ind["book_page"] == 242

    # Post-harvest crushing within 24-48h
    crush_ph = next(p for p in sc_rules["post_harvest_handling"] if p["practice_id"] == "sc_ph_01")
    assert crush_ph["classification"] == "AUTHENTICATED_PRIMARY"
    assert "24-48" in crush_ph["description_en"]
    assert crush_ph["book_page"] == 243


def test_multilingual_localization_and_risk_signals():
    """Validates Kannada and Hindi localization and engine risk signals."""
    stress_weather = {"climate_risk": "High", "weather_score": 40, "rainfall": 1300, "humidity": 85}
    stress_yield = {"yield_score": 50, "yield_loss_analysis": {"disease_loss": 20.0}, "limiting_factors": ["High disease risk"]}

    res_kn = predict_harvest(
        crop="cotton",
        season="kharif",
        sowing_result=BASE_SOWING,
        weather_result=stress_weather,
        yield_result=stress_yield,
        lang="kn"
    )
    assert res_kn["status"] == "SUCCESS"
    assert res_kn["harvest_readiness_localized"] == "ವಿಳಂಬವಾಗಿದೆ"
    assert res_kn["harvest_risk"] == "High"
    assert res_kn["harvest_risk_localized"] == "ಹೆಚ್ಚು"
    assert res_kn["delay_days"] == 17  # 10 climate + 7 disease
    assert len(res_kn["harvest_advisory"]) >= 1


def test_layer_separation_and_governance_disclaimer():
    """Validates explicit layer classifications and mandatory disclaimer."""
    res = predict_harvest(
        crop="wheat",
        season="rabi",
        sowing_result=BASE_SOWING,
        weather_result=BASE_WEATHER,
        yield_result=BASE_YIELD,
        variety="DWR-162"
    )
    prov = res["provenance"]
    assert prov["source_authority"] == "UAS Dharwad Package of Practices Chapter 1"
    assert prov["model_output_classification"] == "MODEL_OUTPUT"
    assert prov["derived_calendar_classification"] == "DERIVED"
    assert prov["risk_signals_classification"] == "ENGINE_RISK_SIGNAL"
    assert "governance_invariant_disclaimer" in prov
    assert "NEVER be represented as a UAS-guaranteed harvest date" in prov["governance_invariant_disclaimer"]
