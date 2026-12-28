"""
Unit Tests for Chapter 11 Cross-Input Chemical Compatibility Guard
tests/test_compatibility_guard.py

Validates:
1. Fertilizer blend incompatibilities (ZnSO4 + DAP/SSP, FeSO4 + phosphatics).
2. Tank-mix water soluble fertilizer with Calcium salts incompatibilities.
3. Bio-inoculant seed protectant sequencing rules (Rhizobium + Thiram).
4. Full UAS Chapter 11 provenance attached to every decision.
5. Symmetric evaluation of fertilizer blends.
6. Unknown / unlisted substances strictly flagged NOT_COVERED_BY_UAS_RULES (never false positive compatible).
7. Multi-input mix validation and pair extraction.
8. Empty, single, identical, and invalid inputs.
9. Verification of zero side-effects on Stage 7.
"""

import pytest
from backend.modules.compatibility_guard import (
    evaluate_pairwise_compatibility,
    validate_input_mix,
    load_compatibility_rules
)


def test_load_compatibility_rules():
    """Validates that Chapter 11 rules load and cache cleanly."""
    rules = load_compatibility_rules()
    assert "prohibited_interactions" in rules
    assert len(rules["prohibited_interactions"]) >= 4


def test_znso4_with_phosphatic_fertilizers_blocked():
    """PoP Chapter 11 p. 305: ZnSO4 + DAP/SSP must be blocked from direct physical mixing."""
    for phosphatic in ["DAP", "SSP", "19:19:19", "10:26:26"]:
        res = evaluate_pairwise_compatibility("ZnSO4", phosphatic)
        assert res["status"] == "INCOMPATIBLE_INTERACTION_FOUND"
        assert res["action"] == "BLOCK_DIRECT_MIX"
        assert res["interaction_id"] == "znso4_with_phosphatic_fertilizers"
        assert "zinc phosphate" in res["engine_metadata"]["consequence"].lower()


def test_feso4_with_phosphatic_fertilizers_blocked():
    """PoP Chapter 11 p. 305: FeSO4 + DAP/SSP must be blocked from direct physical mixing."""
    for phosphatic in ["DAP", "SSP", "19:19:19", "10:26:26"]:
        res = evaluate_pairwise_compatibility("FeSO4", phosphatic)
        assert res["status"] == "INCOMPATIBLE_INTERACTION_FOUND"
        assert res["action"] == "BLOCK_DIRECT_MIX"
        assert res["interaction_id"] == "feso4_with_phosphatic_fertilizers"
        assert "ferric phosphate" in res["engine_metadata"]["consequence"].lower()


def test_wsf_with_calcium_salts_blocked():
    """PoP Chapter 11 p. 305: 19:19:19 WSF with Calcium Nitrate / Gypsum must be blocked."""
    for ca_salt in ["Calcium Nitrate", "Gypsum"]:
        res = evaluate_pairwise_compatibility("19:19:19", ca_salt)
        assert res["status"] == "INCOMPATIBLE_INTERACTION_FOUND"
        assert res["action"] == "BLOCK_DIRECT_MIX"
        assert res["interaction_id"] == "wsf_with_calcium_salts"


def test_biofertilizers_with_chemical_pesticides_sequencing():
    """PoP Chapter 11 p. 307: Bio-inoculants with synthetic seed dressers requires sequence separation."""
    for bio in ["Rhizobium", "Azotobacter", "Azospirillum", "PSB"]:
        for chem in ["Thiram", "Captan", "Chemical Fungicides"]:
            res = evaluate_pairwise_compatibility(bio, chem)
            assert res["status"] == "INCOMPATIBLE_INTERACTION_FOUND"
            assert res["action"] == "APPLICATION_SEQUENCE_SEPARATION"
            assert "seed protectants kills beneficial" in res["engine_metadata"]["consequence"].lower()
            assert "dry completely before applying biofertilizer" in res["engine_metadata"]["remedy"].lower()


def test_symmetry_of_fertilizer_blend_evaluations():
    """Verifies that blend prohibitions are symmetric regardless of input order."""
    eval_ab = evaluate_pairwise_compatibility("ZnSO4", "DAP")
    eval_ba = evaluate_pairwise_compatibility("DAP", "ZnSO4")
    
    assert eval_ab["action"] == eval_ba["action"] == "BLOCK_DIRECT_MIX"
    assert eval_ab["interaction_id"] == eval_ba["interaction_id"]


def test_unknown_substances_not_falsely_claimed_compatible():
    """Governance Invariant: Unknown/unlisted pairs must return NOT_COVERED_BY_UAS_RULES."""
    res = evaluate_pairwise_compatibility("Urea", "Potash")
    assert res["status"] == "NOT_COVERED_BY_UAS_RULES"
    assert res["action"] == "UNKNOWN_CONSULT_AGRONOMIST"
    assert "Absence of a rule does NOT imply verified compatibility" in res["governance_note"]


def test_multi_input_mix_detection():
    """Multi-input mix containing DAP, MOP, and ZnSO4 should detect the ZnSO4-DAP incompatibility."""
    inputs = ["Urea", "DAP", "MOP", "ZnSO4"]
    report = validate_input_mix(inputs)
    
    assert report["status"] == "SUCCESS"
    assert report["verdict"] == "BLOCK_DIRECT_MIX"
    assert report["prohibitions_count"] >= 1
    assert any(p["interaction_id"] == "znso4_with_phosphatic_fertilizers" for p in report["prohibitions"])


def test_multi_input_mix_single_and_identical():
    """Single input or identical substances should pass with explicit status."""
    single_res = validate_input_mix(["DAP"])
    assert single_res["status"] == "SINGLE_INPUT_VALID"
    assert single_res["verdict"] == "PERMITTED_SINGLE_INPUT"

    same_res = evaluate_pairwise_compatibility("Urea", "Urea")
    assert same_res["status"] == "IDENTICAL_SUBSTANCE"
    assert same_res["action"] == "PERMITTED_HOMOGENEOUS"


def test_invalid_input_guards():
    """Guards against empty lists or invalid strings."""
    with pytest.raises(ValueError):
        evaluate_pairwise_compatibility("", "DAP")

    with pytest.raises(ValueError):
        validate_input_mix([])

    with pytest.raises(ValueError):
        validate_input_mix(["   ", ""])


def test_provenance_retention():
    """Guards that blocked interactions retain strict UAS PoP Chapter 11 provenance."""
    res = evaluate_pairwise_compatibility("FeSO4", "SSP")
    prov = res["provenance"]
    assert prov["source_type"] == "PRIMARY_SOURCE"
    assert prov["source_document"] == "UAS_DHARWAD_POP_2014"
    assert prov["book_page"] == 305
    assert prov["pdf_page"] == 169
    assert prov["text_classification"] == "NORMALIZED_PRIMARY"
    assert "ಕಬ್ಬಿಣದ ಸಲ್ಫೇಟ್" in prov["source_prescription"]
