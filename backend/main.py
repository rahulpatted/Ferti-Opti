"""
FertiOpt-AI Main Entry Point
Orchestrates all backend modules for smart farming decisions
"""

import sys
import io
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Force standard streams to use UTF-8 to support Unicode output on Windows terminals
if sys.platform.startswith('win'):
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')
    except Exception:
        pass

from backend.pipeline import run_15_stage_pipeline, run_complete_farm_analysis
from backend.utils import get_translated, convert_acres_to_hectares
from backend.config.settings import DISTRICT_MARKET_PRICES

# Default district from environment or config
DEFAULT_DISTRICT = "gadag"


def run_smart_farming_analysis(
    soil_n, soil_p, soil_k, soil_ph, rainfall, season, soil_type, area_acres, lang='en', district=None
):
    """
    Run complete 15-stage smart farming analysis pipeline
    """
    area_hectares = area_acres / 2.47105
    
    if district is None:
        district = DEFAULT_DISTRICT
    
    print(get_translated('analyzing', lang))
    logger.info(f"Starting 15-stage analysis: district={district}, season={season}, area={area_acres} acres")
    
    try:
        pipeline_res = run_15_stage_pipeline(
            soil_n=soil_n,
            soil_p=soil_p,
            soil_k=soil_k,
            soil_ph=soil_ph,
            organic_carbon=0.6,
            zinc=0.7,
            iron=5.0,
            manganese=2.2,
            soil_type=soil_type,
            rainfall=rainfall,
            temperature=28.0,
            humidity=60.0,
            season=season,
            district=district,
            area_acres=area_acres,
            lang=lang
        )
        
        logger.info("15-Stage pipeline analysis completed successfully")
        pipeline_res["language"] = lang
        pipeline_res["farm_area"] = {
            "acres": area_acres,
            "hectares": round(area_hectares, 2)
        }
        return pipeline_res
        
    except Exception as e:
        logger.error(f"Analysis failed: {e}", exc_info=True)
        return {"error": f"Analysis pipeline error: {str(e)}"}


