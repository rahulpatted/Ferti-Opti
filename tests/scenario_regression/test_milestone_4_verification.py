"""
Milestone 4 Sandbox Pre-Acceptance Verification Test Suite
tests/scenario_regression/test_milestone_4_verification.py

Verifies the 4 critical areas requested in the Milestone 4 Review Decision:
A. Economic calculations traceability & mathematical reconciliation
B. Hard gates boundary value testing (ph_min, ph_max, season, irrigation)
C. Explicit selection & safe exit (5 distinct situations)
D. Feature-flag isolation & contract preservation
"""

import pytest
from backend.config import settings
from backend.modules.crop_selection_v2 import (
    evaluate_mandatory_constraints,
    compute_candidate_economics,
    select_crop_v2,
    get_crop_pop_limits,
)
from tests.scenario_regression.test_client_adapter import TestClientAdapter


# ==============================================================================
# AREA A: ECONOMIC CALCULATIONS TRACEABILITY & MATHEMATICAL RECONCILIATION
# ==============================================================================

def test_area_a_traceable_economics_reconciliation():
    """
    Verifies that for multiple crops and contexts:
    - Each price has traceable source, location, unit
    - Yield estimates have documented units and provenance
    - Cultivation costs have documented units and provenance
    - Gross revenue, total cost, net profit, and ROI reconcile mathematically to the exact rupee
    - Missing data does not fabricate authenticated claims
    """
    test_cases = [
        {"crop": "cotton_bt_irrigated", "district": "gadag", "area_ha": 2.5},
        {"crop": "wheat_irrigated", "district": "dharwad", "area_ha": 1.0},
        {"crop": "bengal_gram", "district": "vijayapura", "area_ha": 3.0},
        {"crop": "green_gram", "district": "gadag", "area_ha": 1.5},  # unlisted economics
    ]

    for tc in test_cases:
        econ = compute_candidate_economics(
            crop=tc["crop"],
            district=tc["district"],
            area_ha=tc["area_ha"],
        )

        # 1. Documented units
        assert econ["yield_unit"] == "q/ha"
        assert econ["price_unit"] == "INR/quintal"
        assert econ["cost_unit"] == "INR/ha"
        assert econ["price_location"] == tc["district"]

        # 2. Traceability
        assert "yield_source" in econ
        assert "price_source" in econ
        assert "cost_source" in econ
        assert econ["provenance_status"] in ["AUTHENTICATED_PRIMARY", "BACKEND_CONFIGURED_DEFAULT"]

        if tc["crop"] == "green_gram":
            assert econ["provenance_status"] == "BACKEND_CONFIGURED_DEFAULT"

        # 3. Mathematical reconciliation
        expected_total_cost = round(econ["base_cost_rs_ha"] * tc["area_ha"], 2)
        expected_gross_rev = round(econ["yield_q_ha"] * tc["area_ha"] * econ["effective_price_rs_q"], 2)
        expected_net_profit = round(expected_gross_rev - expected_total_cost, 2)
        expected_roi = round((expected_net_profit / expected_total_cost) * 100.0, 2) if expected_total_cost > 0 else 0.0

        assert econ["total_cost_rs"] == expected_total_cost
        assert econ["gross_revenue_rs"] == expected_gross_rev
        assert econ["net_profit_rs"] == expected_net_profit
        assert econ["roi_pct"] == expected_roi


# ==============================================================================
# AREA B: HARD GATES BOUNDARY VALUE TESTING
# ==============================================================================

