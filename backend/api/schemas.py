"""
FertiOpt-AI API Request/Response Schemas
backend/api/schemas.py

Pydantic v2 models for the 15-stage pipeline.
ML-ready: plug in models later without changing the interface.
"""
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, field_validator


# ─── REQUEST MODELS ───────────────────────────────────────────────────────────

class FarmAnalysisRequest(BaseModel):
    """Complete farmer input — sent once to run the full 15-stage pipeline."""

    # Soil (from soil test report)
    soil_n: Optional[float] = Field(None, ge=0, le=500,  description="Nitrogen kg/ha")
    soil_p: Optional[float] = Field(None, ge=0, le=200,  description="Phosphorus kg/ha")
    soil_k: Optional[float] = Field(None, ge=0, le=500,  description="Potassium kg/ha")
    soil_ph: Optional[float] = Field(None, ge=3.0, le=9.5, description="Soil pH")
    organic_carbon: Optional[float] = Field(0.75, ge=0, le=5.0)
    zinc: Optional[float] = Field(0.8,  ge=0, le=10)
    iron: Optional[float] = Field(5.0,  ge=0, le=50)
    manganese: Optional[float] = Field(2.5, ge=0, le=20)
    soil_type: str = Field("loamy")

    # Micronutrient deficiency flags
    zn_deficient: bool = False
    fe_deficient: bool = False
    mn_deficient: bool = False
    s_deficient: bool = False
    b_deficient: bool = False

    # Weather
    rainfall: Optional[float] = Field(None, ge=0, le=5000)
    temperature: float = Field(28.0, ge=-10, le=60)
    humidity: float = Field(65.0, ge=0, le=100)

    # Farm context
    season: str = Field("kharif")
    district: str = Field("gadag")
    area_acres: float = Field(1.0, ge=0.1, le=2500)

    # Irrigation
    irrigation_available: bool = True
    irrigation_type: str = Field("electric_pump")

    # Taluk and Agro-Climatic Zone (auto-derived in backend)
    taluk: Optional[str] = None
    zone: Optional[int] = None
    ec: Optional[float] = Field(None, ge=0.0, le=20.0, description="Electrical Conductivity dS/m")
    oc: Optional[float] = Field(None, ge=0.0, le=10.0, description="Organic Carbon %")

    # Optional overrides
    selected_crop: Optional[str] = None
    target_yield_scale: float = Field(1.0, ge=0.5, le=3.0)

    # Language
    lang: str = Field("en")

    @field_validator("soil_type")
    @classmethod
    def _soil_type(cls, v):
        v = str(v).lower().strip()
        mapping = {
            "deep_black": "deep black",
            "medium_black": "black",
            "red_soil": "red soil",
            "red_loam": "red",
            "clay": "clayey",
        }
        v = mapping.get(v, v.replace("_", " "))
        allowed = {"deep black", "red soil", "black", "loamy", "red", "sandy", "clayey", "clay"}
        if v not in allowed:
            return "deep black"
        return v

    @field_validator("season")
    @classmethod
    def _season(cls, v):
        allowed = {"kharif", "rabi", "annual", "summer"}
        v = str(v).lower().strip()
        if v not in allowed:
            return "kharif"
        return v

    @field_validator("lang")
    @classmethod
    def _lang(cls, v):
        allowed = {"en", "hi", "kn"}
        v = str(v).lower().strip()
        if v not in allowed:
            return "en"
        return v

    @field_validator("irrigation_type")
    @classmethod
    def _irrigation_type(cls, v):
        v = str(v).lower().strip()
        mapping = {
            "borewell": "electric_pump",
            "drip": "drip_irrigation",
            "sprinkler": "electric_pump",
            "open_well": "electric_pump",
            "well": "electric_pump",
            "rain": "rainfed",
        }
        v = mapping.get(v, v.replace(" ", "_"))
        allowed = {"electric_pump", "diesel_pump", "drip_irrigation", "drip", "canal", "rainfed", "borewell", "sprinkler"}
        if v not in allowed:
            return "electric_pump"
        return v


class StageRunRequest(BaseModel):
    """Run a single stage interactively (for demo panels)."""
    stage: int = Field(..., ge=1, le=15)
    inputs: FarmAnalysisRequest


# ─── RESPONSE MODELS ──────────────────────────────────────────────────────────

class FarmAnalysisResponse(BaseModel):
    """15-stage pipeline response. Each key = one stage."""

    soil_analysis: Dict[str, Any]           # Stage 1
    weather_analysis: Dict[str, Any]        # Stage 2
    crop_suitability: Dict[str, Any]        # Stage 3
    market_analysis: Dict[str, Any]         # Stage 4
    crop_selection: Dict[str, Any]          # Stage 5
    sowing_analysis: Dict[str, Any]         # Stage 6
    fertilizer_plan: Dict[str, Any]         # Stage 7
    irrigation_analysis: Dict[str, Any]     # Stage 8
    disease_analysis: Dict[str, Any]        # Stage 9
    weather_risk_alerts: Dict[str, Any]     # Stage 10
    yield_analysis: Dict[str, Any]          # Stage 11
    harvest_analysis: Dict[str, Any]        # Stage 12
    market_selling_intel: Dict[str, Any]    # Stage 13
    profit_analysis: Dict[str, Any]         # Stage 14
    smart_advisory: Dict[str, Any]          # Stage 15

    pipeline_meta: Dict[str, Any]

    # Backward-compat aliases
    crop_recommendation: Optional[Dict[str, Any]] = None
    ai_advisory: Optional[Dict[str, Any]] = None

    model_config = {"extra": "allow"}


class StageDataResponse(BaseModel):
    stage_id: int
    stage_name: str
    data: Dict[str, Any]
    inputs_used: List[str]
    outputs_produced: List[str]


class HealthResponse(BaseModel):
    status: str
    version: str
    pipeline_stages: int
    modules_loaded: List[str]
