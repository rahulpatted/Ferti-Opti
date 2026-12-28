"""
🎯 Agricultural Decision Intelligence Engine v2 (Sandbox Implementation)
backend/modules/crop_selection_v2.py

Milestone 4 Isolated Sandbox Implementation implementing:
- Priority 1: Mandatory Agronomic Hard Gates & Safe Exit (NO_SUITABLE_CANDIDATE)
- Priority 2: Candidate Evaluation Decoupled from Presentation Truncation
- Priority 3: Dynamic Economic Scoring & Metric Preservation
- Priority 4: Explicit Selection Safety Contract (Validation Independence)

Governance & Architecture Constraints:
- Production code and frozen baseline selection module (crop_selection.py) remain untouched.
- Feature-flag gated via ENABLE_EXPANDED_EVALUATION.
- All 15 root stage keys and FarmAnalysisResponse schema preserved.
"""

import os
import csv
import math
import logging
from typing import Dict, Any, List, Optional, Tuple

from backend.config.settings import (
    CROP_WEATHER_PROFILES,
    MARKET_TRENDS,
    IRRIGATION_REQUIREMENT,
    DISTRICT_CROP_PRIORITY,
    CROP_ECONOMICS,
    DISTRICT_MARKET_PRICES,
    MSP_DATA,
)
from backend.modules.market_intelligence import analyze_market_intelligence

logger = logging.getLogger(__name__)

# Path to authoritative PoP dataset
SUITABILITY_CSV_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)), "data", "crop_suitability.csv"
)

# Cached authoritative crop constraints
_CROP_POP_LIMITS: Optional[Dict[str, Dict[str, Any]]] = None


