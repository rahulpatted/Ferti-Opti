"""
💧 Smart Irrigation & Water Management Intelligence Engine (Stage 8)
backend/modules/irrigation_intelligence.py

Determines stage-wise critical irrigation schedules (DAS/DAT), water regimes,
soil water-retention scaling (Available Water Capacity for Black/Red/Sandy soils),
weather deficit substitution, waterlogging defense, irrigation efficiency scores,
and generates dynamic multi-lingual advisories (EN, KN, HI).
Enriched with UAS Dharwad PoP 2023 audited agronomic specifications for Northern Karnataka (Zones 3 & 8).
"""

from backend.config.settings import (
    IRRIGATION_THRESHOLDS,
    CROP_WATER_REQUIREMENTS,
    CROP_IRRIGATION_PROFILES,
    CROP_REQUIREMENTS
)
from backend.utils.helpers import get_localized_crop

# Multi-lingual translations for advisories, stages, and actions
TRANSLATIONS = {
    "en": {
        "heat_stress": "High temperature stress detected. Increase irrigation frequency or apply in cooler hours.",
        "high_over_irrigation": "High over-irrigation risk. Suspend active watering to avoid waterlogging, root rot, and aeration deficit.",
        "mod_over_irrigation": "Moderate over-irrigation risk. Monitor soil moisture before scheduling next watering.",
        "drought_mulch": "Soil moisture depletion expected under high heat and low rainfall. Implement organic mulching.",
        "sandy_drip": "Sandy soil detected (low water retention). Drip irrigation is highly recommended to prevent percolation losses.",
        "clayey_drainage": "Clayey/Black soil holds water well. Maintain proper drainage channels to prevent water stagnation.",
        "crop_preferred": "For {crop}, recommended delivery system is {method}.",
        "optimal_weather": "Rainfall is optimal. Supplemental irrigation can be safely deferred.",
        "general_efficiency": "Maintain a regular watering schedule consistent with critical crop growth stages.",
        
        # Soil retention translations
        "sandy_freq": "Sandy soil has low water holding capacity. Frequent, light irrigations (every 3-5 days) are recommended.",
        "clayey_freq": "Deep Black/Clayey soil has high water retention. Extend irrigation intervals (every 10-15 days) to avoid root suffocation.",
        
        # Critical Stage Advisories
        "stage_critical_alert": "Crop is currently at critical stage: {stage_name} ({timing}). Adequate soil moisture is vital to prevent irreversible yield penalty.",
        "bengal_gram_veg_warning": "Caution for Bengal Gram: Avoid excess irrigation during early vegetative stage to prevent excessive canopy growth and flower drop.",
        "soybean_waterlog_warning": "Caution for Soybean: Highly sensitive to waterlogging. Ensure zero water stagnation in the root zone.",
        
        # Conservation advisories
        "water_conservation_mulch": "Apply straw or organic mulch to reduce evaporative loss from the root zone.",
        "water_conservation_drip": "Adopt high-efficiency Drip / Micro-irrigation to conserve 30-40% water.",
        "rainfall_heavy_freq": "Heavy rainfall detected. Active irrigation suspended to prevent nutrient leaching and waterlogging.",
        
        # Recommended actions
        "act_mulch": "Apply organic mulch (straw or dry leaves) around plant basins to conserve soil moisture.",
        "act_cooler_hours": "Schedule irrigation during cooler hours (early morning or late evening) to minimize evaporative loss.",
        "act_drainage": "Clear farm drainage channels immediately to prevent water stagnation.",
        "act_drip": "Implement Drip / Fertigation system for maximum water-use efficiency.",
        "act_monitor": "Inspect root-zone soil moisture before initiating next irrigation cycle.",
        "act_reduce": "Suspend or reduce watering frequency under current saturated soil conditions.",
        "act_critical_stage": "Ensure 1-2 protective irrigations at {stage_name} to secure pod/grain formation."
    },
    "hi": {
        "heat_stress": "उच्च तापमान का तनाव दर्ज। सिंचाई की आवृत्ति बढ़ाएं या ठंडे घंटों में पानी दें।",
        "high_over_irrigation": "अत्यधिक सिंचाई का उच्च जोखिम। जलभराव और जड़ों के सड़ने से बचने के लिए सिंचाई रोकें।",
        "mod_over_irrigation": "अत्यधिक सिंचाई का मध्यम जोखिम। अगली सिंचाई से पहले मिट्टी की नमी जांचें।",
        "drought_mulch": "गर्मी और कम वर्षा के कारण मिट्टी सूखने की संभावना। मल्चिंग का उपयोग करें।",
        "sandy_drip": "रेतीली मिट्टी पाई गई। पानी के रिसाव को रोकने के लिए ड्रिप सिंचाई की अत्यधिक सिफारिश की जाती है।",
        "clayey_drainage": "काली/चिकनी मिट्टी पानी को अच्छी तरह रोकती है। जल जमाव रोकने के लिए जल निकासी नालियां साफ रखें।",
        "crop_preferred": "{crop} के लिए अनुशंसित सिंचाई प्रणाली {method} है।",
        "optimal_weather": "वर्षा पर्याप्त है। पूरक सिंचाई को सुरक्षित रूप से टाला जा सकता है।",
        "general_efficiency": "फसल की क्रांतिक अवस्थाओं के अनुसार नियमित सिंचाई कार्यक्रम बनाए रखें।",
        
        # Soil retention translations
        "sandy_freq": "रेतीली मिट्टी में जल धारण क्षमता कम होती है। बार-बार हल्की सिंचाई (3-5 दिनों में) करें।",
        "clayey_freq": "गहरी काली मिट्टी में जल धारण क्षमता अधिक होती है। जलभराव से बचने के लिए अंतराल (10-15 दिन) बढ़ाएं।",
        
        # Critical Stage Advisories
        "stage_critical_alert": "फसल वर्तमान में क्रांतिक अवस्था में है: {stage_name} ({timing})। उपज नुकसान से बचने के लिए पर्याप्त नमी बनाए रखें।",
        "bengal_gram_veg_warning": "चने के लिए चेतावनी: वानस्पतिक अवस्था में अत्यधिक सिंचाई से बचें ताकि फूल झड़ने से रुकें।",
        "soybean_waterlog_warning": "सोयाबीन के लिए चेतावनी: जलभराव के प्रति अत्यधिक संवेदनशील। खेत में पानी न ठहरने दें।",
        
        # Conservation advisories
        "water_conservation_mulch": "जड़ों में नमी बचाने के लिए जैविक मल्चिंग लगाएं।",
        "water_conservation_drip": "30-40% पानी बचाने के लिए उच्च दक्षता वाली ड्रिप सिंचाई अपनाएं।",
        "rainfall_heavy_freq": "भारी बारिश दर्ज। जलभराव रोकने के लिए सिंचाई स्थगित कर दी गई है।",
        
        # Recommended actions
        "act_mulch": "पौधों के चारों ओर सूखी घास या पत्तों की जैविक मल्च लगाएं।",
        "act_cooler_hours": "वाष्पीकरण कम करने के लिए सुबह जल्दी या देर शाम सिंचाई करें।",
        "act_drainage": "जलभराव रोकने के लिए जल निकासी नालियां साफ करें।",
        "act_drip": "उच्च दक्षता के लिए फर्टिगेशन के साथ ड्रिप प्रणाली अपनाएं।",
        "act_monitor": "अगली सिंचाई से पहले मिट्टी की नमी की जांच करें।",
        "act_reduce": "वर्तमान नम परिस्थितियों में सिंचाई की आवृत्ति कम करें।",
        "act_critical_stage": "{stage_name} अवस्था में दाना/फल विकास सुनिश्चित करने के लिए 1-2 सुरक्षात्मक सिंचाई दें।"
    },
    "kn": {
        "heat_stress": "ಹೆಚ್ಚಿನ ತಾಪಮಾನದ ಒತ್ತಡ ಕಂಡುಬಂದಿದೆ. ನೀರಾವರಿ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ ಅಥವಾ ಮುಂಜಾನೆ/ಸಂಜೆ ನೀರು ನೀಡಿ.",
        "high_over_irrigation": "ಅತಿಯಾದ ನೀರಾವರಿಯ ಹೆಚ್ಚಿನ ಅಪಾಯವಿದೆ. ಬೇರು ಕೊಳೆತ ಮತ್ತು ಉಸಿರಾಟದ ಕೊರತೆ ತಪ್ಪಿಸಲು ನೀರಾವರಿಯನ್ನು ತಡೆಹಿಡಿಯಿರಿ.",
        "mod_over_irrigation": "ಅತಿಯಾದ ನೀರಾವರಿಯ ಮಧ್ಯಮ ಅಪಾಯ. ಮುಂದಿನ ನೀರಾವರಿಗೂ ಮುನ್ನ ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರೀಕ್ಷಿಸಿ.",
        "drought_mulch": "ಬಿಸಿಲು ಮತ್ತು ಕಡಿಮೆ ಮಳೆಯಿಂದ ಮಣ್ಣಿನ ತೇವಾಂಶ ಕಡಿಮೆಯಾಗುವ ಸಂಭವ. ಮಲ್ಚಿಂಗ್ ಬಳಸಿ.",
        "sandy_drip": "ಮರಳು ಮಣ್ಣು ಕಂಡುಬಂದಿದೆ. ನೀರಿನ ಸೋರಿಕೆ ತಡೆಯಲು ಹನಿ ನೀರಾವರಿಯನ್ನು ಹೆಚ್ಚು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
        "clayey_drainage": "ಕಪ್ಪು/ಜೇಡಿ ಮಣ್ಣಿನಲ್ಲಿ ನೀರು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಸಾಮರ್ಥ್ಯ ಹೆಚ್ಚಿದೆ. ನೀರು ನಿಲ್ಲದಂತೆ ಕಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ.",
        "crop_preferred": "{crop} ಬೆಳೆಗೆ ಶಿಫಾರಸು ಮಾಡಲಾದ ನೀರಾವರಿ ವಿಧಾನ {method} ಆಗಿದೆ.",
        "optimal_weather": "ಮಳೆ ಪ್ರಮಾಣ ಅತ್ಯುತ್ತಮವಾಗಿದೆ. ಪೂರಕ ನೀರಾವರಿಯನ್ನು ಮುಂದೂಡಬಹುದು.",
        "general_efficiency": "ಬೆಳೆಯ ನಿರ್ಣಾಯಕ ಹಂತಗಳಿಗೆ ಅನುಗುಣವಾಗಿ ನಿಯಮಿತ ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ ನಿರ್ವಹಿಸಿ.",
        
        # Soil retention translations
        "sandy_freq": "ಮರಳು ಮಣ್ಣಿನಲ್ಲಿ ನೀರು ಹಿಡಿಯುವ ಸಾಮರ್ಥ್ಯ ಕಡಿಮೆ. ಆಗಾಗ್ಗೆ ಹಗುರವಾದ ನೀರಾವರಿ (3-5 ದಿನಕ್ಕೊಮ್ಮೆ) ಮಾಡಿ.",
        "clayey_freq": "ಕಪ್ಪು ಮಣ್ಣಿನಲ್ಲಿ ನೀರು ಹಿಡಿಯುವ ಶಕ್ತಿ ಹೆಚ್ಚು. ನೀರು ನಿಲ್ಲುವುದನ್ನು ತಪ್ಪಿಸಲು ನೀರಾವರಿ ಅಂತರವನ್ನು (10-15 ದಿನಕ್ಕೊಮ್ಮೆ) ವಿಸ್ತರಿಸಿ.",
        
        # Critical Stage Advisories
        "stage_critical_alert": "ಬೆಳೆ ಪ್ರಸ್ತುತ ನಿರ್ಣಾಯಕ ಹಂತದಲ್ಲಿದೆ: {stage_name} ({timing}). ಇಳುವರಿ ನಷ್ಟ ತಡೆಯಲು ಸ್ಥಿರ ತೇವಾಂಶ ಕಾಪಾಡಿಕೊಳ್ಳಿ.",
        "bengal_gram_veg_warning": "ಕಡಲೆ ಬೆಳೆಗೆ ಎಚ್ಚರಿಕೆ: ಹೂ ಉದುರುವುದು ಮತ್ತು ಅತಿಯಾದ ಸಸ್ಯ ಬೆಳವಣಿಗೆ ತಡೆಯಲು ಆರಂಭಿಕ ಹಂತದಲ್ಲಿ ಅತಿಯಾದ ನೀರು ಕೊಡುವುದನ್ನು ತಪ್ಪಿಸಿ.",
        "soybean_waterlog_warning": "ಸೋಯಾಬೀನ್ ಬೆಳೆಗೆ ಎಚ್ಚರಿಕೆ: ಜೌಗು ನೀರಿಗೆ ಹೆಚ್ಚು ಸೂಕ್ಷ್ಮವಾಗಿದೆ. ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.",
        
        # Conservation advisories
        "water_conservation_mulch": "ತೇವಾಂಶ ಉಳಿಸಲು ಮತ್ತು ಬಾಷ್ಪೀಕರಣ ಕಡಿಮೆ ಮಾಡಲು ಸಾವಯವ ಮಲ್ಚಿಂಗ್ ಅಳವಡಿಸಿ.",
        "water_conservation_drip": "30-40% ನೀರನ್ನು ಉಳಿಸಲು ಅಧಿಕ ದಕ್ಷತೆಯ ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿ ಬಳಸಿ.",
        "rainfall_heavy_freq": "ಭಾರೀ ಮಳೆಯಾಗಿದೆ. ಪೋಷಕಾಂಶಗಳ ನಷ್ಟ ಮತ್ತು ನೀರು ನಿಲ್ಲುವುದನ್ನು ತಡೆಯಲು ನೀರಾವರಿಯನ್ನು ಸ್ಥಗಿತಗೊಳಿಸಲಾಗಿದೆ.",
        
        # Recommended actions
        "act_mulch": "ಮಣ್ಣಿನ ತೇವಾಂಶ ಉಳಿಸಿಕೊಳ್ಳಲು ಗಿಡಗಳ ಸುತ್ತಲೂ ಸಾವಯವ ಒಣ ಹುಲ್ಲಿನ ಮಲ್ಚಿಂಗ್ ಹಾಕಿ.",
        "act_cooler_hours": "ಬಾಷ್ಪೀಕರಣ ತಡೆಯಲು ದಿನದ ತಂಪಾದ ಸಮಯಗಳಲ್ಲಿ (ಮುಂಜಾನೆ ಅಥವಾ ತಡಸಂಜೆ) ನೀರಾವರಿ ಮಾಡಿ.",
        "act_drainage": "ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಲು ಜಮೀನಿನ ನೀರುಗಾಲುವೆಗಳನ್ನು ತಕ್ಷಣವೇ ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
        "act_drip": "ಗರಿಷ್ಠ ನೀರಿನ ದಕ್ಷತೆಗಾಗಿ ಫರ್ಟಿಗೇಷನ್ ಸಹಿತ ಹನಿ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆ ಅಳವಡಿಸಿ.",
        "act_monitor": "ಮುಂದಿನ ನೀರಾವರಿ ನೀಡುವ ಮೊದಲು ಬೇರಿನ ಭಾಗದ ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರೀಕ್ಷಿಸಿ.",
        "act_reduce": "ಪ್ರಸ್ತುತ ತೇವಾಂಶ ಭರಿತ ಸ್ಥಿತಿಯಲ್ಲಿ ನೀರಾವರಿ ನೀಡುವುದನ್ನು ಕಡಿಮೆ ಮಾಡಿ.",
        "act_critical_stage": "{stage_name} ಹಂತದಲ್ಲಿ ಉತ್ತಮ ಕಾಯಿ/ಕಾಳು ತುಂಬಲು 1-2 ರಕ್ಷಣಾತ್ಮಕ ನೀರಾವರಿ ನೀಡಿ."
    }
}

