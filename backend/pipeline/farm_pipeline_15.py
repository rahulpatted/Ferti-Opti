"""
FertiOpt-AI -- 15-Stage Complete Farm Lifecycle Pipeline
backend/pipeline/farm_pipeline_15.py

Orchestrates ALL 15 intelligence modules in agronomic sequence and returns
a single unified response. This is the CONNECTED pipeline -- every module
receives outputs from upstream modules as inputs.

Execution order:
  Stage  1  -- Soil Analysis
  Stage  2  -- Weather Analysis
  Stage  3  -- Crop Suitability
  Stage  4  -- Market Analysis (pre-crop, per candidate)
  Stage  5  -- Crop Selection
  Stage  2b -- Weather re-run with confirmed crop
  Stage  6  -- Sowing Recommendation
  Stage  7  -- Fertilizer Optimization
  Stage  8  -- Irrigation Planning
  Stage  9  -- Disease & Pest Management
  Stage 10  -- Weather Risk & Alerts (NEW)
  Stage 11  -- Yield Prediction
  Stage 12  -- Harvest Prediction
  Stage 13  -- Market & Selling Intelligence (harvest mode) (NEW)
  Stage 14  -- Profit Estimation (two-pass)
  Stage 15  -- Smart Advisory (AI Brain + Advisory Merger)

ML-Ready design:
  Each module call uses keyword args so ML models can be inserted per-module
  without changing function signatures upstream or downstream.

Returns: dict with 15 stage keys + pipeline_meta + backward-compat aliases
"""

import logging
import time
from typing import Optional

from backend.modules.soil_intelligence       import analyze_soil
from backend.modules.weather_intelligence    import analyze_weather_intelligence
from backend.modules.crop_recommendation     import recommend_crop
from backend.modules.market_intelligence     import analyze_market_intelligence
from backend.modules.crop_selection          import select_crop
from backend.modules.sowing_intelligence     import analyze_sowing_intelligence
from backend.modules.fertilizer_optimizer    import fertilizer_optimizer
from backend.modules.irrigation_intelligence import analyze_irrigation_intelligence
from backend.modules.disease_intelligence    import analyze_disease_intelligence
from backend.modules.weather_risk_alerts     import analyze_weather_risk_alerts
from backend.modules.yield_prediction        import predict_yield
from backend.modules.harvest_prediction      import predict_harvest
from backend.modules.profit_estimation       import estimate_profit
from backend.modules.smart_advisory_ai       import generate_smart_advisory_ai
from backend.modules.smart_advisory          import generate_advisories
from backend.config.zone_mapping             import get_taluk_zone

from backend.config import settings
from backend.config.settings import CROP_ECONOMICS, DISTRICT_MARKET_PRICES, MSP_DATA
from backend.modules.crop_selection_v2 import select_crop_v2

logger = logging.getLogger(__name__)

# Risk weights (unchanged from v1)
RISK_WEIGHTS = {
    "weather": 0.20, "soil": 0.15, "economic": 0.20,
    "irrigation": 0.15, "disease": 0.20, "sowing": 0.10,
}

# ─── Growth-stage inference (simple season-based rule) ───────────────────────

def _infer_growth_stage(season: str) -> str:
    """
    Infer current crop growth stage from season for Stage 10.
    This will later be replaced by actual DAS (Days After Sowing) from companion mode.
    """
    return {
        "kharif":  "vegetative",
        "rabi":    "vegetative",
        "annual":  "vegetative",
    }.get(season.lower(), "vegetative")


# ─── Overall risk resolver (reused from v1) ───────────────────────────────────

def _resolve_overall_risk(weather, soil, profit, irrigation, disease, sowing=None) -> str:
    scores = {}
    scores["weather"] = {"High": 100, "Moderate": 50}.get(weather.get("climate_risk", "Low"), 20)
    scores["soil"]    = max(0, 100 - soil.get("soil_health_score", 50))
    scores["economic"]= {"Very High": 100, "High": 75, "Moderate": 50}.get(profit.get("economic_risk", "Low"), 25)
    irr_risk = 75 if (irrigation.get("over_irrigation_risk") == "High"
                      or irrigation.get("water_stress") == "High") else 30
    scores["irrigation"] = irr_risk
    scores["disease"] = {"High": 100, "Moderate": 50}.get(
        (disease or {}).get("disease_risk", "Low"), 20)
    sowing_risk = 30
    if sowing:
        if (sowing.get("early_sowing_risk") == "High"
                or sowing.get("delayed_sowing_risk") == "High"):
            sowing_risk = 75
    scores["sowing"] = sowing_risk
    total = sum(scores.get(k, 0) * RISK_WEIGHTS.get(k, 0) for k in RISK_WEIGHTS)
    return "High" if total >= 70 else ("Moderate" if total >= 40 else "Low")


# ─── Advisory merger (unchanged from v1) ──────────────────────────────────────

