"""
🌾 Stage 13: Agricultural Market & Selling Intelligence Engine
backend/modules/selling_intelligence.py

Authoritative implementation grounded in:
1. Frozen S13-1 Evidence Catalog: backend/data/crop_market_selling_rules.json (Schema 1.1.0)
   - Statutory MSP / FRP Policy (CACP / DAC&FW / CCEA)
   - Fair Average Quality (FAQ) Statutory Moisture Specifications
   - Regulated APMC Mandi Infrastructure (KSAMB Directory)
   - Sugarcane (Control) Order 1966 statutory factory gate payment mandates
2. Multi-Channel Selling Optimization (Government PSS/NAFED, APMC e-NAM, Direct Mill Gate, MIS)
3. Strict 4-Tier Layer Separation & Offline Boundary Governance:
   - PRIMARY_CURRENT: Statutory MSP/FRP, FAQ moisture standards, KSAMB APMC yards
   - DERIVED: Moisture differentials, logistics grouping, storage threshold evaluations
   - MODEL_OUTPUT: Recommended selling channel, channel suitability rankings, hold vs. sell strategy
   - ENGINE_RISK_SIGNAL: Moisture penalty warnings, perishability risk, market volatility signals
   - NOT_AVAILABLE_OFFLINE_REFERENCE_MODE: Live APMC modal prices (explicit boundary)
   - NOT_COVERED: Unsupported crops outside the governed catalog
   - NOT_SPECIFIED_IN_SOURCE: Preserved for unstated commercial items

Governance Invariants:
- Live APMC modal prices are explicitly deferred (NOT_AVAILABLE_OFFLINE_REFERENCE_MODE).
- MSP/FRP is an authenticated statutory reference, NOT a guarantee of instant open-market sale.
- Selling channel recommendations are advisory MODEL_OUTPUTS, never UAS agronomic prescriptions.
- Unsupported crops return hard NOT_COVERED refusal.
"""

import os
import json
import logging
from typing import Dict, Any, List, Optional, Tuple, Union

from backend.modules.market_intelligence import (
    load_market_selling_rules,
    normalize_market_crop_id,
    get_statutory_price_support
)

logger = logging.getLogger(__name__)

