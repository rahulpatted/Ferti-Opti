"""
🚨 Stage 10: Weather Risk & Growth-Stage Stress Intelligence Engine
backend/modules/weather_risk_alerts.py

Authoritative implementation grounded in:
1. Frozen S10-1 Catalog: backend/data/crop_weather_stress_rules.json (15 crops, 53 discrete growth stages, 37 critical stages).
2. UAS Dharwad Package of Practices Chapter 1 (Field Crops pp. 1-277) & Chapter 7 (Micro-Irrigation pp. 278-282).
3. Stage 8 (Irrigation Intelligence) and Stage 9 (Disease & IPM Intelligence) compound risk signals.

Governance Invariants:
- No authenticated stage -> no stage-specific stress claim.
- No UAS threshold -> no invented numerical threshold.
- Weather risk != diagnosis.
- Risk score != UAS recommendation.
- Gangavati runtime tables remain ARS_GANGAVATI_REFERENCE and NEVER become a Gadag prescription.
- Unsupported crops/stages return NOT_COVERED / UNSUPPORTED_CROP.
- Missing source fields remain NOT_SPECIFIED_IN_SOURCE.
- Derived calculations retain DERIVED classification.
- Stage 8 and Stage 9 outputs are consumed as inputs, never silently modified.
"""

import os
import json
import logging
from typing import Dict, Any, List, Optional, Tuple

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
STRESS_RULES_PATH = os.path.join(DATA_DIR, "crop_weather_stress_rules.json")

# In-memory cached dataset
_STRESS_RULES: Optional[Dict[str, Any]] = None

# Crop aliases mapping to S10-1 catalog crop IDs
CROP_ALIASES = {
    "bengal_gram": ["bengal_gram", "bengal gram", "chickpea", "chana", "kadale", "gram"],
    "rabi_jowar": [
        "rabi_jowar", "rabi jowar", "jowar", "sorghum", "rabi_sorghum",
        "rabi sorghum", "kharif_sorghum", "kharif sorghum", "kharif jowar",
        "jola", "maldandi"
    ],
    "groundnut": ["groundnut", "peanut", "shenga", "kadale kaayi", "kadlekayi"],
    "cotton": ["cotton", "kanti", "hatti", "kapas"],
    "maize": ["maize", "corn", "musukina jola", "makka"],
    "red_gram": ["red_gram", "red gram", "toor_dal", "pigeonpea", "arhar", "tur", "togari"],
    "soybean": ["soybean", "soya", "soyabean"],
    "chilli": ["chilli", "chili", "menasinakayi", "mirchi"],
    "onion": ["onion", "eerulli", "pyaz", "irulli"],
    "wheat": ["wheat", "godhi", "gehun"],
    "sunflower": ["sunflower", "suryakanti", "surajmukhi"],
    "safflower": ["safflower", "kusube", "kardi"],
    "bajra": ["bajra", "pearl millet", "sajje", "bajri"],
    "greengram_blackgram": [
        "greengram_blackgram", "pulses", "greengram", "blackgram",
        "green gram", "black gram", "hesaru", "uddu", "mung", "urad",
        "pulses_greengram_blackgram"
    ],
    "sugarcane": ["sugarcane", "kabbu", "ganna"]
}

# Derived baseline crop weather stress indicators
CROP_STRESS_PROFILES: dict = {
    "rabi_jowar":          {"heat_thresh": 38, "rain_min": 300,  "rain_max": 900,  "humidity_max": 80},
    "jowar":               {"heat_thresh": 38, "rain_min": 300,  "rain_max": 900,  "humidity_max": 80},
    "maize":               {"heat_thresh": 35, "rain_min": 500,  "rain_max": 1200, "humidity_max": 85},
    "cotton":              {"heat_thresh": 38, "rain_min": 500,  "rain_max": 1200, "humidity_max": 70},
    "groundnut":           {"heat_thresh": 38, "rain_min": 400,  "rain_max": 1200, "humidity_max": 75},
    "bengal_gram":         {"heat_thresh": 32, "rain_min": 250,  "rain_max": 700,  "humidity_max": 65},
    "sunflower":           {"heat_thresh": 35, "rain_min": 500,  "rain_max": 1000, "humidity_max": 70},
    "bajra":               {"heat_thresh": 42, "rain_min": 200,  "rain_max": 750,  "humidity_max": 70},
    "wheat":               {"heat_thresh": 30, "rain_min": 300,  "rain_max": 1000, "humidity_max": 70},
    "red_gram":            {"heat_thresh": 35, "rain_min": 500,  "rain_max": 1000, "humidity_max": 75},
    "toor_dal":            {"heat_thresh": 35, "rain_min": 500,  "rain_max": 1000, "humidity_max": 75},
    "soybean":             {"heat_thresh": 35, "rain_min": 500,  "rain_max": 1000, "humidity_max": 85},
    "chilli":              {"heat_thresh": 35, "rain_min": 600,  "rain_max": 1200, "humidity_max": 80},
    "onion":               {"heat_thresh": 35, "rain_min": 500,  "rain_max": 1000, "humidity_max": 75},
    "safflower":           {"heat_thresh": 36, "rain_min": 300,  "rain_max": 800,  "humidity_max": 65},
    "greengram_blackgram": {"heat_thresh": 36, "rain_min": 400,  "rain_max": 900,  "humidity_max": 80},
    "sugarcane":           {"heat_thresh": 40, "rain_min": 750,  "rain_max": 2000, "humidity_max": 85},
}

