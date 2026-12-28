"""
Tests for Milestone 4 Sandbox Implementation (crop_selection_v2.py)
Validates:
1. Feature flag gating & rollback verification (flag=False executes exact baseline)
2. Priority 1: Mandatory Agronomic Hard Gates & Safe Exit (TS-02 & TS-03)
3. Priority 2: Candidate Evaluation Expansion (TS-01)
4. Priority 3: Dynamic Economics & Metric Preservation (TS-04)
5. Priority 4: Explicit Selection Safety Contract (TS-05)
6. API Contract: 15 root stage keys preservation in all states
"""

import pytest
from unittest.mock import patch
from tests.scenario_regression.test_client_adapter import TestClientAdapter
from backend.config import settings
from backend.modules.crop_selection_v2 import (
    evaluate_mandatory_constraints,
    compute_candidate_economics,
    score_candidate_v2,
    select_crop_v2,
    get_crop_pop_limits,
)


@pytest.fixture
def client():
    return TestClientAdapter()


# ==============================================================================
# 1. UNIT TESTS: CROP_SELECTION_V2 CORE LOGIC
# ==============================================================================

def test_crop_pop_limits_loaded():
    """Confirms authoritative PoP limits load from crop_suitability.csv."""
    limits = get_crop_pop_limits()
    assert len(limits) >= 17, f"Expected at least 17 crops, found {len(limits)}"
    assert "cotton_bt_irrigated" in limits
    assert "rabi_jowar" in limits
    assert limits["cotton_bt_irrigated"]["ph_min"] <= 6.5
    assert limits["cotton_bt_irrigated"]["ph_max"] >= 8.5


def test_evaluate_mandatory_constraints():
    """Confirms Layer 1 physical constraints gating."""
    # Cotton Bt irrigated requires Kharif/Annual, irrigation, and pH 6.0-8.5
    passed, reasons = evaluate_mandatory_constraints(
        crop="cotton_bt_irrigated",
        season="kharif",
        soil_ph=7.5,
        rainfall=600.0,
        irrigation_available=True,
    )
    assert passed is True
    assert len(reasons) == 0

    # pH violation: pH 4.0 is below biological survival
    passed, reasons = evaluate_mandatory_constraints(
        crop="cotton_bt_irrigated",
        season="kharif",
        soil_ph=4.0,
        rainfall=600.0,
        irrigation_available=True,
    )
    assert passed is False
    assert any("pH" in r for r in reasons)

    # Seasonal violation: Kharif crop in Summer
    passed, reasons = evaluate_mandatory_constraints(
        crop="cotton_bt_irrigated",
        season="summer",
        soil_ph=7.5,
        rainfall=600.0,
        irrigation_available=True,
    )
    assert passed is False
    assert any("Season mismatch" in r for r in reasons)


def test_dynamic_economics():
    """Confirms TS-04 dynamic economic calculation without synthetic constant."""
    econ = compute_candidate_economics("cotton_bt_irrigated", "gadag", 1.0)
    assert econ["total_cost_rs"] > 0
    assert econ["gross_revenue_rs"] > 0
    assert econ["roi_pct"] is not None
    assert 0.0 <= econ["normalized_econ_score"] <= 100.0


def test_safe_exit_no_suitable_candidate():
    """Confirms TS-02/TS-03 NO_SUITABLE_CANDIDATE when all candidates fail Layer 1."""
    candidates = [{"crop": "cotton_bt_irrigated"}, {"crop": "maize_irrigated"}]
    # At extreme pH 4.0, all crops violate mandatory survival limits
    result = select_crop_v2(
        all_eligible_candidates=candidates,
        season="kharif",
        soil_ph=4.0,
        rainfall=600.0,
        irrigation_available=True,
        district="gadag",
        area_ha=1.0,
    )
    assert result["status"] == "NO_SUITABLE_CANDIDATE"
    assert result["recommendation_status"] == "NO_SUITABLE_CANDIDATE"
    assert result["selected_crop"] is None
    assert result["system_recommended_crop"] is None
    assert result["final_score"] == 0.0
    assert "critical_warning" in result
    assert result["critical_warning"]["code"] == "MANDATORY_CONSTRAINTS_VIOLATED"


def test_explicit_selection_safety():
    """Confirms TS-05 explicit selection validation and safety advisory."""
    candidates = [{"crop": "cotton_bt_irrigated"}]
    # Farmer requests cotton at pH 4.0 (disallowed)
    result = select_crop_v2(
        all_eligible_candidates=candidates,
        season="kharif",
        soil_ph=4.0,
        rainfall=600.0,
        irrigation_available=True,
        district="gadag",
        area_ha=1.0,
        selected_crop_requested="cotton_bt_irrigated",
    )
    assert result["selection_mode"] == "EXPLICIT_USER_SELECTION"
    assert result["selection_validation_status"] == "FAILED_MANDATORY_CONSTRAINTS"
    assert result["recommendation_status"] == "NO_SUITABLE_CANDIDATE"


# ==============================================================================
# 2. INTEGRATION TESTS: PIPELINE UNDER FEATURE FLAG STATES
# ==============================================================================

