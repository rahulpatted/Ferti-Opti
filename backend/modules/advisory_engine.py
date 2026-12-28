"""
Advisory Engine - Provides smart farming recommendations
"""

from backend.utils.helpers import get_translated
from backend.config.settings import CROP_REQUIREMENTS


def generate_soil_advisory(soil_n, soil_p, soil_k, soil_ph, lang='en'):
    """
    Generate soil-based advisory
    
    Args:
        soil_n: Nitrogen level
        soil_p: Phosphorus level
        soil_k: Potassium level
        soil_ph: Soil pH
        lang: Language code
        
    Returns:
        list: Advisory messages
    """
    advisory = []
    
    # pH advisory
    if soil_ph < 5.5:
        advisory.append(get_translated("phHighlyAcidic", lang, ph=soil_ph))
    elif soil_ph > 8.0:
        advisory.append(get_translated("phHighlyAlkaline", lang, ph=soil_ph))
    else:
        advisory.append(get_translated("phOptimal", lang, ph=soil_ph))
    
    # Nutrient advisory
    if soil_n < 40:
        advisory.append(get_translated("lowN", lang))
    
    if soil_p < 30:
        advisory.append(get_translated("lowP", lang))
    
    if soil_k < 30:
        advisory.append(get_translated("lowK", lang))
    
    return advisory


def generate_crop_specific_advisory(crop, soil_n, soil_p, soil_k, soil_ph, lang='en'):
    """
    Generate crop-specific advisory
    
    Args:
        crop: Crop name
        soil_n: Nitrogen level
        soil_p: Phosphorus level
        soil_k: Potassium level
        soil_ph: Soil pH
        lang: Language code
        
    Returns:
        dict: Crop-specific recommendations
    """
    crop = crop.lower()
    if crop not in CROP_REQUIREMENTS:
        return {"error": "Crop not found"}
    
    req = CROP_REQUIREMENTS[crop]
    advisory = {
        "crop": crop,
        "recommendations": []
    }
    
    # Check nitrogen
    if soil_n < req['N']:
        advisory["recommendations"].append(f"Nitrogen is {req['N'] - soil_n} kg/ha below optimal for {crop}")
    
    # Check phosphorus
    if soil_p < req['P']:
        advisory["recommendations"].append(f"Phosphorus is {req['P'] - soil_p} kg/ha below optimal for {crop}")
    
    # Check potassium
    if soil_k < req['K']:
        advisory["recommendations"].append(f"Potassium is {req['K'] - soil_k} kg/ha below optimal for {crop}")
    
    # Check pH
    if abs(soil_ph - req['pH_center']) > 1.0:
        advisory["recommendations"].append(f"Soil pH ({soil_ph}) deviates from optimal ({req['pH_center']}) for {crop}")
    
    return advisory


def generate_seasonal_advisory(season, crop, lang='en'):
    """
    Generate seasonal planting advisory
    
    Args:
        season: Season name
        crop: Crop name
        lang: Language code
        
    Returns:
        dict: Seasonal recommendations
    """
    crop = crop.lower()
    if crop not in CROP_REQUIREMENTS:
        return {"error": "Crop not found"}
    
    req = CROP_REQUIREMENTS[crop]
    season = season.lower()
    
    advisory = {
        "season": season,
        "crop": crop,
        "suitable": season in req['season']
    }
    
    if not advisory['suitable']:
        advisory['message'] = f"{crop} is best grown in {', '.join(req['season'])} season"
    else:
        advisory['message'] = f"{crop} is suitable for {season} season"
    
    return advisory


