"""
UAS Dharwad Package of Practices (PoP) Crop Suitability Engine
backend/modules/crop_suitability_engine.py

Calculates scientific agrometeorological crop recommendations based on:
1. Agro-climatic Zone (Zone 3: Northern Dry, Zone 8: Northern Transition)
2. Sowing Season (Kharif, Rabi, Summer)
3. Water Regime (Rainfed vs Irrigated)
4. Soil Texture (Deep Black vs Red Soil)
5. Soil Chemistry (pH optimum curves, EC salinity tolerance)
6. Rainfall Bands & Drought Tolerance Index
7. Live Weather Risks (Drought / Flood / Heat / Fungal)

Zero dependency on legacy Euclidean distance to fake crop NPK values.
"""

import os
import logging
import pandas as pd
from typing import Dict, List, Optional, Any
from backend.utils.helpers import get_translated, get_localized_crop

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
CROP_SUITABILITY_CSV = os.path.join(DATA_DIR, "crop_suitability.csv")

# In-memory dataframe cache
_SUITABILITY_DF: Optional[pd.DataFrame] = None


def _load_suitability_dataset() -> pd.DataFrame:
    """Loads and caches the UAS Dharwad crop suitability dataset."""
    global _SUITABILITY_DF
    if _SUITABILITY_DF is not None:
        return _SUITABILITY_DF

    if os.path.exists(CROP_SUITABILITY_CSV):
        try:
            df = pd.read_csv(CROP_SUITABILITY_CSV)
            df.columns = [c.strip().lower() for c in df.columns]
            _SUITABILITY_DF = df
            logger.info(f"Loaded {len(df)} crop suitability rows from {CROP_SUITABILITY_CSV}")
            return _SUITABILITY_DF
        except Exception as e:
            logger.error(f"Error loading {CROP_SUITABILITY_CSV}: {e}")

    _SUITABILITY_DF = pd.DataFrame(columns=[
        "crop_id", "crop_name", "kannada_name", "category", "zones", "season",
        "water_regime", "soil_type", "ph_min", "ph_max", "ph_optimal_min",
        "ph_optimal_max", "ec_max_ds_m", "temp_min", "temp_max", "humidity_min", "humidity_max",
        "min_rainfall_mm", "max_rainfall_mm", "drought_tolerance"
    ])
    return _SUITABILITY_DF


def compute_ph_score(ph: float, opt_min: float, opt_max: float, abs_min: float, abs_max: float) -> float:
    """
    Computes continuous pH optimality score out of 30 points.
    - Optimal window [opt_min, opt_max] -> 30.0 pts
    - Within tolerable window [abs_min, abs_max] -> Linear decay down to 15.0 pts
    - Outside absolute window -> 0.0 pts (unfavorable/toxic soil reaction)
    """
    if ph < abs_min or ph > abs_max:
        return 0.0

    if opt_min <= ph <= opt_max:
        return 30.0

    if ph < opt_min:
        span = max(0.01, opt_min - abs_min)
        deficit = opt_min - ph
        return round(30.0 - (15.0 * (deficit / span)), 2)
    else:
        span = max(0.01, abs_max - opt_max)
        excess = ph - opt_max
        return round(30.0 - (15.0 * (excess / span)), 2)


def compute_ec_score(soil_ec: float, ec_max: float) -> float:
    """
    Computes salinity buffer score out of 20 points.
    - soil_ec > ec_max -> 0.0 pts (salinity threshold exceeded)
    - soil_ec <= ec_max -> higher buffer gives higher score
    """
    if soil_ec > ec_max:
        return 0.0
    safe_ratio = 1.0 - (soil_ec / max(0.1, ec_max * 1.5))
    return round(max(5.0, 20.0 * safe_ratio), 2)


