"""
🌾 Stage 4: Agricultural Market Intelligence & Offline Profit Optimizer Engine
backend/modules/market_intelligence.py

Authoritative implementation grounded in:
1. S13 Statutory Evidence Catalog: backend/data/crop_market_selling_rules.json
   - Statutory Minimum Support Prices (MSP) notified by CACP / DAC&FW, Government of India
   - Fair & Remunerative Prices (FRP) notified by CCEA for Sugarcane
   - Market Intervention Scheme (MIS) coverage for non-MSP horticultural crops (Chilli, Onion)
   - Karnataka State Agricultural Marketing Board (KSAMB) regulated APMC mandi channels
2. Multi-Candidate Economic Ranking & Opportunity Cost Optimizer
3. Strict 4-Tier Layer Separation & Offline Boundary Governance:
   - PRIMARY_CURRENT: Year-bound statutory MSP / FRP notifications
   - DERIVED: Revenue, cultivation costs, break-even price and yield
   - MODEL_OUTPUT: Profitability estimates, ROI, multi-crop candidate ranking
   - ENGINE_RISK_SIGNAL: Price volatility, market risk, economic stability advisories
   - NOT_AVAILABLE_OFFLINE_REFERENCE_MODE: Real-time live APMC modal prices (explicit boundary)
   - NOT_COVERED: Unsupported crops outside the governed catalog

Governance Invariants:
- Live APMC modal prices are explicitly deferred (NOT_AVAILABLE_OFFLINE_REFERENCE_MODE).
- The engine models economic attractiveness under explicit reference-price assumptions.
- MSP is NEVER conflated with guaranteed market profit:
    Statutory MSP/FRP Reference (PRIMARY_CURRENT)
              ↓
    Reference Price Assumption (ASSUMPTION_BASED)
              ↓
    Gross Revenue & Cultivation Costs (DERIVED)
              ↓
    Economic Estimates & Candidate Ranking (MODEL_OUTPUT)
- Yield projections from Stage 11 retain model uncertainty and are not guaranteed returns.
- No economic projection may be presented as a UAS Dharwad agronomic prescription.
"""

import os
import json
import logging
from typing import Dict, Any, List, Optional, Tuple, Union

from backend.config.settings import MARKET_THRESHOLDS, MSP_SUPPORT, CROP_ECONOMICS

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
MARKET_RULES_PATH = os.path.join(DATA_DIR, "crop_market_selling_rules.json")

# In-memory cached dataset
_MARKET_RULES: Optional[Dict[str, Any]] = None

# Canonical crop alias map resolving to the 15 statutory catalog crop keys
CROP_ALIAS_MAP: Dict[str, str] = {
    # Bengal Gram
    "bengal_gram": "bengal_gram",
    "bengal gram": "bengal_gram",
    "chana": "bengal_gram",
    "chickpea": "bengal_gram",
    "gram": "bengal_gram",
    
    # Rabi / Kharif Jowar
    "rabi_jowar": "rabi_jowar",
    "rabi jowar": "rabi_jowar",
    "kharif_jowar": "rabi_jowar",
    "kharif jowar": "rabi_jowar",
    "jowar": "rabi_jowar",
    "sorghum": "rabi_jowar",
    "jola": "rabi_jowar",
    
    # Groundnut
    "groundnut": "groundnut",
    "groundnut_rainfed": "groundnut",
    "groundnut_summer": "groundnut",
    "peanut": "groundnut",
    "shenga": "groundnut",
    
    # Cotton
    "cotton": "cotton",
    "cotton_rainfed": "cotton",
    "cotton_bt_irrigated": "cotton",
    "cotton_bt": "cotton",
    "kapas": "cotton",
    "hatti": "cotton",
    
    # Maize
    "maize": "maize",
    "maize_rainfed": "maize",
    "maize_irrigated": "maize",
    "corn": "maize",
    "makkajola": "maize",
    
    # Red Gram / Pigeonpea
    "red_gram": "red_gram",
    "red gram": "red_gram",
    "toor_dal": "red_gram",
    "toor dal": "red_gram",
    "tur_dal": "red_gram",
    "tur dal": "red_gram",
    "pigeonpea": "red_gram",
    "arhar": "red_gram",
    "togari": "red_gram",
    
    # Soybean
    "soybean": "soybean",
    "soya": "soybean",
    
    # Chilli
    "chilli": "chilli",
    "chilli_byadgi": "chilli",
    "byadgi_chilli": "chilli",
    "chilli byadgi": "chilli",
    "byadagi chilli": "chilli",
    "menasinakayi": "chilli",
    
    # Onion
    "onion": "onion",
    "irulli": "onion",
    "pyaz": "onion",
    
    # Wheat
    "wheat": "wheat",
    "wheat_rainfed": "wheat",
    "wheat_irrigated": "wheat",
    "godhi": "wheat",
    "gehun": "wheat",
    
    # Sunflower
    "sunflower": "sunflower",
    "sunflower_rabi": "sunflower",
    "suryakanthi": "sunflower",
    
    # Safflower
    "safflower": "safflower",
    "kusube": "safflower",
    "kardi": "safflower",
    
    # Bajra
    "bajra": "bajra",
    "pearl_millet": "bajra",
    "pearl millet": "bajra",
    "sajje": "bajra",
    
    # Greengram & Blackgram
    "greengram": "greengram_blackgram",
    "green_gram": "greengram_blackgram",
    "green gram": "greengram_blackgram",
    "blackgram": "greengram_blackgram",
    "black_gram": "greengram_blackgram",
    "black gram": "greengram_blackgram",
    "greengram_blackgram": "greengram_blackgram",
    "mung": "greengram_blackgram",
    "urad": "greengram_blackgram",
    "hesaru": "greengram_blackgram",
    "uddu": "greengram_blackgram",
    
    # Sugarcane
    "sugarcane": "sugarcane",
    "sugar_cane": "sugarcane",
    "kabbu": "sugarcane",
    "ganna": "sugarcane"
}

