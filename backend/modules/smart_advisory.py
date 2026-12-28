"""
💡 Agricultural Advisory Intelligence Engine
backend/modules/smart_advisory.py

This module contains a declarative, multi-lingual, and highly extensible
Rules Engine that processes complex combinations of soil, climate, micronutrient,
and economic factors to generate highly context-aware recommendations.

Advisory Categories:
  1. Soil Advisory
  2. Weather Advisory
  3. Crop Advisory
  4. Nutrient Advisory
  5. Irrigation Advisory
  6. Economic Advisory
  7. Risk Alerts
  8. Sustainability Advisory

Priority Actions:
  Compiled critical and high-priority action items across all categories.
"""

from backend.config.settings import CROP_REQUIREMENTS, MARKET_TRENDS
from backend.utils.helpers import get_translated, get_localized_crop


class AdvisoryRule:
    """Represents an advisory rule with dynamic evaluation conditions."""
    def __init__(self, rule_id, category, priority, condition_fn, messages):
        self.rule_id = rule_id
        self.category = category  # e.g., 'soil_advisory', 'weather_advisory', etc.
        self.priority = priority  # 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'
        self.condition_fn = condition_fn
        self.messages = messages  # Dictionary with 'en', 'hi', 'kn' translation templates

    def evaluate(self, ctx):
        """Safely evaluates the rule condition against the context dictionary."""
        try:
            return self.condition_fn(ctx)
        except Exception:
            return False

    def get_message(self, ctx, lang='en'):
        """Formats the localized recommendation string with dynamic context variables."""
        msg_template = self.messages.get(lang, self.messages.get('en', ""))
        if not msg_template:
            return ""

        crop = ctx.get("crop", "")
        crop_name = crop.replace("_", " ").title() if crop else ""
        try:
            localized_crop = get_localized_crop(crop, lang)
            if localized_crop and localized_crop != f"{crop.lower().replace(' ', '_')}":
                crop_name = localized_crop
        except Exception:
            pass

        # Build comprehensive formatting arguments
        format_args = {
            "ph": ctx.get("soil_ph", 7.0),
            "n": ctx.get("soil_n", 0),
            "p": ctx.get("soil_p", 0),
            "k": ctx.get("soil_k", 0),
            "rainfall": ctx.get("rainfall", 0),
            "temperature": ctx.get("temperature", 0.0),
            "humidity": ctx.get("humidity", 0),
            "season": ctx.get("season", "").capitalize(),
            "soil_type": ctx.get("soil_type", "").capitalize(),
            "crop_name": crop_name,
            # Flatten micronutrient values
            "zn": ctx.get("micronutrients", {}).get("Zn", 0.0),
            "fe": ctx.get("micronutrients", {}).get("Fe", 0.0),
            "mn": ctx.get("micronutrients", {}).get("Mn", 0.0),
            "s": ctx.get("micronutrients", {}).get("S", 0.0),
            "b": ctx.get("micronutrients", {}).get("B", 0.0),
            # Flatten economic variables
            "market_price": ctx.get("economic_data", {}).get("market_price", 0.0),
            "msp_price": ctx.get("economic_data", {}).get("msp_price", 0.0),
            "volatility": ctx.get("economic_data", {}).get("volatility", 0.0),
            "demand": ctx.get("economic_data", {}).get("demand", 0.0),
        }

        try:
            return msg_template.format(**format_args)
        except Exception:
            # Fallback to unformatted string if formatting fails
            return msg_template


