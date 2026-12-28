"""
Pipeline I/O Schemas & TypedDict Contracts
backend/schemas/pipeline_io.py

Defines type contracts for all 15 stages of the FertiOpt AI Farm Lifecycle pipeline.
These schemas enable strict typing, documentation, validation, and a standardized
interface for plugging in ML models per stage.
"""

from typing import TypedDict, List, Dict, Any, Optional


# ==============================================================================
# STAGE 1: Soil Analysis
# ==============================================================================
class SoilAnalysisOutput(TypedDict, total=False):
    soil_health_score: int
    fertility_class: str
    ph_status: str
    organic_carbon_status: str
    micronutrient_score: int
    micronutrient_risk: List[str]
    soil_productivity_index: float
    soil_improvement_advisory: List[str]
    corrective_measures: List[str]
    npk_status: Dict[str, str]


# ==============================================================================
# STAGE 2: Weather Analysis / Prediction
# ==============================================================================
class WeatherAnalysisOutput(TypedDict, total=False):
    weather_score: int
    weather_condition: str
    climate_risk: str
    drought_risk: str
    flood_risk: str
    heat_stress: str
    cold_stress: str
    fungal_risk: str
    pest_probability: str
    crop_climate_match: str
    weather_advisory: List[str]
    priority_alerts: List[str]
    recommended_actions: List[str]


# ==============================================================================
# STAGE 3: Crop Suitability
# ==============================================================================
class CropCandidate(TypedDict, total=False):
    crop: str
    confidence: float
    suitability_score: float
    suitability_tag: str
    risk_level: str
    soil_match: float
    climate_match: float


class CropSuitabilityOutput(TypedDict, total=False):
    recommended_crop: str
    confidence: float
    suitability_score: float
    risk_level: str
    top_3_crops: List[Dict[str, Any]]
    suitability_summary: str
    candidate_crops: List[Dict[str, Any]]


# ==============================================================================
# STAGE 4: Market Analysis (Pre-Crop Mode)
# ==============================================================================
class MarketCandidateScore(TypedDict, total=False):
    crop: str
    market_price: float
    market_score: int
    market_risk: str
    market_trend: str
    price_category: str
    msp_support: bool


class MarketAnalysisOutput(TypedDict, total=False):
    mode: str
    crop_market_scores: Dict[str, Dict[str, Any]]
    primary_crop_market: Dict[str, Any]
    market_stability_index: int
    summary: str


# ==============================================================================
# STAGE 5: Crop Selection
# ==============================================================================
class CropSelectionOutput(TypedDict, total=False):
    selected_crop: str
    final_score: float
    decision_confidence: float
    crop_water_req: str
    decision_reasoning: str
    alternative_crops: List[Dict[str, Any]]
    decision_matrix: Dict[str, Any]


# ==============================================================================
# STAGE 6: Sowing Recommendation
# ==============================================================================
class SowingRecommendationOutput(TypedDict, total=False):
    crop: str
    season: str
    sowing_window: str
    establishment_score: int
    climate_suitability: str
    monsoon_status: str
    early_sowing_risk: str
    delayed_sowing_risk: str
    spacing_cm: str
    seed_rate_kg_ha: str
    sowing_depth_cm: str
    sowing_advisory: List[str]
    market_outlook_note: Optional[str]


# ==============================================================================
# STAGE 7: Fertilizer Optimization
# ==============================================================================
class FertilizerOptimizationOutput(TypedDict, total=False):
    crop: str
    target_yield: float
    Severity_Level: str
    Urea: float
    DAP: float
    MOP: float
    SSP: float
    total_cost: float
    micronutrient_plan: Dict[str, Any]
    Timing_Advice: str
    Reason: str
    split_schedule: Dict[str, Any]


# ==============================================================================
# STAGE 8: Irrigation Planning
# ==============================================================================
class IrrigationPlanningOutput(TypedDict, total=False):
    irrigation_need: str
    water_stress: str
    estimated_water_requirement: str
    irrigation_frequency: str
    water_efficiency_score: int
    irrigation_method: str
    daily_water_liters_ha: float
    irrigation_advisory: List[str]


# ==============================================================================
# STAGE 9: Disease & Pest Management
# ==============================================================================
class DiseaseManagementOutput(TypedDict, total=False):
    crop: str
    disease_risk: str
    fungal_risk: str
    pest_risk: str
    bacterial_risk: str
    crop_vulnerability: str
    risk_score: int
    disease_alerts: List[str]
    prevention_advisory: List[str]
    recommended_spray: str


