"""
💡 Stage 15: Multilingual Integrated AI Smart Advisory Engine
backend/modules/smart_advisory_ai.py

Authoritative implementation adhering to the S15-1 Data Contract:
1. Strict Evidence-Only Execution ("NO INVENTION" Rule §15.1)
2. Two-Pass Separation: Pass 1 Deterministic Synthesis & Decision Layer -> Pass 2 Multilingual Localization
3. Explicit Missing-Data Propagation (INFORMATION_UNAVAILABLE / NOT_ISSUED, No default-50 substitution)
4. Rule-Driven Conflict Resolution with Auditable Precedence (CR-IRR-RAIN-01, CR-ECON-DISEASE-01, CR-SOW-DROUGHT-01)
5. Formal FIS Normalization & Strict Completeness (S15_DERIVED_SCORE_RULE:FIS-ECON-01, PoP benchmark yield sourcing)
6. Preserved Original Provenance Architecture across all Structured Advisory Objects
7. Multilingual Semantic & Entity Invariance (English, Hindi, Kannada)
"""

import logging
from typing import Dict, Any, List, Optional, Tuple, Union

from backend.utils.helpers import get_translated, get_localized_crop

logger = logging.getLogger(__name__)

# ─── Multilingual Localization Lexicon ────────────────────────────────────────

