"""
Input validation utilities
"""

from backend.utils.helpers import get_translated


def validate_soil_inputs(soil_n, soil_p, soil_k, soil_ph, lang='en'):
    """
    Validate soil input values
    
    Args:
        soil_n: Nitrogen level
        soil_p: Phosphorus level
        soil_k: Potassium level
        soil_ph: Soil pH
        lang: Language code
        
    Returns:
        dict: {'valid': True} or {'error': 'Error message'}
    """
    if any(val < 0 for val in [soil_n, soil_p, soil_k, soil_ph]):
        return {"error": "Error: Soil values cannot be negative."}
    
    if not (0 <= soil_ph <= 14):
        return {"error": "Error: pH must be between 0 and 14."}
    
    return {"valid": True}


def validate_crop(crop, supported_crops=None):
    """
    Validate if crop is supported
    
    Args:
        crop: Crop name
        supported_crops: List of supported crops
        
    Returns:
        bool: True if valid, False otherwise
    """
    if supported_crops is None:
        from backend.config.settings import CROP_REQUIREMENTS
        supported_crops = list(CROP_REQUIREMENTS.keys())
    
    return crop.lower() in supported_crops


def validate_season(season):
    """Validate season input"""
    valid_seasons = ['kharif', 'rabi', 'annual']
    return season.lower() in valid_seasons


def validate_soil_type(soil_type):
    """Validate soil type input"""
    valid_types = ['black', 'loamy', 'red', 'sandy', 'clayey']
    return soil_type.lower() in valid_types