def generate_combined_advisory(soil_n, soil_p, soil_k, soil_ph, weather_result, crop=None, lang='en'):
    """
    Generate combined soil + climate/weather advisories.
    
    Args:
        soil_n: Nitrogen level
        soil_p: Phosphorus level
        soil_k: Potassium level
        soil_ph: Soil pH
        weather_result: Weather intelligence report dictionary
        crop: Target crop name (optional)
        lang: Language code
        
    Returns:
        list: Combined advisory recommendations
    """
    advisory = []
    
    # 1. Base Soil Advisories
    soil_advs = generate_soil_advisory(soil_n, soil_p, soil_k, soil_ph, lang)
    advisory.extend(soil_advs)
    
    # 2. Weather Specific Advisories
    if weather_result:
        drought_risk = weather_result.get("drought_risk", "Low")
        flood_risk = weather_result.get("flood_risk", "Low")
        heat_stress = weather_result.get("heat_stress", "Low")
        fungal_risk = weather_result.get("fungal_risk", "Low")
        
        # Drought risk logic
        if drought_risk == "High":
            if lang == "hi":
                advisory.append("मिट्टी में नमी संरक्षण तकनीकों का उपयोग करें।")
            elif lang == "kn":
                advisory.append("ಮಣ್ಣಿನ ತೇವಾಂಶ ಸಂರಕ್ಷಣಾ ವಿಧಾನಗಳನ್ನು ಬಳಸಿ.")
            else:
                advisory.append("Use moisture conservation techniques.")
        elif drought_risk == "Moderate":
            if lang == "hi":
                advisory.append("हल्की और बार-बार सिंचाई का समय निर्धारित करें।")
            elif lang == "kn":
                advisory.append("ಹಗುರವಾದ ಮತ್ತು ಆಗಾಗ್ಗೆ ನೀರಾವರಿ ನೀಡಿ.")
            else:
                advisory.append("Schedule light and frequent irrigation to conserve moisture.")
                
        # Flood risk logic
        if flood_risk == "High":
            if lang == "hi":
                advisory.append("जलभराव से बचने के लिए तुरंत जल निकासी नालियों को साफ करें।")
            elif lang == "kn":
                advisory.append("ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಲು ತಕ್ಷಣ ಕಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.")
            else:
                advisory.append("Clear drainage channels immediately to prevent waterlogging.")
                
        # Heat stress logic
        if heat_stress == "High":
            if lang == "hi":
                advisory.append("गर्मी के तनाव को कम करने के लिए शाम या सुबह के समय सिंचाई करें।")
            elif lang == "kn":
                advisory.append("ಬಿಸಿಲಿನ ಒತ್ತಡ ತಗ್ಗಿಸಲು ಸಂಜೆ ಅಥವಾ ಮುಂಜಾನೆ ನೀರಾವರಿ ನೀಡಿ.")
            else:
                advisory.append("Irrigate in evening or early morning to mitigate thermal stress.")
                
        # Fungal risk logic
        if fungal_risk == "High":
            if lang == "hi":
                advisory.append("कवक के प्रसार को नियंत्रित करने के लिए निवारक जैव-कवकनाशी लगाएं।")
            elif lang == "kn":
                advisory.append("ಶಿಲೀಂಧ್ರ ಹರಡುವಿಕೆಯನ್ನು ತಡೆಯಲು ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕಗಳನ್ನು ಬಳಸಿ.")
            else:
                advisory.append("Apply preventive bio-fungicides to control fungal spread.")
                
        # Append general weather advisories
        weather_advs = weather_result.get("weather_advisory", [])
        for adv in weather_advs:
            if adv not in advisory:
                advisory.append(adv)
                
    return advisory


# Multi-lingual translations for integrated advisories
INTEGRATED_TRANSLATIONS = {
    "en": {
        "drought_action": "Use moisture conservation techniques.",
        "onion_fungal_alert": "High fungal disease probability for onion crop.",
        "zinc_soil_adv": "Apply ZnSO4 before sowing.",
        "flood_weather_adv": "Avoid excess irrigation due to high rainfall.",
        "high_risk_crop_adv": "Consider climate-resilient crop alternatives."
    },
    "hi": {
        "drought_action": "नमी संरक्षण तकनीकों का उपयोग करें।",
        "onion_fungal_alert": "प्याज की फसल के लिए फंगल रोग की उच्च संभावना।",
        "zinc_soil_adv": "बुआई से पहले ZnSO4 (जिंक सल्फेट) डालें।",
        "flood_weather_adv": "अत्यधिक वर्षा के कारण अतिरिक्त सिंचाई से बचें।",
        "high_risk_crop_adv": "जलवायु-अनुकूल वैकल्पिक फसलों पर विचार करें।"
    },
    "kn": {
        "drought_action": "ಮಣ್ಣಿನ ತೇವಾಂಶ ಸಂರಕ್ಷಣಾ ವಿಧಾನಗಳನ್ನು ಬಳಸಿ.",
        "onion_fungal_alert": "ಈರುಳ್ಳಿ ಬೆಳೆಗೆ ಶಿಲೀಂಧ್ರ ರೋಗ ಬರುವ ಹೆಚ್ಚಿನ ಸಾಧ್ಯತೆಯಿದೆ.",
        "zinc_soil_adv": "ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ (ZnSO4) ಅನ್ವಯಿಸಿ.",
        "flood_weather_adv": "ಅತಿಯಾದ ಮಳೆಯಿಂದಾಗಿ ಹೆಚ್ಚಿನ ನೀರಾವರಿ ನೀಡುವುದನ್ನು ತಪ್ಪಿಸಿ.",
        "high_risk_crop_adv": "ಹವಾಮಾನ ಬದಲಾವಣೆಯನ್ನು ತಡೆದುಕೊಳ್ಳುವ ಪರ್ಯಾಯ ಬೆಳೆಗಳನ್ನು ಪರಿಗಣಿಸಿ."
    }
}