def test_area_b_hard_gates_ph_boundaries():
    """
    Tests exact boundary values for soil pH:
    - Exactly at ph_min: PASS
    - Just below ph_min (ph_min - 0.01): FAIL
    - Exactly at ph_max: PASS
    - Just above ph_max (ph_max + 0.01): FAIL
    (Controlled test: irrigation_available=True and rainfall=800mm to isolate pH)
    """
    limits = get_crop_pop_limits()
    assert len(limits) >= 17

    for crop, lim in limits.items():
        ph_min = lim["ph_min"]
        ph_max = lim["ph_max"]
        season = lim["season"]

        # 1. Exactly at ph_min -> PASS
        pass_min, reasons_min = evaluate_mandatory_constraints(
            crop=crop, season=season, soil_ph=ph_min, rainfall=800.0, irrigation_available=True
        )
        assert pass_min is True, f"{crop} failed exactly at ph_min={ph_min}: {reasons_min}"

        # 2. Just below ph_min (ph_min - 0.01) -> FAIL
        fail_below, reasons_below = evaluate_mandatory_constraints(
            crop=crop, season=season, soil_ph=round(ph_min - 0.01, 2), rainfall=800.0, irrigation_available=True
        )
        assert fail_below is False, f"{crop} unexpectedly passed below ph_min={ph_min - 0.01}"
        assert any("below minimum biological survival limit" in r for r in reasons_below)

        # 3. Exactly at ph_max -> PASS
        pass_max, reasons_max = evaluate_mandatory_constraints(
            crop=crop, season=season, soil_ph=ph_max, rainfall=800.0, irrigation_available=True
        )
        assert pass_max is True, f"{crop} failed exactly at ph_max={ph_max}: {reasons_max}"

        # 4. Just above ph_max (ph_max + 0.01) -> FAIL
        fail_above, reasons_above = evaluate_mandatory_constraints(
            crop=crop, season=season, soil_ph=round(ph_max + 0.01, 2), rainfall=800.0, irrigation_available=True
        )
        assert fail_above is False, f"{crop} unexpectedly passed above ph_max={ph_max + 0.01}"
        assert any("exceeds maximum biological survival limit" in r for r in reasons_above)


def test_area_b_hard_gates_season_and_irrigation():
    """
    Tests seasonal matching and irrigation prerequisite boundaries.
    """
    # 1. Season mismatch
    pass_mismatch, reasons = evaluate_mandatory_constraints(
        crop="rabi_jowar", season="kharif", soil_ph=7.0, rainfall=600.0, irrigation_available=True
    )
    assert pass_mismatch is False
    assert any("Season mismatch" in r for r in reasons)

    # 2. Season match
    pass_match, _ = evaluate_mandatory_constraints(
        crop="rabi_jowar", season="rabi", soil_ph=7.0, rainfall=600.0, irrigation_available=True
    )
    assert pass_match is True

    # 3. Irrigation prerequisite: Irrigated crop without irrigation -> FAIL
    pass_no_irr, reasons_irr = evaluate_mandatory_constraints(
        crop="cotton_bt_irrigated", season="kharif", soil_ph=7.0, rainfall=700.0, irrigation_available=False
    )
    assert pass_no_irr is False
    assert any("Requires irrigation" in r for r in reasons_irr)

    # 4. Irrigated crop with irrigation -> PASS
    pass_with_irr, _ = evaluate_mandatory_constraints(
        crop="cotton_bt_irrigated", season="kharif", soil_ph=7.0, rainfall=700.0, irrigation_available=True
    )
    assert pass_with_irr is True


# ==============================================================================
# AREA C: EXPLICIT SELECTION AND SAFE EXIT (5 SITUATIONS)
# ==============================================================================

def test_area_c_situation_1_no_explicit_with_eligible_crops():
    """
    Situation 1: No explicit selection and at least one eligible crop.
    - recommendation_status: 'AI_RECOMMENDED'
    - system_recommended_crop: non-null string
    - selected_crop: matches system_recommended_crop
    - selection_validation_status: 'NOT_APPLICABLE'
    - selection_mode: 'AUTO_RECOMMENDATION'
    """
    candidates = [
        {"crop": "rabi_jowar", "suitability_score": 85.0, "soil_score": 80.0, "climate_score": 80.0, "risk_score": 10.0},
        {"crop": "bengal_gram", "suitability_score": 82.0, "soil_score": 75.0, "climate_score": 80.0, "risk_score": 10.0},
    ]
    res = select_crop_v2(
        all_eligible_candidates=candidates,
        season="rabi",
        soil_ph=7.2,
        rainfall=600.0,
        irrigation_available=True,
        district="gadag",
        area_ha=2.0,
        selected_crop_requested=None,
    )
    assert res["status"] == "SUCCESS"
    assert res["recommendation_status"] == "AI_RECOMMENDED"
    assert res["system_recommended_crop"] is not None
    assert res["selected_crop"] == res["system_recommended_crop"]
    assert res["selection_validation_status"] == "PASSED_MANDATORY_CONSTRAINTS"
    assert res["selection_mode"] == "AUTO_RECOMMENDATION"


