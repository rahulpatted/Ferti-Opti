"""
Unit Tests for Unified Agricultural Provenance & Governance API Contract
tests/test_provenance_contract.py

Validates:
1. Schema parsing and validation across all 5 agricultural domains.
2. Enforcement of Geographic Isolation invariant (Gangavati cannot be PRIMARY_PRESCRIPTION for Gadag).
3. Separation of governance_status vs agronomic_status taxonomies.
4. Validation that NOT_COVERED cannot claim PRIMARY_PRESCRIPTION.
5. Invariant that DERIVED governance status mandates derived_calculations.
6. Verification of domain-specific contract builder helpers.
"""

import pytest
from backend.schemas.provenance_contract import (
    UnifiedAgriculturalAdvisory,
    ProvenanceMetadata,
    LocationContext,
    create_soil_advisory_contract,
    create_fertilizer_advisory_contract,
    create_weed_advisory_contract,
    create_compatibility_advisory_contract,
    create_irrigation_advisory_contract
)


def test_soil_advisory_contract_creation():
    """Validates Soil Health diagnostic contract wrapping."""
    payload = {"ph": {"rating": "NEUTRAL", "value": 7.0}}
    advisory = create_soil_advisory_contract("REC-SOIL-001", payload)
    
    assert advisory.domain == "SOIL"
    assert advisory.provenance_metadata.chapter == 8
    assert advisory.provenance_metadata.governance_status == "VERIFIED_PRIMARY"
    assert advisory.provenance_metadata.agronomic_status == "PRIMARY_PRESCRIPTION"
    assert advisory.provenance_metadata.source_scope == "GENERAL_UAS_GUIDANCE"


def test_fertilizer_primary_vs_substituted_contract():
    """Validates separation of primary RDF vs derived commercial substitution."""
    # Primary RDF
    primary_adv = create_fertilizer_advisory_contract(
        "REC-FERT-001", "maize", {"n_kg_ha": 150, "p2o5_kg_ha": 75}, is_substituted=False
    )
    assert primary_adv.provenance_metadata.governance_status == "VERIFIED_PRIMARY"
    assert primary_adv.provenance_metadata.agronomic_status == "PRIMARY_PRESCRIPTION"
    assert primary_adv.provenance_metadata.text_classification == "NORMALIZED_PRIMARY"

    # Substituted
    sub_adv = create_fertilizer_advisory_contract(
        "REC-FERT-002", "maize", {"dap_bags": 3, "urea_bags": 4}, is_substituted=True
    )
    assert sub_adv.provenance_metadata.governance_status == "DERIVED"
    assert sub_adv.provenance_metadata.agronomic_status == "DERIVED_CALCULATION"
    assert sub_adv.provenance_metadata.text_classification == "DERIVED"
    assert len(sub_adv.provenance_metadata.derived_calculations) >= 1


def test_weed_advisory_contract_creation():
    """Validates Weed Intelligence plan contract wrapping."""
    payload = {"active_recommendations": [{"herbicide": "Atrazine 50 WP"}]}
    advisory = create_weed_advisory_contract("REC-WEED-001", "maize", payload)
    
    assert advisory.domain == "WEED"
    assert advisory.crop_id == "maize"
    assert advisory.provenance_metadata.chapter == 10
    assert advisory.provenance_metadata.governance_status == "VERIFIED_PRIMARY"


def test_compatibility_advisory_contract_blocked_and_uncovered():
    """Validates Compatibility verdict contract wrapping."""
    # Blocked pair
    blocked_adv = create_compatibility_advisory_contract(
        "REC-COMPAT-001", {"verdict": "BLOCK_DIRECT_MIX", "status": "INCOMPATIBLE_INTERACTION_FOUND"}
    )
    assert blocked_adv.provenance_metadata.governance_status == "BLOCKED"
    assert blocked_adv.provenance_metadata.agronomic_status == "CONDITIONAL"

    # Uncovered pair (not covered by UAS rules)
    uncovered_adv = create_compatibility_advisory_contract(
        "REC-COMPAT-002", {"verdict": "NO_UAS_PROHIBITION_RECORDED", "status": "NOT_COVERED_BY_UAS_RULES"}
    )
    assert uncovered_adv.provenance_metadata.governance_status == "NOT_COVERED"
    assert uncovered_adv.provenance_metadata.agronomic_status == "UNKNOWN"


def test_irrigation_dynamic_gadag_vs_gangavati_reference():
    """Validates Dynamic Gadag scheduler vs ARS Gangavati reference schedule."""
    # Dynamic Gadag Engine
    gadag_adv = create_irrigation_advisory_contract(
        "REC-IRR-001", "maize", {"water_deficit_mm": 4.5}, is_gangavati_schedule=False
    )
    assert gadag_adv.provenance_metadata.source_scope == "GADAG_ACTIVE_ENGINE"
    assert gadag_adv.provenance_metadata.governance_status == "DERIVED"
    assert gadag_adv.provenance_metadata.agronomic_status == "DERIVED_CALCULATION"

    # Gangavati Reference Schedule
    gang_adv = create_irrigation_advisory_contract(
        "REC-IRR-002", "maize", {"runtime_hours_day": 3.0}, is_gangavati_schedule=True
    )
    assert gang_adv.provenance_metadata.source_scope == "ARS_GANGAVATI_REFERENCE"
    assert gang_adv.provenance_metadata.agronomic_status == "REFERENCE_ONLY"


def test_geographic_isolation_invariant_enforced():
    """HARD INVARIANT: ARS Gangavati schedule cannot be marked PRIMARY_PRESCRIPTION for Gadag."""
    with pytest.raises(ValueError) as excinfo:
        UnifiedAgriculturalAdvisory(
            recommendation_id="VIOLATION-001",
            domain="IRRIGATION",
            crop_id="maize",
            location_context=LocationContext(district="Gadag"),
            advisory_payload={"runtime_hours": 3.5},
            provenance_metadata=ProvenanceMetadata(
                source_authority="UAS Dharwad PoP Chapter 7",
                chapter=7,
                source_scope="ARS_GANGAVATI_REFERENCE",
                governance_status="VERIFIED_PRIMARY",
                agronomic_status="PRIMARY_PRESCRIPTION"  # VIOLATION!
            )
        )
    assert "GEOGRAPHIC ISOLATION VIOLATION" in str(excinfo.value)
    assert "ARS Gangavati empirical reference data cannot be emitted as a PRIMARY_PRESCRIPTION for Gadag" in str(excinfo.value)


def test_not_covered_cannot_be_primary_prescription():
    """Governance Invariant: NOT_COVERED cannot claim PRIMARY_PRESCRIPTION."""
    with pytest.raises(ValueError) as excinfo:
        UnifiedAgriculturalAdvisory(
            recommendation_id="VIOLATION-002",
            domain="COMPATIBILITY",
            location_context=LocationContext(district="Gadag"),
            advisory_payload={"verdict": "UNKNOWN"},
            provenance_metadata=ProvenanceMetadata(
                source_authority="UAS Dharwad PoP Chapter 11",
                chapter=11,
                governance_status="NOT_COVERED",
                agronomic_status="PRIMARY_PRESCRIPTION"  # VIOLATION!
            )
        )
    assert "GOVERNANCE VIOLATION" in str(excinfo.value)
    assert "Unlisted / NOT_COVERED items cannot be marked as PRIMARY_PRESCRIPTION" in str(excinfo.value)
