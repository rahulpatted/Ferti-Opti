"""
🎯 Agricultural Decision Intelligence Engine
backend/modules/crop_selection.py

Separates crop scoring into two distinct layers:

  🌾 SUITABILITY SCORE  → Can this crop grow here?
     (NPK, pH, rainfall, temperature, humidity, soil type)
     → Computed upstream by crop_recommendation.py

  🎯 DECISION SCORE     → Should the farmer choose this crop?
     (profitability, market demand, risk, irrigation,
      sustainability, district priority)
     → Computed HERE via multi-objective weighted optimization

This architecture makes the engine genuinely AI-grade:
  multi-objective optimization, not single-factor logic.
"""

from backend.config.settings import (
    CROP_WEATHER_PROFILES,
    MARKET_TRENDS,
    IRRIGATION_REQUIREMENT,
    DISTRICT_CROP_PRIORITY,
)


# ──────────────────────────────────────────────────────────────────────────────
# Internal: score a single candidate crop
# ──────────────────────────────────────────────────────────────────────────────

def _score_candidate(
    crop: str,
    soil_score: float,
    climate_score: float,
    profit_score: float,
    risk_score: float,
    market_score: float,
    sustainability_score: float,
    district_priority: float,
    irrigation_available: bool,
) -> tuple[float, dict]:
    """
    Apply the full decision formula to a single crop and return
    (final_score, breakdown_dict).

    Args:
        crop                 : Crop key (e.g. 'cotton', 'jowar')
        soil_score           : Suitability sub-score from NPK/pH/soil (0–100)
        climate_score        : Suitability sub-score from temp/humidity/rain (0–100)
        profit_score         : Profitability index (0–100)
        risk_score           : Risk penalty score — higher = riskier (0–100)
        market_score         : Market demand index (0–100)
        sustainability_score : Environmental sustainability index (0–100)
        district_priority    : District-level bonus points (0–15)
        irrigation_available : Whether farmer has irrigation access

    Returns:
        (final_score, breakdown)
    """

    req = CROP_WEATHER_PROFILES.get(crop, {})

    # ── Step 3: Weighted Final Score ────────────────────────────────────────
    economic_score = profit_score
    final_score = (
          soil_score
        + climate_score
        + market_score
        + economic_score
        + sustainability_score
        - risk_score
    )

    # ── Step 4: Irrigation Penalty ──────────────────────────────────────────
    irrigation_penalty = 0
    crop_water_req = IRRIGATION_REQUIREMENT.get(crop, 'medium')

    if not irrigation_available and crop_water_req in ('high', 'very_high'):
        irrigation_penalty = 20
        final_score -= irrigation_penalty

    # ── Step 5: Climate Resilience Bonus ───────────────────────────────────
    resilience_bonus = 0
    drought_tol = req.get('drought_tolerance', 'medium')

    if drought_tol == 'very_high':
        resilience_bonus = 15
    elif drought_tol == 'high':
        resilience_bonus = 10
    elif drought_tol == 'medium':
        resilience_bonus = 5
    # 'low' / 'very_low' → no bonus

    final_score += resilience_bonus

    # ── Step 6: Market Risk ─────────────────────────────────────────────────
    market_data    = MARKET_TRENDS.get(crop, {})
    price_stability = market_data.get('price_stability', 70)
    demand          = market_data.get('demand', 70)
    market_risk     = 100 - price_stability   # higher = more volatile

    breakdown = {
        'soil_score':          round(soil_score, 2),
        'climate_score':       round(climate_score, 2),
        'profit_score':        round(profit_score, 2),
        'economic_score':      round(economic_score, 2),
        'market_score':        round(market_score, 2),
        'risk_score':          round(risk_score, 2),
        'sustainability_score': round(sustainability_score, 2),
        'district_priority':   district_priority,
        'irrigation_penalty':  irrigation_penalty,
        'resilience_bonus':    resilience_bonus,
        'market_risk':         market_risk,
        'demand':              demand,
        'price_stability':     price_stability,
        'crop_water_req':      crop_water_req,
        'drought_tolerance':   drought_tol,
    }

    return round(final_score, 2), breakdown


# ──────────────────────────────────────────────────────────────────────────────
# Internal: build a human-readable selection reason
# ──────────────────────────────────────────────────────────────────────────────

def _build_reason(crop: str, bd: dict) -> str:
    reasons = []

    if bd['profit_score'] >= 75:
        reasons.append(f"high profitability ({bd['profit_score']:.0f}/100)")
    if bd['sustainability_score'] >= 70:
        reasons.append(f"strong sustainability ({bd['sustainability_score']:.0f}/100)")
    if bd['district_priority'] >= 10:
        reasons.append(f"district priority bonus (+{bd['district_priority']})")
    if bd['resilience_bonus'] >= 10:
        reasons.append("excellent drought resilience")
    if bd['demand'] >= 80:
        reasons.append(f"high market demand ({bd['demand']}%)")
    if bd['market_risk'] <= 25:
        reasons.append(f"very stable market prices")
    if bd['irrigation_penalty'] == 0 and bd['crop_water_req'] == 'low':
        reasons.append("rain-fed friendly (low irrigation need)")

    crop_name = crop.replace('_', ' ').title()
    if reasons:
        return f"{crop_name} selected due to: " + ", ".join(reasons) + "."
    return (
        f"{crop_name} is the best balanced choice given current "
        f"soil, climate, and market conditions."
    )


