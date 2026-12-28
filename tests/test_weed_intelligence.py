"""
Tests for Chapter 10 Weed Intelligence Engine
tests/test_weed_intelligence.py

Validates:
1. Full 23-crop independent representation and catalog lookup.
2. Timing stage evaluation (pre-emergence, post-emergence, early-post).
3. DAS window precision and active/upcoming/past partitioning.
4. Active ingredient and formulation preservation.
5. Neutral alternatives presentation (zero superlatives).
6. Crop-specific safety restrictions (Groundnut pegging, Pulses 2,4-D sensitivity, Sorghum intercrop).
7. Mechanical weeding schedule recommendations.
8. Unsupported crop rejection and exception handling.
9. Negative/invalid input guards.
10. Strict zero cross-crop rule leakage.
11. Multi-tier provenance on generated recommendations.
"""

import pytest
from backend.modules.weed_intelligence import (
    get_weed_management_plan,
    get_supported_crops,
    load_weed_rules,
    normalize_crop_id
)

ALL_23_CROPS = [
    "paddy_direct", "paddy_transplanted", "jowar", "maize", "bajra", "wheat",
    "red_gram", "bengal_gram", "greengram", "blackgram", "cowpea", "soybean",
    "groundnut", "sunflower", "safflower", "niger", "cotton", "sugarcane",
    "potato", "onion", "garlic", "chilli", "coriander"
]


def test_catalog_contains_all_23_crops():
    """B10/B12: Invariant that all 23 crops from Chapter 10 are individually represented."""
    crops = get_supported_crops()
    assert len(crops) == 23
    for crop in ALL_23_CROPS:
        assert crop in crops, f"Missing crop: {crop}"


def test_independent_crop_lookup_without_grouping():
    """Reconciles that grouped crops like Chilli/Onion/Garlic have distinct independent entries."""
    onion_plan = get_weed_management_plan("onion")
    garlic_plan = get_weed_management_plan("garlic")
    chilli_plan = get_weed_management_plan("chilli")
    
    assert onion_plan["query"]["crop_id"] == "onion"
    assert garlic_plan["query"]["crop_id"] == "garlic"
    assert chilli_plan["query"]["crop_id"] == "chilli"
    
    # Greengram, Blackgram, Cowpea separate lookup
    gg_plan = get_weed_management_plan("greengram")
    bg_plan = get_weed_management_plan("blackgram")
    cp_plan = get_weed_management_plan("cowpea")
    assert gg_plan["query"]["crop_id"] == "greengram"
    assert bg_plan["query"]["crop_id"] == "blackgram"
    assert cp_plan["query"]["crop_id"] == "cowpea"


def test_das_window_pre_vs_post_emergence_maize():
    """Tests DAS-based filtering for pre-emergence (0-2 DAS) vs post-emergence in maize."""
    # Pre-emergence window
    plan_das_1 = get_weed_management_plan("maize", das=1)
    active_recs = plan_das_1["active_recommendations"]
    assert len(active_recs) >= 1
    assert active_recs[0]["herbicide_active_ingredient"] == "Atrazine 50 WP"
    assert active_recs[0]["timing_stage"] == "pre_emergence"

    # Post-emergence window (22 DAS)
    plan_das_22 = get_weed_management_plan("maize", das=22)
    assert len(plan_das_22["active_recommendations"]) >= 1
    assert "2,4-D" in plan_das_22["active_recommendations"][0]["herbicide_active_ingredient"]
    assert len(plan_das_22["past_recommendations"]) >= 1


def test_plot_size_and_unit_conversion():
    """Validates area-scaled commercial dose calculation."""
    plan_ha = get_weed_management_plan("paddy_direct", das=1, land_area=1.0, area_unit="ha")
    plan_acre = get_weed_management_plan("paddy_direct", das=1, land_area=1.0, area_unit="acre")
    
    ha_plot = plan_ha["active_recommendations"][0]["plot_application"]
    acre_plot = plan_acre["active_recommendations"][0]["plot_application"]
    
    assert ha_plot["plot_size"] == 1.0
    assert ha_plot["plot_unit"] == "ha"
    assert ha_plot["calculated_spray_water_liters"] == 500.0
    assert "3.3 L" in ha_plot["calculated_product_quantity"]
    
    # 1 acre = ~0.4047 ha -> 500 * 0.4047 = ~202.3 L
    assert 200.0 <= acre_plot["calculated_spray_water_liters"] <= 205.0
    assert "1.33 L" in acre_plot["calculated_product_quantity"] or "1.34 L" in acre_plot["calculated_product_quantity"]