TRANSLATIONS = {
    "en": {
        "price_cat_high": "High",
        "price_cat_medium": "Medium",
        "price_cat_low": "Low",
        
        "profit_high": "Highly Profitable",
        "profit_med": "Profitable",
        "profit_low": "Low Profit",
        
        "risk_high": "High",
        "risk_mod": "Moderate",
        "risk_low": "Low",
        
        "trend_fav": "Favorable",
        "trend_neut": "Stable",
        "trend_unfav": "Unfavorable",
        
        "stab_high": "High",
        "stab_mod": "Moderate",
        "stab_low": "Low",
        
        # Advisories
        "adv_fav": "Current market conditions favor {crop} cultivation.",
        "adv_msp": "MSP protection is available for this crop, providing a price floor.",
        "adv_frp": "Statutory FRP (Fair & Remunerative Price) applies for Sugarcane linked to sugar recovery rate.",
        "adv_mis": "Non-MSP crop covered under Market Intervention Scheme (MIS) during extreme price distress.",
        "adv_no_msp": "No government MSP protection is available for this crop. Market volatility risk is high.",
        "adv_volatile": "Market prices are volatile; consider price risk mitigation or contracts.",
        "adv_high_cost": "High production cost detected. Optimize fertilizer and water usage to safeguard margins.",
        
        # Recommended actions
        "act_sell": "Leverage APMC market channels or e-NAM to secure optimal bidding prices.",
        "act_store": "Consider storing harvest in scientific cold storage if prices dip temporarily.",
        "act_contract": "Explore pre-sowing contract farming options to lock in profits.",
        "act_optimize": "Utilize FertiOpt-AI precision fertilizer plans to reduce input costs.",
        "act_insurance": "Enroll in Prime Minister Fasal Bima Yojana (PMFBY) to offset climate-market risks."
    },
    "hi": {
        "price_cat_high": "उच्च",
        "price_cat_medium": "मध्यम",
        "price_cat_low": "कम",
        
        "profit_high": "अत्यधिक लाभदायक",
        "profit_med": "लाभदायक",
        "profit_low": "कम लाभ",
        
        "risk_high": "उच्च",
        "risk_mod": "मध्यम",
        "risk_low": "कम",
        
        "trend_fav": "अनुकूल",
        "trend_neut": "स्थिर",
        "trend_unfav": "प्रतिकूल",
        
        "stab_high": "उच्च",
        "stab_mod": "मध्यम",
        "stab_low": "कम",
        
        # Advisories
        "adv_fav": "वर्तमान बाजार परिस्थितियां {crop} की खेती के अनुकूल हैं।",
        "adv_msp": "इस फसल के लिए न्यूनतम समर्थन मूल्य (MSP) संरक्षण उपलब्ध है, जो एक न्यूनतम मूल्य सुनिश्चित करता है।",
        "adv_frp": "गन्ने के लिए चीनी रिकवरी दर से जुड़ा वैधानिक उचित और लाभकारी मूल्य (FRP) लागू है।",
        "adv_mis": "गैर-MSP फसल अत्यधिक मूल्य गिरावट के दौरान बाजार हस्तक्षेप योजना (MIS) के अंतर्गत आती है।",
        "adv_no_msp": "इस फसल के लिए सरकारी MSP संरक्षण उपलब्ध नहीं है। बाजार में उतार-चढ़ाव का जोखिम अधिक है।",
        "adv_volatile": "बाजार की कीमतें अस्थिर हैं; जोखिम कम करने के उपायों पर विचार करें।",
        "adv_high_cost": "उच्च उत्पादन लागत दर्ज। मुनाफा बचाने के लिए उर्वरक और पानी के उपयोग को अनुकूलित करें।",
        
        # Recommended actions
        "act_sell": "सर्वोत्तम बोलियां प्राप्त करने के लिए APMC बाजार चैनलों या e-NAM का लाभ उठाएं।",
        "act_store": "यदि कीमतें अस्थायी रूप से गिरती हैं, तो वैज्ञानिक शीत गृह (Cold Storage) में फसल भंडारण पर विचार करें।",
        "act_contract": "मुनाफा सुरक्षित करने के लिए बुआई से पहले अनुबंध खेती (Contract Farming) के विकल्पों का पता लगाएं।",
        "act_optimize": "लागत कम करने के लिए FertiOpt-AI सटीक उर्वरक योजना का उपयोग करें।",
        "act_insurance": "जलवायु और बाजार के जोखिमों से बचने के लिए प्रधानमंत्री फसल बीमा योजना (PMFBY) में पंजीकरण कराएं।"
    },
    "kn": {
        "price_cat_high": "ಹೆಚ್ಚು",
        "price_cat_medium": "ಮಧ್ಯಮ",
        "price_cat_low": "ಕಡಿಮೆ",
        
        "profit_high": "ಹೆಚ್ಚು ಲಾಭದಾಯಕ",
        "profit_med": "ಲಾಭದಾಯಕ",
        "profit_low": "ಕಡಿಮೆ ಲಾಭ",
        
        "risk_high": "ಹೆಚ್ಚು",
        "risk_mod": "ಮಧ್ಯಮ",
        "risk_low": "ಕಡಿಮೆ",
        
        "trend_fav": "ಅನುಕೂಲಕರ",
        "trend_neut": "ಸ್ಥಿರ",
        "trend_unfav": "ಅನನುಕೂಲಕರ",
        
        "stab_high": "ಹೆಚ್ಚು",
        "stab_mod": "ಮಧ್ಯಮ",
        "stab_low": "ಕಡಿಮೆ",
        
        # Advisories
        "adv_fav": "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ಪರಿಸ್ಥಿತಿಗಳು {crop} ಬೇಸಾಯಕ್ಕೆ ಅನುಕೂಲಕರವಾಗಿವೆ.",
        "adv_msp": "ಈ ಬೆಳೆಗೆ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ (MSP) ರಕ್ಷಣೆ ಲಭ್ಯವಿದ್ದು, ಬೆಲೆ ಕುಸಿತದಿಂದ ರಕ್ಷಿಸುತ್ತದೆ.",
        "adv_frp": "ಕಬ್ಬಿಗೆ ಸಕ್ಕರೆ ಇಳುವರಿ ದರಕ್ಕೆ ಲಿಂಕ್ ಮಾಡಲಾದ ಶಾಸನಬದ್ಧ FRP ಬೆಲೆ ಅನ್ವಯಿಸುತ್ತದೆ.",
        "adv_mis": "ತೀವ್ರ ಬೆಲೆ ಕುಸಿತದ ಸಂದರ್ಭದಲ್ಲಿ ಮಾರುಕಟ್ಟೆ ಮಧ್ಯಸ್ಥಿಕೆ ಯೋಜನೆ (MIS) ಅಡಿಯಲ್ಲಿ ಬೆಂಬಲವಿದೆ.",
        "adv_no_msp": "ಈ ಬೆಳೆಗೆ ಸರ್ಕಾರದ MSP ರಕ್ಷಣೆ ಲಭ್ಯವಿಲ್ಲ. ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಏರಿಳಿತದ ಅಪಾಯ ಹೆಚ್ಚಿರುತ್ತದೆ.",
        "adv_volatile": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಅಸ್ಥಿರವಾಗಿವೆ; ಬೆಲೆ ಅಪಾಯ ಕಡಿತಗೊಳಿಸುವ ಕ್ರಮಗಳನ್ನು ಪರಿಗಣಿಸಿ.",
        "adv_high_cost": "ಹೆಚ್ಚಿನ ಉತ್ಪಾದನಾ ವೆಚ್ಚ ಕಂಡುಬಂದಿದೆ. ವೆಚ್ಚ ತಗ್ಗಿಸಲು ರಸಗೊಬ್ಬರ ಮತ್ತು ನೀರಿನ ಬಳಕೆಯನ್ನು ಅತ್ಯುತ್ತಮಗೊಳಿಸಿ.",
        
        # Recommended actions
        "act_sell": "ಉತ್ತಮ ಬೆಲೆ ಪಡೆಯಲು ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಅಥವಾ ಇ-ನಾಮ್ (e-NAM) ವೇದಿಕೆಗಳನ್ನು ಬಳಸಿ.",
        "act_store": "ಬೆಲೆಗಳು ತಾತ್ಕಾಲಿಕವಾಗಿ ಕುಸಿದರೆ ವೈಜ್ಞಾನಿಕ ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್‌ನಲ್ಲಿ ಶೇಖರಿಸಲು ಪರಿಗಣಿಸಿ.",
        "act_contract": "ಲಾಭವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಲು ಬಿತ್ತನೆ ಪೂರ್ವ ಒಪ್ಪಂದ ಕೃಷಿ (Contract Farming) ಆಯ್ಕೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",
        "act_optimize": "ವೆಚ್ಚವನ್ನು ಕಡಿಮೆ ಮಾಡಲು FertiOpt-AI ನಿಖರ ರಸಗೊಬ್ಬರ ಯೋಜನೆಯನ್ನು ಬಳಸಿ.",
        "act_insurance": "ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಅಪಾಯಗಳನ್ನು ಸರಿದೂಗಿಸಲು ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆಗೆ (PMFBY) ನೋಂದಾಯಿಸಿ."
    }
}

