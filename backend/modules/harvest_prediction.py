"""
⏳ Stage 12: Agricultural Harvest Window & Crop Maturity Intelligence Engine
backend/modules/harvest_prediction.py

Authoritative implementation grounded in:
1. Frozen S12-1 Harvest & Maturity Catalog: backend/data/crop_harvest_maturity_rules.json (15 crops, 33 active varietal records).
2. UAS Dharwad Package of Practices Chapter 1 (Crop Production Technologies, Book pp. 1-277 / PDF pp. 1-154).
3. Multi-objective synthesis of Sowing Timing (Stage 5), Weather & Stress (Stage 10), and Yield Performance (Stage 11).

Governance Invariants:
- UAS duration ranges, varietal durations, and maturity signs remain AUTHENTICATED_PRIMARY.
- Calendar date and window projections from sowing date are DERIVED.
- Harvest readiness, window, and maturity progress are MODEL_OUTPUT.
- Weather/quality/storage risks and delay days are ENGINE_RISK_SIGNAL.
- Observational maturity signs are qualitative field evidence; NEVER converted into invented numerical thresholds.
- Harvest moisture % is explicitly separated from safe storage moisture %.
- Unsupported crops return NOT_COVERED.
- Missing source fields remain NOT_SPECIFIED_IN_SOURCE.
"""

import os
import json
import math
import logging
from typing import Dict, Any, List, Optional

from backend.config.settings import CROP_HARVEST_PROFILES

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
HARVEST_RULES_PATH = os.path.join(DATA_DIR, "crop_harvest_maturity_rules.json")

# In-memory cached dataset
_HARVEST_RULES: Optional[Dict[str, Any]] = None

