"""
💧 Weather-driven Disease Intelligence Engine & S9-2 Diagnostic & IPM Engine
backend/modules/disease_intelligence.py

Authoritative implementation grounded in:
1. UAS Dharwad Package of Practices (PoP) Chapter 1 (Book pp. 1-277 / PDF pp. 1-154).
2. Frozen S9-1 Rule Catalog: backend/data/crop_pest_disease_rules.json (15 crops, 114 authenticated discrete records).
3. Chapter 11 Compatibility Guard: backend/modules/compatibility_guard.py.

Governance Invariants:
- Primary diagnosis data comes ONLY from the frozen 114-record catalog.
- NORMALIZED_PRIMARY cannot be silently converted into ENGINE claims.
- Weather/environment signals generate risk alerts (ENGINE_RISK_SIGNAL), but CANNOT independently diagnose pest/disease presence.
- Variety resistance/tolerance surfaced when authenticated variety matches (Resistance != Immunity).
- Missing source fields remain NOT_SPECIFIED_IN_SOURCE; never filled with external literature.
- PHI/ETL emitted ONLY where explicitly authenticated.
- Area and dosage scaling are DERIVED.
- Compatibility checks delegated to Chapter 11 Compatibility Guard.
- Unsupported crop/pest/disease queries return controlled NOT_COVERED / NO_MATCH.
"""

import os
import json
import re
import logging
from typing import Dict, Any, List, Optional, Tuple, Set

from backend.config.settings import DISEASE_THRESHOLDS, CROP_DISEASE_PROFILES, CROP_REQUIREMENTS
from backend.utils.helpers import get_localized_crop
from backend.modules.compatibility_guard import evaluate_pairwise_compatibility, validate_input_mix

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
PEST_DISEASE_RULES_PATH = os.path.join(DATA_DIR, "crop_pest_disease_rules.json")

# In-memory cached dataset
_PEST_DISEASE_RULES: Optional[Dict[str, Any]] = None