CROP_TRANSLATIONS = {
    "en": {
        "jowar": "Jowar", "rabi_jowar": "Rabi Jowar", "kharif_jowar": "Kharif Jowar",
        "maize": "Maize", "cotton": "Cotton", "groundnut": "Groundnut",
        "bengal_gram": "Bengal Gram", "sunflower": "Sunflower", "bajra": "Bajra",
        "wheat": "Wheat", "toor_dal": "Toor Dal", "red_gram": "Red Gram", "tur_dal": "Tur Dal",
        "soybean": "Soybean", "rice": "Rice", "sugarcane": "Sugarcane", "onion": "Onion",
        "chilli": "Chilli", "chilli_byadgi": "Byadgi Chilli", "safflower": "Safflower",
        "greengram_blackgram": "Greengram / Blackgram", "green_gram": "Green Gram", "black_gram": "Black Gram"
    },
    "hi": {
        "jowar": "ज्वार", "rabi_jowar": "रबी ज्वार", "kharif_jowar": "खरीफ ज्वार",
        "maize": "मक्का", "cotton": "कपास", "groundnut": "मूंगफली",
        "bengal_gram": "चना", "sunflower": "सूरजमुखी", "bajra": "बाजरा",
        "wheat": "गेहूं", "toor_dal": "अरहर दाल", "red_gram": "लाल चना", "tur_dal": "अरहर",
        "soybean": "सोयाबीन", "rice": "चावल", "sugarcane": "गन्ना", "onion": "प्याज",
        "chilli": "मिर्च", "chilli_byadgi": "ब्याडगी मिर्च", "safflower": "कुसुम",
        "greengram_blackgram": "मूंग / उड़द", "green_gram": "मूंग", "black_gram": "उड़द"
    },
    "kn": {
        "jowar": "ಜೋಳ", "rabi_jowar": "ಹಿಂಗಾರಿ ಜೋಳ", "kharif_jowar": "ಮುಂಗಾರಿ ಜೋಳ",
        "maize": "ಮೆಕ್ಕೆಜೋಳ", "cotton": "ಹತ್ತಿ", "groundnut": "ಕಡಲೆಕಾಯಿ",
        "bengal_gram": "ಕಡಲೆ", "sunflower": "ಸೂರ್ಯಕಾಂತಿ", "bajra": "ಸಜ್ಜೆ",
        "wheat": "ಗೋಧಿ", "toor_dal": "ತೊಗರಿ ಬೇಳೆ", "red_gram": "ತೊಗರಿ", "tur_dal": "ತೊಗರಿ",
        "soybean": "ಸೋಯಾಬೀನ್", "rice": "ಭತ್ತ", "sugarcane": "ಕಬ್ಬು", "onion": "ಈರುಳ್ಳಿ",
        "chilli": "ಮೆಣಸಿನಕಾಯಿ", "chilli_byadgi": "ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ", "safflower": "ಕುಸುಬೆ",
        "greengram_blackgram": "ಹೆಸರು / ಉದ್ದು", "green_gram": "ಹೆಸರು", "black_gram": "ಉದ್ದು"
    }
}


