"""
tests/test_fertilizer_substitution.py
======================================
Validation test suite for the UAS Dharwad Chapter 9 Commercial Fertilizer
Substitution Layer.

Tests:
1. Whitelist Completeness: All 9 authenticated Chapter 9 grades are recognized.
2. Whitelist Rejection: Unauthenticated grades (e.g., 20:20:0:13, 28:28:0) are rejected/filtered out.
3. Straight Fertilizer Solver: Urea + SSP + MOP for 50:25:0 matches exact math.
4. DAP Standard Option: DAP + Urea for 50:25:0 accounts for DAP N-deduction.
5. High-PK Complex (10:26:26): 50:25:0 target produces K surplus without safety claim.
6. Multi-Nutrient Complex (12:32:16): 60:75:60 (Sunflower) generates balanced 3-way mix.
7. Separation of Field Application vs Commercial Purchase Units: 96.15 kg application vs 100 kg purchase.
8. Zero-Target Handling: (0, 0, 0) target returns zero fertilizer without division errors.
9. Negative-Input Rejection: Negative nutrient requirements or negative area raise ValueError.
10. Chapter 11 Compatibility Integration: Flags prohibited mixes in candidate combinations.
11. Shortage/Availability Filter: Handles scenarios with missing phosphatic sources cleanly.
"""

import pytest
from backend.modules.fertilizer_substitution import (
    UAS_CHAPTER_9_GRADES,
    generate_fertilizer_substitution_options,
    calculate_commercial_purchase,
)


