"""
🌾 Stage 13 Unit Tests: Agricultural Market & Selling Intelligence Engine
tests/test_stage13_selling_intelligence.py

Validates:
1. Frozen S13-1 Evidence Catalog: backend/data/crop_market_selling_rules.json (Schema 1.1.0, 15 crops, 41 APMC yards).
2. Fair Average Quality (FAQ) statutory moisture standards and conditioning alerts.
3. Multi-channel selling optimization (PSS/NAFED, APMC e-NAM, Direct Factory Gate, MIS).
4. Sugarcane 14-day statutory payment mandate under Sugarcane Control Order 1966.
5. Non-MSP horticultural contingency handling (Byadgi Chilli, Onion PSF/MIS).
6. Offline reference mode boundary enforcement (NOT_AVAILABLE_OFFLINE_REFERENCE_MODE).
7. Hard refusal for unsupported crops (NOT_COVERED).
8. Multilingual localization across English, Hindi, and Kannada.
9. 4-Tier layer separation and provenance metadata integrity.
"""

import pytest
from backend.modules.selling_intelligence import (
    load_market_selling_rules,
    evaluate_faq_moisture_compliance,
    get_regulated_mandi_channels,
    analyze_selling_intelligence
)


# ── 1. S13-1 Frozen Catalog Integrity ─────────────────────────────────────────

def test_s13_catalog_frozen_schema_and_counts():
    """Validates S13-1 catalog metadata is frozen at Schema 1.1.0 with 15 crops."""
    catalog = load_market_selling_rules()
    meta = catalog.get("catalog_metadata", {})
    assert meta.get("schema_version") == "1.1.0"
    assert meta.get("workflow_status") == "FROZEN"
    assert meta.get("total_supported_crops") == 15
    assert len(catalog.get("crops", {})) == 15


# ── 2. Statutory FAQ Moisture Compliance Tests ────────────────────────────────

def test_faq_moisture_bengal_gram_compliant():
    """Bengal Gram at 11% moisture is compliant with DAC&FW 12.0% FAQ limit."""
    res = evaluate_faq_moisture_compliance("bengal_gram", current_moisture_pct=11.0)
    assert res["status"] == "FAQ_COMPLIANT"
    assert res["is_compliant"] is True
    assert res["faq_standard_pct"] == 12.0
    assert res["moisture_differential_pct"] == -1.0
    assert res["classification"] == "PRIMARY_CURRENT"


def test_faq_moisture_bengal_gram_excess():
    """Bengal Gram at 14.5% moisture exceeds 12.0% FAQ limit and triggers drying alert."""
    res = evaluate_faq_moisture_compliance("bengal_gram", current_moisture_pct=14.5)
    assert res["status"] == "MOISTURE_EXCEEDS_FAQ_LIMIT"
    assert res["is_compliant"] is False
    assert res["moisture_differential_pct"] == 2.5
    assert "Sun-dry" in res["conditioning_advice"]


def test_faq_moisture_cotton_max_tolerance():
    """Cotton allows 8.0% standard and up to 12.0% max tolerance with proportional deduction."""
    # Within 8% standard
    res_std = evaluate_faq_moisture_compliance("cotton", current_moisture_pct=7.5)
    assert res_std["status"] == "FAQ_COMPLIANT"
    assert res_std["is_compliant"] is True

    # Between 8% and 12% (acceptable with deduction)
    res_tol = evaluate_faq_moisture_compliance("cotton", current_moisture_pct=10.5)
    assert res_tol["status"] == "ACCEPTABLE_WITH_PROPORTIONAL_DEDUCTION"
    assert res_tol["is_compliant"] is False
    assert "weight deduction" in res_tol["conditioning_advice"].lower()

    # Above 12%
    res_exc = evaluate_faq_moisture_compliance("cotton", current_moisture_pct=13.5)
    assert res_exc["status"] == "MOISTURE_EXCEEDS_FAQ_LIMIT"


def test_faq_moisture_groundnut():
    """Groundnut standard moisture is 9.0% max."""
    res = evaluate_faq_moisture_compliance("groundnut_rainfed", current_moisture_pct=8.5)
    assert res["status"] == "FAQ_COMPLIANT"
    assert res["faq_standard_pct"] == 9.0


def test_faq_moisture_not_specified_in_source():
    """Sugarcane, Chilli, and Onion have NOT_SPECIFIED_IN_SOURCE moisture limits in primary sources."""
    res_cane = evaluate_faq_moisture_compliance("sugarcane", current_moisture_pct=70.0)
    assert res_cane["status"] == "NOT_SPECIFIED_IN_SOURCE"
    assert res_cane["faq_standard_pct"] is None

    res_chilli = evaluate_faq_moisture_compliance("chilli_byadgi", current_moisture_pct=10.0)
    assert res_chilli["status"] == "NOT_SPECIFIED_IN_SOURCE"


# ── 3. Regulated APMC Infrastructure & Delivery Channels ───────────────────────

def test_apmc_infrastructure_gadag():
    """Verifies Gadag APMC market yard retrieval for local Bengal Gram farmers."""
    res = get_regulated_mandi_channels("bengal_gram", district="Gadag")
    assert res["classification"] == "PRIMARY_CURRENT"
    assert len(res["primary_district_mandis"]) >= 1
    assert any("Gadag" in m["mandi_name"] for m in res["primary_district_mandis"])


