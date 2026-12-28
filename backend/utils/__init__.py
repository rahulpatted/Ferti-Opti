"""
Backend Utilities Package
Contains helper functions, validators, and calculations
"""

from .helpers import get_translated, get_localized_crop
from .validators import (
    validate_soil_inputs,
    validate_crop,
    validate_season,
    validate_soil_type
)
from .calculations import (
    calculate_nutrient_deficit,
    calculate_normalized_deficit,
    calculate_ph_penalty,
    calculate_fertilizer_need,
    calculate_total_cost,
    calculate_revenue,
    calculate_roi,
    convert_acres_to_hectares,
    convert_hectares_to_acres
)

__all__ = [
    'get_translated',
    'get_localized_crop',
    'validate_soil_inputs',
    'validate_crop',
    'validate_season',
    'validate_soil_type',
    'calculate_nutrient_deficit',
    'calculate_normalized_deficit',
    'calculate_ph_penalty',
    'calculate_fertilizer_need',
    'calculate_total_cost',
    'calculate_revenue',
    'calculate_roi',
    'convert_acres_to_hectares',
    'convert_hectares_to_acres'
]