TRANSLATIONS = {
    "en": {
        "channel_msp_pss": "Government Price Support Scheme (PSS / NAFED / FCI / CCI)",
        "channel_apmc_enam": "Regulated APMC Market Yard / e-NAM Open Auction",
        "channel_factory_gate": "Direct Sugar Factory Gate Delivery",
        "channel_mis_contingency": "Market Intervention Scheme (MIS) / Price Stabilization Fund (PSF)",
        "channel_private_contract": "Pre-Agreed Contract Farming / Institutional Buyer",
        
        "status_faq_compliant": "FAQ Moisture Compliant",
        "status_moisture_excess": "Moisture Exceeds Statutory FAQ Limit",
        "status_faq_not_specified": "No Statutory FAQ Moisture Limit in Source",
        
        "decision_sell_immediate": "Sell Immediately (Critical Processing / Perishability Window)",
        "decision_condition_first": "Condition / Sun-Dry Harvest Before Bringing to Procurement Center",
        "decision_stagger_hold": "Hold in Scientific Storage / Stagger Sales to Maximize Value",
        "decision_open_auction": "Proceed to Nearest Regulated APMC for Open Competitive Bidding",
        
        # Advisories
        "adv_drying_needed": "Harvest moisture is {curr_m}%, exceeding statutory FAQ limit of {faq_m}%. Sun-dry to avoid price deduction or rejection.",
        "adv_faq_ok": "Harvest moisture ({curr_m}%) meets statutory FAQ procurement specifications (≤ {faq_m}%).",
        "adv_sugarcane_timeline": "Sugarcane must be delivered for crushing within 24-48 hours. Factory must disburse payment within 14 days under Sugarcane Control Order 1966.",
        "adv_chilli_auction": "Chilli pricing at Byadgi APMC is determined via quality sample inspection and open e-auction.",
        "adv_onion_storage": "Onion is non-MSP and prone to post-harvest weight loss/sprouting. Ensure well-ventilated storage or market during favorable windows.",
        "adv_msp_eligible": "This crop is covered under Central MSP. Register on statutory procurement portal with farmer ID and RTC/Pahani.",
        "adv_storage_available": "Scientific storage available. Monitor price trends to sell during non-peak arrival windows."
    },
    "hi": {
        "channel_msp_pss": "सरकारी मूल्य समर्थन योजना (PSS / NAFED / FCI / CCI)",
        "channel_apmc_enam": "विनियमित APMC मंडी यार्ड / e-NAM खुली नीलामी",
        "channel_factory_gate": "सीधे चीनी मिल गेट पर आपूर्ति",
        "channel_mis_contingency": "बाजार हस्तक्षेप योजना (MIS) / मूल्य स्थिरीकरण कोष (PSF)",
        "channel_private_contract": "पूर्व-सहमति अनुबंध खेती / संस्थागत खरीदार",
        
        "status_faq_compliant": "FAQ नमी मानक के अनुरूप",
        "status_moisture_excess": "नमी वैधानिक FAQ सीमा से अधिक है",
        "status_faq_not_specified": "स्रोत में कोई वैधानिक FAQ नमी सीमा निर्दिष्ट नहीं है",
        
        "decision_sell_immediate": "तुरंत बेचें (महत्वपूर्ण प्रसंस्करण / खराब होने का जोखिम)",
        "decision_condition_first": "खरीद केंद्र ले जाने से पहले धूप में सुखाएं",
        "decision_stagger_hold": "वैज्ञानिक भंडारण में रखें / किस्तों में बेचें",
        "decision_open_auction": "प्रतिस्पर्धी बोली के लिए निकटतम विनियमित APMC मंडी जाएं",
        
        # Advisories
        "adv_drying_needed": "फसल की नमी {curr_m}% है, जो वैधानिक FAQ सीमा {faq_m}% से अधिक है। कटौती से बचने के लिए धूप में सुखाएं।",
        "adv_faq_ok": "फसल की नमी ({curr_m}%) वैधानिक FAQ खरीद मानकों (≤ {faq_m}%) के अनुरूप है।",
        "adv_sugarcane_timeline": "गन्ने की पेराई 24-48 घंटों के भीतर होनी चाहिए। गन्ना नियंत्रण आदेश 1966 के तहत 14 दिनों में भुगतान अनिवार्य है।",
        "adv_chilli_auction": "ब्याडगी मंडी में मिर्च का मूल्य गुणवत्ता नमूना निरीक्षण और खुली ई-नीलामी से तय होता है।",
        "adv_onion_storage": "प्याज गैर-MSP फसल है और वजन घटने/अंकुरण का जोखिम रहता है। हवादार भंडारण सुनिश्चित करें।",
        "adv_msp_eligible": "यह फसल केंद्रीय MSP के अंतर्गत आती है। किसान पहचान और भूमि अभिलेख के साथ सरकारी पोर्टल पर पंजीकरण करें।",
        "adv_storage_available": "वैज्ञानिक भंडारण उपलब्ध है। चरम आवक समाप्त होने के बाद बेचने के लिए बाजार पर नजर रखें।"
    },
    "kn": {
        "channel_msp_pss": "ಸರ್ಕಾರಿ ಬೆಂಬಲ ಬೆಲೆ ಖರೀದಿ ಯೋಜನೆ (PSS / NAFED / FCI / CCI)",
        "channel_apmc_enam": "ನಿಯಂತ್ರಿತ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಪ್ರಾಂಗಣ / ಇ-ನಾಮ್ ಮುಕ್ತ ಹರಾಜು",
        "channel_factory_gate": "ನೇರ ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆ ಗೇಟ್ ವಿತರಣೆ",
        "channel_mis_contingency": "ಮಾರುಕಟ್ಟೆ ಮಧ್ಯಸ್ಥಿಕೆ ಯೋಜನೆ (MIS) / ಬೆಲೆ ಸ್ಥಿರೀಕರಣ ನಿಧಿ (PSF)",
        "channel_private_contract": "ಪೂರ್ವ ಒಪ್ಪಂದ ಕೃಷಿ / ಸಾಂಸ್ಥಿಕ ಖರೀದಿದಾರರು",
        
        "status_faq_compliant": "FAQ ತೇವಾಂಶ ಮಾನದಂಡಕ್ಕೆ ಅನುಗುಣವಾಗಿದೆ",
        "status_moisture_excess": "ತೇವಾಂಶವು ಶಾಸನಬದ್ಧ FAQ ಮಿತಿಗಿಂತ ಹೆಚ್ಚಾಗಿದೆ",
        "status_faq_not_specified": "ಆಕರದಲ್ಲಿ ಯಾವುದೇ ಶಾಸನಬದ್ಧ FAQ ತೇವಾಂಶ ಮಿತಿ ನಿರ್ದಿಷ್ಟಪಡಿಸಿಲ್ಲ",
        
        "decision_sell_immediate": "ತಕ್ಷಣ ಮಾರಾಟ ಮಾಡಿ (ಕ್ರಶಿಂಗ್ / ಹಾಳಾಗುವ ತುರ್ತು ಸ್ಥಿತಿ)",
        "decision_condition_first": "ಖರೀದಿ ಕೇಂದ್ರಕ್ಕೆ ತರುವ ಮುನ್ನ ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಿ",
        "decision_stagger_hold": "ವೈಜ್ಞಾನಿಕ ಗೋದಾಮಿನಲ್ಲಿ ಶೇಖರಿಸಿ / ಹಂತ ಹಂತವಾಗಿ ಮಾರಾಟ ಮಾಡಿ",
        "decision_open_auction": "ಮುಕ್ತ ಹರಾಜು ಪ್ರಕ್ರಿಯೆಗಾಗಿ ಹತ್ತಿರದ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗೆ ತೆರಳಿ",
        
        # Advisories
        "adv_drying_needed": "ಬೆಳೆಯ ತೇವಾಂಶ {curr_m}% ಇದ್ದು, ಶಾಸನಬದ್ಧ FAQ ಮಿತಿ {faq_m}% ಗಿಂತ ಹೆಚ್ಚಾಗಿದೆ. ಬೆಲೆ ಕಡಿತ ತಪ್ಪಿಸಲು ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಿ.",
        "adv_faq_ok": "ಬೆಳೆಯ ತೇವಾಂಶ ({curr_m}%) ಶಾಸನಬದ್ಧ FAQ ಖರೀದಿ ಮಾನದಂಡಗಳಿಗೆ (≤ {faq_m}%) ಅನುಗುಣವಾಗಿದೆ.",
        "adv_sugarcane_timeline": "ಕಬ್ಬನ್ನು ಕಟಾವಿನ 24-48 ಗಂಟೆಗಳಲ್ಲಿ ಕ್ರಶಿಂಗ್‌ಗೆ ತಲುಪಿಸಬೇಕು. ಕಬ್ಬು ನಿಯಂತ್ರಣ ಆದೇಶ 1966 ರ ಪ್ರಕಾರ 14 ದಿನಗಳಲ್ಲಿ ಹಣ ಪಾವತಿಸುವುದು ಕಡ್ಡಾಯ.",
        "adv_chilli_auction": "ಬ್ಯಾಡಗಿ ಎಪಿಎಂಸಿಯಲ್ಲಿ ಮೆಣಸಿನಕಾಯಿ ಬೆಲೆಯನ್ನು ಗುಣಮಟ್ಟದ ಮಾದರಿ ಪರಿಶೀಲನೆ ಮತ್ತು ಇ-ಹರಾಜಿನ ಮೂಲಕ ನಿರ್ಧರಿಸಲಾಗುತ್ತದೆ.",
        "adv_onion_storage": "ಈರುಳ್ಳಿ ಎಂಎಸ್‌ಪಿ ರಹಿತ ಬೆಳೆಯಾಗಿದ್ದು ಕೊಳೆಯುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚು. ಉತ್ತಮ ಗಾಳಿ ಬೆಳಕಿರುವ ಜಾಗದಲ್ಲಿ ಶೇಖರಿಸಿ.",
        "adv_msp_eligible": "ಈ ಬೆಳೆಗೆ ಸರ್ಕಾರದ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ (MSP) ಲಭ್ಯವಿದೆ. ಪಹಣಿ/ಆರ್‌ಟಿಸಿ ಮತ್ತು ಬೆಳೆ ದೃಢೀಕರಣದೊಂದಿಗೆ ನೋಂದಾಯಿಸಿ.",
        "adv_storage_available": "ವೈಜ್ಞಾನಿಕ ಶೇಖರಣಾ ಸೌಲಭ್ಯ ಲಭ್ಯವಿದೆ. ಗರಿಷ್ಠ ಬೆಲೆ ಪಡೆಯಲು ಮಾರುಕಟ್ಟೆ ಆವಕ ಕಡಿಮೆಯಾದಾಗ ಮಾರಾಟ ಮಾಡಿ."
    }
}