METHOD_DISPLAY_NAMES = {
    "en": {
        "drip_irrigation": "Drip Irrigation",
        "sprinkler": "Sprinkler Irrigation",
        "borewell": "Borewell / Tube Well",
        "farm_pond": "Farm Pond (Krishi Honda)",
        "canal": "Canal Gravity Flow",
        "Drip": "Drip Irrigation",
        "Sprinkler": "Sprinkler Irrigation",
        "Flood": "Ridge & Furrow"
    },
    "hi": {
        "drip_irrigation": "ड्रिप सिंचाई",
        "sprinkler": "स्प्रिंकलर सिंचाई",
        "borewell": "बोरवेल",
        "farm_pond": "खेत का तालाब (कृषि होंडा)",
        "canal": "नहर सिंचाई",
        "Drip": "ड्रिप सिंचाई",
        "Sprinkler": "स्प्रिंकलर सिंचाई",
        "Flood": "नाली व मेड़ सिंचाई"
    },
    "kn": {
        "drip_irrigation": "ಹನಿ ನೀರಾವರಿ",
        "sprinkler": "ತುಂತುರು ನೀರಾವರಿ",
        "borewell": "ಬೋರ್‌ವೆಲ್",
        "farm_pond": "ಕೃಷಿ ಹೊಂಡ",
        "canal": "ಕಾಲುವೆ ನೀರಾವರಿ",
        "Drip": "ಹನಿ ನೀರಾವರಿ",
        "Sprinkler": "ತುಂತುರು ನೀರಾವರಿ",
        "Flood": "ಸಾಲು ಮತ್ತು ಬದು ನೀರಾವರಿ"
    }
}


