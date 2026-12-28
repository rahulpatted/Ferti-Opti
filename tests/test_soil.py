"""
tests/test_soil.py
==================
Comprehensive test suite for the Soil Intelligence Engine.
backend/modules/soil_intelligence.py → analyze_soil()

Coverage:
  - Output structure validation
  - Score computation logic (NPK, micronutrient, OC, pH)
  - Fertility classification thresholds
  - Advisory generation (per deficiency)
  - Multilingual support (en / hi / kn)
  - Edge cases: extreme inputs, all-deficient, all-optimal
"""

import pytest
from backend.modules.soil_intelligence import analyze_soil


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

@pytest.fixture
def optimal_soil():
    """All nutrients above thresholds — should produce highest score."""
    return dict(
        soil_n=120, soil_p=60, soil_k=60, soil_ph=6.8,
        organic_carbon=1.0, zinc=1.5, iron=8.0, manganese=3.5,
        soil_type="loamy", lang="en"
    )


@pytest.fixture
def deficient_soil():
    """All nutrients below thresholds — should produce lowest score."""
    return dict(
        soil_n=10, soil_p=5, soil_k=5, soil_ph=4.5,
        organic_carbon=0.3, zinc=0.2, iron=2.0, manganese=1.0,
        soil_type="sandy", lang="en"
    )


@pytest.fixture
def base_soil():
    """Moderate conditions — middle-of-road baseline."""
    return dict(
        soil_n=40, soil_p=30, soil_k=30, soil_ph=6.8,
        organic_carbon=0.75, zinc=0.8, iron=5.0, manganese=2.5,
        soil_type="black", lang="en"
    )


# ---------------------------------------------------------------------------
# 1. Output structure
# ---------------------------------------------------------------------------

class TestSoilOutputStructure:

    REQUIRED_KEYS = [
        "soil_health_score",
        "fertility_class",
        "npk_score",
        "micronutrient_score",
        "micronutrient_risk",
        "organic_carbon_status",
        "ph_status",
        "soil_productivity_index",
        "soil_improvement_advisory",
    ]

    def test_all_required_keys_present(self, base_soil):
        result = analyze_soil(**base_soil)
        for key in self.REQUIRED_KEYS:
            assert key in result, f"Missing key: {key}"

    def test_advisory_is_list(self, base_soil):
        result = analyze_soil(**base_soil)
        assert isinstance(result["soil_improvement_advisory"], list)

    def test_micronutrient_risk_is_list(self, base_soil):
        result = analyze_soil(**base_soil)
        assert isinstance(result["micronutrient_risk"], list)

    def test_scores_are_numeric(self, base_soil):
        result = analyze_soil(**base_soil)
        for key in ("soil_health_score", "npk_score", "micronutrient_score", "soil_productivity_index"):
            assert isinstance(result[key], (int, float)), f"{key} must be numeric"

    def test_fertility_class_is_string(self, base_soil):
        result = analyze_soil(**base_soil)
        assert isinstance(result["fertility_class"], str)
        assert len(result["fertility_class"]) > 0


# ---------------------------------------------------------------------------
# 2. Score computation
# ---------------------------------------------------------------------------

