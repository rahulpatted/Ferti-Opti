"""
🌾 Stage 4 Unit Tests: Market Intelligence & Offline Profit Optimizer Engine
tests/test_stage4_market_intelligence.py

Validates:
1. Statutory MSP/FRP reference data grounding against S13 statutory catalog (CACP/DAC&FW/CCEA).
2. Year-bound and season-specific validity for statutory price policies.
3. Multi-candidate economic ranking and break-even calculations.
4. Offline reference mode boundary enforcement (NOT_AVAILABLE_OFFLINE_REFERENCE_MODE).
5. 4-Tier provenance separation:
   - PRIMARY_CURRENT: Statutory MSP / FRP references
   - DERIVED: Revenue, cultivation costs, break-even price/yield
   - MODEL_OUTPUT: Estimated net profit, ROI, economic rankings
   - ENGINE_RISK_SIGNAL: Price volatility, market risk, economic stability advisories
   - NOT_COVERED: Unsupported crops outside the governed catalog
6. Non-guaranteed model output disclaimer and separation from UAS agronomic prescriptions.
7. Multilingual support across English, Hindi, and Kannada.
"""

import pytest
from backend.modules.market_intelligence import (
    load_market_selling_rules,
    normalize_market_crop_id,
    get_statutory_price_support,
    analyze_market_intelligence,
    rank_crop_candidates_economically
)


# ── 1. Catalog Loading & Structure ────────────────────────────────────────────

def test_market_rules_catalog_loading():
    """Confirms the statutory market catalog loads with 15 supported crops."""
    catalog = load_market_selling_rules()
    assert "crops" in catalog
    crops = catalog["crops"]
    assert len(crops) == 15
    assert "bengal_gram" in crops
    assert "cotton" in crops
    assert "sugarcane" in crops
    assert "chilli" in crops
    assert "onion" in crops


# ── 2. Statutory Price Grounding for MSP, FRP, and Non-MSP ─────────────────────

def test_statutory_msp_bengal_gram():
    """Bengal Gram notified MSP is Rs. 5440/qtl under CACP RMS 2024-25."""
    info = get_statutory_price_support("bengal_gram")
    assert info["is_covered"] is True
    assert info["pricing_mechanism"] == "MINIMUM_SUPPORT_PRICE"
    assert info["reference_price_rs_qtl"] == 5440.0
    assert info["classification"] == "PRIMARY_CURRENT"
    assert "CACP" in info["source_document"]
    assert "2024-25" in info["marketing_season"]


def test_statutory_msp_cotton_aliases():
    """Cotton aliases (cotton_rainfed, cotton_bt_irrigated) resolve to CACP Cotton MSP."""
    info_rainfed = get_statutory_price_support("cotton_rainfed")
    info_bt = get_statutory_price_support("cotton_bt_irrigated")
    assert info_rainfed["is_covered"] is True
    assert info_rainfed["reference_price_rs_qtl"] == 6620.0  # Medium staple base
    assert info_bt["is_covered"] is True
    assert info_bt["crop_id"] == "cotton"


def test_statutory_frp_sugarcane():
    """Sugarcane has Fair & Remunerative Price (FRP) of Rs. 315/qtl notified by CCEA."""
    info = get_statutory_price_support("sugarcane")
    assert info["is_covered"] is True
    assert "FAIR_AND_REMUNERATIVE_PRICE" in info["pricing_mechanism"]
    assert info["reference_price_rs_qtl"] == 315.0
    assert info["classification"] == "PRIMARY_CURRENT"
    assert "CCEA" in info["source_document"] or "Sugarcane" in info["source_document"]


def test_non_msp_horticultural_crops():
    """Chilli and Onion are classified under Market Intervention Scheme (MIS) non-MSP."""
    info_chilli = get_statutory_price_support("chilli_byadgi")
    assert info_chilli["crop_id"] == "chilli"
    assert info_chilli["pricing_mechanism"] == "NONE_NO_CENTRAL_MSP"
    assert info_chilli["is_covered"] is False
    assert info_chilli["reference_price_rs_qtl"] is None
    assert info_chilli["classification"] == "PRIMARY_CURRENT"

    info_onion = get_statutory_price_support("onion")
    assert info_onion["crop_id"] == "onion"
    assert info_onion["pricing_mechanism"] == "NONE_NO_CENTRAL_MSP"
    assert info_onion["is_covered"] is False
    assert info_onion["reference_price_rs_qtl"] is None
    assert info_onion["classification"] == "PRIMARY_CURRENT"


def test_unsupported_crop_refusal():
    """Unsupported crops return NOT_COVERED with is_covered=False."""
    info = get_statutory_price_support("dragon_fruit")
    assert info["is_covered"] is False
    assert info["pricing_mechanism"] == "NOT_COVERED"
    assert info["classification"] == "NOT_COVERED"
    assert "not covered" in info["error"].lower()


# ── 3. Offline Reference Boundary & 4-Tier Provenance ──────────────────────────

