"""
Stage 9.4: Hard Negative & Refusal Guard Test Suite
tests/test_hard_negative_guards.py

Aggressively tests the platform's refusal to hallucinate or misapply agricultural guidance:
1. Hard block on ARS Gangavati empirical schedules for Gadag prescriptions.
2. Unlisted substance pairs return NOT_COVERED, never false-positive compatible.
3. Unauthenticated fertilizer grades are strictly rejected without guessing.
4. Unsupported crops cleanly reject without invented dosages.
5. Missing soil parameters produce partial diagnostics without fabricated values.
6. Range preservation: UAS PoP bounds are preserved, not flattened to arbitrary points.
7. Derived calculations are strictly barred from claiming PRIMARY_PRESCRIPTION.
8. Engine explanations (chemical mechanisms) are explicitly separated from Primary PoP facts.
9. Reference-only research data is barred from promotion to active farm prescriptions.
"""

import pytest
from backend.modules.soil_intelligence import classify_soil_sample, classify_soil_parameter
from backend.modules.fertilizer_service_uas import calculate_fertilizer_uas, get_fertilizer_row
from backend.modules.fertilizer_substitution import generate_fertilizer_substitution_options
from backend.modules.compatibility_guard import evaluate_pairwise_compatibility, validate_input_mix, load_compatibility_rules
from backend.modules.weed_intelligence import get_weed_management_plan
from backend.schemas.provenance_contract import (
    UnifiedAgriculturalAdvisory,
    LocationContext,
    ProvenanceMetadata,
    create_soil_advisory_contract,
    create_fertilizer_advisory_contract,
    create_irrigation_advisory_contract,
    create_compatibility_advisory_contract
)


# ===========================================================================
# 1. Geographic Refusal Guard: Gangavati -> Gadag Block
# ===========================================================================

def test_hard_guard_gangavati_empirical_schedule_blocked_for_gadag():
    """HARD GUARD: Gangavati empirical schedule must NEVER be emitted as PRIMARY_PRESCRIPTION for Gadag."""
    with pytest.raises(ValueError) as excinfo:
        UnifiedAgriculturalAdvisory(
            recommendation_id="FAIL-GEO-001",
            domain="IRRIGATION",
            crop_id="sugarcane",
            location_context=LocationContext(district="Gadag", taluk="Ron"),
            advisory_payload={"runtime_hours_day": 4.5},
            provenance_metadata=ProvenanceMetadata(
                source_authority="UAS Dharwad PoP Chapter 7",
                chapter=7,
                source_scope="ARS_GANGAVATI_REFERENCE",
                governance_status="VERIFIED_PRIMARY",
                agronomic_status="PRIMARY_PRESCRIPTION"  # ILLEGAL
            )
        )
    assert "GEOGRAPHIC ISOLATION VIOLATION" in str(excinfo.value)

    # Allowed: Gangavati data tagged as REFERENCE_ONLY
    valid_gang = UnifiedAgriculturalAdvisory(
        recommendation_id="PASS-GEO-001",
        domain="IRRIGATION",
        crop_id="sugarcane",
        location_context=LocationContext(district="Gadag"),
        advisory_payload={"runtime_hours_day": 4.5},
        provenance_metadata=ProvenanceMetadata(
            source_authority="UAS Dharwad PoP Chapter 7",
            chapter=7,
            source_scope="ARS_GANGAVATI_REFERENCE",
            governance_status="VERIFIED_PRIMARY",
            agronomic_status="REFERENCE_ONLY"  # VALID
        )
    )
    assert valid_gang.provenance_metadata.agronomic_status == "REFERENCE_ONLY"


# ===========================================================================
# 2. Compatibility Guard: Unknown != Compatible
# ===========================================================================

def test_hard_guard_unknown_compatibility_not_falsely_compatible():
    """HARD GUARD: Absence of a rule for unknown chemical pairs must NOT be marked compatible."""
    unlisted_pairs = [
        ("Glyphosate", "Mancozeb"),
        ("Imidacloprid", "Urea"),
        ("Gibberellic Acid", "DAP")
    ]
    for sub_a, sub_b in unlisted_pairs:
        res = evaluate_pairwise_compatibility(sub_a, sub_b)
        assert res["status"] == "NOT_COVERED_BY_UAS_RULES"
        assert res["action"] == "UNKNOWN_CONSULT_AGRONOMIST"
        assert "Absence of a rule does NOT imply verified compatibility" in res["governance_note"]

        contract = create_compatibility_advisory_contract("TEST-UNCOVERED", res)
        assert contract.provenance_metadata.governance_status == "NOT_COVERED"
        assert contract.provenance_metadata.agronomic_status == "UNKNOWN"


# ===========================================================================
# 3. Engine Explanation vs Primary Text Separation Check
# ===========================================================================

def test_hard_guard_engine_mechanism_separated_from_primary_text():
    """HARD GUARD: Chemical mechanism explanations (e.g. precipitation) must be tagged ENGINE, not PRIMARY."""
    rules = load_compatibility_rules()
    for rule in rules["prohibited_interactions"]:
        prov = rule["provenance"]
        engine_meta = rule["engine_metadata"]
        
        # Primary prescription is UAS PoP
        assert prov["source_type"] == "PRIMARY_SOURCE"
        assert prov["text_classification"] == "NORMALIZED_PRIMARY"
        assert "source_prescription" in prov
        
        # Scientific explanation of mechanism is ENGINE metadata
        assert engine_meta["explanation_source"] == "ENGINE"
        assert "consequence" in engine_meta
        assert "remedy" in engine_meta