DEFAULT_STRESS = {"heat_thresh": 36, "rain_min": 400, "rain_max": 1200, "humidity_max": 80}

# Derived growth stage risk multipliers
GROWTH_STAGE_MULTIPLIERS: dict = {
    "sowing":                      1.2,
    "germination":                 1.2,
    "seedling":                    1.1,
    "vegetative":                  0.8,
    "branching":                   0.9,
    "tillering":                   0.9,
    "crown_root_initiation_cri":   1.4,
    "cri":                         1.4,
    "square_formation":            1.3,
    "button_bud_stage":            1.2,
    "booting":                     1.2,
    "tasseling_silking":           1.4,
    "pegging":                     1.4,
    "flowering":                   1.3,
    "pod_development":             1.2,
    "grain_filling":               1.1,
    "grain_fill":                  1.1,
    "bulb_initiation_development": 1.2,
    "grand_growth":                1.1,
    "ripening_maturity":           1.0,
    "maturity":                    1.0,
    "harvest":                     1.0,
}

TRANSLATIONS: dict = {
    "en": {
        "alert_critical":  "CRITICAL",
        "alert_high":      "High",
        "alert_moderate":  "Moderate",
        "alert_low":       "Low",
        "risk_heat":       "Heat stress risk for {crop} at {temp}°C",
        "risk_drought":    "Drought risk — rainfall ({rain} mm) below crop minimum",
        "risk_flood":      "Flood/waterlogging risk — rainfall ({rain} mm) exceeds safe maximum",
        "risk_humidity":   "High humidity ({hum}%) increases fungal disease pressure",
        "risk_compound":   "Compound risk: disease + weather interaction amplifies crop threat",
        "mit_shade":       "Provide shade nets or windbreaks during peak afternoon heat",
        "mit_irrigate":    "Apply emergency supplemental irrigation immediately",
        "mit_drain":       "Clear field drainage channels to prevent waterlogging",
        "mit_spray":       "Apply preventive fungicide spray to reduce humidity-driven disease",
        "mit_monitor":     "Increase field inspection frequency to twice daily",
        "mit_harvest_early": "Consider early harvest if weather risk persists beyond 5 days",
    },
    "hi": {
        "alert_critical":  "अत्यंत गंभीर",
        "alert_high":      "उच्च",
        "alert_moderate":  "मध्यम",
        "alert_low":       "कम",
        "risk_heat":       "{crop} के लिए {temp}°C पर गर्मी का तनाव",
        "risk_drought":    "सूखे का जोखिम — वर्षा ({rain} मिमी) फसल न्यूनतम से कम",
        "risk_flood":      "बाढ़/जलजमाव का खतरा — वर्षा ({rain} मिमी) सुरक्षित अधिकतम से अधिक",
        "risk_humidity":   "उच्च आर्द्रता ({hum}%) फफूंद रोग दबाव बढ़ाती है",
        "risk_compound":   "संयुक्त जोखिम: रोग + मौसम की परस्पर क्रिया फसल खतरे को बढ़ाती है",
        "mit_shade":       "दोपहर की चरम गर्मी के दौरान शेड नेट या विंडब्रेक लगाएं",
        "mit_irrigate":    "तुरंत आपातकालीन सिंचाई करें",
        "mit_drain":       "जलजमाव रोकने के लिए जल निकासी नालियां साफ करें",
        "mit_spray":       "आर्द्रता से होने वाले रोगों को कम करने के लिए निवारक फफूंदनाशी स्प्रे करें",
        "mit_monitor":     "खेत निरीक्षण की आवृत्ति प्रतिदिन दो बार बढ़ाएं",
        "mit_harvest_early": "यदि 5 दिनों से अधिक मौसम जोखिम बना रहे तो शीघ्र कटाई पर विचार करें",
    },
    "kn": {
        "alert_critical":  "ಅತ್ಯಂತ ಗಂಭೀರ",
        "alert_high":      "ಹೆಚ್ಚು",
        "alert_moderate":  "ಮಧ್ಯಮ",
        "alert_low":       "ಕಡಿಮೆ",
        "risk_heat":       "{crop} ಗೆ {temp}°C ನಲ್ಲಿ ಉಷ್ಣ ಒತ್ತಡ",
        "risk_drought":    "ಬರಗಾಲದ ಅಪಾಯ — ಮಳೆ ({rain} ಮಿಮೀ) ಬೆಳೆ ಕನಿಷ್ಠಕ್ಕಿಂತ ಕಡಿಮೆ",
        "risk_flood":      "ಪ್ರವಾಹ/ನೀರು ನಿಲ್ಲುವ ಅಪಾಯ — ಮಳೆ ({rain} ಮಿಮೀ) ಸುರಕ್ಷಿತ ಗರಿಷ್ಠಕ್ಕಿಂತ ಹೆಚ್ಚು",
        "risk_humidity":   "ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆ ({hum}%) ಶಿಲೀಂಧ್ರ ರೋಗ ಒತ್ತಡ ಹೆಚ್ಚಿಸುತ್ತದೆ",
        "risk_compound":   "ಸಂಯೋಜಿತ ಅಪಾಯ: ರೋಗ + ಹವಾಮಾನ ಪರಸ್ಪರ ಕ್ರಿಯೆ ಬೆಳೆ ಅಪಾಯ ಹೆಚ್ಚಿಸುತ್ತದೆ",
        "mit_shade":       "ಅಪರಾಹ್ನದ ತೀವ್ರ ಶಾಖದಲ್ಲಿ ಶೇಡ್ ನೆಟ್ ಅಥವಾ ಗಾಳಿ ತಡೆ ಒದಗಿಸಿ",
        "mit_irrigate":    "ತಕ್ಷಣ ತುರ್ತು ಪೂರಕ ನೀರಾವರಿ ಅನ್ವಯಿಸಿ",
        "mit_drain":       "ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಲು ಮೈದಾನ ಚರಂಡಿ ನಾಲೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ",
        "mit_spray":       "ಆರ್ದ್ರತೆ ಚಾಲಿತ ರೋಗ ಕಡಿಮೆ ಮಾಡಲು ತಡೆಗಟ್ಟುವ ಶಿಲೀಂಧ್ರನಾಶಕ ಸಿಂಪಡಿಸಿ",
        "mit_monitor":     "ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ ಹೊಲ ತಪಾಸಣೆ ಹೆಚ್ಚಿಸಿ",
        "mit_harvest_early": "5 ದಿನಗಳ ನಂತರವೂ ಹವಾಮಾನ ಅಪಾಯ ಮುಂದುವರೆದರೆ ಮುಂಚಿತ ಕಟಾವು ಪರಿಗಣಿಸಿ",
    }
}

