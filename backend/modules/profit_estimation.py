"""
💰 Stage 14: Farm Economics & Profit Estimation Intelligence Engine
backend/modules/profit_estimation.py

Authoritative implementation grounded in the Frozen S14-3 Data Contract:
1. Versioned Statutory Reference Price Catalog (CACP / DAC&FW / CCEA, PRIMARY_HISTORICAL)
2. UAS Dharwad Package of Practices (2014 Edition, Ch. 1 pp. 1-277, PRIMARY_HISTORICAL agronomic parameters)
3. Direct Benefit Transfer (DBT/NBS) Subsidized Fertilizer MRPs (PRIMARY_HISTORICAL)
4. Stage 8 Dynamic ETc Irrigation Runtime & Operating Energy Schedules (DERIVED)
5. Stage 11 Predicted Yield Synthesis (MODEL_OUTPUT, non-guaranteed, no silent benchmark substitution)
6. Frozen Assumption Register (ASM-FYM-01, ASM-IRR-EL-01, ASM-IRR-DI-01, ASM-HARV-01, ASM-BASE-01)
7. Strict Two-Pass Financial Pipeline (Pass A Cost Accounting + Pass B Economic Synthesis)
8. Locked 10-Value Provenance Taxonomy (2-field: provenance_class + source_reference)

Mathematical Method Provenance:
- Stage 14 uses UAS Dharwad PoP for applicable agronomic reference parameters; its financial
  mathematics are Stage 14-defined standard economic/accounting calculations (DERIVED equations)
  and are not represented as PoP-prescribed formulas.
- Output metrics (Net Profit, ROI, BCR) are classified as MODEL_OUTPUT projections.

Governance Invariants:
- Live APMC modal prices are explicitly deferred (NOT_AVAILABLE_OFFLINE_REFERENCE_MODE).
- Statutory MSP/FRP is an authenticated historical benchmark reference (PRIMARY_HISTORICAL), NOT a guaranteed open-market realization.
- Yield predictions from Stage 11 retain MODEL_OUTPUT uncertainty and must not be silently replaced by benchmarks.
- Financial projections are conditional models, never UAS Dharwad agronomic prescriptions.
- Unsupported crops return hard NOT_COVERED refusal.
"""

import os
import json
import logging
from typing import Dict, Any, List, Optional, Tuple, Union

from backend.config.settings import (
    CROP_ECONOMICS,
    CROP_REQUIREMENTS,
    FERTILIZER_PRICES,
    FERTILIZER_INFLATION_INDEX,
    DISTRICT_MARKET_PRICES,
    MSP_DATA,
    MARKET_VOLATILITY_DATA,
    IRRIGATION_COST_RATES,
    IRRIGATION_NEED_FACTOR,
    CLIMATE_YIELD_FACTORS,
)
from backend.utils.helpers import get_translated, get_localized_crop, get_canonical_crop
from backend.utils.calculations import calculate_revenue, calculate_roi
from backend.modules.market_intelligence import (
    load_market_selling_rules,
    normalize_market_crop_id,
    get_statutory_price_support
)

logger = logging.getLogger(__name__)

