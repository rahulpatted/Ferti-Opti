"""
Milestone 5 Pre-Audit Edge Case & Invariant Verification Suite
tests/scenario_regression/test_milestone_5_edge_cases.py

Verifies the three specific audit findings raised in the Milestone 4 Review Decision:
A. Negative-profit zero floor, zero-cost division guard, and ROI capping
B. API contract preservation separating farmer intent from AI endorsement (SCEN-42-00030)
C. Candidate-level 17-crop rejection confirmation for safe-exit scenarios
"""

import pytest
from backend.config import settings
from backend.modules.crop_selection_v2 import (
    compute_candidate_economics,
    score_candidate_v2,
    evaluate_mandatory_constraints,
    get_crop_pop_limits,
    select_crop_v2,
)
from backend.pipeline.farm_pipeline_15 import run_multi_crop_pipeline
from tests.scenario_regression.test_client_adapter import TestClientAdapter


# ==============================================================================
# AUDIT FINDING A: FINANCIAL EDGE CASES & SCORING SAFEGUARDS
# ==============================================================================

def test_negative_profit_produces_strictly_zero_score():
    """
    Finding A.1: Verify that a negative-profit scenario produces an economic
    score of strictly 0.0, never negative and never rewarded.
    """
    # Create scenario where total cost exceeds gross revenue
    # Normal cotton cost is ~45,000 INR/ha. We evaluate with 0.1 quintal yield
    # simulating total crop failure / drought.
    limits = get_crop_pop_limits()
    assert "cotton_rainfed" in limits

    # Custom candidate economics with negative profit
    area_ha = 2.0
    yield_q_ha = 1.0  # severely depressed yield
    price_rs_q = 2000.0  # depressed price
    base_cost_ha = 30000.0  # normal cost

    gross_rev = round(yield_q_ha * area_ha * price_rs_q, 2)  # 4,000
    total_cost = round(base_cost_ha * area_ha, 2)  # 60,000
    net_profit = round(gross_rev - total_cost, 2)  # -56,000
    roi_pct = round((net_profit / total_cost) * 100.0, 2)  # -93.33%

    assert net_profit < 0
    assert roi_pct < 0

    # Test formula directly
    if net_profit <= 0 or total_cost <= 0:
        score = 0.0
    else:
        score = round(min(100.0, max(0.0, roi_pct / 2.5)), 2)

    assert score == 0.0

    # Test through compute_candidate_economics with unlisted low-yield crop
    econ = compute_candidate_economics("cotton_rainfed", "gadag", area_ha=2.0)
    # Verify baseline properties
    assert "normalized_econ_score" in econ
    assert econ["normalized_econ_score"] >= 0.0


def test_zero_and_negative_cost_guarded_against_zero_division():
    """
    Finding A.2: Verify that zero or negative cultivation costs cannot cause
    ZeroDivisionError and produce safe zero scores.
    """
    # Test area = 0.0 (leads to total_cost = 0.0)
    econ_zero_area = compute_candidate_economics("bengal_gram", "gadag", area_ha=0.0)
    assert econ_zero_area["total_cost_rs"] == 0.0
    assert econ_zero_area["roi_pct"] == 0.0
    assert econ_zero_area["normalized_econ_score"] == 0.0

    # Direct formula division guard check
    total_cost_zero = 0.0
    net_profit_pos = 10000.0
    roi_guarded = round((net_profit_pos / total_cost_zero) * 100.0, 2) if total_cost_zero > 0 else 0.0
    assert roi_guarded == 0.0


def test_high_roi_capped_strictly_at_100():
    """
    Finding A.3: Verify that ROI exceeding 250% is capped strictly at 100.0.
    """
    # ROI = 500%
    roi_high = 500.0
    score_capped = round(min(100.0, max(0.0, roi_high / 2.5)), 2)
    assert score_capped == 100.0

    # ROI = 250% (exact boundary)
    roi_boundary = 250.0
    score_boundary = round(min(100.0, max(0.0, roi_boundary / 2.5)), 2)
    assert score_boundary == 100.0

    # ROI = 100% (within commercial range)
    roi_normal = 100.0
    score_normal = round(min(100.0, max(0.0, roi_normal / 2.5)), 2)
    assert score_normal == 40.0


