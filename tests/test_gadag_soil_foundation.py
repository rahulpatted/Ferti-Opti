"""
Tests for Gadag Soil Dataset & Page 1 Farm Foundation
tests/test_gadag_soil_foundation.py
"""

import pytest
from backend.modules.soil_service import get_available_taluks, get_taluk_soil_profile
from backend.config.zone_mapping import get_taluk_zone, TALUK_ZONE_MAPPING
from backend.pipeline.farm_pipeline_15 import run_15_stage_pipeline
from backend.api.schemas import FarmAnalysisRequest


class TestGadagSoilFoundation:
    """Validation test suite for Page 1 Soil & Farm Foundation."""

    def test_1_district_gadag_taluks_available(self):
        """Test 1: Selecting Gadag returns available Gadag Taluks from dataset."""
        taluks = get_available_taluks("gadag")
        assert len(taluks) == 7
        expected_taluks = ["Gadag", "Gajendragad", "Lakshmeshwar", "Mundargi", "Nargund", "Ron", "Shirahatti"]
        assert sorted(taluks) == sorted(expected_taluks)

    def test_2_taluk_selection_populates_soil_values(self):
        """Test 2: Selecting a Taluk populates N, P, K, pH, EC, OC from the dataset."""
        for taluk in ["Gadag", "Shirahatti", "Ron", "Mundargi", "Nargund", "Gajendragad", "Lakshmeshwar"]:
            profile = get_taluk_soil_profile("gadag", taluk)
            assert profile is not None
            assert "ph" in profile and profile["ph"] > 0
            assert "ec" in profile and profile["ec"] > 0
            assert "oc" in profile and profile["oc"] > 0
            assert "n_kg_acre" in profile and profile["n_kg_acre"] > 0
            assert "p_kg_acre" in profile and profile["p_kg_acre"] > 0
            assert "k_kg_acre" in profile and profile["k_kg_acre"] > 0

    def test_3_shirahatti_zone_8_mapping(self):
        """Test 3: Select Shirahatti -> Backend context contains zone = 8 (Not Zone 4)."""
        shirahatti_zone = get_taluk_zone("gadag", "shirahatti")
        assert shirahatti_zone == 8, f"Expected Zone 8 for Shirahatti, got {shirahatti_zone}"

        profile = get_taluk_soil_profile("gadag", "shirahatti")
        assert profile["zone"] == 8

        # Run pipeline with Shirahatti
        res = run_15_stage_pipeline(
            soil_n=profile["n_kg_ha"],
            soil_p=profile["p_kg_ha"],
            soil_k=profile["k_kg_ha"],
            soil_ph=profile["ph"],
            rainfall=650,
            area_acres=5.0,
            district="gadag",
            taluk="shirahatti",
            ec=profile["ec"],
            organic_carbon=profile["oc"]
        )
        assert res["farm_context"]["district"] == "gadag"
        assert res["farm_context"]["taluk"] == "shirahatti"
        assert res["farm_context"]["zone"] == 8

    def test_4_change_taluk_updates_soil_values(self):
        """Test 4: Change Taluk -> Soil values update correctly."""
        shirahatti = get_taluk_soil_profile("gadag", "shirahatti")
        ron = get_taluk_soil_profile("gadag", "ron")
        
        # Verify distinct soil signatures between taluks
        assert shirahatti["taluk"] != ron["taluk"]
        assert shirahatti["n_kg_acre"] != ron["n_kg_acre"]
        assert shirahatti["zone"] == 8
        assert ron["zone"] == 3

    def test_5_missing_data_safety_no_crash(self):
        """Test 5: Unsupported district / missing taluk does not crash or fabricate data."""
        invalid_taluk = get_taluk_soil_profile("gadag", "non_existent")
        assert invalid_taluk is None

        unsupported_dist = get_available_taluks("unsupported_district")
        assert unsupported_dist == []

        # Pipeline with unmapped taluk handles gracefully
        res = run_15_stage_pipeline(
            soil_n=100,
            soil_p=20,
            soil_k=100,
            soil_ph=7.0,
            rainfall=600,
            area_acres=2.0,
            district="gadag",
            taluk=None
        )
        assert res["farm_context"]["zone"] is None or res["farm_context"]["zone"] >= 0

    def test_6_legacy_backup_and_pipeline_stability(self):
        """Test 6: Legacy algorithm backup is available and entire 15-stage analysis pipeline works."""
        from backend.modules.legacy import recommend_crop_legacy
        legacy_res = recommend_crop_legacy(
            soil_n=140, soil_p=25, soil_k=90, soil_ph=7.2,
            rainfall=650, season='kharif', soil_type='black', district='gadag'
        )
        assert "recommended_crop" in legacy_res
        assert legacy_res["confidence"] > 0

        # Full pipeline execution
        req = FarmAnalysisRequest(
            soil_n=120,
            soil_p=20,
            soil_k=100,
            soil_ph=7.2,
            ec=0.45,
            oc=0.6,
            rainfall=700,
            season="kharif",
            soil_type="deep black",
            area_acres=5.0,
            district="gadag",
            taluk="shirahatti",
            zone=8
        )
        full_res = run_15_stage_pipeline(req)
        assert "soil_analysis" in full_res
        assert "crop_suitability" in full_res
        assert "fertilizer_plan" in full_res
        assert "farm_context" in full_res
        assert full_res["farm_context"]["zone"] == 8