def evaluate_faq_moisture_compliance(
    crop: str,
    current_moisture_pct: Optional[float] = None
) -> Dict[str, Any]:
    """
    Evaluates harvest/stored crop moisture against statutory Fair Average Quality (FAQ) standards.

    Governance Layer:
    - PRIMARY_CURRENT: Statutory FAQ moisture threshold from DAC&FW / CCI.
    - DERIVED: Moisture differential (current - FAQ threshold).
    - ENGINE_RISK_SIGNAL: Conditioning / drying requirement alerts.
    """
    catalog = load_market_selling_rules()
    crops_dict = catalog.get("crops", {})
    norm_id = normalize_market_crop_id(crop)
    
    if norm_id not in crops_dict:
        return {
            "crop_id": crop,
            "status": "NOT_COVERED",
            "is_covered": False,
            "faq_standard_pct": None,
            "error": f"Crop '{crop}' is not covered in statutory market catalog."
        }
        
    crop_data = crops_dict[norm_id]
    proc_cond = crop_data.get("statutory_procurement_conditions", {})
    faq_val = proc_cond.get("faq_moisture_standard_pct")
    
    if faq_val is None or faq_val == "NOT_SPECIFIED_IN_SOURCE":
        return {
            "crop_id": norm_id,
            "crop_name": crop_data.get("crop_name", norm_id.title()),
            "status": "NOT_SPECIFIED_IN_SOURCE",
            "faq_standard_pct": None,
            "current_moisture_pct": current_moisture_pct,
            "is_compliant": None,
            "moisture_differential_pct": None,
            "source_document": proc_cond.get("source_document", "NOT_SPECIFIED_IN_SOURCE"),
            "source_excerpt": proc_cond.get("source_excerpt", "Statutory FAQ moisture limit not specified in source."),
            "conditioning_advice": "No statutory FAQ moisture standard specified for this commodity in primary sources."
        }
        
    faq_float = float(faq_val)
    
    if current_moisture_pct is None:
        return {
            "crop_id": norm_id,
            "crop_name": crop_data.get("crop_name", norm_id.title()),
            "status": "AWAITING_MOISTURE_INPUT",
            "faq_standard_pct": faq_float,
            "current_moisture_pct": None,
            "is_compliant": None,
            "moisture_differential_pct": None,
            "source_document": proc_cond.get("source_document"),
            "source_excerpt": proc_cond.get("source_excerpt"),
            "conditioning_advice": f"Ensure moisture is ≤ {faq_float}% before dispatching to statutory procurement centers."
        }
        
    diff = round(float(current_moisture_pct) - faq_float, 2)
    is_compliant = diff <= 0.0
    
    # Check max tolerance for Cotton (CCI allows up to 12% with deduction)
    max_tol = proc_cond.get("max_tolerance_moisture_pct")
    max_tol_float = float(max_tol) if isinstance(max_tol, (int, float)) else None
    
    if is_compliant:
        status = "FAQ_COMPLIANT"
        advice = f"Moisture content ({current_moisture_pct}%) is within statutory FAQ limit (≤ {faq_float}%)."
    elif max_tol_float and current_moisture_pct <= max_tol_float:
        status = "ACCEPTABLE_WITH_PROPORTIONAL_DEDUCTION"
        advice = f"Moisture ({current_moisture_pct}%) exceeds standard FAQ ({faq_float}%) but is within max tolerance ({max_tol_float}%). Proportional weight deduction will apply."
    else:
        status = "MOISTURE_EXCEEDS_FAQ_LIMIT"
        advice = f"Moisture ({current_moisture_pct}%) exceeds statutory FAQ limit ({faq_float}%). Sun-dry harvest to reach ≤ {faq_float}% to avoid rejection."
        
    return {
        "crop_id": norm_id,
        "crop_name": crop_data.get("crop_name", norm_id.title()),
        "status": status,
        "faq_standard_pct": faq_float,
        "max_tolerance_moisture_pct": max_tol_float,
        "current_moisture_pct": float(current_moisture_pct),
        "is_compliant": is_compliant,
        "moisture_differential_pct": diff,
        "source_document": proc_cond.get("source_document"),
        "source_excerpt": proc_cond.get("source_excerpt"),
        "conditioning_advice": advice,
        "classification": proc_cond.get("classification", "PRIMARY_CURRENT")
    }


