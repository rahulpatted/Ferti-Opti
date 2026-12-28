"""
🌾 FertiOpt-AI — Complete Smart Farming Pipeline
backend/pipeline/smart_farming_pipeline.py

Central orchestration engine that executes ALL intelligence modules in the
correct agronomic sequence and returns a single unified JSON response.

═══════════════════════════════════════════════════════════════════════════════
PIPELINE EXECUTION ORDER
═══════════════════════════════════════════════════════════════════════════════

  STEP  1  →  Soil Intelligence          (analyze_soil)
              ↳ NPK status, pH chemistry, micronutrient levels, fertility class

  STEP  2  →  Weather Intelligence       (analyze_weather_intelligence)
              ↳ Climate risk, drought risk, crop-climate match, weather score

  STEP  3  →  Crop Recommendation        (recommend_crop)
              ↳ Soil + climate + water-aware ranking, top-3 scored candidates

  STEP  4  →  Market Intelligence        (analyze_market_intelligence)
              ↳ Per-candidate market scoring to feed the Decision Engine
              ↳ Also runs for the baseline selected crop

  STEP  5  →  Crop Selection             (select_crop)
              ↳ Multi-objective decision engine: soil + climate + profit +
                market + risk + sustainability + district priority

  STEP  6  →  Sowing Intelligence        (analyze_sowing_intelligence)
              ↳ Monsoon suitability, sowing window, early/delay risk,
                establishment probability, climate suitability

  STEP  7  →  Irrigation Intelligence    (analyze_irrigation_intelligence)
              ↳ Water demand, over-irrigation risk, water stress, efficiency

  STEP  8  →  Disease Intelligence       (analyze_disease_intelligence)
              ↳ Fungal, bacterial, pest risk from weather + irrigation signals

  STEP  9  →  Fertilizer Optimization    (fertilizer_optimizer)
              ↳ Precision NPK + micronutrient plan, DAS split schedule,
                cost-optimised P-source selection

  STEP 10  →  Yield Prediction           (predict_yield)
              ↳ Multi-factor yield estimate: soil × weather × sowing ×
                irrigation × disease × fertilizer

  STEP 11  →  Harvest Prediction         (predict_harvest)
              ↳ Expected harvest date, readiness window, storage risk,
                quality maturity index

  STEP 12  →  Profit & Economic Engine   (estimate_profit) ×2
              ↳ Pass-1: baseline cost/revenue/ROI
              ↳ Pass-2: market-adjusted final profit (breaks circular dependency)

  STEP 13  →  Unified Smart Advisory AI  (generate_smart_advisory_ai)
              ↳ Cross-module synthesis: farm intelligence score, overall status,
                risk level, critical alerts, priority actions, and conversational
                AI Farming Assistant narrative

  STEP 14  →  Advisory Merger            (_merge_advisories)
              ↳ Deduplicates and tiers all module advisories into critical /
                warning / info buckets

═══════════════════════════════════════════════════════════════════════════════
FINAL RETURN STRUCTURE
═══════════════════════════════════════════════════════════════════════════════

  {
    "soil_analysis":       {...},   # STEP 1
    "weather_analysis":    {...},   # STEP 2
    "crop_recommendation": {...},   # STEP 3
    "crop_selection":      {...},   # STEP 5
    "market_analysis":     {...},   # STEP 4 (final pass)
    "sowing_analysis":     {...},   # STEP 6
    "irrigation_analysis": {...},   # STEP 7
    "disease_analysis":    {...},   # STEP 8
    "fertilizer_plan":     {...},   # STEP 9
    "yield_analysis":      {...},   # STEP 10
    "harvest_analysis":    {...},   # STEP 11
    "profit_analysis":     {...},   # STEP 12
    "ai_advisory":         {...},   # STEP 13  ← Unified AI Brain
    "smart_advisory":      {...},   # STEP 14  ← Merged tier advisory
    "pipeline_meta":       {...},   # Dashboard KPI summary
  }
"""

# ---------------------------------------------------------------------------
# Imports
# ---------------------------------------------------------------------------
import logging
from typing import Dict, Optional

from backend.modules.soil_intelligence       import analyze_soil
from backend.modules.weather_intelligence    import analyze_weather_intelligence
from backend.modules.crop_recommendation     import recommend_crop
from backend.modules.market_intelligence     import analyze_market_intelligence
from backend.modules.crop_selection          import select_crop
from backend.modules.sowing_intelligence     import analyze_sowing_intelligence
from backend.modules.irrigation_intelligence import analyze_irrigation_intelligence
from backend.modules.disease_intelligence    import analyze_disease_intelligence
from backend.modules.fertilizer_optimizer    import fertilizer_optimizer
from backend.modules.yield_prediction        import predict_yield
from backend.modules.harvest_prediction      import predict_harvest
from backend.modules.profit_estimation       import estimate_profit
from backend.modules.smart_advisory_ai       import generate_smart_advisory_ai
from backend.modules.smart_advisory          import generate_advisories
from backend.config.settings                 import CROP_ECONOMICS, DISTRICT_MARKET_PRICES, MSP_DATA

# Configure logging
logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)

# Default configuration (injectable for testing/multitenancy)
DEFAULT_DISTRICT = "gadag"
DEFAULT_TEMPERATURE = 28.0
DEFAULT_HUMIDITY = 65.0
DEFAULT_ORGANIC_CARBON = 0.75
DEFAULT_ZINC = 0.8
DEFAULT_IRON = 5.0
DEFAULT_MANGANESE = 2.5

# Risk weights for improved weighted scoring
RISK_WEIGHTS = {
    "weather": 0.20,
    "soil": 0.15,
    "economic": 0.20,
    "irrigation": 0.15,
    "disease": 0.20,
    "sowing": 0.10,
}


