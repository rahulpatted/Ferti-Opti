"""
📈 Stage 11: Agricultural Yield Prediction Intelligence Engine
backend/modules/yield_prediction.py

Authoritative implementation grounded in:
1. Frozen S11-1 Yield Evidence Catalog: backend/data/crop_yield_benchmarks.json (15 crops, 31 benchmark records, 33 varietal records).
2. UAS Dharwad Package of Practices Chapter 1 (Crop Production Technologies, Book pp. 1-277 / PDF pp. 1-154).
3. Multi-objective synthesis of Soil (Stage 6), Weather (Stage 10), Sowing (Stage 5), Irrigation (Stage 8), Disease/IPM (Stage 9), and Fertilizer (Stage 7).

Governance Invariants:
- UAS yield ranges remain AUTHENTICATED_PRIMARY.
- Acreage and unit conversions remain DERIVED.
- Model predicted yield is MODEL_OUTPUT.
- Confidence, stability, and loss assessments are ENGINE_RISK_SIGNAL.
- A model prediction must NEVER be represented as a UAS-prescribed yield or guaranteed harvest outcome.
- Unsupported crops return NOT_COVERED.
- Missing source fields remain NOT_SPECIFIED_IN_SOURCE.
"""

import os
import json
import logging
from typing import Dict, Any, List, Optional, Tuple

from backend.config.settings import YIELD_THRESHOLDS, CROP_ECONOMICS

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
YIELD_BENCHMARKS_PATH = os.path.join(DATA_DIR, "crop_yield_benchmarks.json")

# In-memory cached dataset
_YIELD_BENCHMARKS: Optional[Dict[str, Any]] = None

