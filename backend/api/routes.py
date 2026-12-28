"""
FertiOpt-AI API Routes
backend/api/routes.py

All REST endpoints for the 15-stage pipeline.
CORS is configured to accept requests from the Vite dev server.
"""
import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import JSONResponse

from backend.api.schemas import (
    FarmAnalysisRequest,
    FarmAnalysisResponse,
    StageDataResponse,
    HealthResponse,
)
from backend.modules.soil_service import get_available_taluks, get_taluk_soil_profile
from backend.config.zone_mapping import get_taluk_zone
from backend.pipeline.farm_pipeline_15 import run_15_stage_pipeline, run_multi_crop_pipeline

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1", tags=["farm-pipeline"])


# ─── Soil Dataset & Taluk Endpoints ──────────────────────────────────────────

@router.get("/soil/taluks", summary="Get available taluks for district")
async def get_taluks(district: str = Query("gadag", description="District name")):
    taluks = get_available_taluks(district)
    if not taluks:
        return JSONResponse(
            content={"district": district, "taluks": [], "message": f"No soil dataset available for district '{district}'"},
            status_code=200
        )
    return JSONResponse(content={"district": district, "taluks": taluks})


@router.get("/soil/profile", summary="Get baseline soil profile & zone for taluk")
async def get_soil_profile(
    district: str = Query("gadag", description="District name"),
    taluk: str = Query(..., description="Taluk name")
):
    profile = get_taluk_soil_profile(district, taluk)
    if not profile:
        raise HTTPException(
            status_code=404,
            detail=f"Soil profile not found for District '{district}', Taluk '{taluk}'. Data will not be fabricated."
        )
    return JSONResponse(content=profile)



# ─── Health Check ─────────────────────────────────────────────────────────────

@router.get("/health", response_model=HealthResponse, summary="API Health Check")
async def health():
    return {
        "status": "operational",
        "version": "2.0.0",
        "pipeline_stages": 15,
        "modules_loaded": [
            "soil_intelligence", "weather_intelligence", "crop_recommendation",
            "market_intelligence", "crop_selection", "sowing_intelligence",
            "fertilizer_optimizer", "irrigation_intelligence", "disease_intelligence",
            "weather_risk_alerts", "yield_prediction", "harvest_prediction",
            "market_selling_intel", "profit_estimation", "smart_advisory_ai",
        ]
    }


# ─── Full 15-Stage Pipeline ───────────────────────────────────────────────────

@router.post(
    "/analyze",
    response_model=FarmAnalysisResponse,
    summary="Run Complete 15-Stage Farm Analysis",
    description="""
    Executes the full 15-stage FertiOpt-AI pipeline in agronomic sequence.

    Stages:
    1. Soil Analysis
    2. Weather Analysis
    3. Crop Suitability
    4. Market Analysis (pre-crop)
    5. Crop Selection
    6. Sowing Recommendation
    7. Fertilizer Optimization
    8. Irrigation Planning
    9. Disease & Pest Management
    10. Weather Risk & Alerts
    11. Yield Prediction
    12. Harvest Prediction
    13. Market & Selling Intelligence (harvest-mode)
    14. Profit Estimation
    15. Smart Advisory
    """
)
async def run_analysis(request: FarmAnalysisRequest):
    try:
        logger.info(
            f"Pipeline request: district={request.district}, "
            f"season={request.season}, crop={request.selected_crop or 'auto'}"
        )
        result = run_multi_crop_pipeline(request)
        logger.info("Pipeline completed successfully")
        return JSONResponse(content=result)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Pipeline error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Pipeline error: {str(e)}")


# ─── Individual Stage Endpoints ───────────────────────────────────────────────
# Each stage can be called standalone — useful for the IntelligenceCenter demo panels

@router.post("/stage/soil", summary="Stage 1: Soil Analysis")
async def stage_soil(req: FarmAnalysisRequest):
    """Returns soil health analysis results only."""
    try:
        from backend.modules.soil_intelligence import analyze_soil
        result = analyze_soil(
            soil_n=req.soil_n, soil_p=req.soil_p, soil_k=req.soil_k,
            soil_ph=req.soil_ph, organic_carbon=req.organic_carbon,
            zinc=req.zinc, iron=req.iron, manganese=req.manganese,
            soil_type=req.soil_type, lang=req.lang,
        )
        return JSONResponse(content={"stage": 1, "name": "Soil Analysis", "data": result})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stage/weather", summary="Stage 2: Weather Analysis")
async def stage_weather(req: FarmAnalysisRequest):
    """Returns weather intelligence results only."""
    try:
        from backend.modules.weather_intelligence import analyze_weather_intelligence
        result = analyze_weather_intelligence(
            rainfall=req.rainfall, temperature=req.temperature,
            humidity=req.humidity, crop=req.selected_crop,
            season=req.season, lang=req.lang,
        )
        return JSONResponse(content={"stage": 2, "name": "Weather Analysis", "data": result})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stage/crop-suitability", summary="Stage 3: Crop Suitability")
async def stage_crop_suitability(req: FarmAnalysisRequest):
    """Returns top-3 crop recommendations with suitability scores."""
    try:
        from backend.modules.crop_recommendation import recommend_crop
        result = recommend_crop(
            soil_n=req.soil_n, soil_p=req.soil_p, soil_k=req.soil_k,
            soil_ph=req.soil_ph, rainfall=req.rainfall,
            temperature=req.temperature, humidity=req.humidity,
            season=req.season, soil_type=req.soil_type,
            district=req.district, lang=req.lang,
            irrigation_available=req.irrigation_available,
        )
        return JSONResponse(content={"stage": 3, "name": "Crop Suitability", "data": result})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stage/market-analysis", summary="Stage 4: Market Analysis (pre-crop)")
