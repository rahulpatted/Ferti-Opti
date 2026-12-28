"""
Calculation utilities for farming operations
"""

from backend.utils.constants import NUTRIENT_EFFICIENCY, FERTILIZER_COMPOSITION


def calculate_nutrient_deficit(required, available):
    """
    Calculate nutrient deficit (how much more is needed)
    
    Args:
        required: Required nutrient level
        available: Current available nutrient level
        
    Returns:
        float: Deficit amount (minimum 0)
    """
    return max(0, required - available)


def calculate_normalized_deficit(total_deficit, total_required):
    """
    Calculate normalized deficit ratio
    
    Args:
        total_deficit: Total nutrient deficit
        total_required: Total nutrient required
        
    Returns:
        float: Normalized deficit (0-1)
    """
    if total_required > 0:
        return total_deficit / total_required
    return 0


def calculate_ph_penalty(soil_ph, optimal_ph, scale_factor=15):
    """
    Calculate pH deviation penalty
    
    Args:
        soil_ph: Actual soil pH
        optimal_ph: Optimal pH for crop
        scale_factor: Penalty multiplier
        
    Returns:
        float: pH penalty score
    """
    return abs(soil_ph - optimal_ph) * scale_factor


def calculate_fertilizer_need(deficit, efficiency, nutrient_content):
    """
    Calculate amount of fertilizer needed based on deficit and efficiency
    
    Args:
        deficit: Nutrient deficit (kg/ha)
        efficiency: Nutrient uptake efficiency (0-1)
        nutrient_content: Nutrient content in fertilizer (0-1)
        
    Returns:
        float: Fertilizer needed (kg/ha)
    """
    if efficiency <= 0 or nutrient_content <= 0:
        return 0
    return deficit / (efficiency * nutrient_content)


def calculate_actual_nutrient_applied(fertilizer_amount, nutrient_content):
    """
    Calculate actual nutrient applied from fertilizer
    
    Args:
        fertilizer_amount: Amount of fertilizer applied (kg/ha)
        nutrient_content: Nutrient content in fertilizer (0-1)
        
    Returns:
        float: Actual nutrient applied
    """
    return fertilizer_amount * nutrient_content


def calculate_effective_nutrient_uptake(fertilizer_amount, nutrient_content, efficiency):
    """
    Calculate effective nutrient uptake considering efficiency
    
    Args:
        fertilizer_amount: Amount of fertilizer applied (kg/ha)
        nutrient_content: Nutrient content in fertilizer (0-1)
        efficiency: Nutrient uptake efficiency (0-1)
        
    Returns:
        float: Effective nutrient uptaken by plant
    """
    actual_applied = calculate_actual_nutrient_applied(fertilizer_amount, nutrient_content)
    return actual_applied * efficiency


def calculate_total_cost(base_cost, fertilizer_costs, area):
    """
    Calculate total cultivation cost
    
    Args:
        base_cost: Base cultivation cost per hectare
        fertilizer_costs: Dict of fertilizer costs
        area: Farm area in hectares
        
    Returns:
        float: Total cost
    """
    fert_total = sum(fertilizer_costs.values())
    return (base_cost + fert_total) * area


def calculate_revenue(yield_amount, price_per_unit):
    """
    Calculate total revenue
    
    Args:
        yield_amount: Total yield (quintals)
        price_per_unit: Price per unit (₹/quintal)
        
    Returns:
        float: Total revenue
    """
    return yield_amount * price_per_unit


def calculate_roi(net_profit, total_cost):
    """
    Calculate Return on Investment percentage
    
    Args:
        net_profit: Net profit amount
        total_cost: Total investment cost
        
    Returns:
        float: ROI percentage
    """
    if total_cost <= 0:
        return 0
    return (net_profit / total_cost) * 100


def convert_acres_to_hectares(acres):
    """Convert acres to hectares"""
    from backend.utils.constants import ACRES_TO_HECTARES
    return acres / ACRES_TO_HECTARES


def convert_hectares_to_acres(hectares):
    """Convert hectares to acres"""
    from backend.utils.constants import HECTARES_TO_ACRES
    return hectares * HECTARES_TO_ACRES