def load_market_selling_rules() -> Dict[str, Any]:
    """
    Loads and caches the Agricultural Market Policy & Mandi Selling Evidence Catalog.
    """
    global _MARKET_RULES
    if _MARKET_RULES is not None:
        return _MARKET_RULES
    
    if not os.path.exists(MARKET_RULES_PATH):
        logger.warning(f"Market selling rules catalog not found at {MARKET_RULES_PATH}")
        _MARKET_RULES = {"crops": {}}
        return _MARKET_RULES
        
    try:
        with open(MARKET_RULES_PATH, "r", encoding="utf-8") as f:
            _MARKET_RULES = json.load(f)
            logger.info(f"Loaded statutory market selling catalog: {len(_MARKET_RULES.get('crops', {}))} crops.")
            return _MARKET_RULES
    except Exception as e:
        logger.error(f"Failed loading market selling catalog from {MARKET_RULES_PATH}: {e}")
        _MARKET_RULES = {"crops": {}}
        return _MARKET_RULES


def normalize_market_crop_id(crop_name: str) -> str:
    """
    Normalizes a crop name or alias to the 15 statutory catalog crop keys.
    """
    if not isinstance(crop_name, str):
        return ""
    clean = crop_name.strip().lower().replace("-", "_").replace(" ", "_")
    return CROP_ALIAS_MAP.get(clean, clean)


def get_statutory_price_support(crop: str) -> Dict[str, Any]:
    """
    Retrieves year-bound statutory price policy (MSP, FRP, or MIS) for a crop.
    
    Returns:
        Dict containing statutory pricing mechanism, reference price (Rs/qtl),
        procurement agency, source document, FAQ moisture standards,
        nearby APMC mandis, and provenance classification.
    """
    catalog = load_market_selling_rules()
    crops_dict = catalog.get("crops", {})
    norm_id = normalize_market_crop_id(crop)
    
    if norm_id not in crops_dict:
        return {
            "crop_id": crop,
            "pricing_mechanism": "NOT_COVERED",
            "is_covered": False,
            "reference_price_rs_qtl": None,
            "classification": "NOT_COVERED",
            "error": f"Crop '{crop}' is not covered in statutory agricultural market selling catalog."
        }
        
    crop_data = crops_dict[norm_id]
    price_supp = crop_data.get("statutory_price_support", {})
    mech = price_supp.get("pricing_mechanism", "NOT_SPECIFIED_IN_SOURCE")
    
    # Extract reference price based on pricing mechanism
    ref_price = None
    candidate_price_keys = [
        "notified_msp_rs_qtl",
        "notified_msp_medium_staple_rs_qtl",
        "notified_frp_rs_qtl",
        "greengram_notified_msp_rs_qtl"
    ]
    for k in candidate_price_keys:
        val = price_supp.get(k)
        if isinstance(val, (int, float)):
            ref_price = float(val)
            break
        
    return {
        "crop_id": norm_id,
        "crop_name": crop_data.get("crop_name", norm_id.title()),
        "pricing_mechanism": mech,
        "is_covered": price_supp.get("is_covered", False),
        "reference_price_rs_qtl": ref_price,
        "variety_grade": price_supp.get("variety_grade", None),
        "marketing_season": price_supp.get("marketing_season", None),
        "procurement_agency": price_supp.get("procurement_agency", None),
        "source_document": price_supp.get("source_document", None),
        "source_reference": price_supp.get("source_reference", None),
        "source_excerpt": price_supp.get("source_excerpt", None),
        "classification": price_supp.get("classification", "PRIMARY_CURRENT"),
        "statutory_procurement_conditions": crop_data.get("statutory_procurement_conditions", {}),
        "apmc_mandi_channels": crop_data.get("apmc_mandi_channels", [])
    }