# ===========================================================================
# INTERNAL HELPERS
# ===========================================================================

# ===========================================================================
# INPUT VALIDATION
# ===========================================================================

def _validate_inputs(
    soil_n: float, soil_p: float, soil_k: float, soil_ph: float,
    rainfall: float, temperature: float, humidity: float,
    area_hectares: float, **kwargs
) -> Optional[Dict]:
    """
    Validates all input parameters before pipeline execution.
    Returns error dict if validation fails, None if all valid.
    """
    errors = []

    # Soil NPK validation
    if not (0 <= soil_n <= 500):
        errors.append(f"soil_n must be 0-500 kg/ha, got {soil_n}")
    if not (0 <= soil_p <= 200):
        errors.append(f"soil_p must be 0-200 kg/ha, got {soil_p}")
    if not (0 <= soil_k <= 500):
        errors.append(f"soil_k must be 0-500 kg/ha, got {soil_k}")

    # Soil pH validation
    if not (3.0 <= soil_ph <= 9.5):
        errors.append(f"soil_ph must be 3.0-9.5, got {soil_ph}")

    # Weather validation
    if not (0 <= rainfall <= 5000):
        errors.append(f"rainfall must be 0-5000 mm, got {rainfall}")
    if not (-10 <= temperature <= 60):
        errors.append(f"temperature must be -10 to 60°C, got {temperature}")
    if not (0 <= humidity <= 100):
        errors.append(f"humidity must be 0-100%, got {humidity}")

    # Farm area validation
    if not (0.1 <= area_hectares <= 1000):
        errors.append(f"area_hectares must be 0.1-1000, got {area_hectares}")

    # Optional micronutrient validation
    for nutrient in ["soil_zn", "soil_fe", "soil_mn", "soil_s", "soil_b"]:
        val = kwargs.get(nutrient)
        if val is not None and not (0 <= val <= 100):
            errors.append(f"{nutrient} must be 0-100 mg/kg, got {val}")

    # Organic carbon validation
    if kwargs.get("organic_carbon") is not None:
        oc = kwargs.get("organic_carbon")
        if not (0 <= oc <= 5):
            errors.append(f"organic_carbon must be 0-5%, got {oc}")

    if errors:
        return {"error": "Input validation failed", "details": errors}
    return None


# ===========================================================================
# INTERNAL HELPERS
# ===========================================================================

def _resolve_overall_risk(
    weather_result:    dict,
    soil_result:       dict,
    profit_result:     dict,
    irrigation_result: dict,
    disease_result:    dict,
    sowing_result:     dict = None,
) -> str:
    """
    Produces a single consolidated farm risk label using weighted scoring.
    Weights applied: weather 20%, soil 15%, economic 20%, irrigation 15%,
    disease 20%, sowing 10%.
    """
    try:
        risk_scores = {}

        # Weather risk (0-100 scale)
        if weather_result.get("climate_risk") == "High":
            risk_scores["weather"] = 100
        elif weather_result.get("climate_risk") == "Moderate":
            risk_scores["weather"] = 50
        else:
            risk_scores["weather"] = 20

        # Soil risk
        soil_health = soil_result.get("soil_health_score", 50)
        risk_scores["soil"] = max(0, 100 - soil_health)

        # Economic risk
        if profit_result.get("economic_risk") == "Very High":
            risk_scores["economic"] = 100
        elif profit_result.get("economic_risk") == "High":
            risk_scores["economic"] = 75
        elif profit_result.get("economic_risk") == "Moderate":
            risk_scores["economic"] = 50
        else:
            risk_scores["economic"] = 25

        # Irrigation risk
        irr_risk = 0
        if irrigation_result.get("over_irrigation_risk") == "High":
            irr_risk = 75
        elif irrigation_result.get("water_stress") == "High":
            irr_risk = 75
        else:
            irr_risk = 30
        risk_scores["irrigation"] = irr_risk

        # Disease risk
        if disease_result and disease_result.get("disease_risk") == "High":
            risk_scores["disease"] = 100
        elif disease_result and disease_result.get("disease_risk") == "Moderate":
            risk_scores["disease"] = 50
        else:
            risk_scores["disease"] = 20

        # Sowing risk
        sowing_risk = 30
        if sowing_result and isinstance(sowing_result, dict):
            if (sowing_result.get("early_sowing_risk") == "High"
                    or sowing_result.get("delayed_sowing_risk") == "High"):
                sowing_risk = 75
        risk_scores["sowing"] = sowing_risk

        # Calculate weighted average
        total_weighted_score = sum(
            risk_scores.get(category, 0) * RISK_WEIGHTS.get(category, 0)
            for category in RISK_WEIGHTS.keys()
        )

        logger.debug(f"Risk scores: {risk_scores}, Weighted total: {total_weighted_score}")

        if total_weighted_score >= 70:
            return "High"
        elif total_weighted_score >= 40:
            return "Moderate"
        return "Low"

    except Exception as e:
        logger.error(f"Error in risk calculation: {e}", exc_info=True)
        return "Moderate"  # Safe fallback


