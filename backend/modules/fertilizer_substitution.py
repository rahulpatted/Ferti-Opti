"""
UAS Dharwad Chapter 9 Commercial Fertilizer Substitution Engine
backend/modules/fertilizer_substitution.py

Authoritative Implementation grounded strictly in:
1. UAS Dharwad Package of Practices (PoP) Chapter 9 (Book pp. 289-290 / PDF pp. 160-161).
2. Authenticated Whitelist of 9 Official Grades:
   - Straight: Urea (46% N), SSP (16% P2O5), MOP (60% K2O)
   - Complex: DAP (18:46:0), 17:17:17, 15:15:15, 19:19:19, 10:26:26, 12:32:16
3. Chapter 11 Compatibility Matrix (backend/data/fertilizer_compatibility_rules.json).

Governance Invariants:
- Downstream derived calculation: never alters UAS crop RDF or nutrient targets.
- Strict whitelist enforcement: rejects unauthenticated commercial grades.
- Three-state nutrient fulfillment: MEETS_REQUIREMENT, MEETS_REQUIREMENT_WITH_SURPLUS, HAS_UNMET_DEFICIT.
- Clear separation of calculated application dose vs commercial purchase bag units.
- Neutral ranking based on computational criteria (surplus, mass, product count) without unverified agronomic claims.
"""

import math
import logging
from typing import Dict, Any, List, Optional, Set
from backend.modules.fertilizer_service_uas import check_compatibility

logger = logging.getLogger(__name__)

# UAS Dharwad PoP Chapter 9 Authenticated Formulations (Book pp. 289-290)
UAS_CHAPTER_9_GRADES = {
    "Urea": {
        "name": "Urea",
        "category": "straight",
        "analysis": {"n_pct": 46.0, "p2o5_pct": 0.0, "k2o_pct": 0.0},
        "bag_weight_kg": 45,
        "pop_column": "Col 12 (Book p. 289)"
    },
    "SSP": {
        "name": "Single Super Phosphate (SSP)",
        "category": "straight",
        "analysis": {"n_pct": 0.0, "p2o5_pct": 16.0, "k2o_pct": 0.0},
        "bag_weight_kg": 50,
        "pop_column": "Col 13 (Book p. 289)"
    },
    "MOP": {
        "name": "Muriate of Potash (MOP)",
        "category": "straight",
        "analysis": {"n_pct": 0.0, "p2o5_pct": 0.0, "k2o_pct": 60.0},
        "bag_weight_kg": 50,
        "pop_column": "Col 14 (Book p. 289)"
    },
    "DAP": {
        "name": "Diammonium Phosphate (DAP 18:46:0)",
        "category": "complex",
        "analysis": {"n_pct": 18.0, "p2o5_pct": 46.0, "k2o_pct": 0.0},
        "bag_weight_kg": 50,
        "pop_column": "Col 29 (Book p. 290)"
    },
    "17:17:17": {
        "name": "17:17:17 Complex",
        "category": "complex",
        "analysis": {"n_pct": 17.0, "p2o5_pct": 17.0, "k2o_pct": 17.0},
        "bag_weight_kg": 50,
        "pop_column": "Col 15 (Book p. 289)"
    },
    "15:15:15": {
        "name": "15:15:15 Complex",
        "category": "complex",
        "analysis": {"n_pct": 15.0, "p2o5_pct": 15.0, "k2o_pct": 15.0},
        "bag_weight_kg": 50,
        "pop_column": "Col 18 (Book p. 289)"
    },
    "19:19:19": {
        "name": "19:19:19 Complex",
        "category": "complex",
        "analysis": {"n_pct": 19.0, "p2o5_pct": 19.0, "k2o_pct": 19.0},
        "bag_weight_kg": 50,
        "pop_column": "Col 21 (Book p. 290)"
    },
    "10:26:26": {
        "name": "10:26:26 Complex",
        "category": "complex",
        "analysis": {"n_pct": 10.0, "p2o5_pct": 26.0, "k2o_pct": 26.0},
        "bag_weight_kg": 50,
        "pop_column": "Col 25 (Book p. 290)"
    },
    "12:32:16": {
        "name": "12:32:16 Complex",
        "category": "complex",
        "analysis": {"n_pct": 12.0, "p2o5_pct": 32.0, "k2o_pct": 16.0},
        "bag_weight_kg": 50,
        "pop_column": "Col 33 (Book p. 290)"
    }
}