def analyze_irrigation_intelligence(
    rainfall,
    temperature,
    humidity,
    soil_type,
    crop,
    season,
    weather_result=None,
    lang='en',
    crop_stage=None,
    crop_age_days=None,
    farm_size_acres=1.0,
    irrigation_available=True,
    irrigation_type=None
):
    """
    Analyzes physical, meteorological, and authoritative UAS Dharwad PoP agronomic constraints
    to compute advanced irrigation requirement details, critical stages (DAS/DAT),
    soil retention intervals, drought resilience, and multilingual advisories.

    Args:
        rainfall (float): Rainfall level in mm
        temperature (float): Temperature in °C
        humidity (float): Relative humidity in %
        soil_type (str): Soil type ('black', 'loamy', 'sandy', 'clayey', 'red')
        crop (str): Target crop name (e.g., 'bengal_gram', 'cotton_bt_irrigated')
        season (str): Farming season ('kharif', 'rabi', 'summer', 'annual')
        weather_result (dict, optional): Result from weather intelligence engine
        lang (str): Language code ('en', 'hi', 'kn')
        crop_stage (str, optional): Growth stage name ('vegetative', 'flowering', 'maturity')
        crop_age_days (int, optional): Days After Sowing (DAS) or Days After Transplanting (DAT)
        farm_size_acres (float, optional): Land holding in acres
        irrigation_available (bool, optional): Irrigation availability flag
        irrigation_type (str, optional): Selected irrigation source/method

    Returns:
        dict: Irrigation intelligence assessment
    """
    # 0. Sanitize Inputs
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])
    m_names = METHOD_DISPLAY_NAMES.get(lang_clean, METHOD_DISPLAY_NAMES["en"])

    crop_clean = crop.strip().lower() if isinstance(crop, str) else ""
    soil_clean = soil_type.strip().lower() if isinstance(soil_type, str) else "black"
    season_clean = season.strip().lower() if isinstance(season, str) else "kharif"
    stage_clean = crop_stage.strip().lower() if isinstance(crop_stage, str) else None

    # Ensure numeric values
    try:
        rainfall = float(rainfall)
        temperature = float(temperature)
        humidity = float(humidity)
    except (ValueError, TypeError):
        rainfall = 0.0
        temperature = 25.0
        humidity = 60.0

    # 1. Resolve Authoritative Crop Irrigation Profile
    profile = CROP_IRRIGATION_PROFILES.get(crop_clean)
    if not profile:
        # Fallback alias mapping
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
        profile = CROP_IRRIGATION_PROFILES.get(target_crop, {})

    # Water Requirement Tier and Total MM
    total_water_min = profile.get("total_water_mm_min", 400)
    total_water_max = profile.get("total_water_mm_max", 550)
    timing_unit = profile.get("timing_unit", "DAS")
    critical_stages = profile.get("critical_stages", [])
    vegetative_excess_warning = profile.get("vegetative_excess_warning", False)
    waterlogging_sensitivity = profile.get("waterlogging_sensitivity", False)

    # 2. Water Stress Detection
    high_t = IRRIGATION_THRESHOLDS.get("high_temp", 35)
    low_r = IRRIGATION_THRESHOLDS.get("low_rainfall", 500)
    high_hum = IRRIGATION_THRESHOLDS.get("high_humidity", 80)
    waterlogging_r = IRRIGATION_THRESHOLDS.get("waterlogging_rainfall", 1200)

    # If rainfall is monthly/event vs annual
    effective_low_r = 60 if rainfall < 200 else low_r
    effective_waterlogging_r = 150 if rainfall < 300 else waterlogging_r

    water_stress = "Low"
    if rainfall < effective_low_r and temperature > high_t:
        water_stress = "High"
    elif rainfall < effective_low_r or temperature > high_t:
        water_stress = "Medium"

    # Weather Result Integration
    if weather_result and isinstance(weather_result, dict):
        weather_drought = weather_result.get("drought_risk", "Low")
        weather_heat = weather_result.get("heat_stress", "Low")
        if weather_drought == "High" or weather_heat == "High":
            water_stress = "High"
        elif (weather_drought == "Moderate" or weather_heat == "Moderate") and water_stress != "High":
            water_stress = "Medium"

    # 3. Over-Irrigation & Waterlogging Risk
    over_irrigation_risk = "Low"
    if rainfall > effective_waterlogging_r or humidity > 85:
        over_irrigation_risk = "High"
    elif (rainfall > 800 and rainfall <= 2000) or humidity > high_hum:
        over_irrigation_risk = "Medium"

    if weather_result and isinstance(weather_result, dict):
        weather_flood = weather_result.get("flood_risk", "Low")
        weather_fungal = weather_result.get("fungal_risk", "Low")
        if weather_flood == "High" or weather_fungal == "High":
            over_irrigation_risk = "High"
        elif (weather_flood == "Moderate" or weather_fungal == "Moderate") and over_irrigation_risk != "High":
            over_irrigation_risk = "Medium"

    # 4. Irrigation Need Resolution
    if over_irrigation_risk == "High" or rainfall > effective_waterlogging_r or not irrigation_available:
        irrigation_need = "Low" if not irrigation_available else "Low"
    else:
        if water_stress == "High":
            irrigation_need = "High"
        elif water_stress == "Medium":
            irrigation_need = "Medium"
        else:
            irrigation_need = "Low"

    # 5. Soil-Type Retention Intervals (AWC Scaling)
    retention_map = profile.get("soil_retention_interval_days", {
        "black": 14, "clayey": 15, "loamy": 10, "red": 8, "sandy": 5
    })
    base_interval_days = retention_map.get(soil_clean, retention_map.get("black", 12))

    if over_irrigation_risk == "High":
        irrigation_frequency = "Suspended (Waterlogged)"
    elif water_stress == "High":
        # Under high heat/stress, reduce interval by ~30%
        adjusted_interval = max(2, int(base_interval_days * 0.7))
        irrigation_frequency = f"Every {adjusted_interval}-{adjusted_interval+2} days"
    elif irrigation_need == "Medium":
        irrigation_frequency = f"Every {base_interval_days-2}-{base_interval_days} days"
    else:
        irrigation_frequency = f"Every {base_interval_days}-{base_interval_days+3} days"

    if rainfall > 1000 and irrigation_frequency != "Suspended (Waterlogged)":
        irrigation_frequency = "Reduced Frequency (Rain-supplemented / As needed)"

    # 6. Preferred Delivery System & Selected Method
    default_preferred = profile.get("preferred_method", "drip_irrigation")
    chosen_method = irrigation_type if irrigation_type else default_preferred
    irrigation_method = chosen_method.replace("_", " ").title()

    # 7. Critical Stage & DAS/DAT Matching
    active_critical_stage = None
    if crop_age_days is not None:
        try:
            age = int(crop_age_days)
            for stg in critical_stages:
                if stg.get("timing_min", 0) <= age <= stg.get("timing_max", 999):
                    active_critical_stage = stg
                    break
        except (ValueError, TypeError):
            pass

    # 8. Water Efficiency & Sustainability Scores
    water_efficiency_score = 100
    if over_irrigation_risk == "High":
        water_efficiency_score -= 15
    elif over_irrigation_risk == "Medium":
        water_efficiency_score -= 8

    if water_stress == "High":
        water_efficiency_score -= 10
    elif water_stress == "Medium":
        water_efficiency_score -= 5

    if chosen_method in ["canal", "diesel_pump"]:
        water_efficiency_score -= 10
    elif chosen_method == "drip_irrigation":
        water_efficiency_score += 5

    water_efficiency_score = max(50, min(100, water_efficiency_score))

    # Sustainability Score
    irrigation_sustainability_score = 90
    if chosen_method == "drip_irrigation":
        irrigation_sustainability_score += 10
    elif chosen_method == "sprinkler":
        irrigation_sustainability_score += 5
    elif chosen_method == "canal":
        irrigation_sustainability_score -= 15

    if soil_clean == "sandy" and chosen_method != "drip_irrigation":
        irrigation_sustainability_score -= 15

    if over_irrigation_risk == "High":
        irrigation_sustainability_score -= 15

    irrigation_sustainability_score = max(30, min(100, int(irrigation_sustainability_score)))

    # Drought Resilience
    crop_drought_tol = CROP_REQUIREMENTS.get(crop_clean, {}).get("drought_tolerance", "medium")
    drought_res_base = {
        "very_high": 90, "high": 80, "medium": 65, "low": 45, "very_low": 25
    }.get(crop_drought_tol, 65)

    if soil_clean in ["black", "clayey"]:
        drought_res_base += 10
    elif soil_clean == "sandy":
        drought_res_base -= 15

    drought_resilience_score = max(10, min(100, int(drought_res_base)))
    drought_resilience = "High" if drought_resilience_score >= 80 else ("Medium" if drought_resilience_score >= 50 else "Low")

    # Estimated Water Requirement Tier
    if total_water_max >= 700:
        estimated_water_requirement = "Very High"
    elif total_water_max >= 500:
        estimated_water_requirement = "High"
    elif total_water_max >= 350:
        estimated_water_requirement = "Medium"
    else:
        estimated_water_requirement = "Low"

    # 9. Smart Advisories & Recommended Actions
    advisories = []
    actions = []

    # Stress & Overwatering
    if water_stress == "High":
        advisories.append(t["heat_stress"])
        advisories.append(t["drought_mulch"])
        actions.append(t["act_mulch"])
        actions.append(t["act_cooler_hours"])
    elif water_stress == "Medium":
        advisories.append(t["drought_mulch"])
        actions.append(t["act_mulch"])

    if over_irrigation_risk == "High":
        advisories.append(t["high_over_irrigation"])
        actions.append(t["act_drainage"])
    elif over_irrigation_risk == "Medium":
        advisories.append(t["mod_over_irrigation"])
        actions.append(t["act_monitor"])
        actions.append(t["act_reduce"])

    # Soil-specific advice
    if soil_clean in ["black", "clayey"]:
        advisories.append(t["clayey_freq"])
        advisories.append(t["clayey_drainage"])
    elif soil_clean == "sandy":
        advisories.append(t["sandy_freq"])
        advisories.append(t["sandy_drip"])
        actions.append(t["act_drip"])

    # Crop Specific Sensitivity Warnings
    if vegetative_excess_warning:
        advisories.append(t["bengal_gram_veg_warning"])
    if waterlogging_sensitivity:
        advisories.append(t["soybean_waterlog_warning"])
        actions.append(t["act_drainage"])

    # Active Critical Stage Alert
    if active_critical_stage:
        stg_name = active_critical_stage.get("name", "")
        t_type = active_critical_stage.get("timing_type", "DAS")
        t_min = active_critical_stage.get("timing_min", "")
        t_max = active_critical_stage.get("timing_max", "")
        timing_str = f"{t_min}-{t_max} {t_type}"
        advisories.append(t["stage_critical_alert"].format(stage_name=stg_name, timing=timing_str))
        actions.append(t["act_critical_stage"].format(stage_name=stg_name))

    # Preferred Method
    localized_crop = get_localized_crop(crop_clean, lang_clean)
    method_name = m_names.get(chosen_method, chosen_method.replace("_", " ").title())
    advisories.append(t["crop_preferred"].format(crop=localized_crop, method=method_name))

    # Water Conservation
    if rainfall < 500:
        advisories.append(t["water_conservation_mulch"])
        actions.append(t["act_mulch"])
    advisories.append(t["water_conservation_drip"])
    actions.append(t["act_drip"])

    # General Fallbacks
    if not advisories:
        advisories.append(t["general_efficiency"])
    if not actions:
        actions.append(t["act_monitor"])

    # Deduplicate lists keeping order
    seen_adv = set()
    irrigation_advisory = [x for x in advisories if not (x in seen_adv or seen_adv.add(x))]
    seen_act = set()
    recommended_actions = [x for x in actions if not (x in seen_act or seen_act.add(x))]

    return {
        "irrigation_need": irrigation_need,
        "irrigation_frequency": irrigation_frequency,
        "water_stress": water_stress,
        "over_irrigation_risk": over_irrigation_risk,
        "irrigation_method": irrigation_method,
        "water_efficiency_score": int(water_efficiency_score),
        "irrigation_sustainability_score": int(irrigation_sustainability_score),
        "drought_resilience": drought_resilience,
        "drought_resilience_score": int(drought_resilience_score),
        "estimated_water_requirement": estimated_water_requirement,
        "irrigation_advisory": irrigation_advisory,
        "recommended_actions": recommended_actions,
        
        # UAS Dharwad Stage 8 Agronomic Output
        "irrigation_specs": {
            "regime": profile.get("regime", "Rainfed / Supplemental"),
            "total_water_mm_min": total_water_min,
            "total_water_mm_max": total_water_max,
            "timing_unit": timing_unit,
            "critical_stages": critical_stages,
            "active_critical_stage": active_critical_stage,
            "recommended_interval_days": base_interval_days,
            "preferred_method": default_preferred,
            "selected_method": chosen_method,
        }
    }