def main():
    """Interactive CLI interface for smart farming decisions"""
    
    print("=== SMART FARMING DECISION SUPPORT SYSTEM ===")
    print("Select Language / भाषा चुनें / ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ:")
    print("1: English")
    print("2: Hindi / हिंदी")
    print("3: Kannada / ಕನ್ನಡ")
    
    lang_choice = input("Choice (1-3): ").strip()
    lang = 'en'
    if lang_choice == '2':
        lang = 'hi'
    elif lang_choice == '3':
        lang = 'kn'
        
    try:
        test_soil_N    = float(input(get_translated('enter_n', lang)))
        test_soil_P    = float(input(get_translated('enter_p', lang)))
        test_soil_K    = float(input(get_translated('enter_k', lang)))
        test_soil_pH   = float(input(get_translated('enter_ph', lang)))
        test_rainfall  = float(input(get_translated('enter_rainfall', lang)))
        test_season    = input(get_translated('enter_season', lang)).strip().lower()
        test_soil_type = input(get_translated('enter_soil_type', lang)).strip().lower()
        farm_size_acres = float(input(get_translated('enter_acres', lang)))
    except ValueError:
        print(get_translated('invalid_input', lang))
        return
        
    # Run analysis
    result = run_smart_farming_analysis(
        test_soil_N, test_soil_P, test_soil_K, test_soil_pH,
        test_rainfall, test_season, test_soil_type, farm_size_acres, lang
    )
    
    if "error" in result:
        print(f"Error: {result['error']}")
        return
    
    # Display results
    crop_result = result["crop_recommendation"]
    fertilizer_plan = result["fertilizer_plan"]
    profit_report = result["profit_estimation"]
    
    # Crop Recommendation Display
    print("\n" + get_translated('title_crop', lang))
    from backend.utils import get_localized_crop
    crop_localized = get_localized_crop(crop_result["recommended_crop"], lang)
    print(f"{get_translated('recommended_crop', lang)}{crop_localized.upper()}")
    print(f"{get_translated('confidence', lang)}{crop_result['confidence']}%")
    print(f"{get_translated('suitability_score', lang)}{crop_result['suitability_score']}/10")
    print(f"{get_translated('suitability', lang)}{crop_result['suitability_tag']} | {get_translated('risk', lang)}{crop_result['risk_level']}")
    
    print(get_translated('alt_crops', lang))
    for idx, alt_crop in enumerate(crop_result['top_3_crops'][1:], 2):
        alt_localized = get_localized_crop(alt_crop['crop'], lang)
        print(f"{idx}. {alt_localized.upper()} ({get_translated('confidence', lang)}{alt_crop['confidence']}%) - {alt_crop['suitability_tag']} | {get_translated('risk', lang)}{alt_crop['risk_level']}")
        
    print(get_translated('summary', lang))
    print(crop_result['summary'])
    
    print(get_translated('advisory', lang))
    print(crop_result['advisory'] + "\n")
    
    # Fertilizer Optimization Display
    print(get_translated('title_fert', lang))
    plan = fertilizer_plan
    print(f"{get_translated('severity', lang)}{plan['Severity_Level']}\n")
    print(get_translated('fert_plan', lang))
    print(f"- Urea: {plan['Urea']} kg/ha")
    print(f"- DAP: {plan['DAP']} kg/ha")
    print(f"- MOP: {plan['MOP']} kg/ha\n")
    print(get_translated('reason', lang))
    print(plan['Reason'] + "\n")
    print(get_translated('timing', lang))
    print(plan['Timing_Advice'])
    
    # Profit Estimation Display
    print(get_translated('title_profit', lang))
    costs = profit_report['costs']
    revenue = profit_report['revenue']
    
    print(f"{get_translated('farm_size', lang)}{result['farm_area']['acres']:.1f} Acre(s)")
    print(f"{get_translated('crop_label', lang)}{profit_report['crop']}\n")
    
    print(get_translated('cost_breakdown', lang))
    print(f"{get_translated('base_cost', lang)}{costs['base_cost']:,.0f}")
    print(f"{get_translated('fert_cost', lang)}{costs['total_fert_cost']:,.0f}")
    print(f"{get_translated('urea_cost', lang)}{costs['urea_cost']:,.0f}")
    print(f"{get_translated('dap_cost', lang)}{costs['dap_cost']:,.0f}")
    print(f"{get_translated('mop_cost', lang)}{costs['mop_cost']:,.0f}")
    print(f"{get_translated('total_cost', lang)}{costs['total_cost']:,.0f}\n")
    
    print(get_translated('rev_analysis', lang))
    print(f"{get_translated('est_yield', lang)}{revenue['yield']} quintals")
    print(f"{get_translated('market_price', lang)}{profit_report['market_price']:,.0f} / quintal")
    print(f"{get_translated('exp_revenue', lang)}{revenue['total_revenue']:,.0f}\n")
    
    print(get_translated('profit_summary', lang))
    print(f"{get_translated('net_profit', lang)}{revenue['net_profit']:,.0f}")
    print(f"{get_translated('profit_acre', lang)}{revenue['profit_per_acre']:,.0f} / acre")
    print(f"{get_translated('roi_label', lang)}{revenue['roi']}% -> {revenue['roi_tag']}\n")
    
    print(get_translated('smart_insight', lang))
    if revenue['roi'] >= 100:
        print(get_translated('strong_returns', lang))
    else:
        print(get_translated('low_returns', lang))
        
    risk = crop_result['risk_level']
    if risk == get_translated("Low Risk", lang):
        print(get_translated('low_risk_insight', lang, risk=risk))
    else:
        print(get_translated('high_risk_insight', lang, risk=risk))


if __name__ == "__main__":
    main()