class TestSoilScoreComputation:

    def test_soil_health_score_range(self, base_soil):
        result = analyze_soil(**base_soil)
        assert 0 <= result["soil_health_score"] <= 100

    def test_optimal_soil_high_score(self, optimal_soil):
        result = analyze_soil(**optimal_soil)
        assert result["soil_health_score"] >= 85, "Optimal soil should score ≥85"

    def test_deficient_soil_low_score(self, deficient_soil):
        result = analyze_soil(**deficient_soil)
        assert result["soil_health_score"] < 60, "Fully deficient soil should score <60"

    def test_optimal_has_higher_score_than_deficient(self, optimal_soil, deficient_soil):
        opt = analyze_soil(**optimal_soil)
        dfc = analyze_soil(**deficient_soil)
        assert opt["soil_health_score"] > dfc["soil_health_score"]

    def test_npk_score_decreases_with_deficiency(self):
        rich = analyze_soil(120, 60, 60, 6.8, 0.75, 0.8, 5.0, 2.5)
        poor = analyze_soil(10,  5,  5,  6.8, 0.75, 0.8, 5.0, 2.5)
        assert rich["npk_score"] > poor["npk_score"]

    def test_micronutrient_score_penalised_for_zinc_deficiency(self):
        ok  = analyze_soil(50, 30, 30, 6.8, 0.75, 1.5, 5.0, 2.5)
        def_ = analyze_soil(50, 30, 30, 6.8, 0.75, 0.3, 5.0, 2.5)
        assert ok["micronutrient_score"] > def_["micronutrient_score"]

    def test_micronutrient_score_penalised_for_iron_deficiency(self):
        ok  = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 8.0, 2.5)
        def_ = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 2.0, 2.5)
        assert ok["micronutrient_score"] > def_["micronutrient_score"]

    def test_micronutrient_score_penalised_for_mn_deficiency(self):
        ok  = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 5.0, 3.5)
        def_ = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 5.0, 1.0)
        assert ok["micronutrient_score"] > def_["micronutrient_score"]

    def test_productivity_index_is_average_of_health_and_micronutrient(self, base_soil):
        r = analyze_soil(**base_soil)
        expected = round((r["soil_health_score"] + r["micronutrient_score"]) / 2, 1)
        assert r["soil_productivity_index"] == expected


# ---------------------------------------------------------------------------
# 3. pH scoring
# ---------------------------------------------------------------------------

class TestSoilpHScoring:

    def test_optimal_ph_range_max_score(self):
        """pH 6.0–7.5 should give ph_status = Optimal."""
        r = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 5.0, 2.5)
        assert r["ph_status"] == "Optimal"

    def test_slightly_off_ph_moderate_status(self):
        r_low  = analyze_soil(50, 30, 30, 5.7, 0.75, 0.8, 5.0, 2.5)
        r_high = analyze_soil(50, 30, 30, 7.8, 0.75, 0.8, 5.0, 2.5)
        assert r_low["ph_status"]  == "Moderate"
        assert r_high["ph_status"] == "Moderate"

    def test_extreme_ph_poor_status(self):
        r_acid = analyze_soil(50, 30, 30, 4.0, 0.75, 0.8, 5.0, 2.5)
        r_alk  = analyze_soil(50, 30, 30, 9.5, 0.75, 0.8, 5.0, 2.5)
        assert r_acid["ph_status"] == "Poor"
        assert r_alk["ph_status"]  == "Poor"


# ---------------------------------------------------------------------------
# 4. Organic carbon status
# ---------------------------------------------------------------------------

class TestOrganicCarbonStatus:

    def test_low_oc_status(self):
        r = analyze_soil(50, 30, 30, 6.8, 0.3, 0.8, 5.0, 2.5)
        assert r["organic_carbon_status"] == "Low Organic Carbon"

    def test_moderate_oc_status(self):
        r = analyze_soil(50, 30, 30, 6.8, 0.6, 0.8, 5.0, 2.5)
        assert r["organic_carbon_status"] == "Moderate Organic Carbon"

    def test_good_oc_status(self):
        r = analyze_soil(50, 30, 30, 6.8, 1.2, 0.8, 5.0, 2.5)
        assert r["organic_carbon_status"] == "Good Organic Carbon"


# ---------------------------------------------------------------------------
# 5. Fertility classification thresholds
# ---------------------------------------------------------------------------

class TestFertilityClassification:

    def test_highly_fertile(self, optimal_soil):
        result = analyze_soil(**optimal_soil)
        assert result["fertility_class"] == "Highly Fertile"

    def test_poor_soil_class(self, deficient_soil):
        result = analyze_soil(**deficient_soil)
        assert result["fertility_class"] == "Poor Soil"

    def test_fertility_classes_ordered(self):
        """Higher scores should map to better fertility class."""
        rich = analyze_soil(120, 60, 60, 6.8, 1.0, 1.5, 8.0, 3.5)
        poor = analyze_soil(10,  5,  5,  4.5, 0.3, 0.2, 2.0, 1.0)
        classes = ["Poor Soil", "Low Fertility", "Moderately Fertile", "Highly Fertile"]
        assert classes.index(rich["fertility_class"]) > classes.index(poor["fertility_class"])


# ---------------------------------------------------------------------------
# 6. Advisory generation
# ---------------------------------------------------------------------------