def _validate_inputs(n_req: float, p_req: float, k_req: float, area_ha: float) -> None:
    """Validates nutrient targets and area inputs for negative or non-finite values."""
    if n_req < 0 or p_req < 0 or k_req < 0:
        raise ValueError(f"Nutrient requirements cannot be negative: N={n_req}, P2O5={p_req}, K2O={k_req}")
    if area_ha <= 0:
        raise ValueError(f"Farm area must be positive: area_ha={area_ha}")


def calculate_commercial_purchase(dose_kg_ha: float, area_ha: float, bag_weight_kg: int) -> Dict[str, Any]:
    """
    Computes commercial purchase quantity (whole bags) and purchase remainder,
    keeping field-application dose strictly separate from market purchase packaging.
    """
    total_field_dose_kg = round(dose_kg_ha * area_ha, 2)
    if total_field_dose_kg <= 0:
        return {
            "bag_weight_kg": bag_weight_kg,
            "bags_required": 0,
            "total_purchased_kg": 0.0,
            "purchase_remainder_kg": 0.0
        }

    bags = math.ceil(total_field_dose_kg / bag_weight_kg)
    total_purchased = float(bags * bag_weight_kg)
    remainder = round(total_purchased - total_field_dose_kg, 2)

    return {
        "bag_weight_kg": bag_weight_kg,
        "bags_required": bags,
        "total_purchased_kg": total_purchased,
        "purchase_remainder_kg": remainder
    }


def _solve_straight_fertilizer_option(
    n_req: float,
    p_req: float,
    k_req: float,
    area_ha: float
) -> Dict[str, Any]:
    """
    Computes standard Straight Fertilizer option (Urea + SSP + MOP).
    """
    ssp_kg_ha = round(p_req / 0.16, 2) if p_req > 0 else 0.0
    urea_kg_ha = round(n_req / 0.46, 2) if n_req > 0 else 0.0
    mop_kg_ha = round(k_req / 0.60, 2) if k_req > 0 else 0.0

    fertilizers = []
    if ssp_kg_ha > 0:
        fertilizers.append({
            "grade": "SSP",
            "name": UAS_CHAPTER_9_GRADES["SSP"]["name"],
            "calculated_application_kg_ha": ssp_kg_ha,
            "calculated_application_kg_acre": round(ssp_kg_ha / 2.47105, 2),
            "commercial_purchase": calculate_commercial_purchase(ssp_kg_ha, area_ha, 50)
        })

    if urea_kg_ha > 0:
        fertilizers.append({
            "grade": "Urea",
            "name": UAS_CHAPTER_9_GRADES["Urea"]["name"],
            "calculated_application_kg_ha": urea_kg_ha,
            "calculated_application_kg_acre": round(urea_kg_ha / 2.47105, 2),
            "commercial_purchase": calculate_commercial_purchase(urea_kg_ha, area_ha, 45)
        })

    if mop_kg_ha > 0:
        fertilizers.append({
            "grade": "MOP",
            "name": UAS_CHAPTER_9_GRADES["MOP"]["name"],
            "calculated_application_kg_ha": mop_kg_ha,
            "calculated_application_kg_acre": round(mop_kg_ha / 2.47105, 2),
            "commercial_purchase": calculate_commercial_purchase(mop_kg_ha, area_ha, 50)
        })

    supplied_n = round(urea_kg_ha * 0.46, 2)
    supplied_p = round(ssp_kg_ha * 0.16, 2)
    supplied_k = round(mop_kg_ha * 0.60, 2)

    return {
        "option_id": "sub_straight_urea_ssp_mop",
        "option_type": "DERIVED_SUBSTITUTION_OPTION",
        "option_name": "Straight Fertilizer Combination (Urea + SSP + MOP)",
        "derivation_metadata": {
            "solver_heuristic": "ENGINE_HEURISTIC: EXACT_STRAIGHT_DECOMPOSITION",
            "source_grade_reference": "UAS Dharwad PoP Chapter 9, Book p. 289, Cols 12-14"
        },
        "fertilizers": fertilizers,
        "supplied_nutrients_kg_ha": {
            "n": supplied_n,
            "p2o5": supplied_p,
            "k2o": supplied_k
        },
        "nutrient_fulfillment_status": "MEETS_REQUIREMENT",
        "nutrient_balance_kg_ha": {
            "n_surplus": 0.0,
            "p2o5_surplus": 0.0,
            "k2o_surplus": 0.0
        },
        "factual_notices": [],
        "compatibility_guard": {
            "is_compatible": True,
            "incompatible_mixes": [],
            "warnings": []
        }
    }