def get_regulated_mandi_channels(
    crop: str,
    district: str = "Gadag"
) -> Dict[str, Any]:
    """
    Retrieves Karnataka Regulated APMC Mandi Yards and Delivery Channels for the crop.
    
    Governance Layer:
    - PRIMARY_CURRENT: KSAMB Directory regulated market listings.
    - DERIVED: District proximity filtering and specialized yard identification.
    """
    catalog = load_market_selling_rules()
    crops_dict = catalog.get("crops", {})
    norm_id = normalize_market_crop_id(crop)
    
    if norm_id not in crops_dict:
        return {
            "crop_id": crop,
            "district": district,
            "status": "NOT_COVERED",
            "channels": [],
            "error": f"Crop '{crop}' is not covered in statutory market catalog."
        }
        
    crop_data = crops_dict[norm_id]
    mandis = crop_data.get("apmc_mandi_channels", [])
    delivery_channels = crop_data.get("delivery_channels", [])
    
    # District matching and prioritization
    dist_clean = district.strip().title()
    primary_district_mandis = [m for m in mandis if m.get("district", "").strip().title() == dist_clean]
    neighboring_district_mandis = [m for m in mandis if m.get("district", "").strip().title() != dist_clean]
    
    return {
        "crop_id": norm_id,
        "crop_name": crop_data.get("crop_name", norm_id.title()),
        "target_district": dist_clean,
        "total_available_channels": len(mandis) + len(delivery_channels),
        "primary_district_mandis": primary_district_mandis,
        "neighboring_district_mandis": neighboring_district_mandis,
        "direct_delivery_channels": delivery_channels,
        "classification": "PRIMARY_CURRENT",
        "source_authority": "Karnataka State Agricultural Marketing Board (KSAMB) APMC Directory"
    }


