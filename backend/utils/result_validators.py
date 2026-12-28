"""
Backend module result validation
Ensures all module outputs contain required fields before downstream processing
"""

import logging

logger = logging.getLogger(__name__)


class ValidationError(Exception):
    """Custom exception for validation errors"""
    pass


def validate_required_fields(data: dict, required_fields: list[str], context: str = "") -> bool:
    """
    Validate that dictionary contains all required fields
    
    Args:
        data: Dictionary to validate
        required_fields: List of required field names
        context: Context for error logging
        
    Returns:
        True if all fields present and non-None
        
    Raises:
        ValidationError: If any required field is missing or None
    """
    if not isinstance(data, dict):
        raise ValidationError(f"{context}: Expected dict, got {type(data).__name__}")
    
    missing_fields = []
    for field in required_fields:
        if field not in data:
            missing_fields.append(field)
        elif data[field] is None:
            missing_fields.append(f"{field} (None)")
    
    if missing_fields:
        error_msg = f"{context}: Missing required fields: {', '.join(missing_fields)}"
        logger.error(error_msg)
        raise ValidationError(error_msg)
    
    return True


# Module-specific validators
class CropRecommendationValidator:
    """Validates crop recommendation module output"""
    
    REQUIRED_FIELDS = [
        'recommended_crop',
        'score',
        'top_3_crops',
        'climate_compatibility',
        'water_requirement',
        'risk_level',
        'npk_status',
        'ph_status',
        'rainfall_suitability',
    ]
    
    @staticmethod
    def validate(result: dict) -> bool:
        """
        Validate crop recommendation result
        
        Args:
            result: Module output dictionary
            
        Returns:
            True if valid
            
        Raises:
            ValidationError: If invalid
        """
        validate_required_fields(result, CropRecommendationValidator.REQUIRED_FIELDS, "CropRecommendation")
        
        # Validate top_3_crops structure
        if not isinstance(result.get('top_3_crops'), list):
            raise ValidationError("CropRecommendation: top_3_crops must be a list")
        
        if len(result['top_3_crops']) < 1:
            raise ValidationError("CropRecommendation: top_3_crops must contain at least 1 crop")
        
        # Validate score range
        score = result.get('score', 0)
        if not isinstance(score, (int, float)):
            raise ValidationError(f"CropRecommendation: score must be numeric, got {type(score).__name__}")
        
        if score < 0 or score > 100:
            logger.warning(f"CropRecommendation: score {score} outside expected 0-100 range")
        
        logger.debug(f"CropRecommendation validated: {result['recommended_crop']}")
        return True


class FertilizerOptimizerValidator:
    """Validates fertilizer optimizer module output"""
    
    REQUIRED_FIELDS = [
        'crop',
        'urea_kg_per_ha',
        'dap_kg_per_ha',
        'mop_kg_per_ha',
        'total_cost',
        'application_schedule',
        'deficiency_corrections',
        'profitability_score',
    ]
    
    @staticmethod
    def validate(result: dict) -> bool:
        """Validate fertilizer optimization result"""
        validate_required_fields(result, FertilizerOptimizerValidator.REQUIRED_FIELDS, "FertilizerOptimizer")
        
        # Validate numeric fields are positive
        numeric_fields = ['urea_kg_per_ha', 'dap_kg_per_ha', 'mop_kg_per_ha', 'total_cost', 'profitability_score']
        for field in numeric_fields:
            value = result.get(field)
            if not isinstance(value, (int, float)):
                raise ValidationError(f"FertilizerOptimizer: {field} must be numeric, got {type(value).__name__}")
            
            if value < 0 and field != 'profitability_score':
                raise ValidationError(f"FertilizerOptimizer: {field} cannot be negative ({value})")
        
        # Validate application schedule is dict
        if not isinstance(result.get('application_schedule'), dict):
            raise ValidationError("FertilizerOptimizer: application_schedule must be a dictionary")
        
        logger.debug(f"FertilizerOptimizer validated for {result.get('crop')}")
        return True


class ProfitEstimationValidator:
    """Validates profit estimation module output"""
    
    REQUIRED_FIELDS = [
        'crop',
        'revenue',
        'costs',
        'net_profit',
        'roi_percent',
        'break_even_yield',
        'market_price',
        'volatility_risk',
        'summary',
    ]
    
    @staticmethod
    def validate(result: dict) -> bool:
        """Validate profit estimation result"""
        validate_required_fields(result, ProfitEstimationValidator.REQUIRED_FIELDS, "ProfitEstimation")
        
        # Validate revenue is dict
        if not isinstance(result.get('revenue'), dict):
            raise ValidationError("ProfitEstimation: revenue must be a dictionary")
        
        # Validate costs is dict
        if not isinstance(result.get('costs'), dict):
            raise ValidationError("ProfitEstimation: costs must be a dictionary")
        
        # Validate numeric fields
        for field in ['net_profit', 'roi_percent', 'break_even_yield', 'market_price', 'volatility_risk']:
            value = result.get(field)
            if not isinstance(value, (int, float)):
                raise ValidationError(f"ProfitEstimation: {field} must be numeric")
        
        logger.debug(f"ProfitEstimation validated: ROI {result.get('roi_percent')}%")
        return True