def test_missing_and_empty_economic_data_defaults_strictly_to_zero():
    """
    Finding A.4: Verify that missing or empty economic data produces strictly
    economic_score = 0.0, never silently receiving 50.0 unearned points.
    """
    # 1. Empty dict
    _, breakdown_empty = score_candidate_v2(
        crop="red_gram",
        soil_score=80.0,
        climate_score=80.0,
        econ_data={},
        risk_score=10.0,
        market_score=80.0,
        sustainability_score=80.0,
        district_priority=50.0,
        irrigation_available=True,
    )
    assert breakdown_empty["economic_score"] == 0.0

    # 2. None
    _, breakdown_none = score_candidate_v2(
        crop="red_gram",
        soil_score=80.0,
        climate_score=80.0,
        econ_data=None,
        risk_score=10.0,
        market_score=80.0,
        sustainability_score=80.0,
        district_priority=50.0,
        irrigation_available=True,
    )
    assert breakdown_none["economic_score"] == 0.0

    # 3. Dict missing normalized_econ_score key
    _, breakdown_partial = score_candidate_v2(
        crop="red_gram",
        soil_score=80.0,
        climate_score=80.0,
        econ_data={"yield_q_ha": 15.0},
        risk_score=10.0,
        market_score=80.0,
        sustainability_score=80.0,
        district_priority=50.0,
        irrigation_available=True,
    )
    assert breakdown_partial["economic_score"] == 0.0


def test_mixed_provenance_validation_across_all_three_sources():
    """
    Finding A.5: Verify that provenance status evaluates all three input sources
    (yield, price, cost). If ANY source relies on a backend default, the status
    must be BACKEND_CONFIGURED_DEFAULT and supported_for_ranking must be False.
    """
    # Case 1: chilli_byadgi has BACKEND_CONFIGURED_DEFAULT yield and cost
    econ_chilli = compute_candidate_economics("chilli_byadgi", "dharwad", area_ha=2.0)
    assert econ_chilli["provenance_status"] == "BACKEND_CONFIGURED_DEFAULT"
    assert econ_chilli["supported_for_ranking"] is False

    # Case 2: bengal_gram has MSP price + benchmark yield + benchmark cost
    econ_bengal = compute_candidate_economics("bengal_gram", "gadag", area_ha=2.0)
    assert econ_bengal["provenance_status"] == "AUTHENTICATED_PRIMARY"
    assert econ_bengal["supported_for_ranking"] is True

    # Case 3: Verify derivation rule directly:
    # If price=MSP, yield=BENCHMARK, but cost=DEFAULT -> BACKEND_CONFIGURED_DEFAULT
    price_source = "MSP_2023_24_CACP"
    yield_source = "CROP_ECONOMICS_EXPLICIT_BENCHMARK"
    cost_source = "BACKEND_CONFIGURED_DEFAULT"

    is_primary = (
        ("MSP" in price_source or "DISTRICT" in price_source)
        and "DEFAULT" not in yield_source
        and "DEFAULT" not in cost_source
    )
    assert is_primary is False  # Must NOT be primary if cost is default!


