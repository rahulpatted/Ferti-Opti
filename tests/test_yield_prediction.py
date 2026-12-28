"""
Tests for yield prediction module
tests/test_yield_prediction.py
"""

from backend.modules.yield_prediction import predict_yield


def test_yield_prediction_optimal():
    # Setup optimal inputs where score remains 100
    soil_res = {"soil_health_score": 85}
    weather_res = {"climate_risk": "Low"}
    sowing_res = {"sowing_risk_score": 0}
    irrigation_res = {"water_stress": "Low"}
    disease_res = {"disease_risk": "Low"}
    fert_res = {"Severity_Level": "Optimal"}

    res = predict_yield(
        crop="cotton",
        soil_result=soil_res,
        weather_result=weather_res,
        sowing_result=sowing_res,
        irrigation_result=irrigation_res,
        disease_result=disease_res,
        fertilizer_result=fert_res,
        area_hectares=1.0,
        lang="en"
    )

    assert res["yield_score"] == 100
    # base yield for cotton is 20, at 100% score it is 20
    assert res["predicted_yield"] == 20.0
    assert res["yield_risk"] == "Low"
    assert res["yield_stability"] == "High"
    assert res["yield_efficiency"] == "Excellent"
    assert res["yield_potential"] == "Excellent"
    assert res["yield_confidence"] == 95.0
    assert res["yield_loss_analysis"]["soil_loss"] == 0.0
    assert res["yield_loss_analysis"]["weather_loss"] == 0.0
    assert len(res["limiting_factors"]) == 0
    assert len(res["improvement_suggestions"]) == 0
    assert "Favorable environment" in res["yield_advisory"][0]


def test_yield_prediction_severe_degradation():
    # Setup highly degraded inputs where every penalty applies
    soil_res = {"soil_health_score": 45}  # -20
    weather_res = {"climate_risk": "High"}  # -25
    sowing_res = {"sowing_risk_score": 50}  # -10 (50 * 0.2)
    irrigation_res = {"water_stress": "High"}  # -15
    disease_res = {"disease_risk": "High"}  # -20
    fert_res = {"Severity_Level": "Severe Deficit"}  # -20

    # Total penalty: 20 + 25 + 10 + 15 + 20 + 20 = 110. Score should clamp to 10
    res = predict_yield(
        crop="cotton",
        soil_result=soil_res,
        weather_result=weather_res,
        sowing_result=sowing_res,
        irrigation_result=irrigation_res,
        disease_result=disease_res,
        fertilizer_result=fert_res,
        area_hectares=1.0,
        lang="en"
    )

    assert res["yield_score"] == 10  # Clamped to 10
    assert res["predicted_yield"] == 2.0  # 20 * 0.1
    assert res["yield_risk"] == "High"
    assert res["yield_stability"] == "Low"  # climate, disease, and water stress are High
    assert res["yield_efficiency"] == "Poor"
    assert res["yield_potential"] == "Poor"
    assert res["yield_confidence"] == 65.0  # Clamped to 65.0
    assert res["yield_loss_analysis"]["soil_loss"] == 20.0
    assert res["yield_loss_analysis"]["weather_loss"] == 25.0
    assert res["yield_loss_analysis"]["water_stress_loss"] == 15.0
    assert res["yield_loss_analysis"]["disease_loss"] == 20.0
    assert res["yield_loss_analysis"]["fertilizer_loss"] == 20.0
    assert res["yield_loss_analysis"]["sowing_loss"] == 10.0
    assert "Low soil fertility" in res["limiting_factors"]
    assert "High climate risk" in res["limiting_factors"]
    assert "Apply organic compost and green manure" in res["improvement_suggestions"]
    assert len(res["yield_advisory"]) == 6
    assert len(res["recommended_actions"]) >= 5


def test_yield_prediction_multilingual():
    soil_res = {"soil_health_score": 50}
    weather_res = {"climate_risk": "High"}
    sowing_res = {"sowing_risk_score": 0}
    irrigation_res = {"water_stress": "Low"}
    disease_res = {"disease_risk": "Low"}
    fert_res = {"Severity_Level": "Optimal"}

    # Kannada
    res_kn = predict_yield(
        crop="wheat",
        soil_result=soil_res,
        weather_result=weather_res,
        sowing_result=sowing_res,
        irrigation_result=irrigation_res,
        disease_result=disease_res,
        fertilizer_result=fert_res,
        area_hectares=1.0,
        lang="kn"
    )
    assert res_kn["yield_unit"] == "quintal/hectare"
    assert res_kn["yield_stability_localized"] == "ಮಧ್ಯಮ"  # climate risk is High -> count=1
    assert "ಹೆಚ್ಚಿನ ಹವಾಮಾನ ಅಪಾಯ" in res_kn["limiting_factors"]
    assert "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಗಮನಿಸಿ ರಕ್ಷಣಾ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ" in res_kn["improvement_suggestions"]

    # Hindi
    res_hi = predict_yield(
        crop="wheat",
        soil_result=soil_res,
        weather_result=weather_res,
        sowing_result=sowing_res,
        irrigation_result=irrigation_res,
        disease_result=disease_res,
        fertilizer_result=fert_res,
        area_hectares=1.0,
        lang="hi"
    )
    assert res_hi["yield_risk_localized"] == "उच्च"  # score: 100 - 20 - 25 = 55 (<70 -> High)
    assert "कम मिट्टी उर्वरता" in res_hi["limiting_factors"]
    assert "जैविक खाद और हरी खाद का प्रयोग करें" in res_hi["improvement_suggestions"]
