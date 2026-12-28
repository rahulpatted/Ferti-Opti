"""
⛅ Weather Result Schema Definitions
backend/schemas/weather.py
"""

from typing import TypedDict, List


class WeatherResult(TypedDict):
    """
    Standardized Agro-Climate Intelligence Result Schema
    """
    weather_score: int
    weather_condition: str  # e.g., "Favorable", "Moderate Stress", "High Risk"
    climate_risk: str       # e.g., "Low", "Moderate", "High"
    drought_risk: str       # e.g., "Low", "Moderate", "High"
    flood_risk: str         # e.g., "Low", "Moderate", "High"
    heat_stress: str        # e.g., "Low", "Moderate", "High"
    cold_stress: str        # e.g., "Low", "Moderate", "High"
    fungal_risk: str        # e.g., "Low", "Moderate", "High"
    pest_probability: str   # e.g., "Low", "Moderate", "High"
    crop_climate_match: str # e.g., "Highly Suitable", "Moderately Suitable", "Unsuitable", "Unknown"
    weather_advisory: List[str]
    priority_alerts: List[str]
    recommended_actions: List[str]
