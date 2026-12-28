"""
Regression tests for:
1. Fix #1: User-Selected Crop Precedence in 15-Stage Pipeline
   - Explicit requested crop must NEVER be silently overridden by Stage 5 recommendation.
2. Fix #2: Missing Soil Nutrient Telemetry & Non-Fabrication
   - Missing/None soil parameters must NOT be evaluated as 0 or false deficiencies.
"""

import pytest
from backend.pipeline.farm_pipeline_15 import run_15_stage_pipeline
from backend.modules.soil_intelligence import analyze_soil


def test_user_requested_crop_precedence_cotton():
    """When user requests Cotton, downstream stages (S6-S15) must execute for Cotton."""
    res = run_15_stage_pipeline(
        soil_n=220, soil_p=18, soil_k=280, soil_ph=7.4,
        rainfall=600, temperature=28.0, humidity=65.0,
        season='rabi', district='gadag', selected_crop='cotton',
        area_acres=2.0
    )
    assert res['pipeline_meta']['selected_crop'] == 'cotton'
    assert res['profit_analysis']['crop'] == 'cotton'
    assert res['fertilizer_plan']['SSP'] == 875.0
    # S5 records both the requested crop and recommended alternative
    assert res['crop_selection']['user_requested_crop'] == 'cotton'
    assert res['crop_selection']['selection_mode'] == 'EXPLICIT_USER_SELECTION'


def test_user_requested_crop_precedence_jowar():
    """When user requests Jowar, downstream stages must execute for Jowar."""
    res = run_15_stage_pipeline(
        soil_n=220, soil_p=18, soil_k=280, soil_ph=7.4,
        rainfall=600, temperature=28.0, humidity=65.0,
        season='rabi', district='gadag', selected_crop='jowar',
        area_acres=2.0
    )
    assert res['pipeline_meta']['selected_crop'] == 'jowar'
    assert res['profit_analysis']['crop'] in ['jowar', 'rabi_jowar']
    assert res['fertilizer_plan']['SSP'] == 250.0
    assert res['crop_selection']['user_requested_crop'] == 'jowar'
    assert res['crop_selection']['selection_mode'] == 'EXPLICIT_USER_SELECTION'


def test_user_requested_crop_precedence_bengal_gram():
    """When user requests Bengal Gram, downstream stages must execute for Bengal Gram."""
    res = run_15_stage_pipeline(
        soil_n=220, soil_p=18, soil_k=280, soil_ph=7.4,
        rainfall=600, temperature=28.0, humidity=65.0,
        season='rabi', district='gadag', selected_crop='bengal_gram',
        area_acres=2.0
    )
    assert res['pipeline_meta']['selected_crop'] == 'bengal_gram'
    assert res['profit_analysis']['crop'] == 'bengal_gram'
    assert res['fertilizer_plan']['SSP'] == 666.67


def test_auto_crop_mode_when_no_crop_specified():
    """When selected_crop is None or auto, Stage 5 recommendation is adopted."""
    res = run_15_stage_pipeline(
        soil_n=220, soil_p=18, soil_k=280, soil_ph=7.4,
        rainfall=600, temperature=28.0, humidity=65.0,
        season='rabi', district='gadag', selected_crop=None,
        area_acres=2.0
    )
    rec = res['crop_selection']['selected_crop']
    assert res['pipeline_meta']['selected_crop'] == rec
    assert res['crop_selection']['selection_mode'] == 'AUTO_RECOMMENDATION'


def test_missing_soil_p_does_not_emit_false_deficiency_advisory():
    """When soil_p is None, no low-phosphorus advisory should be generated."""
    res = analyze_soil(soil_n=None, soil_p=None, soil_k=None, soil_ph=None)
    assert 'Apply phosphorus fertilizers like DAP.' not in res['soil_improvement_advisory']
    assert len(res['soil_improvement_advisory']) == 0
    assert res['organic_carbon_status'] == 'Information Unavailable'
    assert res['ph_status'] == 'Information Unavailable'


def test_low_soil_p_emits_advisory():
    """When measured soil_p < 30 kg/ha, low-P advisory is emitted."""
    res = analyze_soil(soil_n=50, soil_p=20, soil_k=50, soil_ph=6.5)
    assert 'Apply phosphorus fertilizers like DAP.' in res['soil_improvement_advisory']


def test_optimal_soil_p_omits_low_p_advisory():
    """When measured soil_p >= 30 kg/ha, low-P advisory is NOT emitted."""
    res = analyze_soil(soil_n=50, soil_p=40, soil_k=50, soil_ph=6.5)
    assert 'Apply phosphorus fertilizers like DAP.' not in res['soil_improvement_advisory']
