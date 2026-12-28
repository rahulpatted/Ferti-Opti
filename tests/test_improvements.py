"""
Test suite for all frontend and backend improvements
Validates new error handling, validation, and storage utilities
"""

import sys
from pathlib import Path

# Add parent to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

import logging
import pytest
from backend.utils.result_validators import (
    CropRecommendationValidator,
    FertilizerOptimizerValidator,
    ProfitEstimationValidator,
    ValidationError,
    validate_module_result,
)
from backend.utils.error_handling import (
    SmartFarmingError,
    ModuleError,
    create_error_response,
    get_suggestion_for_constraint,
    format_validation_errors,
)

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class TestResultValidators:
    """Test module result validators"""
    
    @staticmethod
    def test_crop_recommendation_valid():
        """Test valid crop recommendation"""
        valid_result = {
            'recommended_crop': 'jowar',
            'score': 45.5,
            'top_3_crops': [
                {'crop': 'jowar', 'deficit': 10},
                {'crop': 'maize', 'deficit': 20},
            ],
            'climate_compatibility': 'Good',
            'water_requirement': 'medium',
            'risk_level': 'Low',
            'npk_status': 'Adequate',
            'ph_status': 'Neutral',
            'rainfall_suitability': 'Good',
        }
        assert CropRecommendationValidator.validate(valid_result) is True
    
    @staticmethod
    def test_crop_recommendation_missing_field():
        """Test crop recommendation with missing field"""
        invalid_result = {
            'recommended_crop': 'jowar',
            'score': 45.5,
            'top_3_crops': [],
            # Missing 'climate_compatibility'
            'water_requirement': 'medium',
            'risk_level': 'Low',
            'npk_status': 'Adequate',
            'ph_status': 'Neutral',
            'rainfall_suitability': 'Good',
        }
        with pytest.raises(ValidationError) as exc_info:
            CropRecommendationValidator.validate(invalid_result)
        assert 'climate_compatibility' in str(exc_info.value)
    
    @staticmethod
    def test_crop_recommendation_invalid_score():
        """Test crop recommendation with invalid score"""
        invalid_result = {
            'recommended_crop': 'jowar',
            'score': 150,  # Invalid: > 100
            'top_3_crops': [{'crop': 'jowar'}],
            'climate_compatibility': 'Good',
            'water_requirement': 'medium',
            'risk_level': 'Low',
            'npk_status': 'Adequate',
            'ph_status': 'Neutral',
            'rainfall_suitability': 'Good',
        }
        # Note: validators issue warnings but don't fail for out-of-range scores
        assert CropRecommendationValidator.validate(invalid_result) is True
    
    @staticmethod
    def test_fertilizer_optimizer_valid():
        """Test valid fertilizer optimizer result"""
        valid_result = {
            'crop': 'jowar',
            'urea_kg_per_ha': 80,
            'dap_kg_per_ha': 80,
            'mop_kg_per_ha': 25,
            'total_cost': 5000,
            'application_schedule': {'stage_1': 'Basal', 'stage_2': 'Split'},
            'deficiency_corrections': {'zn': 1.0},
            'profitability_score': 75,
        }
        assert FertilizerOptimizerValidator.validate(valid_result) is True
    
    @staticmethod
    def test_fertilizer_optimizer_negative_cost():
        """Test fertilizer optimizer with negative cost"""
        invalid_result = {
            'crop': 'jowar',
            'urea_kg_per_ha': 80,
            'dap_kg_per_ha': 80,
            'mop_kg_per_ha': 25,
            'total_cost': -5000,  # Invalid: negative
            'application_schedule': {},
            'deficiency_corrections': {},
            'profitability_score': 75,
        }
        with pytest.raises(ValidationError) as exc_info:
            FertilizerOptimizerValidator.validate(invalid_result)
        assert 'total_cost' in str(exc_info.value)
    
    @staticmethod
    def test_profit_estimation_valid():
        """Test valid profit estimation"""
        valid_result = {
            'crop': 'jowar',
            'revenue': {'gross': 50000, 'net_profit': 20000},
            'costs': {'seeds': 2000, 'fertilizer': 5000, 'labor': 10000, 'total_cost': 17000},
            'net_profit': 20000,
            'roi_percent': 117.6,
            'break_even_yield': 10,
            'market_price': 2500,
            'volatility_risk': 30,
            'summary': 'Profitable',
        }
        assert ProfitEstimationValidator.validate(valid_result) is True


class TestErrorHandling:
    """Test error handling utilities"""
    
    @staticmethod
    def test_smart_farming_error():
        """Test SmartFarmingError with context and suggestion"""
        error = SmartFarmingError(
            "Failed to process",
            context={"step": "soil_analysis", "soil_n": 150},
            suggestion="Check nitrogen levels and retest"
        )
        message = str(error)
        assert "Failed to process" in message
        assert "Context:" in message
        assert "Suggestion:" in message
    
    @staticmethod
    def test_module_error():
        """Test ModuleError"""
        error = ModuleError(
            "crop_recommendation",
            "Soil N too high",
            step="validation",
            suggestion="Reduce N fertilizer application"
        )
        message = str(error)
        assert "crop_recommendation" in message
        assert "Soil N too high" in message
    
    @staticmethod
    def test_create_error_response():
        """Test error response creation"""
        error = ModuleError("soil_analysis", "Invalid pH value")
        response = create_error_response(error, module="soil_analysis", step="validation")
        assert response.get('error') is not None
        assert response.get('error_type') == 'ModuleError'
        assert response.get('module') == 'soil_analysis'
        assert response.get('step') == 'validation'
    
    @staticmethod
    def test_get_suggestion():
        """Test error suggestion retrieval"""
        suggestion = get_suggestion_for_constraint("soil_n_too_high")
        assert "nitrogen" in suggestion.lower()
    
    @staticmethod
    def test_format_validation_errors():
        """Test validation error formatting"""
        errors = [
            {"field": "soil_n", "message": "N must be 0-500"},
            {"field": "soil_ph", "message": "pH must be 3.0-9.5"},
        ]
        formatted = format_validation_errors(errors)
        assert "soil_n" in formatted
        assert "soil_ph" in formatted
        assert "•" in formatted


class TestValidatorRegistry:
    """Test the validator registry system"""
    
    @staticmethod
    def test_registry_lookup():
        """Test validator registry lookup"""
        result = {
            'crop': 'jowar',
            'urea_kg_per_ha': 80,
            'dap_kg_per_ha': 80,
            'mop_kg_per_ha': 25,
            'total_cost': 5000,
            'application_schedule': {},
            'deficiency_corrections': {},
            'profitability_score': 75,
        }
        assert validate_module_result('fertilizer_optimizer', result) is True
    
    @staticmethod
    def test_registry_unknown_module():
        """Test registry with unknown module"""
        result = validate_module_result('unknown_module', {})
        assert result is True


if __name__ == '__main__':
    pytest.main([__file__])