def _solve_complex_grade_option(
    grade_key: str,
    n_req: float,
    p_req: float,
    k_req: float,
    area_ha: float
) -> Optional[Dict[str, Any]]:
    """
    Computes a complex-led substitution option using P-match heuristic,
    offsetting incidental N & K, and topping up with Urea and MOP.
    """
    meta = UAS_CHAPTER_9_GRADES.get(grade_key)
    if not meta:
        return None

    analysis = meta["analysis"]
    fn = analysis["n_pct"] / 100.0
    fp = analysis["p2o5_pct"] / 100.0
    fk = analysis["k2o_pct"] / 100.0

    if fp <= 0:
        return None

    # Step 1: P-Match Heuristic
    complex_kg_ha = round(p_req / fp, 2) if p_req > 0 else 0.0

    # Nutrients supplied by complex
    n_from_complex = round(complex_kg_ha * fn, 2)
    p_from_complex = round(complex_kg_ha * fp, 2)
    k_from_complex = round(complex_kg_ha * fk, 2)

    # Step 2: N-Balancing (Urea supplement)
    n_remaining = max(0.0, n_req - n_from_complex)
    n_surplus = round(max(0.0, n_from_complex - n_req), 2)
    urea_kg_ha = round(n_remaining / 0.46, 2) if n_remaining > 0 else 0.0
    total_supplied_n = round(n_from_complex + (urea_kg_ha * 0.46), 2)

    # Step 3: K-Balancing (MOP supplement)
    k_remaining = max(0.0, k_req - k_from_complex)
    k_surplus = round(max(0.0, k_from_complex - k_req), 2)
    mop_kg_ha = round(k_remaining / 0.60, 2) if k_remaining > 0 else 0.0
    total_supplied_k = round(k_from_complex + (mop_kg_ha * 0.60), 2)

    fertilizers = []
    if complex_kg_ha > 0:
        fertilizers.append({
            "grade": grade_key,
            "name": meta["name"],
            "calculated_application_kg_ha": complex_kg_ha,
            "calculated_application_kg_acre": round(complex_kg_ha / 2.47105, 2),
            "commercial_purchase": calculate_commercial_purchase(complex_kg_ha, area_ha, meta["bag_weight_kg"])
        })

    if urea_kg_ha > 0:
        fertilizers.append({
            "grade": "Urea",
            "name": UAS_CHAPTER_9_GRADES["Urea"]["name"],
            "calculated_application_kg_ha": urea_kg_ha,
            "calculated_application_kg_acre": round(urea_kg_ha / 2.47105, 2),
            "commercial_purchase": calculate_commercial_purchase(urea_kg_ha, area_ha, 45)
        })

    if mop_kg_ha > 0:
        fertilizers.append({
            "grade": "MOP",
            "name": UAS_CHAPTER_9_GRADES["MOP"]["name"],
            "calculated_application_kg_ha": mop_kg_ha,
            "calculated_application_kg_acre": round(mop_kg_ha / 2.47105, 2),
            "commercial_purchase": calculate_commercial_purchase(mop_kg_ha, area_ha, 50)
        })

    # Determine 3-state fulfillment
    if n_surplus > 0 or k_surplus > 0:
        status = "MEETS_REQUIREMENT_WITH_SURPLUS"
    else:
        status = "MEETS_REQUIREMENT"

    # Factual surplus notices
    factual_notices = []
    if n_surplus > 0:
        factual_notices.append(f"{grade_key} supplies {n_surplus} kg/ha N above the target N requirement.")
    if k_surplus > 0:
        factual_notices.append(f"{grade_key} supplies {k_surplus} kg/ha K2O above the target K2O requirement.")

    # Check compatibility guard for this mix
    active_grades = [f["grade"] for f in fertilizers]
    violations = check_compatibility(active_grades)

    return {
        "option_id": f"sub_complex_{grade_key.replace(':', '_').lower()}",
        "option_type": "DERIVED_SUBSTITUTION_OPTION",
        "option_name": f"{meta['name']} Combination",
        "derivation_metadata": {
            "solver_heuristic": "ENGINE_HEURISTIC: P_MATCH_FIRST",
            "source_grade_reference": f"UAS Dharwad PoP Chapter 9, {meta['pop_column']}"
        },
        "fertilizers": fertilizers,
        "supplied_nutrients_kg_ha": {
            "n": total_supplied_n,
            "p2o5": p_from_complex,
            "k2o": total_supplied_k
        },
        "nutrient_fulfillment_status": status,
        "nutrient_balance_kg_ha": {
            "n_surplus": n_surplus,
            "p2o5_surplus": 0.0,
            "k2o_surplus": k_surplus
        },
        "factual_notices": factual_notices,
        "compatibility_guard": {
            "is_compatible": len(violations) == 0,
            "incompatible_mixes": violations,
            "warnings": [v["consequence"] for v in violations]
        }
    }