# Multi-lingual translations
TRANSLATIONS = {
    "en": {
        "yield_unit": "quintal/hectare",
        "risk_high": "High",
        "risk_mod": "Moderate",
        "risk_low": "Low",
        "stability_high": "High",
        "stability_mod": "Moderate",
        "stability_low": "Low",
        "efficiency_exc": "Excellent",
        "efficiency_good": "Good",
        "efficiency_avg": "Average",
        "efficiency_poor": "Poor",
        
        # Advisories
        "adv_soil_suboptimal": "Soil health is sub-optimal (Score: {score}). Integrate organic compost or farmyard manure to boost microbiome activity.",
        "adv_climate_high_risk": "High climate risk warning. Monitor local weather forecasts closely and adopt crop shielding techniques.",
        "adv_water_high_stress": "High water stress detected. Implement drip/micro-irrigation and schedule watering during early morning or evening hours.",
        "adv_disease_high_risk": "High disease risk warning. Proactively monitor for fungal/pest outbreaks and apply recommended crop protection.",
        "adv_fert_deficit": "Severe fertilizer deficit. Follow FertiOpt-AI precision fertilizer plans and apply basal/top dressing splits immediately.",
        "adv_sowing_stress": "Sowing window was sub-optimal (Risk Score: {score}). Prioritize early vegetative care to recover establishment stress.",
        "adv_optimal": "Favorable environment and farming conditions. Maintain standard irrigation and weeding schedules to secure maximum yield.",
        
        # Recommended actions
        "act_soil_amendment": "Apply soil amendments and organic mulch to retain soil moisture and microbial activity.",
        "act_weather_shield": "Prepare drainage channels and windbreaks to shield crops from extreme weather anomalies.",
        "act_micro_irrigation": "Deploy micro-irrigation lines or execute supplemental watering to mitigate high plant moisture stress.",
        "act_pest_control": "Conduct field inspections twice a week and apply preventative organic biocides or neem oil formulations.",
        "act_precision_nutrient": "Execute targeted top-dressing of Urea/MOP as per growth stages to overcome soil nutrient shortages.",
        "act_foliar_spray": "Apply localized foliar micro-nutrient sprays (Zn, Fe) to stimulate cell division and growth under stress.",
        
        # Limiting factors
        "lim_soil": "Low soil fertility",
        "lim_weather": "High climate risk",
        "lim_water": "High water stress",
        "lim_disease": "High disease risk",
        "lim_fert": "Severe nutrient deficit",
        "lim_sowing": "Sub-optimal sowing window",
        
        # Suggestions
        "sug_soil": "Apply organic compost and green manure",
        "sug_weather": "Prepare weather shields and check forecasts",
        "sug_water": "Improve irrigation scheduling or deploy drip",
        "sug_disease": "Monitor fungal outbreaks and apply pest control",
        "sug_fert": "Follow precision fertilizer plans immediately",
        "sug_sowing": "Enhance early vegetative care and watering"
    },
    "hi": {
        "yield_unit": "quintal/hectare",
        "risk_high": "उच्च",
        "risk_mod": "मध्यम",
        "risk_low": "कम",
        "stability_high": "उच्च",
        "stability_mod": "मध्यम",
        "stability_low": "कम",
        "efficiency_exc": "उत्कृष्ट",
        "efficiency_good": "अच्छा",
        "efficiency_avg": "औसत",
        "efficiency_poor": "खराब",
        
        # Advisories
        "adv_soil_suboptimal": "मिट्टी का स्वास्थ्य उप-अनुकूल है (स्कोर: {score})। सूक्ष्मजीव गतिविधि बढ़ाने के लिए जैविक खाद या गोबर की खाद मिलाएं।",
        "adv_climate_high_risk": "उच्च जलवायु जोखिम की चेतावनी। स्थानीय मौसम के पूर्वानुमानों की बारीकी से निगरानी करें और सुरक्षात्मक तकनीकें अपनाएं।",
        "adv_water_high_stress": "उच्च जल तनाव दर्ज। ड्रिप/सूक्ष्म सिंचाई का उपयोग करें और सुबह जल्दी या शाम को पानी देने का समय निर्धारित करें।",
        "adv_disease_high_risk": "उच्च रोग जोखिम की चेतावनी। कीट/कवक के प्रकोप की सक्रिय रूप से निगरानी करें और अनुशंसित फसल सुरक्षा लागू करें।",
        "adv_fert_deficit": "उर्वरक की गंभीर कमी। FertiOpt-AI सटीक उर्वरक योजनाओं का पालन करें और तुरंत बेसल/टॉप ड्रेसिंग खुराक डालें।",
        "adv_sowing_stress": "बुआई का समय अनुकूल नहीं था (जोखिम स्कोर: {score})। बुआई के तनाव से उबरने के लिए प्रारंभिक वनस्पति देखभाल को प्राथमिकता दें।",
        "adv_optimal": "अनुकूल पर्यावरण और कृषि परिस्थितियां। अधिकतम उपज सुनिश्चित करने के लिए मानक सिंचाई और निराई का काम जारी रखें।",
        
        # Recommended actions
        "act_soil_amendment": "मिट्टी की नमी और सूक्ष्मजीव गतिविधि को बनाए रखने के लिए मिट्टी के सुधारक और जैविक गीली घास (Mulch) का उपयोग करें।",
        "act_weather_shield": "चरम मौसमी समस्याओं से फसलों को बचाने के लिए जल निकासी नालियां और हवा अवरोधक तैयार करें।",
        "act_micro_irrigation": "उच्च नमी तनाव को कम करने के लिए माइक्रो-सिंचाई लाइनें बिछाएं या पूरक सिंचाई करें।",
        "act_pest_control": "सप्ताह में दो बार खेतों का निरीक्षण करें और निवारक जैविक कीटनाशक या नीम के तेल का छिड़काव करें।",
        "act_precision_nutrient": "पोषक तत्वों की कमी को दूर करने के लिए विकास चरणों के अनुसार यूरिया/एमओपी का लक्षित टॉप-ड्रेसिंग करें।",
        "act_foliar_spray": "तनाव के दौरान कोशिकाओं के विभाजन और वृद्धि को बढ़ावा देने के लिए स्थानीय स्तर पर सूक्ष्म पोषक तत्वों (Zn, Fe) का छिड़काव करें।",
        
        # Limiting factors
        "lim_soil": "कम मिट्टी उर्वरता",
        "lim_weather": "उच्च जलवायु जोखिम",
        "lim_water": "उच्च जल तनाव",
        "lim_disease": "उच्च रोग जोखिम",
        "lim_fert": "गंभीर पोषक तत्वों की कमी",
        "lim_sowing": "उप-अनुकूल बुआई का समय",
        
        # Suggestions
        "sug_soil": "जैविक खाद और हरी खाद का प्रयोग करें",
        "sug_weather": "मौसम सुरक्षा कवच तैयार करें और पूर्वानुमान देखें",
        "sug_water": "सिंचाई अनुसूची में सुधार करें या ड्रिप का उपयोग करें",
        "sug_disease": "कवक के प्रकोप की निगरानी करें और कीट नियंत्रण लागू करें",
        "sug_fert": "तुरंत सटीक उर्वरक योजना का पालन करें",
        "sug_sowing": "प्रारंभिक वनस्पति देखभाल और सिंचाई बढ़ाएं"
    },
    "kn": {
        "yield_unit": "quintal/hectare",
        "risk_high": "ಹೆಚ್ಚು",
        "risk_mod": "ಮಧ್ಯಮ",
        "risk_low": "ಕಡಿಮೆ",
        "stability_high": "ಹೆಚ್ಚು",
        "stability_mod": "ಮಧ್ಯಮ",
        "stability_low": "ಕಡಿಮೆ",
        "efficiency_exc": "ಅತ್ಯುತ್ತಮ",
        "efficiency_good": "ಉತ್ತಮ",
        "efficiency_avg": "ಸಾಧಾರಣ",
        "efficiency_poor": "ಕಡಿಮೆ",
        
        # Advisories
        "adv_soil_suboptimal": "ಮಣ್ಣಿನ ಆರೋಗ್ಯವು ಉತ್ತಮವಾಗಿಲ್ಲ (ಸ್ಕೋರ್: {score}). ಸೂಕ್ಷ್ಮಜೀವಿಗಳ ಚಟುವಟಿಕೆಯನ್ನು ಹೆಚ್ಚಿಸಲು ಸಾವಯವ ಗೊಬ್ಬರ ಅಥವಾ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರವನ್ನು ಸೇರಿಸಿ.",
        "adv_climate_high_risk": "ಹೆಚ್ಚಿನ ಹವಾಮಾನ ಅಪಾಯದ ಮುನ್ನೆಚ್ಚರಿಕೆ. ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಸೂಕ್ಷ್ಮವಾಗಿ ಗಮನಿಸಿ ಮತ್ತು ರಕ್ಷಣಾ ತಂತ್ರಗಳನ್ನು ಅಳವಡಿಸಿಕೊಳ್ಳಿ.",
        "adv_water_high_stress": "ಹೆಚ್ಚಿನ ನೀರಿನ ಒತ್ತಡ ಕಂಡುಬಂದಿದೆ. ಹನಿ/ಸೂಕ್ಷ್ಮ ನೀರಾವರಿಯನ್ನು ಬಳಸಿ ಮತ್ತು ಬೆಳಗಿನ ಜಾವ ಅಥವಾ ಸಂಜೆ ವೇಳೆಯಲ್ಲಿ ನೀರು ಹಾಯಿಸಿ.",
        "adv_disease_high_risk": "ಹೆಚ್ಚಿನ ಬೆಳೆ ರೋಗದ ಅಪಾಯದ ಮುನ್ನೆಚ್ಚರಿಕೆ. ಕೀಟ/ಶಿಲೀಂಧ್ರಗಳ ಬಾಧೆಯನ್ನು ನಿರಂತರವಾಗಿ ಗಮನಿಸಿ ಮತ್ತು ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆ ಸಂರಕ್ಷಣಾ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ.",
        "adv_fert_deficit": "ರಸಗೊಬ್ಬರದ ತೀವ್ರ ಕೊರತೆ. FertiOpt-AI ನಿಖರ ರಸಗೊಬ್ಬರ ಯೋಜನೆಗಳನ್ನು ಅನುಸರಿಸಿ ಮತ್ತು ತಕ್ಷಣವೇ ರಸಗೊಬ್ಬರವನ್ನು ಮೇಲುಗೊಬ್ಬರವಾಗಿ ಬಳಸಿ.",
        "adv_sowing_stress": "ಬಿತ್ತನೆ ಸಮಯವು ಸೂಕ್ತವಾಗಿರಲಿಲ್ಲ (ಅಪಾಯದ ಸ್ಕೋರ್: {score}). ಆರಂಭಿಕ ಬೆಳವಣಿಗೆಯ ಹಂತದಲ್ಲಿ ಬೆಳೆ ನಿರ್ವಹಣೆಗೆ ಹೆಚ್ಚಿನ ಆದ್ಯತೆ ನೀಡಿ.",
        "adv_optimal": "ಅನುಕೂಲಕರ ವಾತಾವರಣ ಮತ್ತು ಕೃಷಿ ಪರಿಸ್ಥಿತಿಗಳು. ಗರಿಷ್ಠ ಇಳುವರಿಯನ್ನು ಪಡೆಯಲು ಪ್ರಸ್ತುತ ನೀರಾವರಿ ಮತ್ತು ಕಳೆ ತೆಗೆಯುವ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಮುಂದುವರಿಸಿ.",
        
        # Recommended actions
        "act_soil_amendment": "ಮಣ್ಣಿನ ತೇವಾಂಶ ಮತ್ತು ಸೂಕ್ಷ್ಮಜೀವಿಗಳ ಚಟುವಟಿಕೆಯನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಲು ಸಾವಯವ ಹೊದಿಕೆ (Mulch) ಮತ್ತು ಮಣ್ಣಿನ ಸುಧಾರಕಗಳನ್ನು ಅನ್ವಯಿಸಿ.",
        "act_weather_shield": "ವಿಪರೀತ ಹವಾಮಾನ ವೈಪರೀತ್ಯಗಳಿಂದ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸಲು ಒಳಚರಂಡಿ ಕಾಲುವೆಗಳು ಮತ್ತು ತಡೆಗೋಡೆಗಳನ್ನು ನಿರ್ಮಿಸಿ.",
        "act_micro_irrigation": "ಹೆಚ್ಚಿನ ನೀರಿನ ಒತ್ತಡವನ್ನು ತಗ್ಗಿಸಲು ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ಕೊಳವೆಗಳನ್ನು ಅಳವಡಿಸಿ ಅಥವಾ ಪೂರಕ ನೀರಾವರಿಯನ್ನು ಒದಗಿಸಿ.",
        "act_pest_control": "ವಾರಕ್ಕೆ ಎರಡು ಬಾರಿ ಹೊಲದ ತಪಾಸಣೆ ನಡೆಸಿ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಸಾವಯವ ಕೀಟನಾಶಕಗಳು ಅಥವಾ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.",
        "act_precision_nutrient": "ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳ ಕೊರತೆಯನ್ನು ನಿವಾರಿಸಲು ಬೆಳೆ ಬೆಳವಣಿಗೆಯ ಹಂತಗಳಿಗೆ ತಕ್ಕಂತೆ ಯೂರಿಯಾ/ಎಂಒಪಿಯನ್ನು ಮೇಲುಗೊಬ್ಬರವಾಗಿ ಒದಗಿಸಿ.",
        "act_foliar_spray": "ಒತ್ತಡದ ಸಮಯದಲ್ಲಿ ಜೀವಕೋಶಗಳ ವಿಭಜನೆ ಮತ್ತು ಬೆಳವಣಿಗೆಯನ್ನು ಉತ್ತೇಜಿಸಲು ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳ (Zn, Fe) ಸಿಂಪರಣೆ ಕೈಗೊಳ್ಳಿ.",
        
        # Limiting factors
        "lim_soil": "ಕಡಿಮೆ ಮಣ್ಣಿನ ಫಲವತ್ತತೆ",
        "lim_weather": "ಹೆಚ್ಚಿನ ಹವಾಮಾನ ಅಪಾಯ",
        "lim_water": "ಹೆಚ್ಚಿನ ನೀರಿನ ಒತ್ತಡ",
        "lim_disease": "ಹೆಚ್ಚಿನ ಬೆಳೆ ರೋಗದ ಅಪಾಯ",
        "lim_fert": "ರಸಗೊಬ್ಬರದ ತೀವ್ರ ಕೊರತೆ",
        "lim_sowing": "ಸೂಕ್ತವಲ್ಲದ ಬಿತ್ತನೆ ಸಮಯ",
        
        # Suggestions
        "sug_soil": "ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ಹಸಿರು ಗೊಬ್ಬರವನ್ನು ಅನ್ವಯಿಸಿ",
        "sug_weather": "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಗಮನಿಸಿ ರಕ್ಷಣಾ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ",
        "sug_water": "ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಸುಧಾರಿಸಿ ಅಥವಾ ಹನಿ ನೀರಾವರಿ ಅಳವಡಿಸಿ",
        "sug_disease": "ಶಿಲೀಂಧ್ರಗಳ ಬಾಧೆಯನ್ನು ಗಮನಿಸಿ ಕೀಟನಾಶಕಗಳನ್ನು ಸಿಂಪಡಿಸಿ",
        "sug_fert": "ತಕ್ಷಣವೇ ನಿಖರ ರಸಗೊಬ್ಬರ ಯೋಜನೆಯನ್ನು ಅನುಸರಿಸಿ",
        "sug_sowing": "ಆರಂಭಿಕ ಬೆಳವಣಿಗೆಯ ಹಂತದಲ್ಲಿ ನೀರಾವರಿ ಮತ್ತು ಕಾಳಜಿ ಹೆಚ್ಚಿಸಿ"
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


# ===========================================================================
# S11-1 Catalog Loader & Helpers
# ===========================================================================

def load_yield_benchmarks() -> Dict[str, Any]:
    """Loads and caches the frozen Stage 11-1 UAS Chapter 1 Yield Benchmarks catalog."""
    global _YIELD_BENCHMARKS
    if _YIELD_BENCHMARKS is None:
        if not os.path.exists(YIELD_BENCHMARKS_PATH):
            raise FileNotFoundError(f"Yield benchmarks file not found: {YIELD_BENCHMARKS_PATH}")
        with open(YIELD_BENCHMARKS_PATH, "r", encoding="utf-8") as f:
            _YIELD_BENCHMARKS = json.load(f)
    return _YIELD_BENCHMARKS


def get_supported_yield_crops() -> List[str]:
    """Returns list of all 15 supported crop IDs in the frozen catalog."""
    rules = load_yield_benchmarks()
    return list(rules.get("crops", {}).keys())


def normalize_yield_crop_id(crop_name: str) -> Optional[str]:
    """Normalizes a user crop name or alias to the official catalog crop_id."""
    if not crop_name or not isinstance(crop_name, str):
        return None
    
    clean = crop_name.strip().lower().replace("-", "_")
    rules = load_yield_benchmarks()
    crops_dict = rules.get("crops", {})
    if clean in crops_dict:
        return clean

    for official_id, aliases in CROP_ALIASES.items():
        if clean in aliases or any(clean == a.replace(" ", "_") for a in aliases):
            return official_id

    # Try stripping suffix modifiers like _rainfed, _irrigated, _bt, _hybrid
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


def get_crop_yield_benchmarks(crop_id: str, production_context: str = "rainfed") -> Optional[Dict[str, Any]]:
    """Retrieves authenticated primary benchmark for crop and production context."""
    norm_id = normalize_yield_crop_id(crop_id)
    if not norm_id:
        return None
    
    rules = load_yield_benchmarks()
    crop_data = rules.get("crops", {}).get(norm_id, {})
    benchmarks = crop_data.get("benchmarks", [])
    
    ctx_clean = production_context.strip().lower() if isinstance(production_context, str) else "rainfed"
    for b in benchmarks:
        if b.get("production_context") == ctx_clean:
            return b
    return benchmarks[0] if benchmarks else None


def get_varietal_yield_potential(crop_id: str, variety_name: Optional[str]) -> Optional[Dict[str, Any]]:
    """Retrieves authenticated varietal potential record if variety matches."""
    if not variety_name or not isinstance(variety_name, str):
        return None
    
    norm_id = normalize_yield_crop_id(crop_id)
    if not norm_id:
        return None
    
    rules = load_yield_benchmarks()
    crop_data = rules.get("crops", {}).get(norm_id, {})
    varieties = crop_data.get("authenticated_varieties", [])
    
    v_clean = variety_name.strip().lower().replace("-", "").replace(" ", "").replace("_", "")
    for var in varieties:
        var_norm = var.get("variety_name", "").strip().lower().replace("-", "").replace(" ", "").replace("_", "")
        if v_clean == var_norm or v_clean in var_norm or var_norm in v_clean:
            return var
            
    return None


# ===========================================================================
# S11-2 Prediction Model Implementation
# ===========================================================================

def predict_yield(
    crop: str,
    soil_result: dict,
    weather_result: dict,
    sowing_result: dict,
    irrigation_result: dict,
    disease_result: dict,
    fertilizer_result: dict,
    area_hectares: float = 1.0,
    production_context: str = "rainfed",
    variety: Optional[str] = None,
    land_area: Optional[float] = None,
    area_unit: str = "ha",
    lang: str = "en"
) -> dict:
    """
    Stage 11 — Agricultural Yield Prediction Intelligence Engine.

    Args:
        crop: Target crop name (e.g. 'cotton', 'bengal_gram', 'wheat')
        soil_result: Result dict from Soil Intelligence Engine
        weather_result: Result dict from Weather Intelligence Engine
        sowing_result: Result dict from Sowing Recommendation Engine
        irrigation_result: Result dict from Smart Irrigation Engine
        disease_result: Result dict from Weather-driven Disease Engine / IPM
        fertilizer_result: Result dict from Fertilizer Optimizer
        area_hectares: Legacy farm size in hectares
        production_context: 'rainfed' or 'irrigated'
        variety: Optional variety name (e.g., 'JG-11', 'GPBD-4')
        land_area: Area in specified area_unit
        area_unit: 'ha', 'acre', 'gunta'
        lang: Language code ('en', 'hi', 'kn')

    Returns:
        dict: Complete yield prediction report with explicit layer classifications.
    """
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])

    norm_crop = normalize_yield_crop_id(crop)
    if not norm_crop:
        return {
            "status": "NOT_COVERED",
            "message": f"Crop '{crop}' is not covered in the frozen UAS Chapter 1 Yield catalog.",
            "supported_crops": get_supported_yield_crops(),
            "provenance": {
                "source_authority": "UAS Dharwad PoP Chapter 1",
                "classification": "UNSUPPORTED_CROP"
            }
        }

    # Resolve area and units
    final_area = land_area if land_area is not None else area_hectares
    try:
        area_float = float(final_area)
        if area_float <= 0:
            area_float = 1.0
    except (ValueError, TypeError):
        area_float = 1.0

    unit_clean = area_unit.strip().lower() if isinstance(area_unit, str) else "ha"
    if unit_clean in ["ha", "hectare", "hectares"]:
        area_ha = area_float
        unit_label = "ha"
    elif unit_clean in ["acre", "acres"]:
        area_ha = area_float * 0.404686
        unit_label = "acre"
    elif unit_clean in ["gunta", "guntas"]:
        area_ha = area_float * (0.404686 / 40.0)
        unit_label = "gunta"
    else:
        area_ha = area_float
        unit_label = "ha"

    # 1. Base Score setup (Synthesis of Stage 5, 6, 7, 8, 9, 10 signals)
    yield_score = 100.0

    # Soil Impact (Stage 6)
    soil_health = soil_result.get("soil_health_score", 100) if isinstance(soil_result, dict) else 100
    soil_loss = 0.0
    if soil_health < 60:
        yield_score -= 20.0
        soil_loss = 20.0

    # Weather Impact (Stage 10)
    climate_risk = weather_result.get("climate_risk", "Low") if isinstance(weather_result, dict) else "Low"
    weather_loss = 0.0
    if climate_risk == "High":
        yield_score -= 25.0
        weather_loss = 25.0

    # Irrigation Impact (Stage 8)
    water_stress = irrigation_result.get("water_stress", "Low") if isinstance(irrigation_result, dict) else "Low"
    water_stress_loss = 0.0
    if water_stress == "High":
        yield_score -= 15.0
        water_stress_loss = 15.0

    # Disease Impact (Stage 9)
    disease_risk = disease_result.get("disease_risk", "Low") if isinstance(disease_result, dict) else "Low"
    disease_loss = 0.0
    if disease_risk == "High":
        yield_score -= 20.0
        disease_loss = 20.0

    # Fertilizer Impact (Stage 7)
    severity_level = fertilizer_result.get("Severity_Level", "Optimal") if isinstance(fertilizer_result, dict) else "Optimal"
    fertilizer_loss = 0.0
    if severity_level == "Severe Deficit":
        yield_score -= 20.0
        fertilizer_loss = 20.0

    # Sowing Impact (Stage 5)
    sowing_risk = sowing_result.get("sowing_risk_score", 0) if isinstance(sowing_result, dict) else 0
    sowing_loss = round(sowing_risk * 0.2, 2)
    yield_score -= sowing_loss

    # Clamp yield score
    yield_score = max(10, min(100, int(round(yield_score))))

    # 2. Retrieve Authenticated UAS Primary Benchmark
    primary_benchmark = get_crop_yield_benchmarks(norm_crop, production_context=production_context)
    varietal_rec = get_varietal_yield_potential(norm_crop, variety)

    # Base yield baseline in q/ha (calibrated from CROP_ECONOMICS & authenticated UAS benchmarks)
    if norm_crop in CROP_ECONOMICS:
        base_yield = CROP_ECONOMICS[norm_crop].get("yield_q_ha", 20.0)
    elif crop and crop.lower().strip() in CROP_ECONOMICS:
        base_yield = CROP_ECONOMICS[crop.lower().strip()].get("yield_q_ha", 20.0)
    elif primary_benchmark and primary_benchmark.get("primary_value_range"):
        try:
            parts = [float(x.strip()) for x in primary_benchmark["primary_value_range"].split("-")]
            base_yield = sum(parts) / len(parts)
        except Exception:
            base_yield = 20.0
    else:
        base_yield = 20.0

    # 3. Model Predicted Yield (MODEL_OUTPUT)
    predicted_yield_q_ha = round(base_yield * (yield_score / 100.0), 2)
    predicted_yield_total = round(predicted_yield_q_ha * area_ha, 2)
    predicted_yield_acre = round(predicted_yield_q_ha * 0.404686, 2)

    # 4. Classifications & Stability (ENGINE_RISK_SIGNAL)
    high_threshold = YIELD_THRESHOLDS.get("high_yield_score", 85)
    medium_threshold = YIELD_THRESHOLDS.get("medium_yield_score", 70)

    if yield_score >= high_threshold:
        yield_risk = "Low"
        yield_risk_localized = t["risk_low"]
        yield_efficiency = "Excellent"
        yield_efficiency_localized = t["efficiency_exc"]
    elif yield_score >= medium_threshold:
        yield_risk = "Moderate"
        yield_risk_localized = t["risk_mod"]
        yield_efficiency = "Good"
        yield_efficiency_localized = t["efficiency_good"]
    elif yield_score >= 50:
        yield_risk = "High"
        yield_risk_localized = t["risk_high"]
        yield_efficiency = "Average"
        yield_efficiency_localized = t["efficiency_avg"]
    else:
        yield_risk = "High"
        yield_risk_localized = t["risk_high"]
        yield_efficiency = "Poor"
        yield_efficiency_localized = t["efficiency_poor"]

    yield_potential = yield_efficiency
    yield_potential_localized = yield_efficiency_localized

    # Yield Stability
    high_count = sum([
        1 for cond in [climate_risk == "High", disease_risk == "High", water_stress == "High"] if cond
    ])
    if high_count >= 2:
        yield_stability = "Low"
        yield_stability_localized = t["stability_low"]
    elif high_count == 1:
        yield_stability = "Moderate"
        yield_stability_localized = t["stability_mod"]
    else:
        yield_stability = "High"
        yield_stability_localized = t["stability_high"]

    # Yield Confidence Score
    yield_confidence = 95.0
    yield_confidence -= sowing_risk * 0.1
    if soil_health < 60:
        yield_confidence -= 5.0
    if climate_risk == "High":
        yield_confidence -= 10.0
    if water_stress == "High":
        yield_confidence -= 8.0
    if disease_risk == "High":
        yield_confidence -= 8.0
    if severity_level == "Severe Deficit":
        yield_confidence -= 5.0
    yield_confidence = max(65.0, min(98.0, round(yield_confidence, 1)))

    # 5. Yield Loss Analysis (ENGINE_RISK_SIGNAL)
    yield_loss_analysis = {
        "soil_loss": soil_loss,
        "weather_loss": weather_loss,
        "water_stress_loss": water_stress_loss,
        "disease_loss": disease_loss,
        "fertilizer_loss": fertilizer_loss,
        "sowing_loss": sowing_loss
    }

    # 6. Limiting Factors & Advisories
    limiting_factors = []
    improvement_suggestions = []
    yield_advisory = []
    recommended_actions = []

    if soil_health < 60:
        limiting_factors.append(t["lim_soil"])
        improvement_suggestions.append(t["sug_soil"])
        yield_advisory.append(t["adv_soil_suboptimal"].format(score=soil_health))
        recommended_actions.append(t["act_soil_amendment"])

    if climate_risk == "High":
        limiting_factors.append(t["lim_weather"])
        improvement_suggestions.append(t["sug_weather"])
        yield_advisory.append(t["adv_climate_high_risk"])
        recommended_actions.append(t["act_weather_shield"])

    if water_stress == "High":
        limiting_factors.append(t["lim_water"])
        improvement_suggestions.append(t["sug_water"])
        yield_advisory.append(t["adv_water_high_stress"])
        recommended_actions.append(t["act_micro_irrigation"])

    if disease_risk == "High":
        limiting_factors.append(t["lim_disease"])
        improvement_suggestions.append(t["sug_disease"])
        yield_advisory.append(t["adv_disease_high_risk"])
        recommended_actions.append(t["act_pest_control"])

    if severity_level == "Severe Deficit":
        limiting_factors.append(t["lim_fert"])
        improvement_suggestions.append(t["sug_fert"])
        yield_advisory.append(t["adv_fert_deficit"])
        recommended_actions.append(t["act_precision_nutrient"])

    if sowing_risk > 30:
        limiting_factors.append(t["lim_sowing"])
        improvement_suggestions.append(t["sug_sowing"])
        yield_advisory.append(t["adv_sowing_stress"].format(score=sowing_risk))
        recommended_actions.append(t["act_foliar_spray"])

    if not yield_advisory:
        yield_advisory.append(t["adv_optimal"])
        recommended_actions.append(t["act_soil_amendment"])
        recommended_actions.append(t["act_precision_nutrient"])

    seen_act = set()
    deduped_actions = [x for x in recommended_actions if not (x in seen_act or seen_act.add(x))]
    
    seen_sug = set()
    deduped_suggestions = [x for x in improvement_suggestions if not (x in seen_sug or seen_sug.add(x))]

    # 7. Layer Separation Provenance & Disclaimers
    governance_provenance = {
        "source_authority": "UAS Dharwad Package of Practices Chapter 1",
        "primary_benchmark_grounding": {
            "classification": primary_benchmark.get("classification", "NOT_SPECIFIED_IN_SOURCE") if primary_benchmark else "NOT_SPECIFIED_IN_SOURCE",
            "production_context": production_context,
            "primary_value_range": primary_benchmark.get("primary_value_range", "NOT_SPECIFIED_IN_SOURCE") if primary_benchmark else "NOT_SPECIFIED_IN_SOURCE",
            "primary_unit": primary_benchmark.get("primary_unit", "NOT_SPECIFIED_IN_SOURCE") if primary_benchmark else "NOT_SPECIFIED_IN_SOURCE",
            "book_page": primary_benchmark.get("provenance", {}).get("book_page") if primary_benchmark else None,
            "pdf_page": primary_benchmark.get("provenance", {}).get("pdf_page") if primary_benchmark else None,
            "source_text_kannada": primary_benchmark.get("provenance", {}).get("source_text_kannada") if primary_benchmark else "NOT_SPECIFIED_IN_SOURCE"
        },
        "varietal_benchmark_grounding": {
            "status": "AUTHENTICATED_VARIETY" if varietal_rec else "NO_VARIETY_SPECIFIED_OR_UNLISTED",
            "variety_name": varietal_rec.get("variety_name") if varietal_rec else (variety if variety else "NONE"),
            "potential_yield_primary": varietal_rec.get("potential_yield_primary", "NOT_SPECIFIED_IN_SOURCE") if varietal_rec else "NOT_SPECIFIED_IN_SOURCE",
            "duration_days": varietal_rec.get("duration_days", "NOT_SPECIFIED_IN_SOURCE") if varietal_rec else "NOT_SPECIFIED_IN_SOURCE"
        },
        "model_output_classification": "MODEL_OUTPUT",
        "derived_scaling_classification": "DERIVED",
        "risk_signals_classification": "ENGINE_RISK_SIGNAL",
        "governance_invariant_disclaimer": "A model-predicted yield is classified as MODEL_OUTPUT and must NEVER be represented as a UAS-prescribed yield or guaranteed harvest outcome. UAS benchmarks represent research station potential under recommended Package of Practices."
    }

    return {
        "status": "SUCCESS",
        "predicted_yield": predicted_yield_q_ha,
        "predicted_yield_q_ha": predicted_yield_q_ha,
        "predicted_yield_total": predicted_yield_total,
        "predicted_yield_per_acre": predicted_yield_acre,
        "farmer_land_area": area_float,
        "farmer_area_unit": unit_label,
        "yield_unit": t["yield_unit"],
        "yield_score": yield_score,
        "yield_confidence": yield_confidence,
        "yield_loss_analysis": yield_loss_analysis,
        "yield_potential": yield_potential,
        "yield_potential_localized": yield_potential_localized,
        "yield_risk": yield_risk,
        "yield_risk_localized": yield_risk_localized,
        "yield_stability": yield_stability,
        "yield_stability_localized": yield_stability_localized,
        "yield_efficiency": yield_efficiency,
        "yield_efficiency_localized": yield_efficiency_localized,
        "yield_advisory": yield_advisory,
        "recommended_actions": deduped_actions,
        "limiting_factors": limiting_factors,
        "improvement_suggestions": deduped_suggestions,
        "provenance": governance_provenance
    }