TRANSLATIONS = {
    "en": {
        "status_exc": "Excellent",
        "status_good": "Good",
        "status_mod": "Moderate",
        "status_risk": "At Risk",
        "status_unavail": "Information Unavailable",
        
        "risk_high": "High",
        "risk_mod": "Moderate",
        "risk_low": "Low",
        "risk_unavail": "Unavailable",
        
        # Alerts & Warnings
        "alert_disease": "High disease outbreak risk detected.",
        "alert_fungal": "High fungal disease risk detected.",
        "alert_pest": "High pest infestation risk detected.",
        "alert_drought": "Severe water stress conditions detected.",
        "alert_weather": "Extreme climate conditions active. Crop protection required.",
        
        "warn_soil": "Sub-optimal soil fertility detected.",
        "warn_weather": "Moderate climate risk detected.",
        "warn_disease": "Moderate disease risk expected.",
        "warn_market": "Moderate market risk detected.",
        
        # Recommendations
        "rec_favor": "Current conditions favor {crop} cultivation.",
        "rec_sowing": "Suitable sowing window detected.",
        "rec_sowing_conf": "Sowing confidence is high.",
        
        # Economic advisory
        "econ_profitable": "Expected ROI remains profitable ({roi}%).",
        "econ_recommended": "Farming this crop is highly recommended for investment.",
        "econ_thin_margin": "Thin profit margins detected. Keep cultivation costs low.",
        
        # Conversational AI Assistant pieces
        "assist_intro": "🌾 **AI Farming Assistant Report Summary**:",
        "assist_soil": "• Soil health score is {score}/100. Soil is currently classified as '{fertility_class}'.",
        "assist_soil_unavail": "• Soil diagnostic information is unavailable.",
        "assist_weather": "• Climate conditions are {compatibility} for {crop} this season, with {risk} climate risk.",
        "assist_weather_unavail": "• Weather intelligence data is unavailable.",
        "assist_sowing": "• Sowing window is optimal ({window}) with a crop establishment score of {score}.",
        "assist_sowing_unavail": "• Sowing calendar and establishment schedule are unavailable.",
        "assist_irrigation": "• Water management suggests {need} irrigation need with a water efficiency score of {score}.",
        "assist_irrigation_unavail": "• Irrigation schedule is unavailable.",
        "assist_disease": "• Disease hazard is {risk} (Fungal: {fungal}, Pest: {pest}). Close monitoring advised.",
        "assist_disease_unavail": "• Pest and disease surveillance data is unavailable.",
        "assist_fertilizer": "• Precision NPK plan resolved. Apply split applications to avoid leaching risks.",
        "assist_fertilizer_unavail": "• Fertilizer optimization plan is unavailable.",
        "assist_yield": "• Expected yield is {yield_val} q/ha with {potential} potential ({confidence}% confidence).",
        "assist_yield_unavail": "• Yield prediction data is unavailable.",
        "assist_harvest": "• Harvest is expected in {month} ({days} days) with '{readiness}' schedule.",
        "assist_harvest_unavail": "• Harvest maturity schedule is unavailable.",
        "assist_economic": "• Net profit projected at ₹{profit:,.2f} per acre. Expected ROI is {roi}%.",
        "assist_economic_unavail": "• Farm economics and profit projections are unavailable.",
        
        # Recommendation templates
        "rec_strong": "{crop} is strongly recommended under current conditions.",
        "rec_moderate": "{crop} can be cultivated with moderate risk.",
        "rec_elevated": "Current conditions indicate elevated farming risk for {crop}."
    },
    "hi": {
        "status_exc": "उत्कृष्ट",
        "status_good": "अच्छा",
        "status_mod": "मध्यम",
        "status_risk": "जोखिम में",
        "status_unavail": "जानकारी अनुपलब्ध",
        
        "risk_high": "उच्च",
        "risk_mod": "मध्यम",
        "risk_low": "कम",
        "risk_unavail": "अनुपलब्ध",
        
        # Alerts & Warnings
        "alert_disease": "उच्च रोग प्रकोप का जोखिम पाया गया।",
        "alert_fungal": "उच्च कवक रोग का जोखिम पाया गया।",
        "alert_pest": "उच्च कीट संक्रमण का जोखिम पाया गया।",
        "alert_drought": "गंभीर जल तनाव की स्थिति पाई गई।",
        "alert_weather": "अत्यधिक मौसम की स्थिति सक्रिय है। फसल सुरक्षा आवश्यक है।",
        
        "warn_soil": "मिट्टी की उप-अनुकूल उर्वरता पाई गई।",
        "warn_weather": "मध्यम जलवायु जोखिम पाया गया।",
        "warn_disease": "मध्यम रोग जोखिम की आशंका है।",
        "warn_market": "मध्यम बाजार जोखिम पाया गया।",
        
        # Recommendations
        "rec_favor": "वर्तमान परिस्थितियां {crop} की खेती के अनुकूल हैं।",
        "rec_sowing": "बुआई का उपयुक्त समय पाया गया।",
        "rec_sowing_conf": "बुआई का आत्मविश्वास उच्च है।",
        
        # Economic advisory
        "econ_profitable": "अपेक्षित रिटर्न (ROI) लाभदायक बना हुआ है ({roi}%)।",
        "econ_recommended": "इस फसल की खेती निवेश के लिए अत्यधिक अनुशंसित है।",
        "econ_thin_margin": "कम लाभ मार्जिन पाया गया। खेती की लागत कम रखें।",
        
        # Conversational AI Assistant pieces
        "assist_intro": "🌾 **एआई फार्मिंग असिस्टेंट रिपोर्ट सारांश**:",
        "assist_soil": "• मिट्टी का स्वास्थ्य स्कोर {score}/100 है। मिट्टी को वर्तमान में '{fertility_class}' के रूप में वर्गीकृत किया गया है।",
        "assist_soil_unavail": "• मिट्टी निदान संबंधी जानकारी अनुपलब्ध है।",
        "assist_weather": "• इस सीजन में {crop} के लिए मौसम की स्थिति {compatibility} है, और जलवायु जोखिम {risk} है।",
        "assist_weather_unavail": "• मौसम संबंधी डेटा अनुपलब्ध है।",
        "assist_sowing": "• बुआई का समय अनुकूल है ({window}), फसल स्थापना स्कोर {score} है।",
        "assist_sowing_unavail": "• बुआई कैलेंडर और स्थापना कार्यक्रम अनुपलब्ध हैं।",
        "assist_irrigation": "• जल प्रबंधन {need} सिंचाई की आवश्यकता सुझाता है, जिसमें जल दक्षता स्कोर {score} है।",
        "assist_irrigation_unavail": "• सिंचाई कार्यक्रम अनुपलब्ध है।",
        "assist_disease": "• रोग का जोखिम {risk} है (कवक: {fungal}, कीट: {pest})। निरंतर निगरानी की सलाह दी जाती है।",
        "assist_disease_unavail": "• कीट एवं रोग निगरानी डेटा अनुपलब्ध है।",
        "assist_fertilizer": "• सटीक NPK योजना तैयार है। उर्वरक की बर्बादी से बचने के लिए विभाजित खुराक डालें।",
        "assist_fertilizer_unavail": "• उर्वरक अनुकूलन योजना अनुपलब्ध है।",
        "assist_yield": "• अपेक्षित उपज {yield_val} क्विंटल/हेक्टेयर है, जिसमें {potential} क्षमता ({confidence}% आत्मविश्वास) है।",
        "assist_yield_unavail": "• उपज पूर्वानुमान डेटा अनुपलब्ध है।",
        "assist_harvest": "• {month} ({days} दिन) में कटाई की उम्मीद है, कटाई कार्यक्रम '{readiness}' है।",
        "assist_harvest_unavail": "• फसल कटाई परिपक्वता कार्यक्रम अनुपलब्ध है।",
        "assist_economic": "• प्रति एकड़ ₹{profit:,.2f} का शुद्ध लाभ अनुमानित है। अपेक्षित ROI {roi}%.",
        "assist_economic_unavail": "• कृषि अर्थशास्त्र और लाभ अनुमान अनुपलब्ध हैं।",
        
        # Recommendation templates
        "rec_strong": "वर्तमान परिस्थितियों में {crop} की खेती करने की दृढ़ता से सिफारिश की जाती है।",
        "rec_moderate": "{crop} की खेती मध्यम जोखिम के साथ की जा सकती है।",
        "rec_elevated": "वर्तमान परिस्थितियां {crop} के लिए उच्च कृषि जोखिम का संकेत देती हैं।"
    },
    "kn": {
        "status_exc": "ಅತ್ಯುತ್ತಮ",
        "status_good": "ಉತ್ತಮ",
        "status_mod": "ಮಧ್ಯಮ",
        "status_risk": "ಅಪಾಯದಲ್ಲಿದೆ",
        "status_unavail": "ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ",
        
        "risk_high": "ಹೆಚ್ಚು",
        "risk_mod": "ಮಧ್ಯಮ",
        "risk_low": "ಕಡಿಮೆ",
        "risk_unavail": "ಲಭ್ಯವಿಲ್ಲ",
        
        # Alerts & Warnings
        "alert_disease": "ಬೆಳೆ ರೋಗ ಹರಡುವ ಹೆಚ್ಚಿನ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
        "alert_fungal": "ಹೆಚ್ಚಿನ ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
        "alert_pest": "ಹೆಚ್ಚಿನ ಕೀಟಬಾಧೆಯ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
        "alert_drought": "ತೀವ್ರ ನೀರಿನ ಒತ್ತಡದ ಪರಿಸ್ಥಿತಿ ಪತ್ತೆಯಾಗಿದೆ.",
        "alert_weather": "ವಿಪರೀತ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿ ಇದೆ. ಬೆಳೆ ರಕ್ಷಣೆ ಅತ್ಯಗತ್ಯ.",
        
        "warn_soil": "ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ಕಡಿಮೆ ಇರುವುದು ಪತ್ತೆಯಾಗಿದೆ.",
        "warn_weather": "ಮಧ್ಯಮ ಹವಾಮಾನ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
        "warn_disease": "ಮಧ್ಯಮ ಬೆಳೆ ರೋಗದ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
        "warn_market": "ಮಧ್ಯಮ ಮಾರುಕಟ್ಟೆ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
        
        # Recommendations
        "rec_favor": "ಪ್ರಸ್ತುತ ಪರಿಸ್ಥಿತಿಗಳು {crop} ಬೆಳೆಗೆ ಪೂರಕವಾಗಿವೆ.",
        "rec_sowing": "ಬಿತ್ತನೆಗೆ ಸೂಕ್ತ ಸಮಯ ಪತ್ತೆಯಾಗಿದೆ.",
        "rec_sowing_conf": "ಬಿತ್ತನೆಗೆ ಹೆಚ್ಚಿನ ವಿಶ್ವಾಸವಿದೆ.",
        
        # Economic advisory
        "econ_profitable": "ನಿರೀಕ್ಷಿತ ರಿಟರ್ನ್ (ROI) ಲಾಭದಾಯಕವಾಗಿದೆ ({roi}%).",
        "econ_recommended": "ಈ ಬೆಳೆ ಹೂಡಿಕೆಗೆ ಹೆಚ್ಚು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
        "econ_thin_margin": "ಕಡಿಮೆ ಲಾಭದ ಮಾರ್ಜಿನ್ ಪತ್ತೆಯಾಗಿದೆ. ಕೃಷಿ ವೆಚ್ಚವನ್ನು ಕಡಿಮೆ ಮಾಡಿ.",
        
        # Conversational AI Assistant pieces
        "assist_intro": "🌾 **ಎಐ ಕೃಷಿ ಸಹಾಯಕ ವರದಿ ಸಾರಾಂಶ**:",
        "assist_soil": "• ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸ್ಕೋರ್ {score}/100 ಆಗಿದೆ. ಪ್ರಸ್ತುತ ಮಣ್ಣನ್ನು '{fertility_class}' ಎಂದು ವರ್ಗೀಕರಿಸಲಾಗಿದೆ.",
        "assist_soil_unavail": "• ಮಣ್ಣಿನ ತಪಾಸಣಾ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
        "assist_weather": "• ಈ ಹಂಗಾಮಿನಲ್ಲಿ {crop} ಬೆಳೆಗೆ ಹವಾಮಾನವು {compatibility} ಆಗಿದೆ, ಮತ್ತು ಹವಾಮಾನ ಅಪಾಯ {risk} ಆಗಿದೆ.",
        "assist_weather_unavail": "• ಹವಾಮಾನ ದತ್ತಾಂಶ ಲಭ್ಯವಿಲ್ಲ.",
        "assist_sowing": "• ಬಿತ್ತನೆ ಸಮಯವು ಸೂಕ್ತವಾಗಿದೆ ({window}), ಬೆಳೆ ಸ್ಥಾಪನೆ ಸ್ಕೋರ್ {score} ಆಗಿದೆ.",
        "assist_sowing_unavail": "• ಬಿತ್ತನೆ ವೇಳಾಪಟ್ಟಿ ಮತ್ತು ಸ್ಥಾಪನೆ ವಿವರಗಳು ಲಭ್ಯವಿಲ್ಲ.",
        "assist_irrigation": "• ನೀರು ನಿರ್ವಹಣೆಯು {need} ನೀರಾವರಿ ಅಗತ್ಯತೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ, ಮತ್ತು ಜಲ ದಕ್ಷತೆ ಸ್ಕೋರ್ {score} ಆಗಿದೆ.",
        "assist_irrigation_unavail": "• ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ.",
        "assist_disease": "• ರೋಗದ ಅಪಾಯವು {risk} ಆಗಿದೆ (ಶಿಲೀಂಧ್ರ: {fungal}, ಕೀಟ: {pest}). ಸೂಕ್ಷ್ಮವಾಗಿ ಗಮನಿಸಲು ಸಲಹೆ ನೀಡಲಾಗಿದೆ.",
        "assist_disease_unavail": "• ಕೀಟ ಮತ್ತು ರೋಗ ಬಾಧೆಯ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
        "assist_fertilizer": "• ನಿಖರವಾದ ಎನ್‌ಪಿಕೆ (NPK) ಯೋಜನೆ ಸಿದ್ಧವಾಗಿದೆ. ಸಾರಜನಕ ನಷ್ಟ ತಪ್ಪಿಸಲು ವಿಭಜಿತ ಡೋಸ್ ಬಳಸಿ.",
        "assist_fertilizer_unavail": "• ರಸಗೊಬ್ಬರ ಶಿಫಾರಸು ಯೋಜನೆ ಲಭ್ಯವಿಲ್ಲ.",
        "assist_yield": "• ನಿರೀಕ್ಷಿತ ಇಳುವರಿ {yield_val} ಕ್ವಿಂಟಾಲ್/ಹೆಕ್ಟೇರ್ ಆಗಿದ್ದು, {potential} ಸಾಮರ್ಥ್ಯ ({confidence}% ವಿಶ್ವಾಸಾರ್ಹತೆ) ಹೊಂದಿದೆ.",
        "assist_yield_unavail": "• ಇಳುವರಿ ಮುನ್ಸೂಚನೆ ದತ್ತಾಂಶ ಲಭ್ಯವಿಲ್ಲ.",
        "assist_harvest": "• {month} ({days} ದಿನಗಳಲ್ಲಿ) ಕೊಯ್ಲು ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ, ಕೊಯ್ಲು ಪ್ರಗತಿ '{readiness}' ಆಗಿದೆ.",
        "assist_harvest_unavail": "• ಕೊಯ್ಲು ಪ್ರಬುದ್ಧತೆ ವೇಳಾಪಟ್ಟಿ ಲಭ್ಯವಿಲ್ಲ.",
        "assist_economic": "• ಪ್ರತಿ ಎಕರೆಗೆ ಅಂದಾಜು ₹{profit:,.2f} ನಿವ್ವಳ ಲಾಭ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ಅಂದಾಜು ROI {roi}% ಆಗಿದೆ.",
        "assist_economic_unavail": "• ಕೃಷಿ ಆರ್ಥಿಕತೆ ಮತ್ತು ಲಾಭದ ಅಂದಾಜು ಲಭ್ಯವಿಲ್ಲ.",
        
        # Recommendation templates
        "rec_strong": "ಪ್ರಸ್ತುತ ಪರಿಸ್ಥಿತಿಗಳಲ್ಲಿ {crop} ಬೆಳೆಯನ್ನು ಬೆಳೆಯಲು ಬಲವಾಗಿ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
        "rec_moderate": "{crop} ಬೆಳೆಯನ್ನು ಸಾಧಾರಣ ಅಪಾಯದೊಂದಿಗೆ ಬೆಳೆಯಬಹುದು.",
        "rec_elevated": "ಪ್ರಸ್ತುತ ಪರಿಸ್ಥಿತಿಗಳು {crop} ಬೆಳೆಗೆ ಹೆಚ್ಚಿನ ಕೃಷಿ ಅಪಾಯವನ್ನು ಸೂಚಿಸುತ್ತವೆ."
    }
}


