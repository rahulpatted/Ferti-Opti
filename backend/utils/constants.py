"""
Constants and configuration values
"""

# Nutrient efficiency rates (as percentage of applied nutrient that plants absorb)
NUTRIENT_EFFICIENCY = {
    'N': 0.50,   # Nitrogen 50% efficiency
    'P': 0.30,   # Phosphorus 30% efficiency
    'K': 0.60    # Potassium 60% efficiency
}

# Fertilizer nutrient content
FERTILIZER_COMPOSITION = {
    'Urea': {
        'N': 0.46,
        'P': 0,
        'K': 0
    },
    'DAP': {  # Diammonium Phosphate
        'N': 0.18,
        'P': 0.46,
        'K': 0
    },
    'MOP': {  # Muriate of Potash
        'N': 0,
        'P': 0,
        'K': 0.60
    }
}

# Suitability thresholds
SUITABILITY_THRESHOLDS = {
    'highly_suitable': 85,
    'moderately_suitable': 70,
    'marginally_suitable': 0
}

# Risk level thresholds
RISK_THRESHOLDS = {
    'low_risk': 5,           # pH penalty < 5
    'medium_risk': 15,       # pH penalty < 15
    'high_risk': 15          # pH penalty >= 15
}

# Deficit thresholds for risk
DEFICIT_RISK_THRESHOLDS = {
    'low_risk': 50,
    'medium_risk': 100
}

# ROI classification thresholds
ROI_THRESHOLDS = {
    'highly_profitable': 200,
    'profitable': 100,
    'moderate': 50,
    'low_profit_risky': 0
}

# Fertilizer application safety limits
FERTILIZER_LIMITS = {
    'Urea_max': 100,      # kg/ha
    'DAP_max': 150,       # kg/ha
    'MOP_max': 50         # kg/ha
}

# Conversion factors
ACRES_TO_HECTARES = 2.47105
HECTARES_TO_ACRES = 1 / ACRES_TO_HECTARES

# pH ranges
PH_RANGES = {
    'highly_acidic': 5.5,
    'acidic': 6.0,
    'neutral': 7.0,
    'alkaline': 8.0
}