def _merge_advisories(
    soil_result:       dict,
    weather_result:    dict,
    crop_result:       dict,
    fertilizer_result: dict,
    profit_result:     dict,
    irrigation_result: dict,
    disease_result:    dict,
    sowing_result:     dict,
    market_result:     dict,
    lang:              str,
    yield_result:      dict = None,
    harvest_result:    dict = None,
) -> dict:
    """
    Merges advisory messages from all pipeline stages into a single tiered
    advisory block with three priority levels:

        CRITICAL  — weather priority alerts, high disease / sowing risk
        WARNING   — soil, fertilizer, economic, irrigation, disease, market
        INFO      — general recommendations and action items
    """
    critical: list = []
    warnings:  list = []
    info:      list = []

    # ── Critical: Weather ────────────────────────────────────────────────────
    critical.extend(weather_result.get("priority_alerts", []))

    # ── Critical: Disease ────────────────────────────────────────────────────
    if disease_result and isinstance(disease_result, dict):
        if disease_result.get("fungal_risk") == "High":
            critical.append("High fungal disease probability detected.")
        for alert in disease_result.get("disease_alerts", []):
            if any(kw in alert.lower() for kw in ("critical", "high", "probability detected")):
                critical.append(f"[Disease] {alert}")
            else:
                warnings.append(f"[Disease] {alert}")
        for adv in disease_result.get("prevention_advisory", []):
            warnings.append(f"[Prevention] {adv}")
        for act in disease_result.get("recommended_actions", []):
            info.append(f"[Action] {act}")
        for pest in disease_result.get("pesticide_recommendation", []):
            info.append(f"[Protection] {pest}")

    # ── Critical: Sowing ─────────────────────────────────────────────────────
    if sowing_result and isinstance(sowing_result, dict):
        if sowing_result.get("early_sowing_risk") == "High":
            critical.append("High early sowing risk detected due to inadequate rainfall.")
        if sowing_result.get("delayed_sowing_risk") == "High":
            critical.append("High delayed sowing risk detected due to extreme temperature.")
        for adv in sowing_result.get("sowing_advisory", []):
            if any(kw in adv.lower() for kw in ("high risk", "delayed")):
                warnings.append(f"[Sowing] {adv}")
            else:
                info.append(f"[Sowing] {adv}")
        for act in sowing_result.get("recommended_actions", []):
            info.append(f"[Sowing Action] {act}")

    # ── Warnings: Soil ───────────────────────────────────────────────────────
    for adv in soil_result.get("soil_improvement_advisory", []):
        warnings.append(f"[Soil] {adv}")

    # ── Warnings: Fertilizer ─────────────────────────────────────────────────
    fert_adv = fertilizer_result.get("smart_advisory", {})
    if isinstance(fert_adv, dict):
        for msg in fert_adv.get("messages", []):
            warnings.append(f"[Fertilizer] {msg}")
    elif isinstance(fert_adv, list):
        for msg in fert_adv:
            warnings.append(f"[Fertilizer] {msg}")

    # ── Warnings: Economic ───────────────────────────────────────────────────
    for msg in profit_result.get("economic_advisory", []):
        warnings.append(f"[Profit] {msg}")

    # ── Warnings & Info: Irrigation ──────────────────────────────────────────
    for adv in irrigation_result.get("irrigation_advisory", []):
        if any(kw in adv.lower() for kw in ("risk", "over-irrigation", "stress", "suspended")):
            warnings.append(f"[Irrigation] {adv}")
        else:
            info.append(f"[Irrigation] {adv}")
    for act in irrigation_result.get("recommended_actions", []):
        info.append(f"[Action] {act}")

    # ── Warnings & Info: Market ──────────────────────────────────────────────
    if market_result and isinstance(market_result, dict):
        if market_result.get("market_risk") == "High":
            warnings.append("High market risk detected.")
        for adv in market_result.get("market_advisory", []):
            if any(kw in adv.lower() for kw in ("high production cost", "volatile", "volatility")):
                warnings.append(f"[Market] {adv}")
            else:
                info.append(f"[Market] {adv}")
        for act in market_result.get("recommended_actions", []):
            info.append(f"[Market Action] {act}")

    # ── Warnings & Info: Yield ───────────────────────────────────────────────
    if yield_result and isinstance(yield_result, dict):
        if yield_result.get("yield_risk") == "High":
            warnings.append("[Yield] High yield risk warning.")
        for adv in yield_result.get("yield_advisory", []):
            if any(kw in adv.lower() for kw in ("health is sub-optimal", "fertilizer deficit", "risk")):
                warnings.append(f"[Yield] {adv}")
            else:
                info.append(f"[Yield] {adv}")
        for act in yield_result.get("recommended_actions", []):
            info.append(f"[Yield Action] {act}")

    # ── Warnings & Info: Harvest ─────────────────────────────────────────────
    if harvest_result and isinstance(harvest_result, dict):
        if harvest_result.get("harvest_risk") == "High":
            warnings.append("[Harvest] High harvest risk warning.")
        for adv in harvest_result.get("harvest_advisory", []):
            if any(kw in adv.lower() for kw in ("avoid harvesting", "moisture", "alert")):
                warnings.append(f"[Harvest] {adv}")
            else:
                info.append(f"[Harvest] {adv}")
        for act in harvest_result.get("recommended_actions", []):
            info.append(f"[Harvest Action] {act}")

    # ── Info: Weather advisories & actions ───────────────────────────────────
    for adv in weather_result.get("weather_advisory", []):
        info.append(f"[Weather] {adv}")
    for act in weather_result.get("recommended_actions", []):
        info.append(f"[Action] {act}")

    # ── Info: Crop recommendation advisory ───────────────────────────────────
    crop_adv = crop_result.get("advisory", "")
    if crop_adv:
        for part in crop_adv.split(" | "):
            if part.strip():
                info.append(f"[Crop] {part.strip()}")

    # Deduplicate while preserving insertion order
    def _dedup(lst: list) -> list:
        seen: set = set()
        return [x for x in lst if not (x in seen or seen.add(x))]

    critical = _dedup(critical)
    warnings  = _dedup(warnings)
    info      = _dedup(info)

    return {
        "critical_alerts":      critical,
        "warnings":             warnings,
        "info_advisories":      info,
        "total_advisory_count": len(critical) + len(warnings) + len(info),
        "overall_alert_level": (
            "Critical" if critical
            else "Warning" if warnings
            else "Stable"
        ),
    }