class TestSoilAdvisoryGeneration:

    def test_low_nitrogen_triggers_advisory(self):
        r = analyze_soil(20, 30, 30, 6.8, 0.75, 0.8, 5.0, 2.5, lang="en")
        assert len(r["soil_improvement_advisory"]) > 0

    def test_low_phosphorus_triggers_advisory(self):
        r = analyze_soil(50, 10, 30, 6.8, 0.75, 0.8, 5.0, 2.5, lang="en")
        assert len(r["soil_improvement_advisory"]) > 0

    def test_low_potassium_triggers_advisory(self):
        r = analyze_soil(50, 30, 10, 6.8, 0.75, 0.8, 5.0, 2.5, lang="en")
        assert len(r["soil_improvement_advisory"]) > 0

    def test_zinc_deficiency_triggers_advisory(self):
        r = analyze_soil(50, 30, 30, 6.8, 0.75, 0.3, 5.0, 2.5, lang="en")
        assert len(r["soil_improvement_advisory"]) > 0
        assert "Zinc Deficiency" in r["micronutrient_risk"]

    def test_iron_deficiency_triggers_advisory(self):
        r = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 2.0, 2.5, lang="en")
        assert len(r["soil_improvement_advisory"]) > 0
        assert "Iron Deficiency" in r["micronutrient_risk"]

    def test_manganese_deficiency_triggers_advisory(self):
        r = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 5.0, 1.0, lang="en")
        assert len(r["soil_improvement_advisory"]) > 0
        assert "Manganese Deficiency" in r["micronutrient_risk"]

    def test_acidic_soil_triggers_advisory(self):
        r = analyze_soil(50, 30, 30, 4.5, 0.75, 0.8, 5.0, 2.5, lang="en")
        assert len(r["soil_improvement_advisory"]) > 0

    def test_alkaline_soil_triggers_advisory(self):
        r = analyze_soil(50, 30, 30, 9.0, 0.75, 0.8, 5.0, 2.5, lang="en")
        assert len(r["soil_improvement_advisory"]) > 0

    def test_optimal_soil_no_advisories(self, optimal_soil):
        result = analyze_soil(**optimal_soil)
        assert result["soil_improvement_advisory"] == []

    def test_multiple_deficiencies_multiple_advisories(self, deficient_soil):
        result = analyze_soil(**deficient_soil)
        assert len(result["soil_improvement_advisory"]) >= 3

    def test_all_deficiencies_have_micronutrient_risk_entries(self, deficient_soil):
        r = analyze_soil(**deficient_soil)
        assert "Zinc Deficiency"      in r["micronutrient_risk"]
        assert "Iron Deficiency"      in r["micronutrient_risk"]
        assert "Manganese Deficiency" in r["micronutrient_risk"]


# ---------------------------------------------------------------------------
# 7. Multilingual support
# ---------------------------------------------------------------------------

class TestSoilMultilingual:

    def test_hindi_advisories_generated(self):
        r = analyze_soil(20, 10, 10, 4.5, 0.3, 0.2, 2.0, 1.0, lang="hi")
        assert len(r["soil_improvement_advisory"]) > 0
        # Check it's non-English (contains Devanagari)
        full = " ".join(r["soil_improvement_advisory"])
        assert any(ord(ch) > 127 for ch in full), "Hindi advisories should contain non-ASCII characters"

    def test_kannada_advisories_generated(self):
        r = analyze_soil(20, 10, 10, 4.5, 0.3, 0.2, 2.0, 1.0, lang="kn")
        assert len(r["soil_improvement_advisory"]) > 0
        full = " ".join(r["soil_improvement_advisory"])
        assert any(ord(ch) > 127 for ch in full)

    def test_invalid_lang_defaults_gracefully(self):
        """Unsupported lang code should not crash — falls back to English keys."""
        r = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 5.0, 2.5, lang="fr")
        assert "soil_health_score" in r


# ---------------------------------------------------------------------------
# 8. Edge cases
# ---------------------------------------------------------------------------

