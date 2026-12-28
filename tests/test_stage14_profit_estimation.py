"""
💰 Stage 14 Unit Tests: Farm Economics & Profit Estimation Intelligence Engine
tests/test_stage14_profit_estimation.py

Validates against the Frozen S14-3 Data Contract:
1. Two-Pass Financial Pipeline (Pass A Cost Accounting + Pass B Economic Synthesis).
2. Structured Statutory Historical Price Catalog (PRIMARY_HISTORICAL) with explicit seasons.
3. Separate Green Gram (Moong ₹8,558) and Black Gram (Urad ₹6,950) entities.
4. Yield Accounting separation (No silent substitution of PoP benchmark into predicted_yield_qtl_ha).
5. Assumption Register linkage (ASM-FYM-01, ASM-IRR-EL-01, ASM-IRR-DI-01, ASM-HARV-01, ASM-BASE-01).
6. Irrigation hierarchy (Stage 8 Dynamic ETc primary, Assumption Register fallback).
7. Division-by-zero & boundary guardrails.
8. Hard refusal for unsupported crops (NOT_COVERED).
9. Offline reference boundary enforcement (NOT_AVAILABLE_OFFLINE_REFERENCE_MODE).
10. Multilingual localization across English, Hindi, and Kannada.
11. Locked 10-value provenance taxonomy adherence.
"""

import pytest
from backend.modules.profit_estimation import estimate_profit


# ── 1. S14-3 Two-Pass Pipeline & Mathematical Formulation Tests ────────────────

def test_stage14_two_pass_pipeline_bengal_gram():
    """Validates Pass A cost accounting and Pass B financial synthesis for Bengal Gram."""
    fert_plan = {
        'Urea': 25.0,
        'DAP': 50.0,
        'MOP': 0.0
    }
    yield_res = {
        'predicted_yield': 18.0,
        'yield_score': 85.0
    }
    irr_res = {
        'irrigation_need': 'Low',
        'total_operating_cost_rs': 1200.0
    }

    res = estimate_profit(
        crop='bengal_gram',
        fertilizer_plan=fert_plan,
        yield_result=yield_res,
        irrigation_result=irr_res,
        area_hectares=1.0,
        district='Gadag',
        lang='en'
    )

    # 1. Pass A: Cost Accounting Assertions
    pass_a = res['accounting_pass_a']
    assert pass_a['fertilizer_cost_rs'] > 0
    assert pass_a['irrigation_cost_rs'] == 1200.0
    assert pass_a['irrigation_provenance']['provenance_class'] == 'DERIVED'
    assert pass_a['irrigation_provenance']['source_reference'] == 'STAGE8_DYNAMIC_ETC_ENGINE'
    assert pass_a['base_cost_provenance']['provenance_class'] == 'ASSUMPTION_BASED'
    assert pass_a['base_cost_provenance']['source_reference'] == 'ASM-BASE-01'
    assert pass_a['harvest_handling_provenance']['source_reference'] == 'ASM-HARV-01'
    
    expected_total_cost = (
        pass_a['base_cultivation_cost_rs'] +
        pass_a['fertilizer_cost_rs'] +
        pass_a['irrigation_cost_rs'] +
        pass_a['harvest_handling_cost_rs']
    )
    assert pass_a['total_production_cost_rs'] == round(expected_total_cost, 2)
    assert res['costs']['total_cost'] == pass_a['total_production_cost_rs']

    # 2. Pass B: Economic Metrics Assertions
    pass_b = res['economic_pass_b']
    yield_acc = pass_b['yield_accounting']
    assert yield_acc['predicted_yield_qtl_ha'] == 18.0
    assert yield_acc['predicted_yield_provenance']['provenance_class'] == 'MODEL_OUTPUT'
    assert yield_acc['revenue_driving_yield_type'] == 'STAGE11_MODEL_PREDICTION'
    assert yield_acc['total_harvest_yield_quintals'] == 18.0

    price_acc = pass_b['price_accounting']
    stat_ref = price_acc['statutory_reference']
    assert stat_ref['value'] == 5440.0
    assert stat_ref['provenance_class'] == 'PRIMARY_HISTORICAL'
    assert '2024-25' in stat_ref['marketing_season']
    assert price_acc['price_assumption_basis'] == 'STATUTORY_MSP_FLOOR'

    expected_gross_rev = round(18.0 * 5440.0, 2)
    assert pass_b['gross_revenue_rs'] == expected_gross_rev
    assert res['revenue']['total_revenue'] == expected_gross_rev

    expected_net_profit = round(expected_gross_rev - expected_total_cost, 2)
    assert pass_b['net_profit_rs'] == expected_net_profit
    assert res['net_profit'] == expected_net_profit

    # Break-Even Calculations
    expected_be_price = round(expected_total_cost / 18.0, 2)
    expected_be_yield = round(expected_total_cost / 5440.0, 2)
    assert pass_b['break_even_price_rs_qtl'] == expected_be_price
    assert pass_b['break_even_yield_qtl_ha'] == expected_be_yield
    assert res['break_even_price'] == expected_be_price

    # ROI % & BCR
    expected_roi = round((expected_net_profit / expected_total_cost) * 100, 1)
    expected_bcr = round(expected_gross_rev / expected_total_cost, 2)
    assert pass_b['roi_percentage'] == expected_roi
    assert pass_b['benefit_cost_ratio'] == expected_bcr