def _merge_advisories(soil, weather, crop, fertilizer, profit, irrigation,
                      disease, sowing, market, lang,
                      yield_res=None, harvest_res=None,
                      weather_risk=None, market_selling=None) -> dict:
    critical, warnings, info = [], [], []

    critical.extend(weather.get("priority_alerts", []))

    if disease:
        if disease.get("fungal_risk") == "High":
            critical.append("High fungal disease probability detected.")
        for a in disease.get("disease_alerts", []):
            (critical if any(k in a.lower() for k in ("critical","high","probability")) else warnings).append(f"[Disease] {a}")
        warnings.extend(f"[Prevention] {a}" for a in disease.get("prevention_advisory", []))
        info.extend(f"[Action] {a}" for a in disease.get("recommended_actions", []))

    # Stage 10 -- Weather Risk Alerts
    if weather_risk:
        lvl = weather_risk.get("alert_level", "Low")
        for r in weather_risk.get("risk_factors", []):
            (critical if lvl == "Critical" else warnings).append(f"[WeatherRisk] {r}")
        info.extend(f"[WeatherMit] {a}" for a in weather_risk.get("mitigation_actions", []))

    if sowing:
        if sowing.get("early_sowing_risk") == "High":
            critical.append("High early sowing risk due to inadequate rainfall.")
        if sowing.get("delayed_sowing_risk") == "High":
            critical.append("High delayed sowing risk due to extreme temperature.")
        for a in sowing.get("sowing_advisory", []):
            (warnings if any(k in a.lower() for k in ("high risk","delayed")) else info).append(f"[Sowing] {a}")

    warnings.extend(f"[Soil] {a}" for a in soil.get("soil_improvement_advisory", []))

    fert_adv = fertilizer.get("smart_advisory", {})
    msgs = fert_adv.get("messages", []) if isinstance(fert_adv, dict) else (fert_adv if isinstance(fert_adv, list) else [])
    warnings.extend(f"[Fertilizer] {m}" for m in msgs)

    warnings.extend(f"[Profit] {m}" for m in profit.get("economic_advisory", []))

    for a in irrigation.get("irrigation_advisory", []):
        (warnings if any(k in a.lower() for k in ("risk","over-irrigation","stress","suspended")) else info).append(f"[Irrigation] {a}")
    info.extend(f"[Action] {a}" for a in irrigation.get("recommended_actions", []))

    if market:
        if market.get("market_risk") == "High":
            warnings.append("High market risk detected.")
        for a in market.get("market_advisory", []):
            (warnings if any(k in a.lower() for k in ("high production","volatile")) else info).append(f"[Market] {a}")
        info.extend(f"[MarketAction] {a}" for a in market.get("recommended_actions", []))

    # Stage 13 -- Market & Selling Intelligence
    if market_selling:
        for a in market_selling.get("market_advisory", []):
            info.append(f"[SellingIntel] {a}")
        info.extend(f"[SellingAction] {a}" for a in market_selling.get("recommended_actions", []))

    if yield_res:
        if yield_res.get("yield_risk") == "High":
            warnings.append("[Yield] High yield risk warning.")
        for a in yield_res.get("yield_advisory", []):
            (warnings if any(k in a.lower() for k in ("sub-optimal","deficit","risk")) else info).append(f"[Yield] {a}")

    if harvest_res:
        if harvest_res.get("harvest_risk") == "High":
            warnings.append("[Harvest] High harvest risk warning.")
        for a in harvest_res.get("harvest_advisory", []):
            (warnings if any(k in a.lower() for k in ("avoid","moisture","alert")) else info).append(f"[Harvest] {a}")

    info.extend(f"[Weather] {a}" for a in weather.get("weather_advisory", []))

    crop_adv = crop.get("advisory", "")
    if crop_adv:
        info.extend(f"[Crop] {p.strip()}" for p in crop_adv.split(" | ") if p.strip())

    def _dedup(lst):
        seen = set()
        return [x for x in lst if not (x in seen or seen.add(x))]

    critical, warnings, info = _dedup(critical), _dedup(warnings), _dedup(info)
    return {
        "critical_alerts":      critical,
        "warnings":             warnings,
        "info_advisories":      info,
        "total_advisory_count": len(critical) + len(warnings) + len(info),
        "overall_alert_level":  "Critical" if critical else ("Warning" if warnings else "Stable"),
    }


# ─── Pipeline meta builder ────────────────────────────────────────────────────

def _build_meta(soil, weather, crop, fertilizer, profit, irrigation, disease,
                sowing, market, yield_res, harvest_res, ai_advisory,
                weather_risk, market_selling, selected_crop, lang,
                selection_validation_status: Optional[str] = None) -> dict:
    meta = {
        "selected_crop":      selected_crop,
        "language":           lang,
        "soil_health_score":  soil.get("soil_health_score", 0),
        "fertility_class":    soil.get("fertility_class", "Unknown"),
        "weather_score":      weather.get("weather_score", 0),
        "weather_condition":  weather.get("weather_condition", "Unknown"),
        "climate_risk":       weather.get("climate_risk", "Unknown"),
        "crop_climate_match": weather.get("crop_climate_match", "Unknown"),
        "crop_confidence":    crop.get("confidence", 0),
        "crop_suitability":   crop.get("suitability_tag", "Unknown"),
        "market_score":       (market or {}).get("market_score", 0),
        "market_trend":       (market or {}).get("market_trend", "Unknown"),
        "price_category":     (market or {}).get("price_category", "Unknown"),
        "economic_stability": (market or {}).get("economic_stability", "Unknown"),
        "sowing_status":      (sowing or {}).get("sowing_status", "Unknown"),
        "sowing_window":      (sowing or {}).get("sowing_window", "Unknown"),
        "establishment_score":(sowing or {}).get("establishment_score", 100),
        "irrigation_need":    irrigation.get("irrigation_need", "Low"),
        "water_efficiency":   irrigation.get("water_efficiency_score", 100),
        "disease_risk":       (disease or {}).get("disease_risk", "Low"),
        "fungal_risk":        (disease or {}).get("fungal_risk", "Low"),
        "pest_risk":          (disease or {}).get("pest_risk", "Low"),
        "weather_alert_level":(weather_risk or {}).get("alert_level", "Low"),
        "weather_risk_score": (weather_risk or {}).get("risk_score", 0),
        "yield_score":        (yield_res or {}).get("yield_score", 100),
        "predicted_yield":    (yield_res or {}).get("predicted_yield", 0.0),
        "yield_risk":         (yield_res or {}).get("yield_risk", "Low"),
        "expected_harvest_days":  (harvest_res or {}).get("expected_harvest_days", 120),
        "expected_harvest_month": (harvest_res or {}).get("expected_harvest_month", "Unknown"),
        "harvest_risk":       (harvest_res or {}).get("harvest_risk", "Low"),
        "net_profit_rs":      profit.get("net_profit", 0),
        "roi_pct":            profit.get("roi", 0),
        "economic_risk":      profit.get("economic_risk", "Unknown"),
        "farm_intelligence_score": (ai_advisory or {}).get("farm_intelligence_score", 0),
        "overall_farm_status":     (ai_advisory or {}).get("overall_farm_status", "Good"),
        "overall_risk": _resolve_overall_risk(weather, soil, profit, irrigation, disease, sowing),
    }
    if selection_validation_status:
        meta["selection_validation_status"] = selection_validation_status
    elif selected_crop:
        meta["selection_validation_status"] = "PASSED_MANDATORY_CONSTRAINTS"
    return meta