# Multi-lingual translations
TRANSLATIONS = {
    "en": {
        "Ready": "Ready",
        "Near Ready": "Near Ready",
        "Delayed": "Delayed",
        
        "Low": "Low",
        "Moderate": "Moderate",
        "High": "High",
        
        "Excellent": "Excellent",
        "Good": "Good",
        "Average": "Average",
        "Poor": "Poor",
        
        "months": {
            1: "January", 2: "February", 3: "March", 4: "April", 5: "May", 6: "June",
            7: "July", 8: "August", 9: "September", 10: "October", 11: "November", 12: "December"
        },
        
        "windows": {
            1: "Jan-Feb", 2: "Feb-Mar", 3: "Mar-Apr", 4: "Apr-May", 5: "May-Jun", 6: "Jun-Jul",
            7: "Jul-Aug", 8: "Aug-Sep", 9: "Sep-Oct", 10: "Oct-Nov", 11: "Nov-Dec", 12: "Dec-Jan"
        },
        
        # Advisories
        "adv_rain_heavy": "Avoid harvesting during heavy rainfall to prevent seed sprouting, mold, or rotting.",
        "adv_disease_alert": "Monitor crop maturity closely. High disease risk may prompt early harvesting.",
        "adv_normal": "Monitor crop maturity before harvest. Secure labor and transport resources early.",
        "adv_ready": "Harvest expected within 15 days. Clean storage units and arrange bag packaging.",
        "adv_storage_poor": "High moisture detected. Sun dry harvested produce to the safe storage moisture limit before bagging.",
        
        # Recommended actions
        "act_dry_grain": "Spread harvest on clean tarpaulins for solar drying to avoid fungal mold.",
        "act_apmc_transport": "Coordinate directly with e-NAM or local APMC channels to schedule immediate sale.",
        "act_harvest_schedule": "Schedule mechanical harvest in early morning to minimize heat stress on crop fibers.",
        "act_disease_check": "Conduct field sample cuts to verify seed hardness and physiological maturity."
    },
    "hi": {
        "Ready": "तैयार",
        "Near Ready": "तैयार होने के निकट",
        "Delayed": "विलंबित",
        
        "Low": "कम",
        "Moderate": "मध्यम",
        "High": "उच्च",
        
        "Excellent": "उत्कृष्ट",
        "Good": "अच्छा",
        "Average": "औसत",
        "Poor": "खराब",
        
        "months": {
            1: "जनवरी", 2: "फरवरी", 3: "मार्च", 4: "अप्रैल", 5: "मई", 6: "जून",
            7: "जुलाई", 8: "अगस्त", 9: "सितंबर", 10: "अक्टूबर", 11: "नवंबर", 12: "दिसंबर"
        },
        
        "windows": {
            1: "जनवरी-फरवरी", 2: "फरवरी-मार्च", 3: "मार्च-अप्रैल", 4: "अप्रैल-मई", 5: "मई-जून", 6: "जून-जुलाई",
            7: "जुलाई-अगस्त", 8: "अगस्त-सितंबर", 9: "सितंबर-अक्टूबर", 10: "अक्टूबर-नवंबर", 11: "नवंबर-दिसंबर", 12: "दिसंबर-जनवरी"
        },
        
        # Advisories
        "adv_rain_heavy": "बीज अंकुरण या सड़न को रोकने के लिए भारी बारिश के दौरान कटाई से बचें।",
        "adv_disease_alert": "फसल परिपक्वता की बारीकी से निगरानी करें। उच्च रोग जोखिम शुरुआती कटाई का कारण बन सकता है।",
        "adv_normal": "कटाई से पहले फसल की परिपक्वता की निगरानी करें। श्रम और परिवहन संसाधनों को पहले से सुरक्षित करें।",
        "adv_ready": "15 दिनों के भीतर कटाई की उम्मीद है। भंडारण इकाइयों को साफ करें और बोरी पैकेजिंग की व्यवस्था करें।",
        "adv_storage_poor": "उच्च नमी दर्ज। बोरे में भरने से पहले कटी हुई उपज को सुरक्षित भंडारण नमी तक सुखाएं।",
        
        # Recommended actions
        "act_dry_grain": "फफूंद से बचने के लिए कटी हुई फसल को धूप में सुखाने के लिए साफ तिरपाल पर फैलाएं।",
        "act_apmc_transport": "तत्काल बिक्री निर्धारित करने के लिए सीधे e-NAM या स्थानीय APMC चैनलों से संपर्क करें।",
        "act_harvest_schedule": "फसल के रेशों पर गर्मी के तनाव को कम करने के लिए सुबह जल्दी यांत्रिक कटाई का समय निर्धारित करें।",
        "act_disease_check": "बीज की कठोरता और शारीरिक परिपक्वता को सत्यापित करने के लिए खेत के नमूनों की कटाई करें।"
    },
    "kn": {
        "Ready": "ಸಿದ್ಧವಾಗಿದೆ",
        "Near Ready": "ಸಿದ್ಧತೆಯ ಹತ್ತಿರ",
        "Delayed": "ವಿಳಂಬವಾಗಿದೆ",
        
        "Low": "ಕಡಿಮೆ",
        "Moderate": "ಮಧ್ಯಮ",
        "High": "ಹೆಚ್ಚು",
        
        "Excellent": "ಅತ್ಯುತ್ತಮ",
        "Good": "ಉತ್ತಮ",
        "Average": "ಸಾಧಾರಣ",
        "Poor": "ಕಡಿಮೆ",
        
        "months": {
            1: "ಜನವರಿ", 2: "ಫೆಬ್ರವರಿ", 3: "ಮಾರ್ಚ್", 4: "ಏಪ್ರಿಲ್", 5: "ಮೇ", 6: "ಜೂನ್",
            7: "ಜುಲೈ", 8: "ಆಗಸ್ಟ್", 9: "ಸೆಪ್ಟೆಂಬರ್", 10: "ಅಕ್ಟೋಬರ್", 11: "ನವೆಂಬರ್", 12: "ಡಿಸೆಂಬರ್"
        },
        
        "windows": {
            1: "ಜನವರಿ-ಫೆಬ್ರವರಿ", 2: "ಫೆಬ್ರವರಿ-ಮಾರ್ಚ್", 3: "ಮಾರ್ಚ್-ಏಪ್ರಿಲ್", 4: "ಏಪ್ರಿಲ್-ಮೇ", 5: "ಮೇ-ಜೂನ್", 6: "ಜೂನ್-ಜುಲೈ",
            7: "ಜುಲೈ-ಆಗಸ್ಟ್", 8: "ಆಗಸ್ಟ್-ಸೆಪ್ಟೆಂಬರ್", 9: "ಸೆಪ್ಟೆಂಬರ್-ಅಕ್ಟೋಬರ್", 10: "ಅಕ್ಟೋಬರ್-ನವೆಂಬರ್", 11: "ನವೆಂಬರ್-ಡಿಸೆಂಬರ್", 12: "ಡಿಸೆಂಬರ್-ಜನವರಿ"
        },
        
        # Advisories
        "adv_rain_heavy": "ಬೀಜ ಮೊಳಕೆಯೊಡೆಯುವುದನ್ನು ಅಥವಾ ಕೊಳೆಯುವುದನ್ನು ತಡೆಯಲು ಅತಿಯಾದ ಮಳೆಯ ಸಮಯದಲ್ಲಿ ಕೊಯ್ಲು ಮಾಡುವುದನ್ನು ತಪ್ಪಿಸಿ.",
        "adv_disease_alert": "ಬೆಳೆಯ ಪಕ್ವತೆಯನ್ನು ಸೂಕ್ಷ್ಮವಾಗಿ ಗಮನಿಸಿ. ಹೆಚ್ಚಿನ ರೋಗದ ಅಪಾಯವಿದ್ದರೆ ಮುಂಚಿತವಾಗಿ ಕೊಯ್ಲು ಮಾಡಲು ಸಿದ್ಧರಾಗಿ.",
        "adv_normal": "ಕೊಯ್ಲು ಮಾಡುವ ಮೊದಲು ಬೆಳೆಯ ಪಕ್ವತೆಯನ್ನು ಗಮನಿಸಿ. ಕಾರ್ಮಿಕರು ಮತ್ತು ಸಾರಿಗೆ ವ್ಯವಸ್ಥೆಯನ್ನು ಮುಂಚಿತವಾಗಿ ಕಾಯ್ದಿರಿಸಿ.",
        "adv_ready": "15 ದಿನಗಳ ಒಳಗೆ ಕೊಯ್ಲು ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ದಾಸ್ತಾನು ಕೋಣೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ ಮತ್ತು ಚೀಲಗಳ ವ್ಯವಸ್ಥೆ ಮಾಡಿ.",
        "adv_storage_poor": "ಹೆಚ್ಚಿನ ತೇವಾಂಶ ಕಂಡುಬಂದಿದೆ. ಚೀಲಗಳಲ್ಲಿ ತುಂಬುವ ಮುನ್ನ ಕೊಯ್ಲು ಮಾಡಿದ ಬೆಳೆಯನ್ನು ಶಿಫಾರಸು ಮಾಡಿದ ಸುರಕ್ಷಿತ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ.",
        
        # Recommended actions
        "act_dry_grain": "ಶಿಲೀಂಧ್ರ ಬಾಧೆಯನ್ನು ತಪ್ಪಿಸಲು ಕೊಯ್ಲು ಮಾಡಿದ ಧಾನ್ಯಗಳನ್ನು ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಲು ಸ್ವಚ್ಛವಾದ ಪ್ಲಾಸ್ಟಿಕ್ ಹಾಳೆಗಳ ಮೇಲೆ ಹರಡಿ.",
        "act_apmc_transport": "ತಕ್ಷಣದ ಮಾರಾಟಕ್ಕಾಗಿ ಇ-ನ್ಯಾಮ್ (e-NAM) ಅಥವಾ ಸ್ಥಳೀಯ ಎಪಿಎಂಸಿ ಅಧಿಕಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ.",
        "act_harvest_schedule": "ಬೆಳೆಯ ನಾರುಗಳ ಮೇಲಿನ ಶಾಖದ ಒತ್ತಡವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಮುಂಜಾನೆ ಯಾಂತ್ರಿಕ ಕೊಯ್ಲು ಮಾಡಲು ನಿಗದಿಪಡಿಸಿ.",
        "act_disease_check": "ಬೀಜದ ಗಡಸುತನ ಮತ್ತು ದೈಹಿಕ ಪಕ್ವತೆಯನ್ನು ಪರಿಶೀಲಿಸಲು ಮಾದರಿ ಕತ್ತರಿಸುವಿಕೆ ನಡೆಸಿ."
    }
}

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
    "chilli": ["chilli", "chili", "menasinakayi", "mirchi", "chilli_byadgi"],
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