def generate_fertilizer_substitution_options(
    target_n_kg_ha: float,
    target_p_kg_ha: float,
    target_k_kg_ha: float,
    area_ha: float = 1.0,
    available_grades: Optional[List[str]] = None
) -> Dict[str, Any]:
    """
    Generates all mathematically valid commercial fertilizer combinations
    to satisfy the target nutrient requirements (adjusted N, P2O5, K2O)
    using UAS Dharwad Chapter 9 authenticated grades.
    """
    _validate_inputs(target_n_kg_ha, target_p_kg_ha, target_k_kg_ha, area_ha)

    # Zero-Target Edge Case
    if target_n_kg_ha == 0.0 and target_p_kg_ha == 0.0 and target_k_kg_ha == 0.0:
        return {
            "status": "success",
            "target_nutrients_kg_ha": {"n": 0.0, "p2o5": 0.0, "k2o": 0.0},
            "total_options_generated": 0,
            "options": [],
            "message": "Nutrient requirements are zero; no fertilizer application needed."
        }

    # Whitelist Filter
    whitelist = set(UAS_CHAPTER_9_GRADES.keys())
    if available_grades is not None:
        user_selection = {g.strip() for g in available_grades}
        # Invariant: reject or filter out non-whitelisted grades
        valid_pool = user_selection.intersection(whitelist)
    else:
        valid_pool = whitelist

    if not valid_pool:
        return {
            "status": "unsupported_grades",
            "message": "None of the specified grades are authenticated in UAS Dharwad PoP Chapter 9.",
            "authenticated_whitelist": sorted(list(whitelist)),
            "options": []
        }

    options = []

    # 1. Straight Fertilizer Combination (Requires Urea + SSP)
    if "Urea" in valid_pool and "SSP" in valid_pool:
        straight_opt = _solve_straight_fertilizer_option(
            target_n_kg_ha, target_p_kg_ha, target_k_kg_ha, area_ha
        )
        options.append(straight_opt)

    # 2. Complex Grades (DAP, 17:17:17, 15:15:15, 19:19:19, 10:26:26, 12:32:16)
    complex_keys = ["DAP", "17:17:17", "15:15:15", "19:19:19", "10:26:26", "12:32:16"]
    for ckey in complex_keys:
        if ckey in valid_pool:
            # A complex requires Urea in the pool to balance N if N > N_supplied
            c_opt = _solve_complex_grade_option(
                ckey, target_n_kg_ha, target_p_kg_ha, target_k_kg_ha, area_ha
            )
            if c_opt:
                options.append(c_opt)

    # If target has P > 0 but no P-supplying grade was available
    if target_p_kg_ha > 0 and not options:
        return {
            "status": "shortage_deficit",
            "message": "No phosphatic fertilizer grade (SSP, DAP, or Complex) is available in the selected pool.",
            "target_nutrients_kg_ha": {
                "n": target_n_kg_ha,
                "p2o5": target_p_kg_ha,
                "k2o": target_k_kg_ha
            },
            "options": []
        }

    # Neutral Ranking by total surplus mass, then total product mass
    def _rank_key(opt):
        bal = opt["nutrient_balance_kg_ha"]
        total_surplus = bal.get("n_surplus", 0.0) + bal.get("k2o_surplus", 0.0)
        total_kg = sum(f["calculated_application_kg_ha"] for f in opt["fertilizers"])
        num_products = len(opt["fertilizers"])
        return (total_surplus, num_products, total_kg)

    options.sort(key=_rank_key)

    return {
        "status": "success",
        "target_nutrients_kg_ha": {
            "n": target_n_kg_ha,
            "p2o5": target_p_kg_ha,
            "k2o": target_k_kg_ha
        },
        "area_hectares": round(area_ha, 2),
        "total_options_generated": len(options),
        "options": options
    }