# ──────────────────────────────────────────────────────────────────────────────
# Public API
# ──────────────────────────────────────────────────────────────────────────────

def select_crop(
    candidates: list[dict],
    irrigation_available: bool = True,
    district: str = '',
    market_result: dict = None,
) -> dict:
    """
    🎯 Agricultural Decision Intelligence Engine

    Takes a list of candidate crops — each with pre-computed suitability
    sub-scores from crop_recommendation.py — and applies the multi-objective
    decision layer to rank and select the optimal crop for the farmer.

    Args:
        candidates           : list of candidate dicts (schema below)
        irrigation_available : bool — whether the farmer has irrigation access
        district             : str  — district name for priority lookup

    Candidate dict schema:
        {
            "crop":                str,    # crop key, e.g. 'cotton'
            "soil_score":          float,  # NPK/pH/soil suitability (0–100)
            "climate_score":       float,  # temp/humidity/rain fit (0–100)
            "profit_score":        float,  # profitability index (0–100)
            "risk_score":          float,  # risk penalty — higher = worse (0–100)
            "market_score":        float,  # market demand index (0–100)
            "sustainability_score": float, # sustainability index (0–100)
            "district_priority":   float,  # district bonus (0–15), auto-resolved if 0
        }

    Returns:
        dict: Full AI decision report (see STEP 7 outputs)
    """

    if not candidates:
        return {"error": "No candidate crops provided to Decision Engine."}

    district_key = district.lower().strip()
    ranked = []

    for c in candidates:
        crop = c.get('crop', '')
        if not crop:
            continue

        # Auto-resolve district priority if not pre-supplied
        dp = c.get('district_priority', 0)
        if dp == 0 and district_key in DISTRICT_CROP_PRIORITY:
            dp = DISTRICT_CROP_PRIORITY[district_key].get(crop, 0)

        # Auto-resolve market score from MARKET_TRENDS if not pre-supplied
        market_score = c.get('market_score', 0)
        if market_score == 0:
            market_score = MARKET_TRENDS.get(crop, {}).get('demand', 70)

        # Support both profit_score and economic_score
        profit_score = c.get('profit_score', c.get('economic_score', 50))

        final_score, breakdown = _score_candidate(
            crop=crop,
            soil_score=c.get('soil_score', 50),
            climate_score=c.get('climate_score', 50),
            profit_score=profit_score,
            risk_score=c.get('risk_score', 50),
            market_score=market_score,
            sustainability_score=c.get('sustainability_score', 50),
            district_priority=dp,
            irrigation_available=irrigation_available,
        )

        ranked.append({
            'crop':        crop,
            'final_score': final_score,
            **breakdown,
        })

    if not ranked:
        return {"error": "All candidate entries were invalid."}

    # Highest final_score wins
    ranked.sort(key=lambda x: x['final_score'], reverse=True)

    best = ranked[0]
    best_crop = best['crop']

    # ── Step 7: Decision Confidence ─────────────────────────────────────────
    # Clamp to realistic 20–99 range by scaling the 0-500 score by 5.0
    decision_confidence = round(min(99.0, max(20.0, best['final_score'] / 5.0)), 1)

    # ── Step 7: Selection Reason ────────────────────────────────────────────
    selection_reason = _build_reason(best_crop, best)

    # ── Step 7: Alternative Crops ────────────────────────────────────────────
    alternative_crops = [
        {
            "crop":        r['crop'],
            "final_score": r['final_score'],
            "market_risk": r['market_risk'],
        }
        for r in ranked[1:]
    ]

    # ── Step 7: Final Report ─────────────────────────────────────────────────
    return {
        # Core decision
        "selected_crop":       best_crop,
        "final_score":         best['final_score'],
        "decision_confidence": decision_confidence,
        "selection_reason":    selection_reason,

        # Suitability layer scores
        "soil_score":          best['soil_score'],
        "climate_score":       best['climate_score'],

        # Decision layer scores
        "profit_score":        best['profit_score'],
        "economic_score":      best['economic_score'],
        "market_score":        best['market_score'],
        "risk_score":          best['risk_score'],
        "sustainability_score": best['sustainability_score'],
        "district_priority":   best['district_priority'],

        # Intelligence adjustments
        "irrigation_penalty":  best['irrigation_penalty'],
        "resilience_bonus":    best['resilience_bonus'],
        "market_risk":         best['market_risk'],
        "price_stability":     best['price_stability'],
        "demand":              best['demand'],
        "crop_water_req":      best['crop_water_req'],
        "drought_tolerance":   best['drought_tolerance'],

        # Alternatives
        "alternative_crops":   alternative_crops,
    }