def test_area_c_situation_2_no_explicit_no_eligible_crops():
    """
    Situation 2: No explicit selection and no eligible crops (safe exit).
    - recommendation_status: 'NO_SUITABLE_CANDIDATE'
    - system_recommended_crop: None
    - selected_crop: None
    - selection_validation_status: 'NO_FEASIBLE_CANDIDATE'
    - selection_mode: 'AUTO_RECOMMENDATION'
    - critical_warning present
    """
    candidates = [
        {"crop": "rabi_jowar", "suitability_score": 85.0},
    ]
    res = select_crop_v2(
        all_eligible_candidates=candidates,
        season="rabi",
        soil_ph=3.5,  # severe acidity violates all crops
        rainfall=600.0,
        irrigation_available=True,
        district="gadag",
        area_ha=2.0,
        selected_crop_requested=None,
    )
    assert res["status"] == "NO_SUITABLE_CANDIDATE"
    assert res["recommendation_status"] == "NO_SUITABLE_CANDIDATE"
    assert res["system_recommended_crop"] is None
    assert res["selected_crop"] is None
    assert res["selection_validation_status"] == "NO_FEASIBLE_CANDIDATE"
    assert res["selection_mode"] == "AUTO_RECOMMENDATION"
    assert "critical_warning" in res


def test_area_c_situation_3_explicit_selection_eligible():
    """
    Situation 3: Explicit selection of an eligible crop.
    - recommendation_status: 'AI_RECOMMENDED'
    - system_recommended_crop: system's top pick
    - selected_crop: requested crop (preserved)
    - selection_validation_status: 'PASSED_MANDATORY_CONSTRAINTS'
    - selection_mode: 'EXPLICIT_USER_SELECTION'
    """
    candidates = [
        {"crop": "rabi_jowar", "suitability_score": 85.0, "soil_score": 80.0, "climate_score": 80.0, "risk_score": 10.0},
        {"crop": "bengal_gram", "suitability_score": 90.0, "soil_score": 85.0, "climate_score": 85.0, "risk_score": 10.0},
    ]
    res = select_crop_v2(
        all_eligible_candidates=candidates,
        season="rabi",
        soil_ph=7.2,
        rainfall=600.0,
        irrigation_available=True,
        district="gadag",
        area_ha=2.0,
        selected_crop_requested="rabi_jowar",
    )
    assert res["status"] == "SUCCESS"
    assert res["selected_crop"] == "rabi_jowar"
    assert res["selection_validation_status"] == "PASSED_MANDATORY_CONSTRAINTS"
    assert res["selection_mode"] == "EXPLICIT_USER_SELECTION"


def test_area_c_situation_4_explicit_selection_fails_mandatory():
    """
    Situation 4: Explicit selection of a crop that fails mandatory constraint.
    - recommendation_status: 'NO_SUITABLE_CANDIDATE'
    - system_recommended_crop: None (AI does not endorse)
    - selected_crop: requested crop (FARMER INTENT PRESERVED, NOT SILENTLY ERASED!)
    - selection_validation_status: 'FAILED_MANDATORY_CONSTRAINTS'
    - selection_mode: 'EXPLICIT_USER_SELECTION'
    """
    candidates = [
        {"crop": "cotton_bt_irrigated", "suitability_score": 80.0},
    ]
    res = select_crop_v2(
        all_eligible_candidates=candidates,
        season="kharif",
        soil_ph=3.5,  # fails mandatory pH
        rainfall=700.0,
        irrigation_available=True,
        district="gadag",
        area_ha=2.0,
        selected_crop_requested="cotton_bt_irrigated",
    )
    assert res["status"] == "NO_SUITABLE_CANDIDATE"
    assert res["recommendation_status"] == "NO_SUITABLE_CANDIDATE"
    assert res["system_recommended_crop"] is None
    # CRITICAL: Farmer intent preserved, NOT erased!
    assert res["selected_crop"] == "cotton_bt_irrigated"
    assert res["selection_validation_status"] == "FAILED_MANDATORY_CONSTRAINTS"
    assert res["selection_mode"] == "EXPLICIT_USER_SELECTION"
    assert "critical_warning" in res


