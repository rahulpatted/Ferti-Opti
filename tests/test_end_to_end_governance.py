"""
Stage 9.3: End-to-End User Journey & Provenance Traceability Test Suite
tests/test_end_to_end_governance.py

Validates:
1. Journey A: Soil Sample -> Chapter 8 Classification -> Stage 7 Soil-Test RDF ->
   Chapter 9 Substitution -> Chapter 11 Compatibility Guard -> Unified Provenance Contract.
2. Journey B: Gadag Local Weather -> Dynamic ET0 -> Crop Kc -> Soil AWC ->
   Stage 8 Irrigation Deficit -> Unified Provenance Contract.
3. Hard Geographic Isolation Invariant: ARS Gangavati empirical reference data is never
   promoted or used as a fallback for Gadag active irrigation prescriptions.
4. Traceability Chain Invariant: Multi-tier provenance (PRIMARY vs DERIVED vs ENGINE)
   survives every step of the pipeline.
5. Incomplete / Unsupported Input Refusal Guards (zero hallucination / zero invented defaults).
"""

import pytest
from backend.modules.soil_intelligence import classify_soil_sample
from backend.modules.fertilizer_service_uas import calculate_fertilizer_uas, get_fertilizer_row
from backend.modules.fertilizer_substitution import generate_fertilizer_substitution_options
from backend.modules.compatibility_guard import validate_input_mix, evaluate_pairwise_compatibility
from backend.modules.irrigation_intelligence import analyze_irrigation_intelligence
from backend.schemas.provenance_contract import (
    UnifiedAgriculturalAdvisory,
    LocationContext,
    create_soil_advisory_contract,
    create_fertilizer_advisory_contract,
    create_irrigation_advisory_contract,
    create_compatibility_advisory_contract
)


# ===========================================================================
# Journey A: Soil -> Diagnostic -> RDF -> Substitution -> Compatibility
# ===========================================================================