def compute_soil_score(soil_type: str, crop_soils_raw: str) -> float:
    """
    Computes soil texture match score out of 20 points.
    """
    soil = soil_type.lower().replace("_", " ").strip()
    crop_soils = [s.strip().lower() for s in str(crop_soils_raw).split("/")]

    if "deep black" in soil or "black" in soil:
        if any("deep black" in s or "vertisols" in s for s in crop_soils):
            return 20.0
        elif any("medium black" in s or "black" in s for s in crop_soils):
            return 18.0
        elif any("red" in s for s in crop_soils):
            return 12.0

    if "red" in soil:
        if any("red" in s or "sandy" in s for s in crop_soils):
            return 20.0
        elif any("medium black" in s or "light black" in s for s in crop_soils):
            return 16.0
        elif any("deep black" in s for s in crop_soils):
            return 10.0

    if any(soil in s for s in crop_soils):
        return 18.0

    return 12.0


def compute_rainfall_score(
    rainfall: float,
    min_rain: float,
    max_rain: float,
    drought_tol: str,
    is_rainfed: bool
) -> float:
    """
    Computes moisture and rainfall suitability score out of 20 points.
    """
    if not is_rainfed:
        return 20.0

    drought_bonus = {
        "VERY_HIGH": 6.0,
        "HIGH": 5.0,
        "MEDIUM_HIGH": 4.0,
        "MEDIUM": 2.0,
        "LOW": 0.0
    }.get(drought_tol.upper(), 2.0)

    if min_rain <= rainfall <= max_rain:
        return round(14.0 + drought_bonus, 2)

    if rainfall < min_rain:
        deficit = min_rain - rainfall
        penalty = min(12.0, (deficit / max(1.0, min_rain)) * 14.0)
        base = max(0.0, 14.0 - penalty)
        return round(base + (drought_bonus if deficit < 150 else drought_bonus * 0.5), 2)
    else:
        excess = rainfall - max_rain
        penalty = min(10.0, (excess / max(1.0, max_rain)) * 10.0)
        return round(max(2.0, 14.0 - penalty), 2)


def compute_zonal_bonus(zone: int, crop_id: str) -> float:
    """
    Agro-climatic regional bonus (out of 10 points) reflecting UAS Dharwad agronomic priority.
    """
    zone_3_priority = {
        "bengal_gram": 10.0,
        "rabi_jowar": 10.0,
        "cotton_bt_irrigated": 9.5,
        "cotton_rainfed": 9.5,
        "sunflower_rabi": 9.0,
        "groundnut_rainfed": 8.5,
        "groundnut_summer": 8.5,
        "maize_irrigated": 8.5,
        "maize_rainfed": 8.0,
        "kharif_jowar": 8.0,
        "bajra": 8.0,
        "wheat_irrigated": 8.0,
        "wheat_rainfed": 8.0,
        "green_gram": 7.5,
        "red_gram": 7.5,
    }

    zone_8_priority = {
        "bengal_gram": 10.0,
        "cotton_bt_irrigated": 10.0,
        "cotton_rainfed": 9.5,
        "soybean": 9.5,
        "maize_irrigated": 9.5,
        "maize_rainfed": 9.5,
        "groundnut_rainfed": 9.0,
        "chilli_byadgi": 9.0,
        "sunflower_rabi": 8.5,
        "wheat_irrigated": 8.5,
        "rabi_jowar": 8.5,
        "kharif_jowar": 8.0,
        "green_gram": 8.0,
    }

    if zone == 8:
        return zone_8_priority.get(crop_id, 7.0)
    return zone_3_priority.get(crop_id, 7.0)