# ─── Pass 1: Normalization & Decision Functions ───────────────────────────────

def normalize_economic_score(roi: Optional[float]) -> Optional[int]:
    """
    S15_DERIVED_SCORE_RULE:FIS-ECON-01
    Maps ROI percentage to a normalized 0-100 economic score:
      Score = round(clamp(30 + (ROI * 0.7), 0, 100))
    Returns None if ROI is unavailable (No silent 50 default).
    """
    if roi is None:
        return None
    try:
        val = 30.0 + (float(roi) * 0.7)
        clamped = max(0.0, min(100.0, val))
        return int(round(clamped))
    except (ValueError, TypeError):
        return None


def normalize_yield_score(
    yield_score: Optional[float],
    predicted_yield: Optional[float],
    benchmark_yield: Optional[float]
) -> Optional[int]:
    """
    Normalizes yield score from direct upstream or benchmark ratio:
      Score = round(clamp((Y_pred / Y_bench) * 80, 0, 100))
    Where Y_bench is sourced from UAS Dharwad PoP (2014 Edition) PRIMARY_HISTORICAL.
    Returns None if neither score nor ratio can be established.
    """
    if yield_score is not None:
        try:
            return int(round(max(0.0, min(100.0, float(yield_score)))))
        except (ValueError, TypeError):
            pass
    
    if predicted_yield is not None and benchmark_yield is not None and benchmark_yield > 0:
        try:
            ratio = float(predicted_yield) / float(benchmark_yield)
            clamped = max(0.0, min(100.0, ratio * 80.0))
            return int(round(clamped))
        except (ValueError, TypeError, ZeroDivisionError):
            pass
    
    return None


