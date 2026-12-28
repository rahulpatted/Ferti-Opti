"""
Module 1 / Stage 3: Crop Recommendation Engine
backend/modules/crop_recommendation.py

Integrates the official UAS Dharwad Package of Practices (PoP) agrometeorological
crop suitability engine for Northern Karnataka Agro-Climatic Zones (Zone 3 & Zone 8).
"""

from typing import Optional, Dict, Any
from backend.config.zone_mapping import get_taluk_zone
from backend.modules.crop_suitability_engine import recommend_crops_uas
from backend.utils.validators import validate_soil_inputs


def recommend_crop(
    soil_n: float = 120.0,
    soil_p: float = 20.0,
    soil_k: float = 100.0,
    soil_ph: float = 7.4,
    rainfall: float = 650.0,
    temperature: float = 28.0,
    humidity: float = 60.0,
    season: str = 'kharif',
    soil_type: str = 'deep_black',
    district: str = 'gadag',
    lang: str = 'en',
    weather_data: Optional[Dict[str, Any]] = None,
    weather_result: Optional[Dict[str, Any]] = None,
    irrigation_available: bool = True,
    taluk: Optional[str] = None,
    zone: Optional[int] = None,
    soil_ec: float = 0.45,
    organic_carbon: float = 0.6,
    **kwargs
) -> Dict[str, Any]:
    """
    UAS Dharwad PoP Crop Recommendation Engine.
    """
    _weather = weather_result if weather_result is not None else weather_data

    # Backward compatibility remapping for legacy positional argument signatures
    if isinstance(temperature, str):
        actual_season = temperature
        actual_soil_type = humidity if isinstance(humidity, str) else 'deep_black'
        actual_lang = season if isinstance(season, str) and len(season) <= 5 else 'en'
        actual_temp = 28.0
        actual_humidity = 60.0
        actual_district = 'gadag'
    else:
        actual_temp = temperature
        actual_humidity = humidity
        actual_season = season
        actual_soil_type = soil_type
        actual_district = district
        actual_lang = lang

    if isinstance(actual_district, (int, float)) or actual_district in ['en', 'hi', 'kn']:
        actual_district = 'gadag'

    # Input validation
    val = validate_soil_inputs(soil_n, soil_p, soil_k, soil_ph, actual_lang)
    if "error" in val:
        return val

    # Auto-resolve zone
    resolved_zone = zone
    if resolved_zone is None:
        if taluk:
            resolved_zone = get_taluk_zone(str(actual_district), str(taluk))
        if resolved_zone is None:
            resolved_zone = 3  # Default to Zone 3 (Northern Dry Zone)

    water_regime = "irrigated" if irrigation_available else "rainfed"

    report = recommend_crops_uas(
        zone=resolved_zone,
        season=str(actual_season),
        water_regime=water_regime,
        soil_type=str(actual_soil_type),
        soil_ph=float(soil_ph),
        soil_ec=float(soil_ec),
        rainfall=float(rainfall),
        temperature=float(actual_temp),
        humidity=float(actual_humidity),
        lang=actual_lang,
        weather_data=_weather,
        top_k=3
    )

    report["weather_score"] = _weather.get("weather_score") if _weather else None
    report["climate_risk"] = _weather.get("climate_risk") if _weather else None
    if report.get("top_3_crops"):
        report["weather_score_bonus"] = report["top_3_crops"][0].get("weather_score_bonus", 0)
        report["climate_penalty"] = report["top_3_crops"][0].get("climate_penalty", 0)
    else:
        report["weather_score_bonus"] = 0
        report["climate_penalty"] = 0

    return report
