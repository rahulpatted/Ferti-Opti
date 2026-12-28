"""
🚜 Sowing Recommendation Intelligence Engine
backend/modules/sowing_intelligence.py

Determines optimal sowing window, early/delayed sowing risks, monsoon/climate suitability,
crop establishment probability, agronomic seed rates (ha & acre), row/plant spacing, sowing depth,
certified seed treatment protocols, and generates dynamic multi-lingual advisories and actions.
Enriched with UAS Dharwad PoP 2023 audited agronomic specifications for Northern Karnataka (Zones 3 & 8).
"""

from backend.config.settings import SOWING_THRESHOLDS, CROP_SOWING_PROFILES

TRANSLATIONS = {
    "en": {
        "status_suitable": "Suitable",
        "status_moderate": "Moderate Stress",
        "status_unsuitable": "High Risk",
        "monsoon_good": "Good",
        "monsoon_moderate": "Moderate",
        "monsoon_poor": "Poor",
        "risk_high": "High",
        "risk_low": "Low",
        "window_format": "{start} - {end}",
        
        # Suitability & Messages
        "suit_highly": "Highly Suitable",
        "suit_moderately": "Moderately Suitable",
        "suit_marginally": "Marginally Suitable",
        "district_msg": "{district} region currently {status} for {season} sowing.",
        
        # Agronomic Labels
        "lbl_seed_rate": "Seed Rate",
        "lbl_spacing": "Spacing (Row x Plant)",
        "lbl_depth": "Sowing Depth",
        "lbl_seed_treatment": "Seed Treatment",
        "lbl_rainfall_trigger": "Rainfall Trigger",
        
        # Advisories
        "adv_wait_rain": "Wait for adequate rainfall before sowing.",
        "adv_suitable": "Suitable conditions for immediate sowing.",
        "adv_delayed": "Delayed sowing may reduce final yield.",
        "adv_heat": "High temperature stress detected. Germination might be uneven.",
        "adv_dry": "Low humidity detected. Protect the topsoil from rapid drying.",
        "adv_seed_treatment": "Treat seeds with bio-agents/fungicides before sowing to prevent seed/soil-borne diseases.",
        
        # Recommended actions
        "act_moisture": "Ensure seedbed has adequate moisture (at least 40-50mm rainfall) before sowing.",
        "act_mulching": "Apply organic straw mulching to conserve moisture in the seed zone.",
        "act_timing": "Sow in the early morning or evening to escape diurnal thermal peaks.",
        "act_immediate": "Prepare seedbed immediately to maximize the current optimal weather.",
        "act_variety": "Consider short-duration seed varieties to offset late-season moisture deficits.",
        "act_seed_treatment": "Perform recommended seed treatment 24 hours prior to sowing."
    },
    "hi": {
        "status_suitable": "उपयुक्त",
        "status_moderate": "मध्यम तनाव",
        "status_unsuitable": "उच्च जोखिम",
        "monsoon_good": "अच्छा",
        "monsoon_moderate": "मध्यम",
        "monsoon_poor": "कमज़ोर",
        "risk_high": "उच्च",
        "risk_low": "कम",
        "window_format": "{start} - {end}",
        
        # Suitability & Messages
        "suit_highly": "अत्यधिक उपयुक्त",
        "suit_moderately": "मध्यम उपयुक्त",
        "suit_marginally": "आंशिक रूप से उपयुक्त",
        "district_msg": "{district} क्षेत्र वर्तमान में {season} बुआई के लिए {status} है।",
        
        # Agronomic Labels
        "lbl_seed_rate": "बीज दर",
        "lbl_spacing": "दूरी (पंक्ति x पौधा)",
        "lbl_depth": "बुआई की गहराई",
        "lbl_seed_treatment": "बीज उपचार",
        "lbl_rainfall_trigger": "वर्षा ट्रिगर",
        
        # Advisories
        "adv_wait_rain": "बुआई से पहले पर्याप्त वर्षा की प्रतीक्षा करें।",
        "adv_suitable": "तत्काल बुआई के लिए उपयुक्त परिस्थितियाँ हैं।",
        "adv_delayed": "देरी से बुआई करने से अंतिम उपज प्रभावित हो सकती है।",
        "adv_heat": "उच्च तापमान का तनाव। अंकुरण असमान हो सकता है।",
        "adv_dry": "कम आर्द्रता दर्ज। मिट्टी की ऊपरी सतह को सूखने से बचाएं।",
        "adv_seed_treatment": "बीज/मृदा जनित रोगों से बचाव के लिए बुआई से पहले बीज उपचार करें।",
        
        # Recommended actions
        "act_moisture": "बुआई से पहले सुनिश्चित करें कि मिट्टी में कम से कम 40-50 मिमी नमी हो।",
        "act_mulching": "बीज क्षेत्र में नमी बनाए रखने के लिए सूखी घास की मल्चिंग लगाएं।",
        "act_timing": "गर्मी से बचने के लिए सुबह जल्दी या शाम के समय बुआई करें।",
        "act_immediate": "वर्तमान अनुकूल मौसम का लाभ उठाने के लिए तुरंत बुआई की तैयारी करें।",
        "act_variety": "देरी की स्थिति में कम अवधि वाली बीज किस्मों पर विचार करें।",
        "act_seed_treatment": "बुआई से 24 घंटे पहले अनुशंसित बीज उपचार करें।"
    },
    "kn": {
        "status_suitable": "ಸೂಕ್ತ",
        "status_moderate": "ಮಧ್ಯಮ ಒತ್ತಡ",
        "status_unsuitable": "ಹೆಚ್ಚಿನ ಅಪಾಯ",
        "monsoon_good": "ಉತ್ತಮ",
        "monsoon_moderate": "ಮಧ್ಯಮ",
        "monsoon_poor": "ಕಡಿಮೆ",
        "risk_high": "ಹೆಚ್ಚು",
        "risk_low": "ಕಡಿಮೆ",
        "window_format": "{start} - {end}",
        
        # Suitability & Messages
        "suit_highly": "ಹೆಚ್ಚು ಸೂಕ್ತ",
        "suit_moderately": "ಮಧ್ಯಮ ಸೂಕ್ತ",
        "suit_marginally": "ಸ್ವಲ್ಪ ಸೂಕ್ತ",
        "district_msg": "{district} ಪ್ರದೇಶವು ಪ್ರಸ್ತುತ {season} ಬಿತ್ತನೆಗೆ {status} ಆಗಿದೆ.",
        
        # Agronomic Labels
        "lbl_seed_rate": "ಬಿತ್ತನೆ ಬೀಜ ಪ್ರಮಾಣ",
        "lbl_spacing": "ಅಂತರ (ಸಾಲು x ಗಿಡ)",
        "lbl_depth": "ಬಿತ್ತನೆ ಆಳ",
        "lbl_seed_treatment": "ಬೀಜೋಪಚಾರ",
        "lbl_rainfall_trigger": "ಮಳೆ ಪ್ರಮಾಣ",
        
        # Advisories
        "adv_wait_rain": "ಬಿತ್ತನೆ ಮಾಡುವ ಮೊದಲು ಪರ್ಯಾಪ್ತ ಮಳೆಯಾಗಲು ಕಾಯಿರಿ.",
        "adv_suitable": "ತಕ್ಷಣದ ಬಿತ್ತನೆಗೆ ಸೂಕ್ತವಾದ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳಿವೆ.",
        "adv_delayed": "ವಿಳಂಬ ಬಿತ್ತನೆಯು ಅಂತಿಮ ಇಳುವರಿಯನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು.",
        "adv_heat": "ಹೆಚ್ಚಿನ ತಾಪಮಾನದ ಒತ್ತಡ ಕಂಡುಬಂದಿದೆ. ಮೊಳಕೆಯೊಡೆಯುವಿಕೆ ಅಸಮವಾಗಿರಬಹುದು.",
        "adv_dry": "ಕಡಿಮೆ ತೇವಾಂಶ ಕಂಡುಬಂದಿದೆ. ಮೇಲ್ಮಣ್ಣು ಶೀಘ್ರವಾಗಿ ಒಣಗದಂತೆ ರಕ್ಷಿಸಿ.",
        "adv_seed_treatment": "ಬೀಜ ಮತ್ತು ಮಣ್ಣಿನ ರೋಗಗಳನ್ನು ತಡೆಗಟ್ಟಲು ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಬೀಜೋಪಚಾರ ಮಾಡಿ.",
        
        # Recommended actions
        "act_moisture": "ಬಿತ್ತನೆ ಮಾಡುವ ಮೊದಲು ಬಿತ್ತನೆ ಮಡಿಯಲ್ಲಿ ಕನಿಷ್ಠ 40-50ಮಿಮೀ ತೇವಾಂಶ ಇರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
        "act_mulching": "ತೇವಾಂಶವನ್ನು ಉಳಿಸಲು ಬಿತ್ತನೆ ವಲಯದಲ್ಲಿ ಸಾವಯವ ಒಣ ಹುಲ್ಲಿನ ಮಲ್ಚಿಂಗ್ ಬಳಸಿ.",
        "act_timing": "ಬಿಸಿಲಿನ ತಾಪ ತಪ್ಪಿಸಲು ಮುಂಜಾನೆ ಅಥವಾ ಸಂಜೆ ಬಿತ್ತನೆ ಮಾಡಿ.",
        "act_immediate": "ಪ್ರಸ್ತುತ ಉತ್ತಮ ಹವಾಮಾನದ ಪ್ರಯೋಜನ ಪಡೆಯಲು ತಕ್ಷಣವೇ ಬಿತ್ತನೆ ಸಿದ್ಧತೆ ಮಾಡಿ.",
        "act_variety": "ವಿಳಂಬದ ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ ಕಡಿಮೆ ಅವಧಿಯ ತಳಿಗಳನ್ನು ಬಿತ್ತನೆ ಮಾಡಲು ಪರಿಗಣಿಸಿ.",
        "act_seed_treatment": "ಬಿತ್ತನೆ ಮಾಡುವ 24 ಗಂಟೆ ಮುಂಚಿತವಾಗಿ ಶಿಫಾರಸು ಮಾಡಿದ ಬೀಜೋಪಚಾರ ಕೈಗೊಳ್ಳಿ."
    }
}