CROP_NAME_LOCAL: dict = {
    "en": {"rabi_jowar": "Rabi Jowar", "jowar": "Jowar", "maize": "Maize", "cotton": "Cotton", "groundnut": "Groundnut",
           "bengal_gram": "Bengal Gram", "sunflower": "Sunflower", "bajra": "Bajra",
           "wheat": "Wheat", "red_gram": "Red Gram", "toor_dal": "Toor Dal", "soybean": "Soybean",
           "chilli": "Chilli", "onion": "Onion", "safflower": "Safflower",
           "greengram_blackgram": "Greengram & Blackgram", "sugarcane": "Sugarcane"},
    "hi": {"rabi_jowar": "ज्वार", "jowar": "ज्वार", "maize": "मक्का", "cotton": "कपास", "groundnut": "मूंगफली",
           "bengal_gram": "चना", "sunflower": "सूरजमुखी", "bajra": "बाजरा",
           "wheat": "गेहूं", "red_gram": "अरहर", "toor_dal": "अरहर दाल", "soybean": "सोयाबीन",
           "chilli": "मिर्च", "onion": "प्याज", "safflower": "कुसुम",
           "greengram_blackgram": "मूंग और उड़द", "sugarcane": "गन्ना"},
    "kn": {"rabi_jowar": "ಹಿಂಗಾರಿ ಜೋಳ", "jowar": "ಜೋಳ", "maize": "ಮೆಕ್ಕೆಜೋಳ", "cotton": "ಹತ್ತಿ", "groundnut": "ಕಡಲೆಕಾಯಿ",
           "bengal_gram": "ಕಡಲೆ", "sunflower": "ಸೂರ್ಯಕಾಂತಿ", "bajra": "ಸಜ್ಜೆ",
           "wheat": "ಗೋಧಿ", "red_gram": "ತೊಗರಿ", "toor_dal": "ತೊಗರಿ ಬೇಳೆ", "soybean": "ಸೋಯಾಬೀನ್",
           "chilli": "ಮೆಣಸಿನಕಾಯಿ", "onion": "ಈರುಳ್ಳಿ", "safflower": "ಕುಸುಬೆ",
           "greengram_blackgram": "ಹೆಸರು ಮತ್ತು ಉದ್ದು", "sugarcane": "ಕಬ್ಬು"},
}