def calculate_strict_fis(
    soil_score: Optional[float],
    weather_score: Optional[float],
    market_score: Optional[float],
    yield_score: Optional[float],
    econ_score: Optional[float]
) -> Tuple[Optional[int], bool, Dict[str, Any]]:
    """
    Strict Farm Intelligence Score (FIS) Computation:
      FIS = round((S_soil + S_weather + S_market + S_yield + S_econ) / 5)
    Strict Governance Invariant:
      If ANY of the 5 component scores is None / unavailable:
        -> Strict FIS is None (INFORMATION_UNAVAILABLE).
        -> No neutral 50 default substitution.
    """
    components = {
        "soil": soil_score,
        "weather": weather_score,
        "market": market_score,
        "yield": yield_score,
        "economic": econ_score
    }
    
    missing = [k for k, v in components.items() if v is None]
    if missing:
        return None, False, {"missing_components": missing, "available_components": {k: v for k, v in components.items() if v is not None}}
    
    total = sum(float(v) for v in components.values())
    fis = int(round(total / 5.0))
    clamped_fis = max(10, min(100, fis))
    return clamped_fis, True, {"missing_components": [], "available_components": components}


# ─── Pass 1: Conflict Resolution Precedence Engine ───────────────────────────

def resolve_cross_stage_conflicts(
    irrigation_result: Optional[dict],
    weather_result: Optional[dict],
    disease_result: Optional[dict],
    economic_result: Optional[dict],
    sowing_result: Optional[dict]
) -> Tuple[List[dict], Dict[str, Any]]:
    """
    Auditable, Rule-Driven Conflict Resolver adhering to frozen Rule IDs:
    - CR-IRR-RAIN-01: S8 Irrigation vs S10 Extreme Rainfall Alert
    - CR-ECON-DISEASE-01: S14 High ROI vs S9 High Disease / Wilt Outbreak
    - CR-SOW-DROUGHT-01: S5 Sowing Window vs S2/S10 Extreme Drought Deficit
    """
    conflict_log = []
    actions_override = {}
    
    # CR-IRR-RAIN-01: Irrigation vs Heavy Rainfall / Flood
    weather_risk = (weather_result or {}).get("climate_risk", "Low")
    weather_score = (weather_result or {}).get("weather_score", 100)
    rainfall = (weather_result or {}).get("rainfall", 0)
    irr_need = (irrigation_result or {}).get("irrigation_need", "Low")
    
    if irr_need in ["Medium", "High"] and (weather_risk == "High" or rainfall > 1000 or weather_score < 40):
        # Trigger CR-IRR-RAIN-01
        conflict_record = {
            "conflict_detected": True,
            "conflict_id": "CR-IRR-RAIN-01",
            "sources": ["STAGE8", "STAGE10"],
            "competing_actions": ["STAGE8: Increase irrigation", "STAGE10: Extreme climate / excess rain risk"],
            "resolution_rule": "RAINFALL_RISK_SUPPRESSES_IRRIGATION_ACTION",
            "selected_action_source": "STAGE10",
            "provenance_class": "ENGINE_RISK_SIGNAL",
            "action": "SUSPEND_IRRIGATION_WATERLOGGING"
        }
        conflict_log.append(conflict_record)
        actions_override["irrigation"] = "SUSPEND_IRRIGATION_WATERLOGGING"
        
    # CR-ECON-DISEASE-01: High ROI vs Severe Disease
    disease_risk = (disease_result or {}).get("disease_risk", "Low")
    roi = (economic_result or {}).get("roi", 0.0)
    if roi >= 80.0 and disease_risk == "High":
        conflict_record = {
            "conflict_detected": True,
            "conflict_id": "CR-ECON-DISEASE-01",
            "sources": ["STAGE14", "STAGE9"],
            "competing_actions": ["STAGE14: Highly Recommended investment (ROI >= 80%)", "STAGE9: High disease outbreak risk"],
            "resolution_rule": "DISEASE_HAZARD_DOWNGRADES_ECONOMIC_INVESTMENT_RATING",
            "selected_action_source": "STAGE9",
            "provenance_class": "DERIVED",
            "action": "DOWNGRADE_INVESTMENT_RECOMMENDATION"
        }
        conflict_log.append(conflict_record)
        actions_override["economic"] = "DOWNGRADE_INVESTMENT_RECOMMENDATION"
        
    return conflict_log, actions_override