def analyze_market_intelligence(
    crop: str,
    district: str,
    market_price: float,
    expected_profit: float,
    production_cost: float,
    risk_level: str,
    season: Optional[str] = None,
    lang: str = "en",
    mode: str = "pre_crop",   # pre_crop | harvest | profit_input | sowing_support
) -> Dict[str, Any]:
    """
    Agricultural Market Intelligence Engine (Stage 4)

    Analyzes dynamic crop market indicators (price classifications, profit assessments, risk
    parameters) grounded against statutory MSP/FRP policy evidence to generate market scores,
    stability indices, and localized dynamic multi-lingual advisories.

    Governance & Provenance Boundaries:
    - PRIMARY_CURRENT: Statutory MSP/FRP reference values.
    - DERIVED: Revenue, profit margins, and cost accounting.
    - MODEL_OUTPUT: Profitability classifications and market scores.
    - ENGINE_RISK_SIGNAL: Price category, market risk, and economic stability advisories.
    - NOT_AVAILABLE_OFFLINE_REFERENCE_MODE: Live APMC modal prices.
    """
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])
    ct = CROP_TRANSLATIONS.get(lang_clean, CROP_TRANSLATIONS["en"])
    
    crop_clean = crop.strip().lower() if isinstance(crop, str) else ""
    norm_id = normalize_market_crop_id(crop_clean)
    crop_localized = ct.get(crop_clean, ct.get(norm_id, crop.title() if isinstance(crop, str) else ""))
    
    # 1. Statutory Support Lookup from Catalog
    statutory_info = get_statutory_price_support(crop_clean)
    pricing_mech = statutory_info.get("pricing_mechanism", "NOT_COVERED")
    
    # Backward compatibility with legacy MSP_SUPPORT config
    legacy_msp = MSP_SUPPORT.get(crop_clean, False)
    if not legacy_msp and crop_clean == "toor_dal":
        legacy_msp = MSP_SUPPORT.get("tur_dal", False)
    msp_support = legacy_msp if crop_clean in MSP_SUPPORT or crop_clean == "toor_dal" else (pricing_mech == "MINIMUM_SUPPORT_PRICE")

    # 2. Price Classification
    high_p_thresh = MARKET_THRESHOLDS.get("high_price", 7000)
    med_p_thresh = MARKET_THRESHOLDS.get("medium_price", 4000)
    
    if market_price >= high_p_thresh:
        price_category = "High"
        price_category_localized = t["price_cat_high"]
    elif market_price >= med_p_thresh:
        price_category = "Medium"
        price_category_localized = t["price_cat_medium"]
    else:
        price_category = "Low"
        price_category_localized = t["price_cat_low"]
        
    # 3. Profitability Assessment
    high_profit_thresh = MARKET_THRESHOLDS.get("high_profit", 50000)
    med_profit_thresh = MARKET_THRESHOLDS.get("medium_profit", 25000)
    
    if expected_profit >= high_profit_thresh:
        profitability_status = "Highly Profitable"
        profitability_status_localized = t["profit_high"]
    elif expected_profit >= med_profit_thresh:
        profitability_status = "Profitable"
        profitability_status_localized = t["profit_med"]
    else:
        profitability_status = "Low Profit"
        profitability_status_localized = t["profit_low"]
        
    # 4. Market Risk
    risk_clean = risk_level.strip().title() if isinstance(risk_level, str) else "Moderate"
    if "Low" in risk_clean:
        raw_risk = "Low"
    elif "High" in risk_clean:
        raw_risk = "High"
    else:
        raw_risk = "Moderate"
        
    if raw_risk == "High" or price_category == "Low":
        market_risk = "High"
        market_risk_localized = t["risk_high"]
    elif raw_risk == "Low" and price_category == "High":
        market_risk = "Low"
        market_risk_localized = t["risk_low"]
    else:
        market_risk = "Moderate"
        market_risk_localized = t["risk_mod"]
        
    # 5. Base Score base 100 with penalties
    score = 100
    if profitability_status == "Low Profit":
        score -= 20
    elif profitability_status == "Profitable":
        score -= 10
        
    if market_risk == "High":
        score -= 25
    elif market_risk == "Moderate":
        score -= 10
        
    if price_category == "Low":
        score -= 20
    elif price_category == "Medium":
        score -= 5
        
    market_score = max(10, min(100, score))
    
    # Market Trend
    if market_score >= 80:
        market_trend = "Favorable"
        market_trend_localized = t["trend_fav"]
    elif market_score >= 50:
        market_trend = "Stable"
        market_trend_localized = t["trend_neut"]
    else:
        market_trend = "Unfavorable"
        market_trend_localized = t["trend_unfav"]
        
    # 6. Economic Stability
    if msp_support or pricing_mech in ("MINIMUM_SUPPORT_PRICE", "FAIR_AND_REMUNERATIVE_PRICE"):
        if market_risk in ("Low", "Moderate") and profitability_status in ("Highly Profitable", "Profitable"):
            economic_stability = "High"
            economic_stability_localized = t["stab_high"]
        else:
            economic_stability = "Moderate"
            economic_stability_localized = t["stab_mod"]
    else:
        if market_risk == "Low" and profitability_status == "Highly Profitable":
            economic_stability = "High"
            economic_stability_localized = t["stab_high"]
        elif market_risk == "High" or profitability_status == "Low Profit":
            economic_stability = "Low"
            economic_stability_localized = t["stab_low"]
        else:
            economic_stability = "Moderate"
            economic_stability_localized = t["stab_mod"]
            
    # 7. Advisories and Actions
    market_advisory = []
    recommended_actions = []
    
    # Favorite advisory
    if market_trend in ("Favorable", "Stable"):
        market_advisory.append(t["adv_fav"].format(crop=crop_localized))
        
    if pricing_mech == "FAIR_AND_REMUNERATIVE_PRICE":
        market_advisory.append(t["adv_frp"])
        recommended_actions.append(t["act_contract"])
    elif msp_support or pricing_mech == "MINIMUM_SUPPORT_PRICE":
        market_advisory.append(t["adv_msp"])
        recommended_actions.append(t["act_sell"])
    elif pricing_mech == "MARKET_INTERVENTION_SCHEME_NON_MSP":
        market_advisory.append(t["adv_mis"])
        market_advisory.append(t["adv_no_msp"])
        recommended_actions.append(t["act_contract"])
    else:
        market_advisory.append(t["adv_no_msp"])
        recommended_actions.append(t["act_contract"])
        
    if market_risk in ("High", "Moderate"):
        market_advisory.append(t["adv_volatile"])
        recommended_actions.append(t["act_insurance"])
        
    if production_cost > 30000:
        market_advisory.append(t["adv_high_cost"])
        recommended_actions.append(t["act_optimize"])
        
    # Deduplicate keeping order
    seen_adv = set()
    market_advisory = [x for x in market_advisory if not (x in seen_adv or seen_adv.add(x))]
    seen_act = set()
    recommended_actions = [x for x in recommended_actions if not (x in seen_act or seen_act.add(x))]
    
    # Store standard actions fallback
    if not recommended_actions:
        recommended_actions.append(t["act_sell"])
        
    revenue = expected_profit + production_cost
    profit_margin = round((expected_profit / revenue) * 100, 1) if revenue > 0 else 0.0

    result = {
        "market_score": market_score,
        "market_trend": market_trend,
        "market_trend_localized": market_trend_localized,
        "price_category": price_category,
        "price_category_localized": price_category_localized,
        "profitability_status": profitability_status,
        "profitability_status_localized": profitability_status_localized,
        "market_risk": market_risk,
        "market_risk_localized": market_risk_localized,
        "msp_support": msp_support,
        "economic_stability": economic_stability,
        "economic_stability_localized": economic_stability_localized,
        "market_advisory": market_advisory,
        "recommended_actions": recommended_actions,
        "profit_margin": profit_margin,
        "market_mode": mode,
        
        # Statutory Grounding & Offline Reference Boundary
        "statutory_support": statutory_info,
        "live_mandi_status": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE",
        "live_mandi_price": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE",
        "reference_price_assumption": market_price,
        "price_assumption_basis": "USER_INPUT_OR_BENCHMARK",
        "provenance_layers": {
            "statutory_reference": statutory_info.get("classification", "PRIMARY_CURRENT"),
            "live_prices": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE",
            "revenue_and_cost": "DERIVED",
            "profitability_and_score": "MODEL_OUTPUT",
            "market_risk_and_advisory": "ENGINE_RISK_SIGNAL"
        },
        "governance_disclaimer": "Offline reference-based economic model. Projections are conditional on price assumptions and predicted yield; not a guaranteed financial return or UAS agronomic prescription."
    }

    # ── Mode-specific extra fields ────────────────────────────────────────────
    if mode == "harvest":
        result["storage_advice"] = (
            t.get("act_store",
                  "Store harvest in scientific cold storage if prices dip temporarily.")
        )
        result["apmc_guidance"] = (
            t.get("act_sell",
                  "Leverage APMC market channels or e-NAM to secure optimal bidding prices.")
        )
        result["contract_farming_note"] = (
            t.get("act_contract",
                  "Explore pre-sowing contract farming options to lock in profits.")
        )
        result["price_floor"] = "MSP" if msp_support else "Market"

    elif mode == "sowing_support":
        result["price_outlook_note"] = (
            f"{'Favorable' if market_trend == 'Favorable' else 'Stable'} market outlook for "
            f"this season. {'MSP protection applies.' if msp_support else 'No MSP; monitor prices.'}"
        )

    elif mode == "profit_input":
        result["effective_market_price"] = market_price
        result["estimated_revenue"] = round(expected_profit + production_cost, 2)
        result["production_cost"] = production_cost

    return result