def test_offline_mode_live_price_boundary():
    """Confirms live APMC modal prices are explicitly tagged NOT_AVAILABLE_OFFLINE_REFERENCE_MODE."""
    res = analyze_market_intelligence(
        crop="bengal_gram",
        district="Gadag",
        market_price=5440,
        expected_profit=30000,
        production_cost=20000,
        risk_level="Low Risk"
    )
    assert res["live_mandi_status"] == "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
    assert res["live_mandi_price"] == "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
    assert res["provenance_layers"]["statutory_reference"] == "PRIMARY_CURRENT"
    assert res["provenance_layers"]["live_prices"] == "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
    assert res["provenance_layers"]["revenue_and_cost"] == "DERIVED"
    assert res["provenance_layers"]["profitability_and_score"] == "MODEL_OUTPUT"
    assert res["provenance_layers"]["market_risk_and_advisory"] == "ENGINE_RISK_SIGNAL"


def test_economic_governance_disclaimer_present():
    """Confirms model output is clearly accompanied by a disclaimer separating it from UAS agronomic prescriptions."""
    res = analyze_market_intelligence(
        crop="wheat",
        district="Dharwad",
        market_price=2275,
        expected_profit=25000,
        production_cost=15000,
        risk_level="Low Risk"
    )
    assert "not a guaranteed financial return" in res["governance_disclaimer"]
    assert "UAS agronomic prescription" in res["governance_disclaimer"]


# ── 4. Multi-Candidate Economic Ranking & Opportunity Cost ────────────────────

def test_rank_crop_candidates_economically():
    """Validates multi-crop ranking, revenue derivation, and break-even calculations."""
    candidates = ["bengal_gram", "wheat_rainfed", "rabi_jowar", "sunflower_rabi"]
    ranking_res = rank_crop_candidates_economically(
        candidates=candidates,
        district="Gadag",
        area_hectares=2.0,
        season="rabi",
        lang="en"
    )

    assert ranking_res["ranking_status"] == "SUCCESS"
    assert ranking_res["total_candidates_evaluated"] == 4
    assert len(ranking_res["ranked_candidates"]) == 4

    # Ranks should be 1 to 4 in order of descending net profit
    ranks = [c["economic_rank"] for c in ranking_res["ranked_candidates"]]
    assert ranks == [1, 2, 3, 4]
    
    profits = [c["model_estimated_net_profit_rs"] for c in ranking_res["ranked_candidates"]]
    assert profits == sorted(profits, reverse=True)

    # Check that candidate metrics are mathematically consistent
    for cand in ranking_res["ranked_candidates"]:
        area = cand["area_hectares"]
        yield_q_ha = cand["expected_yield_qtl_ha"]
        tot_yield = cand["total_yield_quintals"]
        price = cand["reference_price_assumption_rs_qtl"]
        gross_rev = cand["derived_gross_revenue_rs"]
        tot_cost = cand["derived_production_cost_rs"]
        net_profit = cand["model_estimated_net_profit_rs"]
        be_price = cand["break_even_price_rs_qtl"]
        be_yield = cand["break_even_yield_qtl_ha"]

        assert round(yield_q_ha * area, 2) == tot_yield
        assert round(tot_yield * price, 2) == gross_rev
        assert round(gross_rev - tot_cost, 2) == net_profit
        if tot_yield > 0:
            assert round(tot_cost / tot_yield, 2) == be_price
        if price > 0:
            assert round(cand["production_cost_per_ha_rs"] / price, 2) == be_yield


def test_candidate_ranking_with_custom_yields_and_costs():
    """Allows Stage 11 yield predictions and custom costs to override defaults."""
    candidates = ["bengal_gram", "wheat"]
    custom_yields = {"bengal_gram": 18.0, "wheat": 25.0}
    custom_costs = {"bengal_gram": 20000.0, "wheat": 18000.0}
    custom_prices = {"bengal_gram": 5500.0, "wheat": 2300.0}

    res = rank_crop_candidates_economically(
        candidates=candidates,
        district="Gadag",
        area_hectares=1.0,
        custom_price_assumptions=custom_prices,
        custom_yield_predictions=custom_yields,
        custom_cost_estimates=custom_costs
    )

    bg = next(c for c in res["ranked_candidates"] if c["crop_id"] == "bengal_gram")
    assert bg["total_yield_quintals"] == 18.0
    assert bg["derived_gross_revenue_rs"] == 18.0 * 5500.0  # 99,000
    assert bg["derived_production_cost_rs"] == 20000.0
    assert bg["model_estimated_net_profit_rs"] == 79000.0
    assert bg["yield_source_basis"] == "STAGE11_MODEL_PREDICTION"
    assert bg["price_assumption_basis"] == "USER_CUSTOM_PRICE"


def test_empty_candidates_handled_gracefully():
    """Empty candidate list returns safe empty response without exceptions."""
    res = rank_crop_candidates_economically(candidates=[])
    assert res["ranking_status"] == "EMPTY_CANDIDATE_LIST"
    assert res["ranked_candidates"] == []