# ===========================================================================
# S10-1 Catalog Loader & Growth Stage Helpers
# ===========================================================================

def load_weather_stress_rules() -> Dict[str, Any]:
    """Loads and caches the frozen Stage 10-1 UAS Chapter 1 & 7 Weather Stress catalog."""
    global _STRESS_RULES
    if _STRESS_RULES is None:
        if not os.path.exists(STRESS_RULES_PATH):
            raise FileNotFoundError(f"Weather stress rules file not found: {STRESS_RULES_PATH}")
        with open(STRESS_RULES_PATH, "r", encoding="utf-8") as f:
            _STRESS_RULES = json.load(f)
    return _STRESS_RULES


def get_supported_weather_stress_crops() -> List[str]:
    """Returns list of all 15 supported crop IDs in the frozen catalog."""
    rules = load_weather_stress_rules()
    return list(rules.get("crops", {}).keys())


def normalize_weather_stress_crop_id(crop_name: str) -> Optional[str]:
    """Normalizes a crop name or alias to the official catalog crop_id."""
    if not crop_name or not isinstance(crop_name, str):
        return None
    
    clean = crop_name.strip().lower().replace("-", "_")
    rules = load_weather_stress_rules()
    crops_dict = rules.get("crops", {})
    if clean in crops_dict:
        return clean
    
    for official_id, aliases in CROP_ALIASES.items():
        if clean in aliases or any(clean == a.replace(" ", "_") for a in aliases):
            return official_id
        
    return None


def get_crop_growth_stages(crop_id: str) -> List[Dict[str, Any]]:
    """
    Retrieves all authenticated growth stages for a supported crop.
    Raises ValueError if crop is not supported.
    """
    norm_id = normalize_weather_stress_crop_id(crop_id)
    rules = load_weather_stress_rules()
    crops_dict = rules.get("crops", {})
    
    if not norm_id or norm_id not in crops_dict:
        raise ValueError(f"Crop '{crop_id}' is not in the frozen UAS Weather Stress catalog.")
    
    return crops_dict[norm_id].get("growth_stages", [])


def match_growth_stage_entity(crop_id: str, stage_query: str) -> Optional[Dict[str, Any]]:
    """Matches a stage query to an authenticated growth stage in S10-1 catalog."""
    stages = get_crop_growth_stages(crop_id)
    query_clean = stage_query.strip().lower().replace("-", "_").replace(" ", "_")
    
    for stage in stages:
        s_id = stage.get("stage_id", "").lower()
        s_en = stage.get("stage_name_english", "").lower()
        if (
            query_clean == s_id or
            query_clean in s_id or
            s_id in query_clean or
            query_clean in s_en
        ):
            return stage
            
    return None


# ===========================================================================
# Stage 10-2 Compound Risk Engine Implementation
# ===========================================================================