def rank_crop_candidates_economically(
    candidates: List[Union[str, Dict[str, Any]]],
    district: str = "Gadag",
    area_hectares: float = 1.0,
    season: Optional[str] = None,
    lang: str = "en",
    custom_price_assumptions: Optional[Dict[str, float]] = None,
    custom_yield_predictions: Optional[Dict[str, float]] = None,
    custom_cost_estimates: Optional[Dict[str, float]] = None
) -> Dict[str, Any]:
    """
    Multi-Candidate Economic Ranking & Opportunity Cost Optimizer (Stage 4)

    Ranks candidate crops economically under explicit reference-price assumptions and
    production cost structures.

    Governance Invariant:
    Distinguishes:
        Statutory MSP/FRP Reference (PRIMARY_CURRENT)
                  ↓
        Reference Price Assumption (ASSUMPTION_BASED)
                  ↓
        Gross Revenue & Cultivation Costs (DERIVED)
                  ↓
        Economic Estimates & Candidate Ranking (MODEL_OUTPUT)

    Parameters:
        candidates: List of crop strings or dicts with 'crop_id' / 'crop'
        district: Target district (e.g. "Gadag")
        area_hectares: Farm size in hectares (default: 1.0 ha)
        season: Season context (kharif, rabi, summer)
        lang: 'en' | 'hi' | 'kn'
        custom_price_assumptions: Optional override prices per crop (Rs/qtl)
        custom_yield_predictions: Optional yield predictions from Stage 11 (q/ha)
        custom_cost_estimates: Optional cultivation costs per hectare (Rs/ha)

    Returns:
        Structured dictionary containing sorted candidate rankings, break-even analyses,
        statutory price grounding, and 4-tier provenance metadata.
    """
    if not candidates:
        return {
            "ranking_status": "EMPTY_CANDIDATE_LIST",
            "ranked_candidates": [],
            "error": "No crop candidates provided for economic ranking."
        }

    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    ct = CROP_TRANSLATIONS.get(lang_clean, CROP_TRANSLATIONS["en"])
    
    custom_prices = custom_price_assumptions or {}
    custom_yields = custom_yield_predictions or {}
    custom_costs = custom_cost_estimates or {}
    
    evaluated_candidates = []
    
    for item in candidates:
        crop_raw = item["crop_id"] if isinstance(item, dict) and "crop_id" in item else (
            item["crop"] if isinstance(item, dict) and "crop" in item else str(item)
        )
        crop_clean = crop_raw.strip().lower()
        norm_id = normalize_market_crop_id(crop_clean)
        
        # 1. Statutory Price Policy Grounding
        statutory_info = get_statutory_price_support(crop_clean)
        pricing_mech = statutory_info.get("pricing_mechanism", "NOT_COVERED")
        is_covered = statutory_info.get("is_covered", False)
        statutory_ref_price = statutory_info.get("reference_price_rs_qtl")
        
        # 2. Determine Reference Price Assumption (Rs / Quintal)
        if crop_clean in custom_prices:
            ref_price = float(custom_prices[crop_clean])
            price_assumption_basis = "USER_CUSTOM_PRICE"
        elif norm_id in custom_prices:
            ref_price = float(custom_prices[norm_id])
            price_assumption_basis = "USER_CUSTOM_PRICE"
        elif statutory_ref_price is not None:
            ref_price = float(statutory_ref_price)
            price_assumption_basis = "STATUTORY_MSP_FLOOR" if pricing_mech == "MINIMUM_SUPPORT_PRICE" else "STATUTORY_FRP"
        else:
            # Fallback to CROP_ECONOMICS benchmark price
            econ_profile = CROP_ECONOMICS.get(norm_id, CROP_ECONOMICS.get(crop_clean, {}))
            ref_price = float(econ_profile.get("price_q", 3000.0))
            price_assumption_basis = "BENCHMARK_MODAL_ESTIMATE"
            
        # 3. Determine Expected Yield (Quintals / Hectare)
        if crop_clean in custom_yields:
            expected_yield_q_ha = float(custom_yields[crop_clean])
            yield_source_basis = "STAGE11_MODEL_PREDICTION"
        elif norm_id in custom_yields:
            expected_yield_q_ha = float(custom_yields[norm_id])
            yield_source_basis = "STAGE11_MODEL_PREDICTION"
        else:
            econ_profile = CROP_ECONOMICS.get(norm_id, CROP_ECONOMICS.get(crop_clean, {}))
            expected_yield_q_ha = float(econ_profile.get("yield_q_ha", 15.0))
            yield_source_basis = "BENCHMARK_REFERENCE_YIELD"
            
        # 4. Determine Cultivation Cost (Rs / Hectare)
        if crop_clean in custom_costs:
            cost_per_ha = float(custom_costs[crop_clean])
            cost_source_basis = "USER_CUSTOM_COST"
        elif norm_id in custom_costs:
            cost_per_ha = float(custom_costs[norm_id])
            cost_source_basis = "USER_CUSTOM_COST"
        else:
            econ_profile = CROP_ECONOMICS.get(norm_id, CROP_ECONOMICS.get(crop_clean, {}))
            cost_per_ha = float(econ_profile.get("base_cost_ha", 22000.0))
            cost_source_basis = "BENCHMARK_CULTIVATION_COST"
            
        # 5. Derived Computations
        total_yield_qtl = round(expected_yield_q_ha * area_hectares, 2)
        total_cost_rs = round(cost_per_ha * area_hectares, 2)
        gross_revenue_rs = round(total_yield_qtl * ref_price, 2)
        net_profit_rs = round(gross_revenue_rs - total_cost_rs, 2)
        net_profit_per_ha_rs = round(net_profit_rs / area_hectares, 2) if area_hectares > 0 else 0.0
        roi_percentage = round((net_profit_rs / total_cost_rs) * 100, 1) if total_cost_rs > 0 else 0.0
        
        # Break-Even Metrics
        break_even_price_rs_qtl = round(total_cost_rs / total_yield_qtl, 2) if total_yield_qtl > 0 else 0.0
        break_even_yield_qtl_ha = round(cost_per_ha / ref_price, 2) if ref_price > 0 else 0.0
        
        # 6. Market Score & Economic Stability via analyze_market_intelligence
        # Use estimated profit per ha and cost per ha for scoring
        market_intel = analyze_market_intelligence(
            crop=crop_clean,
            district=district,
            market_price=ref_price,
            expected_profit=net_profit_per_ha_rs,
            production_cost=cost_per_ha,
            risk_level="Low Risk" if roi_percentage >= 50 else ("Moderate Risk" if roi_percentage >= 20 else "High Risk"),
            season=season,
            lang=lang_clean,
            mode="pre_crop"
        )
        
        candidate_entry = {
            "crop_id": crop_clean,
            "canonical_id": norm_id,
            "crop_name": ct.get(crop_clean, ct.get(norm_id, crop_raw.title())),
            "pricing_mechanism": pricing_mech,
            "statutory_msp_rs_qtl": statutory_ref_price if pricing_mech == "MINIMUM_SUPPORT_PRICE" else None,
            "statutory_frp_rs_qtl": statutory_ref_price if pricing_mech == "FAIR_AND_REMUNERATIVE_PRICE" else None,
            
            # Assumptions
            "reference_price_assumption_rs_qtl": ref_price,
            "price_assumption_basis": price_assumption_basis,
            "expected_yield_qtl_ha": expected_yield_q_ha,
            "yield_source_basis": yield_source_basis,
            
            # Derived Economics
            "area_hectares": area_hectares,
            "total_yield_quintals": total_yield_qtl,
            "derived_gross_revenue_rs": gross_revenue_rs,
            "derived_production_cost_rs": total_cost_rs,
            "production_cost_per_ha_rs": cost_per_ha,
            "cost_source_basis": cost_source_basis,
            "break_even_price_rs_qtl": break_even_price_rs_qtl,
            "break_even_yield_qtl_ha": break_even_yield_qtl_ha,
            
            # Model Outputs
            "model_estimated_net_profit_rs": net_profit_rs,
            "model_estimated_profit_per_ha_rs": net_profit_per_ha_rs,
            "model_estimated_roi_pct": roi_percentage,
            "market_score": market_intel["market_score"],
            "market_trend": market_intel["market_trend"],
            "economic_stability": market_intel["economic_stability"],
            "profitability_status": market_intel["profitability_status"],
            "market_advisory": market_intel["market_advisory"],
            "recommended_actions": market_intel["recommended_actions"],
            
            # Provenance
            "provenance_layers": {
                "statutory_policy": statutory_info.get("classification", "PRIMARY_CURRENT" if is_covered else "NOT_COVERED"),
                "reference_price_assumption": "ASSUMPTION_BASED",
                "derived_economics": "DERIVED",
                "model_economic_projection": "MODEL_OUTPUT",
                "risk_and_stability_signals": "ENGINE_RISK_SIGNAL",
                "live_apmc_prices": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
            }
        }
        evaluated_candidates.append(candidate_entry)
        
    # Sort candidates by estimated net profit descending (or score as tie-breaker)
    evaluated_candidates.sort(
        key=lambda x: (x["model_estimated_net_profit_rs"], x["market_score"]),
        reverse=True
    )
    
    # Assign ranks
    for idx, cand in enumerate(evaluated_candidates, start=1):
        cand["economic_rank"] = idx
        
    top_candidate = evaluated_candidates[0]["crop_id"] if evaluated_candidates else None
    
    return {
        "ranking_status": "SUCCESS",
        "district": district,
        "area_hectares": area_hectares,
        "season": season,
        "total_candidates_evaluated": len(evaluated_candidates),
        "top_recommended_candidate": top_candidate,
        "ranked_candidates": evaluated_candidates,
        "live_mandi_status": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE",
        "provenance_summary": {
            "statutory_references": "PRIMARY_CURRENT",
            "price_assumptions": "ASSUMPTION_BASED",
            "economic_derivations": "DERIVED",
            "economic_ranking_and_projections": "MODEL_OUTPUT",
            "stability_and_risk_signals": "ENGINE_RISK_SIGNAL",
            "live_prices": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
        },
        "governance_notice": (
            "Offline reference-based economic model. Projections are conditional on price and yield "
            "assumptions and must not be treated as guaranteed financial returns or UAS agronomic prescriptions."
        )
    }