MONTH_TRANSLATIONS = {
    "en": {
        "January": "January", "February": "February", "March": "March", "April": "April",
        "May": "May", "June": "June", "July": "July", "August": "August",
        "September": "September", "October": "October", "November": "November", "December": "December"
    },
    "hi": {
        "January": "जनवरी", "February": "फरवरी", "March": "मार्च", "April": "अप्रैल",
        "May": "मई", "June": "जून", "July": "जुलाई", "August": "अगस्त",
        "September": "सितंबर", "October": "अक्टूबर", "November": "नवंबर", "December": "दिसंबर"
    },
    "kn": {
        "January": "ಜನವರಿ", "February": "ಫೆಬ್ರವರಿ", "March": "ಮಾರ್ಚ್", "April": "ಏಪ್ರಿಲ್",
        "May": "ಮೇ", "June": "ಜೂನ್", "July": "ಜುಲೈ", "August": "ಆಗಸ್ಟ್",
        "September": "ಸೆಪ್ಟೆಂಬರ್", "October": "ಅಕ್ಟೋಬರ್", "November": "ನವೆಂಬರ್", "December": "ಡಿಸೆಂಬರ್"
    }
}

SEASON_TRANSLATIONS = {
    "en": {
        "kharif": "Kharif", "rabi": "Rabi", "summer": "Summer", "annual": "Annual"
    },
    "hi": {
        "kharif": "खरीफ", "rabi": "रबी", "summer": "ग्रीष्मकालीन", "annual": "वार्षिक"
    },
    "kn": {
        "kharif": "ಮುಂಗಾರು", "rabi": "ಹಿಂಗಾರು", "summer": "ಬೇಸಿಗೆ", "annual": "ವಾರ್ಷಿಕ"
    }
}


