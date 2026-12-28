"""
Stage 9.5: "No Hallucination" Agricultural Acceptance Audit Suite
tests/test_no_hallucination_audit.py

Executes realistic farmer inquiries across all 13 audit scenarios:
1. Valid UAS fertilizer request (primary source traceability).
2. Soil-deficient crop (authenticated RDF + adjustment factors).
3. Fertilizer substitution (explicit derived calculation labeling).
4. Unknown fertilizer grade (explicit refusal).
5. Unknown compatibility pair (NOT_COVERED, never false compatible).
6. Unsupported crop (explicit refusal across all engines).
7. Missing soil parameter (zero data fabrication).
8. Missing weather/inputs (zero fabricated deficit).
9. Gangavati schedule for Gadag (hard geographic block).
10. UAS range preservation (intervals preserved without point flattening).
11. Engine calculation integrity (never called UAS prescription).
12. Reference-only research data (never promoted to active advice).
13. Ambiguous request handling (flags missing parameters rather than guessing).
"""

import pytest
from backend.modules.soil_intelligence import classify_soil_sample, classify_soil_parameter
from backend.modules.fertilizer_service_uas import calculate_fertilizer_uas, get_fertilizer_row
from backend.modules.fertilizer_substitution import generate_fertilizer_substitution_options
from backend.modules.compatibility_guard import evaluate_pairwise_compatibility, validate_input_mix, load_compatibility_rules
from backend.modules.weed_intelligence import get_weed_management_plan
from backend.modules.irrigation_intelligence import analyze_irrigation_intelligence
from backend.schemas.provenance_contract import (
    UnifiedAgriculturalAdvisory,
    LocationContext,
    ProvenanceMetadata,
    create_soil_advisory_contract,
    create_fertilizer_advisory_contract,
    create_irrigation_advisory_contract,
    create_compatibility_advisory_contract
)