def _build_pipeline_meta(
    soil_result:       dict,
    weather_result:    dict,
    crop_result:       dict,
    fertilizer_result: dict,
    profit_result:     dict,
    irrigation_result: dict,
    disease_result:    dict,
    sowing_result:     dict,
    market_result:     dict,
    yield_result:      dict,
    harvest_result:    dict,
    ai_advisory:       dict,
    selected_crop:     str,
    lang:              str,
) -> dict:
    """
    Builds a top-level KPI summary of the entire pipeline run.
    Used directly by dashboard cards and API consumers.
    """
    return {
        # ── Core identification ───────────────────────────────────────────────
        "selected_crop":     selected_crop,
        "language":          lang,

        # ── Soil ─────────────────────────────────────────────────────────────
        "soil_health_score": soil_result.get("soil_health_score", 0),
        "fertility_class":   soil_result.get("fertility_class", "Unknown"),

        # ── Weather ───────────────────────────────────────────────────────────
        "weather_score":     weather_result.get("weather_score", 0),
        "weather_condition": weather_result.get("weather_condition", "Unknown"),
        "climate_risk":      weather_result.get("climate_risk", "Unknown"),
        "crop_climate_match":weather_result.get("crop_climate_match", "Unknown"),

        # ── Crop ─────────────────────────────────────────────────────────────
        "crop_confidence":   crop_result.get("confidence", 0),
        "crop_suitability":  crop_result.get("suitability_tag", "Unknown"),

        # ── Market ───────────────────────────────────────────────────────────
        "market_score":      market_result.get("market_score", 0)       if market_result else 0,
        "market_trend":      market_result.get("market_trend", "Unknown") if market_result else "Unknown",
        "price_category":    market_result.get("price_category", "Unknown") if market_result else "Unknown",
        "economic_stability":market_result.get("economic_stability", "Unknown") if market_result else "Unknown",

        # ── Sowing ───────────────────────────────────────────────────────────
        "sowing_status":     sowing_result.get("sowing_status", "Unknown")    if sowing_result else "Unknown",
        "sowing_window":     sowing_result.get("sowing_window", "Unknown")     if sowing_result else "Unknown",
        "establishment_score":sowing_result.get("establishment_score", 100)   if sowing_result else 100,

        # ── Irrigation ───────────────────────────────────────────────────────
        "irrigation_need":          irrigation_result.get("irrigation_need", "Low"),
        "water_efficiency":         irrigation_result.get("water_efficiency_score", 100),
        "irrigation_sustainability":irrigation_result.get("irrigation_sustainability_score", 100),
        "drought_resilience":       irrigation_result.get("drought_resilience", "Medium"),

        # ── Disease ───────────────────────────────────────────────────────────
        "disease_risk":  disease_result.get("disease_risk", "Low")  if disease_result else "Low",
        "fungal_risk":   disease_result.get("fungal_risk", "Low")   if disease_result else "Low",
        "pest_risk":     disease_result.get("pest_risk", "Low")     if disease_result else "Low",
        "disease_score": disease_result.get("risk_score", 100)      if disease_result else 100,

        # ── Yield ────────────────────────────────────────────────────────────
        "yield_score":     yield_result.get("yield_score", 100)      if yield_result else 100,
        "predicted_yield": yield_result.get("predicted_yield", 0.0)  if yield_result else 0.0,
        "yield_confidence":yield_result.get("yield_confidence", 0.0) if yield_result else 0.0,
        "yield_risk":      yield_result.get("yield_risk", "Low")     if yield_result else "Low",
        "yield_potential": yield_result.get("yield_potential", "Good") if yield_result else "Good",

        # ── Harvest ───────────────────────────────────────────────────────────
        "expected_harvest_days": harvest_result.get("expected_harvest_days", 120)      if harvest_result else 120,
        "expected_harvest_month":harvest_result.get("expected_harvest_month", "Unknown") if harvest_result else "Unknown",
        "harvest_readiness":     harvest_result.get("harvest_readiness", "On Schedule") if harvest_result else "On Schedule",
        "harvest_risk":          harvest_result.get("harvest_risk", "Low")               if harvest_result else "Low",
        "harvest_window":        harvest_result.get("harvest_window", "Unknown")         if harvest_result else "Unknown",

        # ── Profit / Economic ─────────────────────────────────────────────────
        "net_profit_rs":             profit_result.get("net_profit", 0),
        "roi_pct":                   profit_result.get("roi", 0),
        "profit_stability":          profit_result.get("profit_stability", 0),
        "economic_risk":             profit_result.get("economic_risk", "Unknown"),
        "economic_score":            profit_result.get("economic_score", 0),
        "investment_recommendation": profit_result.get("investment_recommendation", "Recommended"),
        "break_even_price":          profit_result.get("break_even_price", 0.0),

        # ── AI Brain ─────────────────────────────────────────────────────────
        "farm_intelligence_score":   ai_advisory.get("farm_intelligence_score", 0)  if ai_advisory else 0,
        "overall_farm_status":       ai_advisory.get("overall_farm_status", "Good") if ai_advisory else "Good",
        "overall_risk":              _resolve_overall_risk(
                                         weather_result, soil_result, profit_result,
                                         irrigation_result, disease_result, sowing_result
                                     ),
    }


# ===========================================================================
# PUBLIC API — run_complete_farm_analysis()
# ===========================================================================