class TestSoilEdgeCases:

    def test_zero_npk(self):
        r = analyze_soil(0, 0, 0, 6.8, 0.75, 0.8, 5.0, 2.5)
        assert r["npk_score"] == 0
        assert r["soil_health_score"] >= 0

    def test_very_high_npk_does_not_exceed_100(self):
        r = analyze_soil(500, 500, 500, 6.8, 1.5, 2.0, 10.0, 5.0)
        assert r["npk_score"] == 100
        assert r["soil_health_score"] <= 100

    def test_score_never_negative(self, deficient_soil):
        r = analyze_soil(**deficient_soil)
        assert r["soil_health_score"] >= 0
        assert r["npk_score"] >= 0
        assert r["micronutrient_score"] >= 0

    def test_boundary_zinc_exactly_at_threshold(self):
        """Zinc exactly at 0.6 should NOT trigger deficiency."""
        r = analyze_soil(50, 30, 30, 6.8, 0.75, 0.6, 5.0, 2.5)
        assert "Zinc Deficiency" not in r["micronutrient_risk"]

    def test_different_soil_types_accepted(self):
        for stype in ("black", "loamy", "red", "sandy", "clayey"):
            r = analyze_soil(50, 30, 30, 6.8, 0.75, 0.8, 5.0, 2.5, soil_type=stype)
            assert "soil_health_score" in r


# ---------------------------------------------------------------------------
# 9. UAS Chapter 8 Authoritative Soil Health Classifier Tests
# ---------------------------------------------------------------------------

from backend.modules.soil_intelligence import (
    classify_soil_parameter,
    classify_soil_sample,
    load_soil_classification_rules
)


