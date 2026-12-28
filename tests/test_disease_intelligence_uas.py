"""
Stage 9-2 Test Suite: Authoritative UAS Dharwad Chapter 1 Diagnostic & IPM Engine
tests/test_disease_intelligence_uas.py

Validates:
1. 15-crop coverage and 114 discrete authenticated records in the frozen catalog.
2. Exact entity ID retrieval and symptom query resolution.
3. Strict hard negatives: Unsupported crop returns NOT_COVERED; unmatched query returns NO_AUTHENTICATED_MATCH_FOUND.
4. Host resistance & tolerance evaluation (JG-11, GPBD-4, DSb-21, Sahana) with 'Resistance != Immunity' governance invariant.
5. Weather as risk signal (ENGINE_RISK_SIGNAL) vs diagnostic proof boundary.
6. Derived area and dosage scaling (ha, acre, gunta).
7. 4-tier IPM hierarchy (Host Resistance -> Cultural -> Biological -> Chemical).
8. Missing fields preserved as NOT_SPECIFIED_IN_SOURCE (no external hallucination).
9. Full provenance contract (UAS_DHARWAD_POP_2014, Chapter 1, Book Page, PDF Page, Kannada source text).
10. Cross-input chemical compatibility verification via Chapter 11 Compatibility Guard.
"""