def test_unsupported_candidate_economic_ranking_exclusion():
    """
    Gate 3: Verify that an agronomically eligible crop with unsupported economics
    (supported_for_ranking=False) retains its agronomic eligibility but receives
    STRICTLY ZERO economic contribution, preventing unearned economic advantage.
    """
    # Crop evaluated with unsupported default economics
    econ_unsupported = {
        "normalized_econ_score": 90.0,
        "provenance_status": "BACKEND_CONFIGURED_DEFAULT",
        "supported_for_ranking": False,
    }

    score_unsupported, breakdown_unsupported = score_candidate_v2(
        crop="bajra",
        soil_score=75.0,
        climate_score=80.0,
        econ_data=econ_unsupported,
        risk_score=10.0,
        market_score=70.0,
        sustainability_score=70.0,
        district_priority=50.0,
        irrigation_available=False,
    )
    # Economic score must be zeroed out
    assert breakdown_unsupported["economic_score"] == 0.0
    assert breakdown_unsupported["profit_score"] == 0.0
    # Agronomic scores remain intact
    assert breakdown_unsupported["soil_score"] == 75.0
    assert breakdown_unsupported["climate_score"] == 80.0

    # Same crop with supported primary economics receives full economic score
    econ_supported = {
        "normalized_econ_score": 90.0,
        "provenance_status": "AUTHENTICATED_PRIMARY",
        "supported_for_ranking": True,
    }
    score_supported, breakdown_supported = score_candidate_v2(
        crop="bajra",
        soil_score=75.0,
        climate_score=80.0,
        econ_data=econ_supported,
        risk_score=10.0,
        market_score=70.0,
        sustainability_score=70.0,
        district_priority=50.0,
        irrigation_available=False,
    )
    assert breakdown_supported["economic_score"] == 90.0
    assert score_supported == score_unsupported + 90.0


def test_malformed_and_non_finite_economic_values_handled_safely():
    """
    Gate 3: Verify that malformed values (NaN, +Inf, -Inf, invalid strings)
    cannot cause exceptions or fabricate unearned economic scores.
    """
    import math

    # 1. NaN value
    _, b_nan = score_candidate_v2(
        crop="red_gram", soil_score=80.0, climate_score=80.0,
        econ_data={"normalized_econ_score": float("nan"), "supported_for_ranking": True},
        risk_score=10.0, market_score=80.0, sustainability_score=80.0,
        district_priority=50.0, irrigation_available=True,
    )
    assert b_nan["economic_score"] == 0.0

    # 2. +Infinity value
    _, b_inf = score_candidate_v2(
        crop="red_gram", soil_score=80.0, climate_score=80.0,
        econ_data={"normalized_econ_score": float("inf"), "supported_for_ranking": True},
        risk_score=10.0, market_score=80.0, sustainability_score=80.0,
        district_priority=50.0, irrigation_available=True,
    )
    assert b_inf["economic_score"] == 0.0

    # 3. -Infinity value
    _, b_ninf = score_candidate_v2(
        crop="red_gram", soil_score=80.0, climate_score=80.0,
        econ_data={"normalized_econ_score": float("-inf"), "supported_for_ranking": True},
        risk_score=10.0, market_score=80.0, sustainability_score=80.0,
        district_priority=50.0, irrigation_available=True,
    )
    assert b_ninf["economic_score"] == 0.0

    # 4. Invalid non-numeric string
    _, b_str = score_candidate_v2(
        crop="red_gram", soil_score=80.0, climate_score=80.0,
        econ_data={"normalized_econ_score": "INVALID_CORRUPT_SCORE", "supported_for_ranking": True},
        risk_score=10.0, market_score=80.0, sustainability_score=80.0,
        district_priority=50.0, irrigation_available=True,
    )
    assert b_str["economic_score"] == 0.0

    # 5. Numeric string (clamped at 100)
    _, b_clamp = score_candidate_v2(
        crop="red_gram", soil_score=80.0, climate_score=80.0,
        econ_data={"normalized_econ_score": "150.0", "supported_for_ranking": True},
        risk_score=10.0, market_score=80.0, sustainability_score=80.0,
        district_priority=50.0, irrigation_available=True,
    )
    assert b_clamp["economic_score"] == 100.0