# ===========================================================================
# S12-1 Frozen Catalog Loader & Helpers
# ===========================================================================

def load_harvest_maturity_rules() -> Dict[str, Any]:
    """Loads and caches the frozen Stage 12-1 UAS Chapter 1 Harvest & Maturity catalog."""
    global _HARVEST_RULES
    if _HARVEST_RULES is None:
        if not os.path.exists(HARVEST_RULES_PATH):
            raise FileNotFoundError(f"Harvest rules file not found: {HARVEST_RULES_PATH}")
        with open(HARVEST_RULES_PATH, "r", encoding="utf-8") as f:
            _HARVEST_RULES = json.load(f)
    return _HARVEST_RULES


def get_supported_harvest_crops() -> List[str]:
    """Returns list of all 15 supported crop IDs in the frozen catalog."""
    rules = load_harvest_maturity_rules()
    return list(rules.get("crops", {}).keys())


def normalize_harvest_crop_id(crop_name: str) -> Optional[str]:
    """Normalizes a user crop name or alias to the official catalog crop_id."""
    if not crop_name or not isinstance(crop_name, str):
        return None
    
    clean = crop_name.strip().lower().replace("-", "_")
    rules = load_harvest_maturity_rules()
    crops_dict = rules.get("crops", {})
    if clean in crops_dict:
        return clean

    for official_id, aliases in CROP_ALIASES.items():
        if clean in aliases or any(clean == a.replace(" ", "_") for a in aliases):
            return official_id

    # Try stripping suffix modifiers
    base_candidate = clean
    for suffix in ["_bt_irrigated", "_rainfed", "_irrigated", "_bt", "_hybrid", "_deshi", "_dch32"]:
        if base_candidate.endswith(suffix):
            base_candidate = base_candidate[:-len(suffix)]
            break
            
    if base_candidate in crops_dict:
        return base_candidate

    for official_id, aliases in CROP_ALIASES.items():
        if base_candidate in aliases or any(base_candidate == a.replace(" ", "_") for a in aliases):
            return official_id

    for official_id, aliases in CROP_ALIASES.items():
        clean_parts = clean.split("_")
        if any(a in clean_parts for a in aliases if len(a) > 2):
            return official_id

    return None