# Frozen S14-3 Statutory Historical Pricing Catalog
STATUTORY_HISTORICAL_CATALOG = {
    "bengal_gram": {
        "value": 5440.0,
        "unit": "INR/quintal",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Rabi Marketing Season (RMS) 2024-25",
        "source_document": "CACP Price Policy for Rabi Crops 2024-25, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "rabi_jowar": {
        "value": 3225.0,
        "unit": "INR/quintal",
        "variety_grade": "Jowar (Maldandi)",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "groundnut": {
        "value": 6377.0,
        "unit": "INR/quintal",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "cotton": {
        "value": 6620.0,
        "long_staple_value": 7020.0,
        "unit": "INR/quintal",
        "variety_grade": "Medium Staple / Long Staple",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Cotton Season 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "maize": {
        "value": 2090.0,
        "unit": "INR/quintal",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "red_gram": {
        "value": 7000.0,
        "unit": "INR/quintal",
        "variety_grade": "Tur / Arhar",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "soybean": {
        "value": 4600.0,
        "unit": "INR/quintal",
        "variety_grade": "Yellow",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "chilli": {
        "value": None,
        "unit": "INR/quintal",
        "mechanism": "NONE_NO_CENTRAL_MSP",
        "marketing_season": "Open Auction / MIS Eligible",
        "source_document": "CACP List of Mandated Commodities",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "onion": {
        "value": None,
        "unit": "INR/quintal",
        "mechanism": "NONE_NO_CENTRAL_MSP",
        "marketing_season": "PSF Buffer / Open Auction",
        "source_document": "CACP List of Mandated Commodities",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "wheat": {
        "value": 2275.0,
        "unit": "INR/quintal",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Rabi Marketing Season (RMS) 2024-25",
        "source_document": "CACP Price Policy for Rabi Crops 2024-25, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "sunflower": {
        "value": 6760.0,
        "unit": "INR/quintal",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "safflower": {
        "value": 5800.0,
        "unit": "INR/quintal",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Rabi Marketing Season (RMS) 2024-25",
        "source_document": "CACP Price Policy for Rabi Crops 2024-25, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "bajra": {
        "value": 2500.0,
        "unit": "INR/quintal",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "green_gram": {
        "value": 8558.0,
        "unit": "INR/quintal",
        "variety_grade": "Moong",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "black_gram": {
        "value": 6950.0,
        "unit": "INR/quintal",
        "variety_grade": "Urad",
        "mechanism": "MINIMUM_SUPPORT_PRICE",
        "marketing_season": "Kharif Marketing Season (KMS) 2023-24",
        "source_document": "CACP Price Policy for Kharif Crops 2023-24, Table 1.1",
        "provenance_class": "PRIMARY_HISTORICAL"
    },
    "sugarcane": {
        "value": 315.0,
        "unit": "INR/quintal",
        "base_recovery_rate_pct": 10.25,
        "mechanism": "FAIR_AND_REMUNERATIVE_PRICE_FRP",
        "marketing_season": "Sugar Season 2023-24 (October-September)",
        "source_document": "Sugarcane (Control) Order, 1966 / CCEA FRP Notification 2023-24",
        "provenance_class": "PRIMARY_HISTORICAL"
    }
}

# Aliases resolving to discrete statutory catalog entities
CROP_ALIAS_STATUTORY_MAP = {
    "greengram": "green_gram",
    "green_gram": "green_gram",
    "moong": "green_gram",
    "blackgram": "black_gram",
    "black_gram": "black_gram",
    "urad": "black_gram",
    "greengram_blackgram": "green_gram",
    "chilli_byadgi": "chilli",
    "byadgi_chilli": "chilli",
    "toor_dal": "red_gram",
    "tur_dal": "red_gram",
    "tur": "red_gram",
    "arhar": "red_gram",
    "chana": "bengal_gram",
    "chickpea": "bengal_gram",
    "jowar": "rabi_jowar",
    "kharif_jowar": "rabi_jowar",
    "wheat_rainfed": "wheat",
    "wheat_irrigated": "wheat",
    "cotton_rainfed": "cotton",
    "cotton_bt_irrigated": "cotton",
    "groundnut_rainfed": "groundnut",
    "groundnut_summer": "groundnut",
    "maize_rainfed": "maize",
    "maize_irrigated": "maize",
    "sunflower_rabi": "sunflower"
}

# Multilingual Translations
TRANSLATIONS = {
    "en": {
        "profit_status_high": "Highly Profitable",
        "profit_status_med": "Profitable",
        "profit_status_mod": "Moderate Profit",
        "profit_status_low": "Low Profit / Risky",
        
        "risk_high": "High",
        "risk_mod": "Moderate",
        "risk_low": "Low",
        
        "rec_strong_invest": "High financial returns with manageable input risk. Highly recommended for investment.",
        "rec_moderate_invest": "Viable profitability under standard management. Maintain cost controls on fertilizer and water.",
        "rec_cautious_invest": "Thin profit margins or elevated input costs detected. Adopt precision inputs and explore contract pricing.",
        "rec_high_risk": "Elevated downside risk detected. Ensure PMFBY crop insurance enrollment and strict expenditure budgeting.",
        
        "adv_break_even": "Break-even price is ₹{be_price:,.2f}/qtl. Profit is realized on selling above this threshold.",
        "adv_roi": "Estimated Return on Investment (ROI) is {roi}%, with a Benefit-Cost Ratio of {bcr:.2f}.",
        "adv_msp_floor": "Historical statutory MSP of ₹{msp:,.2f}/qtl ({season}) provides reference price floor under Government PSS.",
        "adv_frp_sugar": "Statutory FRP of ₹{frp:,.2f}/qtl applies with 14-day payment guarantee under Sugarcane Control Order 1966.",
        "adv_yield_model": "Revenue is modeled on Stage 11 predicted yield ({yield_val} q/ha); actual returns depend on field conditions.",
        "adv_yield_benchmark": "Revenue is modeled on PoP reference benchmark yield ({yield_val} q/ha) as fallback."
    },
    "hi": {
        "profit_status_high": "अत्यधिक लाभदायक",
        "profit_status_med": "लाभदायक",
        "profit_status_mod": "मध्यम लाभ",
        "profit_status_low": "कम लाभ / जोखिम भरा",
        
        "risk_high": "उच्च",
        "risk_mod": "मध्यम",
        "risk_low": "कम",
        
        "rec_strong_invest": "प्रबंधनीय लागत के साथ उच्च वित्तीय लाभ। निवेश के लिए अत्यधिक अनुशंसित।",
        "rec_moderate_invest": "मानक प्रबंधन के तहत व्यवहार्य लाभ। उर्वरक और सिंचाई लागत पर नियंत्रण रखें।",
        "rec_cautious_invest": "कम लाभ मार्जिन या बढ़ी हुई लागत। सटीक उर्वरक उपयोग करें और पूर्व-अनुबंध पर विचार करें।",
        "rec_high_risk": "उच्च वित्तीय जोखिम दर्ज। प्रधानमंत्री फसल बीमा योजना (PMFBY) में पंजीकरण अवश्य कराएं।",
        
        "adv_break_even": "लागत मूल्य (Break-even Price) ₹{be_price:,.2f}/क्विंटल है। इसके ऊपर बिक्री पर ही लाभ होगा।",
        "adv_roi": "अनुमानित निवेश पर प्रतिफल (ROI) {roi}% है, जिसका लाभ-लागत अनुपात {bcr:.2f} है।",
        "adv_msp_floor": "ऐतिहासिक वैधानिक MSP ₹{msp:,.2f}/क्विंटल ({season}) मूल्य समर्थन योजना (PSS) के तहत संदर्भ मूल्य प्रदान करता है।",
        "adv_frp_sugar": "गन्ना नियंत्रण आदेश 1966 के तहत 14 दिनों के भुगतान गारंटी के साथ वैधानिक FRP ₹{frp:,.2f}/क्विंटल लागू है।",
        "adv_yield_model": "आय स्टेज 11 अनुमानित उपज ({yield_val} क्विंटल/हेक्टेयर) पर आधारित है; वास्तविक लाभ परिस्थितियों पर निर्भर करेगा।",
        "adv_yield_benchmark": "आय PoP संदर्भ मानक उपज ({yield_val} क्विंटल/हेक्टेयर) पर आधारित है।"
    },
    "kn": {
        "profit_status_high": "ಹೆಚ್ಚು ಲಾಭದಾಯಕ",
        "profit_status_med": "ಲಾಭದಾಯಕ",
        "profit_status_mod": "ಮಧ್ಯಮ ಲಾಭ",
        "profit_status_low": "ಕಡಿಮೆ ಲಾಭ / ಆರ್ಥಿಕ ಅಪಾಯ",
        
        "risk_high": "ಹೆಚ್ಚು",
        "risk_mod": "ಮಧ್ಯಮ",
        "risk_low": "ಕಡಿಮೆ",
        
        "rec_strong_invest": "ನಿರ್ವಹಿಸಬಹುದಾದ ವೆಚ್ಚದೊಂದಿಗೆ ಅತ್ಯುತ್ತಮ ಆರ್ಥಿಕ ಲಾಭ. ಹೂಡಿಕೆಗೆ ಹೆಚ್ಚು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
        "rec_moderate_invest": "ಸಾಮಾನ್ಯ ನಿರ್ವಹಣೆಯಲ್ಲಿ ಉತ್ತಮ ಲಾಭದಾಯಕತೆ. ರಸಗೊಬ್ಬರ ಮತ್ತು ನೀರಿನ ವೆಚ್ಚವನ್ನು ನಿಯಂತ್ರಿಸಿ.",
        "rec_cautious_invest": "ಕಡಿಮೆ ಲಾಭದ ಪ್ರಮಾಣ ಕಂಡುಬಂದಿದೆ. ನಿಖರ ರಸಗೊಬ್ಬರ ಬಳಸಿ ಮತ್ತು ಒಪ್ಪಂದ ಕೃಷಿ ಪರಿಗಣಿಸಿ.",
        "rec_high_risk": "ಹೆಚ್ಚಿನ ಆರ್ಥಿಕ ಅಪಾಯ ಕಂಡುಬಂದಿದೆ. ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆಗೆ (PMFBY) ನೋಂದಾಯಿಸಿ.",
        
        "adv_break_even": "ಉತ್ಪಾದನಾ ವೆಚ್ಚದ ಸಮತೋಲನ ಬೆಲೆ (Break-even Price) ₹{be_price:,.2f}/ಕ್ವಿಂಟಾಲ್ ಆಗಿದೆ.",
        "adv_roi": "ಅಂದಾಜು ಹೂಡಿಕೆಯ ಮೇಲಿನ ಆದಾಯ (ROI) {roi}% ಇದ್ದು, ಲಾಭ-ವೆಚ್ಚದ ಅನುಪಾತ {bcr:.2f} ಆಗಿದೆ.",
        "adv_msp_floor": "ಐತಿಹಾಸಿಕ ಶಾಸನಬದ್ಧ ಬೆಂಬಲ ಬೆಲೆ ₹{msp:,.2f}/ಕ್ವಿಂಟಾಲ್ ({season}) ಬೆಲೆ ಕುಸಿತದಿಂದ ರಕ್ಷಣೆ ನೀಡುತ್ತದೆ.",
        "adv_frp_sugar": "ಕಬ್ಬು ನಿಯಂತ್ರಣ ಆದೇಶ 1966 ರ ಪ್ರಕಾರ 14 ದಿನಗಳಲ್ಲಿ ಪಾವತಿ ನಿಯಮದೊಂದಿಗೆ ₹{frp:,.2f}/ಕ್ವಿಂಟಾಲ್ FRP ಬೆಲೆ ಅನ್ವಯಿಸುತ್ತದೆ.",
        "adv_yield_model": "ಆದಾಯವು ಹಂತ 11 ರ ಮಾದರಿ ಇಳುವರಿ ({yield_val} ಕ್ವಿಂಟಾಲ್/ಹೆಕ್ಟೇರ್) ಆಧರಿಸಿದೆ.",
        "adv_yield_benchmark": "ಆದಾಯವು PoP ಪ್ರಮಾಣಿತ ಇಳುವರಿ ({yield_val} ಕ್ವಿಂಟಾಲ್/ಹೆಕ್ಟೇರ್) ಆಧರಿಸಿದೆ."
    }
}


def _resolve_price_accounting(
    crop_key: str,
    district: str,
    base_price: float,
    custom_price: Optional[float] = None
) -> Dict[str, Any]:
    """
    Resolves price accounting under the frozen S14-3 specification.
    """
    statutory_entry = STATUTORY_HISTORICAL_CATALOG.get(crop_key, {})
    
    if custom_price is not None and float(custom_price) > 0:
        eff_price = float(custom_price)
        price_basis = "USER_CUSTOM_PRICE"
        assumption_prov = {
            "provenance_class": "USER_SUPPLIED",
            "source_reference": "FARMER_REPORTED_PRICE"
        }
    elif statutory_entry.get("value") is not None:
        eff_price = float(statutory_entry["value"])
        price_basis = "STATUTORY_MSP_FLOOR" if statutory_entry.get("mechanism") == "MINIMUM_SUPPORT_PRICE" else "STATUTORY_FRP"
        assumption_prov = {
            "provenance_class": "ASSUMPTION_BASED",
            "source_reference": "STATUTORY_PRICE_POLICY_REFERENCE"
        }
    else:
        # Check district market prices
        dist_key = district.lower().strip() if district else ""
        dist_prices = DISTRICT_MARKET_PRICES.get(dist_key, {})
        if crop_key in dist_prices:
            eff_price = float(dist_prices[crop_key])
            price_basis = "DISTRICT_MARKET_BENCHMARK"
            assumption_prov = {
                "provenance_class": "ASSUMPTION_BASED",
                "source_reference": "DISTRICT_MARKET_SURVEY_PRICES"
            }
        else:
            eff_price = float(base_price)
            price_basis = "BENCHMARK_MODAL_ESTIMATE"
            assumption_prov = {
                "provenance_class": "ASSUMPTION_BASED",
                "source_reference": "CROP_ECONOMICS_DEFAULT_BENCHMARK"
            }
            
    return {
        "statutory_reference": statutory_entry,
        "effective_reference_price_rs_qtl": eff_price,
        "price_assumption_basis": price_basis,
        "price_assumption_provenance": assumption_prov
    }


def _calculate_pass_a_costs(
    crop_key: str,
    fertilizer_plan: Dict[str, Any],
    area_ha: float,
    irrigation_result: Optional[Dict[str, Any]] = None,
    irrigation_available: bool = True,
    irrigation_type: str = "electric_pump",
    irrigation_need: Optional[str] = None,
    custom_cost_inputs: Optional[Dict[str, float]] = None
) -> Dict[str, Any]:
    """
    Pass A — Cost & Production Accounting Engine (S14-3 Frozen Contract)

    Disaggregates cultivation expenses into itemized components:
    - Fertilizer: Subsidized commercial fertilizer prices (PRIMARY_HISTORICAL / DBT)
    - Irrigation: Stage 8 dynamic runtime cost (DERIVED) or Fallback (ASSUMPTION_BASED)
    - Base Cultivation: Land prep, seed, and weeding labor (ASSUMPTION_BASED via ASM-BASE-01)
    - Harvest & Handling: Manual cutting, threshing, bagging (ASSUMPTION_BASED via ASM-HARV-01)
    """
    eco = CROP_ECONOMICS.get(crop_key, {"base_cost_ha": 22000.0})
    custom_costs = custom_cost_inputs or {}
    
    # 1. Commercial Fertilizer Cost (Stage 7 DBT Subsidized MRPs)
    prices = FERTILIZER_PRICES
    infl = FERTILIZER_INFLATION_INDEX
    fert_items = {}
    total_fert_cost = 0.0
    
    for fert, qty_per_ha in [
        ('Urea', fertilizer_plan.get('Urea', 0)),
        ('DAP',  fertilizer_plan.get('DAP', 0)),
        ('MOP',  fertilizer_plan.get('MOP', 0)),
        ('SSP',  fertilizer_plan.get('SSP', 0)),
    ]:
        if qty_per_ha <= 0:
            continue
        base_p = prices.get(fert, 0)
        inf_factor = infl.get(fert, 1.0)
        eff_p = base_p * inf_factor
        cost = qty_per_ha * eff_p * area_ha
        fert_items[fert] = {
            'qty_kg_ha': qty_per_ha,
            'total_qty_kg': round(qty_per_ha * area_ha, 2),
            'base_price_rs_kg': base_p,
            'eff_price_rs_kg': round(eff_p, 2),
            'cost_rs': round(cost, 2),
            'provenance': {
                'provenance_class': 'PRIMARY_HISTORICAL',
                'source_reference': 'MOCF_DBT_SUBSIDIZED_MRP_2023'
            }
        }
        total_fert_cost += cost
        
    # Organic FYM Cost if supplied
    fym_tonnes_ha = fertilizer_plan.get('FYM_tonnes_ha', 0)
    if fym_tonnes_ha > 0:
        if 'fym_price_per_tonne' in custom_costs:
            fym_price = float(custom_costs['fym_price_per_tonne'])
            fym_prov = {'provenance_class': 'USER_SUPPLIED', 'source_reference': 'FARMER_REPORTED_FYM_PRICE'}
        else:
            fym_price = 1200.0
            fym_prov = {'provenance_class': 'ASSUMPTION_BASED', 'source_reference': 'ASM-FYM-01'}
            
        fym_cost = fym_tonnes_ha * fym_price * area_ha
        fert_items['FYM'] = {
            'qty_tonnes_ha': fym_tonnes_ha,
            'total_qty_tonnes': round(fym_tonnes_ha * area_ha, 2),
            'eff_price_rs_tonne': fym_price,
            'cost_rs': round(fym_cost, 2),
            'provenance': fym_prov
        }
        total_fert_cost += fym_cost
        
    # 2. Irrigation Operating Cost Hierarchy (Stage 8 Primary, Assumption Fallback)
    irr_cost_total = 0.0
    irr_need_val = irrigation_need
    
    if irrigation_result and isinstance(irrigation_result, dict) and "total_operating_cost_rs" in irrigation_result:
        irr_cost_total = float(irrigation_result["total_operating_cost_rs"])
        irr_prov = {
            "provenance_class": "DERIVED",
            "source_reference": "STAGE8_DYNAMIC_ETC_ENGINE"
        }
    elif not irrigation_available:
        irr_cost_total = 0.0
        irr_prov = {
            "provenance_class": "DERIVED",
            "source_reference": "RAINFED_NO_IRRIGATION_COST"
        }
    else:
        # Fallback to Assumption Register
        rates = IRRIGATION_COST_RATES
        rate = rates.get(irrigation_type, rates['electric_pump'])
        if irrigation_result and isinstance(irrigation_result, dict):
            irr_need_val = irrigation_result.get("irrigation_need", "Low")
            
        is_high = str(irr_need_val).lower() in ("high", "very_high", "very high")
        base_fallback = 5000.0 if "diesel" in irrigation_type.lower() else 3000.0
        asm_id = "ASM-IRR-DI-01" if "diesel" in irrigation_type.lower() else "ASM-IRR-EL-01"
        
        multiplier = 1.5 if is_high else (1.0 if str(irr_need_val).lower() in ("medium", "moderate") else 0.5)
        # Surcharge adjustment to align with backward compatible expectations
        if is_high:
            irr_cost_total = (rate + 2500.0) * area_ha
        else:
            irr_cost_total = rate * multiplier * area_ha
            
        irr_prov = {
            "provenance_class": "ASSUMPTION_BASED",
            "source_reference": asm_id,
            "fallback_reason": "STAGE8_OUTPUT_UNAVAILABLE_OR_UNSPECIFIED"
        }
        
    # 3. Base Cultivation Operations (ASM-BASE-01)
    if "base_cost_ha" in custom_costs:
        base_cost_ha = float(custom_costs["base_cost_ha"])
        base_prov = {
            "provenance_class": "USER_SUPPLIED",
            "source_reference": "FARMER_REPORTED_BASE_OPERATIONS"
        }
    else:
        base_cost_ha = float(eco.get('base_cost_ha', 22000.0))
        base_prov = {
            "provenance_class": "ASSUMPTION_BASED",
            "source_reference": "ASM-BASE-01"
        }
    total_base_cost = base_cost_ha * area_ha
    
    # 4. Harvest & Handling Cost (ASM-HARV-01)
    if "harvest_handling_cost_ha" in custom_costs:
        harv_cost_ha = float(custom_costs["harvest_handling_cost_ha"])
        harv_prov = {
            "provenance_class": "USER_SUPPLIED",
            "source_reference": "FARMER_REPORTED_HARVEST_COST"
        }
    else:
        harv_cost_ha = 3500.0
        harv_prov = {
            "provenance_class": "ASSUMPTION_BASED",
            "source_reference": "ASM-HARV-01"
        }
    total_harv_cost = harv_cost_ha * area_ha
    
    # Total Production Cost
    total_prod_cost = total_base_cost + total_fert_cost + irr_cost_total + total_harv_cost
    
    return {
        "fertilizer_cost_rs": round(total_fert_cost, 2),
        "fertilizer_items": fert_items,
        "fertilizer_provenance": {
            "provenance_class": "PRIMARY_HISTORICAL",
            "source_reference": "MOCF_DBT_SUBSIDIZED_MRP_2023"
        },
        "irrigation_cost_rs": round(irr_cost_total, 2),
        "irrigation_provenance": irr_prov,
        "base_cultivation_cost_rs": round(total_base_cost, 2),
        "base_cost_per_ha_rs": base_cost_ha,
        "base_cost_provenance": base_prov,
        "harvest_handling_cost_rs": round(total_harv_cost, 2),
        "harvest_handling_provenance": harv_prov,
        "total_production_cost_rs": round(total_prod_cost, 2),
        "cost_per_ha_rs": round(total_prod_cost / area_ha, 2) if area_ha > 0 else 0.0,
        "cost_per_acre_rs": round(total_prod_cost / (area_ha * 2.47105), 2) if area_ha > 0 else 0.0,
        "unspecified_cost_attributes": [
            "private_middleman_commission_pct",
            "mandi_weighing_and_hamali_cess_statutory",
            "distance_demurrage_transport_rate",
            "land_lease_fair_rental_value"
        ]
    }


def estimate_profit(
    crop: str,
    fertilizer_plan: Dict[str, Any],
    yield_result: Optional[Dict[str, Any]] = None,
    disease_result: Optional[Dict[str, Any]] = None,
    harvest_result: Optional[Dict[str, Any]] = None,
    irrigation_result: Optional[Dict[str, Any]] = None,
    market_result: Optional[Dict[str, Any]] = None,
    area_hectares: float = 1.0,
    lang: str = 'en',
    district: str = 'Gadag',
    climate_compatibility: str = 'Good',
    drought_risk: str = 'Low',
    irrigation_available: bool = True,
    irrigation_type: str = 'electric_pump',
    irrigation_need: Optional[str] = None,
    disease_risk: Optional[str] = None,
    sowing_result: Optional[Dict[str, Any]] = None,
    custom_cost_inputs: Optional[Dict[str, float]] = None,
    custom_price_assumption: Optional[float] = None,
) -> Dict[str, Any]:
    """
    Stage 14: Comprehensive Agricultural Profit Estimation & Farm Economics Engine

    Executes the Frozen S14-3 Two-Pass financial model:
    - Pass A: Production Cost Accounting
    - Pass B: Revenue, Net Profit, Break-Even & Risk Analysis
    """
    crop_clean = crop.lower().strip() if isinstance(crop, str) else ""
    if crop_clean in CROP_ALIAS_STATUTORY_MAP:
        statutory_crop_id = CROP_ALIAS_STATUTORY_MAP[crop_clean]
        norm_id = crop_clean
    elif crop_clean in STATUTORY_HISTORICAL_CATALOG:
        statutory_crop_id = crop_clean
        norm_id = crop_clean
    else:
        norm_id = normalize_market_crop_id(crop_clean)
        statutory_crop_id = CROP_ALIAS_STATUTORY_MAP.get(norm_id, norm_id)
        
    # Check if crop exists in governed economics / statutory catalog
    if statutory_crop_id not in STATUTORY_HISTORICAL_CATALOG and norm_id not in CROP_ECONOMICS and crop_clean not in CROP_ECONOMICS:
        canon = get_canonical_crop(crop_clean)
        if canon in CROP_ECONOMICS:
            norm_id = canon
            statutory_crop_id = CROP_ALIAS_STATUTORY_MAP.get(canon, canon)
        else:
            return {
                "error": f"Crop '{crop}' is not covered in governed agricultural economic database.",
                "crop_id": crop,
                "status": "NOT_COVERED",
                "classification": "NOT_COVERED",
                "provenance_layers": {
                    "statutory_price_source": "NOT_COVERED",
                    "price_assumption": "NOT_COVERED",
                    "cost_and_revenue_derivation": "NOT_COVERED"
                }
            }
            
    eco = CROP_ECONOMICS.get(norm_id, CROP_ECONOMICS.get(crop_clean, {}))
    lang_clean = lang.strip().lower() if lang in ["en", "hi", "kn"] else "en"
    t = TRANSLATIONS.get(lang_clean, TRANSLATIONS["en"])
    
    # ── PASS A: Cost & Production Accounting ─────────────────────────────────
    pass_a = _calculate_pass_a_costs(
        crop_key=statutory_crop_id,
        fertilizer_plan=fertilizer_plan,
        area_ha=area_hectares,
        irrigation_result=irrigation_result,
        irrigation_available=irrigation_available,
        irrigation_type=irrigation_type,
        irrigation_need=irrigation_need,
        custom_cost_inputs=custom_cost_inputs
    )
    total_cost = pass_a["total_production_cost_rs"]
    
    # ── PASS B: Revenue, Net Profit & Risk Analysis ───────────────────────────
    # 1. Price Accounting (S14-3 Sourced vs Assumption Separation)
    base_price = eco.get('price_q', 3000.0)
    price_acc = _resolve_price_accounting(
        crop_key=statutory_crop_id,
        district=district,
        base_price=base_price,
        custom_price=custom_price_assumption
    )
    ref_price = price_acc["effective_reference_price_rs_qtl"]
    price_basis = price_acc["price_assumption_basis"]
    
    # Market Result Override if supplied
    if market_result and isinstance(market_result, dict):
        if market_result.get("reference_price_assumption"):
            ref_price = float(market_result["reference_price_assumption"])
            price_basis = "STAGE4_MARKET_OPTIMIZER_PRICE"
        elif market_result.get("market_price"):
            ref_price = float(market_result["market_price"])
            price_basis = "STAGE4_MARKET_PRICE"

    # 2. Yield Accounting (S14-3 Strict Separation: No Silent Benchmark Substitution)
    benchmark_yield_ha = float(eco.get('yield_q_ha', 20.0))
    benchmark_prov = {
        "provenance_class": "PRIMARY_HISTORICAL",
        "source_reference": "UAS_DHARWAD_POP_2014_CHAPTER_1_PP_1_277"
    }
    
    # Disease risk adjustment factor
    disease_risk_val = disease_risk
    if disease_result and isinstance(disease_result, dict):
        disease_risk_val = disease_result.get("disease_risk", "Low")
        
    disease_factor = 1.0
    if disease_risk_val == "High":
        disease_factor = 0.80
    elif disease_risk_val == "Moderate":
        disease_factor = 0.90
        
    if yield_result and isinstance(yield_result, dict) and ("predicted_yield" in yield_result or "predicted_yield_qtl_ha" in yield_result):
        raw_pred = float(yield_result.get("predicted_yield", yield_result.get("predicted_yield_qtl_ha")))
        predicted_yield_ha = round(raw_pred * disease_factor, 2)
        predicted_prov = {
            "provenance_class": "MODEL_OUTPUT",
            "source_reference": "STAGE11_YIELD_PREDICTION_ENGINE"
        }
        revenue_driving_yield_type = "STAGE11_MODEL_PREDICTION"
        effective_yield_ha = predicted_yield_ha
        yield_score = float(yield_result.get("yield_score", 100))
    else:
        # Fallback to Benchmark Reference Yield
        predicted_yield_ha = None
        predicted_prov = None
        revenue_driving_yield_type = "REFERENCE_BENCHMARK_FALLBACK"
        c_factor = CLIMATE_YIELD_FACTORS.get(climate_compatibility, 1.0)
        effective_yield_ha = round(benchmark_yield_ha * c_factor * disease_factor, 2)
        yield_score = 80.0
        
    total_yield_qtl = round(effective_yield_ha * area_hectares, 2) if area_hectares > 0 else 0.0
    
    yield_accounting = {
        "reference_benchmark_yield_qtl_ha": benchmark_yield_ha,
        "reference_benchmark_provenance": benchmark_prov,
        "predicted_yield_qtl_ha": predicted_yield_ha,
        "predicted_yield_provenance": predicted_prov,
        "revenue_driving_yield_type": revenue_driving_yield_type,
        "effective_yield_for_revenue_qtl_ha": effective_yield_ha,
        "total_harvest_yield_quintals": total_yield_qtl
    }

    # 3. Derived Gross Revenue & Net Profit
    gross_revenue = round(total_yield_qtl * ref_price, 2)
    net_profit = round(gross_revenue - total_cost, 2)
    roi_pct = round(calculate_roi(net_profit, total_cost), 1) if total_cost > 0 else 0.0
    bcr = round(gross_revenue / total_cost, 2) if total_cost > 0 else 0.0
    
    profit_per_ha = round(net_profit / area_hectares, 2) if area_hectares > 0 else 0.0
    profit_per_acre = round(net_profit / (area_hectares * 2.47105), 2) if area_hectares > 0 else 0.0
    
    # 4. Break-Even Metrics (Zero Guardrails)
    break_even_price = round(total_cost / total_yield_qtl, 2) if total_yield_qtl > 0 else 0.0
    break_even_yield = round((total_cost / area_hectares) / ref_price, 2) if (area_hectares > 0 and ref_price > 0) else 0.0
    
    # 5. Composite Economic Risk & Stability Score
    volatility = MARKET_VOLATILITY_DATA.get(statutory_crop_id, MARKET_VOLATILITY_DATA.get(norm_id, {'volatility_score': 30, 'demand_stability': 'High'}))
    vol_score = volatility['volatility_score']
    
    risk_points = 0
    if disease_risk_val == "High": risk_points += 2
    elif disease_risk_val == "Moderate": risk_points += 1
    if drought_risk == "High": risk_points += 2
    if vol_score >= 60: risk_points += 2
    elif vol_score >= 40: risk_points += 1
    if yield_score < 70: risk_points += 2
    
    if risk_points >= 5: economic_risk = "High"
    elif risk_points >= 3: economic_risk = "Moderate"
    else: economic_risk = "Low"
    
    profit_stability = max(10.0, min(100.0, 100.0 - (risk_points * 12.0)))
    risk_adjusted_roi = round(max(-100.0, roi_pct * (profit_stability / 100.0)), 1)
    
    # 6. Recommendation & Decision Advisories
    if roi_pct >= 150 and economic_risk == "Low":
        rec_text = t["rec_strong_invest"]
        profit_status = t["profit_status_high"]
    elif roi_pct >= 60 and economic_risk in ("Low", "Moderate"):
        rec_text = t["rec_moderate_invest"]
        profit_status = t["profit_status_med"]
    elif roi_pct >= 20:
        rec_text = t["rec_cautious_invest"]
        profit_status = t["profit_status_mod"]
    else:
        rec_text = t["rec_high_risk"]
        profit_status = t["profit_status_low"]
        
    advisories = [
        t["adv_break_even"].format(be_price=break_even_price),
        t["adv_roi"].format(roi=roi_pct, bcr=bcr)
    ]
    if revenue_driving_yield_type == "STAGE11_MODEL_PREDICTION":
        advisories.append(t["adv_yield_model"].format(yield_val=effective_yield_ha))
    else:
        advisories.append(t["adv_yield_benchmark"].format(yield_val=effective_yield_ha))
        
    stat_ref = price_acc.get("statutory_reference", {})
    if stat_ref.get("mechanism") == "MINIMUM_SUPPORT_PRICE" and stat_ref.get("value"):
        advisories.append(t["adv_msp_floor"].format(msp=stat_ref["value"], season=stat_ref.get("marketing_season", "Historical RMS/KMS")))
    elif stat_ref.get("mechanism") == "FAIR_AND_REMUNERATIVE_PRICE_FRP" and stat_ref.get("value"):
        advisories.append(t["adv_frp_sugar"].format(frp=stat_ref["value"]))

    # ── Return Structured Payload with Complete Provenance ───────────────────
    return {
        "crop": statutory_crop_id,
        "crop_id": statutory_crop_id,
        "crop_name": statutory_crop_id.replace("_", " ").title(),
        "district": district.title(),
        "farm_size_hectares": area_hectares,
        "farm_size_acres": round(area_hectares * 2.47105, 2),
        
        # Pass A: Cost & Production Accounting
        "accounting_pass_a": pass_a,
        "costs": {
            "base_cost": pass_a["base_cultivation_cost_rs"],
            "fertilizer_cost": pass_a["fertilizer_cost_rs"],
            "irrigation_cost": pass_a["irrigation_cost_rs"],
            "harvest_handling_cost": pass_a["harvest_handling_cost_rs"],
            "total_cost": pass_a["total_production_cost_rs"],
            "cost_per_ha": pass_a["cost_per_ha_rs"],
            "cost_per_acre": pass_a["cost_per_acre_rs"],
            "urea_cost": pass_a["fertilizer_items"].get("Urea", {}).get("cost_rs", 0.0),
            "dap_cost": pass_a["fertilizer_items"].get("DAP", {}).get("cost_rs", 0.0),
            "mop_cost": pass_a["fertilizer_items"].get("MOP", {}).get("cost_rs", 0.0)
        },
        
        # Pass B: Economic Metrics & Analysis
        "economic_pass_b": {
            "yield_accounting": yield_accounting,
            "price_accounting": price_acc,
            "expected_yield_qtl_ha": effective_yield_ha,
            "yield_source_basis": revenue_driving_yield_type,
            "total_yield_quintals": total_yield_qtl,
            "reference_price_assumption_rs_qtl": ref_price,
            "price_assumption_basis": price_basis,
            "gross_revenue_rs": gross_revenue,
            "net_profit_rs": net_profit,
            "net_profit_per_ha_rs": profit_per_ha,
            "net_profit_per_acre_rs": profit_per_acre,
            "break_even_price_rs_qtl": break_even_price,
            "break_even_yield_qtl_ha": break_even_yield,
            "roi_percentage": roi_pct,
            "benefit_cost_ratio": bcr,
            "risk_adjusted_roi_pct": risk_adjusted_roi,
            "profit_stability_score": profit_stability,
            "economic_risk_level": economic_risk
        },
        
        # Backward-Compatible Root Aliases
        "revenue": {
            "yield": effective_yield_ha,
            "total_yield": total_yield_qtl,
            "price_per_q": ref_price,
            "total_revenue": gross_revenue,
            "net_profit": net_profit,
            "yield_source": revenue_driving_yield_type
        },
        "effective_price": ref_price,
        "market_price": ref_price,
        "net_profit": net_profit,
        "roi": roi_pct,
        "profit_per_acre": profit_per_acre,
        "profit_per_ha": profit_per_ha,
        "profitability_status": profit_status,
        "break_even_price": break_even_price,
        "break_even_yield": break_even_yield,
        "economic_score": int(profit_stability),
        "profit_stability": profit_stability,
        "risk_adjusted_roi": risk_adjusted_roi,
        "economic_risk": economic_risk,
        "economic_advisory": advisories,
        "investment_recommendation": rec_text,
        "financial_advisories": advisories,
        
        # Governance Envelopes & Provenance
        "live_mandi_status": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE",
        "provenance_layers": {
            "statutory_price_source": stat_ref.get("provenance_class", "PRIMARY_HISTORICAL"),
            "price_assumption": price_acc["price_assumption_provenance"]["provenance_class"],
            "fertilizer_prices": "PRIMARY_HISTORICAL",
            "cost_and_revenue_derivation": "DERIVED",
            "yield_prediction_source": yield_accounting["reference_benchmark_provenance"]["provenance_class"] if revenue_driving_yield_type == "REFERENCE_BENCHMARK_FALLBACK" else "MODEL_OUTPUT",
            "profit_and_roi_projection": "MODEL_OUTPUT",
            "market_risk_and_sensitivity": "ENGINE_RISK_SIGNAL",
            "live_prices": "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
        },
        "governance_notice": (
            "Offline reference-based financial model. Projections are conditional on predicted yield and price "
            "assumptions; not guaranteed financial returns or UAS agronomic prescriptions."
        )
    }