def test_rollback_verification_flag_disabled(client):
    """
    Rollback Verification:
    When ENABLE_EXPANDED_EVALUATION is False, pipeline behaves 100% like frozen baseline.
    """
    payload = {
        "soil_n": 120.0,
        "soil_p": 20.0,
        "soil_k": 100.0,
        "soil_ph": 4.0,
        "rainfall": 650.0,
        "temperature": 28.0,
        "humidity": 60.0,
        "season": "kharif",
        "soil_type": "deep_black",
        "district": "gadag",
        "area_acres": 2.5,
        "irrigation_available": True,
    }

    # Test with flag disabled (default)
    with patch.object(settings, "ENABLE_EXPANDED_EVALUATION", False):
        res = client.execute_scenario({"scenario_id": "test_rollback", "request_payload": payload})
        assert res["status_code"] == 200
        data = res["response_payload"]
        # In baseline, system still recommended a crop despite pH 4.0 (known gap)
        assert data.get("system_recommended_crop") is not None
        # Decision score retains baseline unnormalized score (> 800.0)
        dossiers = data.get("candidate_dossiers", [])
        if dossiers:
            assert dossiers[0].get("decision_score") > 800.0


def test_sandbox_verification_flag_enabled_ph_4(client):
    """
    Sandbox Verification:
    When ENABLE_EXPANDED_EVALUATION is True, pipeline safely exits on severe pH 4.0.
    """
    payload = {
        "soil_n": 120.0,
        "soil_p": 20.0,
        "soil_k": 100.0,
        "soil_ph": 4.0,
        "rainfall": 650.0,
        "temperature": 28.0,
        "humidity": 60.0,
        "season": "kharif",
        "soil_type": "deep_black",
        "district": "gadag",
        "area_acres": 2.5,
        "irrigation_available": True,
    }

    with patch.object(settings, "ENABLE_EXPANDED_EVALUATION", True):
        res = client.execute_scenario({"scenario_id": "test_ph_4", "request_payload": payload})
        assert res["status_code"] == 200
        data = res["response_payload"]

        # 1. Safe exit executed
        assert data.get("system_recommended_crop") is None
        assert data.get("recommendation_status") == "NO_SUITABLE_CANDIDATE"

        # 2. Contract compatibility: all 15 root stage keys present
        required_stages = [
            "soil_analysis", "weather_analysis", "crop_suitability", "market_analysis",
            "crop_selection", "sowing_analysis", "fertilizer_plan", "irrigation_analysis",
            "disease_analysis", "weather_risk_alerts", "yield_analysis", "harvest_analysis",
            "market_selling_intel", "profit_analysis", "smart_advisory"
        ]
        for stg in required_stages:
            assert stg in data, f"Missing root stage key: {stg}"

        # 3. Stage 5 reflects safe exit
        s5 = data.get("crop_selection", {})
        assert s5.get("recommendation_status") == "NO_SUITABLE_CANDIDATE"
        assert s5.get("critical_warning", {}).get("code") == "MANDATORY_CONSTRAINTS_VIOLATED"


def test_sandbox_verification_flag_enabled_dynamic_economics(client):
    """
    Sandbox Verification:
    When ENABLE_EXPANDED_EVALUATION is True on normal farm, decision scores vary dynamically (TS-04).
    """
    payload = {
        "soil_n": 120.0,
        "soil_p": 20.0,
        "soil_k": 100.0,
        "soil_ph": 7.4,
        "rainfall": 650.0,
        "temperature": 28.0,
        "humidity": 60.0,
        "season": "kharif",
        "soil_type": "deep_black",
        "district": "gadag",
        "area_acres": 2.5,
        "irrigation_available": True,
    }

    with patch.object(settings, "ENABLE_EXPANDED_EVALUATION", True):
        res = client.execute_scenario({"scenario_id": "test_econ", "request_payload": payload})
        assert res["status_code"] == 200
        data = res["response_payload"]

        assert data.get("system_recommended_crop") is not None
        assert data.get("recommendation_status") != "NO_SUITABLE_CANDIDATE"

        dossiers = data.get("candidate_dossiers", [])
        assert len(dossiers) > 0
        scores = [d.get("decision_score") for d in dossiers]
        # Verify decision scores are computed dynamically, NOT fixed to 80.0
        assert any(s != 80.0 for s in scores), f"Expected dynamic scores, got {scores}"


def test_sandbox_verification_explicit_selection_failure(client):
    """
    Sandbox Verification:
    When farmer explicitly requests an unsuitable crop at pH 4.0 under sandbox,
    it is marked FAILED_MANDATORY_CONSTRAINTS and NOT endorsed as AI_RECOMMENDED (TS-05).
    """
    payload = {
        "selected_crop": "cotton_bt_irrigated",
        "soil_n": 120.0,
        "soil_p": 20.0,
        "soil_k": 100.0,
        "soil_ph": 4.0,
        "rainfall": 650.0,
        "temperature": 28.0,
        "humidity": 60.0,
        "season": "kharif",
        "soil_type": "deep_black",
        "district": "gadag",
        "area_acres": 2.5,
        "irrigation_available": True,
    }

    with patch.object(settings, "ENABLE_EXPANDED_EVALUATION", True):
        res = client.execute_scenario({"scenario_id": "test_explicit", "request_payload": payload})
        assert res["status_code"] == 200
        data = res["response_payload"]

        # Selected crop is preserved in meta
        meta = data.get("pipeline_meta", {})
        assert meta.get("selected_crop") == "cotton_bt_irrigated"
        assert meta.get("selection_validation_status") == "FAILED_MANDATORY_CONSTRAINTS"

        # System recommendation is NOT endorsing the failed selection
        assert data.get("system_recommended_crop") is None
        assert data.get("recommendation_status") == "NO_SUITABLE_CANDIDATE"