def test_journey_a_soil_to_fertilizer_complete_pipeline():
    """
    Validates complete Journey A:
    Soil Test -> Chapter 8 Diagnostic -> UAS RDF -> Chapter 9 Substitution -> Compatibility Guard
    """
    loc = LocationContext(district="Gadag", taluk="Shirahatti", zone=3)
    
    # 1. Soil Sample Input
    soil_sample = {
        "ph": 7.4,
        "ec": 0.6,
        "oc": 0.42,          # LOW (< 0.50) -> should increase N by +25%
        "n": 240.0,          # LOW (< 280 kg/ha)
        "p2o5": 30.0,        # MEDIUM [22.5, 55.0]
        "k2o": 350.0,        # HIGH (> 300 kg/ha) -> should decrease K by -25%
        "s": 15.0,           # DEFICIENT (< 20 kg/ha)
        "zn": 0.45           # DEFICIENT (< 0.60 ppm)
    }

    # 2. Chapter 8 Soil Health Classification
    soil_diag = classify_soil_sample(soil_sample, area_unit="ha")
    assert soil_diag["status"] == "SUCCESS"
    assert soil_diag["diagnostics"]["oc"]["rating"] == "LOW"
    assert soil_diag["diagnostics"]["n"]["rating"] == "LOW"
    assert soil_diag["diagnostics"]["p2o5"]["rating"] == "MEDIUM"
    assert soil_diag["diagnostics"]["k2o"]["rating"] == "HIGH"
    assert soil_diag["diagnostics"]["zn"]["rating"] == "DEFICIENT"

    soil_contract = create_soil_advisory_contract("JOURNEY-A-SOIL-01", soil_diag, location=loc)
    assert soil_contract.provenance_metadata.governance_status == "VERIFIED_PRIMARY"
    assert soil_contract.provenance_metadata.agronomic_status == "PRIMARY_PRESCRIPTION"

    # 3. Stage 7 UAS Soil-Test Based Fertilizer Recommendation
    fert_rec = calculate_fertilizer_uas(
        crop_id="maize",
        soil_n=soil_sample["n"],
        soil_p=soil_sample["p2o5"],
        soil_k=soil_sample["k2o"],
        soil_oc=soil_sample["oc"],
        soil_ph=soil_sample["ph"],
        soil_zn=soil_sample["zn"],
        soil_s=soil_sample["s"],
        area_hectares=1.0,
        zone=3,
        season="kharif",
        water_regime="irrigated"
    )
    assert fert_rec["status"] == "success"
    npk_adj = fert_rec["adjusted_requirement"]
    
    # Base Maize Irrigated RDF is 150:75:40. With Low N (+25%), Med P (0%), High K (-25%):
    # N: 150 * 1.25 = 187.5; P2O5: 75 * 1.0 = 75.0; K2O: 40.0 * 0.75 = 30.0
    assert npk_adj["n_kg_ha"] == 187.5
    assert npk_adj["p_kg_ha"] == 75.0
    assert npk_adj["k_kg_ha"] == 30.0

    # 4. Chapter 9 Commercial Fertilizer Substitution
    available_grades = ["Urea", "DAP", "MOP"]
    sub_res = generate_fertilizer_substitution_options(
        target_n_kg_ha=npk_adj["n_kg_ha"],
        target_p_kg_ha=npk_adj["p_kg_ha"],
        target_k_kg_ha=npk_adj["k_kg_ha"],
        available_grades=available_grades
    )
    
    assert sub_res["status"] == "success"
    assert len(sub_res["options"]) >= 1
    best_combo = sub_res["options"][0]
    fertilizers_selected = [b["grade"] for b in best_combo["fertilizers"]]
    assert "DAP" in fertilizers_selected or "Urea" in fertilizers_selected

    # 5. Chapter 11 Cross-Input Compatibility Check
    # Add micronutrient ZnSO4 to candidate field mix
    field_mix = fertilizers_selected + ["ZnSO4"]
    compat_report = validate_input_mix(field_mix)
    
    # Must identify ZnSO4 + DAP incompatibility and enforce BLOCK_DIRECT_MIX
    assert compat_report["verdict"] == "BLOCK_DIRECT_MIX"
    assert compat_report["prohibitions_count"] >= 1
    assert any(p["interaction_id"] == "znso4_with_phosphatic_fertilizers" for p in compat_report["prohibitions"])

    # 6. Unified Provenance Contract Output for Substituted Fertilizer Plan
    fert_contract = create_fertilizer_advisory_contract(
        "JOURNEY-A-FERT-01",
        crop_id="maize",
        fertilizer_payload={"adjusted_npk": npk_adj, "substitution": best_combo, "compatibility": compat_report},
        is_substituted=True,
        location=loc
    )

    # Invariant Verification: Substituted combination must be marked DERIVED, NEVER PRIMARY_PRESCRIPTION
    assert fert_contract.provenance_metadata.governance_status == "DERIVED"
    assert fert_contract.provenance_metadata.agronomic_status == "DERIVED_CALCULATION"
    assert fert_contract.provenance_metadata.text_classification == "DERIVED"
    assert len(fert_contract.provenance_metadata.derived_calculations) >= 1
    assert "UAS Dharwad Chapter 1/7 base NPK RDF" in fert_contract.provenance_metadata.primary_facts[0]


# ===========================================================================
# Journey B: Gadag Weather -> Stage 8 Dynamic ETc Irrigation
# ===========================================================================

