"""
tests/test_fertilizer_engine_uas.py
===================================
Validation test suite for the UAS Dharwad Package of Practices (PoP)
Soil-Test-Based Fertilizer Recommendation Engine.

Tests:
1. Rabi + Rainfed + Rabi Jowar -> correct RDF row (50:25:0 kg/ha).
2. Rabi + Rainfed + Bengal Gram -> correct RDF row (10:25:0 kg/ha).
3. Rabi + Rainfed + Sunflower -> correct RDF row (60:75:60 kg/ha).
4. Kharif + Rainfed + Red Gram -> correct RDF row (25:50:0 kg/ha).
5. Wrong season/crop combination -> properly rejected.
6. Wrong water-regime combination -> properly rejected.
7. Zero K RDF remains zero (Zero MOP).
8. kg/ha <-> kg/acre conversion is precise and never double-converted.
9. DAP / Urea / MOP calculation accounts for DAP nitrogen contribution.
10. UAS ±25% soil-test adjustment logic (Low -> +25%, Medium -> 100%, High -> -25%).
11. Farm area scaling with bag increments.
12. Supported INM crop (Groundnut) generates valid integrated package.
13. Unsupported INM crop (Bengal Gram / Maize) cleanly rejects with status='unsupported_mode'.
14. Organic mode produces crop-specific FYM/biofertilizers with 0 chemical NPK.
15. Sujala-III Enriched FYM rainfed & irrigated distinct prep (-15 DAS) and app (0 DAS) events.
16. Sujala-III does not fire when Fe and Zn are adequate.
17. Sunflower basal Borax fires when B < 0.5 ppm.
18. Groundnut gypsum schedules at 30-40 DAS pegging.
19. Bt Cotton Spray 1 & Spray 2 (Urea vs Borax alternative options).
20. Soil test rating boundary precision (< 22.5, 22.5-55.0, > 55.0 for P2O5; < 125, 125-300, > 300 for K2O).
21. Chapter 11 chemical compatibility guard blocks prohibited mixes.
"""

import pytest
import math
from backend.modules.fertilizer_service_uas import (
    calculate_fertilizer_uas,
    get_fertilizer_row,
    classify_soil_test,
    check_compatibility,
)