import pytest
from backend.modules.disease_intelligence import (
    load_pest_disease_rules,
    get_supported_pest_disease_crops,
    normalize_pest_disease_crop_id,
    get_crop_pest_disease_catalog,
    calculate_derived_area_dosage,
    evaluate_host_resistance,
    diagnose_pest_disease,
    get_crop_ipm_schedule,
    validate_ipm_tank_mix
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
    """Validates that all 15 crop packages are present in the frozen S9-1 catalog."""
    crops = get_supported_pest_disease_crops()
    assert len(crops) == 15
    for crop in ALL_15_CROPS:
        assert crop in crops, f"Missing crop package: {crop}"


def test_catalog_contains_exactly_114_authenticated_records():
    """Validates the authenticated S9-1 baseline count of 114 discrete records."""
    rules = load_pest_disease_rules()
    crops_dict = rules.get("crops", {})
    
    total_records = 0
    crop_counts = {}
    for cid, cdata in crops_dict.items():
        recs = cdata.get("records", [])
        crop_counts[cid] = len(recs)
        total_records += len(recs)
        
    assert total_records == 114, f"Expected exactly 114 authenticated records, found {total_records}: {crop_counts}"


def test_crop_id_normalization():
    """Tests aliases and normalization."""
    assert normalize_pest_disease_crop_id("chickpea") == "bengal_gram"
    assert normalize_pest_disease_crop_id("kadale") == "bengal_gram"
    assert normalize_pest_disease_crop_id("jowar") == "rabi_jowar"
    assert normalize_pest_disease_crop_id("rabi_sorghum") == "rabi_jowar"
    assert normalize_pest_disease_crop_id("shenga") == "groundnut"
    assert normalize_pest_disease_crop_id("greengram") == "greengram_blackgram"
    assert normalize_pest_disease_crop_id("blackgram") == "greengram_blackgram"
    assert normalize_pest_disease_crop_id("kabbu") == "sugarcane"
    assert normalize_pest_disease_crop_id("unknown_fruit") is None


# ===========================================================================
# 2. Hard Negative Guards & Unsupported Queries
# ===========================================================================

def test_unsupported_crop_returns_not_covered():
    """B1: Engine must reject unsupported crops with NOT_COVERED and never infer."""
    res = diagnose_pest_disease("dragonfruit")
    assert res["status"] == "NOT_COVERED"
    assert "not covered" in res["message"]
    assert res["provenance"]["classification"] == "UNSUPPORTED_CROP"


def test_unmatched_symptom_returns_no_authenticated_match():
    """B2: Unmatched symptom query returns NO_AUTHENTICATED_MATCH_FOUND without hallucinating."""
    res = diagnose_pest_disease("bengal_gram", symptom_query="alien extraterrestrial neon spots")
    assert res["status"] == "NO_AUTHENTICATED_MATCH_FOUND"
    assert res["provenance"]["classification"] == "NO_SOURCE_MATCH"
    assert len(res["available_entities_in_crop"]) == 5


# ===========================================================================
# 3. Exact Diagnosis & Symptom Resolution
# ===========================================================================

def test_exact_target_entity_diagnosis_bengal_gram_pod_borer():
    """Tests exact target entity lookup for Bengal Gram Pod Borer."""
    res = diagnose_pest_disease("bengal_gram", target_entity_id="bengal_gram_pod_borer")
    assert res["status"] == "SUCCESS"
    assert res["total_records_matched"] == 1
    
    adv = res["advisories"][0]
    assert adv["pest_disease_id"] == "bengal_gram_pod_borer"
    assert adv["category"] == "pest"
    assert "Chlorantraniliprole" in adv["ipm_management_hierarchy"]["tier_4_chemical_control"]["options"][0]["active_ingredient"]
    assert adv["economic_threshold_level_etl"]["status"] == "NORMALIZED_PRIMARY"
    assert adv["provenance"]["book_page"] == 53
    assert "ಕಡಲೆ ಕಾಯಿ ಕೊರಕ" in adv["provenance"]["source_text_kannada"]


def test_symptom_text_search_groundnut_tikka():
    """Tests symptom-based matching for Groundnut Tikka leaf spot."""
    res = diagnose_pest_disease("groundnut", symptom_query="circular dark brown spots with yellow halo on leaves")
    assert res["status"] == "SUCCESS"
    assert res["total_records_matched"] >= 1
    
    top_adv = res["advisories"][0]
    assert "tikka" in top_adv["pest_disease_id"] or "leaf_spot" in top_adv["pest_disease_id"]
    assert "disease" in top_adv["category"]


# ===========================================================================
# 4. Host Resistance & Tolerance Verification (Resistance != Immunity)
# ===========================================================================

def test_host_resistance_matching_jg11_bengal_gram_wilt():
    """Validates JG-11 resistance/tolerance match and governance invariant note."""
    res = diagnose_pest_disease("bengal_gram", target_entity_id="bengal_gram_fusarium_wilt", variety="JG-11")
    assert res["status"] == "SUCCESS"
    adv = res["advisories"][0]
    host_eval = adv["host_resistance_evaluation"]
    
    assert host_eval["status"] == "AUTHENTICATED_VARIETY_MATCH"
    assert host_eval["resistance_level"] in ["RESISTANT", "TOLERANT"]
    assert "does NOT guarantee absolute immunity" in host_eval["governance_invariant"]


def test_host_resistance_matching_gpbd4_groundnut_rust():
    """Validates GPBD-4 resistance match for Groundnut rust."""
    res = diagnose_pest_disease("groundnut", target_entity_id="groundnut_rust", variety="GPBD-4")
    assert res["status"] == "SUCCESS"
    adv = res["advisories"][0]
    host_eval = adv["host_resistance_evaluation"]
    
    assert host_eval["status"] == "AUTHENTICATED_VARIETY_MATCH"
    assert host_eval["resistance_level"] == "RESISTANT"
    assert "GPBD-4" in host_eval["kannada_notes"] or "GPBD" in host_eval["kannada_notes"]


def test_unlisted_variety_returns_susceptible_or_unlisted():
    """Tests that unlisted variety is explicitly flagged as unlisted."""
    res = diagnose_pest_disease("bengal_gram", target_entity_id="bengal_gram_fusarium_wilt", variety="RandomHybrid99")
    assert res["status"] == "SUCCESS"
    adv = res["advisories"][0]
    host_eval = adv["host_resistance_evaluation"]
    
    assert host_eval["status"] == "VARIETY_NOT_LISTED_RESISTANT"
    assert host_eval["resistance_level"] == "SUSCEPTIBLE_OR_UNLISTED"


# ===========================================================================
# 5. Derived Area & Dosage Scaling (ha, acre, gunta)
# ===========================================================================

def test_derived_area_dosage_scaling_ha():
    """Tests exact 1 hectare dose scaling (1:1)."""
    scaling = calculate_derived_area_dosage("150 ml/ha", 500, land_area=1.0, area_unit="ha")
    assert scaling["status"] == "DERIVED_CALCULATION"
    assert scaling["classification"] == "DERIVED"
    assert scaling["scaled_chemical_quantity"] == "150.0 ml"
    assert scaling["scaled_water_volume_liters"] == 500.0


def test_derived_area_dosage_scaling_acre():
    """Tests exact 1 acre dose scaling (0.4047 ha factor)."""
    scaling = calculate_derived_area_dosage("150 ml/ha", 500, land_area=1.0, area_unit="acre")
    assert scaling["scaled_chemical_quantity"] == "60.7 ml"
    assert scaling["scaled_water_volume_liters"] == 202.3


def test_derived_area_dosage_scaling_gunta():
    """Tests exact 20 guntas (0.5 acre) dose scaling."""
    scaling = calculate_derived_area_dosage("200 g/ha", 500, land_area=20.0, area_unit="gunta")
    # 20 guntas = 0.5 acre = 0.202343 ha -> 200 * 0.202343 = 40.47 g
    assert scaling["scaled_chemical_quantity"] == "40.47 g"
    assert scaling["scaled_water_volume_liters"] == 101.2


# ===========================================================================
# 6. Weather Signal vs Diagnostic Proof Boundary
# ===========================================================================

def test_weather_signal_included_as_risk_indicator_not_primary_diagnosis():
    """Validates that weather generates ENGINE_RISK_SIGNAL without overriding primary data."""
    weather = {"temperature": 32.0, "humidity": 85.0, "rainfall": 900.0}
    res = diagnose_pest_disease("cotton", target_entity_id="cotton_whitefly", weather_data=weather)
    
    assert res["status"] == "SUCCESS"
    w_eval = res["weather_risk_assessment"]
    assert w_eval is not None
    assert w_eval["classification"] == "ENGINE_RISK_SIGNAL"
    assert "cannot independently diagnose pathogen presence" in w_eval["governance_rule"]


# ===========================================================================
# 7. IPM Hierarchy Structure & Provenance Contract
# ===========================================================================

def test_four_tier_ipm_hierarchy_structure():
    """Validates all 4 IPM tiers are present in every advisory."""
    res = diagnose_pest_disease("soybean", target_entity_id="soybean_rust")
    adv = res["advisories"][0]
    hierarchy = adv["ipm_management_hierarchy"]
    
    assert "tier_1_host_resistance" in hierarchy
    assert "tier_2_cultural_preventive" in hierarchy
    assert "tier_3_biological_control" in hierarchy
    assert "tier_4_chemical_control" in hierarchy


def test_provenance_contract_completeness():
    """Validates complete provenance on generated advisory."""
    res = diagnose_pest_disease("wheat", target_entity_id="wheat_brown_rust")
    assert res["status"] == "SUCCESS"
    adv = res["advisories"][0]
    prov = adv["provenance"]
    
    assert prov["source_document"] == "UAS_DHARWAD_POP_2014"
    assert prov["chapter"] == 1
    assert isinstance(prov["book_page"], int)
    assert isinstance(prov["pdf_page"], int)
    assert prov["classification"] == "NORMALIZED_PRIMARY"
    assert len(prov["source_text_kannada"]) > 5


# ===========================================================================
# 8. Chapter 11 Tank Mix Compatibility Guard
# ===========================================================================

def test_validate_ipm_tank_mix_compatibility():
    """Tests that tank mix compatibility delegates cleanly to Chapter 11 guard."""
    mix_res = validate_ipm_tank_mix(["DAP", "ZnSO4"])
    assert mix_res["status"] == "SUCCESS"
    assert mix_res["verdict"] == "BLOCK_DIRECT_MIX"
    assert mix_res["prohibitions_count"] >= 1


# ===========================================================================
# 9. Full Crop IPM Schedule Generation
# ===========================================================================

def test_get_crop_ipm_schedule_all_crops():
    """Ensures get_crop_ipm_schedule works for every one of the 15 supported crops."""
    for crop in ALL_15_CROPS:
        plan = get_crop_ipm_schedule(crop, land_area=2.5, area_unit="acre")
        assert plan["status"] == "SUCCESS"
        assert plan["total_records_matched"] > 0
        assert len(plan["advisories"]) == plan["total_records_matched"]