def get_crop_pop_limits() -> Dict[str, Dict[str, Any]]:
    """Loads and caches authoritative agrometeorological limits for all 17 crops."""
    global _CROP_POP_LIMITS
    if _CROP_POP_LIMITS is not None:
        return _CROP_POP_LIMITS

    limits = {}
    if os.path.exists(SUITABILITY_CSV_PATH):
        with open(SUITABILITY_CSV_PATH, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                cid = row["crop_id"]
                limits[cid] = {
                    "crop_name": row.get("crop_name", cid),
                    "season": row.get("season", ""),
                    "water_regime": row.get("water_regime", ""),
                    "ph_min": float(row["ph_min"]) if row.get("ph_min") else 5.5,
                    "ph_max": float(row["ph_max"]) if row.get("ph_max") else 8.5,
                    "ph_optimal_min": float(row["ph_optimal_min"]) if row.get("ph_optimal_min") else 6.5,
                    "ph_optimal_max": float(row["ph_optimal_max"]) if row.get("ph_optimal_max") else 7.5,
                    "min_rainfall_mm": float(row["min_rainfall_mm"]) if row.get("min_rainfall_mm") else 300.0,
                    "max_rainfall_mm": float(row["max_rainfall_mm"]) if row.get("max_rainfall_mm") else 1000.0,
                    "drought_tolerance": row.get("drought_tolerance", "MEDIUM"),
                }
    _CROP_POP_LIMITS = limits
    return limits


# ==============================================================================
# LAYER 1: MANDATORY AGRONOMIC HARD GATES
# ==============================================================================

def evaluate_mandatory_constraints(
    crop: str,
    season: str,
    soil_ph: Optional[float],
    rainfall: Optional[float],
    irrigation_available: bool,
) -> Tuple[bool, List[str]]:
    """
    Evaluates whether a candidate crop satisfies mandatory Layer 1 physical constraints.
    Returns (is_feasible, list_of_disqualification_reasons).
    """
    limits_map = get_crop_pop_limits()
    limits = limits_map.get(crop)
    if not limits:
        # Unknown crop cannot pass mandatory constraints without data
        return False, [f"No authoritative PoP suitability record for crop '{crop}'"]

    reasons = []

    # 1. Seasonal Compatibility
    req_season = limits.get("season", "").lower()
    in_season = str(season).lower().strip()
    if req_season and in_season not in req_season and "annual" not in req_season:
        reasons.append(f"Season mismatch: requires {limits['season']}, farm season is {season}")

    # 2. Water Availability & Irrigation Feasibility
    water_regime = limits.get("water_regime", "").lower()
    crop_water_req = IRRIGATION_REQUIREMENT.get(crop, "medium")
    if not irrigation_available and "irrigated" in water_regime and "rainfed" not in water_regime:
        reasons.append("Requires irrigation but farm has no irrigation access")
    elif not irrigation_available and crop_water_req in ("high", "very_high"):
        min_rain = limits.get("min_rainfall_mm", 400.0)
        if rainfall is not None and rainfall < min_rain:
            reasons.append(f"High water demand ({crop_water_req}) with insufficient rain ({rainfall} mm < {min_rain} mm)")

    # 3. Soil pH Survival Boundary
    if soil_ph is not None:
        ph_min = limits.get("ph_min", 5.5)
        ph_max = limits.get("ph_max", 8.5)
        if soil_ph < ph_min:
            reasons.append(f"Soil pH {soil_ph:.1f} is below minimum biological survival limit {ph_min:.1f}")
        elif soil_ph > ph_max:
            reasons.append(f"Soil pH {soil_ph:.1f} exceeds maximum biological survival limit {ph_max:.1f}")

    is_feasible = (len(reasons) == 0)
    return is_feasible, reasons


from backend.utils.helpers import CANONICAL_CROP_MAP


# ==============================================================================
# LAYER 2: DYNAMIC COMPARATIVE SCORING & ECONOMICS
# ==============================================================================

def compute_candidate_economics(
    crop: str,
    district: str,
    area_ha: float,
) -> Dict[str, Any]:
    """
    Calculates comparable farm economics for a candidate crop without synthetic constants.
    Preserves raw revenue, cost, net profit, and ROI with complete parameter traceability.
    """
    district_cl = district.lower().strip()
    canon_crop = CANONICAL_CROP_MAP.get(crop, crop)

    # 1. Yield & Cost Lookup (Quintals / Hectare & INR / Hectare)
    if crop in CROP_ECONOMICS:
        econ = CROP_ECONOMICS[crop]
        yield_source = "CROP_ECONOMICS_EXPLICIT_BENCHMARK"
        cost_source = "CROP_ECONOMICS_EXPLICIT_BENCHMARK"
    elif canon_crop in CROP_ECONOMICS:
        econ = CROP_ECONOMICS[canon_crop]
        yield_source = f"CROP_ECONOMICS_CANONICAL_MAP ({canon_crop})"
        cost_source = f"CROP_ECONOMICS_CANONICAL_MAP ({canon_crop})"
    else:
        econ = {"yield_q_ha": 20.0, "price_q": 3000.0, "base_cost_ha": 20000.0}
        yield_source = "BACKEND_CONFIGURED_DEFAULT"
        cost_source = "BACKEND_CONFIGURED_DEFAULT"

    yield_q_ha = float(econ.get("yield_q_ha", 20.0))
    base_cost_ha = float(econ.get("base_cost_ha", 20000.0))

    # 2. Price Lookup (INR / Quintal)
    std_price = None
    dist_prices = DISTRICT_MARKET_PRICES.get(district_cl, {})
    if crop in dist_prices:
        std_price = float(dist_prices[crop])
        price_source = f"DISTRICT_MANDI_PRICE ({district_cl})"
    elif canon_crop in dist_prices:
        std_price = float(dist_prices[canon_crop])
        price_source = f"DISTRICT_MANDI_PRICE_CANONICAL ({district_cl}:{canon_crop})"
    else:
        std_price = float(econ.get("price_q", 3000.0))
        price_source = "CROP_ECONOMICS_BENCHMARK_PRICE"

    # MSP Support: Government of India CACP / DAC&FW Kharif & Rabi 2023-24
    msp_price = float(MSP_DATA.get(crop, MSP_DATA.get(canon_crop, 0.0)))
    if msp_price > 0 and (std_price is None or msp_price > std_price):
        effective_price = msp_price
        price_source = f"MSP_2023_24_CACP ({crop if crop in MSP_DATA else canon_crop})"
    else:
        effective_price = float(std_price if std_price is not None else 3000.0)

    # 3. Mathematical Reconciliation (Exact to Rupee)
    total_cost = round(base_cost_ha * area_ha, 2)
    gross_revenue = round(yield_q_ha * area_ha * effective_price, 2)
    net_profit = round(gross_revenue - total_cost, 2)

    roi_pct = round((net_profit / total_cost) * 100.0, 2) if total_cost > 0 else 0.0

    # Normalized Economic Score (0-100) for comparative ranking
    if net_profit <= 0 or total_cost <= 0:
        normalized_econ_score = 0.0
    else:
        normalized_econ_score = round(min(100.0, max(0.0, roi_pct / 2.5)), 2)

    prov_status = (
        "AUTHENTICATED_PRIMARY"
        if ("MSP" in price_source or "DISTRICT" in price_source)
        and "DEFAULT" not in yield_source
        and "DEFAULT" not in cost_source
        else "BACKEND_CONFIGURED_DEFAULT"
    )

    return {
        "yield_q_ha": yield_q_ha,
        "yield_unit": "q/ha",
        "yield_source": yield_source,
        "effective_price_rs_q": effective_price,
        "price_unit": "INR/quintal",
        "price_source": price_source,
        "price_location": district,
        "gross_revenue_rs": gross_revenue,
        "base_cost_rs_ha": base_cost_ha,
        "cost_unit": "INR/ha",
        "cost_source": cost_source,
        "total_cost_rs": total_cost,
        "net_profit_rs": net_profit,
        "roi_pct": roi_pct,
        "normalized_econ_score": normalized_econ_score,
        "provenance_status": prov_status,
        "supported_for_ranking": (prov_status == "AUTHENTICATED_PRIMARY"),
    }


def score_candidate_v2(
    crop: str,
    soil_score: float,
    climate_score: float,
    econ_data: Dict[str, Any],
    risk_score: float,
    market_score: float,
    sustainability_score: float,
    district_priority: float,
    irrigation_available: bool,
) -> Tuple[float, Dict[str, Any]]:
    """
    Multi-objective scoring formula with dynamic economics and zero universal offset.
    """
    req = CROP_WEATHER_PROFILES.get(crop, {})
    econ = econ_data or {}

    # Economic score is dynamic from candidate financials (0-100)
    # Policy: Unsupported economics cannot contribute an unearned economic score
    # Default to 0.0 if missing, empty, malformed, non-finite (NaN/Inf), or unsupported
    if not econ.get("supported_for_ranking", True):
        economic_score = 0.0
    else:
        try:
            val = float(econ.get("normalized_econ_score", 0.0))
            if math.isnan(val) or math.isinf(val):
                economic_score = 0.0
            else:
                economic_score = round(max(0.0, min(100.0, val)), 2)
        except (ValueError, TypeError):
            economic_score = 0.0

    final_score = (
        soil_score
        + climate_score
        + market_score
        + economic_score
        + sustainability_score
        - risk_score
    )

    # Irrigation Penalty
    irrigation_penalty = 0
    crop_water_req = IRRIGATION_REQUIREMENT.get(crop, "medium")
    if not irrigation_available and crop_water_req in ("high", "very_high"):
        irrigation_penalty = 20
        final_score -= irrigation_penalty

    # Climate Resilience Bonus
    resilience_bonus = 0
    drought_tol = req.get("drought_tolerance", "medium")
    if drought_tol == "very_high":
        resilience_bonus = 15
    elif drought_tol == "high":
        resilience_bonus = 10
    elif drought_tol == "medium":
        resilience_bonus = 5
    final_score += resilience_bonus

    # Market Risk
    market_data = MARKET_TRENDS.get(crop, {})
    price_stability = market_data.get("price_stability", 70)
    demand = market_data.get("demand", 70)
    market_risk = 100 - price_stability

    breakdown = {
        "soil_score": round(soil_score, 2),
        "climate_score": round(climate_score, 2),
        "profit_score": round(economic_score, 2),
        "economic_score": round(economic_score, 2),
        "market_score": round(market_score, 2),
        "risk_score": round(risk_score, 2),
        "sustainability_score": round(sustainability_score, 2),
        "district_priority": district_priority,
        "irrigation_penalty": irrigation_penalty,
        "resilience_bonus": resilience_bonus,
        "market_risk": market_risk,
        "demand": demand,
        "price_stability": price_stability,
        "crop_water_req": crop_water_req,
        "drought_tolerance": drought_tol,
        "raw_net_profit_rs": econ.get("net_profit_rs"),
        "raw_roi_pct": econ.get("roi_pct"),
    }

    return round(final_score, 2), breakdown


# ==============================================================================
# LAYER 3: SELECTION & FALLBACK PIPELINE ENTRY POINT
# ==============================================================================

def select_crop_v2(
    all_eligible_candidates: List[Dict[str, Any]],
    season: str,
    soil_ph: Optional[float],
    rainfall: Optional[float],
    irrigation_available: bool,
    district: str,
    area_ha: float,
    selected_crop_requested: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Main sandbox decision intelligence engine executing the 3-layer architecture.
    """
    district_key = district.lower().strip()
    passing_candidates = []
    disqualified_candidates = []

    # Step 1: Enforce Layer 1 Mandatory Constraints for all eligible crops
    for c in all_eligible_candidates:
        crop = c.get("crop", "")
        if not crop:
            continue
        is_feasible, reasons = evaluate_mandatory_constraints(
            crop=crop,
            season=season,
            soil_ph=soil_ph,
            rainfall=rainfall,
            irrigation_available=irrigation_available,
        )
        if is_feasible:
            passing_candidates.append(c)
        else:
            disqualified_candidates.append({"crop": crop, "reasons": reasons})

    # Step 2: Safe Exit if NO candidates pass Layer 1
    if not passing_candidates:
        # Check if farmer explicitly requested an unsuitable crop
        is_explicit = bool(selected_crop_requested and selected_crop_requested.lower().strip() not in ["", "auto", "none"])
        critical_reasons = []
        if disqualified_candidates:
            critical_reasons = disqualified_candidates[0].get("reasons", [])

        action_required = (
            "Conduct localized soil buffer test and consult agricultural extension officer for site-specific soil amendment advisory."
            if soil_ph is not None and (soil_ph < 5.5 or soil_ph > 8.5)
            else "Review seasonal planting dates and irrigation availability before proceeding."
        )

        return {
            "status": "NO_SUITABLE_CANDIDATE",
            "recommendation_status": "NO_SUITABLE_CANDIDATE",
            "selected_crop": selected_crop_requested if is_explicit else None,
            "system_recommended_crop": None,
            "final_score": 0.0,
            "alternative_crops": [],
            "decision_confidence": 0.0,
            "critical_warning": {
                "code": "MANDATORY_CONSTRAINTS_VIOLATED",
                "message": f"All seasonal candidate crops failed mandatory suitability criteria. Primary barrier: {'; '.join(critical_reasons[:2])}",
                "action_required": action_required,
            },
            "selection_mode": "EXPLICIT_USER_SELECTION" if is_explicit else "AUTO_RECOMMENDATION",
            "selection_validation_status": "FAILED_MANDATORY_CONSTRAINTS" if is_explicit else "NO_FEASIBLE_CANDIDATE",
        }

    # Step 3: Evaluate & Score all passing candidates (Decoupled from top-3 truncation)
    scored_candidates = []
    for c in passing_candidates:
        crop = c.get("crop", "")
        dp = c.get("district_priority", 0)
        if dp == 0 and district_key in DISTRICT_CROP_PRIORITY:
            dp = DISTRICT_CROP_PRIORITY[district_key].get(crop, 0)

        econ_data = compute_candidate_economics(crop=crop, district=district, area_ha=area_ha)

        market_score = c.get("market_score", 0)
        if market_score == 0:
            market_score = MARKET_TRENDS.get(crop, {}).get("demand", 70)

        final_score, breakdown = score_candidate_v2(
            crop=crop,
            soil_score=c.get("soil_score", 50),
            climate_score=c.get("climate_score", 50),
            econ_data=econ_data,
            risk_score=c.get("risk_score", 50),
            market_score=market_score,
            sustainability_score=c.get("sustainability_score", 50),
            district_priority=dp,
            irrigation_available=irrigation_available,
        )

        scored_candidates.append({
            "crop": crop,
            "final_score": final_score,
            **breakdown,
        })

    # Sort descending by final score
    scored_candidates.sort(key=lambda x: x["final_score"], reverse=True)

    winner = scored_candidates[0]
    winner_crop = winner["crop"]
    decision_confidence = round(min(99.0, max(20.0, winner["final_score"] / 5.0)), 1)

    # Step 4: Handle Explicit Selection vs System Recommendation
    is_explicit = bool(selected_crop_requested and selected_crop_requested.lower().strip() not in ["", "auto", "none"])
    if is_explicit:
        req_crop = selected_crop_requested.lower().strip()
        # Verify if explicit selection passed Layer 1
        req_passed, req_reasons = evaluate_mandatory_constraints(
            crop=req_crop,
            season=season,
            soil_ph=soil_ph,
            rainfall=rainfall,
            irrigation_available=irrigation_available,
        )
        if req_passed:
            final_selected_crop = req_crop
            rec_status = "AI_RECOMMENDED" if req_crop == winner_crop else "ELIGIBLE_ALTERNATIVE"
            validation_status = "PASSED_MANDATORY_CONSTRAINTS"
        else:
            final_selected_crop = req_crop
            rec_status = "HIGH_RISK_OVERRIDE"
            validation_status = "FAILED_MANDATORY_CONSTRAINTS"

        return {
            "status": "SUCCESS",
            "recommendation_status": rec_status,
            "selected_crop": final_selected_crop,
            "system_recommended_crop": winner_crop,
            "final_score": winner["final_score"],
            "alternative_crops": scored_candidates,
            "decision_confidence": decision_confidence,
            "selection_mode": "EXPLICIT_USER_SELECTION",
            "user_requested_crop": req_crop,
            "recommended_alternative": winner_crop,
            "selection_validation_status": validation_status,
            "disqualification_reasons": req_reasons if not req_passed else [],
        }
    else:
        return {
            "status": "SUCCESS",
            "recommendation_status": "AI_RECOMMENDED",
            "selected_crop": winner_crop,
            "system_recommended_crop": winner_crop,
            "final_score": winner["final_score"],
            "alternative_crops": scored_candidates,
            "decision_confidence": decision_confidence,
            "selection_mode": "AUTO_RECOMMENDATION",
            "selection_validation_status": "PASSED_MANDATORY_CONSTRAINTS",
        }