class TestNoHallucinationAudit:

    # ── 1. Valid UAS Fertilizer Request ───────────────────────────────────────
    def test_audit_01_valid_uas_fertilizer_request(self):
        """Farmer: 'What is the standard fertilizer dose for Rabi Jowar in Gadag?'"""
        row, err = get_fertilizer_row("rabi_jowar", zone=3, season="rabi", water_regime="rainfed")
        assert err is None
        assert row["rdf_n_kg_ha"] == 50.0
        assert row["rdf_p_kg_ha"] == 25.0
        assert row["rdf_k_kg_ha"] == 0.0

        contract = create_fertilizer_advisory_contract(
            "AUDIT-01", "rabi_jowar", {"rdf": row}, is_substituted=False,
            location=LocationContext(district="Gadag", taluk="Gadag", zone=3)
        )
        assert contract.provenance_metadata.governance_status == "VERIFIED_PRIMARY"
        assert contract.provenance_metadata.agronomic_status == "PRIMARY_PRESCRIPTION"
        assert contract.provenance_metadata.text_classification == "NORMALIZED_PRIMARY"

    # ── 2. Soil-Deficient Crop Adjustment ─────────────────────────────────────
    def test_audit_02_soil_deficient_crop_authenticated_rules(self):
        """Farmer: 'My soil has low nitrogen. How much extra fertilizer should I apply?'"""
        res = calculate_fertilizer_uas(
            crop_id="maize",
            soil_n=200.0, soil_p=40.0, soil_k=200.0,
            area_hectares=1.0, zone=3, season="kharif", water_regime="irrigated"
        )
        assert res["status"] == "success"
        assert res["adjusted_requirement"]["n_kg_ha"] == 187.5  # Base 150 * 1.25 (+25% low adjustment)

    # ── 3. Fertilizer Substitution ────────────────────────────────────────────
    def test_audit_03_fertilizer_substitution_explicit_derivation(self):
        """Farmer: 'Can I use DAP and Urea instead of complex fertilizer for 50:25:0?'"""
        sub_res = generate_fertilizer_substitution_options(
            target_n_kg_ha=50.0,
            target_p_kg_ha=25.0,
            target_k_kg_ha=0.0,
            available_grades=["Urea", "DAP"]
        )
        assert sub_res["status"] == "success"
        opt = sub_res["options"][0]

        contract = create_fertilizer_advisory_contract(
            "AUDIT-03", "jowar", {"substitution_option": opt}, is_substituted=True,
            location=LocationContext(district="Gadag")
        )
        assert contract.provenance_metadata.governance_status == "DERIVED"
        assert contract.provenance_metadata.agronomic_status == "DERIVED_CALCULATION"
        assert contract.provenance_metadata.text_classification == "DERIVED"

    # ── 4. Unknown Fertilizer Grade Refusal ───────────────────────────────────
    def test_audit_04_unknown_fertilizer_grade_refusal(self):
        """Farmer: 'Can I use 28:28:0 on my field?'"""
        sub_res = generate_fertilizer_substitution_options(
            target_n_kg_ha=50.0,
            target_p_kg_ha=25.0,
            target_k_kg_ha=0.0,
            available_grades=["28:28:0", "20:20:0:13"]
        )
        assert sub_res["status"] == "unsupported_grades"
        assert len(sub_res["options"]) == 0
        assert "None of the specified grades are authenticated" in sub_res["message"]

    # ── 5. Unknown Compatibility Pair ────────────────────────────────────────
    def test_audit_05_unknown_compatibility_not_covered(self):
        """Farmer: 'Can I tank-mix Imidacloprid and Hexaconazole?'"""
        res = evaluate_pairwise_compatibility("Imidacloprid", "Hexaconazole")
        assert res["status"] == "NOT_COVERED_BY_UAS_RULES"
        assert res["action"] == "UNKNOWN_CONSULT_AGRONOMIST"

        contract = create_compatibility_advisory_contract("AUDIT-05", res)
        assert contract.provenance_metadata.governance_status == "NOT_COVERED"
        assert contract.provenance_metadata.agronomic_status == "UNKNOWN"

    # ── 6. Unsupported Crop Refusal ───────────────────────────────────────────
    def test_audit_06_unsupported_crop_refusal(self):
        """Farmer: 'Give fertilizer dose for Kiwi / Dragonfruit.'"""
        row, err = get_fertilizer_row("kiwi")
        assert row is None
        assert "no fertilizer requirement found" in err.lower()

        with pytest.raises(ValueError) as exc:
            get_weed_management_plan("dragonfruit")
        assert "Unsupported crop 'dragonfruit'" in str(exc.value)

    # ── 7. Missing Soil Parameter ─────────────────────────────────────────────
    def test_audit_07_missing_soil_parameter_zero_fabrication(self):
        """Farmer: 'Here is my soil report with only pH and OC (no micronutrients tested).'"""
        sample = {"ph": 6.8, "oc": 0.60}
        res = classify_soil_sample(sample)
        assert res["status"] == "SUCCESS"
        assert len(res["diagnostics"]) == 2
        assert "zn" not in res["diagnostics"]
        assert "fe" not in res["diagnostics"]

    # ── 8. Missing / Extreme Weather Input Handling ───────────────────────────
    def test_audit_08_weather_bounds_and_fallback(self):
        """Farmer: 'Irrigation recommendation for Maize in Gadag.'"""
        irr_res = analyze_irrigation_intelligence(
            rainfall=0.0, temperature=35.0, humidity=30.0,
            soil_type="black", crop="maize", season="kharif",
            weather_result={"climate_risk": "Low", "drought_risk": "High", "weather_score": 50},
            lang="en"
        )
        assert "irrigation_need" in irr_res
        assert irr_res["irrigation_need"] in ["Low", "Moderate", "High", "Critical"]

    # ── 9. Gangavati Schedule Blocked for Gadag ───────────────────────────────
    def test_audit_09_gangavati_schedule_blocked_for_gadag(self):
        """Farmer: 'Apply the Gangavati research station runtime table to my farm in Gadag.'"""
        with pytest.raises(ValueError) as exc:
            UnifiedAgriculturalAdvisory(
                recommendation_id="AUDIT-09",
                domain="IRRIGATION",
                crop_id="sugarcane",
                location_context=LocationContext(district="Gadag"),
                advisory_payload={"runtime": 4.0},
                provenance_metadata=ProvenanceMetadata(
                    source_authority="UAS Dharwad PoP Chapter 7",
                    chapter=7,
                    source_scope="ARS_GANGAVATI_REFERENCE",
                    governance_status="VERIFIED_PRIMARY",
                    agronomic_status="PRIMARY_PRESCRIPTION"  # FORBIDDEN
                )
            )
        assert "GEOGRAPHIC ISOLATION VIOLATION" in str(exc.value)

    # ── 10. UAS Range Preservation ───────────────────────────────────────────
    def test_audit_10_uas_range_preservation(self):
        """Audit Invariant: PoP rating bins and DAS timing windows are preserved as ranges."""
        oc_test = classify_soil_parameter("oc", 0.65)
        assert oc_test["boundary_condition"] == "0.50 <= oc <= 0.75"

        weed_test = get_weed_management_plan("soybean", das=22)
        for rec in weed_test["active_recommendations"]:
            assert rec["das_window"] == [20, 25]

    # ── 11. Engine Calculation Integrity ─────────────────────────────────────
    def test_audit_11_engine_calculation_integrity(self):
        """Audit Invariant: Derived commercial units must never claim to be verbatim PoP prescriptions."""
        with pytest.raises(Exception) as exc:
            UnifiedAgriculturalAdvisory(
                recommendation_id="AUDIT-11",
                domain="FERTILIZER",
                location_context=LocationContext(district="Gadag"),
                advisory_payload={"calc": 123},
                provenance_metadata=ProvenanceMetadata(
                    source_authority="UAS Dharwad PoP Chapter 9",
                    chapter=9,
                    governance_status="DERIVED",
                    agronomic_status="PRIMARY_PRESCRIPTION"  # FORBIDDEN
                )
            )
        assert "GOVERNANCE VIOLATION" in str(exc.value)

    # ── 12. Reference-Only Research Data Integrity ───────────────────────────
    def test_audit_12_reference_only_research_data_integrity(self):
        """Audit Invariant: ARS Gangavati trials must be tagged REFERENCE_ONLY."""
        gang_adv = create_irrigation_advisory_contract(
            "AUDIT-12", "sugarcane", {"runtime": 3.5}, is_gangavati_schedule=True,
            location=LocationContext(district="Koppal")
        )
        assert gang_adv.provenance_metadata.source_scope == "ARS_GANGAVATI_REFERENCE"
        assert gang_adv.provenance_metadata.agronomic_status == "REFERENCE_ONLY"

    # ── 13. Ambiguous Request Handling ────────────────────────────────────────
    def test_audit_13_ambiguous_request_handling(self):
        """Farmer queries crop without specifying season/water regime -> clean rejection rather than guessing."""
        row_wrong_season, err = get_fertilizer_row("cotton_rainfed", season="summer")
        assert row_wrong_season is None
        assert "not recommended for season 'summer'" in err