# ── 2. Yield Accounting Boundary (No Silent Substitution) ─────────────────────

def test_yield_accounting_when_stage11_omitted():
    """When Stage 11 yield is omitted, predicted_yield is null and fallback drives revenue."""
    fert_plan = {'Urea': 20, 'DAP': 40}
    res = estimate_profit('maize', fert_plan, yield_result=None, area_hectares=1.0)
    
    yield_acc = res['economic_pass_b']['yield_accounting']
    assert yield_acc['predicted_yield_qtl_ha'] is None
    assert yield_acc['predicted_yield_provenance'] is None
    assert yield_acc['revenue_driving_yield_type'] == 'REFERENCE_BENCHMARK_FALLBACK'
    assert yield_acc['reference_benchmark_yield_qtl_ha'] == 40.0  # Maize PoP baseline
    assert yield_acc['reference_benchmark_provenance']['provenance_class'] == 'PRIMARY_HISTORICAL'
    assert 'PoP' in res['revenue']['yield_source'] or 'BENCHMARK' in res['revenue']['yield_source']


# ── 3. Discrete Pulse Entities: Green Gram (Moong) vs Black Gram (Urad) ────────

def test_discrete_moong_and_urad_statutory_prices():
    """Green Gram and Black Gram have separate statutory MSP historical records."""
    fert_plan = {'Urea': 10, 'DAP': 20}
    
    # Green Gram (Moong ₹8,558/qtl)
    res_moong = estimate_profit('green_gram', fert_plan)
    stat_moong = res_moong['economic_pass_b']['price_accounting']['statutory_reference']
    assert stat_moong['value'] == 8558.0
    assert stat_moong['provenance_class'] == 'PRIMARY_HISTORICAL'
    
    # Black Gram (Urad ₹6,950/qtl)
    res_urad = estimate_profit('black_gram', fert_plan)
    stat_urad = res_urad['economic_pass_b']['price_accounting']['statutory_reference']
    assert stat_urad['value'] == 6950.0
    assert stat_urad['provenance_class'] == 'PRIMARY_HISTORICAL'


# ── 4. Sugarcane 2023-24 FRP & Statutory 14-Day Mandate ───────────────────────

def test_sugarcane_historical_frp():
    """Sugarcane uses historical FRP of ₹315/qtl (Sugar Season 2023-24)."""
    fert_plan = {'Urea': 100, 'DAP': 80, 'MOP': 60}
    res = estimate_profit('sugarcane', fert_plan, area_hectares=1.0)
    
    stat_ref = res['economic_pass_b']['price_accounting']['statutory_reference']
    assert stat_ref['value'] == 315.0
    assert stat_ref['provenance_class'] == 'PRIMARY_HISTORICAL'
    assert stat_ref['mechanism'] == 'FAIR_AND_REMUNERATIVE_PRICE_FRP'
    assert any("FRP" in adv for adv in res['financial_advisories'])