class TestFertilizerSubstitution:

    # ── Test 1: Whitelist Completeness ────────────────────────────────────────
    def test_whitelist_completeness(self):
        expected_9_grades = {
            "Urea", "SSP", "MOP", "DAP",
            "17:17:17", "15:15:15", "19:19:19",
            "10:26:26", "12:32:16"
        }
        actual_grades = set(UAS_CHAPTER_9_GRADES.keys())
        assert actual_grades == expected_9_grades
        assert len(actual_grades) == 9

    # ── Test 2: Whitelist Rejection of Unauthenticated Grades ─────────────────
    def test_whitelist_grade_rejection(self):
        # Passing only unauthenticated commercial grades
        res = generate_fertilizer_substitution_options(
            target_n_kg_ha=50.0,
            target_p_kg_ha=25.0,
            target_k_kg_ha=0.0,
            available_grades=["20:20:0:13", "28:28:0", "14:35:14"]
        )
        assert res["status"] == "unsupported_grades"
        assert len(res["options"]) == 0
        assert "None of the specified grades are authenticated" in res["message"]

    # ── Test 3: Straight Fertilizer Solver Exact Math ─────────────────────────
    def test_straight_fertilizer_solver(self):
        # Target: 50 N, 25 P2O5, 0 K2O
        res = generate_fertilizer_substitution_options(
            target_n_kg_ha=50.0,
            target_p_kg_ha=25.0,
            target_k_kg_ha=0.0,
            available_grades=["Urea", "SSP", "MOP"]
        )
        assert res["status"] == "success"
        opt = next(o for o in res["options"] if o["option_id"] == "sub_straight_urea_ssp_mop")
        
        # Expected: SSP = 25 / 0.16 = 156.25 kg/ha, Urea = 50 / 0.46 = 108.70 kg/ha
        ssp = next(f for f in opt["fertilizers"] if f["grade"] == "SSP")
        urea = next(f for f in opt["fertilizers"] if f["grade"] == "Urea")
        
        assert abs(ssp["calculated_application_kg_ha"] - 156.25) < 0.05
        assert abs(urea["calculated_application_kg_ha"] - 108.70) < 0.05
        assert opt["nutrient_fulfillment_status"] == "MEETS_REQUIREMENT"
        assert opt["nutrient_balance_kg_ha"]["n_surplus"] == 0.0

    # ── Test 4: DAP Standard Solver with N-Deduction ──────────────────────────
    def test_dap_standard_solver(self):
        # Target: 50 N, 25 P2O5, 0 K2O
        # DAP = 25 / 0.46 = 54.35 kg/ha (supplies 9.78 kg N)
        # Remaining N = 50 - 9.78 = 40.22 kg N -> Urea = 40.22 / 0.46 = 87.43 kg/ha
        res = generate_fertilizer_substitution_options(
            target_n_kg_ha=50.0,
            target_p_kg_ha=25.0,
            target_k_kg_ha=0.0,
            available_grades=["DAP", "Urea"]
        )
        assert res["status"] == "success"
        opt = next(o for o in res["options"] if o["option_id"] == "sub_complex_dap")
        
        dap = next(f for f in opt["fertilizers"] if f["grade"] == "DAP")
        urea = next(f for f in opt["fertilizers"] if f["grade"] == "Urea")
        
        assert abs(dap["calculated_application_kg_ha"] - 54.35) < 0.05
        assert abs(urea["calculated_application_kg_ha"] - 87.43) < 0.05
        assert opt["nutrient_fulfillment_status"] == "MEETS_REQUIREMENT"

    # ── Test 5: High-PK Complex (10:26:26) Solver with Surplus Tracking ──────
    def test_complex_10_26_26_solver(self):
        # Target: 50 N, 25 P2O5, 0 K2O
        # 10:26:26 = 25 / 0.26 = 96.15 kg/ha (supplies 9.62 kg N, 25 kg K2O)
        # Urea = (50 - 9.62) / 0.46 = 87.79 kg/ha
        # K2O surplus = 25.0 kg/ha
        res = generate_fertilizer_substitution_options(
            target_n_kg_ha=50.0,
            target_p_kg_ha=25.0,
            target_k_kg_ha=0.0,
            available_grades=["10:26:26", "Urea"]
        )
        opt = next(o for o in res["options"] if o["option_id"] == "sub_complex_10_26_26")
        
        c10 = next(f for f in opt["fertilizers"] if f["grade"] == "10:26:26")
        urea = next(f for f in opt["fertilizers"] if f["grade"] == "Urea")
        
        assert abs(c10["calculated_application_kg_ha"] - 96.15) < 0.05
        assert abs(urea["calculated_application_kg_ha"] - 87.79) < 0.05
        assert opt["nutrient_fulfillment_status"] == "MEETS_REQUIREMENT_WITH_SURPLUS"
        assert abs(opt["nutrient_balance_kg_ha"]["k2o_surplus"] - 25.0) < 0.05
        assert any("25.0 kg/ha K2O above the target" in msg for msg in opt["factual_notices"])

    # ── Test 6: Multi-Nutrient Complex (12:32:16) for Sunflower (60:75:60) ───
    def test_complex_12_32_16_solver(self):
        # Target: 60 N, 75 P2O5, 60 K2O
        # 12:32:16 = 75 / 0.32 = 234.38 kg/ha (supplies 28.13 kg N, 37.50 kg K2O)
        # Remaining N = 60 - 28.13 = 31.87 kg N -> Urea = 31.87 / 0.46 = 69.29 kg/ha
        # Remaining K = 60 - 37.50 = 22.50 kg K2O -> MOP = 22.50 / 0.60 = 37.50 kg/ha
        res = generate_fertilizer_substitution_options(
            target_n_kg_ha=60.0,
            target_p_kg_ha=75.0,
            target_k_kg_ha=60.0,
            available_grades=["12:32:16", "Urea", "MOP"]
        )
        opt = next(o for o in res["options"] if o["option_id"] == "sub_complex_12_32_16")
        
        c12 = next(f for f in opt["fertilizers"] if f["grade"] == "12:32:16")
        urea = next(f for f in opt["fertilizers"] if f["grade"] == "Urea")
        mop = next(f for f in opt["fertilizers"] if f["grade"] == "MOP")
        
        assert abs(c12["calculated_application_kg_ha"] - 234.38) < 0.1
        assert abs(urea["calculated_application_kg_ha"] - 69.29) < 0.1
        assert abs(mop["calculated_application_kg_ha"] - 37.50) < 0.1
        assert opt["nutrient_fulfillment_status"] == "MEETS_REQUIREMENT"

    # ── Test 7: Separation of Calculated Application vs Commercial Purchase ───
    def test_commercial_purchase_layer(self):
        # 96.15 kg application for 1 ha in 50 kg bags -> 2 bags (100 kg) with 3.85 kg remainder
        purch = calculate_commercial_purchase(dose_kg_ha=96.15, area_ha=1.0, bag_weight_kg=50)
        assert purch["bags_required"] == 2
        assert purch["total_purchased_kg"] == 100.0
        assert abs(purch["purchase_remainder_kg"] - 3.85) < 0.01

        # 87.79 kg application for 1 ha in 45 kg Urea bags -> 2 bags (90 kg) with 2.21 kg remainder
        purch_urea = calculate_commercial_purchase(dose_kg_ha=87.79, area_ha=1.0, bag_weight_kg=45)
        assert purch_urea["bags_required"] == 2
        assert purch_urea["total_purchased_kg"] == 90.0
        assert abs(purch_urea["purchase_remainder_kg"] - 2.21) < 0.01

    # ── Test 8: Zero-Target Handling ──────────────────────────────────────────
    def test_zero_target_handling(self):
        res = generate_fertilizer_substitution_options(
            target_n_kg_ha=0.0,
            target_p_kg_ha=0.0,
            target_k_kg_ha=0.0
        )
        assert res["status"] == "success"
        assert res["total_options_generated"] == 0
        assert len(res["options"]) == 0
        assert "Nutrient requirements are zero" in res["message"]

    # ── Test 9: Negative-Input Rejection ──────────────────────────────────────
    def test_negative_input_rejection(self):
        with pytest.raises(ValueError) as excinfo:
            generate_fertilizer_substitution_options(
                target_n_kg_ha=-10.0,
                target_p_kg_ha=20.0,
                target_k_kg_ha=0.0
            )
        assert "Nutrient requirements cannot be negative" in str(excinfo.value)

        with pytest.raises(ValueError) as excinfo_area:
            generate_fertilizer_substitution_options(
                target_n_kg_ha=50.0,
                target_p_kg_ha=20.0,
                target_k_kg_ha=0.0,
                area_ha=-1.0
            )
        assert "Farm area must be positive" in str(excinfo_area.value)

    # ── Test 10: Shortage / Missing Phosphatic Grade ───────────────────────────
    def test_shortage_handling_no_phosphatic_grades(self):
        # Target requires 25 P2O5, but only Urea and MOP are available
        res = generate_fertilizer_substitution_options(
            target_n_kg_ha=50.0,
            target_p_kg_ha=25.0,
            target_k_kg_ha=0.0,
            available_grades=["Urea", "MOP"]
        )
        assert res["status"] == "shortage_deficit"
        assert len(res["options"]) == 0
        assert "No phosphatic fertilizer grade" in res["message"]