def run_complete_farm_analysis(
    # ── Soil Inputs ──────────────────────────────────────────────────────────
    soil_n:               float,
    soil_p:               float,
    soil_k:               float,
    soil_ph:              float,
    organic_carbon:       float = None,
    zinc:                 float = None,
    iron:                 float = None,
    manganese:            float = None,
    soil_type:            str   = "loamy",

    # ── Weather & Environment ────────────────────────────────────────────────
    rainfall:             float = 800.0,
    temperature:          float = None,
    humidity:             float = None,

    # ── Farm Context ─────────────────────────────────────────────────────────
    season:               str   = "kharif",
    district:             str   = None,
    area_hectares:        float = 1.0,

    # ── Optional Overrides ───────────────────────────────────────────────────
    selected_crop:        str   = None,   # None → pipeline auto-selects best crop
    target_yield:         float = None,
    irrigation_available: bool  = True,
    irrigation_type:      str   = "electric_pump",

    # ── Micronutrient Inputs (optional) ──────────────────────────────────────
    soil_zn:              float = None,
    soil_fe:              float = None,
    soil_mn:              float = None,
    soil_s:               float = None,
    soil_b:               float = None,

    # ── Language ─────────────────────────────────────────────────────────────
    lang:                 str   = "en",
) -> dict:
    """
    🌾 FertiOpt-AI — Complete Farm Analysis Pipeline

    Executes all 14 intelligence modules in agronomic sequence and returns a
    single unified JSON response containing every diagnostic, prediction, and
    recommendation produced by the system.

    Args:
        soil_n / soil_p / soil_k : NPK levels (kg/ha)
        soil_ph                  : Soil pH (3.0–9.5)
        organic_carbon           : Organic carbon % (default 0.75)
        zinc / iron / manganese  : Micronutrient sensor readings (mg/kg)
        soil_type                : 'black' | 'loamy' | 'red' | 'sandy' | 'clayey'
        rainfall                 : Annual rainfall (mm)
        temperature              : Current temperature (°C, default 28.0)
        humidity                 : Relative humidity (%, default 65.0)
        season                   : 'kharif' | 'rabi' | 'annual'
        district                 : Farmer's district (default: 'gadag')
        area_hectares            : Farm area in hectares
        selected_crop            : If provided, skips recommendation auto-select
        target_yield             : Farmer's target yield (q/ha); None = standard
        irrigation_available     : Whether irrigation infrastructure exists
        irrigation_type          : 'electric_pump' | 'diesel_pump' | 'drip_irrigation' | 'canal'
        soil_zn/fe/mn/s/b        : Micronutrient soil levels for fertilizer optimizer
        lang                     : 'en' | 'hi' | 'kn'

    Returns:
        dict: 15-key unified farm intelligence report, or error dict if validation fails
    """
    import time
    pipeline_start = time.time()

    # Set defaults for optional parameters
    if organic_carbon is None:
        organic_carbon = DEFAULT_ORGANIC_CARBON
    if zinc is None:
        zinc = DEFAULT_ZINC
    if iron is None:
        iron = DEFAULT_IRON
    if manganese is None:
        manganese = DEFAULT_MANGANESE
    if temperature is None:
        temperature = DEFAULT_TEMPERATURE
    if humidity is None:
        humidity = DEFAULT_HUMIDITY
    if district is None:
        district = DEFAULT_DISTRICT

    logger.info(f"Pipeline start: crop={selected_crop}, district={district}, lang={lang}")

    # =========================================================================
    # INPUT VALIDATION
    # =========================================================================
    validation_error = _validate_inputs(
        soil_n=soil_n,
        soil_p=soil_p,
        soil_k=soil_k,
        soil_ph=soil_ph,
        rainfall=rainfall,
        temperature=temperature,
        humidity=humidity,
        area_hectares=area_hectares,
        organic_carbon=organic_carbon,
        soil_zn=soil_zn,
        soil_fe=soil_fe,
        soil_mn=soil_mn,
        soil_s=soil_s,
        soil_b=soil_b,
    )
    if validation_error:
        logger.error(f"Input validation failed: {validation_error['details']}")
        return validation_error


    # =========================================================================
    # STEP 1 — Soil Intelligence
    # =========================================================================
    try:
        logger.debug("STEP 1: Analyzing soil...")
        step1_start = time.time()
        soil_result = analyze_soil(
            soil_n=soil_n,
            soil_p=soil_p,
            soil_k=soil_k,
            soil_ph=soil_ph,
            organic_carbon=organic_carbon,
            zinc=zinc,
            iron=iron,
            manganese=manganese,
            soil_type=soil_type,
            lang=lang,
        )
        logger.info(f"STEP 1 completed in {time.time() - step1_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 1 failed: {e}", exc_info=True)
        soil_result = {
            "error": str(e),
            "soil_health_score": 50,
            "fertility_class": "Unknown",
            "npk_status": "Unknown",
        }

    # =========================================================================
    # STEP 2 — Weather Intelligence  (initial pass, crop=None or override)
    # =========================================================================
    try:
        logger.debug("STEP 2: Analyzing weather...")
        step2_start = time.time()
        weather_result = analyze_weather_intelligence(
            rainfall=rainfall,
            temperature=temperature,
            humidity=humidity,
            crop=selected_crop,       # gives crop_climate_match if already known
            season=season,
            lang=lang,
        )
        logger.info(f"STEP 2 completed in {time.time() - step2_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 2 failed: {e}", exc_info=True)
        weather_result = {
            "error": str(e),
            "weather_score": 50,
            "climate_risk": "Moderate",
            "weather_condition": "Unknown",
        }

    # =========================================================================
    # STEP 3 — Crop Recommendation  (soil + climate + water-aware)
    # =========================================================================
    try:
        logger.debug("STEP 3: Recommending crops...")
        step3_start = time.time()
        crop_rec_result = recommend_crop(
            soil_n=soil_n,
            soil_p=soil_p,
            soil_k=soil_k,
            soil_ph=soil_ph,
            rainfall=rainfall,
            temperature=temperature,
            humidity=humidity,
            season=season,
            soil_type=soil_type,
            district=district,
            lang=lang,
            irrigation_available=irrigation_available,
        )
        logger.info(f"STEP 3 completed in {time.time() - step3_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 3 failed: {e}", exc_info=True)
        crop_rec_result = {
            "error": str(e),
            "recommended_crop": "cotton",
            "top_3_crops": [],
            "confidence": 0,
        }

    # Resolve the working crop: farmer override > pipeline recommendation
    auto_crop   = crop_rec_result.get("recommended_crop", "cotton")
    final_crop  = selected_crop.lower().strip() if selected_crop else auto_crop
    district_cl = district.lower().strip() if isinstance(district, str) else "gadag"

    # =========================================================================
    # STEP 4 — Market Intelligence  (per-candidate scoring for Decision Engine)
    # =========================================================================
    try:
        logger.debug("STEP 4: Analyzing market for candidates...")
        step4_start = time.time()
        top_3      = crop_rec_result.get("top_3_crops", [])
        candidates = []

        for c in top_3:
            try:
                crop_name = c.get("crop", "")
                econ      = CROP_ECONOMICS.get(crop_name, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
                std_yield = econ.get("yield_q_ha", 20)
                std_price = DISTRICT_MARKET_PRICES.get(district_cl, {}).get(crop_name, econ.get("price_q", 3000))
                msp_price = MSP_DATA.get(crop_name, 0)
                eff_price = max(std_price, msp_price)
                prod_cost = econ.get("base_cost_ha", 20000) * area_hectares
                exp_profit = std_yield * area_hectares * eff_price - prod_cost

                mkt = analyze_market_intelligence(
                    crop=crop_name,
                    district=district,
                    market_price=eff_price,
                    expected_profit=exp_profit,
                    production_cost=prod_cost,
                    risk_level=c.get("risk_level", "Moderate"),
                    season=season,
                    lang=lang,
                )
                candidates.append({
                    "crop":               crop_name,
                    "soil_score":         max(0, 100 - c.get("adjusted_score", 50)),
                    "climate_score":      max(0, 100 - c.get("climate_penalty", 0) * 2),
                    "profit_score":       c.get("economic_score", 50) * 10,
                    "risk_score":         50 if c.get("risk_level", "").lower().startswith("low") else 70,
                    "market_score":       mkt.get("market_score", 70),
                    "sustainability_score": c.get("sustainability_score", 50),
                    "district_priority":  c.get("district_priority_bonus", 0),
                })
            except Exception as e:
                logger.warning(f"Failed to analyze market for crop {c.get('crop')}: {e}")
                continue

        # Baseline market result for the selected crop (feeds Crop Selection)
        base_econ     = CROP_ECONOMICS.get(final_crop, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
        base_price    = max(
            DISTRICT_MARKET_PRICES.get(district_cl, {}).get(final_crop, base_econ.get("price_q", 3000)),
            MSP_DATA.get(final_crop, 0)
        )
        base_cost     = base_econ.get("base_cost_ha", 20000) * area_hectares
        base_revenue  = base_econ.get("yield_q_ha", 20) * area_hectares * base_price
        base_profit   = base_revenue - base_cost

        base_market_result = analyze_market_intelligence(
            crop=final_crop,
            district=district,
            market_price=base_price,
            expected_profit=base_profit,
            production_cost=base_cost,
            risk_level=crop_rec_result.get("risk_level", "Moderate"),
            season=season,
            lang=lang,
        )
        logger.info(f"STEP 4 completed in {time.time() - step4_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 4 failed: {e}", exc_info=True)
        candidates = []
        base_market_result = {
            "error": str(e),
            "market_score": 50,
            "market_risk": "Moderate",
        }

    # =========================================================================
    # STEP 5 — Crop Selection  (multi-objective decision engine)
    # =========================================================================
    try:
        logger.debug("STEP 5: Selecting optimal crop...")
        step5_start = time.time()
        crop_sel_result = select_crop(
            candidates=candidates if candidates else [{
                "crop": final_crop, "soil_score": 70, "climate_score": 70,
                "profit_score": 70, "risk_score": 40, "market_score": 70,
                "sustainability_score": 70, "district_priority": 0,
            }],
            irrigation_available=irrigation_available,
            district=district,
            market_result=base_market_result,
        )
        logger.info(f"STEP 5 completed in {time.time() - step5_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 5 failed: {e}", exc_info=True)
        crop_sel_result = {
            "error": str(e),
            "selected_crop": final_crop,
            "decision_scores": {},
        }

    # =========================================================================
    # STEP 2b — Re-run Weather with confirmed crop (cache optimization)
    # =========================================================================
    try:
        logger.debug("STEP 2b: Re-running weather with selected crop...")
        weather_result = analyze_weather_intelligence(
            rainfall=rainfall,
            temperature=temperature,
            humidity=humidity,
            crop=final_crop,
            season=season,
            lang=lang,
        )
    except Exception as e:
        logger.warning(f"STEP 2b re-run failed: {e}, using previous result")

    # =========================================================================
    # STEP 6 — Sowing Intelligence
    # =========================================================================
    try:
        logger.debug("STEP 6: Analyzing sowing conditions...")
        step6_start = time.time()
        sowing_result = analyze_sowing_intelligence(
            crop=final_crop,
            season=season,
            rainfall=rainfall,
            temperature=temperature,
            humidity=humidity,
            weather_result=weather_result,
            district=district,
            soil_type=soil_type,
            lang=lang,
        )
        logger.info(f"STEP 6 completed in {time.time() - step6_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 6 failed: {e}", exc_info=True)
        sowing_result = {
            "error": str(e),
            "sowing_status": "Unknown",
            "establishment_score": 50,
        }

    # =========================================================================
    # STEP 7 — Irrigation Intelligence
    # =========================================================================
    try:
        logger.debug("STEP 7: Analyzing irrigation requirements...")
        step7_start = time.time()
        irrigation_result = analyze_irrigation_intelligence(
            rainfall=rainfall,
            temperature=temperature,
            humidity=humidity,
            soil_type=soil_type,
            crop=final_crop,
            season=season,
            weather_result=weather_result,
            lang=lang,
        )
        logger.info(f"STEP 7 completed in {time.time() - step7_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 7 failed: {e}", exc_info=True)
        irrigation_result = {
            "error": str(e),
            "irrigation_need": "Medium",
            "water_efficiency_score": 50,
        }

    # =========================================================================
    # STEP 8 — Disease Intelligence
    # =========================================================================
    try:
        logger.debug("STEP 8: Analyzing disease risks...")
        step8_start = time.time()
        disease_result = analyze_disease_intelligence(
            temperature=temperature,
            humidity=humidity,
            rainfall=rainfall,
            crop=final_crop,
            season=season,
            weather_result=weather_result,
            irrigation_result=irrigation_result,
            lang=lang,
        )
        logger.info(f"STEP 8 completed in {time.time() - step8_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 8 failed: {e}", exc_info=True)
        disease_result = {
            "error": str(e),
            "disease_risk": "Low",
            "fungal_risk": "Low",
        }

    # =========================================================================
    # STEP 9 — Fertilizer Optimization
    # =========================================================================
    try:
        logger.debug("STEP 9: Optimizing fertilizer plan...")
        step9_start = time.time()
        fertilizer_result = fertilizer_optimizer(
            crop=final_crop,
            soil_n=soil_n,
            soil_p=soil_p,
            soil_k=soil_k,
            soil_ph=soil_ph,
            target_yield=target_yield,
            rainfall=rainfall,
            temperature=temperature,
            soil_zn=soil_zn,
            soil_fe=soil_fe,
            soil_mn=soil_mn,
            soil_s=soil_s,
            soil_b=soil_b,
            lang=lang,
            zone=resolved_zone if 'resolved_zone' in locals() and resolved_zone else 3,
            season=season,
            water_regime="irrigated" if irrigation_available else "rainfed",
            area_hectares=area_hectares,
        )
        logger.info(f"STEP 9 completed in {time.time() - step9_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 9 failed: {e}", exc_info=True)
        fertilizer_result = {
            "error": str(e),
            "npk_recommendation": {"n": 0, "p": 0, "k": 0},
            "fertilizer_schedule": [],
        }

    # =========================================================================
    # STEP 10 — Yield Prediction
    # =========================================================================
    try:
        logger.debug("STEP 10: Predicting yield...")
        step10_start = time.time()
        yield_result = predict_yield(
            crop=final_crop,
            soil_result=soil_result,
            weather_result=weather_result,
            sowing_result=sowing_result,
            irrigation_result=irrigation_result,
            disease_result=disease_result,
            fertilizer_result=fertilizer_result,
            area_hectares=area_hectares,
            lang=lang,
        )
        logger.info(f"STEP 10 completed in {time.time() - step10_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 10 failed: {e}", exc_info=True)
        yield_result = {
            "error": str(e),
            "predicted_yield": 0.0,
            "yield_score": 50,
        }

    # =========================================================================
    # STEP 11 — Harvest Prediction
    # =========================================================================
    try:
        logger.debug("STEP 11: Predicting harvest...")
        step11_start = time.time()
        harvest_result = predict_harvest(
            crop=final_crop,
            season=season,
            sowing_result=sowing_result,
            weather_result=weather_result,
            yield_result=yield_result,
            lang=lang,
        )
        logger.info(f"STEP 11 completed in {time.time() - step11_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 11 failed: {e}", exc_info=True)
        harvest_result = {
            "error": str(e),
            "expected_harvest_days": 120,
            "harvest_risk": "Low",
        }

    # =========================================================================
    # STEP 12 — Profit & Economic Engine  (two-pass for market accuracy)
    # =========================================================================
    try:
        logger.debug("STEP 12: Calculating profit...")
        step12_start = time.time()
        climate_compat    = crop_rec_result.get("climate_compatibility", "Good")
        drought_risk_lbl  = weather_result.get("drought_risk", "Low")

        # Pass 1 — baseline (market not yet available for this run)
        profit_result = estimate_profit(
            crop=final_crop,
            fertilizer_plan=fertilizer_result,
            yield_result=yield_result,
            harvest_result=harvest_result,
            disease_result=disease_result,
            irrigation_result=irrigation_result,
            area_hectares=area_hectares,
            lang=lang,
            district=district,
            climate_compatibility=climate_compat,
            drought_risk=drought_risk_lbl,
            irrigation_available=irrigation_available,
            irrigation_type=irrigation_type,
            irrigation_need=irrigation_result.get("irrigation_need"),
            disease_risk=disease_result.get("disease_risk"),
            sowing_result=sowing_result,
        )

        # Final market pass — use real profit/cost outputs from Pass 1
        market_result = analyze_market_intelligence(
            crop=final_crop,
            district=district,
            market_price=profit_result.get("market_price", 3000),
            expected_profit=profit_result.get("revenue", {}).get("net_profit", 0),
            production_cost=profit_result.get("costs", {}).get("total_cost", 20000),
            risk_level=crop_rec_result.get("risk_level", "Moderate"),
            season=season,
            lang=lang,
        )

        # Pass 2 — market-aware final profit
        profit_result = estimate_profit(
            crop=final_crop,
            fertilizer_plan=fertilizer_result,
            yield_result=yield_result,
            harvest_result=harvest_result,
            disease_result=disease_result,
            irrigation_result=irrigation_result,
            market_result=market_result,
            area_hectares=area_hectares,
            lang=lang,
            district=district,
            climate_compatibility=climate_compat,
            drought_risk=drought_risk_lbl,
            irrigation_available=irrigation_available,
            irrigation_type=irrigation_type,
            irrigation_need=irrigation_result.get("irrigation_need"),
            disease_risk=disease_result.get("disease_risk"),
            sowing_result=sowing_result,
        )
        logger.info(f"STEP 12 completed in {time.time() - step12_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 12 failed: {e}", exc_info=True)
        profit_result = {
            "error": str(e),
            "net_profit": 0,
            "roi": 0,
            "economic_risk": "Unknown",
        }
        market_result = {
            "error": str(e),
            "market_score": 50,
            "market_risk": "Moderate",
        }

    # =========================================================================
    # STEP 13 — Unified Smart Advisory AI  (The Brain)
    # =========================================================================
    try:
        logger.debug("STEP 13: Generating AI advisory...")
        step13_start = time.time()
        ai_advisory = generate_smart_advisory_ai(
            soil_result=soil_result,
            weather_result=weather_result,
            crop_result=crop_rec_result,
            market_result=market_result,
            irrigation_result=irrigation_result,
            disease_result=disease_result,
            fertilizer_result=fertilizer_result,
            yield_result=yield_result,
            harvest_result=harvest_result,
            economic_result=profit_result,
            sowing_result=sowing_result,
            lang=lang,
        )
        logger.info(f"STEP 13 completed in {time.time() - step13_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 13 failed: {e}", exc_info=True)
        ai_advisory = {
            "error": str(e),
            "farm_intelligence_score": 50,
            "overall_farm_status": "Unknown",
        }

    # =========================================================================
    # STEP 14 — Advisory Merger  (tiered deduplication across all modules)
    # =========================================================================
    try:
        logger.debug("STEP 14: Merging advisories...")
        step14_start = time.time()
        smart_advisory = _merge_advisories(
            soil_result=soil_result,
            weather_result=weather_result,
            crop_result=crop_rec_result,
            fertilizer_result=fertilizer_result,
            profit_result=profit_result,
            irrigation_result=irrigation_result,
            disease_result=disease_result,
            sowing_result=sowing_result,
            market_result=market_result,
            lang=lang,
            yield_result=yield_result,
            harvest_result=harvest_result,
        )
        logger.info(f"STEP 14 completed in {time.time() - step14_start:.2f}s")
    except Exception as e:
        logger.error(f"STEP 14 failed: {e}", exc_info=True)
        smart_advisory = {
            "error": str(e),
            "critical_alerts": [],
            "warnings": [],
            "info_advisories": [],
            "overall_alert_level": "Unknown",
        }

    # =========================================================================
    # Pipeline Meta — dashboard KPI summary card
    # =========================================================================
    try:
        logger.debug("Building pipeline metadata...")
        pipeline_meta = _build_pipeline_meta(
            soil_result=soil_result,
            weather_result=weather_result,
            crop_result=crop_rec_result,
            fertilizer_result=fertilizer_result,
            profit_result=profit_result,
            irrigation_result=irrigation_result,
            disease_result=disease_result,
            sowing_result=sowing_result,
            market_result=market_result,
            yield_result=yield_result,
            harvest_result=harvest_result,
            ai_advisory=ai_advisory,
            selected_crop=final_crop,
            lang=lang,
        )
    except Exception as e:
        logger.error(f"Pipeline metadata building failed: {e}", exc_info=True)
        pipeline_meta = {
            "error": str(e),
            "selected_crop": final_crop,
            "overall_risk": "Unknown",
        }

    # =========================================================================
    # FINAL UNIFIED RESPONSE
    # =========================================================================
    pipeline_end = time.time()
    logger.info(f"Pipeline completed in {pipeline_end - pipeline_start:.2f}s")

    return {
        # ── Diagnostic stages ────────────────────────────────────────────────
        "soil_analysis":       soil_result,       # STEP  1
        "weather_analysis":    weather_result,    # STEP  2
        "crop_recommendation": crop_rec_result,   # STEP  3
        "crop_selection":      crop_sel_result,   # STEP  5
        "market_analysis":     market_result,     # STEP  4 (final pass)
        "sowing_analysis":     sowing_result,     # STEP  6
        "irrigation_analysis": irrigation_result, # STEP  7
        "disease_analysis":    disease_result,    # STEP  8
        "fertilizer_plan":     fertilizer_result, # STEP  9

        # ── Predictive stages ────────────────────────────────────────────────
        "yield_analysis":      yield_result,      # STEP 10
        "harvest_analysis":    harvest_result,    # STEP 11
        "profit_analysis":     profit_result,     # STEP 12

        # ── Intelligence synthesis ───────────────────────────────────────────
        "ai_advisory":         ai_advisory,       # STEP 13  ← AI Brain
        "smart_advisory":      smart_advisory,    # STEP 14  ← Tiered merge

        # ── Dashboard meta ───────────────────────────────────────────────────
        "pipeline_meta":       pipeline_meta,
    }