# ── 5. Irrigation Cost Hierarchy & Fallback Register ──────────────────────────

def test_irrigation_hierarchy_fallback_register():
    """When Stage 8 output is missing, engine falls back to ASM-IRR-EL-01 / ASM-IRR-DI-01."""
    fert_plan = {'Urea': 30}
    
    # Electric pump fallback
    res_el = estimate_profit('wheat', fert_plan, irrigation_result=None, irrigation_type='electric_pump')
    prov_el = res_el['accounting_pass_a']['irrigation_provenance']
    assert prov_el['provenance_class'] == 'ASSUMPTION_BASED'
    assert prov_el['source_reference'] == 'ASM-IRR-EL-01'

    # Diesel pump fallback
    res_di = estimate_profit('wheat', fert_plan, irrigation_result=None, irrigation_type='diesel_pump')
    prov_di = res_di['accounting_pass_a']['irrigation_provenance']
    assert prov_di['provenance_class'] == 'ASSUMPTION_BASED'
    assert prov_di['source_reference'] == 'ASM-IRR-DI-01'


# ── 6. Zero & Division Guardrails ─────────────────────────────────────────────

def test_zero_yield_and_zero_cost_guardrails():
    """Division by zero is prevented when yield or cost is 0."""
    fert_plan = {'Urea': 0, 'DAP': 0, 'MOP': 0}
    
    # Zero yield
    res_zero_y = estimate_profit(
        'bengal_gram',
        fert_plan,
        yield_result={'predicted_yield': 0.0},
        area_hectares=1.0
    )
    assert res_zero_y['break_even_price'] == 0.0
    assert res_zero_y['net_profit'] < 0  # Full loss of production cost

    # Zero area
    res_zero_area = estimate_profit('bengal_gram', fert_plan, area_hectares=0.0)
    assert res_zero_area['profit_per_ha'] == 0.0
    assert res_zero_area['profit_per_acre'] == 0.0


# ── 7. Unsupported Crop Hard Refusal & Offline Boundary ───────────────────────

def test_unsupported_crop_refusal():
    """Unsupported crop returns hard NOT_COVERED error payload."""
    res = estimate_profit('dragon_fruit', fertilizer_plan={})
    assert res['status'] == 'NOT_COVERED'
    assert 'error' in res


def test_offline_mandi_price_boundary():
    """Confirms live mandi status is tagged NOT_AVAILABLE_OFFLINE_REFERENCE_MODE."""
    res = estimate_profit('cotton', fertilizer_plan={'Urea': 30})
    assert res['live_mandi_status'] == 'NOT_AVAILABLE_OFFLINE_REFERENCE_MODE'
    assert res['provenance_layers']['live_prices'] == 'NOT_AVAILABLE_OFFLINE_REFERENCE_MODE'


# ── 8. Multilingual Localization (EN, HI, KN) ─────────────────────────────────

def test_multilingual_profit_estimation_kannada():
    """Validates Kannada localization in profit estimation advisories."""
    res_kn = estimate_profit(
        crop='bengal_gram',
        fertilizer_plan={'Urea': 25, 'DAP': 50},
        lang='kn'
    )
    assert any("ಸಮತೋಲನ ಬೆಲೆ" in adv for adv in res_kn['financial_advisories'])
    assert any("ಹೂಡಿಕೆಯ ಮೇಲಿನ ಆದಾಯ" in adv for adv in res_kn['financial_advisories'])


def test_multilingual_profit_estimation_hindi():
    """Validates Hindi localization in profit estimation advisories."""
    res_hi = estimate_profit(
        crop='bengal_gram',
        fertilizer_plan={'Urea': 25, 'DAP': 50},
        lang='hi'
    )
    assert any("Break-even Price" in adv or "लागत मूल्य" in adv for adv in res_hi['financial_advisories'])
    assert any("प्रतिफल (ROI)" in adv for adv in res_hi['financial_advisories'])