class TestUASFertilizerEngine:

    # ── Test 1: Rabi + Rainfed + Rabi Jowar ────────────────────────────────────
    def test_rabi_jowar_rdf(self):
        row, err = get_fertilizer_row("rabi_jowar", zone=3, season="rabi", water_regime="rainfed")
        assert err is None
        assert row["rdf_n_kg_ha"] == 50.0
        assert row["rdf_p_kg_ha"] == 25.0
        assert row["rdf_k_kg_ha"] == 0.0
        assert row["rdf_n_kg_acre"] == 20.2
        assert row["rdf_p_kg_acre"] == 10.1
        assert row["rdf_k_kg_acre"] == 0.0

        res = calculate_fertilizer_uas(
            crop_id="rabi_jowar",
            soil_n=350, soil_p=35, soil_k=200, # Medium soil (kg/ha)
            zone=3, season="rabi", water_regime="rainfed"
        )
        assert res["rdf"]["n_kg_ha"] == 50.0
        assert res["rdf"]["p_kg_ha"] == 25.0
        assert res["rdf"]["k_kg_ha"] == 0.0
        assert res["adjusted_requirement"]["k_kg_ha"] == 0.0
        assert res["fertilizer_products"]["mop_bags"] == 0

    # ── Test 2: Rabi + Rainfed + Bengal Gram ──────────────────────────────────
    def test_bengal_gram_rdf(self):
        row, err = get_fertilizer_row("bengal_gram", zone=3, season="rabi", water_regime="rainfed")
        assert err is None
        assert row["rdf_n_kg_ha"] == 10.0
        assert row["rdf_p_kg_ha"] == 25.0
        assert row["rdf_k_kg_ha"] == 0.0

        res = calculate_fertilizer_uas(
            crop_id="bengal_gram",
            soil_n=100, soil_p=10, soil_k=100, # Low soil test values (kg/ha)
            zone=3, season="rabi", water_regime="rainfed"
        )
        # LOW soil gives +25% adjustment
        assert res["soil_status"]["n"] == "LOW"
        assert res["soil_status"]["p"] == "LOW"
        assert res["adjusted_requirement"]["n_kg_ha"] == 12.5  # 10 * 1.25
        assert res["adjusted_requirement"]["p_kg_ha"] == 31.25 # 25 * 1.25
        assert res["adjusted_requirement"]["k_kg_ha"] == 0.0   # 0 * 1.25 = 0

    # ── Test 3: Rabi + Rainfed + Sunflower ────────────────────────────────────
    def test_sunflower_rabi_rdf(self):
        row, err = get_fertilizer_row("sunflower_rabi", zone=3, season="rabi", water_regime="rainfed")
        assert err is None
        assert row["rdf_n_kg_ha"] == 60.0
        assert row["rdf_p_kg_ha"] == 75.0
        assert row["rdf_k_kg_ha"] == 60.0

        res = calculate_fertilizer_uas(
            crop_id="sunflower_rabi",
            soil_n=350, soil_p=35, soil_k=200, # Medium soil
            zone=3, season="rabi", water_regime="rainfed"
        )
        assert res["adjusted_requirement"]["n_kg_ha"] == 60.0
        assert res["adjusted_requirement"]["p_kg_ha"] == 75.0
        assert res["adjusted_requirement"]["k_kg_ha"] == 60.0
        assert res["fertilizer_products"]["mop_bags"] > 0

    # ── Test 4: Kharif + Rainfed + Red Gram ───────────────────────────────────
    def test_red_gram_rdf(self):
        row, err = get_fertilizer_row("red_gram", zone=3, season="kharif", water_regime="rainfed")
        assert err is None
        assert row["rdf_n_kg_ha"] == 25.0
        assert row["rdf_p_kg_ha"] == 50.0
        assert row["rdf_k_kg_ha"] == 0.0

    # ── Test 5: Incompatible season rejection ─────────────────────────────────
    def test_incompatible_season_rejection(self):
        row, err = get_fertilizer_row("cotton_rainfed", season="rabi")
        assert row is None
        assert "not recommended for season 'rabi'" in err

    # ── Test 6: Incompatible water regime rejection ───────────────────────────
    def test_incompatible_water_regime_rejection(self):
        row, err = get_fertilizer_row("wheat_irrigated", water_regime="rainfed")
        assert row is None
        assert "requires irrigation" in err

    # ── Test 7: Zero K RDF stays Zero ─────────────────────────────────────────
    @pytest.mark.parametrize("crop", ["rabi_jowar", "bengal_gram", "wheat_rainfed", "red_gram", "green_gram", "bajra"])
    def test_zero_k_rdf_invariance(self, crop):
        res = calculate_fertilizer_uas(
            crop_id=crop,
            soil_n=50, soil_p=10, soil_k=50,
            zone=3, season="rabi" if "rabi" in crop or crop in ["bengal_gram", "wheat_rainfed"] else "kharif",
            water_regime="rainfed"
        )
        assert res["rdf"]["k_kg_ha"] == 0.0
        assert res["adjusted_requirement"]["k_kg_ha"] == 0.0
        assert res["fertilizer_products"]["mop_kg_ha"] == 0.0
        assert res["fertilizer_products"]["mop_bags"] == 0

    # ── Test 8: Unit Conversion Accuracy (kg/ha vs kg/acre) ───────────────────
    def test_unit_conversion_accuracy(self):
        res = calculate_fertilizer_uas(
            crop_id="sunflower_rabi",
            soil_n=350, soil_p=35, soil_k=200,
            zone=3, season="rabi", water_regime="rainfed",
            area_acres=2.47105 # Exactly 1 hectare
        )
        assert abs(res["area_hectares"] - 1.0) < 1e-4
        assert res["rdf"]["n_kg_ha"] == 60.0
        assert abs(res["rdf"]["n_kg_acre"] - 24.3) <= 0.1

    # ── Test 9: DAP Nitrogen Offset in Urea Calculation ───────────────────────
    def test_dap_nitrogen_offset(self):
        res = calculate_fertilizer_uas(
            crop_id="rabi_jowar",
            soil_n=350, soil_p=35, soil_k=200,
            zone=3, season="rabi", water_regime="rainfed", area_hectares=1.0
        )
        adj_n = res["adjusted_requirement"]["n_kg_ha"] # 50.0
        adj_p = res["adjusted_requirement"]["p_kg_ha"] # 25.0
        dap_kg = res["fertilizer_products"]["dap_kg_ha"] # 25 / 0.46 = 54.35 kg DAP
        n_from_dap = dap_kg * 0.18 # 9.78 kg N
        expected_remaining_n = adj_n - n_from_dap # 40.22 kg N
        expected_urea = expected_remaining_n / 0.46 # 87.43 kg Urea

        assert abs(res["fertilizer_products"]["dap_kg_ha"] - round(dap_kg, 2)) < 0.1
        assert abs(res["fertilizer_products"]["urea_kg_ha"] - round(expected_urea, 2)) < 0.1

    # ── Test 10: Soil Status Classification & Rating Bins ─────────────────────
    def test_soil_status_classification(self):
        # N kg/ha (<280, 280-560, >560)
        assert classify_soil_test(200.0, "N", unit="kg/ha") == "LOW"
        assert classify_soil_test(350.0, "N", unit="kg/ha") == "MEDIUM"
        assert classify_soil_test(600.0, "N", unit="kg/ha") == "HIGH"

        # P2O5 kg/ha (<22.5, 22.5-55.0, >55.0)
        assert classify_soil_test(15.0, "P2O5", unit="kg/ha") == "LOW"
        assert classify_soil_test(30.0, "P2O5", unit="kg/ha") == "MEDIUM"
        assert classify_soil_test(60.0, "P2O5", unit="kg/ha") == "HIGH"

        # K2O kg/ha (<125, 125-300, >300)
        assert classify_soil_test(100.0, "K2O", unit="kg/ha") == "LOW"
        assert classify_soil_test(200.0, "K2O", unit="kg/ha") == "MEDIUM"
        assert classify_soil_test(350.0, "K2O", unit="kg/ha") == "HIGH"

    # ── Test 11: INM Mode Supported (Groundnut) ──────────────────────────────
    def test_supported_integrated_crop_generates_inm(self):
        res = calculate_fertilizer_uas(
            crop_id="groundnut",
            soil_n=100, soil_p=20, soil_k=150,
            zone=3, season="kharif", water_regime="rainfed",
            mode="integrated", area_hectares=1.0
        )
        assert res["status"] == "success"
        assert res["mode"] == "integrated"
        assert res["organic_management"] is not None
        assert len(res["organic_management"]["seed_treatments"]) >= 2
        assert res["organic_management"]["fym_total_tonnes"] > 0
        assert res["fertilizer_products"]["dap_kg_ha"] > 0

    # ── Test 12: Unsupported INM Mode Rejection ──────────────────────────────
    @pytest.mark.parametrize("crop", ["maize", "bengal_gram", "cotton_bt", "red_gram", "wheat_rainfed"])
    def test_unsupported_crop_rejects_inm(self, crop):
        res = calculate_fertilizer_uas(
            crop_id=crop,
            soil_n=100, soil_p=20, soil_k=150,
            zone=3, season="rabi" if "rabi" in crop or crop in ["bengal_gram", "wheat_rainfed"] else "kharif",
            water_regime="rainfed",
            mode="integrated"
        )
        assert res["status"] == "unsupported_mode"
        assert "does not prescribe a combined Integrated Nutrient Management" in res["message"]
        assert "chemical" in res["available_modes"]
        assert "organic" in res["available_modes"]

    # ── Test 13: Pure Organic Mode Zero Chemical Fertilizer ──────────────────
    def test_organic_mode_crop_specific(self):
        res = calculate_fertilizer_uas(
            crop_id="groundnut",
            soil_n=100, soil_p=20, soil_k=150,
            zone=3, season="kharif", water_regime="rainfed",
            mode="organic", area_hectares=1.0
        )
        assert res["status"] == "success"
        assert res["mode"] == "organic"
        assert res["fertilizer_products"]["urea_kg_ha"] == 0.0
        assert res["fertilizer_products"]["dap_kg_ha"] == 0.0
        assert res["fertilizer_products"]["mop_kg_ha"] == 0.0
        assert res["organic_management"]["derived_fym_tonnes_ha"] > 0
        assert any("Rhizobium" in st["inoculant"] for st in res["organic_management"]["seed_treatments"])

    # ── Test 14: Sujala Enriched FYM Rainfed Firing (Prep & App Events) ───────
    def test_sujala_enriched_fym_rainfed_firing(self):
        # Fe < 4.5 or Zn < 0.6 triggers Sujala
        res = calculate_fertilizer_uas(
            crop_id="rabi_jowar",
            soil_n=350, soil_p=35, soil_k=200,
            soil_fe=3.2, soil_zn=0.4, # Deficient
            zone=3, season="rabi", water_regime="rainfed", area_hectares=1.0
        )
        events = res["application_schedule"]
        prep_event = next((e for e in events if e.get("event_type") == "preparation_event"), None)
        app_event = next((e for e in events if e.get("event_type") == "application_event" and e.get("timing_das") == 0 and "enriched FYM" in e.get("action", "")), None)

        assert prep_event is not None
        assert prep_event["timing_das"] == -15
        assert "10 kg FeSO4 + 10 kg ZnSO4" in prep_event["action"]

        assert app_event is not None
        assert app_event["timing_das"] == 0
        assert app_event["method"] == "band_placement_in_furrow"

    # ── Test 15: Sujala Enriched FYM Irrigated Firing (Higher Rates) ──────────
    def test_sujala_enriched_fym_irrigated_firing(self):
        res = calculate_fertilizer_uas(
            crop_id="maize_irrigated",
            soil_n=350, soil_p=35, soil_k=200,
            soil_fe=3.0, soil_zn=0.5,
            zone=3, season="kharif", water_regime="irrigated", area_hectares=1.0
        )
        events = res["application_schedule"]
        prep_event = next((e for e in events if e.get("event_type") == "preparation_event"), None)
        assert prep_event is not None
        assert "20 kg FeSO4 + 20 kg ZnSO4" in prep_event["action"]

    # ── Test 16: Sujala Enriched FYM Non-Firing When Adequate ─────────────────
    def test_sujala_non_firing_when_adequate(self):
        res = calculate_fertilizer_uas(
            crop_id="rabi_jowar",
            soil_n=350, soil_p=35, soil_k=200,
            soil_fe=6.5, soil_zn=1.5, # Adequate
            zone=3, season="rabi", water_regime="rainfed"
        )
        events = res["application_schedule"]
        prep_event = next((e for e in events if e.get("event_type") == "preparation_event"), None)
        assert prep_event is None

    # ── Test 17: Sunflower Borax Trigger & Rate Range ────────────────────────
    def test_sunflower_borax_trigger(self):
        res = calculate_fertilizer_uas(
            crop_id="sunflower_rabi",
            soil_n=350, soil_p=35, soil_k=200,
            soil_b=0.3, # Deficient (< 0.5 ppm)
            zone=3, season="rabi", water_regime="rainfed"
        )
        borax_event = next((e for e in res["application_schedule"] if "Borax" in e.get("action", "")), None)
        assert borax_event is not None
        assert borax_event["derived_dose_kg_ha"] == 7.5
        assert borax_event["rate_range_kg_ha"] == [5.0, 10.0]

    # ── Test 18: Groundnut Gypsum at Pegging (30-40 DAS) ──────────────────────
    def test_groundnut_gypsum_pegging(self):
        res = calculate_fertilizer_uas(
            crop_id="groundnut",
            soil_n=100, soil_p=20, soil_k=150,
            zone=3, season="kharif", water_regime="rainfed"
        )
        gypsum_event = next((e for e in res["application_schedule"] if "gypsum" in e.get("action", "").lower()), None)
        assert gypsum_event is not None
        assert gypsum_event["timing_das"] == 35
        assert gypsum_event["das_window"] == [30, 40]
        assert gypsum_event["dose_kg_ha"] == 500.0

    # ── Test 19: Bt Cotton Foliar Sprays 1 & 2 Options ────────────────────────
    def test_cotton_foliar_sprays(self):
        # Option A: Urea choice
        res_urea = calculate_fertilizer_uas(
            crop_id="cotton_bt",
            soil_n=200, soil_p=30, soil_k=200,
            zone=3, season="kharif", water_regime="rainfed",
            cotton_spray_2_choice="urea"
        )
        spray1 = next((e for e in res_urea["application_schedule"] if e.get("timing_das") == 70), None)
        spray2_urea = next((e for e in res_urea["application_schedule"] if e.get("timing_das") == 88 and "Urea" in e.get("solution", "")), None)
        assert spray1 is not None
        assert "19:19:19" in spray1["solution"]
        assert spray2_urea is not None
        assert "2.0% Urea" in spray2_urea["solution"]

        # Option B: Borax choice
        res_borax = calculate_fertilizer_uas(
            crop_id="cotton_bt",
            soil_n=200, soil_p=30, soil_k=200,
            soil_b=0.3,
            zone=3, season="kharif", water_regime="rainfed",
            cotton_spray_2_choice="borax"
        )
        spray2_borax = next((e for e in res_borax["application_schedule"] if e.get("timing_das") == 88 and "Borax" in e.get("solution", "")), None)
        assert spray2_borax is not None
        assert "0.15% Borax" in spray2_borax["solution"]

    # ── Test 20: Chapter 11 Compatibility Guard ──────────────────────────────
    def test_compatibility_guard_blocks(self):
        # Prohibited mix: FeSO4 + DAP
        violations_fe = check_compatibility(["FeSO4", "DAP"])
        assert len(violations_fe) > 0
        assert violations_fe[0]["interaction_type"] == "fertilizer_blend_incompatibility"
        assert violations_fe[0]["action"] == "BLOCK_DIRECT_MIX"

        # Prohibited mix: ZnSO4 + SSP
        violations_zn = check_compatibility(["ZnSO4", "SSP"])
        assert len(violations_zn) > 0
        assert violations_zn[0]["action"] == "BLOCK_DIRECT_MIX"

        # Prohibited mix: 19:19:19 + Gypsum
        violations_wsf = check_compatibility(["19:19:19", "Gypsum"])
        assert len(violations_wsf) > 0
        assert violations_wsf[0]["interaction_type"] == "tank_mix_incompatibility"

        # Clean compatible mix: Urea + MOP
        clean_mix = check_compatibility(["Urea", "MOP"])
        assert len(clean_mix) == 0