# ─────────────────────────────────────────────────────────────────────────────
# PUBLIC API
# ─────────────────────────────────────────────────────────────────────────────

def run_15_stage_pipeline(request=None, shared_stages: dict = None, **kwargs) -> dict:
    """
    Execute the complete 15-stage FertiOpt-AI pipeline.

    Args:
        request: FarmAnalysisRequest pydantic model OR a plain dict
        shared_stages: Optional pre-computed stages (e.g. S1 soil, S3 suitability, S4 market candidates)
        **kwargs: Individual parameters if called directly

    Returns:
        Unified 15-key response dict
    """
    if shared_stages is None:
        shared_stages = kwargs.pop("shared_stages", None)

    if request is None:
        r = kwargs
    elif hasattr(request, "model_dump"):
        r = {**request.model_dump(), **kwargs}
    elif isinstance(request, dict):
        r = {**request, **kwargs}
    else:
        r = {**vars(request), **kwargs}

    # ── Resolve inputs ────────────────────────────────────────────────────────
    soil_n    = float(r.get("soil_n") if r.get("soil_n") is not None else (r.get("n") if r.get("n") is not None else 120.0))
    soil_p    = float(r.get("soil_p") if r.get("soil_p") is not None else (r.get("p") if r.get("p") is not None else 30.0))
    soil_k    = float(r.get("soil_k") if r.get("soil_k") is not None else (r.get("k") if r.get("k") is not None else 40.0))
    soil_ph   = float(r.get("soil_ph") if r.get("soil_ph") is not None else (r.get("ph") if r.get("ph") is not None else 7.0))
    oc        = float(r.get("organic_carbon") if r.get("organic_carbon") is not None else (r.get("oc") if r.get("oc") is not None else 0.75))
    zinc      = float(r.get("zinc", 0.8))
    iron      = float(r.get("iron", 5.0))
    manganese = float(r.get("manganese", 2.5))
    soil_type = str(r.get("soil_type", "loamy"))
    zn_def    = bool(r.get("zn_deficient", False))
    fe_def    = bool(r.get("fe_deficient", False))
    mn_def    = bool(r.get("mn_deficient", False))
    s_def     = bool(r.get("s_deficient", False))
    b_def     = bool(r.get("b_deficient", False))

    rainfall    = float(r.get("rainfall", 450.0))
    temperature = float(r.get("temperature", 28.0))
    humidity    = float(r.get("humidity", 65.0))

    season    = str(r.get("season", "kharif"))
    district  = str(r.get("district", "gadag"))
    taluk     = r.get("taluk")
    zone      = r.get("zone")
    if zone is None and taluk:
        zone = get_taluk_zone(district, taluk)
    area_acres = float(r.get("area_acres") or r.get("farm_size_acres") or r.get("acres") or 1.0)
    area_ha   = area_acres / 2.47105
    ec_val    = float(r.get("ec") if r.get("ec") is not None else (r.get("soil_ec") if r.get("soil_ec") is not None else 0.4))

    irr_avail = r.get("irrigation_available", True)
    irr_type  = r.get("irrigation_type", "electric_pump")

    sel_crop  = r.get("selected_crop")
    tgt_scale = r.get("target_yield_scale", 1.0)
    lang      = r.get("lang", "en")

    # Micronutrient levels from deficiency flags (fallback to defaults)
    soil_zn = 0.3 if zn_def else 1.2
    soil_fe = 4.0 if fe_def else 8.0
    soil_mn = 1.5 if mn_def else 4.0
    soil_s  = 30.0 if s_def else 50.0
    soil_b  = 0.3 if b_def else 1.0

    district_cl = district.lower().strip()
    t_start = time.time()
    logger.info(f"15-stage pipeline start: district={district}, season={season}, lang={lang}")

    # =========================================================================
    # STAGE 1 -- Soil Analysis
    # =========================================================================
    if shared_stages and "soil_analysis" in shared_stages:
        soil_result = shared_stages["soil_analysis"]
    else:
        try:
            s1_start = time.time()
            soil_result = analyze_soil(
                soil_n=soil_n, soil_p=soil_p, soil_k=soil_k, soil_ph=soil_ph,
                organic_carbon=oc, zinc=zinc, iron=iron, manganese=manganese,
                soil_type=soil_type, lang=lang,
            )
            logger.info(f"Stage 1 done in {time.time()-s1_start:.2f}s")
        except Exception as e:
            logger.error(f"Stage 1 failed: {e}", exc_info=True)
            soil_result = {"error": str(e), "soil_health_score": 50, "fertility_class": "Unknown"}

    # =========================================================================
    # STAGE 2 -- Weather Analysis (initial pass)
    # =========================================================================
    try:
        s2_start = time.time()
        weather_result = analyze_weather_intelligence(
            rainfall=rainfall, temperature=temperature, humidity=humidity,
            crop=sel_crop, season=season, lang=lang,
        )
        logger.info(f"Stage 2 done in {time.time()-s2_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 2 failed: {e}", exc_info=True)
        weather_result = {"error": str(e), "weather_score": 50, "climate_risk": "Moderate"}

    # =========================================================================
    # STAGE 3 -- Crop Suitability
    # =========================================================================
    if shared_stages and "crop_suitability" in shared_stages:
        crop_suitability = shared_stages["crop_suitability"]
    else:
        try:
            s3_start = time.time()
            crop_suitability = recommend_crop(
                soil_n=soil_n, soil_p=soil_p, soil_k=soil_k, soil_ph=soil_ph,
                rainfall=rainfall, temperature=temperature, humidity=humidity,
                season=season, soil_type=soil_type, district=district,
                lang=lang, irrigation_available=irr_avail,
                taluk=taluk, zone=zone, soil_ec=ec_val if ec_val is not None else 0.45,
                organic_carbon=oc
            )
            logger.info(f"Stage 3 done in {time.time()-s3_start:.2f}s")
        except Exception as e:
            logger.error(f"Stage 3 failed: {e}", exc_info=True)
            crop_suitability = {"error": str(e), "recommended_crop": "cotton", "top_3_crops": [], "confidence": 0}

    auto_crop  = crop_suitability.get("recommended_crop", "cotton")
    is_explicit_crop = bool(sel_crop and str(sel_crop).lower().strip() not in ["", "auto", "none"])
    requested_crop = str(sel_crop).lower().strip() if is_explicit_crop else None
    final_crop = requested_crop if is_explicit_crop else auto_crop

    # =========================================================================
    # STAGE 4 & 5 -- Market Analysis & Crop Selection
    # =========================================================================
    if getattr(settings, "ENABLE_EXPANDED_EVALUATION", False):
        # ── Milestone 4 Sandbox Path (crop_selection_v2) ──
        all_eligible = crop_suitability.get("candidate_crops", [])
        if not all_eligible:
            all_eligible = crop_suitability.get("top_3_crops", [])
        if not all_eligible and final_crop:
            all_eligible = [{"crop": final_crop}]

        candidates = []
        for c in all_eligible:
            try:
                cn = c.get("crop", "")
                if not cn:
                    continue
                econ = CROP_ECONOMICS.get(cn, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
                std_p = DISTRICT_MARKET_PRICES.get(district_cl, {}).get(cn, econ.get("price_q", 3000))
                msp_p = MSP_DATA.get(cn, 0)
                eff_p = max(std_p, msp_p)
                prod_cost = econ.get("base_cost_ha", 20000) * area_ha
                exp_profit = econ.get("yield_q_ha", 20) * area_ha * eff_p - prod_cost
                mkt = analyze_market_intelligence(
                    crop=cn, district=district,
                    market_price=eff_p, expected_profit=exp_profit,
                    production_cost=prod_cost, risk_level=c.get("risk_level", "Moderate"),
                    season=season, lang=lang, mode="pre_crop",
                )
                candidates.append({
                    "crop":                cn,
                    "soil_score":          max(0, 100 - c.get("adjusted_score", 50)),
                    "climate_score":       max(0, 100 - c.get("climate_penalty", 0) * 2),
                    "profit_score":        c.get("economic_score", 50) * 10,
                    "risk_score":          50 if c.get("risk_level", "").lower().startswith("low") else 70,
                    "market_score":        mkt.get("market_score", 70),
                    "sustainability_score":c.get("sustainability_score", 50),
                    "district_priority":   c.get("district_priority_bonus", 0),
                })
            except Exception as ce:
                logger.warning(f"Stage 4 candidate {c.get('crop')} failed: {ce}")

        crop_selection = select_crop_v2(
            all_eligible_candidates=candidates,
            season=season,
            soil_ph=soil_ph,
            rainfall=rainfall,
            irrigation_available=irr_avail,
            district=district,
            area_ha=area_ha,
            selected_crop_requested=requested_crop,
        )

        if crop_selection.get("status") == "NO_SUITABLE_CANDIDATE":
            if is_explicit_crop:
                final_crop = requested_crop
            else:
                final_crop = None
        else:
            if is_explicit_crop:
                final_crop = requested_crop
            else:
                final_crop = crop_selection.get("selected_crop")

        base_target = final_crop or (candidates[0]["crop"] if candidates else "cotton")
        base_econ  = CROP_ECONOMICS.get(base_target, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
        base_price = max(
            DISTRICT_MARKET_PRICES.get(district_cl, {}).get(base_target, base_econ.get("price_q", 3000)),
            MSP_DATA.get(base_target, 0),
        )
        base_cost    = base_econ.get("base_cost_ha", 20000) * area_ha
        base_revenue = base_econ.get("yield_q_ha", 20) * area_ha * base_price
        base_profit  = base_revenue - base_cost
        base_market_result = analyze_market_intelligence(
            crop=base_target, district=district,
            market_price=base_price, expected_profit=base_profit,
            production_cost=base_cost,
            risk_level=crop_suitability.get("risk_level", "Moderate"),
            season=season, lang=lang, mode="pre_crop",
        )
        base_market_result["candidates"] = candidates
        logger.info(f"Stage 4/5 (sandbox) done — final crop: {final_crop}")
    else:
        # ── Frozen Baseline Path (Milestone 3) ──
        candidates = []
        base_market_result = {}
        try:
            s4_start = time.time()
            top_3 = crop_suitability.get("top_3_crops", [])
            for c in top_3:
                try:
                    cn = c.get("crop", "")
                    econ = CROP_ECONOMICS.get(cn, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
                    std_p = DISTRICT_MARKET_PRICES.get(district_cl, {}).get(cn, econ.get("price_q", 3000))
                    msp_p = MSP_DATA.get(cn, 0)
                    eff_p = max(std_p, msp_p)
                    prod_cost = econ.get("base_cost_ha", 20000) * area_ha
                    exp_profit = econ.get("yield_q_ha", 20) * area_ha * eff_p - prod_cost
                    mkt = analyze_market_intelligence(
                        crop=cn, district=district,
                        market_price=eff_p, expected_profit=exp_profit,
                        production_cost=prod_cost, risk_level=c.get("risk_level", "Moderate"),
                        season=season, lang=lang, mode="pre_crop",
                    )
                    candidates.append({
                        "crop":                cn,
                        "soil_score":          max(0, 100 - c.get("adjusted_score", 50)),
                        "climate_score":       max(0, 100 - c.get("climate_penalty", 0) * 2),
                        "profit_score":        c.get("economic_score", 50) * 10,
                        "risk_score":          50 if c.get("risk_level", "").lower().startswith("low") else 70,
                        "market_score":        mkt.get("market_score", 70),
                        "sustainability_score":c.get("sustainability_score", 50),
                        "district_priority":   c.get("district_priority_bonus", 0),
                    })
                except Exception as ce:
                    logger.warning(f"Stage 4 candidate {c.get('crop')} failed: {ce}")

            # Baseline market for selected/auto crop
            base_econ  = CROP_ECONOMICS.get(final_crop, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
            base_price = max(
                DISTRICT_MARKET_PRICES.get(district_cl, {}).get(final_crop, base_econ.get("price_q", 3000)),
                MSP_DATA.get(final_crop, 0),
            )
            base_cost    = base_econ.get("base_cost_ha", 20000) * area_ha
            base_revenue = base_econ.get("yield_q_ha", 20) * area_ha * base_price
            base_profit  = base_revenue - base_cost
            base_market_result = analyze_market_intelligence(
                crop=final_crop, district=district,
                market_price=base_price, expected_profit=base_profit,
                production_cost=base_cost,
                risk_level=crop_suitability.get("risk_level", "Moderate"),
                season=season, lang=lang, mode="pre_crop",
            )
            logger.info(f"Stage 4 done in {time.time()-s4_start:.2f}s")
        except Exception as e:
            logger.error(f"Stage 4 failed: {e}", exc_info=True)
            base_market_result = {"error": str(e), "market_score": 50}

        try:
            s5_start = time.time()
            crop_selection = select_crop(
                candidates=candidates if candidates else [{
                    "crop": final_crop, "soil_score": 70, "climate_score": 70,
                    "profit_score": 70, "risk_score": 40, "market_score": 70,
                    "sustainability_score": 70, "district_priority": 0,
                }],
                irrigation_available=irr_avail,
                district=district,
                market_result=base_market_result,
            )
            recommended_decision_crop = crop_selection.get("selected_crop", auto_crop)
            if is_explicit_crop:
                final_crop = requested_crop
                crop_selection["user_requested_crop"] = requested_crop
                crop_selection["recommended_alternative"] = recommended_decision_crop
                crop_selection["selection_mode"] = "EXPLICIT_USER_SELECTION"
            else:
                final_crop = recommended_decision_crop
                crop_selection["selection_mode"] = "AUTO_RECOMMENDATION"

            logger.info(f"Stage 5 done in {time.time()-s5_start:.2f}s — final crop: {final_crop} (mode: {crop_selection.get('selection_mode')})")
        except Exception as e:
            logger.error(f"Stage 5 failed: {e}", exc_info=True)
            crop_selection = {"error": str(e), "selected_crop": final_crop}

    # STAGE 2b -- Weather re-run with confirmed crop
    try:
        weather_result = analyze_weather_intelligence(
            rainfall=rainfall, temperature=temperature, humidity=humidity,
            crop=final_crop, season=season, lang=lang,
        )
    except Exception as e:
        logger.warning(f"Stage 2b re-run failed: {e}")

    # =========================================================================
    # STAGE 6 -- Sowing Recommendation
    # =========================================================================
    try:
        s6_start = time.time()
        sowing_result = analyze_sowing_intelligence(
            crop=final_crop, season=season, rainfall=rainfall,
            temperature=temperature, humidity=humidity,
            weather_result=weather_result, district=district,
            soil_type=soil_type, lang=lang,
        )
        logger.info(f"Stage 6 done in {time.time()-s6_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 6 failed: {e}", exc_info=True)
        sowing_result = {"error": str(e), "sowing_status": "Unknown", "establishment_score": 50}

    # =========================================================================
    # STAGE 7 -- Fertilizer Optimization
    # =========================================================================
    try:
        s7_start = time.time()
        from backend.config.settings import CROP_ECONOMICS as CE
        std_yield = CE.get(final_crop, {}).get("yield_q_ha", 20)
        target_yield = tgt_scale * std_yield
        if not final_crop:
            fertilizer_result = {"status": "NO_CROP_SELECTED", "message": "No crop selected", "npk_recommendation": {}}
        else:
            fertilizer_result = fertilizer_optimizer(
                crop=final_crop, soil_n=soil_n, soil_p=soil_p, soil_k=soil_k,
                soil_ph=soil_ph, target_yield=target_yield,
                rainfall=rainfall, temperature=temperature,
                soil_zn=soil_zn, soil_fe=soil_fe, soil_mn=soil_mn,
                soil_s=soil_s, soil_b=soil_b, lang=lang,
                zone=zone if zone is not None else 3,
                season=season,
                water_regime="irrigated" if irr_avail else "rainfed",
                area_hectares=area_ha,
                area_acres=area_acres,
            )
        logger.info(f"Stage 7 done in {time.time()-s7_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 7 failed: {e}", exc_info=True)
        fertilizer_result = {"error": str(e), "npk_recommendation": {}}

    # =========================================================================
    # STAGE 8 -- Irrigation Planning
    # =========================================================================
    try:
        s8_start = time.time()
        irrigation_result = analyze_irrigation_intelligence(
            rainfall=rainfall, temperature=temperature, humidity=humidity,
            soil_type=soil_type, crop=final_crop, season=season,
            weather_result=weather_result, lang=lang,
            farm_size_acres=area_acres,
            irrigation_available=irr_avail,
            irrigation_type=irr_type,
            crop_age_days=r.get("crop_age_days"),
            crop_stage=r.get("crop_stage"),
        )
        logger.info(f"Stage 8 done in {time.time()-s8_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 8 failed: {e}", exc_info=True)
        irrigation_result = {"error": str(e), "irrigation_need": "Medium"}

    # =========================================================================
    # STAGE 9 -- Disease & Pest Management
    # =========================================================================
    try:
        s9_start = time.time()
        disease_result = analyze_disease_intelligence(
            temperature=temperature, humidity=humidity, rainfall=rainfall,
            crop=final_crop, season=season,
            weather_result=weather_result, irrigation_result=irrigation_result,
            lang=lang,
        )
        try:
            from backend.modules.weed_intelligence import get_weed_management_plan
            weed_plan = get_weed_management_plan(crop_id=final_crop, land_area=area_acres, area_unit="acre", language=lang)
            if weed_plan and weed_plan.get("status") == "SUCCESS":
                disease_result["weed_intelligence"] = weed_plan
                active_recs = weed_plan.get("active_recommendations", [])
                pre_em = next((f"{p.get('herbicide_active_ingredient', '')} @ {p.get('commercial_dose_acre') or p.get('commercial_dose_ha', '')}".strip() for p in active_recs if p.get("timing_stage") == "pre_emergence"), None)
                post_em = next((f"{p.get('herbicide_active_ingredient', '')} @ {p.get('commercial_dose_acre') or p.get('commercial_dose_ha', '')}".strip() for p in active_recs if "post" in p.get("timing_stage", "")), None)
                notes_list = [p.get("notes") for p in active_recs if p.get("notes")]
                if pre_em or post_em or notes_list:
                    disease_result["weed_management"] = {
                        "pre_emergence": pre_em,
                        "post_emergence": post_em,
                        "critical_period_das": weed_plan.get("critical_period_das"),
                        "advisory": notes_list
                    }
        except Exception as we:
            logger.info(f"Weed intelligence omitted for {final_crop}: {we}")
        logger.info(f"Stage 9 done in {time.time()-s9_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 9 failed: {e}", exc_info=True)
        disease_result = {"error": str(e), "disease_risk": "Low"}

    # =========================================================================
    # STAGE 10 -- Weather Risk & Alerts (NEW)
    # =========================================================================
    try:
        s10_start = time.time()
        growth_stage = _infer_growth_stage(season)
        weather_risk_result = analyze_weather_risk_alerts(
            crop=final_crop, growth_stage=growth_stage,
            rainfall=rainfall, temperature=temperature, humidity=humidity,
            disease_result=disease_result,
            irrigation_result=irrigation_result,
            lang=lang,
        )
        logger.info(f"Stage 10 done in {time.time()-s10_start:.2f}s — alert: {weather_risk_result.get('alert_level')}")
    except Exception as e:
        logger.error(f"Stage 10 failed: {e}", exc_info=True)
        weather_risk_result = {"error": str(e), "alert_level": "Low", "risk_score": 0}

    # =========================================================================
    # STAGE 11 -- Yield Prediction
    # =========================================================================
    try:
        s11_start = time.time()
        yield_result = predict_yield(
            crop=final_crop, soil_result=soil_result,
            weather_result=weather_result, sowing_result=sowing_result,
            irrigation_result=irrigation_result, disease_result=disease_result,
            fertilizer_result=fertilizer_result,
            area_hectares=area_ha, lang=lang,
        )
        logger.info(f"Stage 11 done in {time.time()-s11_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 11 failed: {e}", exc_info=True)
        yield_result = {"error": str(e), "predicted_yield": 0.0, "yield_score": 50}

    # =========================================================================
    # STAGE 12 -- Harvest Prediction
    # =========================================================================
    try:
        s12_start = time.time()
        harvest_result = predict_harvest(
            crop=final_crop, season=season, sowing_result=sowing_result,
            weather_result=weather_result, yield_result=yield_result, lang=lang,
        )
        logger.info(f"Stage 12 done in {time.time()-s12_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 12 failed: {e}", exc_info=True)
        harvest_result = {"error": str(e), "expected_harvest_days": 120}

    # =========================================================================
    # STAGE 13 -- Market & Selling Intelligence (harvest mode) (NEW)
    # =========================================================================
    try:
        s13_start = time.time()
        pred_yield = yield_result.get("predicted_yield", 20.0)
        harv_econ  = CROP_ECONOMICS.get(final_crop, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
        harv_price = max(
            DISTRICT_MARKET_PRICES.get(district_cl, {}).get(final_crop, harv_econ.get("price_q", 3000)),
            MSP_DATA.get(final_crop, 0),
        )
        harv_cost    = harv_econ.get("base_cost_ha", 20000) * area_ha
        harv_revenue = pred_yield * harv_price
        harv_profit  = harv_revenue - harv_cost
        market_selling_result = analyze_market_intelligence(
            crop=final_crop, district=district,
            market_price=harv_price, expected_profit=harv_profit,
            production_cost=harv_cost,
            risk_level=crop_suitability.get("risk_level", "Moderate"),
            season=season, lang=lang, mode="harvest",
        )
        # Tag this as harvest-mode for frontend
        market_selling_result["market_mode"] = "harvest"
        market_selling_result["predicted_yield_q"] = round(pred_yield, 2)
        market_selling_result["harvest_window"] = harvest_result.get("harvest_window", "Unknown")
        market_selling_result["recommended_selling_time"] = harvest_result.get("harvest_window", "At harvest")
        logger.info(f"Stage 13 done in {time.time()-s13_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 13 failed: {e}", exc_info=True)
        market_selling_result = {"error": str(e), "market_score": 50, "market_mode": "harvest"}

    # =========================================================================
    # STAGE 14 -- Profit Estimation (two-pass for market accuracy)
    # =========================================================================
    try:
        s14_start = time.time()
        climate_compat   = crop_suitability.get("climate_compatibility", "Good")
        drought_risk_lbl = weather_result.get("drought_risk", "Low")

        # Pass 1 -- baseline
        profit_result = estimate_profit(
            crop=final_crop, fertilizer_plan=fertilizer_result,
            yield_result=yield_result, harvest_result=harvest_result,
            disease_result=disease_result, irrigation_result=irrigation_result,
            area_hectares=area_ha, lang=lang, district=district,
            climate_compatibility=climate_compat, drought_risk=drought_risk_lbl,
            irrigation_available=irr_avail, irrigation_type=irr_type,
            irrigation_need=irrigation_result.get("irrigation_need"),
            disease_risk=disease_result.get("disease_risk"),
            sowing_result=sowing_result,
        )
        # Final market pass
        final_market = analyze_market_intelligence(
            crop=final_crop, district=district,
            market_price=profit_result.get("market_price", 3000),
            expected_profit=profit_result.get("revenue", {}).get("net_profit", 0),
            production_cost=profit_result.get("costs", {}).get("total_cost", 20000),
            risk_level=crop_suitability.get("risk_level", "Moderate"),
            season=season, lang=lang, mode="profit_input",
        )
        # Pass 2 -- market-aware
        profit_result = estimate_profit(
            crop=final_crop, fertilizer_plan=fertilizer_result,
            yield_result=yield_result, harvest_result=harvest_result,
            disease_result=disease_result, irrigation_result=irrigation_result,
            market_result=final_market, area_hectares=area_ha, lang=lang,
            district=district, climate_compatibility=climate_compat,
            drought_risk=drought_risk_lbl, irrigation_available=irr_avail,
            irrigation_type=irr_type,
            irrigation_need=irrigation_result.get("irrigation_need"),
            disease_risk=disease_result.get("disease_risk"),
            sowing_result=sowing_result,
        )
        logger.info(f"Stage 14 done in {time.time()-s14_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 14 failed: {e}", exc_info=True)
        profit_result = {"error": str(e), "net_profit": 0, "roi": 0}
        final_market  = base_market_result

    # =========================================================================
    # STAGE 15 -- Smart Advisory (AI Brain + Advisory Merger)
    # =========================================================================
    try:
        s15_start = time.time()
        ai_advisory = generate_smart_advisory_ai(
            soil_result=soil_result, weather_result=weather_result,
            crop_result=crop_suitability, market_result=final_market,
            irrigation_result=irrigation_result, disease_result=disease_result,
            fertilizer_result=fertilizer_result, yield_result=yield_result,
            harvest_result=harvest_result, economic_result=profit_result,
            sowing_result=sowing_result, lang=lang,
        )
        smart_advisory = _merge_advisories(
            soil=soil_result, weather=weather_result, crop=crop_suitability,
            fertilizer=fertilizer_result, profit=profit_result,
            irrigation=irrigation_result, disease=disease_result,
            sowing=sowing_result, market=final_market, lang=lang,
            yield_res=yield_result, harvest_res=harvest_result,
            weather_risk=weather_risk_result,
            market_selling=market_selling_result,
        )
        smart_advisory["ai_narrative"] = ai_advisory.get("ai_narrative", "")
        smart_advisory["farm_intelligence_score"] = ai_advisory.get("farm_intelligence_score", 0)
        logger.info(f"Stage 15 done in {time.time()-s15_start:.2f}s")
    except Exception as e:
        logger.error(f"Stage 15 failed: {e}", exc_info=True)
        ai_advisory    = {"error": str(e), "farm_intelligence_score": 0}
        smart_advisory = {"critical_alerts": [], "warnings": [], "info_advisories": [], "overall_alert_level": "Unknown"}

    # ── Pipeline meta ─────────────────────────────────────────────────────────
    pipeline_meta = _build_meta(
        soil=soil_result, weather=weather_result, crop=crop_suitability,
        fertilizer=fertilizer_result, profit=profit_result,
        irrigation=irrigation_result, disease=disease_result,
        sowing=sowing_result, market=final_market,
        yield_res=yield_result, harvest_res=harvest_result,
        ai_advisory=ai_advisory, weather_risk=weather_risk_result,
        market_selling=market_selling_result,
        selected_crop=final_crop, lang=lang,
        selection_validation_status=(crop_selection or {}).get("selection_validation_status"),
    )

    elapsed = round(time.time() - t_start, 2)
    logger.info(f"15-stage pipeline completed in {elapsed}s")

    return {
        # ── 15 stage outputs ─────────────────────────────────────────────────
        "soil_analysis":        soil_result,          # Stage 1
        "weather_analysis":     weather_result,       # Stage 2
        "crop_suitability":     crop_suitability,     # Stage 3
        "market_analysis":      base_market_result,   # Stage 4
        "crop_selection":       crop_selection,       # Stage 5
        "sowing_analysis":      sowing_result,        # Stage 6
        "fertilizer_plan":      fertilizer_result,    # Stage 7
        "irrigation_analysis":  irrigation_result,    # Stage 8
        "disease_analysis":     disease_result,       # Stage 9
        "weather_risk_alerts":  weather_risk_result,  # Stage 10 (NEW)
        "yield_analysis":       yield_result,         # Stage 11
        "harvest_analysis":     harvest_result,       # Stage 12
        "market_selling_intel": market_selling_result,# Stage 13 (NEW)
        "profit_analysis":      profit_result,        # Stage 14
        "smart_advisory":       smart_advisory,       # Stage 15

        # ── Dashboard & Farm Context ─────────────────────────────────────────
        "pipeline_meta":        pipeline_meta,
        "farm_context": {
            "district": district,
            "taluk": taluk,
            "zone": zone,
            "soil_type": soil_type,
            "farm_size_acres": area_acres,
            "nitrogen": soil_n,
            "phosphorus": soil_p,
            "potassium": soil_k,
            "nitrogen_kg_ha": soil_n,
            "phosphorus_kg_ha": soil_p,
            "potassium_kg_ha": soil_k,
            "nitrogen_kg_acre": round(soil_n / 2.47105, 2),
            "phosphorus_kg_acre": round(soil_p / 2.47105, 2),
            "potassium_kg_acre": round(soil_k / 2.47105, 2),
            "ph": soil_ph,
            "ec": ec_val,
            "oc": oc,
        },

        # ── Backward-compat aliases (existing pages keep working) ────────────
        "crop_recommendation":  crop_suitability,
        "market_analysis_pre":  base_market_result,
        "ai_advisory":          ai_advisory,
        "pipeline_elapsed_s":   elapsed,
    }


def run_multi_crop_pipeline(request=None, **kwargs) -> dict:
    """
    Executes the Dual-Mode Multi-Crop Decision Dossier pipeline.
    Generates complete S1–S15 intelligence for ALL eligible candidate crops simultaneously.
    """
    if request is None:
        r = kwargs
    elif hasattr(request, "model_dump"):
        r = {**request.model_dump(), **kwargs}
    elif isinstance(request, dict):
        r = {**request, **kwargs}
    else:
        r = {**vars(request), **kwargs}

    # Step 1: Execute primary run (unconstrained or explicit)
    base_res = run_15_stage_pipeline(r)

    # Step 2: Determine eligible candidates from Stage 3
    if getattr(settings, "ENABLE_EXPANDED_EVALUATION", False):
        # Check if NO_SUITABLE_CANDIDATE safe exit
        if base_res.get("crop_selection", {}).get("recommendation_status") == "NO_SUITABLE_CANDIDATE":
            base_res["analysis_mode"] = "MULTI_CROP_COMPARISON"
            base_res["system_recommended_crop"] = None
            base_res["recommendation_status"] = "NO_SUITABLE_CANDIDATE"
            base_res["candidate_crops"] = []
            base_res["candidate_dossiers"] = []
            return base_res

        # All evaluated candidates from sandbox selection
        eval_cands = base_res.get("crop_selection", {}).get("alternative_crops", [])
        top_candidates = eval_cands[:3] if eval_cands else base_res.get("crop_suitability", {}).get("top_3_crops", [])
        candidate_keys = [c.get("crop") for c in top_candidates if c.get("crop")]
    else:
        top_candidates = base_res.get("crop_suitability", {}).get("top_3_crops", [])
        candidate_keys = [c.get("crop") for c in top_candidates if c.get("crop")]

    if not candidate_keys:
        candidate_keys = [base_res.get("pipeline_meta", {}).get("selected_crop", "cotton")]

    system_rec = base_res.get("crop_selection", {}).get("system_recommended_crop") or base_res.get("crop_selection", {}).get("selected_crop") or base_res.get("crop_suitability", {}).get("recommended_crop", candidate_keys[0])
    active_base_crop = base_res.get("pipeline_meta", {}).get("selected_crop")

    # Step 3: Compile full S1–S15 dossiers for each candidate
    candidate_dossiers = []
    shared_stages = {
        "soil_analysis": base_res.get("soil_analysis"),
        "crop_suitability": base_res.get("crop_suitability"),
        "market_candidates": base_res.get("market_analysis_pre", {}).get("candidates", [])
    }
    for c_key in candidate_keys:
        if c_key == active_base_crop:
            dossier = base_res
        else:
            cand_req = {**r, "selected_crop": c_key}
            dossier = run_15_stage_pipeline(cand_req, shared_stages=shared_stages)

        rec_status = "AI_RECOMMENDED" if c_key == system_rec else "ELIGIBLE_ALTERNATIVE"

        crop_meta = dossier.get("crop_suitability", {})
        crop_name = dossier.get("fertilizer_plan", {}).get("crop_name") or crop_meta.get("recommended_crop_localized", {}).get("en") or c_key.replace("_", " ").title()
        kannada_name = crop_meta.get("recommended_crop_localized", {}).get("kn") or ""

        # Dynamic decision score lookup
        if getattr(settings, "ENABLE_EXPANDED_EVALUATION", False):
            matched_score = next((c.get("final_score") for c in base_res.get("crop_selection", {}).get("alternative_crops", []) if c.get("crop") == c_key), None)
            d_score = matched_score if matched_score is not None else dossier.get("crop_selection", {}).get("final_score", 80)
        else:
            d_score = dossier.get("crop_selection", {}).get("final_score", 80)

        candidate_dossiers.append({
            "crop_id": c_key,
            "crop_name": crop_name,
            "kannada_name": kannada_name,
            "recommendation_status": rec_status,
            "selection_eligible": True,
            "decision_score": d_score,
            "stages": {
                "soil_analysis": dossier.get("soil_analysis"),
                "weather_analysis": dossier.get("weather_analysis"),
                "crop_suitability": dossier.get("crop_suitability"),
                "market_analysis": dossier.get("market_analysis"),
                "market_analysis_pre": dossier.get("market_analysis_pre"),
                "crop_selection": dossier.get("crop_selection"),
                "sowing_analysis": dossier.get("sowing_analysis"),
                "fertilizer_plan": dossier.get("fertilizer_plan"),
                "irrigation_analysis": dossier.get("irrigation_analysis"),
                "disease_analysis": dossier.get("disease_analysis"),
                "weather_risk_alerts": dossier.get("weather_risk_alerts"),
                "yield_analysis": dossier.get("yield_analysis"),
                "harvest_analysis": dossier.get("harvest_analysis"),
                "market_selling_intel": dossier.get("market_selling_intel"),
                "profit_analysis": dossier.get("profit_analysis"),
                "smart_advisory": dossier.get("smart_advisory"),
                "ai_advisory": dossier.get("ai_advisory"),
            },
            "ai_advisory": dossier.get("ai_advisory"),
            "smart_advisory": dossier.get("smart_advisory"),
            "pipeline_meta": dossier.get("pipeline_meta"),
            "farm_context": dossier.get("farm_context")
        })

    # Embed multi-crop structure into response
    base_res["analysis_mode"] = "MULTI_CROP_COMPARISON"
    base_res["system_recommended_crop"] = system_rec
    base_res["candidate_crops"] = candidate_dossiers
    base_res["candidate_dossiers"] = candidate_dossiers
    return base_res

