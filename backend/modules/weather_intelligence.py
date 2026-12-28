"""
⛅ Agro-Climate Intelligence Engine
backend/modules/weather_intelligence.py

Analyzes rainfall, temperature, and humidity to generate weather suitability scores,
climate risk categories, dynamic advisories, and recommended actions.
"""

from backend.config.settings import WEATHER_THRESHOLDS, CROP_WEATHER_PROFILES


# Multi-lingual translations for dynamic advisories and recommended actions
TRANSLATIONS = {
    "en": {
        "drought_high": "Drought conditions detected due to extremely low rainfall ({rainfall} mm).",
        "drought_mod": "Low rainfall detected ({rainfall} mm). Soil moisture conservation is critical.",
        "flood_high": "Critical flood risk detected due to torrential rainfall ({rainfall} mm).",
        "flood_mod": "Excessive rainfall detected ({rainfall} mm), which may cause waterlogging.",
        "heat_high": "Extreme heat stress ({temperature}°C) detected. High risk of crop dehydration.",
        "heat_mod": "High temperature stress ({temperature}°C) detected.",
        "cold_high": "Severe cold stress ({temperature}°C) detected. Growth might be halted.",
        "cold_mod": "Low temperature conditions ({temperature}°C) may slow down vegetative growth.",
        "fungal_high": "High humidity ({humidity}%) detected. Fungal disease multiplication risk is elevated.",
        "fungal_mod": "Moderate humidity ({humidity}%) detected. Monitor crop foliage for early spots.",
        "pest_high": "Warm and humid weather ({temperature}°C, {humidity}%) increases sucking pest probability.",
        "delayed_monsoon": "Delayed monsoon or prolonged dry spell indicators present.",
        "heatwave": "Heatwave conditions detected. Constant root hydration required.",
        "sowing_optimal": "Optimal climate conditions for crop sowing and germination.",
        
        # Recommended actions
        "act_drought": "Adopt drip irrigation and use plastic/organic mulching to retain soil moisture.",
        "act_low_rain": "Schedule light, frequent irrigations and implement soil moisture conservation.",
        "act_flood": "Clear drainage channels immediately to prevent root rot and waterlogging.",
        "act_heat": "Irrigate crop in evening or early morning hours to mitigate thermal stress.",
        "act_cold": "Apply light night irrigation to help regulate root-zone temperatures.",
        "act_fungal": "Apply preventive bio-fungicides and avoid overhead sprinkler systems.",
        "act_pest": "Install yellow sticky traps and inspect leaf undersides for pests.",
        "act_delayed": "Consider dry sowing or short-duration drought-resistant crop varieties.",
        "act_sowing": "Ensure seed beds are properly prepared to leverage current soil moisture."
    },
    "hi": {
        "drought_high": "अत्यधिक कम वर्षा ({rainfall} मिमी) के कारण सूखे की स्थिति देखी गई है।",
        "drought_mod": "कम वर्षा ({rainfall} मिमी) दर्ज की गई। मिट्टी में नमी का संरक्षण महत्वपूर्ण है।",
        "flood_high": "मूसलाधार बारिश ({rainfall} मिमी) के कारण गंभीर बाढ़ का खतरा पाया गया है।",
        "flood_mod": "अत्यधिक वर्षा ({rainfall} मिमी) दर्ज की गई, जिससे जलभराव हो सकता है।",
        "heat_high": "अत्यधिक गर्मी का तनाव ({temperature}°C) पाया गया। फसल के निर्जलीकरण का उच्च जोखिम।",
        "heat_mod": "उच्च तापमान तनाव ({temperature}°C) दर्ज किया गया है।",
        "cold_high": "अत्यधिक ठंड का तनाव ({temperature}°C) पाया गया। विकास रुक सकता है।",
        "cold_mod": "कम तापमान की स्थिति ({temperature}°C) पौधों की वृद्धि को धीमा कर सकती है।",
        "fungal_high": "उच्च आर्द्रता ({humidity}%) दर्ज की गई। फंगल रोग फैलने का जोखिम अधिक है।",
        "fungal_mod": "मध्यम आर्द्रता ({humidity}%) दर्ज। शुरुआती धब्बों के लिए पत्तियों की निगरानी करें।",
        "pest_high": "गर्म और आर्द्र मौसम ({temperature}°C, {humidity}%) चूसने वाले कीटों के बढ़ने की संभावना को बढ़ाता है।",
        "delayed_monsoon": "मानसून में देरी या लंबे समय तक शुष्क मौसम के संकेत मौजूद हैं।",
        "heatwave": "लू (हीटवेव) की स्थिति पाई गई। जड़ों को निरंतर नमी प्रदान करें।",
        "sowing_optimal": "फसल बोने और अंकुरण के लिए अनुकूलतम जलवायु परिस्थितियां हैं।",
        
        # Recommended actions
        "act_drought": "ड्रिप सिंचाई अपनाएं और नमी बनाए रखने के लिए मल्चिंग का उपयोग करें।",
        "act_low_rain": "हल्की और बार-बार सिंचाई का समय निर्धारित करें और नमी संरक्षण तकनीकों का उपयोग करें।",
        "act_flood": "जड़ सड़न और जलभराव से बचने के लिए जल निकासी नालियों को तुरंत साफ करें।",
        "act_heat": "गर्मी के तनाव को कम करने के लिए शाम या सुबह के समय सिंचाई करें।",
        "act_cold": "मिट्टी का तापमान बनाए रखने में मदद के लिए रात में हल्की सिंचाई करें।",
        "act_fungal": "निवारक जैव-कवकनाशी लगाएं और स्प्रिंकलर सिंचाई से बचें।",
        "act_pest": "पीले चिपचिपे जाल लगाएं और पत्तियों के निचले हिस्सों की जांच करें।",
        "act_delayed": "सूखी बुआई या कम अवधि वाली सूखा-प्रतिरोधी किस्मों पर विचार करें।",
        "act_sowing": "वर्तमान मिट्टी की नमी का लाभ उठाने के लिए क्यारियों को अच्छी तरह तैयार करें।"
    },
    "kn": {
        "drought_high": "ಅತ್ಯಂತ ಕಡಿಮೆ ಮಳೆಯಿಂದಾಗಿ ({rainfall} ಮಿಮೀ) ಬರಗಾಲದ ಪರಿಸ್ಥಿತಿ ಕಂಡುಬಂದಿದೆ.",
        "drought_mod": "ಕಡಿಮೆ ಮಳೆ ಕಂಡುಬಂದಿದೆ ({rainfall} ಮಿಮೀ). ಮಣ್ಣಿನಲ್ಲಿ ತೇವಾಂಶ ಸಂರಕ್ಷಣೆ ಅತ್ಯಗತ್ಯ.",
        "flood_high": "ಅತಿಯಾದ ಮಳೆಯಿಂದಾಗಿ ({rainfall} ಮಿಮೀ) ಪ್ರವಾಹದ ತೀವ್ರ ಅಪಾಯವಿದೆ.",
        "flood_mod": "ಅತಿಯಾದ ಮಳೆ ಕಂಡುಬಂದಿದೆ ({rainfall} ಮಿಮೀ), ಇದರಿಂದ ನೀರು ನಿಲ್ಲಬಹುದು.",
        "heat_high": "ಅತಿಯಾದ ಬಿಸಿಲಿನ ಒತ್ತಡ ({temperature}°C) ಕಂಡುಬಂದಿದೆ. ಬೆಳೆ ಒಣಗುವ ತೀವ್ರ ಅಪಾಯವಿದೆ.",
        "heat_mod": "ಹೆಚ್ಚಿನ ತಾಪಮಾನದ ಒತ್ತಡ ({temperature}°C) ಕಂಡುಬಂದಿದೆ.",
        "cold_high": "ಅತಿಯಾದ ಚಳಿಯ ಒತ್ತಡ ({temperature}°C) ಕಂಡುಬಂದಿದೆ. ಬೆಳವಣಿಗೆ ಸ್ಥಗಿತಗೊಳ್ಳಬಹುದು.",
        "cold_mod": "ಕಡಿಮೆ ತಾಪಮಾನದ ಪರಿಸ್ಥಿತಿಗಳು ({temperature}°C) ಸಸ್ಯಗಳ ಬೆಳವಣಿಗೆಯನ್ನು ನಿಧಾನಗೊಳಿಸಬಹುದು.",
        "fungal_high": "ಹೆಚ್ಚಿನ ತೇವಾಂಶದಿಂದಾಗಿ ({humidity}%) ಶಿಲೀಂಧ್ರ ರೋಗಗಳ ಹರಡುವಿಕೆಯ ತೀವ್ರ ಅಪಾಯವಿದೆ.",
        "fungal_mod": "ಮಧ್ಯಮ ತೇವಾಂಶ ({humidity}%) ಕಂಡುಬಂದಿದೆ. ಎಲೆಗಳ ಚುಕ್ಕೆ ರೋಗಕ್ಕಾಗಿ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ.",
        "pest_high": "ಬೆಚ್ಚಗಿನ ಮತ್ತು ಆರ್ದ್ರ ಹವಾಮಾನ ({temperature}°C, {humidity}%) ಕೀಟಗಳ ಹರಡುವಿಕೆಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ.",
        "delayed_monsoon": "ಮುಂಗಾರು ವಿಳಂಬ ಅಥವಾ ಒಣ ಹವೆಯ ಮುನ್ಸೂಚನೆಗಳು ಕಂಡುಬಂದಿವೆ.",
        "heatwave": "ಬಿಸಿಗಾಳಿ ಪರಿಸ್ಥಿತಿಗಳು ಕಂಡುಬಂದಿವೆ. ಬೇರಿನ ವಲಯದಲ್ಲಿ ನಿರಂತರ ತೇವಾಂಶ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
        "sowing_optimal": "ಬೆಳೆ ಬಿತ್ತನೆ ಮತ್ತು ಮೊಳಕೆಯೊಡೆಯಲು ಉತ್ತಮ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳಿವೆ.",
        
        # Recommended actions
        "act_drought": "ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿ ಅಳವಡಿಸಿ ಮತ್ತು ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲು ಮಲ್ಚಿಂಗ್ ಬಳಸಿ.",
        "act_low_rain": "ಹಗುರವಾದ ಮತ್ತು ಆಗಾಗ್ಗೆ ನೀರಾವರಿ ನೀಡಿ ಹಾಗೂ ತೇವಾಂಶ ಸಂರಕ್ಷಣೆ ಮಾಡಿ.",
        "act_flood": "ಬೇರು ಕೊಳೆಯುವುದನ್ನು ತಪ್ಪಿಸಲು ಹೊಲದಿಂದ ನೀರು ಹೊರಹೋಗಲು ತಕ್ಷಣ ಕಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
        "act_heat": "ಬಿಸಿಲಿನ ಒತ್ತಡವನ್ನು ತಗ್ಗಿಸಲು ಸಂಜೆ ಅಥವಾ ಬೆಳಗಿನ ಜಾವದಲ್ಲಿ ನೀರಾವರಿ ನೀಡಿ.",
        "act_cold": "ಮಣ್ಣಿನ ತಾಪಮಾನ ಕಾಪಾಡಿಕೊಳ್ಳಲು ರಾತ್ರಿಯ ಸಮಯದಲ್ಲಿ ಹಗುರವಾದ ನೀರಾವರಿ ನೀಡಿ.",
        "act_fungal": "ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕಗಳನ್ನು ಬಳಸಿ ಮತ್ತು ಸ್ಪ್ರಿಂಕ್ಲರ್ ನೀರಾವರಿ ತಪ್ಪಿಸಿ.",
        "act_pest": "ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ ಮತ್ತು ಎಲೆಗಳ ಕೆಳಭಾಗವನ್ನು ಪರೀಕ್ಷಿಸಿ.",
        "act_delayed": "ಒಣ ಬಿತ್ತನೆ ಅಥವಾ ಕಡಿಮೆ ಅವಧಿಯ ಬರ ನಿರೋಧಕ ತಳಿಗಳನ್ನು ಪರಿಗಣಿಸಿ.",
        "act_sowing": "ಪ್ರಸ್ತುತ ಮಣ್ಣಿನ ತೇವಾಂಶದ ಪ್ರಯೋಜನ ಪಡೆಯಲು ಬಿತ್ತನೆ ಮಡಿಗಳನ್ನು ಸರಿಯಾಗಿ ಸಿದ್ಧಪಡಿಸಿ."
    }
}