def test_apmc_infrastructure_byadgi_chilli():
    """Verifies Byadgi Special Market Yard for Chilli retrieval."""
    res = get_regulated_mandi_channels("chilli", district="Haveri")
    assert any("Byadgi" in m["mandi_name"] for m in res["primary_district_mandis"])


def test_sugarcane_factory_gate_delivery():
    """Sugarcane delivery channels route to direct sugar factory gates."""
    res = get_regulated_mandi_channels("sugarcane", district="Belagavi")
    assert len(res["direct_delivery_channels"]) >= 1
    channel = res["direct_delivery_channels"][0]
    assert channel["channel_type"] == "DIRECT_SUGAR_FACTORY_GATE"
    assert channel["classification"] == "PRIMARY_CURRENT"


# ── 4. End-to-End Selling Intelligence Engine Strategy ────────────────────────

def test_selling_strategy_bengal_gram_msp_compliant():
    """Compliant Bengal Gram receives PSS / NAFED procurement recommendation at notified MSP."""
    res = analyze_selling_intelligence(
        crop="bengal_gram",
        district="Gadag",
        current_moisture_pct=11.0,
        has_scientific_storage=False
    )
    assert res["pricing_mechanism"] == "MINIMUM_SUPPORT_PRICE"
    assert res["statutory_reference_price_rs_qtl"] == 5440.0
    strat = res["recommended_selling_strategy"]
    assert strat["primary_channel"]["channel_id"] == "GOVERNMENT_PSS_MSP_PROCUREMENT"
    assert strat["primary_channel"]["statutory_price_floor_rs_qtl"] == 5440.0


def test_selling_strategy_bengal_gram_storage_hold():
    """When farmer has scientific storage, engine advises hold / staggered sales."""
    res = analyze_selling_intelligence(
        crop="bengal_gram",
        district="Gadag",
        current_moisture_pct=11.0,
        has_scientific_storage=True
    )
    strat = res["recommended_selling_strategy"]
    assert strat["decision_code"] == "HOLD_OR_STAGGER_SALE"
    assert strat["storage_considered"] is True


def test_selling_strategy_sugarcane_statutory_payment():
    """Sugarcane routes to direct mill gate with 14-day statutory payment timeline."""
    res = analyze_selling_intelligence(
        crop="sugarcane",
        district="Belagavi"
    )
    assert "FAIR_AND_REMUNERATIVE_PRICE" in res["pricing_mechanism"]
    assert res["statutory_reference_price_rs_qtl"] == 315.0
    strat = res["recommended_selling_strategy"]
    assert strat["primary_channel"]["channel_id"] == "DIRECT_SUGAR_FACTORY_GATE"
    assert strat["primary_channel"]["statutory_payment_timeline_days"] == 14
    assert strat["decision_code"] == "SELL_IMMEDIATELY_CRITICAL_WINDOW"
    assert any("14 days" in adv or "14 ದಿನ" in adv or "14 दिन" in adv for adv in res["market_advisory"])


def test_selling_strategy_chilli_byadgi_open_auction():
    """Chilli routes to Byadgi open e-auction and lists MIS contingency."""
    res = analyze_selling_intelligence(
        crop="chilli_byadgi",
        district="Haveri"
    )
    assert res["pricing_mechanism"] == "NONE_NO_CENTRAL_MSP"
    strat = res["recommended_selling_strategy"]
    assert strat["primary_channel"]["channel_id"] == "REGULATED_APMC_ENAM_AUCTION"
    mis_channel = next(c for c in strat["candidate_channels"] if c["channel_id"] == "MARKET_INTERVENTION_SCHEME_MIS")
    assert mis_channel["suitability"] == "CONTINGENCY_ONLY"


# ── 5. Offline Reference Boundary & Unsupported Crops ──────────────────────────

def test_offline_reference_boundary():
    """Confirms live APMC prices remain strictly NOT_AVAILABLE_OFFLINE_REFERENCE_MODE."""
    res = analyze_selling_intelligence("maize", district="Haveri")
    assert res["live_mandi_status"] == "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
    assert res["live_mandi_price"] == "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"
    assert res["provenance_layers"]["live_prices"] == "NOT_AVAILABLE_OFFLINE_REFERENCE_MODE"


def test_unsupported_crop_refusal():
    """Unsupported crops return hard NOT_COVERED refusal."""
    res = analyze_selling_intelligence("dragon_fruit", district="Gadag")
    assert res["status"] == "NOT_COVERED"
    assert res["is_covered"] is False
    assert "not covered" in res["error"].lower()


# ── 6. Multilingual Localization (EN, HI, KN) ─────────────────────────────────

def test_multilingual_selling_intelligence_kannada():
    """Validates Kannada localization in selling intelligence output."""
    res_kn = analyze_selling_intelligence("bengal_gram", district="Gadag", current_moisture_pct=11.0, lang="kn")
    strat = res_kn["recommended_selling_strategy"]
    assert "ಬೆಂಬಲ ಬೆಲೆ" in strat["primary_channel"]["channel_name"]
    assert any("ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ" in adv for adv in res_kn["market_advisory"])


def test_multilingual_selling_intelligence_hindi():
    """Validates Hindi localization in selling intelligence output."""
    res_hi = analyze_selling_intelligence("bengal_gram", district="Gadag", current_moisture_pct=11.0, lang="hi")
    strat = res_hi["recommended_selling_strategy"]
    assert "सरकारी मूल्य समर्थन योजना" in strat["primary_channel"]["channel_name"]
    assert any("केंद्रीय MSP" in adv for adv in res_hi["market_advisory"])