# ==========================================
# 🌍 SOIL ADVISORY RULES
# ==========================================
SOIL_RULES = [
    AdvisoryRule(
        rule_id="soil_highly_acidic",
        category="soil_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("soil_ph", 7.0) < 5.5,
        messages={
            "en": "Highly acidic soil detected (pH {ph}). Apply agricultural lime to raise soil pH and enhance nutrient availability.",
            "hi": "अत्यधिक अम्लीय मिट्टी (पीएच {ph}) पाई गई। मिट्टी के पीएच को बढ़ाने और पोषक तत्वों की उपलब्धता बढ़ाने के लिए कृषि चूना लगाएं।",
            "kn": "ಹೆಚ್ಚಿನ ಆಮ್ಲೀಯ ಮಣ್ಣು ಕಂಡುಬಂದಿದೆ (ಪಿಹೆಚ್ {ph}). ಮಣ್ಣಿನ ಪಿಹೆಚ್ ಹೆಚ್ಚಿಸಲು ಮತ್ತು ಪೋಷಕಾಂಶಗಳ ಲಭ್ಯತೆಯನ್ನು ಹೆಚ್ಚಿಸಲು ಕೃಷಿ ಸುಣ್ಣವನ್ನು ಅನ್ವಯಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="soil_highly_alkaline",
        category="soil_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("soil_ph", 7.0) > 8.0,
        messages={
            "en": "Highly alkaline soil detected (pH {ph}). Apply organic compost or Gypsum to reduce alkalinity and reclaim soil structure.",
            "hi": "अत्यधिक क्षारीय मिट्टी (पीएच {ph}) पाई गई। क्षारीयता को कम करने और मिट्टी की संरचना को पुनर्जीवित करने के लिए जैविक खाद या जिप्सम लगाएं।",
            "kn": "ಹೆಚ್ಚಿನ ಕ್ಷಾರೀಯ ಮಣ್ಣು ಕಂಡುಬಂದಿದೆ (ಪಿಹೆಚ್ {ph}). ಕ್ಷಾರತೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ಮಣ್ಣಿನ ರಚನೆಯನ್ನು ಸುಧಾರಿಸಲು ಸಾವಯವ ಗೊಬ್ಬರ ಅಥವಾ ಜಿಪ್ಸಮ್ ಅನ್ನು ಅನ್ವಯಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="soil_sandy_retention",
        category="soil_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: c.get("soil_type", "").lower() == "sandy",
        messages={
            "en": "Sandy soil has low water and nutrient retention. Apply organic compost or green manure to improve soil water holding capacity.",
            "hi": "रेतीली मिट्टी में पानी और पोषक तत्वों को रोकने की क्षमता कम होती है। मिट्टी की जल धारण क्षमता में सुधार के लिए जैविक खाद या हरी खाद का प्रयोग करें।",
            "kn": "ಮರಳು ಮಣ್ಣಿನಲ್ಲಿ ನೀರು ಮತ್ತು ಪೋಷಕಾಂಶಗಳನ್ನು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಸಾಮರ್ಥ್ಯ ಕಡಿಮೆ ಇರುತ್ತದೆ. ಮಣ್ಣಿನ ನೀರು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಸಾಮರ್ಥ್ಯವನ್ನು ಸುಧಾರಿಸಲು ಸಾವಯವ ಗೊಬ್ಬರ ಅಥವಾ ಹಸಿರು ಗೊಬ್ಬರವನ್ನು ಅನ್ವಯಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="soil_clayey_drainage",
        category="soil_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: c.get("soil_type", "").lower() == "clayey",
        messages={
            "en": "Clayey soil has slow drainage and is prone to waterlogging. Avoid over-watering and ensure robust surface drainage channels.",
            "hi": "चिकनी मिट्टी में पानी की निकासी धीमी होती है और जलभराव की संभावना होती है। अत्यधिक सिंचाई से बचें और जल निकासी सुनिश्चित करें।",
            "kn": "ಜೇಡಿ ಮಣ್ಣಿನಲ್ಲಿ ನಿಧಾನವಾಗಿ ನೀರು ಹರಿದುಹೋಗುತ್ತದೆ ಮತ್ತು ನೀರು ನಿಲ್ಲುವ ಸಾಧ್ಯತೆ ಇರುತ್ತದೆ. ಅತಿಯಾದ ನೀರಾವರಿಯನ್ನು ತಪ್ಪಿಸಿ ಮತ್ತು ಉತ್ತಮ ನೀರು ಹರಿದುಹೋಗುವ ಚಾನಲ್ಗಳನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ."
        }
    ),
]

# ==========================================
# ⛅ WEATHER ADVISORY RULES
# ==========================================
WEATHER_RULES = [
    AdvisoryRule(
        rule_id="weather_low_rainfall",
        category="weather_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("rainfall", 800) < 500,
        messages={
            "en": "Below-normal rainfall expected ({rainfall} mm). Use mulching, plastic sheeting, and moisture conservation techniques.",
            "hi": "सामान्य से कम वर्षा ({rainfall} मिमी) की संभावना। मिट्टी में नमी बनाए रखने के लिए मल्चिंग और नमी संरक्षण तकनीकों का उपयोग करें।",
            "kn": "ಸಾಮಾನ್ಯಕ್ಕಿಂತ ಕಡಿಮೆ ಮಳೆ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ ({rainfall} ಮಿಮೀ). ತೇವಾಂಶವನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲು ಮಲ್ಚಿಂಗ್ ಮತ್ತು ತೇವಾಂಶ ಸಂರಕ್ಷಣಾ ತಂತ್ರಜ್ಞಾನಗಳನ್ನು ಬಳಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="weather_heavy_rainfall",
        category="weather_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("rainfall", 800) > 1200,
        messages={
            "en": "Heavy rainfall region/season detected ({rainfall} mm). Prepare trenches to prevent field flooding and avoid nutrient leaching.",
            "hi": "भारी वर्षा ({rainfall} मिमी) की संभावना। खेतों में जलभराव रोकने और पोषक तत्वों के बह जाने से बचाने के लिए नालियां तैयार करें।",
            "kn": "ಅತಿಯಾದ ಮಳೆ ಪ್ರದೇಶ/ಋತು ಕಂಡುಬಂದಿದೆ ({rainfall} ಮಿಮೀ). ಹೊಲಗಳಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಲು ಮತ್ತು ಪೋಷಕಾಂಶಗಳು ಹರಿದುಹೋಗದಂತೆ ತಡೆಯಲು ಕಾಲುವೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="weather_heat_stress",
        category="weather_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("temperature", 25.0) > 38.0,
        messages={
            "en": "High temperature detected ({temperature}°C). Schedule light, frequent irrigations in evening hours to prevent thermal stress.",
            "hi": "उच्च तापमान ({temperature}°C) दर्ज किया गया। गर्मी के तनाव को रोकने के लिए शाम के समय हल्की और बार-बार सिंचाई का समय निर्धारित करें।",
            "kn": "ಹೆಚ್ಚಿನ ತಾಪಮಾನ ಕಂಡುಬಂದಿದೆ ({temperature}°C). ತಾಪಮಾನದ ಒತ್ತಡವನ್ನು ತಡೆಯಲು ಸಂಜೆ ಸಮಯದಲ್ಲಿ ಹಗುರವಾದ ಮತ್ತು ಆಗಾಗ್ಗೆ ನೀರಾವರಿಯನ್ನು ನಿಗದಿಪಡಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="weather_cold_stress",
        category="weather_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: c.get("temperature", 25.0) < 15.0,
        messages={
            "en": "Low temperature conditions ({temperature}°C) may slow down vegetative growth. Monitor crops closely for delayed growth stages.",
            "hi": "कम तापमान ({temperature}°C) के कारण पौधों की वृद्धि धीमी हो सकती है। विकास चरणों में देरी के लिए फसलों की बारीकी से निगरानी करें।",
            "kn": "ಕಡಿಮೆ ತಾಪಮಾನದ ಪರಿಸ್ಥಿತಿಗಳು ({temperature}°C) ಸಸ್ಯಗಳ ಬೆಳವಣಿಗೆಯನ್ನು ನಿಧಾನಗೊಳಿಸಬಹುದು. ವಿಳಂಬ ಬೆಳವಣಿಗೆಯ ಹಂತಗಳಿಗಾಗಿ ಬೆಳೆಗಳನ್ನು ಸೂಕ್ಷ್ಮವಾಗಿ ಗಮನಿಸಿ."
        }
    ),
]

# ==========================================
# 🌾 CROP ADVISORY RULES
# ==========================================
CROP_RULES = [
    AdvisoryRule(
        rule_id="crop_climate_resilience_jowar",
        category="crop_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("rainfall", 800) < 500 and c.get("crop", "").lower() == "cotton",
        messages={
            "en": "Jowar is more climate-resilient than cotton under current low-rainfall conditions ({rainfall} mm).",
            "hi": "वर्तमान कम वर्षा की स्थिति ({rainfall} मिमी) में ज्वार कपास की तुलना में अधिक जलवायु-अनुकूल और टिकाऊ है।",
            "kn": "ಪ್ರಸ್ತುತ ಕಡಿಮೆ ಮಳೆಯ ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ ({rainfall} ಮಿಮೀ) ಜೋಳವು ಹತ್ತಿಗಿಂತ ಹೆಚ್ಚು ಹವಾಮಾನ ಸ್ಥಿತಿಸ್ಥಾಪಕತ್ವವನ್ನು ಹೊಂದಿದೆ."
        }
    ),
    AdvisoryRule(
        rule_id="crop_soil_type_match",
        category="crop_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: c.get("soil_type", "").lower() == "red" and c.get("crop", "").lower() in ["cotton", "rice"],
        messages={
            "en": "{crop_name} is best suited for clayey/black soils. Red soils may limit yield unless supplemented heavily with organic matter.",
            "hi": "{crop_name} मिट्टी की अधिक चिकनी/काली किस्मों के लिए सबसे उपयुक्त है। लाल मिट्टी उपज को सीमित कर सकती है जब तक कि भारी मात्रा में जैविक खाद न डाली जाए।",
            "kn": "{crop_name} ಕಪ್ಪು ಮಣ್ಣಿಗೆ ಉತ್ತಮವಾಗಿ ಹೊಂದಿಕೊಳ್ಳುತ್ತದೆ. ಕೆಂಪು ಮಣ್ಣಿನಲ್ಲಿ ಸಾವಯವ ಗೊಬ್ಬರವನ್ನು ಹೆಚ್ಚಾಗಿ ಬಳಸದಿದ್ದರೆ ಇಳುವರಿ ಕಡಿಮೆಯಾಗಬಹುದು."
        }
    ),
    AdvisoryRule(
        rule_id="crop_season_mismatch",
        category="crop_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("crop", "").lower() in CROP_REQUIREMENTS and c.get("season", "").lower() not in CROP_REQUIREMENTS[c.get("crop", "").lower()]["season"],
        messages={
            "en": "{crop_name} is not naturally suited for {season} season. Standard recommended seasons are: {season_req}.",
            "hi": "{crop_name} प्राकृतिक रूप से {season} ऋतु के अनुकूल नहीं है। मानक अनुशंसित ऋतुएं हैं: {season_req}।",
            "kn": "{crop_name} ಬೆಳೆಯು {season} ಹಂಗಾಮಿಗೆ ನೈಸರ್ಗಿಕವಾಗಿ ಸೂಕ್ತವಲ್ಲ. ಶಿಫಾರಸು ಮಾಡಲಾದ ಹಂಗಾಮುಗಳು: {season_req}."
        }
    )
]

# Modifying crop_season_mismatch rules function to dynamically output recommended seasons
def _resolve_season_requirement(c):
    crop = c.get("crop", "").lower()
    if crop in CROP_REQUIREMENTS:
        return ", ".join(CROP_REQUIREMENTS[crop]["season"]).capitalize()
    return "N/A"

# Custom message function override helper to replace custom variables like season_req
def format_season_rule_msg(rule, ctx, lang):
    msg = rule.get_message(ctx, lang)
    if "{season_req}" in msg:
        msg = msg.replace("{season_req}", _resolve_season_requirement(ctx))
    return msg


# ==========================================
# 🧪 NUTRIENT ADVISORY RULES
# ==========================================
NUTRIENT_RULES = [
    AdvisoryRule(
        rule_id="nutrient_alkaline_zinc_deficiency",
        category="nutrient_advisory",
        priority="CRITICAL",
        # Checks if soil is alkaline (>8) AND zn is deficient (<0.6 or marked deficient)
        condition_fn=lambda c: c.get("soil_ph", 7.0) > 8.0 and (
            c.get("micronutrients", {}).get("zn_deficient", False) or 
            (c.get("micronutrients", {}).get("Zn") is not None and c.get("micronutrients", {}).get("Zn") < 0.6)
        ),
        messages={
            "en": "High pH may reduce zinc availability. Apply Zinc Sulphate (ZnSO4) @ 25 kg/ha before sowing to improve zinc availability.",
            "hi": "उच्च पीएच जस्ता (जिंक) की उपलब्धता को कम कर सकता है। जस्ता की उपलब्धता में सुधार के लिए बुआई से पहले जिंक सल्फेट (ZnSO4) @ 25 किलोग्राम/हेक्टेयर डालें।",
            "kn": "ಹೆಚ್ಚಿನ ಪಿಹೆಚ್ ಸತುವಿನ ಲಭ್ಯತೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು. ಸತು ಲಭ್ಯತೆಯನ್ನು ಸುಧಾರಿಸಲು ಬಿತ್ತನೆಗೆ ಮುನ್ನ 25 ಕೆಜಿ/ಹೆಕ್ಟೇರ್ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ (ZnSO4) ಅನ್ನು ಅನ್ವಯಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="nutrient_nitrogen_split",
        category="nutrient_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("crop", "").lower() in ["maize", "cotton", "wheat", "rice"],
        messages={
            "en": "To minimize leaching and volatilization, split Nitrogen fertilizer into 3 applications: Basal (sowing), vegetative stage, and flowering stage.",
            "hi": "बहने और उड़ने से होने वाले नुकसान को कम करने के लिए, नाइट्रोजन उर्वरक को 3 भागों में बांटकर डालें: बुआई के समय, वानस्पतिक अवस्था और फूल आने की अवस्था।",
            "kn": "ಪೋಲಾಗುವುದನ್ನು ತಪ್ಪಿಸಲು, ಸಾರಜನಕ ರಸಗೊಬ್ಬರವನ್ನು 3 ಕಂತುಗಳಲ್ಲಿ ಅನ್ವಯಿಸಿ: ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ (ಮೂಲ ಡೋಸ್), ಸಸ್ಯ ಬೆಳವಣಿಗೆಯ ಹಂತ ಮತ್ತು ಹೂಬಿಡುವ ಹಂತ."
        }
    ),
    AdvisoryRule(
        rule_id="nutrient_low_nitrogen",
        category="nutrient_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("soil_n", 100) < 50,
        messages={
            "en": "Soil Nitrogen is very low ({n} kg/ha). Apply Urea as per stage-wise schedule and incorporate green manure.",
            "hi": "मिट्टी में नाइट्रोजन बहुत कम ({n} किग्रा/हेक्टेयर) है। चरण-वार अनुसूची के अनुसार यूरिया लगाएं और हरी खाद का उपयोग करें।",
            "kn": "ಮಣ್ಣಿನಲ್ಲಿ ಸಾರಜನಕವು ತುಂಬಾ ಕಡಿಮೆಯಾಗಿದೆ ({n} ಕೆಜಿ/ಹೆಕ್ಟೇರ್). ಹಂತ ಹಂತದ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಯೂರಿಯಾವನ್ನು ಅನ್ವಯಿಸಿ ಮತ್ತು ಹಸಿರು ಗೊಬ್ಬರವನ್ನು ಬಳಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="nutrient_low_phosphorus",
        category="nutrient_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("soil_p", 50) < 30,
        messages={
            "en": "Soil Phosphorus is low ({p} kg/ha). Apply DAP or Single Super Phosphate (SSP) near the crop root zone during sowing.",
            "hi": "मिट्टी में फास्फोरस कम ({p} किग्रा/हेक्टेयर) है। बुआई के समय फसल की जड़ों के पास डीएपी या एसएसपी डालें।",
            "kn": "ಮಣ್ಣಿನಲ್ಲಿ ರಂಜಕ ಕಡಿಮೆಯಾಗಿದೆ ({p} ಕೆಜಿ/ಹೆಕ್ಟೇರ್). ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಬೆಳೆಯ ಬೇರಿನ ವಲಯದ ಹತ್ತಿರ ಡಿಎಪಿ ಅಥವಾ ಎಸ್‌ಎಸ್‌ಪಿ ಅನ್ವಯಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="nutrient_low_potassium",
        category="nutrient_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("soil_k", 50) < 30,
        messages={
            "en": "Soil Potassium is deficient ({k} kg/ha). Apply Muriate of Potash (MOP) to enhance stalk strength and drought/pest resistance.",
            "hi": "मिट्टी में पोटैशियम की कमी ({k} किग्रा/हेक्टेयर) है। तने की मजबूती और सूखा/कीट प्रतिरोधक क्षमता बढ़ाने के लिए मयूरिएट ऑफ पोटाश (MOP) डालें।",
            "kn": "ಮಣ್ಣಿನಲ್ಲಿ ಪೊಟ್ಯಾಸಿಯಮ್ ಕೊರತೆಯಿದೆ ({k} ಕೆಜಿ/ಹೆಕ್ಟೇರ್). ಕಾಂಡದ ಬಲ ಮತ್ತು ಬರ/ಕೀಟ ನಿರೋಧಕತೆಯನ್ನು ಹೆಚ್ಚಿಸಲು ಮ್ಯೂರಿಯೇಟ್ ಆಫ್ ಪೊಟ್ಯಾಶ್ (MOP) ಅನ್ವಯಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="nutrient_micronutrient_mix",
        category="nutrient_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: (
            c.get("micronutrients", {}).get("Fe", 10.0) < 4.5 or 
            c.get("micronutrients", {}).get("Mn", 10.0) < 2.0 or
            c.get("micronutrients", {}).get("B", 10.0) < 0.5
        ),
        messages={
            "en": "Micronutrient deficiencies detected in soil. Apply multi-micronutrient mixture to improve crop growth, enzyme activity, and seed yield.",
            "hi": "मिट्टी में सूक्ष्म पोषक तत्वों की कमी पाई गई। फसल की वृद्धि, एंजाइम गतिविधि और बीज की उपज में सुधार के लिए बहु-सूक्ष्म पोषक मिश्रण लगाएं।",
            "kn": "ಮಣ್ಣಿನಲ್ಲಿ ಲಘು ಪೋಷಕಾಂಶಗಳ ಕೊರತೆ ಕಂಡುಬಂದಿದೆ. ಬೆಳೆ ಬೆಳವಣಿಗೆ ಮತ್ತು ಇಳುವರಿಯನ್ನು ಸುಧಾರಿಸಲು ಲಘು ಪೋಷಕಾಂಶಗಳ ಮಿಶ್ರಣವನ್ನು ಅನ್ವಯಿಸಿ."
        }
    ),
]

# ==========================================
# 💧 IRRIGATION ADVISORY RULES
# ==========================================
IRRIGATION_RULES = [
    AdvisoryRule(
        rule_id="irrigation_cotton_drought",
        category="irrigation_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("rainfall", 800) < 500 and c.get("crop", "").lower() == "cotton",
        messages={
            "en": "Use drip irrigation and moisture conservation practices since rainfall is low ({rainfall} mm) for a water-intensive crop like Cotton.",
            "hi": "ड्रिप सिंचाई और नमी संरक्षण प्रथाओं का उपयोग करें क्योंकि कपास जैसी पानी की खपत वाली फसल के लिए वर्षा कम ({rainfall} मिमी) है।",
            "kn": "ಹತ್ತಿಯಂತಹ ಹೆಚ್ಚಿನ ನೀರು ಬೇಡುವ ಬೆಳೆಗೆ ಮಳೆ ಕಡಿಮೆಯಿರುವುದರಿಂದ ({rainfall} ಮಿಮೀ) ಹನಿ ನೀರಾವರಿ ಮತ್ತು ತೇವಾಂಶ ಸಂರಕ್ಷಣಾ ಪದ್ಧತಿಗಳನ್ನು ಬಳಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="irrigation_flowering_frequency",
        category="irrigation_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("crop", "").lower() in ["cotton", "maize", "wheat", "sunflower", "groundnut", "rice", "soybean"],
        messages={
            "en": "Increase irrigation frequency during critical growth stages like the flowering and grain-filling stage to optimize grain weight.",
            "hi": "अनाज के वजन को अनुकूलित करने के लिए फूल आने और दाना भरने जैसे महत्वपूर्ण विकास चरणों के दौरान सिंचाई की आवृत्ति बढ़ाएं।",
            "kn": "ಕಾಳಿನ ತೂಕವನ್ನು ಉತ್ತಮಗೊಳಿಸಲು ಹೂಬಿಡುವ ಮತ್ತು ಕಾಳು ತುಂಬುವ ಪ್ರಮುಖ ಹಂತಗಳಲ್ಲಿ ನೀರಾವರಿ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="irrigation_drought_tolerant_low",
        category="irrigation_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: c.get("crop", "").lower() in ["jowar", "bajra", "bengal_gram"],
        messages={
            "en": "Avoid over-irrigation. {crop_name} is highly drought-tolerant and extremely sensitive to waterlogging at any stage.",
            "hi": "अत्यधिक सिंचाई से बचें। {crop_name} अत्यधिक सूखा-सहनशील है और किसी भी चरण में जलभराव के प्रति बेहद संवेदनशील है।",
            "kn": "ಅತಿಯಾದ ನೀರಾವರಿಯನ್ನು ತಪ್ಪಿಸಿ. {crop_name} ಬೆಳೆಯು ಬರವನ್ನು ಚೆನ್ನಾಗಿ ತಡೆದುಕೊಳ್ಳುತ್ತದೆ ಮತ್ತು ನೀರು ನಿಲ್ಲುವುದಕ್ಕೆ ಸೂಕ್ಷ್ಮವಾಗಿರುತ್ತದೆ."
        }
    ),
    AdvisoryRule(
        rule_id="irrigation_waterlogging_sensitive",
        category="irrigation_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("crop", "").lower() in ["maize", "bengal_gram", "soybean"] and c.get("rainfall", 800) > 1000,
        messages={
            "en": "{crop_name} is highly sensitive to waterlogging. Ensure excellent drainage to avoid crop yellowing and root rot under wet conditions.",
            "hi": "{crop_name} जलभराव के प्रति अत्यधिक संवेदनशील है। गीली स्थितियों में पीलापन और जड़ सड़न से बचने के लिए उत्कृष्ट जल निकासी सुनिश्चित करें।",
            "kn": "{crop_name} ಜಲಾವೃತಕ್ಕೆ ಹೆಚ್ಚು ಸೂಕ್ಷ್ಮವಾಗಿದೆ. ಗಿಡಗಳು ಹಳದಿಯಾಗುವುದನ್ನು ಮತ್ತು ಬೇರು ಕೊಳೆಯುವುದನ್ನು ತಪ್ಪಿಸಲು ಹೊಲದಿಂದ ನೀರು ಹೊರಹೋಗಲು ವ್ಯವಸ್ಥೆ ಮಾಡಿ."
        }
    )
]

# ==========================================
# 💰 ECONOMIC ADVISORY RULES
# ==========================================
ECONOMIC_RULES = [
    AdvisoryRule(
        rule_id="economic_high_volatility",
        category="economic_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("economic_data", {}).get("volatility", 50) > 70 and c.get("crop", "").lower() == "cotton",
        messages={
            "en": "Cotton prices are highly volatile this season. Consider Groundnut for stable and safer market returns.",
            "hi": "इस सीजन में कपास की कीमतें अत्यधिक अस्थिर हैं। स्थिर और सुरक्षित बाजार रिटर्न के लिए मूंगफली पर विचार करें।",
            "kn": "ಈ ಋತುವಿನಲ್ಲಿ ಹತ್ತಿ ಬೆಲೆಗಳು ಹೆಚ್ಚು ಅಸ್ಥಿರವಾಗಿವೆ. ಸ್ಥಿರ ಮತ್ತು ಸುರಕ್ಷಿತ ಮಾರುಕಟ್ಟೆ ಆದಾಯಕ್ಕಾಗಿ ಕಡಲೆಕಾಯಿಯನ್ನು ಪರಿಗಣಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="economic_volatility_general",
        category="economic_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: c.get("economic_data", {}).get("volatility", 50) > 65 and c.get("crop", "").lower() != "cotton",
        messages={
            "en": "{crop_name} prices are highly volatile this season. Consider split selling or securing forward contracts if possible.",
            "hi": "{crop_name} की कीमतें इस सीजन में अत्यधिक अस्थिर हैं। यदि संभव हो तो किश्तों में बेचने या अग्रिम अनुबंध करने पर विचार करें।",
            "kn": "{crop_name} ಬೆಲೆಗಳು ಈ ಋತುವಿನಲ್ಲಿ ಹೆಚ್ಚು ಅಸ್ಥಿರವಾಗಿವೆ. ಹಂತ ಹಂತವಾಗಿ ಮಾರಾಟ ಮಾಡುವುದನ್ನು ಪರಿಗಣಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="economic_msp_support",
        category="economic_advisory",
        priority="HIGH",
        condition_fn=lambda c: (
            c.get("economic_data", {}).get("market_price", 0.0) > 0 and
            c.get("economic_data", {}).get("msp_price", 0.0) > 0 and
            c.get("economic_data", {}).get("market_price", 0.0) <= c.get("economic_data", {}).get("msp_price", 0.0)
        ),
        messages={
            "en": "Current market price (Rs. {market_price}/q) is near or below government MSP (Rs. {msp_price}/q). Utilize government procurement channels for guaranteed pricing.",
            "hi": "वर्तमान बाजार मूल्य (रु. {market_price}/क्विंटल) सरकारी एमएसपी (रु. {msp_price}/क्विंटल) के पास या उससे नीचे है। गारंटीकृत मूल्य निर्धारण के लिए सरकारी खरीद चैनलों का उपयोग करें।",
            "kn": "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ (ರೂ. {market_price}/ಕ್ವಿಂಟಲ್) ಸರ್ಕಾರಿ ಬೆಂಬಲ ಬೆಲೆಗಿಂತ (ರೂ. {msp_price}/ಕ್ವಿಂಟಲ್) ಕಡಿಮೆಯಿದೆ. ಉತ್ತಮ ಬೆಲೆಗಾಗಿ ಸರ್ಕಾರಿ ಖರೀದಿ ಕೇಂದ್ರಗಳನ್ನು ಬಳಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="economic_high_demand",
        category="economic_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: c.get("economic_data", {}).get("demand", 50) > 80,
        messages={
            "en": "{crop_name} is experiencing strong market demand ({demand}%). Sellers are in a favorable position; monitor regional markets for price peaks.",
            "hi": "{crop_name} की बाजार में मजबूत मांग ({demand}%) है। विक्रेता अनुकूल स्थिति में हैं; अधिकतम मूल्य पाने के लिए क्षेत्रीय बाजारों पर नजर रखें।",
            "kn": "{crop_name} ಬೆಳೆಗೆ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಹೆಚ್ಚಿನ ಬೇಡಿಕೆ ಇದೆ ({demand}%). ಮಾರಾಟಗಾರರು ಉತ್ತಮ ಸ್ಥಿತಿಯಲ್ಲಿದ್ದಾರೆ; ಹೆಚ್ಚಿನ ಬೆಲೆಗಾಗಿ ಪ್ರಾದೇಶಿಕ ಮಾರುಕಟ್ಟೆಗಳನ್ನು ಗಮನಿಸಿ."
        }
    ),
]

# ==========================================
# ⚠️ RISK ALERTS
# ==========================================
RISK_RULES = [
    AdvisoryRule(
        rule_id="risk_fungal_humidity",
        category="risk_alerts",
        priority="CRITICAL",
        condition_fn=lambda c: c.get("humidity", 50) > 80 and c.get("crop", "").lower() in ["onion", "cotton", "rice", "groundnut", "soybean"],
        messages={
            "en": "High fungal disease risk detected for {crop_name} due to high humidity ({humidity}%). Monitor for leaf spot/blight and apply preventive bio-fungicides.",
            "hi": "{crop_name} के लिए उच्च आर्द्रता ({humidity}%) के कारण उच्च कवक (फंगल) रोग जोखिम का पता चला है। धब्बा रोग की निगरानी करें और जैव-कवकनाशी लगाएं।",
            "kn": "ಹೆಚ್ಚಿನ ತೇವಾಂಶದಿಂದಾಗಿ ({humidity}%) {crop_name} ಬೆಳೆಗೆ ಶಿಲೀಂಧ್ರ ರೋಗದ ಹೆಚ್ಚಿನ ಅಪಾಯವಿದೆ. ಎಲೆ ಚುಕ್ಕೆ ರೋಗವನ್ನು ಗಮನಿಸಿ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕಗಳನ್ನು ಬಳಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="risk_pest_warm_humid",
        category="risk_alerts",
        priority="HIGH",
        condition_fn=lambda c: c.get("temperature", 25.0) > 30.0 and c.get("humidity", 50) > 70,
        messages={
            "en": "Warm and humid weather ({temperature}°C, {humidity}%) detected. High risk of sucking pests multiplication. Install yellow sticky traps and inspect leaf undersides.",
            "hi": "गर्म और आर्द्र मौसम ({temperature}°C, {humidity}%) दर्ज। चूसने वाले कीटों के बढ़ने का उच्च जोखिम। पीले चिपचिपे जाल स्थापित करें और पत्तियों के नीचे की जाँच करें।",
            "kn": "ಬೆಚ್ಚಗಿನ ಮತ್ತು ಆರ್ದ್ರ ಹವಾಮಾನ ({temperature}°C, {humidity}%) ಕಂಡುಬಂದಿದೆ. ಕೀಟಗಳ ಹರಡುವಿಕೆಯ ಹೆಚ್ಚಿನ ಅಪಾಯವಿದೆ. ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ ಮತ್ತು ಎಲೆಗಳ ಕೆಳಭಾಗವನ್ನು ಪರೀಕ್ಷಿಸಿ."
        }
    ),
    AdvisoryRule(
        rule_id="risk_leaching_heavy_rain",
        category="risk_alerts",
        priority="HIGH",
        condition_fn=lambda c: c.get("rainfall", 800) > 1200,
        messages={
            "en": "High risk of fertilizer leaching and runoff due to heavy rainfall ({rainfall} mm). Avoid applying top-dress urea during active heavy downpours.",
            "hi": "भारी वर्षा ({rainfall} मिमी) के कारण उर्वरक बह जाने और रिसने का उच्च जोखिम। सक्रिय मूसलाधार बारिश के दौरान यूरिया का छिड़काव करने से बचें।",
            "kn": "ಭಾರಿ ಮಳೆಯಿಂದಾಗಿ ({rainfall} ಮಿಮೀ) ರಸಗೊಬ್ಬರ ಕೊಚ್ಚಿಹೋಗುವ ಅಪಾಯವಿದೆ. ಭಾರಿ ಮಳೆ ಬೀಳುತ್ತಿರುವಾಗ ಯೂರಿಯಾವನ್ನು ಮೇಲುಗೊಬ್ಬರವಾಗಿ ಬಳಸುವುದನ್ನು ತಪ್ಪಿಸಿ."
        }
    ),
]

# ==========================================
# 🌱 SUSTAINABILITY ADVISORY RULES
# ==========================================
SUSTAINABILITY_RULES = [
    AdvisoryRule(
        rule_id="sustainability_excessive_urea",
        category="sustainability_advisory",
        priority="CRITICAL",
        condition_fn=lambda c: c.get("soil_n", 100) > 150,
        messages={
            "en": "Reduce excessive urea usage. Soil Nitrogen is already extremely high ({n} kg/ha). Over-application causes soil acidification, mineral imbalances, and groundwater pollution.",
            "hi": "यूरिया का अत्यधिक उपयोग कम करें। मिट्टी में नाइट्रोजन पहले से ही बहुत अधिक ({n} किग्रा/हेक्टेयर) है। अधिक उपयोग से मिट्टी में अम्लता और भूजल प्रदूषण बढ़ता है।",
            "kn": "ಯೂರಿಯಾದ ಅತಿಯಾದ ಬಳಕೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಿ. ಮಣ್ಣಿನಲ್ಲಿ ಸಾರಜನಕವು ಈಗಾಗಲೇ ತುಂಬಾ ಹೆಚ್ಚಾಗಿದೆ ({n} ಕೆಜಿ/ಹೆಕ್ಟೇರ್). ಅತಿಯಾದ ಬಳಕೆಯು ಮಣ್ಣಿನ ಆಮ್ಲೀಯತೆ ಮತ್ತು ಅಂತರ್ಜಲ ಮಾಲಿನ್ಯಕ್ಕೆ ಕಾರಣವಾಗುತ್ತದೆ."
        }
    ),
    AdvisoryRule(
        rule_id="sustainability_crop_rotation",
        category="sustainability_advisory",
        priority="HIGH",
        condition_fn=lambda c: c.get("crop", "").lower() in ["cotton", "maize", "rice", "sugarcane"],
        messages={
            "en": "Rotate {crop_name} with nitrogen-fixing leguminous pulses (such as Toor Dal or Bengal Gram) next season to restore soil organic structure and break pest cycles.",
            "hi": "मिट्टी की जैविक संरचना को बहाल करने और कीट चक्रों को तोड़ने के लिए अगले सीजन में {crop_name} के साथ नाइट्रोजन-फिक्सिंग फलीदार दालों (जैसे तूर दाल या चना) की फसल चक्र अपनाएं।",
            "kn": "ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯನ್ನು ಮರುಸ್ಥಾಪಿಸಲು ಮತ್ತು ಕೀಟಗಳ ಚಕ್ರವನ್ನು ಮುರಿಯಲು ಮುಂದಿನ ಹಂಗಾಮಿನಲ್ಲಿ {crop_name} ಬೆಳೆಯೊಂದಿಗೆ ದ್ವಿದಳ ಧಾನ್ಯಗಳನ್ನು (ತೊಗರಿ ಬೇಳೆ ಅಥವಾ ಕಡಲೆ) ಸರದಿಯಲ್ಲಿ ಬೆಳೆಯಿರಿ."
        }
    ),
    AdvisoryRule(
        rule_id="sustainability_organic_matter",
        category="sustainability_advisory",
        priority="MEDIUM",
        condition_fn=lambda c: c.get("soil_type", "").lower() in ["sandy", "red"],
        messages={
            "en": "Sandy/Red soils require organic carbon enrichment. Sow green manure crops like Sunnhemp or Daincha and incorporate them into the soil before the main crop.",
            "hi": "रेतीली/लाल मिट्टी को जैविक कार्बन संवर्धन की आवश्यकता होती है। सनहेम्प या ढैंचा जैसी हरी खाद की फसलें बोएं और मुख्य फसल से पहले उन्हें मिट्टी में मिला दें।",
            "kn": "ಕೆಂಪು/ಮರಳು ಮಣ್ಣಿಗೆ ಸಾವಯವ ಇಂಗಾಲದ ಪೂರೈಕೆಯ ಅಗತ್ಯವಿದೆ. ಸಣಬು ಅಥವಾ ಡಯಾಂಚಾದಂತಹ ಹಸಿರು ಗೊಬ್ಬರದ ಬೆಳೆಗಳನ್ನು ಬಿತ್ತನೆ ಮಾಡಿ ಮತ್ತು ಮುಖ್ಯ ಬೆಳೆಗೆ ಮೊದಲು ಮಣ್ಣಿಗೆ ಸೇರಿಸಿ."
        }
    ),
]


# Combine all rule lists into a master registration dictionary
ALL_RULES = (
    SOIL_RULES +
    WEATHER_RULES +
    CROP_RULES +
    NUTRIENT_RULES +
    IRRIGATION_RULES +
    ECONOMIC_RULES +
    RISK_RULES +
    SUSTAINABILITY_RULES
)


def generate_advisories(
    soil_n,
    soil_p,
    soil_k,
    soil_ph,
    rainfall,
    temperature,
    humidity,
    season,
    soil_type,
    crop,
    micronutrients=None,
    economic_data=None,
    lang="en",
    market_result=None
):
    """
    Evaluates dynamic agricultural intelligence rules against farmer inputs.

    Args:
        soil_n          : Soil Nitrogen level (kg/ha)
        soil_p          : Soil Phosphorus level (kg/ha)
        soil_k          : Soil Potassium level (kg/ha)
        soil_ph         : Soil pH value (0.0 - 14.0)
        rainfall        : Annual or seasonal rainfall (mm)
        temperature     : Temperature (°C)
        humidity        : Humidity percentage (%)
        season          : Season string ('kharif', 'rabi', 'annual')
        soil_type       : Soil type string ('black', 'red', 'sandy', 'loamy', 'clayey')
        crop            : Targeted crop name string (e.g. 'cotton', 'jowar')
        micronutrients  : Dict with micronutrient levels/flags (e.g., {'Zn': 0.4, 'zn_deficient': True})
        economic_data   : Dict with pricing/market dynamics (e.g., {'market_price': 7200, 'msp_price': 3371, 'volatility': 70, 'demand': 90})
        lang            : Language code ('en', 'hi', 'kn')

    Returns:
        dict: Categorized advisories and priority actions
    """
    # Clean input strings
    season_clean = season.strip().lower() if isinstance(season, str) else ""
    soil_type_clean = soil_type.strip().lower() if isinstance(soil_type, str) else ""
    crop_clean = crop.strip().lower() if isinstance(crop, str) else ""
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"

    # Build unified execution context dictionary
    context = {
        "soil_n": soil_n,
        "soil_p": soil_p,
        "soil_k": soil_k,
        "soil_ph": soil_ph,
        "rainfall": rainfall,
        "temperature": temperature,
        "humidity": humidity,
        "season": season_clean,
        "soil_type": soil_type_clean,
        "crop": crop_clean,
        "micronutrients": micronutrients or {},
        "economic_data": economic_data or {},
        "lang": lang_clean
    }

    # Initialize results structures
    advisory_report = {
        "soil_advisory": [],
        "weather_advisory": [],
        "crop_advisory": [],
        "nutrient_advisory": [],
        "economic_advisory": [],
        "risk_alerts": [],
        "irrigation_advisory": [],
        "sustainability_advisory": [],
        "priority_actions": []
    }

    # Track compiled priority items to ensure uniqueness
    priority_seen = set()

    for rule in ALL_RULES:
        if rule.evaluate(context):
            # Format rule message
            if rule.rule_id == "crop_season_mismatch":
                message = format_season_rule_msg(rule, context, lang_clean)
            else:
                message = rule.get_message(context, lang_clean)

            if not message:
                continue

            # Add to respective category
            if rule.category in advisory_report:
                advisory_report[rule.category].append(message)
            
            # If critical or high priority, add to priority actions
            if rule.priority in ["CRITICAL", "HIGH"]:
                # Ensure no identical priority messages are added
                if message not in priority_seen:
                    # Prepend an aesthetic indicator based on priority level
                    prefix = "⚠️ [CRITICAL] " if rule.priority == "CRITICAL" else "⭐ [HIGH] "
                    advisory_report["priority_actions"].append(prefix + message)
                    priority_seen.add(message)

    if market_result:
        m_risk = market_result.get("market_risk", "Moderate")
        if m_risk == "High":
            vol_msg = {
                "en": "Market volatility detected. Stagger selling or consider lock-in contracts.",
                "hi": "बाजार में उतार-चढ़ाव देखा गया। बिक्री को रोकें या अनुबंधों पर विचार करें।",
                "kn": "ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಏರಿಳಿತ ಕಂಡುಬಂದಿದೆ. ಹಂತ ಹಂತವಾಗಿ ಮಾರಾಟ ಮಾಡಿ ಅಥವಾ ಒಪ್ಪಂದ ಕೃಷಿ ಪರಿಗಣಿಸಿ."
            }.get(lang_clean, "Market volatility detected.")
            
            if vol_msg not in advisory_report["risk_alerts"]:
                advisory_report["risk_alerts"].append(vol_msg)
                advisory_report["priority_actions"].append("⚠️ [CRITICAL] " + vol_msg)

    return advisory_report