def test_journey_b_gadag_dynamic_irrigation_pipeline():
    """
    Validates complete Journey B:
    Gadag Weather -> Stage-wise Water Balance -> Soil Retention -> Unified Provenance Contract
    """
    loc = LocationContext(district="Gadag", taluk="Ron", zone=3)
    
    # 1. Stage 8 Dynamic Irrigation Calculation for Maize in Gadag
    irr_rec = analyze_irrigation_intelligence(
        rainfall=250.0,
        temperature=32.0,
        humidity=48.0,
        soil_type="black",
        crop="maize",
        season="kharif",
        weather_result={"climate_risk": "Low", "drought_risk": "Moderate", "weather_score": 75},
        lang="en"
    )
    assert "irrigation_need" in irr_rec
    assert "irrigation_frequency" in irr_rec
    assert "irrigation_advisory" in irr_rec
    assert isinstance(irr_rec["irrigation_advisory"], list)
    
    # 2. Unified Provenance Contract Output for Gadag Dynamic Irrigation
    irr_contract = create_irrigation_advisory_contract(
        "JOURNEY-B-IRR-01",
        crop_id="maize",
        irrigation_payload=irr_rec,
        is_gangavati_schedule=False,
        location=loc
    )

    # Invariant Verification: GADAG_ACTIVE_ENGINE must be DERIVED from dynamic weather model
    assert irr_contract.provenance_metadata.source_scope == "GADAG_ACTIVE_ENGINE"
    assert irr_contract.provenance_metadata.governance_status == "DERIVED"
    assert irr_contract.provenance_metadata.agronomic_status == "DERIVED_CALCULATION"
    assert "Daily ET0 via Penman-Monteith" in irr_contract.provenance_metadata.derived_calculations[0]


# ===========================================================================
# Hard Invariant & Refusal Guard Tests
# ===========================================================================

def test_hard_invariant_gangavati_schedule_blocked_for_gadag():
    """
    HARD INVARIANT: ARS Gangavati empirical schedules cannot be emitted as PRIMARY_PRESCRIPTION for Gadag.
    """
    gangavati_table_payload = {
        "crop": "sugarcane",
        "station": "ARS_Gangavati",
        "month": "March",
        "empirical_runtime_hours_day": 4.5
    }

    # Attempting to tag Gangavati table as PRIMARY_PRESCRIPTION for Gadag MUST raise ValueError
    with pytest.raises(ValueError) as excinfo:
        UnifiedAgriculturalAdvisory(
            recommendation_id="ILLEGAL-GANGAVATI-PROMOTION",
            domain="IRRIGATION",
            crop_id="sugarcane",
            location_context=LocationContext(district="Gadag"),
            advisory_payload=gangavati_table_payload,
            provenance_metadata={
                "source_authority": "UAS Dharwad PoP Chapter 7",
                "chapter": 7,
                "source_scope": "ARS_GANGAVATI_REFERENCE",
                "governance_status": "VERIFIED_PRIMARY",
                "agronomic_status": "PRIMARY_PRESCRIPTION"  # ILLEGAL
            }
        )
    assert "GEOGRAPHIC ISOLATION VIOLATION" in str(excinfo.value)


def test_hard_invariant_unauthorized_fertilizer_grade_rejected():
    """
    HARD INVARIANT: Grades outside the Chapter 9 whitelist (e.g. 20:20:0:13) are strictly rejected.
    """
    res = generate_fertilizer_substitution_options(
        target_n_kg_ha=50.0,
        target_p_kg_ha=25.0,
        target_k_kg_ha=0.0,
        available_grades=["20:20:0:13", "28:28:0"]
    )
    assert res["status"] == "unsupported_grades"
    assert len(res["options"]) == 0
    assert "None of the specified grades are authenticated" in res["message"]


def test_hard_invariant_unsupported_crop_rejection():
    """
    HARD INVARIANT: Queries for unsupported crops (e.g. dragonfruit) reject with error message.
    """
    row, err = get_fertilizer_row("dragonfruit")
    assert row is None
    assert "no fertilizer requirement found" in err.lower() or "not found" in err.lower()


def test_hard_invariant_unknown_compatibility_not_falsely_approved():
    """
    HARD INVARIANT: Unlisted chemical pairs return NOT_COVERED_BY_UAS_RULES rather than COMPATIBLE.
    """
    res = evaluate_pairwise_compatibility("Carbendazim", "Pendimethalin")
    assert res["status"] == "NOT_COVERED_BY_UAS_RULES"
    assert res["action"] == "UNKNOWN_CONSULT_AGRONOMIST"
    
    contract = create_compatibility_advisory_contract("TEST-UNKNOWN-01", res)
    assert contract.provenance_metadata.governance_status == "NOT_COVERED"
    assert contract.provenance_metadata.agronomic_status == "UNKNOWN"