def recommend_crops_uas(
    zone: int = 3,
    season: str = "kharif",
    water_regime: str = "rainfed",
    soil_type: str = "deep_black",
    soil_ph: float = 7.4,
    soil_ec: float = 0.4,
    rainfall: float = 650.0,
    temperature: float = 28.0,
    humidity: float = 60.0,
    lang: str = "en",
    weather_data: Optional[Dict[str, Any]] = None,
    top_k: int = 3
) -> Dict[str, Any]:
    """
    Runs the UAS Dharwad Multi-Dimensional Crop Recommendation Engine.
    """
    df = _load_suitability_dataset()
    if df.empty:
        logger.error("Crop suitability dataset is empty!")
        return {"error": "Crop suitability dataset unavailable", "top_3_crops": []}

    season_key = season.lower().strip()
    is_rainfed = (water_regime.lower().strip() == "rainfed")

    # ── STEP 1: Hard Filtering ────────────────────────────────────────────────
    candidates = []
    for _, row in df.iterrows():
        crop_zones = [int(z.strip()) for z in str(row.get("zones", "3,8")).replace('"', '').split(",") if z.strip().isdigit()]
        if zone and crop_zones and (zone not in crop_zones):
            continue

        crop_season = str(row.get("season", "")).lower().strip()
        if season_key != "annual" and season_key not in crop_season:
            continue

        crop_water = str(row.get("water_regime", "")).lower()
        if is_rainfed and "rainfed" not in crop_water:
            continue

        candidates.append(row)

    if not candidates:
        logger.warning(f"No candidates for zone={zone}, season={season_key}. Relaxing season filter.")
        for _, row in df.iterrows():
            crop_zones = [int(z.strip()) for z in str(row.get("zones", "3,8")).replace('"', '').split(",") if z.strip().isdigit()]
            if not zone or not crop_zones or (zone in crop_zones):
                candidates.append(row)

    # ── STEP 2: Continuous Agronomic Scoring (0–100%) ──────────────────────────
    scored_crops = []
    for row in candidates:
        cid = row["crop_id"]
        cname = row["crop_name"]
        kn_name = row["kannada_name"]
        cat = row["category"]

        # 1. pH score (30 pts)
        ph_score = compute_ph_score(
            soil_ph,
            float(row["ph_optimal_min"]),
            float(row["ph_optimal_max"]),
            float(row["ph_min"]),
            float(row["ph_max"])
        )

        # 2. EC score (20 pts)
        ec_score = compute_ec_score(soil_ec, float(row["ec_max_ds_m"]))

        # 3. Soil score (20 pts)
        soil_score = compute_soil_score(soil_type, row["soil_type"])

        # 4. Rainfall / Moisture score (20 pts)
        rain_score = compute_rainfall_score(
            rainfall,
            float(row["min_rainfall_mm"]),
            float(row["max_rainfall_mm"]),
            str(row["drought_tolerance"]),
            is_rainfed
        )

        # 5. Zonal priority bonus (10 pts)
        zonal_score = compute_zonal_bonus(zone, cid)

        # 6. Dynamic Weather Intelligence Impact
        weather_penalty = 0.0
        weather_bonus = 0.0
        if weather_data:
            drought = weather_data.get("drought_risk", "Low")
            flood = weather_data.get("flood_risk", "Low")
            heat = weather_data.get("heat_stress", "Low")
            fungal = weather_data.get("fungal_risk", "Low")
            w_score = weather_data.get("weather_score", 0)

            if heat == "High":
                weather_penalty += 25.0
            if drought == "High":
                weather_penalty += 30.0
            if flood == "High":
                weather_penalty += 30.0
            if fungal == "High":
                weather_penalty += 15.0

            if w_score >= 80:
                weather_bonus = 10.0

        raw_total = ph_score + ec_score + soil_score + rain_score + zonal_score - weather_penalty + weather_bonus
        total_score = min(100.0, max(10.0, round(raw_total, 1)))

        confidence = round(total_score, 1)

        if total_score >= 82.0:
            suitability_tag = "Highly Suitable"
            risk_level = "Low Risk"
        elif total_score >= 68.0:
            suitability_tag = "Moderately Suitable"
            risk_level = "Medium Risk"
        else:
            suitability_tag = "Marginally Suitable"
            risk_level = "High Risk"

        reasons = []
        if ph_score >= 26.0:
            reasons.append(f"Optimal soil pH window ({row['ph_optimal_min']}–{row['ph_optimal_max']})")
        if ec_score >= 16.0:
            reasons.append(f"Safe salinity buffer (EC < {row['ec_max_ds_m']} dS/m)")
        if soil_score >= 18.0:
            reasons.append(f"Ideal soil texture match ({row['soil_type']})")
        if rain_score >= 16.0:
            reasons.append(f"Well-adapted to regional moisture regime ({row['drought_tolerance']} drought tolerance)")

        agronomic_reason = " · ".join(reasons) if reasons else "Compatible with regional UAS Dharwad Package of Practices."

        scored_crops.append({
            "crop": cid,
            "crop_name": cname,
            "kannada_name": kn_name,
            "category": cat,
            "adjusted_score": 100.0 - total_score,
            "suitability_score": round(total_score / 10.0, 1),
            "confidence": confidence,
            "suitability_tag": get_translated(suitability_tag, lang),
            "risk_level": get_translated(risk_level, lang),
            "ph_match": ph_score,
            "ec_match": ec_score,
            "soil_match": soil_score,
            "climate_match": rain_score,
            "zonal_bonus": zonal_score,
            "agronomic_reason": agronomic_reason,
            "soil_type_match": "High" if soil_score >= 18 else "Medium",
            "climate_compatibility": "Excellent" if rain_score >= 16 else ("Good" if rain_score >= 12 else "Moderate"),
            "water_risk": "Low" if rain_score >= 16 else ("Medium" if rain_score >= 10 else "High"),
            "district_priority": zonal_score,
            "sustainability_score": 85 if cat == "Pulse" else (75 if cat in ["Oilseed", "Millet"] else 65),
            "economic_score": 80.0,
            "climate_penalty": round(weather_penalty, 2),
            "water_risk_penalty": round(max(0.0, 20.0 - rain_score), 2),
            "weather_score_bonus": weather_bonus,
            "district_priority_bonus": zonal_score,
            "economic_bonus": 5.0,
            "sustainability_bonus": 5.0,
            "ph_penalty": round(max(0.0, 30.0 - ph_score), 2),
            "deficit": 0.0,
        })

    scored_crops.sort(key=lambda x: x["confidence"], reverse=True)

    top_candidates = scored_crops[:top_k]
    best = top_candidates[0] if top_candidates else {
        "crop": "rabi_jowar", "crop_name": "Rabi Jowar", "kannada_name": "ಹಿಂಗಾರು ಜೋಳ",
        "confidence": 85.0, "suitability_score": 8.5, "suitability_tag": "Highly Suitable", "risk_level": "Low Risk"
    }

    best_crop = best["crop"]
    best_localized = get_localized_crop(best_crop, lang)

    summary = get_translated(
        "summary_template", lang,
        crop=best_localized.upper(),
        confidence=best["confidence"],
        suitability_score=best["suitability_score"]
    )

    return {
        "recommended_crop": best_crop,
        "confidence": best["confidence"],
        "suitability_score": best["suitability_score"],
        "suitability_tag": best["suitability_tag"],
        "risk_level": best["risk_level"],
        "climate_compatibility": best.get("climate_compatibility", "Excellent"),
        "economic_score": best.get("economic_score", 80.0),
        "water_risk": best.get("water_risk", "Low"),
        "district_priority": best.get("district_priority", 10.0),
        "sustainability_score": best.get("sustainability_score", 80),
        "crop_climate_match": "Highly Suitable" if best["confidence"] >= 80 else "Moderately Suitable",
        "weather_score": weather_data.get("weather_score") if weather_data else None,
        "climate_risk": weather_data.get("climate_risk") if weather_data else None,
        "weather_score_bonus": best.get("weather_score_bonus", 0.0),
        "climate_penalty": best.get("climate_penalty", 0.0),
        "top_3_crops": top_candidates,
        "candidate_crops": scored_crops,
        "summary": summary,
        "advisory": best.get("agronomic_reason", ""),
    }
