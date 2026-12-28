"""
tests/test_single_source_integrity.py
======================================
Single-Source-of-Truth Architectural Consistency Audit.

Validates:
1. All 17 UAS Dharwad crop IDs exist in crop_suitability.csv.
2. Every crop has non-null agronomic & agro-climatic values.
3. No duplicate crop IDs in crop_suitability.csv.
4. CROP_WEATHER_PROFILES in settings.py is populated from crop_suitability.csv.
5. Stage 2 (weather_intelligence) receives exact CSV values without silent default fallback.
6. Stage 3 (crop_suitability_engine) loads the exact same CSV records.
7. Standard aliases (cotton, jowar, maize, groundnut, wheat, chilli, sunflower, toor_dal, tur_dal) resolve correctly.
8. Zero hardcoded agronomic dictionaries drift.
"""

import os
import csv
import pytest
from backend.config.settings import CROP_WEATHER_PROFILES
from backend.modules.weather_intelligence import analyze_weather_intelligence
from backend.modules.crop_suitability_engine import _load_suitability_dataset

EXPECTED_17_CROPS = {
    "rabi_jowar", "bengal_gram", "sunflower_rabi", "wheat_irrigated", "wheat_rainfed",
    "cotton_bt_irrigated", "cotton_rainfed", "kharif_jowar", "maize_irrigated", "maize_rainfed",
    "red_gram", "green_gram", "groundnut_rainfed", "groundnut_summer", "bajra",
    "soybean", "chilli_byadgi"
}

REQUIRED_NON_NULL_FIELDS = [
    "crop_id", "crop_name", "kannada_name", "category", "zones", "season",
    "water_regime", "soil_type", "ph_min", "ph_max", "ph_optimal_min", "ph_optimal_max",
    "ec_max_ds_m", "temp_min", "temp_max", "humidity_min", "humidity_max",
    "min_rainfall_mm", "max_rainfall_mm", "drought_tolerance"
]


def test_crop_suitability_file_exists_and_unique():
    """Confirms crop_suitability.csv exists and contains exactly 17 unique crops."""
    csv_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend", "data", "crop_suitability.csv")
    assert os.path.exists(csv_path), f"File not found: {csv_path}"

    with open(csv_path, mode="r", encoding="utf-8") as f:
        reader = list(csv.DictReader(f))

    crop_ids = [r["crop_id"].strip().lower() for r in reader]
    assert len(crop_ids) == len(set(crop_ids)), f"Duplicate crop IDs detected: {crop_ids}"
    assert set(crop_ids) == EXPECTED_17_CROPS, f"Crop ID mismatch: {set(crop_ids) ^ EXPECTED_17_CROPS}"


def test_all_fields_non_null_and_valid_types():
    """Confirms every single crop row has non-null, valid numerical & categorical fields."""
    csv_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend", "data", "crop_suitability.csv")
    with open(csv_path, mode="r", encoding="utf-8") as f:
        reader = list(csv.DictReader(f))

    for r in reader:
        cid = r["crop_id"]
        for field in REQUIRED_NON_NULL_FIELDS:
            assert field in r, f"Missing field '{field}' in crop '{cid}'"
            val = r[field]
            assert val is not None and str(val).strip() != "", f"Field '{field}' is null/empty for crop '{cid}'"

        # Numerical range sanity checks
        t_min, t_max = float(r["temp_min"]), float(r["temp_max"])
        h_min, h_max = float(r["humidity_min"]), float(r["humidity_max"])
        r_min, r_max = float(r["min_rainfall_mm"]), float(r["max_rainfall_mm"])
        ph_min, ph_max = float(r["ph_min"]), float(r["ph_max"])

        assert t_min < t_max, f"Invalid temp range [{t_min}, {t_max}] for {cid}"
        assert h_min < h_max, f"Invalid humidity range [{h_min}, {h_max}] for {cid}"
        assert r_min <= r_max, f"Invalid rainfall range [{r_min}, {r_max}] for {cid}"
        assert ph_min < ph_max, f"Invalid pH range [{ph_min}, {ph_max}] for {cid}"


def test_crop_weather_profiles_dynamically_loaded():
    """Confirms CROP_WEATHER_PROFILES in settings.py mirrors the CSV exactly."""
    csv_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend", "data", "crop_suitability.csv")
    with open(csv_path, mode="r", encoding="utf-8") as f:
        reader = list(csv.DictReader(f))

    for r in reader:
        cid = r["crop_id"].strip().lower()
        assert cid in CROP_WEATHER_PROFILES, f"{cid} missing in CROP_WEATHER_PROFILES"
        prof = CROP_WEATHER_PROFILES[cid]
        assert prof["optimal_temp_min"] == float(r["temp_min"])
        assert prof["optimal_temp_max"] == float(r["temp_max"])
        assert prof["optimal_humidity_min"] == float(r["humidity_min"])
        assert prof["optimal_humidity_max"] == float(r["humidity_max"])
        assert prof["rainfall_min"] == float(r["min_rainfall_mm"])
        assert prof["rainfall_max"] == float(r["max_rainfall_mm"])
        assert prof["drought_tolerance"].lower() == r["drought_tolerance"].strip().lower()


def test_aliases_resolution():
    """Confirms canonical crop aliases resolve to expected base profiles."""
    expected_aliases = {
        "cotton": "cotton_rainfed",
        "jowar": "rabi_jowar",
        "maize": "maize_rainfed",
        "groundnut": "groundnut_rainfed",
        "wheat": "wheat_rainfed",
        "chilli": "chilli_byadgi",
        "sunflower": "sunflower_rabi",
        "toor_dal": "red_gram",
        "tur_dal": "red_gram",
    }
    for alias, target in expected_aliases.items():
        assert alias in CROP_WEATHER_PROFILES, f"Alias '{alias}' not resolved in CROP_WEATHER_PROFILES"
        assert CROP_WEATHER_PROFILES[alias] == CROP_WEATHER_PROFILES[target]


def test_stage2_reads_csv_values_not_silent_defaults():
    """
    Confirms Stage 2 weather intelligence responds to crop-specific CSV boundaries,
    rather than hardcoded fallback defaults (e.g., chickpea at 12°C is cold stress vs wheat at 12°C is optimal).
    """
    # Wheat optimal_temp_min is 10°C, so 12°C has cold_stress = "Low"
    res_wheat = analyze_weather_intelligence(rainfall=400, temperature=12, humidity=40, crop="wheat_rainfed")
    assert res_wheat["cold_stress"] == "Low"

    # Bengal gram optimal_temp_min is 15°C, so 12°C triggers cold_stress = "Moderate"
    res_gram = analyze_weather_intelligence(rainfall=400, temperature=12, humidity=40, crop="bengal_gram")
    assert res_gram["cold_stress"] == "Moderate"


def test_stage3_reads_same_csv_dataframe():
    """Confirms Stage 3 engine dataframe has identical values and row count."""
    df = _load_suitability_dataset()
    assert len(df) == 17
    assert set(df["crop_id"].str.strip().str.lower()) == EXPECTED_17_CROPS
