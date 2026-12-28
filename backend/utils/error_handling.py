"""
Backend error handling and messaging utilities
Provides better error messages with context and suggestions
"""

import logging
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)


class SmartFarmingError(Exception):
    """Base exception for smart farming system"""
    
    def __init__(self, message: str, context: Optional[Dict[str, Any]] = None, suggestion: Optional[str] = None):
        self.message = message
        self.context = context or {}
        self.suggestion = suggestion
        super().__init__(self.format_message())
    
    def format_message(self) -> str:
        """Format error message with context and suggestion"""
        formatted = f"{self.message}"
        
        if self.context:
            context_str = " | ".join(f"{k}={v}" for k, v in self.context.items())
            formatted += f"\nContext: {context_str}"
        
        if self.suggestion:
            formatted += f"\nSuggestion: {self.suggestion}"
        
        return formatted


class ValidationError(SmartFarmingError):
    """Validation error with field-level information"""
    
    def __init__(self, field: str, value: Any, constraint: str, suggestion: Optional[str] = None):
        message = f"Validation failed for field '{field}': value '{value}' {constraint}"
        context = {"field": field, "value": value}
        super().__init__(message, context, suggestion)


class ModuleError(SmartFarmingError):
    """Module execution error"""
    
    def __init__(self, module_name: str, error_detail: str, step: Optional[str] = None, suggestion: Optional[str] = None):
        message = f"Module '{module_name}' failed: {error_detail}"
        context = {"module": module_name}
        if step:
            context["step"] = step
        super().__init__(message, context, suggestion)


class PipelineError(SmartFarmingError):
    """Pipeline orchestration error"""
    
    def __init__(self, step: str, error_detail: str, completed_steps: Optional[list] = None, suggestion: Optional[str] = None):
        message = f"Pipeline failed at step '{step}': {error_detail}"
        context = {"step": step}
        if completed_steps:
            context["completed_steps"] = len(completed_steps)
        super().__init__(message, context, suggestion)


def create_error_response(
    error: Exception,
    module: Optional[str] = None,
    step: Optional[str] = None,
    additional_context: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Create a structured error response
    
    Args:
        error: The exception
        module: Name of the module where error occurred
        step: Step name where error occurred
        additional_context: Additional context information
        
    Returns:
        Dictionary with error details
    """
    error_response = {
        "error": True,
        "error_type": type(error).__name__,
        "message": str(error),
    }
    
    if module:
        error_response["module"] = module
    
    if step:
        error_response["step"] = step
    
    if additional_context:
        error_response["context"] = additional_context
    
    # Add suggestion if available
    if isinstance(error, SmartFarmingError) and error.suggestion:
        error_response["suggestion"] = error.suggestion
    
    # Log the error
    logger.error(
        f"Error in {module or 'system'} {f'at step {step}' if step else ''}: {error}",
        exc_info=True
    )
    
    return error_response


# Error suggestions by constraint type
ERROR_SUGGESTIONS = {
    "soil_n_too_high": "Reduce nitrogen fertilizer application or test soil again - high N can harm some crops",
    "soil_n_too_low": "Apply nitrogen fertilizer - aim for 100-150 kg/ha for most crops",
    "soil_p_too_high": "Reduce phosphorus application or use low-P crops",
    "soil_p_too_low": "Apply phosphorus fertilizer (DAP/SSP) - aim for 40-80 kg/ha",
    "soil_k_too_high": "Reduce potassium application",
    "soil_k_too_low": "Apply potassium fertilizer (MOP/SOP) - aim for 20-60 kg/ha",
    "soil_ph_too_low": "Add lime to raise pH to neutral (6.5-7.5)",
    "soil_ph_too_high": "Add sulfur to lower pH",
    "rainfall_too_low": "Ensure irrigation availability or choose drought-tolerant crops",
    "rainfall_too_high": "Ensure good drainage and choose flood-tolerant crops",
    "temperature_too_low": "Consider delayed sowing or cold-tolerant crops",
    "temperature_too_high": "Ensure irrigation, choose heat-tolerant crops, or adjust sowing date",
    "timeout": "Server is taking too long to process. Try again or check server logs",
    "no_suitable_crop": "Try adjusting input parameters or consult with agricultural extension officer",
}


def get_suggestion_for_constraint(constraint_key: str) -> str:
    """Get suggestion for a specific constraint violation"""
    return ERROR_SUGGESTIONS.get(constraint_key, "Verify inputs and try again")


def format_validation_errors(errors: list[Dict[str, str]]) -> str:
    """
    Format multiple validation errors for display
    
    Args:
        errors: List of error dictionaries with 'field' and 'message'
        
    Returns:
        Formatted error message
    """
    if not errors:
        return ""
    
    formatted = "Validation errors:\n"
    for error in errors:
        field = error.get("field", "Unknown field")
        message = error.get("message", "Unknown error")
        formatted += f"  • {field}: {message}\n"
    
    return formatted.strip()


# HTTP-style error codes for API responses
ERROR_CODES = {
    400: ("Bad Request", "Invalid input parameters"),
    422: ("Unprocessable Entity", "Input validation failed"),
    500: ("Internal Server Error", "Backend processing error"),
    503: ("Service Unavailable", "Processing timeout or resource limit"),
}


def get_http_error(code: int, message: str = "") -> Dict[str, Any]:
    """Get HTTP error response"""
    status, default_msg = ERROR_CODES.get(code, (str(code), "Unknown error"))
    return {
        "error": True,
        "status": code,
        "error_type": status,
        "message": message or default_msg,
    }