def get_crop_harvest_rules(crop_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves full authenticated harvest rule record for crop."""
    norm_id = normalize_harvest_crop_id(crop_id)
    if not norm_id:
        return None
    rules = load_harvest_maturity_rules()
    return rules.get("crops", {}).get(norm_id)


def get_varietal_harvest_duration(crop_id: str, variety_name: Optional[str]) -> Optional[Dict[str, Any]]:
    """Retrieves authenticated varietal duration record if variety matches one of the 33 active varieties."""
    if not variety_name or not isinstance(variety_name, str):
        return None
    
    crop_data = get_crop_harvest_rules(crop_id)
    if not crop_data:
        return None
    
    varieties = crop_data.get("duration", {}).get("varietal_durations", [])
    v_clean = variety_name.strip().lower().replace("-", "").replace(" ", "").replace("_", "")
    for var in varieties:
        var_norm = var.get("variety", "").strip().lower().replace("-", "").replace(" ", "").replace("_", "")
        if v_clean == var_norm or v_clean in var_norm or var_norm in v_clean:
            return var
            
    return None


# ===========================================================================
# S12-2 Harvest Prediction Engine
# ===========================================================================

def predict_harvest(
    crop: str,
    season: str = "kharif",
    sowing_result: Optional[dict] = None,
    weather_result: Optional[dict] = None,
    yield_result: Optional[dict] = None,
    variety: Optional[str] = None,
    lang: str = "en"
) -> dict:
    """
    Stage 12 — Agricultural Harvest Window & Crop Maturity Intelligence Engine.

    Args:
        crop: Crop identifier (e.g. 'cotton', 'bengal_gram', 'wheat')
        season: Growing season ('kharif', 'rabi', 'annual', 'summer')
        sowing_result: Result dict from Sowing Recommendation Engine (Stage 5)
        weather_result: Result dict from Weather & Stress Engine (Stage 10)
        yield_result: Result dict from Yield Prediction Engine (Stage 11)
        variety: Optional variety name (e.g. 'JG-11', 'GPBD-4')
        lang: Language code ('en', 'hi', 'kn')

    Returns:
        dict: Complete harvest prediction and maturity report with explicit layer classifications.
    """
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])

    norm_crop = normalize_harvest_crop_id(crop)
    if not norm_crop:
        return {
            "status": "NOT_COVERED",
            "message": f"Crop '{crop}' is not covered in the frozen UAS Chapter 1 Harvest catalog.",
            "supported_crops": get_supported_harvest_crops(),
            "provenance": {
                "source_authority": "UAS Dharwad PoP Chapter 1",
                "classification": "UNSUPPORTED_CROP"
            }
        }

    sowing_res = sowing_result if isinstance(sowing_result, dict) else {}
    weather_res = weather_result if isinstance(weather_result, dict) else {}
    yield_res = yield_result if isinstance(yield_result, dict) else {}
    season_clean = season.lower().strip() if isinstance(season, str) else "kharif"

    # 1. Retrieve Authenticated Primary Baseline & Varietal Durations
    crop_data = get_crop_harvest_rules(norm_crop) or {}
    gen_dur_obj = crop_data.get("duration", {}).get("general_duration_days", {})
    varietal_rec = get_varietal_harvest_duration(norm_crop, variety)

    base_duration = 120
    if varietal_rec and varietal_rec.get("duration_days"):
        import re
        nums = re.findall(r"\d+", varietal_rec.get("duration_days", ""))
        if len(nums) >= 2:
            base_duration = int(round((float(nums[0]) + float(nums[1])) / 2.0))
        elif nums:
            base_duration = int(nums[0])
    elif norm_crop in CROP_HARVEST_PROFILES:
        base_duration = CROP_HARVEST_PROFILES[norm_crop].get("duration_days", 120)
    elif gen_dur_obj.get("min_days") and gen_dur_obj.get("max_days"):
        base_duration = int(round((gen_dur_obj["min_days"] + gen_dur_obj["max_days"]) / 2.0))

    # 2. Environmental Delays & Stress Impact (ENGINE_RISK_SIGNAL)
    delay_days = 0
    climate_risk = weather_res.get("climate_risk", "Low")
    if climate_risk == "High":
        delay_days += 10

    disease_loss = yield_res.get("yield_loss_analysis", {}).get("disease_loss", 0.0)
    is_disease_high = disease_loss >= 20.0 or "High disease risk" in yield_res.get("limiting_factors", [])
    if is_disease_high:
        delay_days += 7

    # MODEL_OUTPUT: expected_harvest_days
    expected_harvest_days = base_duration + delay_days

    # 3. Calendar Projection Math (DERIVED)
    sowing_window = sowing_res.get("sowing_window", "")
    sowing_month_idx = 6  # default Kharif (June)
    if season_clean == "rabi":
        sowing_month_idx = 10  # default Rabi (October)

    sowing_window_lower = sowing_window.lower()
    months_map = {
        "january": 1, "february": 2, "march": 3, "april": 4, "may": 5, "june": 6,
        "july": 7, "august": 8, "september": 9, "october": 10, "november": 11, "december": 12,
        "jan": 1, "feb": 2, "mar": 3, "apr": 4, "jun": 6, "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12
    }
    for k, v in months_map.items():
        if k in sowing_window_lower:
            sowing_month_idx = v
            break

    months_duration = math.ceil(expected_harvest_days / 30.0)
    harvest_month_idx = (sowing_month_idx + months_duration) % 12
    if harvest_month_idx == 0:
        harvest_month_idx = 12

    expected_harvest_month = t["months"].get(harvest_month_idx, "November")
    harvest_window = t["windows"].get(harvest_month_idx, "Nov-Dec")

    # 4. Harvest Readiness & Maturity Progress (MODEL_OUTPUT)
    yield_score = yield_res.get("yield_score", 100)
    if yield_score >= 80 and climate_risk != "High":
        harvest_readiness = "Ready"
    elif yield_score >= 60 and climate_risk != "High":
        harvest_readiness = "Near Ready"
    else:
        harvest_readiness = "Delayed"
    harvest_readiness_localized = t[harvest_readiness]

    # 5. Risk Assessment (ENGINE_RISK_SIGNAL)
    excess_rainfall = weather_res.get("rainfall", 800) > 1200
    risk_count = sum([1 for cond in [excess_rainfall, is_disease_high, climate_risk == "High"] if cond])
    if risk_count >= 2:
        harvest_risk = "High"
    elif risk_count == 1:
        harvest_risk = "Moderate"
    else:
        harvest_risk = "Low"
    harvest_risk_localized = t[harvest_risk]

    # 6. Yield Maturity Score & Confidence (MODEL_OUTPUT / ENGINE_RISK_SIGNAL)
    weather_score = weather_res.get("weather_score", 100)
    yield_maturity_score = int(round((weather_score + yield_score) / 2.0))

    sowing_risk = sowing_res.get("sowing_risk_score", 0)
    harvest_confidence = 96.0
    harvest_confidence -= sowing_risk * 0.1
    if climate_risk == "High":
        harvest_confidence -= 10.0
    if is_disease_high:
        harvest_confidence -= 8.0
    harvest_confidence = max(65.0, min(98.0, round(harvest_confidence, 1)))

    # 7. Storage Readiness & Quality Risk (ENGINE_RISK_SIGNAL)
    if yield_score >= 85 and climate_risk != "High":
        storage_readiness = "Excellent"
    elif yield_score >= 70:
        storage_readiness = "Good"
    elif yield_score >= 50:
        storage_readiness = "Average"
    else:
        storage_readiness = "Poor"
    storage_readiness_localized = t[storage_readiness]

    high_humidity = weather_res.get("humidity", 60) > 75
    quality_risk_count = sum([1 for cond in [high_humidity, is_disease_high, excess_rainfall] if cond])
    if quality_risk_count >= 2:
        quality_risk = "High"
    elif quality_risk_count == 1:
        quality_risk = "Moderate"
    else:
        quality_risk = "Low"
    quality_risk_localized = t[quality_risk]

    # 8. Compile Advisories & Recommended Actions
    harvest_advisory = []
    recommended_actions = []

    if excess_rainfall:
        harvest_advisory.append(t["adv_rain_heavy"])
        recommended_actions.append(t["act_dry_grain"])
    
    if is_disease_high:
        harvest_advisory.append(t["adv_disease_alert"])
        recommended_actions.append(t["act_disease_check"])

    if harvest_readiness == "Ready":
        harvest_advisory.append(t["adv_ready"])
        recommended_actions.append(t["act_harvest_schedule"])
        recommended_actions.append(t["act_apmc_transport"])

    if storage_readiness in ["Average", "Poor"]:
        harvest_advisory.append(t["adv_storage_poor"])
        recommended_actions.append(t["act_dry_grain"])

    if not harvest_advisory:
        harvest_advisory.append(t["adv_normal"])
        recommended_actions.append(t["act_harvest_schedule"])

    seen_act = set()
    deduped_actions = [x for x in recommended_actions if not (x in seen_act or seen_act.add(x))]

    # 9. Provenance & Multi-tier Grounding
    governance_provenance = {
        "source_authority": "UAS Dharwad Package of Practices Chapter 1",
        "duration_grounding": {
            "classification": "AUTHENTICATED_PRIMARY",
            "general_duration_range": gen_dur_obj.get("value_range", "NOT_SPECIFIED_IN_SOURCE"),
            "book_page": gen_dur_obj.get("book_page"),
            "pdf_page": gen_dur_obj.get("pdf_page"),
            "source_text_kannada": gen_dur_obj.get("source_text_kannada", "NOT_SPECIFIED_IN_SOURCE"),
            "varietal_grounding": {
                "status": "AUTHENTICATED_VARIETY" if varietal_rec else "NO_VARIETY_SPECIFIED_OR_UNLISTED",
                "variety": varietal_rec.get("variety") if varietal_rec else (variety if variety else "NONE"),
                "variety_duration": varietal_rec.get("duration_days", "NOT_SPECIFIED_IN_SOURCE") if varietal_rec else "NOT_SPECIFIED_IN_SOURCE",
                "book_page": varietal_rec.get("book_page") if varietal_rec else None,
                "pdf_page": varietal_rec.get("pdf_page") if varietal_rec else None,
                "source_text_kannada": varietal_rec.get("source_text_kannada", "NOT_SPECIFIED_IN_SOURCE") if varietal_rec else "NOT_SPECIFIED_IN_SOURCE"
            }
        },
        "maturity_indicators_observational": crop_data.get("maturity_indicators", []),
        "harvest_moisture_grounding": crop_data.get("harvest_moisture", {}),
        "safe_storage_moisture_grounding": crop_data.get("safe_storage_moisture", {}),
        "post_harvest_handling_guidelines": crop_data.get("post_harvest_handling", []),
        "model_output_classification": "MODEL_OUTPUT",
        "derived_calendar_classification": "DERIVED",
        "risk_signals_classification": "ENGINE_RISK_SIGNAL",
        "governance_invariant_disclaimer": "A model-predicted harvest timeline is classified as MODEL_OUTPUT and must NEVER be represented as a UAS-guaranteed harvest date. UAS maturity criteria and duration ranges represent research station guidelines under recommended Package of Practices."
    }

    return {
        "status": "SUCCESS",
        "expected_harvest_days": expected_harvest_days,
        "expected_harvest_month": expected_harvest_month,
        "harvest_readiness": harvest_readiness,
        "harvest_readiness_localized": harvest_readiness_localized,
        "harvest_risk": harvest_risk,
        "harvest_risk_localized": harvest_risk_localized,
        "harvest_window": harvest_window,
        "yield_maturity_score": yield_maturity_score,
        "harvest_confidence": harvest_confidence,
        "delay_days": delay_days,
        "storage_readiness": storage_readiness,
        "storage_readiness_localized": storage_readiness_localized,
        "quality_risk": quality_risk,
        "quality_risk_localized": quality_risk_localized,
        "harvest_advisory": harvest_advisory,
        "recommended_actions": deduped_actions,
        "provenance": governance_provenance
    }