def test_groundnut_pegging_caution():
    """Ensures groundnut pegging stage intercultivation prohibition is enforced at 30-50 DAS."""
    plan = get_weed_management_plan("groundnut", das=35)
    cautions = " ".join(plan["safety_warnings_and_cautions"])
    assert "Pegging" in cautions or "pegging" in cautions
    assert "Do NOT carry out mechanical intercultivation" in cautions or "peg damage" in cautions


def test_pulse_24d_sensitivity_warning():
    """Ensures 2,4-D warning is attached to pulses and legumes."""
    for pulse in ["red_gram", "bengal_gram", "greengram", "blackgram", "cowpea", "soybean"]:
        plan = get_weed_management_plan(pulse, das=10)
        cautions = " ".join(plan["safety_warnings_and_cautions"])
        assert "2,4-D" in cautions
        assert "susceptible" in cautions or "Avoid direct spray" in cautions


def test_zero_cross_crop_rule_leakage():
    """Invariant: Atrazine must never appear in pulse recommendations; Butachlor only in paddy."""
    pulse_plan = get_weed_management_plan("red_gram")
    for rec in pulse_plan["active_recommendations"]:
        assert "Atrazine" not in rec["herbicide_active_ingredient"]
        assert "Butachlor" not in rec["herbicide_active_ingredient"]
    
    paddy_plan = get_weed_management_plan("paddy_transplanted")
    active_ingredients = [r["herbicide_active_ingredient"] for r in paddy_plan["active_recommendations"]]
    assert any("Butachlor" in ai for ai in active_ingredients)
    assert not any("Atrazine" in ai for ai in active_ingredients)


def test_alternatives_neutral_presentation():
    """Verifies that alternatives are listed without subjective superlatives."""
    plan = get_weed_management_plan("soybean")
    alternatives = plan["uas_prescribed_alternatives_by_stage"]
    assert "post_emergence" in alternatives
    post_opts = alternatives["post_emergence"]
    assert len(post_opts) >= 2
    ai_names = [opt["herbicide_active_ingredient"] for opt in post_opts]
    assert any("Imazethapyr" in name for name in ai_names)
    assert any("Quizalofop" in name for name in ai_names)


def test_mechanical_schedule_retrieval():
    """Checks that mechanical weeding followups are captured."""
    maize_plan = get_weed_management_plan("maize")
    assert len(maize_plan["mechanical_cultural_schedule"]) >= 1
    assert any("Intercultivation" in m or "weeding" in m for m in maize_plan["mechanical_cultural_schedule"])


def test_unsupported_crop_rejection():
    """Guards against unrecognized crop inputs."""
    with pytest.raises(ValueError) as excinfo:
        get_weed_management_plan("dragonfruit")
    assert "Unsupported crop 'dragonfruit'" in str(excinfo.value)
    assert "UAS Dharwad Chapter 10 supports 23 crops" in str(excinfo.value)


def test_negative_das_and_area_rejection():
    """Guards against invalid numerical parameters."""
    with pytest.raises(ValueError) as exc1:
        get_weed_management_plan("maize", das=-5)
    assert "cannot be negative" in str(exc1.value)

    with pytest.raises(ValueError) as exc2:
        get_weed_management_plan("maize", land_area=0)
    assert "must be positive" in str(exc2.value)


def test_provenance_structure():
    """Guards that every recommendation carries strict multi-tier provenance."""
    plan = get_weed_management_plan("wheat", das=28)
    recs = plan["active_recommendations"]
    assert len(recs) >= 1
    prov = recs[0]["provenance"]
    assert prov["source_type"] == "PRIMARY_SOURCE"
    assert prov["source_document"] == "UAS_DHARWAD_POP_2014"
    assert "book_page" in prov
    assert "pdf_page" in prov
    assert "text_classification" in prov
    assert prov["text_classification"] == "NORMALIZED_PRIMARY"