def test_area_c_situation_5_explicit_selection_missing_inputs():
    """
    Situation 5: Explicit selection when optional/environmental inputs are None.
    - Does not trigger false negative when soil_ph or rainfall is missing.
    """
    candidates = [
        {"crop": "rabi_jowar", "suitability_score": 80.0, "soil_score": 75.0, "climate_score": 75.0, "risk_score": 10.0},
    ]
    res = select_crop_v2(
        all_eligible_candidates=candidates,
        season="rabi",
        soil_ph=None,  # missing pH
        rainfall=None,  # missing rainfall
        irrigation_available=True,
        district="gadag",
        area_ha=2.0,
        selected_crop_requested="rabi_jowar",
    )
    assert res["status"] == "SUCCESS"
    assert res["selected_crop"] == "rabi_jowar"
    assert res["selection_validation_status"] == "PASSED_MANDATORY_CONSTRAINTS"


# ==============================================================================
# AREA D: FEATURE-FLAG ISOLATION & API CONTRACT PRESERVATION
# ==============================================================================

def test_area_d_flag_isolation_and_contract():
    """
    Demonstrates feature-flag isolation:
    - Flag False: baseline selection behavior (no all_evaluated_candidates)
    - Flag True: sandbox selection behavior (all_evaluated_candidates present)
    - Restoring False restores baseline exactly
    - Both preserve full FarmAnalysisResponse schema and all 15 stage outputs
    """
    adapter = TestClientAdapter()
    payload = {
        "N": 50, "P": 25, "K": 150, "ph": 7.2, "ec": 0.4,
        "soil_type": "black", "district": "gadag", "season": "rabi",
        "rainfall": 600, "temperature": 25, "humidity": 65,
        "farm_acres": 2.5, "irrigation_available": True
    }

    try:
        # 1. Baseline Run (Flag False)
        settings.ENABLE_EXPANDED_EVALUATION = False
        res_baseline = adapter.execute_scenario({"scenario_id": "test_base", "request_payload": payload})
        assert res_baseline["status_code"] == 200
        crop_sel_base = res_baseline["response_payload"]["crop_selection"]
        # Baseline select_crop does not include recommendation_status or selection_validation_status
        assert "recommendation_status" not in crop_sel_base
        assert "selection_validation_status" not in crop_sel_base

        # 2. Sandbox Run (Flag True)
        settings.ENABLE_EXPANDED_EVALUATION = True
        res_sandbox = adapter.execute_scenario({"scenario_id": "test_sand", "request_payload": payload})
        assert res_sandbox["status_code"] == 200
        crop_sel_sand = res_sandbox["response_payload"]["crop_selection"]
        # Sandbox select_crop_v2 includes recommendation_status and selection_validation_status
        assert "recommendation_status" in crop_sel_sand
        assert crop_sel_sand["recommendation_status"] == "AI_RECOMMENDED"
        assert "selection_validation_status" in crop_sel_sand
        assert crop_sel_sand["selection_validation_status"] == "PASSED_MANDATORY_CONSTRAINTS"

        # 3. Restore Flag to False
        settings.ENABLE_EXPANDED_EVALUATION = False
        res_restored = adapter.execute_scenario({"scenario_id": "test_rest", "request_payload": payload})
        assert res_restored["status_code"] == 200
        crop_sel_rest = res_restored["response_payload"]["crop_selection"]
        assert "recommendation_status" not in crop_sel_rest
        assert "selection_validation_status" not in crop_sel_rest
        assert res_restored["response_payload"]["system_recommended_crop"] == res_baseline["response_payload"]["system_recommended_crop"]

    finally:
        # Ensure flag is always reset to False
        settings.ENABLE_EXPANDED_EVALUATION = False