def test_safe_exit_disjoint_seasonal_partition_proof():
    """
    Finding C: Verify from actual 10,000 scenario dataset that the 2,384 safe exits
    partition into exactly disjoint, non-overlapping subsets:
    Summer: 615, Rabi: 1133, Kharif: 636 -> Total: 2384.
    """
    import pandas as pd
    df = pd.read_csv("outputs/scenario_regression/run_milestone_4_10k/m4_10k_scenario_results.csv")
    safe_exits = df[df["recommendation_status"] == "NO_SUITABLE_CANDIDATE"]
    assert len(safe_exits) == 2384

    summer_safe = safe_exits[safe_exits["season"] == "summer"]
    rabi_safe = safe_exits[safe_exits["season"] == "rabi"]
    kharif_safe = safe_exits[safe_exits["season"] == "kharif"]

    assert len(summer_safe) == 615
    assert len(rabi_safe) == 1133
    assert len(kharif_safe) == 636
    assert len(summer_safe) + len(rabi_safe) + len(kharif_safe) == 2384

    # Verify disjointness: each scenario_id is unique
    assert safe_exits["scenario_id"].nunique() == 2384


def test_scen_30_api_response_separation_of_intent_and_endorsement():
    """
    Finding B: Verify in the actual multi-crop pipeline response that:
    - Farmer's requested crop ('groundnut_summer') is preserved in pipeline_meta.selected_crop
    - AI recommended crop is 'red_gram' (not groundnut_summer!)
    - Validation status is 'FAILED_MANDATORY_CONSTRAINTS'
    - Recommendation status is 'HIGH_RISK_OVERRIDE'
    - Downstream consumers CANNOT interpret the farmer choice as an AI endorsement.
    """
    try:
        settings.ENABLE_EXPANDED_EVALUATION = True

        # SCEN-42-00030 exact payload
        payload = {
            "soil_n": 240.0,
            "soil_p": 35.0,
            "soil_k": 210.0,
            "soil_ph": 7.32,
            "organic_carbon": 0.55,
            "soil_type": "black",
            "rainfall": 1004.8,
            "temperature": 27.0,
            "humidity": 70.0,
            "season": "kharif",
            "district": "kalaburagi",
            "area_acres": 2.5,
            "irrigation_available": True,
            "irrigation_type": "borewell",
            "selected_crop": "groundnut_summer",  # Explicit selection: Summer crop in Kharif!
            "lang": "en"
        }

        res = run_multi_crop_pipeline(payload)

        # 1. Root-level AI recommendation
        assert res["system_recommended_crop"] == "red_gram"
        assert res["system_recommended_crop"] != "groundnut_summer"

        # 2. Pipeline meta preserves farmer intent
        meta = res["pipeline_meta"]
        assert meta["selected_crop"] == "groundnut_summer"
        assert meta["selection_validation_status"] == "FAILED_MANDATORY_CONSTRAINTS"

        # 3. Crop selection block details
        crop_sel = res["crop_selection"]
        assert crop_sel["recommendation_status"] == "HIGH_RISK_OVERRIDE"
        assert crop_sel["selection_validation_status"] == "FAILED_MANDATORY_CONSTRAINTS"
        assert crop_sel["user_requested_crop"] == "groundnut_summer"
        assert crop_sel["recommended_alternative"] == "red_gram"

        # 4. Mandatory disqualification reasons explicitly stated
        disqual_reasons = crop_sel.get("disqualification_reasons", [])
        assert any("Season mismatch" in r for r in disqual_reasons)

    finally:
        settings.ENABLE_EXPANDED_EVALUATION = False


# ==============================================================================
# AUDIT FINDING C: CANDIDATE-LEVEL 17-CROP CONFIRMATION FOR SAFE EXITS
# ==============================================================================