def analyze_selling_intelligence(
    crop: str,
    district: str = "Gadag",
    current_moisture_pct: Optional[float] = None,
    harvest_quantity_qtl: Optional[float] = None,
    has_scientific_storage: bool = False,
    season: Optional[str] = None,
    lang: str = "en"
) -> Dict[str, Any]:
    """
    Stage 13: Comprehensive Market & Selling Intelligence Engine

    Synthesizes statutory price policy, APMC mandi infrastructure, FAQ moisture standards,
    and post-harvest storage feasibility into a multi-channel selling advisory.

    Governance Invariants:
    - PRIMARY_CURRENT: Statutory MSP/FRP notifications and KSAMB APMC yards.
    - DERIVED: Moisture variance, logistics filtering, and storage suitability.
    - MODEL_OUTPUT: Recommended selling channel, channel rankings, hold vs sell decision.
    - ENGINE_RISK_SIGNAL: Price volatility alerts, drying advisories, quality deduction warnings.
    - NOT_AVAILABLE_OFFLINE_REFERENCE_MODE: Live APMC modal prices (explicit boundary).
    - NOT_COVERED: Hard refusal for unsupported crops.
    """
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])
    
    norm_id = normalize_market_crop_id(crop)
    statutory_info = get_statutory_price_support(crop)
    
    if not statutory_info.get("is_covered", False) and statutory_info.get("classification") == "NOT_COVERED":
        return {
            "crop_id": crop,
            "district": district,
            "status": "NOT_COVERED",
            "is_covered": False,
            "error": f"Crop '{crop}' is not covered in statutory market selling rules catalog.",
            "live_mandi_status": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE",
            "governance_notice": "Crop is outside the governed 15-crop inventory."
        }
        
    pricing_mech = statutory_info.get("pricing_mechanism")
    ref_price = statutory_info.get("reference_price_rs_qtl")
    
    # 1. Moisture & FAQ Evaluation
    moisture_eval = evaluate_faq_moisture_compliance(crop, current_moisture_pct)
    is_faq_ok = moisture_eval.get("is_compliant", True)
    
    # 2. Logistics & Regulated APMC Channels
    mandi_eval = get_regulated_mandi_channels(crop, district)
    
    # 3. Formulate Candidate Selling Channels
    candidate_channels = []
    
    # Sugarcane: Direct Factory Gate
    if pricing_mech == "FAIR_AND_REMUNERATIVE_PRICE_FRP":
        candidate_channels.append({
            "channel_id": "DIRECT_SUGAR_FACTORY_GATE",
            "channel_name": t["channel_factory_gate"],
            "channel_type": "DIRECT_PROCESSOR",
            "statutory_price_floor_rs_qtl": ref_price,
            "statutory_payment_timeline_days": 14,
            "suitability": "HIGHLY_RECOMMENDED",
            "suitability_score": 95,
            "description": "Direct delivery to assigned cooperative or private sugar factory within command zone.",
            "mandate_citation": "Sugarcane (Control) Order 1966 / CCEA FRP Notification"
        })
        decision = "SELL_IMMEDIATELY_CRITICAL_WINDOW"
        decision_label = t["decision_sell_immediate"]
        decision_reason = t["adv_sugarcane_timeline"]

    # MSP-Covered Crops (Cereals, Pulses, Oilseeds, Cotton)
    elif pricing_mech == "MINIMUM_SUPPORT_PRICE":
        # Channel 1: Government PSS / FCI / NAFED / CCI
        pss_suitability = "HIGHLY_RECOMMENDED" if is_faq_ok is not False else "CONDITIONAL_ON_DRYING"
        pss_score = 90 if is_faq_ok is not False else 60
        
        candidate_channels.append({
            "channel_id": "GOVERNMENT_PSS_MSP_PROCUREMENT",
            "channel_name": t["channel_msp_pss"],
            "channel_type": "STATUTORY_PROCUREMENT",
            "statutory_price_floor_rs_qtl": ref_price,
            "procurement_agency": statutory_info.get("procurement_agency"),
            "suitability": pss_suitability,
            "suitability_score": pss_score,
            "description": f"Direct procurement under Price Support Scheme (PSS) by {statutory_info.get('procurement_agency', 'Govt Agency')} at notified MSP.",
            "faq_condition_required": f"Moisture ≤ {moisture_eval.get('faq_standard_pct', 12)}%"
        })
        
        # Channel 2: Regulated APMC e-NAM Auction
        candidate_channels.append({
            "channel_id": "REGULATED_APMC_ENAM_AUCTION",
            "channel_name": t["channel_apmc_enam"],
            "channel_type": "REGULATED_MARKET_AUCTION",
            "statutory_price_floor_rs_qtl": None,  # Open bidding
            "suitability": "RECOMMENDED",
            "suitability_score": 80,
            "description": "Electronic open auction on e-NAM / KSAMB platform with multi-buyer participation.",
            "primary_yards": [m["mandi_name"] for m in mandi_eval.get("primary_district_mandis", [])]
        })
        
        # Decision Logic
        if is_faq_ok is False:
            decision = "CONDITION_BEFORE_SALE_SUN_DRY"
            decision_label = t["decision_condition_first"]
            decision_reason = t["adv_drying_needed"].format(
                curr_m=current_moisture_pct,
                faq_m=moisture_eval.get("faq_standard_pct")
            )
        elif has_scientific_storage:
            decision = "HOLD_OR_STAGGER_SALE"
            decision_label = t["decision_stagger_hold"]
            decision_reason = t["adv_storage_available"]
        else:
            decision = "SELL_VIA_STATUTORY_OR_APMC"
            decision_label = t["decision_open_auction"]
            decision_reason = t["adv_msp_eligible"]

    # Non-MSP Horticultural Commodities (Chilli, Onion)
    else:
        # Channel 1: Regulated APMC Open Auction (Byadgi, Hubballi, Gadag)
        candidate_channels.append({
            "channel_id": "REGULATED_APMC_ENAM_AUCTION",
            "channel_name": t["channel_apmc_enam"],
            "channel_type": "REGULATED_MARKET_AUCTION",
            "statutory_price_floor_rs_qtl": None,
            "suitability": "HIGHLY_RECOMMENDED",
            "suitability_score": 85,
            "description": "Specialized open e-auction and sample bidding at major market yards (e.g. Byadgi for Chilli).",
            "primary_yards": [m["mandi_name"] for m in mandi_eval.get("primary_district_mandis", []) + mandi_eval.get("neighboring_district_mandis", [])]
        })
        
        # Channel 2: MIS / PSF Contingency
        candidate_channels.append({
            "channel_id": "MARKET_INTERVENTION_SCHEME_MIS",
            "channel_name": t["channel_mis_contingency"],
            "channel_type": "CONTINGENCY_GOVERNMENT_INTERVENTION",
            "statutory_price_floor_rs_qtl": None,
            "suitability": "CONTINGENCY_ONLY",
            "suitability_score": 50,
            "description": "Government intervention activated only upon extreme market price crash requests from State Govt.",
            "buffer_agency": "NAFED / NCCF" if norm_id == "onion" else "State Designated Agency"
        })
        
        if norm_id == "onion":
            decision = "SELL_OR_AERATED_STORE"
            decision_label = t["decision_open_auction"]
            decision_reason = t["adv_onion_storage"]
        elif norm_id == "chilli":
            decision = "SELL_VIA_BYADGI_APMC"
            decision_label = t["decision_open_auction"]
            decision_reason = t["adv_chilli_auction"]
        else:
            decision = "SELL_VIA_REGULATED_APMC"
            decision_label = t["decision_open_auction"]
            decision_reason = "Participate in regulated APMC auctions."
            
    # Sort channels by suitability score
    candidate_channels.sort(key=lambda x: x["suitability_score"], reverse=True)
    primary_channel = candidate_channels[0] if candidate_channels else None
    
    # 4. Advisories and Actions
    advisories = []
    if decision_reason:
        advisories.append(decision_reason)
    if is_faq_ok is True and moisture_eval.get("faq_standard_pct"):
        advisories.append(t["adv_faq_ok"].format(
            curr_m=current_moisture_pct,
            faq_m=moisture_eval.get("faq_standard_pct")
        ))
        
    return {
        "crop_id": norm_id,
        "crop_name": statutory_info.get("crop_name", norm_id.title()),
        "target_district": district.title(),
        "pricing_mechanism": pricing_mech,
        "statutory_reference_price_rs_qtl": ref_price,
        "marketing_season": statutory_info.get("marketing_season"),
        
        # FAQ Moisture Assessment
        "faq_moisture_assessment": moisture_eval,
        
        # Mandi Yards & Logistics
        "regulated_mandi_infrastructure": mandi_eval,
        
        # Channel Ranking & Recommendations
        "recommended_selling_strategy": {
            "decision_code": decision,
            "decision_label": decision_label,
            "decision_reason": decision_reason,
            "primary_channel": primary_channel,
            "candidate_channels": candidate_channels,
            "storage_considered": has_scientific_storage
        },
        
        "market_advisory": advisories,
        
        # Governed Boundaries & Provenance
        "live_mandi_status": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE",
        "live_mandi_price": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE",
        "provenance_layers": {
            "statutory_policy": "PRIMARY_CURRENT",
            "faq_specifications": moisture_eval.get("classification", "PRIMARY_CURRENT"),
            "apmc_directory_records": "PRIMARY_CURRENT",
            "moisture_derivation": "DERIVED",
            "channel_suitability_ranking": "MODEL_OUTPUT",
            "hold_vs_sell_strategy": "MODEL_OUTPUT",
            "volatility_and_risk_signals": "ENGINE_RISK_SIGNAL",
            "live_prices": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
        },
        "governance_notice": (
            "Offline reference-based market and selling intelligence engine. Recommendations are decision-support "
            "MODEL_OUTPUTS and must not be treated as guaranteed transaction prices or UAS agronomic prescriptions."
        )
    }
