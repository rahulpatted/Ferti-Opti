"""
Legacy Module: Crop Recommendation Engine (Backup)
Saved for backward compatibility and archival reference.
"""

from backend.config.settings import (
    CROP_REQUIREMENTS,
    DIVERSITY_BONUS,
    DISTRICT_CROP_PRIORITY,
    CROP_WATER_REQUIREMENTS,
    CROP_DISEASE_PROFILES
)
from backend.utils.helpers import get_translated, get_localized_crop
from backend.utils.validators import validate_soil_inputs
from backend.utils.calculations import calculate_normalized_deficit, calculate_ph_penalty


def recommend_crop_legacy(
    soil_n,
    soil_p,
    soil_k,
    soil_ph,
    rainfall,
    temperature=28.0,
    humidity=60.0,
    season='kharif',
    soil_type='black',
    district='gadag',
    lang='en',
    weather_data=None,
    weather_result=None,
    irrigation_available=True
):
    """
    Legacy Crop Recommendation Engine Backup
    """
    _weather = weather_result if weather_result is not None else weather_data

    if isinstance(temperature, str):
        actual_season = temperature
        actual_soil_type = humidity if isinstance(humidity, str) else 'black'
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

    temperature = actual_temp
    humidity = actual_humidity
    season = actual_season
    soil_type = actual_soil_type
    district = actual_district
    lang = actual_lang

    validation = validate_soil_inputs(soil_n, soil_p, soil_k, soil_ph, lang)
    if "error" in validation:
        return validation

    district_key = district.lower().strip()
    crop_scores = []

    for crop, req in CROP_REQUIREMENTS.items():
        def_n = max(0, req['N'] - soil_n)
        def_p = max(0, req['P'] - soil_p)
        def_k = max(0, req['K'] - soil_k)
        total_required = req['N'] + req['P'] + req['K']
        total_deficit = def_n + def_p + def_k
        normalized_deficit = calculate_normalized_deficit(total_deficit, total_required)

        ph_penalty = calculate_ph_penalty(soil_ph, req['pH_center'], scale_factor=15)

        rainfall_penalty = 0
        if rainfall < req['rainfall_min'] or rainfall > req['rainfall_max']:
            rainfall_penalty = 20

        season_penalty = 0
        if season.lower() not in req['season']:
            season_penalty = 30

        soil_penalty = 0
        if soil_type.lower() not in req['soil_type']:
            soil_penalty = 25

        temp_penalty = 0
        if temperature < req['temperature_min']:
            temp_penalty = 20
        elif temperature > req['temperature_max']:
            temp_penalty = 20

        humidity_penalty = 0
        if humidity < req['humidity_min']:
            humidity_penalty = 10
        elif humidity > req['humidity_max']:
            humidity_penalty = 10

        water_penalty = 0
        if rainfall < 500 and req['water_requirement'] in ('high', 'very_high'):
            water_penalty += 25
        if rainfall < 400 and req['drought_tolerance'] in ('low', 'very_low'):
            water_penalty += 20

        crop_need = "Medium"
        if crop in CROP_WATER_REQUIREMENTS:
            crop_need = CROP_WATER_REQUIREMENTS[crop].get("water_need", "Medium")
        elif crop in CROP_REQUIREMENTS:
            crop_need = CROP_REQUIREMENTS[crop].get("water_requirement", "medium").capitalize()

        if crop_need in ("High", "Very High") and rainfall < 500:
            if not irrigation_available:
                water_penalty += 30
            else:
                water_penalty += 10

        disease_penalty = 0
        prof = CROP_DISEASE_PROFILES.get(crop, {})
        if prof:
            is_fungal_sensitive = prof.get("fungal_sensitive", False)
            is_pest_sensitive = prof.get("pest_sensitive", False)
            hum_risk = prof.get("humidity_risk", 80)
            heat_risk = prof.get("heat_risk", 35)

            if is_fungal_sensitive and humidity > hum_risk and rainfall > 500:
                disease_penalty += 20
            if is_pest_sensitive and temperature > heat_risk and humidity > 60:
                disease_penalty += 20

        district_bonus = 0
        if district_key in DISTRICT_CROP_PRIORITY:
            district_bonus = DISTRICT_CROP_PRIORITY[district_key].get(crop, 0)

        profit_bonus = req.get('profitability_score', 50) * 0.10
        sustainability_bonus = req.get('sustainability_score', 50) * 0.05
        diversity_bonus = DIVERSITY_BONUS.get(crop, 0)

        weather_penalty = 0
        weather_score_bonus = 0
        if _weather:
            if _weather.get("heat_stress") == "High":
                weather_penalty += 25
            if _weather.get("drought_risk") == "High":
                weather_penalty += 30
            if _weather.get("flood_risk") == "High":
                weather_penalty += 30
            if _weather.get("fungal_risk") == "High":
                weather_penalty += 15

            if _weather.get("weather_score", 0) >= 80:
                weather_score_bonus = 10

        crop_climate_match = "Unknown"
        if _weather:
            _w_score = _weather.get("weather_score", 0)
            _climate_risk = _weather.get("climate_risk", "Low")
            _drought = _weather.get("drought_risk", "Low")
            _flood  = _weather.get("flood_risk", "Low")
            _heat   = _weather.get("heat_stress", "Low")
            _fungal = _weather.get("fungal_risk", "Low")
            _high_risk_count = sum([
                _drought == "High",
                _flood   == "High",
                _heat    == "High",
                _fungal  == "High",
            ])
            if _high_risk_count == 0 and _w_score >= 75:
                crop_climate_match = "Highly Suitable"
            elif _high_risk_count <= 1 and _w_score >= 50:
                crop_climate_match = "Moderately Suitable"
            else:
                crop_climate_match = "Climate Risk"

        score = (
            (normalized_deficit * 100)
            + ph_penalty
            + rainfall_penalty
            + temp_penalty
            + humidity_penalty
            + season_penalty
            + soil_penalty
            + water_penalty
            + weather_penalty
            + disease_penalty
            - weather_score_bonus
            - district_bonus
            - profit_bonus
            - sustainability_bonus
            - diversity_bonus
        )

        confidence = round(max(20.0, 95.0 - (score * 0.25)), 1)

        if confidence >= 85:
            suitability_tag = "Highly Suitable"
        elif confidence >= 70:
            suitability_tag = "Moderately Suitable"
        else:
            suitability_tag = "Marginally Suitable"

        if ph_penalty > 15 or total_deficit > 100:
            risk_level = "High Risk"
        elif ph_penalty > 5 or total_deficit > 50:
            risk_level = "Medium Risk"
        else:
            risk_level = "Low Risk"

        climate_issues = temp_penalty + humidity_penalty
        if climate_issues == 0:
            climate_compatibility = "Excellent"
        elif climate_issues <= 10:
            climate_compatibility = "Good"
        elif climate_issues <= 20:
            climate_compatibility = "Moderate"
        else:
            climate_compatibility = "Poor"

        if water_penalty == 0:
            water_risk = "Low"
        elif water_penalty <= 25:
            water_risk = "Medium"
        else:
            water_risk = "High"

        crop_scores.append({
            'crop':                   crop,
            'adjusted_score':         round(score, 2),
            'confidence':             confidence,
            'suitability_tag':        get_translated(suitability_tag, lang),
            'risk_level':             get_translated(risk_level, lang),
            'deficit':                total_deficit,
            'ph_penalty':             ph_penalty,
            'climate_compatibility':  climate_compatibility,
            'economic_score':         round(profit_bonus, 1),
            'water_risk':             water_risk,
            'district_priority':      district_bonus,
            'sustainability_score':   req.get('sustainability_score', 50),
            'district_priority_bonus': district_bonus,
            'economic_bonus':          round(profit_bonus, 2),
            'sustainability_bonus':    round(sustainability_bonus, 2),
            'climate_penalty':         temp_penalty + humidity_penalty + weather_penalty,
            'water_risk_penalty':      water_penalty,
            'weather_score_bonus':     weather_score_bonus,
            'crop_climate_match':      crop_climate_match,
        })

    crop_scores.sort(key=lambda x: x['adjusted_score'])
    top_3 = crop_scores[:3]
    best = top_3[0]
    best_crop = best['crop']
    suitability_score = round(best['confidence'] / 10, 1)

    advisory_list = []
    if soil_ph < 5.5:
        advisory_list.append(get_translated("acidicSoil", lang))
    elif soil_ph > 8:
        advisory_list.append(get_translated("alkalineSoil", lang))

    if soil_n < 40:
        advisory_list.append(get_translated("lowN", lang))
    if soil_p < 30:
        advisory_list.append(get_translated("lowP", lang))
    if soil_k < 30:
        advisory_list.append(get_translated("lowK", lang))

    advisory = " | ".join(advisory_list) if advisory_list else get_translated("balancedSoil", lang)
    crop_localized = get_localized_crop(best_crop, lang)

    summary = get_translated(
        "summary_template", lang,
        crop=crop_localized.upper(),
        confidence=best['confidence'],
        suitability_score=suitability_score
    )

    return {
        "recommended_crop":       best_crop,
        "confidence":             best['confidence'],
        "suitability_score":      suitability_score,
        "suitability_tag":        best['suitability_tag'],
        "risk_level":             best['risk_level'],
        "climate_compatibility":  best['climate_compatibility'],
        "economic_score":         best['economic_score'],
        "water_risk":             best['water_risk'],
        "district_priority":      best['district_priority'],
        "sustainability_score":   best['sustainability_score'],
        "district_priority_bonus": best['district_priority_bonus'],
        "economic_bonus":          best['economic_bonus'],
        "sustainability_bonus":    best['sustainability_bonus'],
        "climate_penalty":         best['climate_penalty'],
        "water_risk_penalty":      best['water_risk_penalty'],
        "weather_score_bonus":     best['weather_score_bonus'],
        "crop_climate_match":      best['crop_climate_match'],
        "weather_score":           _weather.get("weather_score") if _weather else None,
        "climate_risk":            _weather.get("climate_risk")  if _weather else None,
        "top_3_crops":             top_3,
        "summary":                 summary,
        "advisory":                advisory,
    }