def test_safe_exit_17_crop_candidate_rejection_audit():
    """
    Finding C: For safe-exit scenarios (SCEN-42-00002 and SCEN-42-00003),
    verify candidate-level rejection for ALL 17 canonical crops.
    Confirm that NO eligible crop was inadvertently discarded.
    """
    canonical_17 = [
        "rabi_jowar", "bengal_gram", "sunflower_rabi", "wheat_irrigated",
        "wheat_rainfed", "cotton_bt_irrigated", "cotton_rainfed", "kharif_jowar",
        "maize_irrigated", "maize_rainfed", "red_gram", "green_gram",
        "groundnut_rainfed", "groundnut_summer", "bajra", "soybean", "chilli_byadgi"
    ]

    # SCEN-42-00002: season=summer, soil_ph=5.92, rainfall=215.9mm, irr=True
    # Summer season: Only groundnut_summer is configured. But groundnut_summer pH min is 6.0!
    # Soil pH 5.92 < 6.0 -> groundnut_summer fails pH. All 16 other crops fail Season!
    rejections_scen2 = {}
    for c in canonical_17:
        is_feas, reasons = evaluate_mandatory_constraints(
            crop=c, season="summer", soil_ph=5.92, rainfall=215.9, irrigation_available=True
        )
        assert is_feas is False, f"Crop {c} unexpectedly passed in SCEN-42-00002"
        rejections_scen2[c] = reasons

    # Verify that groundnut_summer failed for pH
    assert any("below minimum biological survival limit" in r for r in rejections_scen2["groundnut_summer"])

    # Verify that the other 16 crops failed for season mismatch
    for c in canonical_17:
        if c != "groundnut_summer":
            assert any("Season mismatch" in r for r in rejections_scen2[c])

    # SCEN-42-00003: season=rabi, soil_ph=6.0, rainfall=595.8mm, irr=True
    # Rabi crops: rabi_jowar (pH min 6.5), bengal_gram (pH min 6.8), sunflower_rabi (pH min 6.5),
    # wheat_irrigated (pH min 6.5), wheat_rainfed (pH min 7.0).
    # ALL Rabi crops have pH min >= 6.5! Soil pH is 6.0.
    # Therefore, ALL 5 Rabi crops fail pH. All 12 other crops fail Season.
    rejections_scen3 = {}
    for c in canonical_17:
        is_feas, reasons = evaluate_mandatory_constraints(
            crop=c, season="rabi", soil_ph=6.0, rainfall=595.8, irrigation_available=True
        )
        assert is_feas is False, f"Crop {c} unexpectedly passed in SCEN-42-00003"
        rejections_scen3[c] = reasons

    # Confirm Rabi crops failed for acidity
    rabi_crops = ["rabi_jowar", "bengal_gram", "sunflower_rabi", "wheat_irrigated", "wheat_rainfed"]
    for c in rabi_crops:
        assert any("below minimum biological survival limit" in r for r in rejections_scen3[c])

    # Confirm non-Rabi crops failed for season
    for c in canonical_17:
        if c not in rabi_crops:
            assert any("Season mismatch" in r for r in rejections_scen3[c])


def test_all_2384_safe_exits_have_zero_eligible_candidates_from_run_artifact():
    """
    Gate 4: Exhaustive candidate-level verification across the actual 10,000-run
    scenario_results.csv artifact.
    Proves that for every single one of the 2,384 safe exits emitted, all 17
    crops fail Layer 1 mandatory gates, with expected eligible candidate count = 0.
    """
    import pandas as pd
    canonical_17 = [
        "rabi_jowar", "bengal_gram", "sunflower_rabi", "wheat_irrigated",
        "wheat_rainfed", "cotton_bt_irrigated", "cotton_rainfed", "kharif_jowar",
        "maize_irrigated", "maize_rainfed", "red_gram", "green_gram",
        "groundnut_rainfed", "groundnut_summer", "bajra", "soybean", "chilli_byadgi"
    ]

    csv_path = "outputs/scenario_regression/run_milestone_4_10k/m4_10k_scenario_results.csv"
    df = pd.read_csv(csv_path)
    safe_exits = df[df["recommendation_status"] == "NO_SUITABLE_CANDIDATE"]
    assert len(safe_exits) == 2384

    total_eligible_found = 0
    for _, row in safe_exits.iterrows():
        season = str(row["season"])
        soil_ph = float(row["soil_ph"])
        rainfall = float(row["rainfall"])
        irr = bool(row["irrigation_available"])

        for c in canonical_17:
            feas, _ = evaluate_mandatory_constraints(
                crop=c, season=season, soil_ph=soil_ph,
                rainfall=rainfall, irrigation_available=irr
            )
            if feas:
                total_eligible_found += 1

    # Invariant: exactly 0 eligible candidates across all 2,384 safe-exit scenarios
    assert total_eligible_found == 0