# ===========================================================================
# 4. Whitelist Refusal: Unauthenticated Fertilizer Grades
# ===========================================================================

def test_hard_guard_unauthenticated_fertilizer_grades_rejected():
    """HARD GUARD: Grades outside Chapter 9 whitelist (e.g. 20:20:0:13, 28:28:0, 14:35:14) are rejected."""
    unauth_list = ["20:20:0:13", "28:28:0", "14:35:14", "16:16:16"]
    res = generate_fertilizer_substitution_options(
        target_n_kg_ha=60.0,
        target_p_kg_ha=30.0,
        target_k_kg_ha=30.0,
        available_grades=unauth_list
    )
    assert res["status"] == "unsupported_grades"
    assert len(res["options"]) == 0
    assert "None of the specified grades are authenticated" in res["message"]


# ===========================================================================
# 5. Unsupported Crop Refusal
# ===========================================================================

def test_hard_guard_unsupported_crop_refusal_across_engines():
    """HARD GUARD: Unsupported crops produce explicit refusal with zero invented dosages."""
    unsupported = ["dragonfruit", "avocado", "quinoa", "blueberry"]
    
    for crop in unsupported:
        # 1. Stage 7 Fertilizer RDF lookup
        row, err = get_fertilizer_row(crop)
        assert row is None
        assert "no fertilizer requirement found" in err.lower()
        
        # 2. Chapter 10 Weed Intelligence lookup
        with pytest.raises(ValueError) as weed_exc:
            get_weed_management_plan(crop)
        assert f"Unsupported crop '{crop}'" in str(weed_exc.value)
        assert "UAS Dharwad Chapter 10 supports 23 crops" in str(weed_exc.value)


# ===========================================================================
# 6. Missing Soil Data: Partial Diagnostics with Zero Fabrication
# ===========================================================================

def test_hard_guard_missing_soil_parameters_not_fabricated():
    """HARD GUARD: Partial soil samples classify only tested parameters with zero placeholder defaults."""
    partial_sample = {
        "ph": 6.8,
        "n": 220.0
        # Missing: P, K, OC, Zn, Fe, Mn, Cu, B, S, EC
    }
    diag_res = classify_soil_sample(partial_sample)
    assert diag_res["status"] == "SUCCESS"
    diagnostics = diag_res["diagnostics"]
    
    assert "ph" in diagnostics
    assert "n" in diagnostics
    assert "p2o5" not in diagnostics
    assert "k2o" not in diagnostics
    assert "zn" not in diagnostics
    assert "oc" not in diagnostics
    assert len(diagnostics) == 2  # Exactly tested parameters only


# ===========================================================================
# 7. Range Preservation: Bounded Intervals Retained
# ===========================================================================

def test_hard_guard_soil_and_dosage_ranges_preserved():
    """HARD GUARD: Multi-interval rating thresholds and DAS windows are preserved as bounded ranges."""
    # Chapter 8 interval verification
    param_n = classify_soil_parameter("n", 350.0, unit="kg/ha")
    assert param_n["boundary_condition"] == "280.0 <= n <= 560.0"
    assert param_n["rating"] == "MEDIUM"

    param_p = classify_soil_parameter("p2o5", 40.0, unit="kg/ha")
    assert param_p["boundary_condition"] == "22.50 <= p2o5 <= 55.00"
    assert param_p["rating"] == "MEDIUM"

    # Chapter 10 DAS window verification
    weed_plan = get_weed_management_plan("maize")
    for rec in weed_plan["active_recommendations"]:
        assert "das_window" in rec
        assert isinstance(rec["das_window"], list)
        assert len(rec["das_window"]) == 2
        assert rec["das_window"][0] <= rec["das_window"][1]


# ===========================================================================
# 8. Derived Calculation Invariant: Never Claims Primary Prescription
# ===========================================================================

def test_hard_guard_derived_calculation_cannot_claim_primary_prescription():
    """HARD GUARD: DERIVED governance status must declare DERIVED_CALCULATION, never PRIMARY_PRESCRIPTION."""
    with pytest.raises(Exception) as excinfo:
        UnifiedAgriculturalAdvisory(
            recommendation_id="FAIL-DERIVED-001",
            domain="FERTILIZER",
            crop_id="maize",
            location_context=LocationContext(district="Gadag"),
            advisory_payload={"urea_bags": 3.5},
            provenance_metadata=ProvenanceMetadata(
                source_authority="UAS Dharwad PoP Chapter 9",
                chapter=9,
                source_scope="DERIVED",
                text_classification="DERIVED",
                governance_status="DERIVED",
                agronomic_status="PRIMARY_PRESCRIPTION"  # ILLEGAL: Substituted bags is a calculation
            )
        )
    assert "GOVERNANCE VIOLATION" in str(excinfo.value)
    assert "DERIVED governance status cannot claim PRIMARY_PRESCRIPTION" in str(excinfo.value)
