"""
FertiOpt-AI Schemas Package
"""

from .weather import WeatherResult
from .pipeline_io import (
    SoilAnalysisOutput,
    WeatherAnalysisOutput,
    CropSuitabilityOutput,
    MarketAnalysisOutput,
    CropSelectionOutput,
    SowingRecommendationOutput,
    FertilizerOptimizationOutput,
    IrrigationPlanningOutput,
    DiseaseManagementOutput,
    WeatherRiskAlertsOutput,
    YieldPredictionOutput,
    HarvestPredictionOutput,
    MarketSellingIntelligenceOutput,
    ProfitEstimationOutput,
    SmartAdvisoryOutput,
    Pipeline15Meta,
    FarmPipeline15Result,
)

__all__ = [
    "WeatherResult",
    "SoilAnalysisOutput",
    "WeatherAnalysisOutput",
    "CropSuitabilityOutput",
    "MarketAnalysisOutput",
    "CropSelectionOutput",
    "SowingRecommendationOutput",
    "FertilizerOptimizationOutput",
    "IrrigationPlanningOutput",
    "DiseaseManagementOutput",
    "WeatherRiskAlertsOutput",
    "YieldPredictionOutput",
    "HarvestPredictionOutput",
    "MarketSellingIntelligenceOutput",
    "ProfitEstimationOutput",
    "SmartAdvisoryOutput",
    "Pipeline15Meta",
    "FarmPipeline15Result",
]