# ── 5. Multilingual Validation (EN, HI, KN) ───────────────────────────────────

def test_multilingual_market_ranking_kannada():
    """Validates Kannada localization in candidate ranking output."""
    res_kn = rank_crop_candidates_economically(
        candidates=["bengal_gram", "rabi_jowar", "cotton"],
        district="Gadag",
        lang="kn"
    )
    assert res_kn["ranking_status"] == "SUCCESS"
    cand_names = [c["crop_name"] for c in res_kn["ranked_candidates"]]
    assert any("ಕಡಲೆ" in name for name in cand_names)
    assert any("ಜೋಳ" in name for name in cand_names)
def test_multilingual_market_ranking_hindi():
    """Validates Hindi localization in candidate ranking output."""
    res_hi = rank_crop_candidates_economically(
        candidates=["bengal_gram", "rabi_jowar", "cotton"],
        district="Gadag",
        lang="hi"
    )
    assert res_hi["ranking_status"] == "SUCCESS"
    cand_names = [c["crop_name"] for c in res_hi["ranked_candidates"]]
    assert any("चना" in name for name in cand_names)
    assert any("ज्वार" in name for name in cand_names)
    assert any("कपास" in name for name in cand_names)


def test_all_15_statutory_catalog_crops_covered():
    """Confirms all 15 supported crops have statutory policy records."""
    expected_15 = [
        "bengal_gram", "rabi_jowar", "groundnut", "cotton", "maize",
        "red_gram", "soybean", "chilli", "onion", "wheat",
        "sunflower", "safflower", "bajra", "greengram_blackgram", "sugarcane"
    ]
    for crop in expected_15:
        info = get_statutory_price_support(crop)
        assert info["crop_id"] == crop
        assert info["classification"] == "PRIMARY_CURRENT"
        assert info["pricing_mechanism"] in [
            "MINIMUM_SUPPORT_PRICE",
            "FAIR_AND_REMUNERATIVE_PRICE_FRP",
            "NONE_NO_CENTRAL_MSP"
        ]


def test_apmc_mandi_channels_retrieved():
    """Confirms Karnataka regulated APMC mandi channels are returned with KSAMB provenance."""
    info_bg = get_statutory_price_support("bengal_gram")
    assert len(info_bg["apmc_mandi_channels"]) >= 1
    gadag_mandi = next((m for m in info_bg["apmc_mandi_channels"] if m["district"] == "Gadag"), None)
    assert gadag_mandi is not None
    assert gadag_mandi["classification"] == "PRIMARY_CURRENT"
    assert "KSAMB" in gadag_mandi["source_authority"]


def test_assumption_to_outcome_layer_separation():
    """
    CRITICAL RULE TEST:
    Verifies that the engine distinguishes:
    MSP / FRP reference (PRIMARY_CURRENT)
            ↓
    REFERENCE_PRICE_ASSUMPTION (ASSUMPTION_BASED)
            ↓
    DERIVED gross revenue (DERIVED)
            ↓
    DERIVED input + operating costs (DERIVED)
            ↓
    MODEL_OUTPUT economic estimate (MODEL_OUTPUT)
    """
    res = rank_crop_candidates_economically(
        candidates=["bengal_gram"],
        district="Gadag",
        area_hectares=1.5
    )
    cand = res["ranked_candidates"][0]

    # Statutory MSP reference is PRIMARY_CURRENT
    assert cand["provenance_layers"]["statutory_policy"] == "PRIMARY_CURRENT"
    assert cand["statutory_msp_rs_qtl"] == 5440.0

    # Price assumption is ASSUMPTION_BASED
    assert cand["provenance_layers"]["reference_price_assumption"] == "ASSUMPTION_BASED"
    assert cand["price_assumption_basis"] == "STATUTORY_MSP_FLOOR"
    assert cand["reference_price_assumption_rs_qtl"] == 5440.0

    # Yield and cost derivations are DERIVED
    assert cand["provenance_layers"]["derived_economics"] == "DERIVED"
    assert cand["derived_gross_revenue_rs"] == round(cand["total_yield_quintals"] * cand["reference_price_assumption_rs_qtl"], 2)
    assert cand["derived_production_cost_rs"] == round(cand["production_cost_per_ha_rs"] * 1.5, 2)

    # Net profit & ROI are MODEL_OUTPUT
    assert cand["provenance_layers"]["model_economic_projection"] == "MODEL_OUTPUT"
    assert cand["model_estimated_net_profit_rs"] == round(cand["derived_gross_revenue_rs"] - cand["derived_production_cost_rs"], 2)

    # Volatility and stability signals are ENGINE_RISK_SIGNAL
    assert cand["provenance_layers"]["risk_and_stability_signals"] == "ENGINE_RISK_SIGNAL"

    # Live prices are explicitly deferred
    assert cand["provenance_layers"]["live_apmc_prices"] == "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"