def generate_integrated_advisory(soil_result, weather_result, crop_result, lang='en'):
    """
    Combines Soil, Weather, and Crop Recommendation results to produce a unified,
    contextual advisory report and decision explanation layer.

    Args:
        soil_result (dict): Output from analyze_soil()
        weather_result (dict): Output from analyze_weather_intelligence()
        crop_result (dict): Output from recommend_crop()
        lang (str): Language code ('en', 'hi', 'kn')

    Returns:
        dict: Categorized advisory arrays: soil, weather, crop, risk alerts, actions
    """
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    trans = INTEGRATED_TRANSLATIONS.get(lang_clean, INTEGRATED_TRANSLATIONS["en"])

    soil_adv = []
    weather_adv = []
    crop_adv = []
    risk_alerts = []
    rec_actions = []

    # 1. Base inputs from soil_result
    if soil_result:
        soil_adv.extend(soil_result.get("soil_improvement_advisory", []))

    # 2. Base inputs from weather_result
    if weather_result:
        weather_adv.extend(weather_result.get("weather_advisory", []))
        risk_alerts.extend(weather_result.get("priority_alerts", []))
        rec_actions.extend(weather_result.get("recommended_actions", []))

    # 3. Base inputs from crop_result
    if crop_result:
        c_adv = crop_result.get("advisory", "")
        if c_adv:
            for part in c_adv.split("|"):
                part_clean = part.strip()
                if part_clean:
                    crop_adv.append(part_clean)

    # Integrated Rule 1: Drought Advisory
    if weather_result and weather_result.get("drought_risk") == "High":
        action_msg = trans["drought_action"]
        if action_msg not in rec_actions:
            rec_actions.append(action_msg)

    # Integrated Rule 2: High Humidity + Onion Crop Fungal Alert
    if weather_result and crop_result:
        is_onion = crop_result.get("recommended_crop", "").lower().strip() == "onion"
        is_high_fungal = weather_result.get("fungal_risk") == "High"
        if is_onion and is_high_fungal:
            fungal_msg = trans["onion_fungal_alert"]
            if fungal_msg not in risk_alerts:
                risk_alerts.append(fungal_msg)

    # Integrated Rule 3: High pH or Zinc Deficiency
    if soil_result:
        micro_risk = soil_result.get("micronutrient_risk", [])
        is_zinc_def = False
        if isinstance(micro_risk, list):
            is_zinc_def = any("zinc" in item.lower() for item in micro_risk)
        elif isinstance(micro_risk, str):
            is_zinc_def = "zinc" in micro_risk.lower()

        if is_zinc_def or soil_result.get("micronutrient_score", 100) < 80 or soil_result.get("micronutrient_risk") == "High":
            zinc_msg = trans["zinc_soil_adv"]
            if zinc_msg not in soil_adv:
                soil_adv.append(zinc_msg)

    # Integrated Rule 4: Flood Risk Irrigation Restriction
    if weather_result and weather_result.get("flood_risk") == "High":
        flood_msg = trans["flood_weather_adv"]
        if flood_msg not in weather_adv:
            weather_adv.append(flood_msg)

    # Integrated Rule 5: Climate-Aware Crop Alternative Advisory
    if crop_result and crop_result.get("risk_level", "").lower().startswith("high"):
        risk_crop_msg = trans["high_risk_crop_adv"]
        if risk_crop_msg not in crop_adv:
            crop_adv.append(risk_crop_msg)

    # Deduplicate lists preserving order
    def _dedup(lst):
        seen = set()
        return [x for x in lst if not (x in seen or seen.add(x))]

    return {
        "soil_advisory": _dedup(soil_adv),
        "weather_advisory": _dedup(weather_adv),
        "crop_advisory": _dedup(crop_adv),
        "risk_alerts": _dedup(risk_alerts),
        "recommended_actions": _dedup(rec_actions)
    }