# Multi-lingual translations for disease alerts, advisories, and recommendations
TRANSLATIONS = {
    "en": {
        "fungal_high": "Critical fungal disease probability detected due to warm, high humidity conditions.",
        "fungal_mod": "Moderate fungal disease risk. Keep field humidity monitored.",
        "pest_high": "High temperature and high humidity elevate sucking pest infestation threat.",
        "pest_mod": "Moderate pest activity risk under current climate indicators.",
        "bacterial_high": "Excessive wetness and warm conditions trigger high risk of bacterial blight or wilt.",
        "bacterial_mod": "Moderate bacterial infection threat. Ensure proper spacing for ventilation.",
        "irrigation_risk": "Over-irrigation risk is High. Suspend active watering to prevent root-zone aeration issues and fungal dampening.",
        "heavy_rain_risk": "Heavy seasonal rainfall is saturating soil. Active drainage is required to avoid root rot.",
        "onion_fungal": "Onion is extremely sensitive to fungal pathogens like Downy Mildew under current high humidity.",
        "cotton_pest": "Cotton crop is sensitive to pests. Monitor whitefly and bollworm activity under heat stress.",
        "groundnut_fungal": "Groundnut is highly susceptible to tikka leaf spot fungal infections in warm wet conditions.",
        "general_safe": "Microclimatic disease and pest indicators are within normal thresholds. Continue daily crop scouting.",
        # Recommended actions / advisories
        "act_drainage": "Ensure proper field drainage and avoid excess irrigation.",
        "act_spacing": "Maintain wider spacing between plants to improve air circulation and canopy drying.",
        "act_neem": "Spray organic bio-pesticides (like Neem oil) under moderate pest risk.",
        "act_copper": "Apply protective copper-based fungicides if fungal risk persists.",
        "act_scouting": "Monitor leaf undersides regularly for sucking pest infestations.",
        "act_trichoderma": "Incorporate Trichoderma bio-agent into soil to prevent root wilt."
    },
    "hi": {
        "fungal_high": "गर्म और उच्च आर्द्रता की स्थिति के कारण गंभीर फंगल रोग की संभावना पाई गई है।",
        "fungal_mod": "मध्यम फंगल रोग जोखिम। खेत की आर्द्रता की निगरानी रखें।",
        "pest_high": "उच्च तापमान और उच्च आर्द्रता चूसने वाले कीटों के प्रकोप के खतरे को बढ़ाते हैं।",
        "pest_mod": "वर्तमान जलवायु संकेतकों के तहत मध्यम कीट गतिविधि का जोखिम है।",
        "bacterial_high": "अत्यधिक गीलापन और गर्म परिस्थितियां बैक्टीरियल ब्लाइट या विल्ट के उच्च जोखिम को ट्रिगर करती हैं।",
        "bacterial_mod": "मध्यम बैक्टीरियल संक्रमण का खतरा। वेंटिलेशन के लिए पौधों के बीच उचित दूरी सुनिश्चित करें।",
        "irrigation_risk": "अत्यधिक सिंचाई का जोखिम उच्च है। जड़ क्षेत्र में हवा की कमी और फंगल सड़न को रोकने के लिए सक्रिय सिंचाई स्थगित करें।",
        "heavy_rain_risk": "भारी मौसमी बारिश मिट्टी को संतृप्त कर रही है। जड़ सड़न से बचने के लिए जल निकासी आवश्यक है।",
        "onion_fungal": "वर्तमान उच्च आर्द्रता में प्याज डाउनी मिल्ड्यू जैसे फंगल रोगजनकों के प्रति अत्यधिक संवेदनशील है।",
        "cotton_pest": "कपास की फसल कीटों के प्रति संवेदनशील है। गर्मी के तनाव में सफेद मक्खी और सुंडी की गतिविधि की निगरानी करें।",
        "groundnut_fungal": "मूंगफली गर्म गीली परिस्थितियों में टिक्का लीఫ్ ಸ್ಪಾಟ್ फंगल संक्रमण के प्रति अत्यधिक संवेदनशील है।",
        "general_safe": "सूक्ष्म जलवायु रोग और कीट संकेतक सामान्य सीमा में हैं। दैनिक फसल निगरानी जारी रखें।",
        # Recommended actions
        "act_drainage": "खेत में उचित जल निकासी सुनिश्चित करें और अत्यधिक सिंचाई से बचें।",
        "act_spacing": "हवा के संचार और पत्तियों को सुखाने के लिए पौधों के बीच अधिक दूरी बनाए रखें।",
        "act_neem": "मध्यम कीट जोखिम के तहत जैविक जैव-कीटनाशक (जैसे नीम का तेल) का छिड़काव करें।",
        "act_copper": "यदि फंगल जोखिम बना रहता है, तो सुरक्षात्मक तांबा-आधारित कवकनाशी लगाएं।",
        "act_scouting": "चूसने वाले कीटों के प्रकोप के लिए पत्तियों के निचले हिस्से की नियमित निगरानी करें।",
        "act_trichoderma": "जड़ विल्ट को रोकने के लिए मिट्टी में ट्राइकोडर्मा जैव-एजेंट मिलाएं।"
    },
    "kn": {
        "fungal_high": "ಬೆಚ್ಚಗಿನ ಮತ್ತು ಹೆಚ್ಚಿನ ತೇವಾಂಶದಿಂದಾಗಿ ಶಿಲೀಂಧ್ರ ರೋಗದ ತೀವ್ರ ಅಪಾಯ ಕಂಡುಬಂದಿದೆ.",
        "fungal_mod": "ಮಧ್ಯಮ ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯ. ಹೊಲದ ತೇವಾಂಶವನ್ನು ಗಮನಿಸುತ್ತಿರಿ.",
        "pest_high": "ಹೆಚ್ಚಿನ ತಾಪಮಾನ ಮತ್ತು ಹೆಚ್ಚಿನ ತೇವಾಂಶವು ಕೀಟಗಳ ಹರಡುವಿಕೆಯ ತೀವ್ರ ಅಪಾಯವನ್ನು ಉಂಟುಮಾಡುತ್ತದೆ.",
        "pest_mod": "ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಸೂಚಕಗಳ ಅಡಿಯಲ್ಲಿ ಮಧ್ಯಮ ಕೀಟ ಚಟುವಟಿಕೆಯ ಅಪಾಯವಿದೆ.",
        "bacterial_high": "ಅತಿಯಾದ ಒದ್ದೆ ಮತ್ತು ಬೆಚ್ಚಗಿನ ವಾತಾವರಣವು ಬ್ಯಾಕ್ಟೀರಿಯಾದ ಬ್ಲೈಟ್ ಅಥವಾ ಬಾಡುವಿಕೆ ರೋಗಕ್ಕೆ ಕಾರಣವಾಗುತ್ತದೆ.",
        "bacterial_mod": "ಮಧ್ಯಮ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಸೋಂಕಿನ ಅಪಾಯ. ಹೊಲದಲ್ಲಿ ಗಾಳಿಯಾಡಲು ಗಿಡಗಳ ನಡುವೆ ಸೂಕ್ತ ಅಂತರ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
        "irrigation_risk": "ಅತಿಯಾದ ನೀರಾವರಿಯ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ. ಬೇರು ಕೊಳೆಯುವುದನ್ನು ತಪ್ಪಿಸಲು ಸಕ್ರಿಯ ನೀರಾವರಿಯನ್ನು ತಡೆಹಿಡಿಯಿರಿ.",
        "heavy_rain_risk": "ಭಾರೀ ಮಳೆಯಿಂದಾಗಿ ಮಣ್ಣು ಅತಿಯಾಗಿ ಒದ್ದೆಯಾಗಿದೆ. ಬೇರು ಕೊಳೆಯದಂತೆ ತಡೆಯಲು ಹೊಲದಿಂದ ನೀರು ಹೊರಹೋಗಲು ಕಾಲುವೆ ಮಾಡಿ.",
        "onion_fungal": "ಪ್ರಸ್ತುತ ಹೆಚ್ಚಿನ ತೇವಾಂಶದಲ್ಲಿ ಈರುಳ್ಳಿ ಬೆಳೆಯು ಡೌನಿ ಮಿಲ್ಡ್ಯೂ ನಂತಹ ಶಿಲೀಂಧ್ರ ರೋಗಕ್ಕೆ ತುತ್ತಾಗುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚು.",
        "cotton_pest": "ಹತ್ತಿ ಬೆಳೆಯು ಕೀಟಗಳಿಗೆ ಸೂಕ್ಷ್ಮವಾಗಿದೆ. ಹೆಚ್ಚಿನ ಬಿಸಿಲಿನಲ್ಲಿ ಬಿಳಿ ನೊಣ ಮತ್ತು ಕಾಯಿ ಕೊರಕ ಕೀಟಗಳ ಮೇಲೆ ನಿಗಾ ಇರಿಸಿ.",
        "groundnut_fungal": "ಕಡಲೆಕಾಯಿ ಬೆಳೆಯು ಬೆಚ್ಚಗಿನ ಒದ್ದೆ ವಾತಾವರಣದಲ್ಲಿ ಟಿಕ್ಕಾ ಎಲೆ ಚುಕ್ಕೆ ಶಿಲೀಂಧ್ರ ರೋಗಕ್ಕೆ ಬೇಗ ತುತ್ತಾಗುತ್ತದೆ.",
        "general_safe": "ಹವಾಮಾನದ ರೋಗ ಮತ್ತು ಕೀಟ ಸೂಚಕಗಳು ಸಾಮಾನ್ಯ ಮಿತಿಯಲ್ಲಿವೆ. ನಿಯಮಿತ ಬೆಳೆ ವೀಕ್ಷಣೆಯನ್ನು ಮುಂದುವರಿಸಿ.",
        # Recommended actions
        "act_drainage": "ಹೊಲದಲ್ಲಿ ಸರಿಯಾದ ನೀರು ಹರಿದುಹೋಗುವ ವ್ಯವಸ್ಥೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ ಮತ್ತು ಅತಿಯಾದ ನೀರಾವರಿಯನ್ನು ತಪ್ಪಿಸಿ.",
        "act_spacing": "ಗಾಳಿಯಾಡಲು ಮತ್ತು ಎಲೆಗಳು ಬೇಗ ಒಣಗಲು ಗಿಡಗಳ ನಡುವೆ ಸರಿಯಾದ ಅಂತರವನ್ನು ಕಾಯ್ದುಕೊಳ್ಳಿ.",
        "act_neem": "ಮಧ್ಯಮ ಕೀಟದ ಅಪಾಯವಿದ್ದಾಗ ಜೈವಿಕ ಕೀಟನಾಶಕಗಳನ್ನು (ಬೇವಿನ ಎಣ್ಣೆ) ಸಿಂಪಡಿಸಿ.",
        "act_copper": "ಶಿಲೀಂಧ್ರ ರೋಗ ಹರಡುವಿಕೆ ಹೆಚ್ಚಾಗಿದ್ದರೆ ತಾಮ್ರ ಆಧಾರಿತ ಶಿಲೀಂಧ್ರನಾಶಕಗಳನ್ನು ಬಳಸಿ.",
        "act_scouting": "ಎಲೆಗಳ ಕೆಳಭಾಗವನ್ನು ನಿಯಮಿತವಾಗಿ ಕೀಟಗಳ ಬಾಧೆಗಾಗಿ ಪರೀಕ್ಷಿಸಿ.",
        "act_trichoderma": "ಬೇರು ಬಾಡುವಿಕೆ ತಡೆಯಲು ಮಣ್ಣಿಗೆ ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಏಜೆಂಟ್ ಅನ್ನು ಸೇರಿಸಿ."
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
    "red_gram": ["red_gram", "red gram", "pigeonpea", "arhar", "tur", "togari"],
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
# S9-1 Rule Catalog Loader & Crop ID Normalizer
# ===========================================================================

def load_pest_disease_rules() -> Dict[str, Any]:
    """Loads and caches the frozen Stage 9-1 UAS Chapter 1 Pest & Disease catalog."""
    global _PEST_DISEASE_RULES
    if _PEST_DISEASE_RULES is None:
        if not os.path.exists(PEST_DISEASE_RULES_PATH):
            raise FileNotFoundError(f"Pest & Disease rules file not found: {PEST_DISEASE_RULES_PATH}")
        with open(PEST_DISEASE_RULES_PATH, "r", encoding="utf-8") as f:
            _PEST_DISEASE_RULES = json.load(f)
    return _PEST_DISEASE_RULES


def get_supported_pest_disease_crops() -> List[str]:
    """Returns list of all 15 supported crop IDs in the frozen catalog."""
    rules = load_pest_disease_rules()
    return list(rules.get("crops", {}).keys())


def normalize_pest_disease_crop_id(crop_name: str, season: Optional[str] = None) -> Optional[str]:
    """
    Normalizes a user crop name or alias to the official catalog crop_id.
    """
    if not crop_name or not isinstance(crop_name, str):
        return None
    
    clean = crop_name.strip().lower().replace("-", "_")
    
    # Direct match
    rules = load_pest_disease_rules()
    crops_dict = rules.get("crops", {})
    if clean in crops_dict:
        return clean

    # Alias search
    for official_id, aliases in CROP_ALIASES.items():
        if clean in aliases or any(clean == a.replace(" ", "_") for a in aliases):
            return official_id
        
    return None


def get_crop_pest_disease_catalog(crop_id: str) -> Dict[str, Any]:
    """
    Retrieves all authenticated records for a supported crop.
    Raises ValueError if crop is not supported.
    """
    rules = load_pest_disease_rules()
    crops_dict = rules.get("crops", {})
    
    norm_id = normalize_pest_disease_crop_id(crop_id)
    if not norm_id or norm_id not in crops_dict:
        raise ValueError(f"Crop '{crop_id}' is not in the frozen UAS Chapter 1 Pest & Disease catalog.")
    
    return crops_dict[norm_id]


# ===========================================================================
# Derived Quantity & Area Scaling Helper
# ===========================================================================

def calculate_derived_area_dosage(
    dose_per_ha_str: Optional[str],
    water_volume_l_ha: Optional[int],
    land_area: float = 1.0,
    area_unit: str = "ha"
) -> Dict[str, Any]:
    """
    Calculates derived chemical and water volumes scaled for land holding.
    
    Governance Invariant:
    - This is classified as DERIVED, not primary source data.
    - Supported units: 'ha' (hectare), 'acre', 'gunta'.
    """
    try:
        area_float = float(land_area)
        if area_float <= 0:
            raise ValueError()
    except (ValueError, TypeError):
        area_float = 1.0

    unit_clean = area_unit.strip().lower() if isinstance(area_unit, str) else "ha"
    
    # Convert area to hectares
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

    scaled_chem_str = "NOT_APPLICABLE"
    numeric_qty = None
    unit_str = ""

    if dose_per_ha_str and isinstance(dose_per_ha_str, str):
        match = re.search(r"([\d\.]+)\s*([a-zA-Z]+)/ha", dose_per_ha_str)
        if match:
            val = float(match.group(1))
            unit_str = match.group(2)
            scaled_val = val * area_ha
            numeric_qty = round(scaled_val, 2)
            scaled_chem_str = f"{numeric_qty} {unit_str}"
        else:
            scaled_chem_str = f"Scale proportional to {dose_per_ha_str} across {round(area_ha, 4)} ha"

    scaled_water = None
    if water_volume_l_ha and isinstance(water_volume_l_ha, (int, float)):
        scaled_water = round(float(water_volume_l_ha) * area_ha, 1)

    return {
        "status": "DERIVED_CALCULATION",
        "classification": "DERIVED",
        "farmer_land_area": area_float,
        "farmer_area_unit": unit_label,
        "area_in_hectares": round(area_ha, 4),
        "primary_dose_per_ha": dose_per_ha_str if dose_per_ha_str else "NOT_SPECIFIED_IN_SOURCE",
        "scaled_chemical_quantity": scaled_chem_str,
        "scaled_chemical_numeric": numeric_qty,
        "chemical_unit": unit_str,
        "primary_water_volume_l_ha": water_volume_l_ha if water_volume_l_ha else "NOT_SPECIFIED_IN_SOURCE",
        "scaled_water_volume_liters": scaled_water if scaled_water is not None else "NOT_SPECIFIED_IN_SOURCE",
        "scaling_formula": "PRIMARY_RECOMMENDATION_PER_HA * AREA_IN_HECTARES"
    }


# ===========================================================================
# Host Resistance / Tolerance Matcher
# ===========================================================================

def evaluate_host_resistance(record: Dict[str, Any], variety: Optional[str]) -> Dict[str, Any]:
    """
    Evaluates variety resistance against record's host resistance catalog.
    
    Governance Invariant:
    - Resistance / tolerance != Immunity. Engine must explicitly declare this boundary.
    """
    host_res = record.get("host_resistance_tolerance", {})
    if not variety or not isinstance(variety, str) or host_res.get("status") == "NOT_SPECIFIED_IN_SOURCE":
        return {
            "status": host_res.get("status", "NOT_SPECIFIED_IN_SOURCE"),
            "variety_evaluated": variety if variety else "NONE_SPECIFIED",
            "resistance_level": "UNKNOWN_OR_NOT_SPECIFIED",
            "resistance_note": "No authenticated host resistance cataloged in UAS PoP for this entity, or no variety specified."
        }

    var_clean = variety.strip().lower().replace("-", "").replace(" ", "").replace("_", "")

    def _match_list(var_list: List[str]) -> bool:
        for v in var_list:
            v_norm = v.strip().lower().replace("-", "").replace(" ", "").replace("_", "")
            if var_clean == v_norm or var_clean in v_norm or v_norm in var_clean:
                return True
        return False

    applies_to = host_res.get("applies_to", [])
    res_vars = host_res.get("resistant_varieties", [])
    tol_vars = host_res.get("tolerant_varieties", [])
    mod_vars = host_res.get("moderately_resistant_varieties", [])
    timing_escapes = host_res.get("timing_escapes", [])
    res_type = host_res.get("type", "RESISTANT")

    matched_level = None
    if _match_list(applies_to):
        matched_level = res_type
    elif _match_list(res_vars):
        matched_level = "RESISTANT"
    elif _match_list(tol_vars):
        matched_level = "TOLERANT"
    elif _match_list(mod_vars):
        matched_level = "MODERATELY_RESISTANT"
    elif _match_list(timing_escapes):
        matched_level = "ESCAPES_DAMAGE_BY_TIMING"
    elif var_clean in host_res.get("description", "").lower().replace("-", "").replace(" ", ""):
        matched_level = res_type

    if matched_level:
        return {
            "status": "AUTHENTICATED_VARIETY_MATCH",
            "variety_evaluated": variety,
            "resistance_level": matched_level,
            "description": host_res.get("description", ""),
            "kannada_notes": host_res.get("kannada_notes", host_res.get("description", "")),
            "governance_invariant": "Host resistance/tolerance reduces pathogen susceptibility and damage severity, but does NOT guarantee absolute immunity under heavy pathogen pressure or disease-favoring microclimate."
        }

    return {
        "status": "VARIETY_NOT_LISTED_RESISTANT",
        "variety_evaluated": variety,
        "resistance_level": "SUSCEPTIBLE_OR_UNLISTED",
        "resistance_note": f"Variety '{variety}' is not cataloged as resistant/tolerant in UAS Dharwad Chapter 1 for this entity."
    }


# ===========================================================================
# S9-2 Diagnostic & IPM Engine Implementation
# ===========================================================================

def diagnose_pest_disease(
    crop_id: str,
    symptom_query: Optional[str] = None,
    target_entity_id: Optional[str] = None,
    variety: Optional[str] = None,
    land_area: float = 1.0,
    area_unit: str = "ha",
    weather_data: Optional[Dict[str, Any]] = None,
    season: Optional[str] = None,
    lang: str = "en"
) -> Dict[str, Any]:
    """
    Stage 9-2 Diagnostic & IPM Advisory Engine.
    
    Processes farmer symptom query, entity identifier, variety resistance,
    and microclimate signals to produce source-bound IPM advisories.
    """
    norm_crop = normalize_pest_disease_crop_id(crop_id, season=season)
    
    if not norm_crop:
        return {
            "status": "NOT_COVERED",
            "message": f"Crop '{crop_id}' is not covered in the frozen UAS Chapter 1 catalog.",
            "supported_crops": get_supported_pest_disease_crops(),
            "provenance": {
                "source_authority": "UAS Dharwad PoP Chapter 1",
                "classification": "UNSUPPORTED_CROP"
            }
        }

    crop_package = get_crop_pest_disease_catalog(norm_crop)
    records = crop_package.get("records", [])

    matched_records = []

    # 1. Target entity ID match (flexible matching on ID substring)
    if target_entity_id:
        target_norm = target_entity_id.strip().lower().replace("-", "_")
        for r in records:
            r_id = r.get("pest_disease_id", "").lower()
            if (
                r_id == target_norm or
                target_norm in r_id or
                r_id in target_norm or
                target_norm.replace("_", "") in r_id.replace("_", "")
            ):
                matched_records.append((r, 1.0))
    
    # 2. Symptom / Name Query Search
    elif symptom_query and symptom_query.strip():
        query_terms = symptom_query.strip().lower().split()
        for r in records:
            score = 0
            name_en = r.get("common_name_english", "").lower()
            name_kn = r.get("common_name_kannada", "").lower()
            symptom_en = r.get("symptoms", {}).get("description", "").lower()
            symptom_kn = r.get("symptoms", {}).get("kannada_description", "").lower()
            
            for term in query_terms:
                if len(term) < 3:
                    continue
                if term in name_en or term in name_kn:
                    score += 3
                elif term in symptom_en or term in symptom_kn:
                    score += 1
                    
            if score > 0:
                matched_records.append((r, score))
        
        matched_records.sort(key=lambda x: x[1], reverse=True)
    else:
        # If no query, return all records for the crop
        matched_records = [(r, 1.0) for r in records]

    if not matched_records:
        return {
            "status": "NO_AUTHENTICATED_MATCH_FOUND",
            "query": {
                "crop_id": norm_crop,
                "symptom_query": symptom_query,
                "target_entity_id": target_entity_id
            },
            "message": "No authenticated pest/disease match found in UAS Dharwad Chapter 1 for the provided symptom query.",
            "available_entities_in_crop": [r.get("pest_disease_id") for r in records],
            "provenance": {
                "source_authority": "UAS Dharwad PoP Chapter 1",
                "classification": "NO_SOURCE_MATCH"
            }
        }

    # Evaluate Weather microclimate risk signal if weather data provided
    weather_risk_assessment = None
    if weather_data and isinstance(weather_data, dict):
        temp = weather_data.get("temperature", 25.0)
        hum = weather_data.get("humidity", 60.0)
        rain = weather_data.get("rainfall", 500.0)
        
        # Invariant: Weather is ENGINE_RISK_SIGNAL only, never primary diagnosis
        w_diag = analyze_disease_intelligence(
            temperature=temp,
            humidity=hum,
            rainfall=rain,
            crop=norm_crop,
            season=season if season else "kharif",
            lang=lang
        )
        weather_risk_assessment = {
            "classification": "ENGINE_RISK_SIGNAL",
            "disease_risk": w_diag.get("disease_risk"),
            "fungal_risk": w_diag.get("fungal_risk"),
            "pest_risk": w_diag.get("pest_risk"),
            "bacterial_risk": w_diag.get("bacterial_risk"),
            "risk_score": w_diag.get("risk_score"),
            "governance_rule": "Weather indicators provide environmental predisposition alert only and cannot independently diagnose pathogen presence without visual or field symptoms."
        }

    # Format advisory records with IPM hierarchy and derived scalings
    advisories = []
    for rec, score in matched_records:
        # Variety resistance
        var_eval = evaluate_host_resistance(rec, variety)
        
        # Chemical options with derived area scaling
        chem_control = rec.get("chemical_control", {})
        processed_chem_options = []
        if chem_control.get("status") == "NORMALIZED_PRIMARY":
            for opt in chem_control.get("options", []):
                ai = opt.get("active_ingredient")
                form_dose = opt.get("formulation_dose")
                dose_ha = opt.get("dose_per_ha")
                water_vol = opt.get("water_volume_l_ha")
                app_timing = opt.get("application_timing")
                
                derived_scaling = calculate_derived_area_dosage(
                    dose_per_ha_str=dose_ha,
                    water_volume_l_ha=water_vol,
                    land_area=land_area,
                    area_unit=area_unit
                )
                
                processed_chem_options.append({
                    "active_ingredient": ai,
                    "formulation_dose": form_dose,
                    "primary_dose_per_ha": dose_ha,
                    "primary_water_volume_l_ha": water_vol,
                    "application_timing": app_timing,
                    "derived_area_application": derived_scaling
                })

        # Seed treatment options
        seed_trt = rec.get("seed_treatment", {})
        
        # Cultural & Biological controls
        cultural = rec.get("cultural_preventive_control", {})
        biological = rec.get("biological_control", {})
        etl = rec.get("etl", {})
        phi = rec.get("phi_days", {})
        prov = rec.get("provenance", {})

        advisory_item = {
            "pest_disease_id": rec.get("pest_disease_id"),
            "common_name_english": rec.get("common_name_english"),
            "common_name_kannada": rec.get("common_name_kannada"),
            "category": rec.get("category"),
            "match_confidence": "EXACT" if score == 1.0 and target_entity_id else ("QUERY_MATCH" if score > 0 else "CATALOG_ENTRY"),
            "symptoms": rec.get("symptoms"),
            "economic_threshold_level_etl": etl,
            "host_resistance_evaluation": var_eval,
            "ipm_management_hierarchy": {
                "tier_1_host_resistance": var_eval,
                "tier_2_cultural_preventive": cultural,
                "tier_3_biological_control": biological,
                "tier_4_chemical_control": {
                    "status": chem_control.get("status", "NOT_SPECIFIED_IN_SOURCE"),
                    "options": processed_chem_options
                }
            },
            "seed_treatment": seed_trt,
            "phi_waiting_period_days": phi,
            "provenance": {
                "source_document": prov.get("source_document", "UAS_DHARWAD_POP_2014"),
                "chapter": prov.get("chapter", 1),
                "book_page": prov.get("book_page"),
                "pdf_page": prov.get("pdf_page"),
                "classification": prov.get("text_classification", "NORMALIZED_PRIMARY"),
                "source_text_kannada": prov.get("source_text_kannada")
            }
        }
        advisories.append(advisory_item)

    return {
        "status": "SUCCESS",
        "governing_authority": "University of Agricultural Sciences (UAS) Dharwad Package of Practices Chapter 1",
        "crop_id": norm_crop,
        "crop_name_english": crop_package.get("crop_name_english"),
        "crop_name_kannada": crop_package.get("crop_name_kannada"),
        "total_records_matched": len(advisories),
        "weather_risk_assessment": weather_risk_assessment,
        "advisories": advisories,
        "provenance_summary": {
            "source_authority": "UAS Dharwad PoP Chapter 1 (Field Crops)",
            "classification": "NORMALIZED_PRIMARY",
            "derived_layer": "AREA_AND_DOSE_SCALING"
        }
    }


def get_crop_ipm_schedule(
    crop_id: str,
    variety: Optional[str] = None,
    land_area: float = 1.0,
    area_unit: str = "ha",
    season: Optional[str] = None,
    lang: str = "en"
) -> Dict[str, Any]:
    """
    Generates full Integrated Pest Management (IPM) schedule for all authenticated pests
    and diseases of a supported crop package.
    """
    return diagnose_pest_disease(
        crop_id=crop_id,
        symptom_query=None,
        target_entity_id=None,
        variety=variety,
        land_area=land_area,
        area_unit=area_unit,
        season=season,
        lang=lang
    )


def validate_ipm_tank_mix(substances: List[str]) -> Dict[str, Any]:
    """
    Validates tank-mix safety of proposed plant protection inputs
    delegated to Chapter 11 Compatibility Guard.
    """
    return validate_input_mix(substances)


# ===========================================================================
# Legacy Physical Microclimate Risk Engine (Preserved & Backward Compatible)
# ===========================================================================

def analyze_disease_intelligence(
    temperature,
    humidity,
    rainfall,
    crop,
    season,
    weather_result=None,
    irrigation_result=None,
    lang='en'
):
    """
    Analyzes physical microclimate & crop constraints to resolve crop disease and pest outbreak risks.

    Args:
        temperature (float): Temperature in °C
        humidity (float): Relative humidity in %
        rainfall (float): Seasonal rainfall in mm
        crop (str): Target crop name
        season (str): Growing season
        weather_result (dict, optional): Result from weather intelligence engine
        irrigation_result (dict, optional): Result from irrigation intelligence engine
        lang (str): Language code ('en', 'hi', 'kn')

    Returns:
        dict: Disease and pest intelligence report
    """
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])

    crop_clean = crop.strip().lower() if isinstance(crop, str) else ""
    season_clean = season.strip().lower() if isinstance(season, str) else ""

    try:
        temperature = float(temperature)
        humidity = float(humidity)
        rainfall = float(rainfall)
    except (ValueError, TypeError):
        temperature = 25.0
        humidity = 60.0
        rainfall = 600.0

    high_h = DISEASE_THRESHOLDS.get("high_humidity", 80)
    high_t = DISEASE_THRESHOLDS.get("high_temperature", 35)
    mod_t = DISEASE_THRESHOLDS.get("moderate_temperature", 28)
    heavy_r = DISEASE_THRESHOLDS.get("heavy_rainfall", 1200)

    fungal_risk = "Low"
    if humidity > high_h and rainfall > 800:
        fungal_risk = "High"
    elif humidity > 70 or rainfall > 500:
        fungal_risk = "Moderate"

    if weather_result and isinstance(weather_result, dict):
        weather_fungal = weather_result.get("fungal_risk", "Low")
        if weather_fungal == "High":
            fungal_risk = "High"
        elif weather_fungal == "Moderate" and fungal_risk != "High":
            fungal_risk = "Moderate"

    pest_risk = "Low"
    if temperature >= high_t and humidity >= 70:
        pest_risk = "High"
    elif temperature > 30 and humidity > 60:
        pest_risk = "Moderate"

    if weather_result and isinstance(weather_result, dict):
        weather_pest = weather_result.get("pest_probability", "Low")
        if weather_pest == "High":
            pest_risk = "High"
        elif weather_pest == "Moderate" and pest_risk != "High":
            pest_risk = "Moderate"

    bacterial_risk = "Low"
    if temperature >= mod_t and humidity >= 75 and (rainfall > 1000 or (irrigation_result and irrigation_result.get("over_irrigation_risk") == "High")):
        bacterial_risk = "High"
    elif temperature >= 25 and humidity >= 65:
        bacterial_risk = "Moderate"

    crop_vulnerability = "Low"
    crop_profile = CROP_DISEASE_PROFILES.get(crop_clean, {})

    if crop_profile:
        is_fungal_sensitive = crop_profile.get("fungal_sensitive", False)
        is_pest_sensitive = crop_profile.get("pest_sensitive", False)
        humidity_risk_thresh = crop_profile.get("humidity_risk", 80)
        heat_risk_thresh = crop_profile.get("heat_risk", 35)

        if is_fungal_sensitive and (fungal_risk == "High" or humidity > humidity_risk_thresh):
            crop_vulnerability = "High"
        elif is_pest_sensitive and (pest_risk == "High" or temperature > heat_risk_thresh):
            crop_vulnerability = "High"
        elif is_fungal_sensitive and fungal_risk == "Moderate":
            crop_vulnerability = "Moderate"
        elif is_pest_sensitive and pest_risk == "Moderate":
            crop_vulnerability = "Moderate"
    else:
        if fungal_risk == "High" or pest_risk == "High" or bacterial_risk == "High":
            crop_vulnerability = "Moderate"

    disease_risk = "Low"
    overall_risks = [fungal_risk, pest_risk, bacterial_risk]
    if "High" in overall_risks:
        disease_risk = "High"
    elif "Moderate" in overall_risks:
        disease_risk = "Moderate"

    if irrigation_result and isinstance(irrigation_result, dict):
        irr_overwater = irrigation_result.get("over_irrigation_risk", "Low")
        if irr_overwater == "High":
            disease_risk = "High"
        elif irr_overwater == "Medium" and disease_risk != "High":
            disease_risk = "Moderate"

    risk_score = 100

    if fungal_risk == "High":
        risk_score -= 25
    elif fungal_risk == "Moderate":
        risk_score -= 12

    if pest_risk == "High":
        risk_score -= 25
    elif pest_risk == "Moderate":
        risk_score -= 12

    if bacterial_risk == "High":
        risk_score -= 20
    elif bacterial_risk == "Moderate":
        risk_score -= 10

    if humidity > 80:
        risk_score -= 5
    if rainfall > heavy_r:
        risk_score -= 5

    if irrigation_result and isinstance(irrigation_result, dict):
        irr_overwater = irrigation_result.get("over_irrigation_risk", "Low")
        if irr_overwater == "High":
            risk_score -= 15
        elif irr_overwater == "Medium":
            risk_score -= 8

    risk_score = max(20, min(100, int(risk_score)))

    alerts = []
    advisories = []
    actions = []

    if fungal_risk == "High":
        alerts.append(t["fungal_high"])
        advisories.append(t["act_copper"])
        actions.append(t["act_copper"])
        actions.append(t["act_spacing"])
    elif fungal_risk == "Moderate":
        alerts.append(t["fungal_mod"])
        advisories.append(t["act_spacing"])
        actions.append(t["act_spacing"])

    if pest_risk == "High":
        alerts.append(t["pest_high"])
        advisories.append(t["act_scouting"])
        actions.append(t["act_scouting"])
    elif pest_risk == "Moderate":
        alerts.append(t["pest_mod"])
        advisories.append(t["act_neem"])
        actions.append(t["act_neem"])

    if bacterial_risk == "High":
        alerts.append(t["bacterial_high"])
        advisories.append(t["act_trichoderma"])
        actions.append(t["act_trichoderma"])
    elif bacterial_risk == "Moderate":
        alerts.append(t["bacterial_mod"])
        advisories.append(t["act_spacing"])

    if irrigation_result and irrigation_result.get("over_irrigation_risk") == "High":
        alerts.append(t["irrigation_risk"])
        advisories.append(t["act_drainage"])
        actions.append(t["act_drainage"])

    if rainfall > heavy_r:
        alerts.append(t["heavy_rain_risk"])
        advisories.append(t["act_drainage"])
        actions.append(t["act_drainage"])

    if crop_clean == "onion" and is_fungal_sensitive:
        alerts.append(t["onion_fungal"])
    elif crop_clean == "cotton" and is_pest_sensitive:
        alerts.append(t["cotton_pest"])
    elif crop_clean == "groundnut" and is_fungal_sensitive:
        alerts.append(t["groundnut_fungal"])

    if not alerts:
        alerts.append(t["general_safe"])
    if not advisories:
        advisories.append(t["act_scouting"])
    if not actions:
        actions.append(t["act_scouting"])

    pesticide_recommendation = []
    if fungal_risk == "High":
        pesticide_recommendation.append("Apply broad-spectrum systemic fungicide (e.g. Carbendazim or Mancozeb).")
    elif fungal_risk == "Moderate":
        pesticide_recommendation.append("Apply copper oxychloride (COC) preventative fungicide.")

    if pest_risk == "High":
        pesticide_recommendation.append("Spray target-specific insecticide (e.g. Imidacloprid for sucking pests).")
    elif pest_risk == "Moderate":
        pesticide_recommendation.append("Use organic Neem oil spray (1500 ppm) at vegetative stage.")

    if bacterial_risk == "High":
        pesticide_recommendation.append("Apply Streptocycline bactericide combined with Copper Hydroxide.")

    if not pesticide_recommendation:
        pesticide_recommendation.append("No active chemical pesticides recommended. Continue bio-pesticide monitoring.")

    seen_al = set()
    disease_alerts = [x for x in alerts if not (x in seen_al or seen_al.add(x))]
    seen_adv = set()
    prevention_advisory = [x for x in advisories if not (x in seen_adv or seen_adv.add(x))]
    seen_act = set()
    recommended_actions = [x for x in actions if not (x in seen_act or seen_act.add(x))]

    return {
        "disease_risk": disease_risk,
        "fungal_risk": fungal_risk,
        "pest_risk": pest_risk,
        "bacterial_risk": bacterial_risk,
        "crop_vulnerability": crop_vulnerability,
        "risk_score": int(risk_score),
        "disease_alerts": disease_alerts,
        "prevention_advisory": prevention_advisory,
        "recommended_actions": recommended_actions,
        "pesticide_recommendation": pesticide_recommendation
    }