def analyze_sowing_intelligence(
    crop,
    season,
    rainfall,
    temperature,
    humidity,
    weather_result=None,
    district=None,
    soil_type=None,
    lang="en"
):
    """
    🚜 Sowing Recommendation Intelligence Engine

    Analyzes environmental factors and authoritative UAS Dharwad agronomic data to output
    the optimal sowing status, window, risks, establishment score, seed rates (ha & acre),
    spacing, depth, seed treatments, advisories, and recommended actions.
    """
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])
    m_trans = MONTH_TRANSLATIONS.get(lang_clean, MONTH_TRANSLATIONS["en"])

    crop_clean = crop.strip().lower() if isinstance(crop, str) else ""
    season_clean = season.strip().lower() if isinstance(season, str) else "kharif"

    # Resolve Sowing Profile
    profile = CROP_SOWING_PROFILES.get(crop_clean)
    if not profile:
        # Fallback aliases
        alias_map = {
            "toor_dal": "red_gram",
            "tur_dal": "red_gram",
            "chickpea": "bengal_gram",
            "gram": "bengal_gram",
            "sorghum": "rabi_jowar" if season_clean == "rabi" else "kharif_jowar",
            "cotton": "cotton_rainfed",
            "maize": "maize_rainfed",
            "groundnut": "groundnut_rainfed",
            "sunflower": "sunflower_rabi",
            "wheat": "wheat_rainfed",
            "chilli": "chilli_byadgi",
        }
        target_crop = alias_map.get(crop_clean, crop_clean)
        profile = CROP_SOWING_PROFILES.get(target_crop, {})

    start_month = profile.get("sowing_start", "June")
    end_month = profile.get("sowing_end", "July")
    window_display = profile.get("sowing_window_display")

    # Map month translations
    start_trans = m_trans.get(start_month, start_month)
    end_trans = m_trans.get(end_month, end_month)
    sowing_window = window_display if window_display else t["window_format"].format(start=start_trans, end=end_trans)

    # 1. Monsoon & Rainfall Trigger Suitability
    min_rain = profile.get("rainfall_trigger_mm", SOWING_THRESHOLDS.get("minimum_rainfall", 50))
    # If annual rainfall provided vs current rain event
    is_annual_rain = rainfall > 200
    effective_min_rain = 500 if is_annual_rain else min_rain

    if rainfall >= (700 if is_annual_rain else min_rain * 1.5):
        monsoon_status = "Good"
        monsoon_status_localized = t["monsoon_good"]
    elif rainfall >= effective_min_rain:
        monsoon_status = "Moderate"
        monsoon_status_localized = t["monsoon_moderate"]
    else:
        monsoon_status = "Poor"
        monsoon_status_localized = t["monsoon_poor"]

    # 2. Early Sowing Risk
    if rainfall < effective_min_rain:
        early_sowing_risk = "High"
        early_sowing_risk_localized = t["risk_high"]
    else:
        early_sowing_risk = "Low"
        early_sowing_risk_localized = t["risk_low"]

    # 3. Delayed Sowing Risk & Temperature Stress
    high_temp = profile.get("optimal_temp_max", SOWING_THRESHOLDS.get("high_temperature", 38))
    low_temp = profile.get("optimal_temp_min", SOWING_THRESHOLDS.get("optimal_temperature_min", 15))

    if temperature > high_temp or temperature < (low_temp - 5):
        delayed_sowing_risk = "High"
        delayed_sowing_risk_localized = t["risk_high"]
    else:
        delayed_sowing_risk = "Low"
        delayed_sowing_risk_localized = t["risk_low"]

    # 4. Establishment Score Calculation
    score = 100
    if rainfall < effective_min_rain:
        score -= 25
    if temperature > high_temp:
        score -= 15
    elif temperature < low_temp:
        score -= 10
    if humidity < 40:
        score -= 10

    # Ensure score stays between 10 and 100
    establishment_score = max(10, min(100, score))

    # Resolve Sowing Status
    if establishment_score >= 80:
        sowing_status = "Suitable"
        sowing_status_localized = t["status_suitable"]
    elif establishment_score >= 50:
        sowing_status = "Moderate Stress"
        sowing_status_localized = t["status_moderate"]
    else:
        sowing_status = "High Risk"
        sowing_status_localized = t["status_unsuitable"]

    # 5. Climate Suitability Tag
    if establishment_score >= 80:
        climate_suitability = "Highly Suitable"
        climate_suitability_localized = t["suit_highly"]
    elif establishment_score >= 60:
        climate_suitability = "Moderately Suitable"
        climate_suitability_localized = t["suit_moderately"]
    else:
        climate_suitability = "Marginally Suitable"
        climate_suitability_localized = t["suit_marginally"]

    # 6. Sowing Risk Score & Sowing Confidence
    sowing_risk_score = 100 - establishment_score
    sowing_confidence = establishment_score

    # 7. District-Specific Message
    district_clean = district.strip() if isinstance(district, str) else "Gadag"
    s_trans = SEASON_TRANSLATIONS.get(lang_clean, SEASON_TRANSLATIONS["en"])
    season_localized = s_trans.get(season_clean, season_clean.title())
    
    district_message = t["district_msg"].format(
        district=district_clean.title(),
        status=climate_suitability_localized.lower() if lang_clean == "en" else climate_suitability_localized,
        season=season_localized
    )

    # 8. Agronomic Parameters Extraction
    seed_rate_kg_ha_min = profile.get("seed_rate_kg_ha_min")
    seed_rate_kg_ha_max = profile.get("seed_rate_kg_ha_max")
    seed_rate_kg_acre_min = profile.get("seed_rate_kg_acre_min")
    seed_rate_kg_acre_max = profile.get("seed_rate_kg_acre_max")
    seed_rate_practical = profile.get("seed_rate_kg_acre_practical")
    spacing_row_cm = profile.get("spacing_row_cm")
    spacing_plant_cm = profile.get("spacing_plant_cm")
    depth_cm_min = profile.get("depth_cm_min")
    depth_cm_max = profile.get("depth_cm_max")
    seed_treatment = profile.get("seed_treatment")
    transplanting_start = profile.get("transplanting_start")
    transplanting_end = profile.get("transplanting_end")

    # 9. Advisory & Action Engine
    sowing_advisory = []
    recommended_actions = []

    if rainfall < effective_min_rain:
        sowing_advisory.append(t["adv_wait_rain"])
        recommended_actions.append(t["act_moisture"])
        recommended_actions.append(t["act_mulching"])
    else:
        sowing_advisory.append(t["adv_suitable"])
        recommended_actions.append(t["act_immediate"])

    if temperature > high_temp:
        sowing_advisory.append(t["adv_delayed"])
        sowing_advisory.append(t["adv_heat"])
        recommended_actions.append(t["act_timing"])
        recommended_actions.append(t["act_variety"])

    if humidity < 40:
        sowing_advisory.append(t["adv_dry"])
        if t["act_mulching"] not in recommended_actions:
            recommended_actions.append(t["act_mulching"])

    if seed_treatment:
        sowing_advisory.append(t["adv_seed_treatment"])
        recommended_actions.append(t["act_seed_treatment"])

    # Deduplicate lists keeping order
    seen_adv = set()
    sowing_advisory = [x for x in sowing_advisory if not (x in seen_adv or seen_adv.add(x))]
    seen_act = set()
    recommended_actions = [x for x in recommended_actions if not (x in seen_act or seen_act.add(x))]

    return {
        "sowing_status": sowing_status,
        "sowing_status_localized": sowing_status_localized,
        "sowing_window": sowing_window,
        "monsoon_status": monsoon_status,
        "monsoon_status_localized": monsoon_status_localized,
        "delayed_sowing_risk": delayed_sowing_risk,
        "delayed_sowing_risk_localized": delayed_sowing_risk_localized,
        "early_sowing_risk": early_sowing_risk,
        "early_sowing_risk_localized": early_sowing_risk_localized,
        "establishment_score": establishment_score,
        "climate_suitability": climate_suitability,
        "climate_suitability_localized": climate_suitability_localized,
        "sowing_risk_score": sowing_risk_score,
        "sowing_confidence": sowing_confidence,
        "district_message": district_message,
        "sowing_advisory": sowing_advisory,
        "recommended_actions": recommended_actions,
        
        # Agronomic Specs (UAS Dharwad Audited)
        "agronomic_specs": {
            "seed_rate_kg_ha_min": seed_rate_kg_ha_min,
            "seed_rate_kg_ha_max": seed_rate_kg_ha_max,
            "seed_rate_kg_acre_exact_min": seed_rate_kg_acre_min,
            "seed_rate_kg_acre_exact_max": seed_rate_kg_acre_max,
            "seed_rate_practical": seed_rate_practical,
            "spacing_row_cm": spacing_row_cm,
            "spacing_plant_cm": spacing_plant_cm,
            "depth_cm_min": depth_cm_min,
            "depth_cm_max": depth_cm_max,
            "seed_treatment": seed_treatment,
            "transplanting_start": transplanting_start,
            "transplanting_end": transplanting_end,
            "rainfall_trigger_mm": min_rain,
        }
    }