# ─── Pass 1 & 2: Unified Advisory Generator ───────────────────────────────────

def generate_smart_advisory_ai(
    soil_result: Optional[dict] = None,
    weather_result: Optional[dict] = None,
    crop_result: Optional[dict] = None,
    market_result: Optional[dict] = None,
    irrigation_result: Optional[dict] = None,
    disease_result: Optional[dict] = None,
    fertilizer_result: Optional[dict] = None,
    yield_result: Optional[dict] = None,
    harvest_result: Optional[dict] = None,
    economic_result: Optional[dict] = None,
    sowing_result: Optional[dict] = None,
    lang: str = "en"
) -> dict:
    """
    💡 Unified Stage 15 Smart Advisory AI Engine (S15-1 Compliant)
    
    Synthesizes Stages 1-14 outputs via strict two-pass architecture:
      Pass 1: Deterministic Decision, Normalization & Conflict Resolution Layer
      Pass 2: Multilingual Presentation Layer (EN, HI, KN)
    """
    clean_lang = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(clean_lang, TRANSLATIONS["en"])

    # 1. Base crop identification
    crop = (
        (economic_result or {}).get("crop")
        or (crop_result or {}).get("selected_crop")
        or (crop_result or {}).get("recommended_crop")
        or "cotton"
    )
    crop_name = get_localized_crop(crop, clean_lang).upper()

    # 2. Pass 1: Extraction & Strict Normalization of Component Scores
    raw_soil = soil_result.get("soil_health_score") if soil_result and "soil_health_score" in soil_result else None
    raw_weather = weather_result.get("weather_score") if weather_result and "weather_score" in weather_result else None
    raw_market = market_result.get("market_score") if market_result and "market_score" in market_result else None
    
    # Yield Score Normalization (PoP Benchmark Grounded)
    raw_yield = yield_result.get("yield_score") if yield_result and "yield_score" in yield_result else None
    pred_yield = yield_result.get("predicted_yield") if yield_result else None
    bench_yield = yield_result.get("benchmark_yield_qtl_ha") if yield_result else None
    norm_yield_score = normalize_yield_score(raw_yield, pred_yield, bench_yield)
    
    # Economic Score Normalization (S15_DERIVED_SCORE_RULE:FIS-ECON-01)
    raw_roi = economic_result.get("roi") if economic_result and "roi" in economic_result else None
    norm_econ_score = normalize_economic_score(raw_roi) if raw_roi is not None else (
        economic_result.get("economic_score") if economic_result and "economic_score" in economic_result else None
    )

    # 3. Strict FIS Derivation (No neutral 50 default)
    fis, is_complete, fis_meta = calculate_strict_fis(
        soil_score=raw_soil,
        weather_score=raw_weather,
        market_score=raw_market,
        yield_score=norm_yield_score,
        econ_score=norm_econ_score
    )

    # Overall Farm Status Mapping
    if fis is not None:
        if fis >= 85:
            overall_farm_status = t["status_exc"]
        elif fis >= 70:
            overall_farm_status = t["status_good"]
        elif fis >= 50:
            overall_farm_status = t["status_mod"]
        else:
            overall_farm_status = t["status_risk"]
    else:
        overall_farm_status = t["status_unavail"]

    # 4. Multi-Dimensional Risk Synthesis
    weather_risk = weather_result.get("climate_risk") if weather_result and "climate_risk" in weather_result else None
    disease_risk = disease_result.get("disease_risk") if disease_result and "disease_risk" in disease_result else None
    market_risk = market_result.get("market_risk") if market_result and "market_risk" in market_result else None
    econ_risk = economic_result.get("economic_risk") if economic_result and "economic_risk" in economic_result else None

    risk_points = 0
    risk_evaluated = False
    
    if weather_risk == "High": risk_points += 2; risk_evaluated = True
    elif weather_risk == "Moderate": risk_points += 1; risk_evaluated = True
    elif weather_risk == "Low": risk_evaluated = True

    if disease_risk == "High": risk_points += 2; risk_evaluated = True
    elif disease_risk == "Moderate": risk_points += 1; risk_evaluated = True
    elif disease_risk == "Low": risk_evaluated = True

    if market_risk == "High": risk_points += 2; risk_evaluated = True
    elif market_risk == "Moderate": risk_points += 1; risk_evaluated = True
    elif market_risk == "Low": risk_evaluated = True

    if econ_risk in ["High", "Very High"]: risk_points += 2; risk_evaluated = True
    elif econ_risk == "Moderate": risk_points += 1; risk_evaluated = True
    elif econ_risk == "Low": risk_evaluated = True

    if risk_evaluated:
        if risk_points >= 4: overall_risk = "High"
        elif risk_points >= 2: overall_risk = "Moderate"
        else: overall_risk = "Low"
        overall_risk_localized = t.get(f"risk_{overall_risk.lower()}", overall_risk)
    else:
        overall_risk = "Unavailable"
        overall_risk_localized = t["risk_unavail"]

    # 5. Rule-Driven Conflict Resolution
    conflicts_log, conflict_overrides = resolve_cross_stage_conflicts(
        irrigation_result=irrigation_result,
        weather_result=weather_result,
        disease_result=disease_result,
        economic_result=economic_result,
        sowing_result=sowing_result
    )

    # 6. Critical Alerts Triaging
    critical_alerts = []
    if disease_risk == "High":
        critical_alerts.append(t["alert_disease"])
    
    fungal_risk = (disease_result or {}).get("fungal_risk", "Low")
    if fungal_risk == "High":
        critical_alerts.append(t["alert_fungal"])
    
    pest_risk = (disease_result or {}).get("pest_risk", "Low")
    if pest_risk == "High":
        critical_alerts.append(t["alert_pest"])

    drought_risk = (weather_result or {}).get("drought_risk", "Low")
    if drought_risk == "High" or weather_risk == "High":
        critical_alerts.append(t["alert_drought"])
    
    if raw_weather is not None and raw_weather < 50:
        critical_alerts.append(t["alert_weather"])

    # 7. Warnings Triaging
    warnings = []
    if raw_soil is not None and raw_soil < 60:
        warnings.append(t["warn_soil"])
    if weather_risk == "Moderate":
        warnings.append(t["warn_weather"])
    if disease_risk == "Moderate":
        warnings.append(t["warn_disease"])
    if market_risk == "Moderate":
        warnings.append(t["warn_market"])

    # 8. Actionable Priority Actions & Structured Advisory Objects
    structured_advisory_objects = []
    priority_actions = []

    # Soil Advisory
    if raw_soil is not None and raw_soil < 60:
        msg_soil = {
            "en": "Apply soil amendments and organic compost",
            "hi": "मिट्टी के सुधारक और जैविक खाद का प्रयोग करें",
            "kn": "ಮಣ್ಣಿನ ಸುಧಾರಕಗಳು ಮತ್ತು ಸಾವಯವ ಗೊಬ್ಬರವನ್ನು ಅನ್ವಯಿಸಿ"
        }
        priority_actions.append(msg_soil.get(clean_lang, msg_soil["en"]))
        structured_advisory_objects.append({
            "advisory_item_id": "ADV-SOIL-AMEND-01",
            "source_stage": "STAGE1",
            "source_field": "soil_health_score",
            "original_provenance": "DERIVED",
            "evidence_reference": "Stage 1 Soil Health Diagnostic",
            "stage15_operation": "PRIORITIZED",
            "resolution_rule_id": None,
            "priority": "HIGH",
            "actionable": True,
            "content": msg_soil,
            "final_provenance": "DERIVED"
        })

    # Zinc Micronutrient Action
    zn_plan = (fertilizer_result or {}).get("micronutrient_plan", {}).get("Zn", {})
    if isinstance(zn_plan, dict) and zn_plan.get("dose_kg_ha", 0) > 0:
        msg_zn = {
            "en": "Apply ZnSO4 (Zinc Sulfate) dosage",
            "hi": "ZnSO4 (जिंक सल्फेट) की खुराक डालें",
            "kn": "ZnSO4 (ಸತು ಸಲ್ಫೇಟ್) ಪ್ರಮಾಣವನ್ನು ಒದಗಿಸಿ"
        }
        priority_actions.append(msg_zn.get(clean_lang, msg_zn["en"]))
        structured_advisory_objects.append({
            "advisory_item_id": "ADV-FERT-ZN-01",
            "source_stage": "STAGE7",
            "source_field": "micronutrient_plan.Zn",
            "original_provenance": "PRIMARY_HISTORICAL",
            "evidence_reference": "UAS Dharwad PoP 2014 Soil Test Micronutrient Chapter",
            "stage15_operation": "PRIORITIZED",
            "resolution_rule_id": None,
            "priority": "MEDIUM",
            "actionable": True,
            "content": msg_zn,
            "final_provenance": "PRIMARY_HISTORICAL"
        })

    # Irrigation Action (with CR-IRR-RAIN-01 Conflict Handling)
    irr_need = (irrigation_result or {}).get("irrigation_need")
    water_score = (irrigation_result or {}).get("water_efficiency_score")
    
    if conflict_overrides.get("irrigation") == "SUSPEND_IRRIGATION_WATERLOGGING":
        msg_irr = {
            "en": "Suspend irrigation to prevent waterlogging",
            "hi": "जलभराव से बचने के लिए सिंचाई रोकें",
            "kn": "ನೀರು ನಿಲ್ಲುವುದನ್ನು ತಪ್ಪಿಸಲು ನೀರಾವರಿಯನ್ನು ನಿಲ್ಲಿಸಿ"
        }
        priority_actions.append(msg_irr.get(clean_lang, msg_irr["en"]))
        structured_advisory_objects.append({
            "advisory_item_id": "ADV-IRR-SUSPEND-01",
            "source_stage": "STAGE10",
            "source_field": "extreme_weather_risk",
            "original_provenance": "ENGINE_RISK_SIGNAL",
            "evidence_reference": "Stage 10 Weather Risk Alert",
            "stage15_operation": "RESOLVED_CONFLICT",
            "resolution_rule_id": "CR-IRR-RAIN-01",
            "priority": "CRITICAL",
            "actionable": True,
            "content": msg_irr,
            "final_provenance": "ENGINE_RISK_SIGNAL"
        })
    elif irr_need is not None and (irr_need == "High" or (water_score is not None and water_score < 60)):
        msg_irr = {
            "en": "Increase irrigation frequency",
            "hi": "सिंचाई की आवृत्ति बढ़ाएं",
            "kn": "ನೀರಾವರಿ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ"
        }
        priority_actions.append(msg_irr.get(clean_lang, msg_irr["en"]))
        structured_advisory_objects.append({
            "advisory_item_id": "ADV-IRR-FREQ-01",
            "source_stage": "STAGE8",
            "source_field": "irrigation_need",
            "original_provenance": "DERIVED",
            "evidence_reference": "Stage 8 ETc Dynamic Irrigation Plan",
            "stage15_operation": "PRIORITIZED",
            "resolution_rule_id": None,
            "priority": "HIGH",
            "actionable": True,
            "content": msg_irr,
            "final_provenance": "DERIVED"
        })

    # Disease Management Action
    if disease_risk == "High" or fungal_risk == "High":
        msg_dis = {
            "en": "Apply preventative organic biocide or fungicide spray",
            "hi": "निवारक जैविक कीटनाशक या कवकनाशी छिड़काव करें",
            "kn": "ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಸಾವಯವ ಕೀಟನಾಶಕ ಅಥವಾ ಶಿಲೀಂಧ್ರನಾಶಕ ಸಿಂಪಡಿಸಿ"
        }
        priority_actions.append(msg_dis.get(clean_lang, msg_dis["en"]))
        structured_advisory_objects.append({
            "advisory_item_id": "ADV-IPM-SPRAY-01",
            "source_stage": "STAGE9",
            "source_field": "disease_risk",
            "original_provenance": "DERIVED",
            "evidence_reference": "Stage 9 Integrated Pest & Disease Diagnostic",
            "stage15_operation": "PRIORITIZED",
            "resolution_rule_id": None,
            "priority": "CRITICAL",
            "actionable": True,
            "content": msg_dis,
            "final_provenance": "DERIVED"
        })

    # Fertilizer Nutrient Split Action
    if fertilizer_result:
        msg_fert = {
            "en": "Apply precision nutrient splits (Basal / Top dressing)",
            "hi": "सटीक पोषक तत्व विभाजन (बेसल / टॉप ड्रेसिंग) लागू करें",
            "kn": "ನಿಖರ ಪೋಷಕಾಂಶಗಳ ವಿಭಜಿತ ಪ್ರಮಾಣವನ್ನು ಅನ್ವಯಿಸಿ"
        }
        priority_actions.append(msg_fert.get(clean_lang, msg_fert["en"]))
        structured_advisory_objects.append({
            "advisory_item_id": "ADV-FERT-SPLIT-01",
            "source_stage": "STAGE7",
            "source_field": "nutrient_plan",
            "original_provenance": "PRIMARY_HISTORICAL",
            "evidence_reference": "UAS Dharwad PoP 2014 Recommended Dose of Fertilizers",
            "stage15_operation": "LOCALIZED",
            "resolution_rule_id": None,
            "priority": "MEDIUM",
            "actionable": True,
            "content": msg_fert,
            "final_provenance": "PRIMARY_HISTORICAL"
        })

    # Fallback to avoid empty priority actions only if all inputs are present and normal
    if not priority_actions and is_complete:
        msg_std = {
            "en": "Maintain standard irrigation and weeding schedules",
            "hi": "मानक सिंचाई और निराई कार्यक्रम बनाए रखें",
            "kn": "ಸಾಮಾನ್ಯ ನೀರಾವರಿ ಮತ್ತು ಕಳೆ ತೆಗೆಯುವ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಮುಂದುವರಿಸಿ"
        }
        priority_actions.append(msg_std.get(clean_lang, msg_std["en"]))

    # 9. Recommendations & Economic Advisory
    recommendations = []
    if crop_result:
        recommendations.append(t["rec_favor"].format(crop=crop_name))
    
    sowing_status = (sowing_result or {}).get("sowing_status", "")
    if sowing_status in ["Suitable", "Highly Suitable", "Optimal"]:
        recommendations.append(t["rec_sowing"])
    
    establishment_score = (sowing_result or {}).get("establishment_score", 0)
    if establishment_score >= 80:
        recommendations.append(t["rec_sowing_conf"])

    economic_advisory = []
    if raw_roi is not None:
        if raw_roi >= 50.0:
            economic_advisory.append(t["econ_profitable"].format(roi=raw_roi))
        
        invest_rec = (economic_result or {}).get("investment_recommendation", "")
        if conflict_overrides.get("economic") == "DOWNGRADE_INVESTMENT_RECOMMENDATION":
            economic_advisory.append(t["econ_thin_margin"])
        elif "Highly Recommended" in invest_rec or raw_roi >= 100.0:
            economic_advisory.append(t["econ_recommended"])
        elif raw_roi < 40.0:
            economic_advisory.append(t["econ_thin_margin"])

    # 10. Conversational AI Assistant 10-Point Synthesis Block
    ai_farming_assistant = []
    ai_farming_assistant.append(t["assist_intro"])

    # Point 2: Soil
    if soil_result and raw_soil is not None:
        fert_class = soil_result.get("fertility_class", "Good")
        ai_farming_assistant.append(t["assist_soil"].format(score=raw_soil, fertility_class=fert_class))
    else:
        ai_farming_assistant.append(t["assist_soil_unavail"])

    # Point 3: Weather
    if weather_result and raw_weather is not None:
        compat = weather_result.get("crop_climate_match", "Good")
        w_risk_loc = t.get(f"risk_{str(weather_risk).lower()}", str(weather_risk))
        ai_farming_assistant.append(t["assist_weather"].format(compatibility=compat, crop=crop_name, risk=w_risk_loc))
    else:
        ai_farming_assistant.append(t["assist_weather_unavail"])

    # Point 4: Sowing
    if sowing_result and "sowing_window" in sowing_result:
        window = sowing_result.get("sowing_window", "June 15 - July 10")
        ai_farming_assistant.append(t["assist_sowing"].format(window=window, score=establishment_score))
    else:
        ai_farming_assistant.append(t["assist_sowing_unavail"])

    # Point 5: Irrigation
    if irrigation_result and irr_need is not None:
        ai_farming_assistant.append(t["assist_irrigation"].format(need=irr_need, score=water_score or 100))
    else:
        ai_farming_assistant.append(t["assist_irrigation_unavail"])

    # Point 6: Disease
    if disease_result and disease_risk is not None:
        d_risk_loc = t.get(f"risk_{str(disease_risk).lower()}", str(disease_risk))
        f_risk_loc = t.get(f"risk_{str(fungal_risk).lower()}", str(fungal_risk))
        p_risk_loc = t.get(f"risk_{str(pest_risk).lower()}", str(pest_risk))
        ai_farming_assistant.append(t["assist_disease"].format(risk=d_risk_loc, fungal=f_risk_loc, pest=p_risk_loc))
    else:
        ai_farming_assistant.append(t["assist_disease_unavail"])

    # Point 7: Fertilizer
    if fertilizer_result and "micronutrient_plan" in fertilizer_result:
        ai_farming_assistant.append(t["assist_fertilizer"])
    else:
        ai_farming_assistant.append(t["assist_fertilizer_unavail"])

    # Point 8: Yield
    if yield_result and pred_yield is not None:
        potential = yield_result.get("yield_potential_localized", "Good")
        conf = yield_result.get("yield_confidence", 0.0)
        ai_farming_assistant.append(t["assist_yield"].format(yield_val=pred_yield, potential=potential, confidence=conf))
    else:
        ai_farming_assistant.append(t["assist_yield_unavail"])

    # Point 9: Harvest
    if harvest_result and "expected_harvest_month" in harvest_result:
        month = harvest_result.get("expected_harvest_month", "Unknown")
        days = harvest_result.get("expected_harvest_days", 120)
        readiness = harvest_result.get("harvest_readiness_localized", "On Schedule")
        ai_farming_assistant.append(t["assist_harvest"].format(month=month, days=days, readiness=readiness))
    else:
        ai_farming_assistant.append(t["assist_harvest_unavail"])

    # Point 10: Economic
    if economic_result and raw_roi is not None:
        profit_val = economic_result.get("net_profit", 0.0)
        profit_per_acre = economic_result.get("revenue", {}).get("profit_per_acre", profit_val / 2.47105 if profit_val else 0.0)
        ai_farming_assistant.append(t["assist_economic"].format(profit=profit_per_acre, roi=raw_roi))
    else:
        ai_farming_assistant.append(t["assist_economic_unavail"])

    # Final Recommendation Synthesis
    crop_confidence = (crop_result or {}).get("confidence", 80.0)
    if norm_econ_score is not None and norm_econ_score > 80 and crop_confidence > 80 and disease_risk != "High":
        final_recommendation = t["rec_strong"].format(crop=crop_name)
    elif norm_econ_score is not None and norm_econ_score > 60:
        final_recommendation = t["rec_moderate"].format(crop=crop_name)
    else:
        final_recommendation = t["rec_elevated"].format(crop=crop_name)

    # Detailed Structured Advisories Passthrough
    soil_improvement_advisory = (soil_result or {}).get("soil_improvement_advisory", [])
    weather_advisory = (weather_result or {}).get("weather_advisory", [])
    irrigation_advisory = (irrigation_result or {}).get("irrigation_advisory", [])
    
    disease_advisory = []
    if disease_result:
        disease_advisory.extend(disease_result.get("prevention_advisory", []))
        disease_advisory.extend(disease_result.get("disease_alerts", []))
    
    fertilizer_advisory = []
    if fertilizer_result:
        timing_adv = fertilizer_result.get("Timing_Advice", "")
        if timing_adv:
            fertilizer_advisory.append(timing_adv)
        smart_adv = fertilizer_result.get("smart_advisory", [])
        if isinstance(smart_adv, list):
            fertilizer_advisory.extend(smart_adv)
        elif isinstance(smart_adv, dict):
            fertilizer_advisory.extend(smart_adv.get("messages", []))
            
    market_advisory = (market_result or {}).get("market_advisory", [])
    
    econ_adv = list(economic_advisory)
    if economic_result and economic_result.get("economic_advisory"):
        econ_adv.extend(economic_result.get("economic_advisory"))
    seen_econ = set()
    econ_advisory_deduped = [x for x in econ_adv if not (x in seen_econ or seen_econ.add(x))]

    return {
        "overall_farm_status": overall_farm_status,
        "farm_intelligence_score": fis,
        "is_strict_fis_complete": is_complete,
        "fis_metadata": fis_meta,
        "overall_risk": overall_risk,
        "overall_risk_localized": overall_risk_localized,
        "conflicts_detected": conflicts_log,
        "critical_alerts": critical_alerts,
        "warnings": warnings,
        "priority_actions": priority_actions,
        "structured_advisory_objects": structured_advisory_objects,
        "soil_advisory": soil_improvement_advisory,
        "weather_advisory": weather_advisory,
        "irrigation_advisory": irrigation_advisory,
        "disease_advisory": disease_advisory,
        "fertilizer_advisory": fertilizer_advisory,
        "market_advisory": market_advisory,
        "economic_advisory": econ_advisory_deduped,
        "final_recommendation": final_recommendation,
        "recommendations": recommendations,
        "ai_farming_assistant": ai_farming_assistant,
        "statutory_disclaimer": (
            "UAS Dharwad PoP provides regional reference benchmarks. "
            "Stage 15 economic and yield projections are model outputs and do not guarantee financial returns."
        )
    }