class WeatherIntelligenceValidator:
    """Validates weather intelligence module output"""
    
    REQUIRED_FIELDS = [
        'rainfall',
        'temperature',
        'humidity',
        'climate_type',
        'risk_level',
        'weather_score',
        'recommendations',
    ]
    
    @staticmethod
    def validate(result: dict) -> bool:
        """Validate weather intelligence result"""
        validate_required_fields(result, WeatherIntelligenceValidator.REQUIRED_FIELDS, "WeatherIntelligence")
        
        # Validate risk_level is in allowed values
        valid_risk_levels = ['Very Low', 'Low', 'Moderate', 'High', 'Very High']
        risk = result.get('risk_level')
        if risk and risk not in valid_risk_levels:
            logger.warning(f"WeatherIntelligence: risk_level '{risk}' not in expected values")
        
        # Validate weather_score is 0-100
        score = result.get('weather_score', 0)
        if not isinstance(score, (int, float)) or score < 0 or score > 100:
            raise ValidationError(f"WeatherIntelligence: weather_score must be 0-100, got {score}")
        
        logger.debug(f"WeatherIntelligence validated: {result.get('climate_type')} risk={risk}")
        return True


class YieldPredictionValidator:
    """Validates yield prediction module output"""
    
    REQUIRED_FIELDS = [
        'crop',
        'predicted_yield_tons_per_ha',
        'confidence_level',
        'confidence_percent',
        'yield_factors',
        'limiting_factors',
        'improvement_suggestions',
    ]
    
    @staticmethod
    def validate(result: dict) -> bool:
        """Validate yield prediction result"""
        validate_required_fields(result, YieldPredictionValidator.REQUIRED_FIELDS, "YieldPrediction")
        
        # Validate predicted yield is positive
        yield_val = result.get('predicted_yield_tons_per_ha')
        if not isinstance(yield_val, (int, float)) or yield_val < 0:
            raise ValidationError(f"YieldPrediction: predicted_yield_tons_per_ha must be positive, got {yield_val}")
        
        # Validate confidence_percent is 0-100
        confidence = result.get('confidence_percent', 0)
        if not isinstance(confidence, (int, float)) or confidence < 0 or confidence > 100:
            raise ValidationError(f"YieldPrediction: confidence_percent must be 0-100, got {confidence}")
        
        logger.debug(f"YieldPrediction validated: {result.get('crop')} {yield_val}t/ha (confidence: {confidence}%)")
        return True


class DiseaseIntelligenceValidator:
    """Validates disease intelligence module output"""
    
    REQUIRED_FIELDS = [
        'crop',
        'risk_level',
        'identified_diseases',
        'risk_score',
        'preventive_measures',
        'monitoring_schedule',
        'fungicide_schedule',
    ]
    
    @staticmethod
    def validate(result: dict) -> bool:
        """Validate disease intelligence result"""
        validate_required_fields(result, DiseaseIntelligenceValidator.REQUIRED_FIELDS, "DiseaseIntelligence")
        
        # Validate identified_diseases is list
        if not isinstance(result.get('identified_diseases'), list):
            raise ValidationError("DiseaseIntelligence: identified_diseases must be a list")
        
        # Validate risk_score is 0-100
        risk_score = result.get('risk_score', 0)
        if not isinstance(risk_score, (int, float)) or risk_score < 0 or risk_score > 100:
            raise ValidationError(f"DiseaseIntelligence: risk_score must be 0-100, got {risk_score}")
        
        logger.debug(f"DiseaseIntelligence validated for {result.get('crop')}: risk={risk_score}")
        return True


# Main registry of validators
VALIDATORS = {
    'crop_recommendation': CropRecommendationValidator,
    'fertilizer_optimizer': FertilizerOptimizerValidator,
    'profit_estimation': ProfitEstimationValidator,
    'weather_intelligence': WeatherIntelligenceValidator,
    'yield_prediction': YieldPredictionValidator,
    'disease_intelligence': DiseaseIntelligenceValidator,
}


def validate_module_result(module_name: str, result: dict) -> bool:
    """
    Validate module result using appropriate validator
    
    Args:
        module_name: Name of the module
        result: Module output
        
    Returns:
        True if valid
        
    Raises:
        ValidationError: If invalid
    """
    validator_class = VALIDATORS.get(module_name)
    if not validator_class:
        logger.warning(f"No validator registered for module: {module_name}")
        return True  # Skip validation if no validator available
    
    return validator_class.validate(result)