class TestChapter8SoilHealthClassifier:

    def test_exact_ph_boundaries(self):
        """Exact boundary tests for pH at 6.50 and 7.80."""
        # Just below neutral
        res_acid = classify_soil_parameter("ph", 6.49)
        assert res_acid["rating"] == "ACIDIC"

        # Exactly at lower boundary (6.50)
        res_neutral_low = classify_soil_parameter("ph", 6.50)
        assert res_neutral_low["rating"] == "NEUTRAL"

        # Middle neutral
        res_neutral_mid = classify_soil_parameter("ph", 7.00)
        assert res_neutral_mid["rating"] == "NEUTRAL"

        # Exactly at upper boundary (7.80)
        res_neutral_high = classify_soil_parameter("ph", 7.80)
        assert res_neutral_high["rating"] == "NEUTRAL"

        # Just above neutral
        res_alkaline = classify_soil_parameter("ph", 7.81)
        assert res_alkaline["rating"] == "ALKALINE"

    def test_exact_ec_boundaries(self):
        """Exact boundary tests for EC at 1.00 and 2.00 dS/m."""
        # Normal
        assert classify_soil_parameter("ec", 0.99)["rating"] == "NORMAL"

        # Exactly at critical limit 1.00
        assert classify_soil_parameter("ec", 1.00)["rating"] == "CRITICAL_FOR_GERMINATION"
        assert classify_soil_parameter("ec", 1.99)["rating"] == "CRITICAL_FOR_GERMINATION"

        # Exactly at harmful limit 2.00
        assert classify_soil_parameter("ec", 2.00)["rating"] == "HARMFUL_SALINE"
        assert classify_soil_parameter("ec", 3.50)["rating"] == "HARMFUL_SALINE"

    def test_exact_oc_boundaries(self):
        """Exact boundary tests for OC at 0.50% and 0.75%."""
        assert classify_soil_parameter("oc", 0.49)["rating"] == "LOW"
        assert classify_soil_parameter("oc", 0.50)["rating"] == "MEDIUM"
        assert classify_soil_parameter("oc", 0.75)["rating"] == "MEDIUM"
        assert classify_soil_parameter("oc", 0.76)["rating"] == "HIGH"

    def test_exact_npk_ha_boundaries(self):
        """Exact boundary tests for N (280, 560), P2O5 (22.5, 55.0), K2O (125, 300) in kg/ha."""
        # Nitrogen
        assert classify_soil_parameter("n", 279.9, unit="kg/ha")["rating"] == "LOW"
        assert classify_soil_parameter("n", 280.0, unit="kg/ha")["rating"] == "MEDIUM"
        assert classify_soil_parameter("n", 560.0, unit="kg/ha")["rating"] == "MEDIUM"
        assert classify_soil_parameter("n", 560.1, unit="kg/ha")["rating"] == "HIGH"

        # Phosphorus P2O5
        assert classify_soil_parameter("p2o5", 22.49, unit="kg/ha")["rating"] == "LOW"
        assert classify_soil_parameter("p2o5", 22.50, unit="kg/ha")["rating"] == "MEDIUM"
        assert classify_soil_parameter("p2o5", 55.00, unit="kg/ha")["rating"] == "MEDIUM"
        assert classify_soil_parameter("p2o5", 55.01, unit="kg/ha")["rating"] == "HIGH"

        # Potassium K2O
        assert classify_soil_parameter("k2o", 124.9, unit="kg/ha")["rating"] == "LOW"
        assert classify_soil_parameter("k2o", 125.0, unit="kg/ha")["rating"] == "MEDIUM"
        assert classify_soil_parameter("k2o", 300.0, unit="kg/ha")["rating"] == "MEDIUM"
        assert classify_soil_parameter("k2o", 300.1, unit="kg/ha")["rating"] == "HIGH"

    def test_exact_npk_acre_derived_boundaries(self):
        """Exact boundary tests for derived kg/acre thresholds."""
        # N acre (113.3, 226.6)
        assert classify_soil_parameter("n", 113.2, unit="kg/acre")["rating"] == "LOW"
        assert classify_soil_parameter("n", 113.3, unit="kg/acre")["rating"] == "MEDIUM"
        assert classify_soil_parameter("n", 226.6, unit="kg/acre")["rating"] == "MEDIUM"
        assert classify_soil_parameter("n", 226.7, unit="kg/acre")["rating"] == "HIGH"

        # P2O5 acre (9.1, 22.25)
        assert classify_soil_parameter("p2o5", 9.09, unit="kg/acre")["rating"] == "LOW"
        assert classify_soil_parameter("p2o5", 9.10, unit="kg/acre")["rating"] == "MEDIUM"
        assert classify_soil_parameter("p2o5", 22.25, unit="kg/acre")["rating"] == "MEDIUM"
        assert classify_soil_parameter("p2o5", 22.26, unit="kg/acre")["rating"] == "HIGH"

        # K2O acre (50.6, 121.4)
        assert classify_soil_parameter("k2o", 50.59, unit="kg/acre")["rating"] == "LOW"
        assert classify_soil_parameter("k2o", 50.60, unit="kg/acre")["rating"] == "MEDIUM"
        assert classify_soil_parameter("k2o", 121.40, unit="kg/acre")["rating"] == "MEDIUM"
        assert classify_soil_parameter("k2o", 121.41, unit="kg/acre")["rating"] == "HIGH"

    def test_exact_sulfur_and_micronutrient_boundaries(self):
        """Exact boundary tests for S (20.0, 40.0), Zn (0.60, 1.20), Fe (4.50, 9.00), B (0.50, 1.00)."""
        # Sulfur
        assert classify_soil_parameter("s", 19.9)["rating"] == "DEFICIENT"
        assert classify_soil_parameter("s", 20.0)["rating"] == "MEDIUM"
        assert classify_soil_parameter("s", 40.0)["rating"] == "MEDIUM"
        assert classify_soil_parameter("s", 40.1)["rating"] == "HIGH"

        # Zinc
        assert classify_soil_parameter("zn", 0.59)["rating"] == "DEFICIENT"
        assert classify_soil_parameter("zn", 0.60)["rating"] == "MEDIUM"
        assert classify_soil_parameter("zn", 1.20)["rating"] == "MEDIUM"
        assert classify_soil_parameter("zn", 1.21)["rating"] == "HIGH"

        # Iron
        assert classify_soil_parameter("fe", 4.49)["rating"] == "DEFICIENT"
        assert classify_soil_parameter("fe", 4.50)["rating"] == "MEDIUM"
        assert classify_soil_parameter("fe", 9.00)["rating"] == "MEDIUM"
        assert classify_soil_parameter("fe", 9.01)["rating"] == "HIGH"

        # Boron
        assert classify_soil_parameter("b", 0.49)["rating"] == "DEFICIENT"
        assert classify_soil_parameter("b", 0.50)["rating"] == "MEDIUM"
        assert classify_soil_parameter("b", 1.00)["rating"] == "MEDIUM"
        assert classify_soil_parameter("b", 1.01)["rating"] == "HIGH"

    def test_manganese_and_copper_asymmetry(self):
        """Governance Invariant: Mn and Cu have ONLY DEFICIENT / SUFFICIENT classes (no fabricated HIGH)."""
        # Manganese (critical limit 2.00 ppm)
        mn_low = classify_soil_parameter("mn", 1.99)
        assert mn_low["rating"] == "DEFICIENT"
        mn_suf = classify_soil_parameter("mn", 2.00)
        assert mn_suf["rating"] == "SUFFICIENT"
        mn_high_val = classify_soil_parameter("mn", 15.0)
        assert mn_high_val["rating"] == "SUFFICIENT"  # Never HIGH/EXCESSIVE

        # Copper (critical limit 0.20 ppm)
        cu_low = classify_soil_parameter("cu", 0.19)
        assert cu_low["rating"] == "DEFICIENT"
        cu_suf = classify_soil_parameter("cu", 0.20)
        assert cu_suf["rating"] == "SUFFICIENT"
        cu_high_val = classify_soil_parameter("cu", 5.0)
        assert cu_high_val["rating"] == "SUFFICIENT"  # Never HIGH/EXCESSIVE

    def test_full_soil_sample_classification_pure_diagnostic(self):
        """Validates full sample classification produces pure diagnostics with zero fertilizer coupling."""
        sample = {
            "ph": 7.2,
            "ec": 0.8,
            "oc": 0.65,
            "n": 300.0,
            "p2o5": 35.0,
            "k2o": 200.0,
            "s": 25.0,
            "zn": 0.55,
            "fe": 6.0,
            "mn": 2.5,
            "cu": 0.4,
            "b": 0.8
        }
        res = classify_soil_sample(sample, area_unit="ha")
        assert res["status"] == "SUCCESS"
        assert "diagnostics" in res
        diag = res["diagnostics"]
        
        assert diag["ph"]["rating"] == "NEUTRAL"
        assert diag["ec"]["rating"] == "NORMAL"
        assert diag["oc"]["rating"] == "MEDIUM"
        assert diag["n"]["rating"] == "MEDIUM"
        assert diag["p2o5"]["rating"] == "MEDIUM"
        assert diag["k2o"]["rating"] == "MEDIUM"
        assert diag["s"]["rating"] == "MEDIUM"
        assert diag["zn"]["rating"] == "DEFICIENT"
        assert diag["fe"]["rating"] == "MEDIUM"
        assert diag["mn"]["rating"] == "SUFFICIENT"
        assert diag["cu"]["rating"] == "SUFFICIENT"
        assert diag["b"]["rating"] == "MEDIUM"

        # Invariant: zero fertilizer coupling
        assert "fertilizer_recommendation" not in res
        assert "urea_kg" not in res
        assert "dap_kg" not in res
        assert res["provenance"]["coupling_policy"] == "PURE_DIAGNOSTIC_ZERO_FERTILIZER_COUPLING"

    def test_provenance_structure_on_parameters(self):
        """Guards that every classified parameter carries strict Chapter 8 provenance."""
        res = classify_soil_parameter("zn", 0.45)
        prov = res["provenance"]
        assert prov["source_type"] == "PRIMARY_SOURCE"
        assert prov["source_document"] == "UAS_DHARWAD_POP_2014"
        assert prov["chapter"] == 8
        assert prov["book_page"] == 285
        assert prov["pdf_page"] == 158
        assert prov["text_classification"] == "NORMALIZED_PRIMARY"

    def test_invalid_and_negative_input_rejection(self):
        """Guards against unphysical inputs."""
        with pytest.raises(ValueError) as exc1:
            classify_soil_parameter("ph", -1.0)
        assert "outside physical chemical range" in str(exc1.value)

        with pytest.raises(ValueError) as exc2:
            classify_soil_parameter("ph", 15.0)
        assert "outside physical chemical range" in str(exc2.value)

        with pytest.raises(ValueError) as exc3:
            classify_soil_parameter("n", -10.0)
        assert "cannot be negative" in str(exc3.value)

        with pytest.raises(ValueError) as exc4:
            classify_soil_parameter("unknown_param", 10.0)
        assert "Unsupported soil parameter" in str(exc4.value)

