"""
Backend Modules Package
Contains core algorithms for crop recommendation, fertilizer optimization, and profit estimation
"""

from .crop_recommendation import recommend_crop
from .fertilizer_optimizer import fertilizer_optimizer
from .profit_estimation import estimate_profit
from .crop_selection import select_crop
from .advisory_engine import (
    generate_soil_advisory,
    generate_crop_specific_advisory,
    generate_seasonal_advisory,
    generate_combined_advisory,
    generate_integrated_advisory
)
from .smart_advisory import generate_advisories
from .weather_intelligence import analyze_weather_intelligence
from .irrigation_intelligence import analyze_irrigation_intelligence
from .disease_intelligence import analyze_disease_intelligence
from .sowing_intelligence import analyze_sowing_intelligence
from .market_intelligence import analyze_market_intelligence
from .yield_prediction import predict_yield
from .harvest_prediction import predict_harvest
from .smart_advisory_ai import generate_smart_advisory_ai
from .weather_risk_alerts import analyze_weather_risk_alerts

__all__ = [
    'recommend_crop',
    'fertilizer_optimizer',
    'estimate_profit',
    'select_crop',
    'generate_soil_advisory',
    'generate_crop_specific_advisory',
    'generate_seasonal_advisory',
    'generate_combined_advisory',
    'generate_integrated_advisory',
    'generate_advisories',
    'analyze_weather_intelligence',
    'analyze_irrigation_intelligence',
    'analyze_disease_intelligence',
    'analyze_sowing_intelligence',
    'analyze_market_intelligence',
    'predict_yield',
    'predict_harvest',
    'generate_smart_advisory_ai',
    'analyze_weather_risk_alerts',
]