def analyze_weather_intelligence(
    rainfall,
    temperature,
    humidity,
    crop=None,
    season=None,
    lang='en'
):
    """
    Analyzes raw climate parameters to resolve stresses, risks, score, and advisories.

    Args:
        rainfall (float): Rainfall level in mm
        temperature (float): Temperature in °C
        humidity (float): Relative humidity in %
        crop (str, optional): Target crop name
        season (str, optional): Farming season
        lang (str): Language code ('en', 'hi', 'kn')

    Returns:
        dict: Weather intelligence report
    """
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    dict_trans = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])

    # Resolve Crop weather thresholds
    crop_clean = crop.strip().lower() if isinstance(crop, str) else None
    
    # Defaults
    optimal_temp_min = 20
    optimal_temp_max = 35
    optimal_humidity_min = 50
    optimal_humidity_max = 70
    rainfall_min = 500
    rainfall_max = 1200

    if crop_clean:
        profile = CROP_WEATHER_PROFILES.get(crop_clean, {})
        optimal_temp_min = profile.get("optimal_temp_min", optimal_temp_min)
        optimal_temp_max = profile.get("optimal_temp_max", optimal_temp_max)
        optimal_humidity_min = profile.get("optimal_humidity_min", optimal_humidity_min)
        optimal_humidity_max = profile.get("optimal_humidity_max", optimal_humidity_max)
        rainfall_min = profile.get("rainfall_min", rainfall_min)
        rainfall_max = profile.get("rainfall_max", rainfall_max)

    # 1. Rainfall Intelligence & Stresses
    drought_thresh = WEATHER_THRESHOLDS["drought_rainfall"]
    low_rain_thresh = WEATHER_THRESHOLDS["low_rainfall"]
    high_rain_thresh = WEATHER_THRESHOLDS["high_rainfall"]
    flood_thresh = WEATHER_THRESHOLDS["flood_rainfall"]

    if rainfall < drought_thresh:
        drought_risk = "High"
    elif rainfall < low_rain_thresh:
        drought_risk = "Moderate"
    else:
        drought_risk = "Low"

    if rainfall > flood_thresh:
        flood_risk = "High"
    elif rainfall > high_rain_thresh:
        flood_risk = "Moderate"
    else:
        flood_risk = "Low"

    # 2. Temperature Intelligence & Stresses
    heat_thresh = WEATHER_THRESHOLDS["heat_temperature"]
    cold_thresh = WEATHER_THRESHOLDS["cold_temperature"]
    if temperature >= heat_thresh:
        heat_stress = "High"
    elif temperature > optimal_temp_max:
        heat_stress = "Moderate"
    else:
        heat_stress = "Low"

    severe_cold_thresh = min(cold_thresh, optimal_temp_min - 5) if crop_clean else cold_thresh
    if temperature < severe_cold_thresh:
        cold_stress = "High"
    elif temperature < optimal_temp_min:
        cold_stress = "Moderate"
    else:
        cold_stress = "Low"

    # 3. Humidity Intelligence & Risks
    high_hum_thresh = WEATHER_THRESHOLDS["high_humidity"]
    if humidity >= high_hum_thresh:
        fungal_risk = "High"
    elif humidity > 70:
        fungal_risk = "Moderate"
    else:
        fungal_risk = "Low"

    pest_prob = "Low"
    if humidity > 70 and temperature > 30:
        pest_prob = "High"
    elif humidity > 60 or temperature > 25:
        pest_prob = "Moderate"

    # 4. Suitability Score Calculation (out of 100)
    # Rainfall suitability penalty
    rainfall_penalty = 0
    if rainfall < rainfall_min:
        rainfall_penalty = min(40, ((rainfall_min - rainfall) / rainfall_min) * 50)
    elif rainfall > rainfall_max:
        rainfall_penalty = min(40, ((rainfall - rainfall_max) / rainfall_max) * 40)

    # Temperature suitability penalty
    temp_penalty = 0
    if temperature < optimal_temp_min:
        temp_penalty = min(30, (optimal_temp_min - temperature) * 3)
    elif temperature > optimal_temp_max:
        temp_penalty = min(30, (temperature - optimal_temp_max) * 3.5)

    # Humidity suitability penalty
    hum_penalty = 0
    if humidity < optimal_humidity_min:
        hum_penalty = min(30, (optimal_humidity_min - humidity) * 1)
    elif humidity > optimal_humidity_max:
        hum_penalty = min(30, (humidity - optimal_humidity_max) * 1)

    weather_score = max(10, min(100, round(100 - (rainfall_penalty + temp_penalty + hum_penalty))))

    # 5. Climate Risk Classification
    risk_list = [drought_risk, flood_risk, heat_stress, cold_stress, fungal_risk]
    if "High" in risk_list:
        climate_risk = "High"
    elif "Moderate" in risk_list:
        climate_risk = "Moderate"
    else:
        climate_risk = "Low"

    # 6 & 7. Dynamic Advisories & Recommended Actions
    weather_advisory = []
    recommended_actions = []

    # Dynamic Rainfall logic
    if drought_risk == "High":
        weather_advisory.append(dict_trans["drought_high"].format(rainfall=rainfall))
        recommended_actions.append(dict_trans["act_drought"])
    elif drought_risk == "Moderate":
        weather_advisory.append(dict_trans["drought_mod"].format(rainfall=rainfall))
        recommended_actions.append(dict_trans["act_low_rain"])

    if flood_risk == "High":
        weather_advisory.append(dict_trans["flood_high"].format(rainfall=rainfall))
        recommended_actions.append(dict_trans["act_flood"])
    elif flood_risk == "Moderate":
        weather_advisory.append(dict_trans["flood_mod"].format(rainfall=rainfall))
        recommended_actions.append(dict_trans["act_flood"])

    # Dynamic Temperature logic
    if heat_stress == "High":
        weather_advisory.append(dict_trans["heat_high"].format(temperature=temperature))
        recommended_actions.append(dict_trans["act_heat"])
    elif heat_stress == "Moderate":
        weather_advisory.append(dict_trans["heat_mod"].format(temperature=temperature))
        recommended_actions.append(dict_trans["act_heat"])

    if cold_stress == "High":
        weather_advisory.append(dict_trans["cold_high"].format(temperature=temperature))
        recommended_actions.append(dict_trans["act_cold"])
    elif cold_stress == "Moderate":
        weather_advisory.append(dict_trans["cold_mod"].format(temperature=temperature))
        recommended_actions.append(dict_trans["act_cold"])

    # Dynamic Humidity & Fungal logic
    if fungal_risk == "High":
        weather_advisory.append(dict_trans["fungal_high"].format(humidity=humidity))
        recommended_actions.append(dict_trans["act_fungal"])
    elif fungal_risk == "Moderate":
        weather_advisory.append(dict_trans["fungal_mod"].format(humidity=humidity))

    if pest_prob == "High":
        weather_advisory.append(dict_trans["pest_high"].format(temperature=temperature, humidity=humidity))
        recommended_actions.append(dict_trans["act_pest"])

    # Seasonal Intelligence
    season_clean = season.strip().lower() if isinstance(season, str) else ""
    if season_clean == "kharif":
        # Kharif is monsoon season. If rainfall is low, indicate delayed monsoon
        if rainfall < low_rain_thresh:
            weather_advisory.append(dict_trans["delayed_monsoon"])
            recommended_actions.append(dict_trans["act_delayed"])
        elif 600 <= rainfall <= 1200 and 22 <= temperature <= 35:
            weather_advisory.append(dict_trans["sowing_optimal"])
            recommended_actions.append(dict_trans["act_sowing"])
    elif season_clean == "rabi":
        # Rabi is winter crop. If temperature is very high, indicate heatwave
        if temperature > 35:
            weather_advisory.append(dict_trans["heatwave"])
            recommended_actions.append(dict_trans["act_heat"])

    # Add general fallback messages if no specific advisories triggered
    if not weather_advisory:
        if lang_clean == "en":
            weather_advisory.append("Weather indicators are stable for this crop and season.")
            recommended_actions.append("Continue regular crop monitoring and standard field operations.")
        elif lang_clean == "hi":
            weather_advisory.append("इस फसल और मौसम के लिए मौसम के संकेतक स्थिर हैं।")
            recommended_actions.append("नियमित फसल निगरानी और सामान्य कृषि कार्य जारी रखें।")
        elif lang_clean == "kn":
            weather_advisory.append("ಈ ಬೆಳೆ ಮತ್ತು ಹಂಗಾಮಿಗೆ ಹವಾಮಾನ ಸೂಚಕಗಳು ಸ್ಥಿರವಾಗಿವೆ.")
            recommended_actions.append("ನಿಯಮಿತ ಬೆಳೆ ವೀಕ್ಷಣೆ ಮತ್ತು ಸಾಮಾನ್ಯ ಕೃಷಿ ಕಾರ್ಯಗಳನ್ನು ಮುಂದುವರಿಸಿ.")

    # Deduplicate lists keeping order
    seen_adv = set()
    weather_advisory = [x for x in weather_advisory if not (x in seen_adv or seen_adv.add(x))]
    seen_act = set()
    recommended_actions = [x for x in recommended_actions if not (x in seen_act or seen_act.add(x))]

    # Feature 1: Weather Condition Classification Tag
    if weather_score >= 80:
        weather_condition = "Favorable"
    elif weather_score >= 60:
        weather_condition = "Moderate Stress"
    else:
        weather_condition = "High Risk"

    # Feature 2: Priority Alerts (only High-severity risks)
    priority_alerts = []
    if drought_risk == "High":
        priority_alerts.append(dict_trans["drought_high"].format(rainfall=rainfall))
    if flood_risk == "High":
        priority_alerts.append(dict_trans["flood_high"].format(rainfall=rainfall))
    if heat_stress == "High":
        priority_alerts.append(dict_trans["heat_high"].format(temperature=temperature))
    if cold_stress == "High":
        priority_alerts.append(dict_trans["cold_high"].format(temperature=temperature))
    if fungal_risk == "High":
        priority_alerts.append(dict_trans["fungal_high"].format(humidity=humidity))

    # Feature 3: Crop Climate Match
    crop_climate_match = "Unknown"
    if crop_clean:
        temp_ok = optimal_temp_min <= temperature <= optimal_temp_max
        rain_ok = rainfall_min <= rainfall <= rainfall_max
        hum_ok = optimal_humidity_min <= humidity <= optimal_humidity_max
        match_score = sum([temp_ok, rain_ok, hum_ok])  # 0, 1, 2, or 3
        if match_score == 3:
            crop_climate_match = "Highly Suitable"
        elif match_score == 2:
            crop_climate_match = "Moderately Suitable"
        else:
            crop_climate_match = "Unsuitable"

    return {
        "weather_score": int(weather_score),
        "weather_condition": weather_condition,
        "climate_risk": climate_risk,
        "drought_risk": drought_risk,
        "flood_risk": flood_risk,
        "heat_stress": heat_stress,
        "cold_stress": cold_stress,
        "fungal_risk": fungal_risk,
        "pest_probability": pest_prob,
        "crop_climate_match": crop_climate_match,
        "weather_advisory": weather_advisory,
        "priority_alerts": priority_alerts,
        "recommended_actions": recommended_actions
    }