# ==============================================================================
# STAGE 10: Weather Risk & Alerts (NEW)
# ==============================================================================
class WeatherRiskAlertsOutput(TypedDict, total=False):
    crop: str
    growth_stage: str
    alert_level: str  # "Low", "Moderate", "High", "Critical"
    risk_score: int   # 0 - 100
    risk_factors: List[str]
    mitigation_actions: List[str]
    compound_risk_index: float
    forecast_risk_note: str
    weather_risk_advisory: List[str]


# ==============================================================================
# STAGE 11: Yield Prediction
# ==============================================================================
class YieldPredictionOutput(TypedDict, total=False):
    crop: str
    predicted_yield: float
    yield_unit: str
    total_farm_yield: float
    yield_score: int
    yield_confidence: float
    yield_potential: str
    limiting_factors: List[str]
    yield_advisory: List[str]


# ==============================================================================
# STAGE 12: Harvest Prediction
# ==============================================================================
class HarvestPredictionOutput(TypedDict, total=False):
    crop: str
    expected_harvest_days: int
    harvest_readiness: str
    harvest_risk: str
    harvest_window: str
    yield_maturity_score: int
    harvest_confidence: float
    storage_readiness: str
    quality_risk: str
    harvest_advisory: List[str]


# ==============================================================================
# STAGE 13: Market & Selling Intelligence (NEW / Harvest Mode)
# ==============================================================================
class MarketSellingIntelligenceOutput(TypedDict, total=False):
    crop: str
    district: str
    price_category: str
    market_trend: str
    market_score: int
    market_risk: str
    profitability_status: str
    msp_support: bool
    msp_price: float
    market_price: float
    profit_margin: float
    storage_advice: str
    apmc_guidance: str
    contract_farming_note: str
    price_floor: float
    market_advisory: List[str]
    recommended_selling_window: str


# ==============================================================================
# STAGE 14: Profit Estimation
# ==============================================================================
class ProfitCostBreakdown(TypedDict, total=False):
    base_cost: float
    urea_cost: float
    dap_cost: float
    mop_cost: float
    ssp_cost: float
    total_fert_cost: float
    irrigation_cost: float
    labor_cost: float
    seed_cost: float
    plant_protection_cost: float
    total_cost: float


class ProfitRevenueMetrics(TypedDict, total=False):
    yield_val: float
    total_revenue: float
    net_profit: float
    profit_per_acre: float
    profit_per_hectare: float
    roi: float
    roi_tag: str
    break_even_price: float
    break_even_yield: float


class ProfitEstimationOutput(TypedDict, total=False):
    crop: str
    area: float
    area_unit: str
    costs: ProfitCostBreakdown
    revenue: ProfitRevenueMetrics
    market_price: float
    economic_score: int
    economic_advisory: List[str]


# ==============================================================================
# STAGE 15: Smart Advisory
# ==============================================================================
class SmartAdvisoryOutput(TypedDict, total=False):
    farm_intelligence_score: int
    overall_farm_status: str
    critical_alerts: List[str]
    warnings: List[str]
    info_points: List[str]
    priority_actions: List[str]
    soil_advisory: List[str]
    weather_advisory: List[str]
    market_advisory: List[str]
    irrigation_advisory: List[str]
    disease_advisory: List[str]
    action_checklist: List[Dict[str, Any]]
    ai_narrative: str


# ==============================================================================
# COMPLETE 15-STAGE PIPELINE RESULT
# ==============================================================================
class Pipeline15Meta(TypedDict, total=False):
    version: str
    stages_count: int
    selected_crop: str
    district: str
    season: str
    area_hectares: float
    farm_score: int
    elapsed_seconds: float


class FarmPipeline15Result(TypedDict, total=False):
    soil_analysis: SoilAnalysisOutput
    weather_analysis: WeatherAnalysisOutput
    crop_suitability: CropSuitabilityOutput
    market_analysis: MarketAnalysisOutput
    crop_selection: CropSelectionOutput
    sowing_recommendation: SowingRecommendationOutput
    fertilizer_optimization: FertilizerOptimizationOutput
    irrigation_planning: IrrigationPlanningOutput
    disease_management: DiseaseManagementOutput
    weather_risk_alerts: WeatherRiskAlertsOutput
    yield_prediction: YieldPredictionOutput
    harvest_prediction: HarvestPredictionOutput
    market_selling_intel: MarketSellingIntelligenceOutput
    profit_estimation: ProfitEstimationOutput
    smart_advisory: SmartAdvisoryOutput
    pipeline_meta: Pipeline15Meta
