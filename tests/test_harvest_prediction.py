"""
Tests for harvest prediction module
tests/test_harvest_prediction.py
"""

from backend.modules.harvest_prediction import predict_harvest


def test_harvest_prediction_optimal():
    sowing_res = {"sowing_window": "June 15 - July 10", "sowing_risk_score": 0}
    weather_res = {"climate_risk": "Low", "weather_score": 90, "rainfall": 800, "humidity": 60}
    yield_res = {
        "yield_score": 90,
        "yield_loss_analysis": {"disease_loss": 0.0},
        "limiting_factors": []
    }

    res = predict_harvest(
        crop="cotton",
        season="kharif",
        sowing_result=sowing_res,
        weather_result=weather_res,
        yield_result=yield_res,
        lang="en"
    )

    # cotton duration is 160 days. Sown in June. June + 6 months (160 days is ~5.3 months) -> Nov/Dec. Sowing month 6. 6+6=12 (December)
    assert res["expected_harvest_days"] == 160
    assert res["delay_days"] == 0
    assert res["harvest_readiness"] == "Ready"
    assert res["harvest_risk"] == "Low"
    assert res["storage_readiness"] == "Excellent"
    assert res["quality_risk"] == "Low"
    assert res["harvest_confidence"] == 96.0
    assert "Expected harvest" in res["harvest_advisory"][0] or "Harvest expected" in res["harvest_advisory"][0]


def test_harvest_prediction_stress_delay():
    sowing_res = {"sowing_window": "June 15 - July 10", "sowing_risk_score": 40}
    weather_res = {"climate_risk": "High", "weather_score": 50, "rainfall": 1300, "humidity": 80}
    yield_res = {
        "yield_score": 55,
        "yield_loss_analysis": {"disease_loss": 20.0},
        "limiting_factors": ["High disease risk"]
    }

    res = predict_harvest(
        crop="cotton",
        season="kharif",
        sowing_result=sowing_res,
        weather_result=weather_res,
        yield_result=yield_res,
        lang="en"
    )

    # 160 days base + 10 days weather + 7 days disease = 177 days (delay: 17 days)
    assert res["expected_harvest_days"] == 177
    assert res["delay_days"] == 17
    assert res["harvest_readiness"] == "Delayed"
    # Excess rainfall (1300 > 1200) + disease high + climate risk high = 3 risks -> High risk
    assert res["harvest_risk"] == "High"
    assert res["storage_readiness"] == "Average"
    # High humidity (>75) + disease high + excess rain (>1200) = 3 risks -> High quality risk
    assert res["quality_risk"] == "High"
    assert res["harvest_confidence"] == 96.0 - 4.0 - 10.0 - 8.0  # 74.0
    assert any("heavy rainfall" in adv for adv in res["harvest_advisory"])
    assert any("storage" in adv or "moisture" in adv for adv in res["harvest_advisory"])


def test_harvest_prediction_multilingual():
    sowing_res = {"sowing_window": "October 15 - November 10", "sowing_risk_score": 0}
    weather_res = {"climate_risk": "Low", "weather_score": 90, "rainfall": 400, "humidity": 50}
    yield_res = {
        "yield_score": 85,
        "yield_loss_analysis": {"disease_loss": 0.0},
        "limiting_factors": []
    }

    # Kannada
    res_kn = predict_harvest(
        crop="wheat",
        season="rabi",
        sowing_result=sowing_res,
        weather_result=weather_res,
        yield_result=yield_res,
        lang="kn"
    )
    assert res_kn["harvest_readiness_localized"] == "ಸಿದ್ಧವಾಗಿದೆ"
    assert res_kn["harvest_risk_localized"] == "ಕಡಿಮೆ"
    assert res_kn["storage_readiness_localized"] == "ಅತ್ಯುತ್ತಮ"
    assert res_kn["quality_risk_localized"] == "ಕಡಿಮೆ"

    # Hindi
    res_hi = predict_harvest(
        crop="wheat",
        season="rabi",
        sowing_result=sowing_res,
        weather_result=weather_res,
        yield_result=yield_res,
        lang="hi"
    )
    assert res_hi["harvest_readiness_localized"] == "तैयार"
    assert res_hi["harvest_risk_localized"] == "कम"
    assert res_hi["storage_readiness_localized"] == "उत्कृष्ट"
    assert res_hi["quality_risk_localized"] == "कम"