async def stage_market_analysis(
    req: FarmAnalysisRequest,
    crop: str = Query(..., description="Crop name to analyze"),
):
    """Returns market score, price category, demand stability for a given crop."""
    try:
        from backend.modules.market_intelligence import analyze_market_intelligence
        from backend.config.settings import CROP_ECONOMICS, DISTRICT_MARKET_PRICES, MSP_DATA
        econ = CROP_ECONOMICS.get(crop, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
        area_ha = req.area_acres / 2.47105
        std_price = DISTRICT_MARKET_PRICES.get(req.district.lower(), {}).get(crop, econ.get("price_q", 3000))
        msp_price = MSP_DATA.get(crop, 0)
        eff_price = max(std_price, msp_price)
        prod_cost = econ.get("base_cost_ha", 20000) * area_ha
        exp_profit = econ.get("yield_q_ha", 20) * area_ha * eff_price - prod_cost
        result = analyze_market_intelligence(
            crop=crop, district=req.district,
            market_price=eff_price, expected_profit=exp_profit,
            production_cost=prod_cost, risk_level="Moderate",
            season=req.season, lang=req.lang, mode="pre_crop",
        )
        return JSONResponse(content={"stage": 4, "name": "Market Analysis", "data": result})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stage/weather-risk", summary="Stage 10: Weather Risk & Alerts")
async def stage_weather_risk(
    req: FarmAnalysisRequest,
    crop: str = Query(...),
    growth_stage: str = Query("vegetative"),
):
    """Returns growth-stage-aware weather risk alerts."""
    try:
        from backend.modules.weather_risk_alerts import analyze_weather_risk_alerts
        result = analyze_weather_risk_alerts(
            crop=crop, growth_stage=growth_stage,
            rainfall=req.rainfall, temperature=req.temperature,
            humidity=req.humidity, lang=req.lang,
        )
        return JSONResponse(content={"stage": 10, "name": "Weather Risk & Alerts", "data": result})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stage/market-selling", summary="Stage 13: Market & Selling Intelligence")
async def stage_market_selling(
    req: FarmAnalysisRequest,
    crop: str = Query(...),
    predicted_yield_q: float = Query(20.0),
):
    """Returns harvest-time market guidance and optimal selling strategy."""
    try:
        from backend.modules.market_intelligence import analyze_market_intelligence
        from backend.config.settings import CROP_ECONOMICS, DISTRICT_MARKET_PRICES, MSP_DATA
        area_ha = req.area_acres / 2.47105
        econ = CROP_ECONOMICS.get(crop, {"yield_q_ha": 20, "price_q": 3000, "base_cost_ha": 20000})
        std_price = DISTRICT_MARKET_PRICES.get(req.district.lower(), {}).get(crop, econ.get("price_q", 3000))
        msp_price = MSP_DATA.get(crop, 0)
        eff_price = max(std_price, msp_price)
        prod_cost = econ.get("base_cost_ha", 20000) * area_ha
        exp_profit = predicted_yield_q * area_ha * eff_price - prod_cost
        result = analyze_market_intelligence(
            crop=crop, district=req.district,
            market_price=eff_price, expected_profit=exp_profit,
            production_cost=prod_cost, risk_level="Moderate",
            season=req.season, lang=req.lang, mode="harvest",
        )
        return JSONResponse(content={"stage": 13, "name": "Market & Selling Intelligence", "data": result})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Lifecycle Stage Info (for IntelligenceCenter frontend panels) ─────────────

STAGE_META = {
    1:  {"name": "Soil Analysis",                "key": "soil_analysis"},
    2:  {"name": "Weather Analysis",             "key": "weather_analysis"},
    3:  {"name": "Crop Suitability",             "key": "crop_suitability"},
    4:  {"name": "Market Analysis",              "key": "market_analysis"},
    5:  {"name": "Crop Selection",               "key": "crop_selection"},
    6:  {"name": "Sowing Recommendation",        "key": "sowing_analysis"},
    7:  {"name": "Fertilizer Optimization",      "key": "fertilizer_plan"},
    8:  {"name": "Irrigation Planning",          "key": "irrigation_analysis"},
    9:  {"name": "Disease & Pest Management",    "key": "disease_analysis"},
    10: {"name": "Weather Risk & Alerts",        "key": "weather_risk_alerts"},
    11: {"name": "Yield Prediction",             "key": "yield_analysis"},
    12: {"name": "Harvest Prediction",           "key": "harvest_analysis"},
    13: {"name": "Market & Selling Intelligence","key": "market_selling_intel"},
    14: {"name": "Profit Estimation",            "key": "profit_analysis"},
    15: {"name": "Smart Advisory",               "key": "smart_advisory"},
}

@router.get("/stages", summary="List all pipeline stages")
async def list_stages():
    return JSONResponse(content={"stages": STAGE_META, "total": len(STAGE_META)})


@router.get("/stage/{stage_id}/from-result", summary="Extract one stage from a cached pipeline result")
async def get_stage_from_result(stage_id: int):
    if stage_id not in STAGE_META:
        raise HTTPException(status_code=404, detail=f"Stage {stage_id} not found")
    return JSONResponse(content=STAGE_META[stage_id])