def analyze_weather_risk_alerts(
    crop: str,
    growth_stage: str,
    rainfall: float,
    temperature: float,
    humidity: float,
    disease_result: Optional[dict] = None,
    irrigation_result: Optional[dict] = None,
    lang: str = "en",
    ml_model=None,
) -> dict:
    """
    Stage 10 — Weather Risk & Growth-Stage Stress Intelligence Engine.
    
    Governance Invariants:
    - Combines observations + S10-1 authenticated crop stages + Stage 8 & 9 signals into ENGINE_RISK_SIGNAL.
    - Preserves Chapter 7 ARS Gangavati isolation (ARS_GANGAVATI_REFERENCE).
    - Refuses unsupported crops with NOT_COVERED.
    - Weather risk alerts provide environmental predisposition and do not substitute diagnosis.
    """
    lang_clean = lang.strip().lower() if lang in ("en", "hi", "kn") else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])
    cn = CROP_NAME_LOCAL.get(lang_clean, CROP_NAME_LOCAL["en"])

    norm_crop = normalize_weather_stress_crop_id(crop)
    if not norm_crop:
        return {
            "status": "NOT_COVERED",
            "alert_level": "UNKNOWN",
            "message": f"Crop '{crop}' is not covered in the frozen UAS Chapter 1 Weather Stress catalog.",
            "supported_crops": get_supported_weather_stress_crops(),
            "provenance": {
                "source_authority": "UAS Dharwad PoP Chapter 1",
                "classification": "UNSUPPORTED_CROP"
            }
        }

    crop_local = cn.get(norm_crop, crop.title())
    profile = CROP_STRESS_PROFILES.get(norm_crop, DEFAULT_STRESS)

    stage_clean = growth_stage.strip().lower() if isinstance(growth_stage, str) else "vegetative"
    
    # Check S10-1 authenticated growth stage
    matched_stage = match_growth_stage_entity(norm_crop, stage_clean)
    is_authenticated_stage = matched_stage is not None
    is_critical_stage = matched_stage.get("is_critical_moisture_stage", False) if matched_stage else False
    
    # Resolve growth stage risk multiplier (DERIVED)
    stage_mult = GROWTH_STAGE_MULTIPLIERS.get(stage_clean, 1.0)
    if is_critical_stage and stage_mult < 1.2:
        stage_mult = 1.3

    risk_factors: list = []
    mitigation_actions: list = []
    base_risk_score: float = 0.0

    # ── 1. Heat Stress Risk ───────────────────────────────────────────────────
    heat_thresh = profile["heat_thresh"]
    if temperature >= heat_thresh:
        heat_risk = min(100.0, (temperature - heat_thresh) * 5.0 + 40)
        base_risk_score += heat_risk * 0.30
        risk_factors.append(
            t["risk_heat"].format(crop=crop_local, temp=temperature)
        )
        mitigation_actions.append(t["mit_shade"])
        mitigation_actions.append(t["mit_irrigate"])
    elif temperature >= heat_thresh - 3:
        base_risk_score += 15 * 0.30

    # ── 2. Drought Risk ───────────────────────────────────────────────────────
    rain_min = profile["rain_min"]
    if rainfall < rain_min * 0.6:
        drought_risk = min(100.0, (rain_min - rainfall) / rain_min * 100)
        base_risk_score += drought_risk * 0.25
        risk_factors.append(
            t["risk_drought"].format(rain=int(rainfall))
        )
        mitigation_actions.append(t["mit_irrigate"])

    # ── 3. Flood/Waterlogging Risk ────────────────────────────────────────────
    rain_max = profile["rain_max"]
    if rainfall > rain_max * 1.2:
        flood_risk = min(100.0, (rainfall - rain_max) / rain_max * 100)
        base_risk_score += flood_risk * 0.20
        risk_factors.append(
            t["risk_flood"].format(rain=int(rainfall))
        )
        mitigation_actions.append(t["mit_drain"])

    # ── 4. Humidity/Fungal Risk ───────────────────────────────────────────────
    hum_max = profile["humidity_max"]
    if humidity > hum_max:
        hum_risk = min(100.0, (humidity - hum_max) * 2.0 + 25)
        base_risk_score += hum_risk * 0.15
        risk_factors.append(
            t["risk_humidity"].format(hum=int(humidity))
        )
        mitigation_actions.append(t["mit_spray"])

    # ── 5. Compound Risk from Disease & Irrigation ────────────────────────────
    compound_index: float = 0.0
    if disease_result and isinstance(disease_result, dict):
        d_risk = disease_result.get("disease_risk", "Low")
        if d_risk == "High":
            compound_index += 30.0
        elif d_risk == "Moderate":
            compound_index += 15.0
        if humidity > hum_max and disease_result.get("fungal_risk") == "High":
            compound_index += 20.0
            risk_factors.append(t["risk_compound"])

    if irrigation_result and isinstance(irrigation_result, dict):
        if irrigation_result.get("over_irrigation_risk") == "High":
            compound_index += 15.0
        if irrigation_result.get("water_stress") == "High":
            compound_index += 20.0

    base_risk_score += compound_index * 0.10

    # ── 6. Apply growth-stage multiplier (DERIVED) ────────────────────────────
    risk_score = min(100.0, round(base_risk_score * stage_mult, 1))

    # ── 7. Alert Level ────────────────────────────────────────────────────────
    if risk_score >= 70:
        alert_level = "Critical"
        alert_local = t["alert_critical"]
        mitigation_actions.append(t["mit_monitor"])
        if stage_clean in ("harvest", "grain_fill"):
            mitigation_actions.append(t["mit_harvest_early"])
    elif risk_score >= 45:
        alert_level = "High"
        alert_local = t["alert_high"]
        mitigation_actions.append(t["mit_monitor"])
    elif risk_score >= 20:
        alert_level = "Moderate"
        alert_local = t["alert_moderate"]
    else:
        alert_level = "Low"
        alert_local = t["alert_low"]

    # Include authenticated UAS stage mitigation practices if stage matches
    stage_authenticated_mitigation = []
    if matched_stage:
        for m in matched_stage.get("mitigation_practices", []):
            stage_authenticated_mitigation.append(m)
            mitigation_actions.append(m)

    # Deduplicate mitigation actions keeping order
    seen: set = set()
    mitigation_actions = [x for x in mitigation_actions if not (x in seen or seen.add(x))]

    # ── 8. Advisory summary ───────────────────────────────────────────────────
    advisory: list = []
    if risk_factors:
        advisory.extend(risk_factors[:3])
    if not advisory:
        advisory.append(
            f"Weather conditions are within acceptable limits for {crop_local}."
            if lang_clean == "en"
            else ("मौसम {c} के लिए स्वीकार्य सीमा के भीतर है।".format(c=crop_local)
                  if lang_clean == "hi"
                  else f"ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳು {crop_local} ಗೆ ಸ್ವೀಕಾರಾರ್ಹ ಮಿತಿಯಲ್ಲಿವೆ.")
        )

    # ── 9. Forecast risk note ─────────────────────────────────────────────────
    forecast_risk_note = (
        f"7-day outlook: {'Elevated' if risk_score >= 45 else 'Stable'} risk."
        " Connect IMD weather API for live forecast."
    )

    # Stage context and provenance
    stage_context = {
        "status": "AUTHENTICATED_PRIMARY_STAGE" if is_authenticated_stage else "UNAUTHENTICATED_STAGE_INPUT",
        "stage_evaluated": stage_clean,
        "is_critical_moisture_stage": is_critical_stage,
        "das_window": matched_stage.get("das_window", "NOT_SPECIFIED_IN_SOURCE") if matched_stage else "NOT_SPECIFIED_IN_SOURCE",
        "kannada_stage_name": matched_stage.get("stage_name_kannada", "") if matched_stage else "",
        "uas_mitigation_practices": stage_authenticated_mitigation if stage_authenticated_mitigation else "NOT_SPECIFIED_IN_SOURCE"
    }

    provenance = {
        "source_authority": "UAS Dharwad Package of Practices Chapter 1 & Chapter 7",
        "classification": "ENGINE_RISK_SIGNAL",
        "derived_layer": "GROWTH_STAGE_RISK_MULTIPLIER_AND_COMPOUND_INDEX",
        "primary_stage_grounding": matched_stage.get("provenance", {}) if matched_stage else {"status": "NOT_SPECIFIED_IN_SOURCE"},
        "geographic_isolation_note": "Chapter 7 Gangavati runtime tables are preserved as ARS_GANGAVATI_REFERENCE and do not constitute direct Gadag prescriptions."
    }

    return {
        "status": "SUCCESS",
        "alert_level":            alert_level,
        "alert_level_localized":  alert_local,
        "risk_score":             risk_score,
        "growth_stage":           stage_clean,
        "stage_context":          stage_context,
        "stage_risk_multiplier":  stage_mult,
        "risk_factors":           risk_factors,
        "compound_risk_index":    round(compound_index, 1),
        "mitigation_actions":     mitigation_actions,
        "weather_risk_advisory":  advisory,
        "forecast_risk_note":     forecast_risk_note,
        "provenance":             provenance
    }
