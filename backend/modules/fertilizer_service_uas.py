"""
UAS Dharwad Soil-Test-Based Fertilizer Recommendation Engine
backend/modules/fertilizer_service_uas.py

Authoritative Implementation grounded strictly in:
1. UAS Dharwad Package of Practices (PoP) Book pp. 1-319 / PDF pp. 1-177.
2. Soil Fertility Rating Bins: Book p. 285 / PDF p. 158.
3. Base NPK RDF Catalog: backend/data/fertilizer_requirements.csv.
4. Stage & Micronutrient Timing Rules: backend/data/fertilizer_application_rules.json.
5. Crop-Specific Organic Management: backend/data/organic_management_rules.json.
6. Chemical Compatibility Guard: backend/data/fertilizer_compatibility_rules.json.
7. Commercial Fertilizer Substitution: backend/modules/fertilizer_substitution.py.

Governance Invariants:
- Zero invented agronomic rules.
- Strict multi-tier provenance (VERBATIM / NORMALIZED_PRIMARY / DERIVED / ENGINE).
- Soil P2O5 and K2O preserved in exact chemical forms.
- Explicit INM policy: rejects integrated mode unless explicit_inm_package == True.
- Differentiated Sujala-III rainfed/irrigated enriched FYM preparation (-15 DAS) and application (0 DAS) events, geographically bounded to target districts.
- Commercial fertilizer conversions explicitly marked DERIVED_FROM_UAS_NUTRIENT_REQUIREMENT.
- Generic N split schedules explicitly marked DERIVED_STANDARD_SPLIT with ENGINE explanation.
"""

import os
import json
import math
import logging
import pandas as pd
from typing import Dict, Any, Optional, Tuple, List

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
FERTILIZER_CSV_PATH = os.path.join(DATA_DIR, "fertilizer_requirements.csv")
APPLICATION_RULES_PATH = os.path.join(DATA_DIR, "fertilizer_application_rules.json")
ORGANIC_RULES_PATH = os.path.join(DATA_DIR, "organic_management_rules.json")
COMPATIBILITY_RULES_PATH = os.path.join(DATA_DIR, "fertilizer_compatibility_rules.json")

# In-memory cached datasets
_FERT_DF: Optional[pd.DataFrame] = None
_APPLICATION_RULES: Optional[Dict[str, Any]] = None
_ORGANIC_RULES: Optional[Dict[str, Any]] = None
_COMPATIBILITY_RULES: Optional[Dict[str, Any]] = None

# UAS Dharwad Soil Fertility Thresholds (Book p. 285 / PDF p. 158)
SOIL_THRESHOLDS_HA = {
    "OC":   {"low": 0.50,  "high": 0.75,  "unit": "%",       "form": "Walkley-Black Organic Carbon"},
    "N":    {"low": 280.0, "high": 560.0, "unit": "kg/ha",   "form": "Available N (KMnO4)"},
    "P2O5": {"low": 22.5,  "high": 55.0,  "unit": "kg/ha",   "form": "Available P2O5 (Olsen/Bray)"},
    "K2O":  {"low": 125.0, "high": 300.0, "unit": "kg/ha",   "form": "Available K2O (NH4OAc)"},
    "S":    {"low": 20.0,  "high": 40.0,  "unit": "kg/ha",   "form": "Available S (CaCl2)"},
    "ZN":   {"low": 0.60,  "high": 1.20,  "unit": "ppm",     "form": "DTPA-extractable Zn"},
    "FE":   {"low": 4.50,  "high": 9.00,  "unit": "ppm",     "form": "DTPA-extractable Fe"},
    "B":    {"low": 0.50,  "high": 1.00,  "unit": "ppm",     "form": "Hot Water Soluble B"},
}

SOIL_THRESHOLDS_ACRE = {
    "OC":   {"low": 0.50,  "high": 0.75,  "unit": "%",       "form": "Walkley-Black Organic Carbon"},
    "N":    {"low": 113.3, "high": 226.6, "unit": "kg/acre", "form": "Available N (KMnO4)"},
    "P2O5": {"low": 9.1,   "high": 22.25, "unit": "kg/acre", "form": "Available P2O5 (Olsen/Bray)"},
    "K2O":  {"low": 50.6,  "high": 121.4, "unit": "kg/acre", "form": "Available K2O (NH4OAc)"},
    "S":    {"low": 8.1,   "high": 16.2,  "unit": "kg/acre", "form": "Available S (CaCl2)"},
    "ZN":   {"low": 0.60,  "high": 1.20,  "unit": "ppm",     "form": "DTPA-extractable Zn"},
    "FE":   {"low": 4.50,  "high": 9.00,  "unit": "ppm",     "form": "DTPA-extractable Fe"},
    "B":    {"low": 0.50,  "high": 1.00,  "unit": "ppm",     "form": "Hot Water Soluble B"},
}

# UAS Dharwad Soil-Test Adjustment Multipliers (Book p. 285)
# PoP Rule: Low fertility -> 25% to 50% more (conservative bound: +25%); High fertility -> 25% less (-25%).
ADJUSTMENT_FACTORS = {
    "LOW": 1.25,     # Derived conservative bound of PoP's 25-50% increase
    "MEDIUM": 1.00,  # Benchmark medium (100% standard RDF)
    "HIGH": 0.75,    # PoP 25% reduction for high reserves
}


def _load_fertilizer_dataset() -> pd.DataFrame:
    """Loads and caches the fertilizer requirements dataset."""
    global _FERT_DF
    if _FERT_DF is not None:
        return _FERT_DF

    if os.path.exists(FERTILIZER_CSV_PATH):
        try:
            df = pd.read_csv(FERTILIZER_CSV_PATH)
            df.columns = [c.strip().lower() for c in df.columns]
            _FERT_DF = df
            logger.info(f"Loaded {len(df)} fertilizer requirement rows from {FERTILIZER_CSV_PATH}")
            return _FERT_DF
        except Exception as e:
            logger.error(f"Error reading {FERTILIZER_CSV_PATH}: {e}")

    _FERT_DF = pd.DataFrame()
    return _FERT_DF


def _load_application_rules() -> Dict[str, Any]:
    """Loads and caches application rules JSON."""
    global _APPLICATION_RULES
    if _APPLICATION_RULES is not None:
        return _APPLICATION_RULES

    if os.path.exists(APPLICATION_RULES_PATH):
        try:
            with open(APPLICATION_RULES_PATH, "r", encoding="utf-8") as f:
                _APPLICATION_RULES = json.load(f)
                return _APPLICATION_RULES
        except Exception as e:
            logger.error(f"Error reading {APPLICATION_RULES_PATH}: {e}")

    _APPLICATION_RULES = {"rules": []}
    return _APPLICATION_RULES


def _load_organic_rules() -> Dict[str, Any]:
    """Loads and caches organic management rules JSON."""
    global _ORGANIC_RULES
    if _ORGANIC_RULES is not None:
        return _ORGANIC_RULES

    if os.path.exists(ORGANIC_RULES_PATH):
        try:
            with open(ORGANIC_RULES_PATH, "r", encoding="utf-8") as f:
                _ORGANIC_RULES = json.load(f)
                return _ORGANIC_RULES
        except Exception as e:
            logger.error(f"Error reading {ORGANIC_RULES_PATH}: {e}")

    _ORGANIC_RULES = {"crops": {}}
    return _ORGANIC_RULES


def _load_compatibility_rules() -> Dict[str, Any]:
    """Loads and caches compatibility rules JSON."""
    global _COMPATIBILITY_RULES
    if _COMPATIBILITY_RULES is not None:
        return _COMPATIBILITY_RULES

    if os.path.exists(COMPATIBILITY_RULES_PATH):
        try:
            with open(COMPATIBILITY_RULES_PATH, "r", encoding="utf-8") as f:
                _COMPATIBILITY_RULES = json.load(f)
                return _COMPATIBILITY_RULES
        except Exception as e:
            logger.error(f"Error reading {COMPATIBILITY_RULES_PATH}: {e}")

    _COMPATIBILITY_RULES = {"prohibited_interactions": []}
    return _COMPATIBILITY_RULES


def classify_soil_test(value: float, nutrient: str, unit: str = "kg/ha") -> str:
    """
    Classifies soil test value into LOW, MEDIUM, or HIGH using exact UAS Dharwad standards.
    Boundary logic:
      - LOW: value < low_threshold
      - MEDIUM: low_threshold <= value <= high_threshold
      - HIGH: value > high_threshold
    """
    if value is None or value < 0:
        return "LOW"

    table = SOIL_THRESHOLDS_ACRE if unit == "kg/acre" else SOIL_THRESHOLDS_HA
    nutrient_key = nutrient.upper().strip()

    if nutrient_key == "P":
        nutrient_key = "P2O5"
    elif nutrient_key == "K":
        nutrient_key = "K2O"

    if nutrient_key not in table:
        return "MEDIUM"

    limits = table[nutrient_key]
    if value < limits["low"]:
        return "LOW"
    elif value > limits["high"]:
        return "HIGH"
    return "MEDIUM"


def get_fertilizer_row(
    crop_id: str,
    zone: Optional[int] = None,
    season: Optional[str] = None,
    water_regime: Optional[str] = None
) -> Tuple[Optional[pd.Series], Optional[str]]:
    """
    Retrieves and validates the matching fertilizer requirement row from the CSV.
    Returns (row, error_message).
    """
    df = _load_fertilizer_dataset()
    if df.empty:
        return None, "Fertilizer requirements dataset is unavailable."

    crop_raw = crop_id.lower().strip()
    SYNONYM_ALIASES = {
        "toor_dal": "red_gram",
        "toor": "red_gram",
        "pigeonpea": "red_gram",
        "arhar": "red_gram",
        "sunflower": "sunflower_rabi",
    }
    DEFAULT_CROP_VARIANTS = {
        "jowar": "rabi_jowar",
        "cotton": "cotton_bt_irrigated",
        "wheat": "wheat_rainfed",
        "maize": "maize_rainfed",
        "groundnut": "groundnut_rainfed",
    }
    crop_clean = SYNONYM_ALIASES.get(crop_raw, crop_raw)
    matches = df[df["crop_id"].str.lower() == crop_clean]

    if matches.empty:
        alias_matches = df[df["crop_id"].str.contains(crop_clean, case=False, na=False)]
        if not alias_matches.empty:
            matches = alias_matches
        else:
            return None, f"No fertilizer requirement found for crop_id '{crop_id}'."

    if season:
        s_clean = season.lower().strip()
        season_filtered = matches[matches["season"].str.lower().str.contains(s_clean, na=False)]
        if not season_filtered.empty:
            matches = season_filtered
        else:
            allowed_seasons = ", ".join(matches["season"].unique())
            return None, f"Crop '{crop_id}' is not recommended for season '{season}' (Recommended: {allowed_seasons})."

    if water_regime:
        w_clean = water_regime.lower().strip()
        if w_clean == "rainfed":
            water_filtered = matches[matches["water_regime"].str.lower().str.contains("rainfed", na=False)]
            if not water_filtered.empty:
                matches = water_filtered
            else:
                return None, f"Crop '{crop_id}' requires irrigation and is not suited for rainfed cultivation."
        elif w_clean == "irrigated":
            water_filtered = matches[matches["water_regime"].str.lower().str.contains("irrigated", na=False)]
            if not water_filtered.empty:
                matches = water_filtered

    if zone:
        def _in_zone(z_str):
            try:
                zs = [int(x.strip()) for x in str(z_str).replace('"', '').split(",") if x.strip().isdigit()]
                return zone in zs
            except Exception:
                return True
        zone_filtered = matches[matches["zones"].apply(_in_zone)]
        if not zone_filtered.empty:
            matches = zone_filtered

    if len(matches) > 1 and crop_raw in DEFAULT_CROP_VARIANTS:
        default_id = DEFAULT_CROP_VARIANTS[crop_raw]
        default_match = matches[matches["crop_id"].str.lower() == default_id]
        if not default_match.empty:
            matches = default_match

    return matches.iloc[0], None


def evaluate_condition(condition_obj: Dict[str, Any], soil_context: Dict[str, float]) -> bool:
    """
    Evaluates structured ANY_OF / ALL_OF condition rules against soil test context.
    """
    if not condition_obj:
        return True

    logic = condition_obj.get("logic", "ALL_OF").upper()
    rules = condition_obj.get("rules", [])

    if logic == "NONE" or not rules:
        return True

    results = []
    for r in rules:
        param = r.get("parameter", "")
        op = r.get("operator", "<")
        threshold = float(r.get("threshold", 0.0))

        val = None
        if param == "soil.fe_ppm":
            val = soil_context.get("fe")
        elif param == "soil.zn_ppm":
            val = soil_context.get("zn")
        elif param == "soil.b_ppm":
            val = soil_context.get("b")
        elif param == "soil.s_kgha":
            val = soil_context.get("s")

        if val is None:
            results.append(False)
            continue

        if op == "<":
            results.append(val < threshold)
        elif op == "<=":
            results.append(val <= threshold)
        elif op == ">":
            results.append(val > threshold)
        elif op == ">=":
            results.append(val >= threshold)
        elif op == "==":
            results.append(val == threshold)
        else:
            results.append(False)

    if logic == "ANY_OF":
        return any(results) if results else False
    elif logic == "ALL_OF":
        return all(results) if results else False
    return True


def check_compatibility(substances: List[str]) -> List[Dict[str, Any]]:
    """
    Validates a proposed list of substances against the Chapter 11 compatibility matrix.
    Returns any detected incompatibility warnings or blocks.
    """
    compat_data = _load_compatibility_rules()
    violations = []

    substances_norm = [s.strip().upper() for s in substances]

    for item in compat_data.get("prohibited_interactions", []):
        sub_a = item.get("substance_a")
        sub_b_list = item.get("substance_b", [])

        a_matches = []
        if isinstance(sub_a, list):
            a_matches = [sa for sa in sub_a if sa.strip().upper() in substances_norm]
        elif isinstance(sub_a, str):
            if sub_a.strip().upper() in substances_norm:
                a_matches = [sub_a]

        if not a_matches:
            continue

        b_matches = [sb for sb in sub_b_list if sb.strip().upper() in substances_norm]
        if b_matches:
            engine_meta = item.get("engine_metadata", {})
            violations.append({
                "interaction_id": item.get("interaction_id"),
                "interaction_type": item.get("interaction_type"),
                "action": item.get("action"),
                "substance_a": a_matches[0],
                "substance_b": b_matches[0],
                "consequence": engine_meta.get("consequence", ""),
                "remedy": engine_meta.get("remedy", ""),
                "provenance": item.get("provenance")
            })

    return violations


def calculate_fertilizer_uas(
    crop_id: str,
    soil_n: float,
    soil_p: float,
    soil_k: float,
    soil_ph: float = 7.4,
    soil_zn: Optional[float] = None,
    soil_fe: Optional[float] = None,
    soil_b: Optional[float] = None,
    soil_s: Optional[float] = None,
    soil_oc: Optional[float] = None,
    zone: int = 3,
    season: str = "kharif",
    water_regime: str = "rainfed",
    district: Optional[str] = None,
    area_hectares: float = 1.0,
    area_acres: Optional[float] = None,
    soil_unit: str = "kg/ha",
    mode: str = "chemical",
    cotton_spray_2_choice: str = "urea",
    include_substitutions: bool = False,
    available_fertilizer_grades: Optional[List[str]] = None,
    lang: str = "en"
) -> Dict[str, Any]:
    """
    Computes soil-test-based fertilizer, organic, or INM recommendation using UAS Dharwad PoP.
    """
    if area_acres is not None and area_acres > 0:
        area_ha = area_acres / 2.47105
        area_ac = area_acres
    else:
        area_ha = max(0.01, area_hectares)
        area_ac = area_ha * 2.47105

    crop_clean = crop_id.lower().strip()
    mode_clean = mode.lower().strip()
    dist_clean = district.lower().strip() if district else None

    # 1. Retrieve official RDF row
    row, err = get_fertilizer_row(crop_clean, zone=zone, season=season, water_regime=water_regime)
    if err or row is None:
        row, err2 = get_fertilizer_row(crop_clean)
        if err2 or row is None:
            return {"error": err or err2}

    cid = str(row["crop_id"])
    cname = str(row["crop_name"])
    source_ref = str(row.get("source", "UAS Dharwad PoP 2014"))

    organic_data = _load_organic_rules().get("crops", {})
    crop_organic_entry = organic_data.get(crop_clean) or organic_data.get(cid)

    # 2. Handle Mode Verification
    if mode_clean == "integrated":
        is_inm_supported = crop_organic_entry.get("explicit_inm_package", False) if crop_organic_entry else False
        if not is_inm_supported:
            return {
                "status": "unsupported_mode",
                "requested_mode": "integrated",
                "crop_id": cid,
                "crop_name": cname,
                "message": f"UAS Dharwad PoP does not prescribe a combined Integrated Nutrient Management (INM) package for {cname}.",
                "available_modes": ["chemical", "organic"]
            }

    # 3. Base RDF in canonical kg/ha and kg/acre
    rdf_n_ha = float(row.get("rdf_n_kg_ha", 0.0))
    rdf_p_ha = float(row.get("rdf_p_kg_ha", 0.0))
    rdf_k_ha = float(row.get("rdf_k_kg_ha", 0.0))

    rdf_n_acre = float(row.get("rdf_n_kg_acre", round(rdf_n_ha / 2.47105, 1)))
    rdf_p_acre = float(row.get("rdf_p_kg_acre", round(rdf_p_ha / 2.47105, 1)))
    rdf_k_acre = float(row.get("rdf_k_kg_acre", round(rdf_k_ha / 2.47105, 1)))

    # 4. Classify Farmer's Soil Test
    status_n = classify_soil_test(soil_n, "N", unit=soil_unit)
    status_p = classify_soil_test(soil_p, "P2O5", unit=soil_unit)
    status_k = classify_soil_test(soil_k, "K2O", unit=soil_unit)

    # 5. Apply UAS Dharwad Adjustment
    adj_factor_n = ADJUSTMENT_FACTORS.get(status_n, 1.0)
    adj_factor_p = ADJUSTMENT_FACTORS.get(status_p, 1.0)
    adj_factor_k = ADJUSTMENT_FACTORS.get(status_k, 1.0)

    if mode_clean == "organic":
        adj_n_ha = 0.0
        adj_p_ha = 0.0
        adj_k_ha = 0.0
        adj_n_acre = 0.0
        adj_p_acre = 0.0
        adj_k_acre = 0.0
    else:
        adj_n_ha = round(rdf_n_ha * adj_factor_n, 2) if rdf_n_ha > 0 else 0.0
        adj_p_ha = round(rdf_p_ha * adj_factor_p, 2) if rdf_p_ha > 0 else 0.0
        adj_k_ha = round(rdf_k_ha * adj_factor_k, 2) if rdf_k_ha > 0 else 0.0
        adj_n_acre = round(rdf_n_acre * adj_factor_n, 2) if rdf_n_acre > 0 else 0.0
        adj_p_acre = round(rdf_p_acre * adj_factor_p, 2) if rdf_p_acre > 0 else 0.0
        adj_k_acre = round(rdf_k_acre * adj_factor_k, 2) if rdf_k_acre > 0 else 0.0

    # 6. Commercial Fertilizer Product Conversion (Derived calculation)
    if mode_clean in ["chemical", "integrated"]:
        if adj_p_ha > 0:
            dap_kg_ha = adj_p_ha / 0.46
            dap_kg_acre = adj_p_acre / 0.46
            n_supplied_by_dap_ha = dap_kg_ha * 0.18
            n_supplied_by_dap_acre = dap_kg_acre * 0.18
        else:
            dap_kg_ha = 0.0
            dap_kg_acre = 0.0
            n_supplied_by_dap_ha = 0.0
            n_supplied_by_dap_acre = 0.0

        remaining_n_ha = max(0.0, adj_n_ha - n_supplied_by_dap_ha)
        remaining_n_acre = max(0.0, adj_n_acre - n_supplied_by_dap_acre)

        if remaining_n_ha > 0:
            urea_kg_ha = remaining_n_ha / 0.46
            urea_kg_acre = remaining_n_acre / 0.46
        else:
            urea_kg_ha = 0.0
            urea_kg_acre = 0.0

        if adj_k_ha > 0:
            mop_kg_ha = adj_k_ha / 0.60
            mop_kg_acre = adj_k_acre / 0.60
        else:
            mop_kg_ha = 0.0
            mop_kg_acre = 0.0
    else:
        dap_kg_ha = 0.0
        dap_kg_acre = 0.0
        urea_kg_ha = 0.0
        urea_kg_acre = 0.0
        mop_kg_ha = 0.0
        mop_kg_acre = 0.0
        n_supplied_by_dap_ha = 0.0
        n_supplied_by_dap_acre = 0.0

    dap_total_kg = round(dap_kg_ha * area_ha, 1)
    urea_total_kg = round(urea_kg_ha * area_ha, 1)
    mop_total_kg = round(mop_kg_ha * area_ha, 1)

    dap_bags = math.ceil(dap_total_kg / 50.0) if dap_total_kg > 0 else 0
    urea_bags = math.ceil(urea_total_kg / 45.0) if urea_total_kg > 0 else 0
    mop_bags = math.ceil(mop_total_kg / 50.0) if mop_total_kg > 0 else 0

    # 7. Evaluate Precision Application Schedule & Micronutrients
    soil_ctx = {
        "fe": soil_fe,
        "zn": soil_zn,
        "b": soil_b,
        "s": soil_s,
    }

    application_rules_data = _load_application_rules().get("rules", [])
    schedule_events = []

    for r in application_rules_data:
        rid = r.get("rule_id", "")
        app_dists = r.get("applicable_districts", [])
        district_eligible = (dist_clean in app_dists) if dist_clean and app_dists else True

        if rid == "sujala_enriched_fym_rainfed" and water_regime.lower() == "rainfed" and district_eligible:
            if evaluate_condition(r.get("trigger_condition"), soil_ctx):
                schedule_events.append({
                    "event_type": "preparation_event",
                    "timing_das": r["preparation_event"]["timing"]["derived_das"],
                    "das_window": r["preparation_event"]["timing"]["das_window"],
                    "action": r["preparation_event"]["action"],
                    "method": "incubate_under_shade_15d",
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })
                schedule_events.append({
                    "event_type": "application_event",
                    "timing_das": r["application_event"]["timing"]["derived_das"],
                    "das_window": r["application_event"]["timing"]["das_window"],
                    "stage": r["application_event"]["timing"]["stage"],
                    "method": r["application_event"]["method"],
                    "action": r["application_event"]["action"],
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })
        elif rid == "sujala_enriched_fym_irrigated" and water_regime.lower() == "irrigated" and district_eligible:
            if evaluate_condition(r.get("trigger_condition"), soil_ctx):
                schedule_events.append({
                    "event_type": "preparation_event",
                    "timing_das": r["preparation_event"]["timing"]["derived_das"],
                    "das_window": r["preparation_event"]["timing"]["das_window"],
                    "action": r["preparation_event"]["action"],
                    "method": "incubate_under_shade_15d",
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })
                schedule_events.append({
                    "event_type": "application_event",
                    "timing_das": r["application_event"]["timing"]["derived_das"],
                    "das_window": r["application_event"]["timing"]["das_window"],
                    "stage": r["application_event"]["timing"]["stage"],
                    "method": r["application_event"]["method"],
                    "action": r["application_event"]["action"],
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })
        elif rid == "sunflower_borax_soil_basal" and "sunflower" in crop_clean:
            if evaluate_condition(r.get("trigger_condition"), soil_ctx):
                schedule_events.append({
                    "event_type": "application_event",
                    "timing_das": r["application_event"]["timing"]["derived_das"],
                    "das_window": r["application_event"]["timing"]["das_window"],
                    "stage": r["application_event"]["timing"]["stage"],
                    "method": r["application_event"]["method"],
                    "rate_range_kg_ha": r["rate_range_kg_ha"],
                    "rate_range_kg_acre": r["rate_range_kg_acre"],
                    "derived_dose_kg_ha": r["derived_rate_kg_ha"],
                    "derived_dose_kg_acre": r["derived_rate_kg_acre"],
                    "action": r["application_event"]["action"],
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })
        elif rid == "groundnut_gypsum_pegging" and "groundnut" in crop_clean:
            schedule_events.append({
                "event_type": "application_event",
                "timing_das": r["application_event"]["timing"]["derived_das"],
                "das_window": r["application_event"]["timing"]["das_window"],
                "stage": r["application_event"]["timing"]["stage"],
                "method": r["application_event"]["method"],
                "dose_kg_ha": r["rate_kg_ha"],
                "dose_kg_acre": r["rate_kg_acre"],
                "action": r["application_event"]["action"],
                "provenance": r["provenance"],
                "engine_metadata": r["engine_metadata"]
            })
        elif "cotton" in crop_clean:
            if rid == "cotton_bt_foliar_spray_1":
                schedule_events.append({
                    "event_type": "application_event",
                    "timing_das": r["application_event"]["timing"]["derived_das"],
                    "das_window": r["application_event"]["timing"]["das_window"],
                    "stage": r["application_event"]["timing"]["stage"],
                    "method": r["application_event"]["method"],
                    "solution": r["application_event"]["solution"],
                    "action": r["application_event"]["action"],
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })
            elif rid == "cotton_bt_foliar_spray_2_urea" and cotton_spray_2_choice.lower() == "urea":
                schedule_events.append({
                    "event_type": "application_event",
                    "timing_das": r["application_event"]["timing"]["derived_das"],
                    "das_window": r["application_event"]["timing"]["das_window"],
                    "stage": r["application_event"]["timing"]["stage"],
                    "method": r["application_event"]["method"],
                    "solution": r["application_event"]["solution"],
                    "action": r["application_event"]["action"],
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })
            elif rid == "cotton_bt_foliar_spray_2_borax_alt" and cotton_spray_2_choice.lower() == "borax":
                schedule_events.append({
                    "event_type": "application_event",
                    "timing_das": r["application_event"]["timing"]["derived_das"],
                    "das_window": r["application_event"]["timing"]["das_window"],
                    "stage": r["application_event"]["timing"]["stage"],
                    "method": r["application_event"]["method"],
                    "solution": r["application_event"]["solution"],
                    "action": r["application_event"]["action"],
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })
        elif rid == "iron_chlorosis_foliar_spray":
            if evaluate_condition(r.get("trigger_condition"), soil_ctx):
                schedule_events.append({
                    "event_type": "application_event",
                    "timing_das": r["application_event"]["timing"]["derived_das"],
                    "das_window": r["application_event"]["timing"]["das_window"],
                    "stage": r["application_event"]["timing"]["stage"],
                    "method": r["application_event"]["method"],
                    "solution": r["application_event"]["solution"],
                    "action": r["application_event"]["action"],
                    "provenance": r["provenance"],
                    "engine_metadata": r["engine_metadata"]
                })

    if mode_clean in ["chemical", "integrated"]:
        is_pulse = any(p in crop_clean for p in ["gram", "pigeonpea", "cowpea", "greengram", "blackgram"])
        basal_urea_ha = urea_kg_ha if is_pulse else round(urea_kg_ha * 0.5, 2)
        top_urea_ha = 0.0 if is_pulse else round(urea_kg_ha * 0.5, 2)

        basal_products = []
        if dap_kg_ha > 0:
            basal_products.append(f"DAP: {round(dap_kg_ha * area_ha, 1)} kg")
        if basal_urea_ha > 0:
            basal_products.append(f"Urea: {round(basal_urea_ha * area_ha, 1)} kg")
        if mop_kg_ha > 0:
            basal_products.append(f"MOP: {round(mop_kg_ha * area_ha, 1)} kg")

        if basal_products:
            schedule_events.append({
                "event_type": "application_event",
                "timing_das": 0,
                "das_window": [0, 0],
                "stage": "sowing_basal",
                "method": "soil_incorporation_in_furrow",
                "products": basal_products,
                "action": f"Apply basal fertilizer dose: {', '.join(basal_products)} into seed furrow at sowing.",
                "schedule_derivation": "DERIVED_STANDARD_SPLIT",
                "explanation_source": "ENGINE"
            })

        if top_urea_ha > 0:
            schedule_events.append({
                "event_type": "application_event",
                "timing_das": 30,
                "das_window": [25, 35],
                "stage": "vegetative_top_dressing",
                "method": "band_placement_or_side_dressing",
                "products": [f"Urea: {round(top_urea_ha * area_ha, 1)} kg"],
                "action": f"Side dress remaining N ({round(top_urea_ha * area_ha, 1)} kg Urea) at 30 DAS with soil moisture.",
                "schedule_derivation": "DERIVED_STANDARD_SPLIT",
                "explanation_source": "ENGINE"
            })

    schedule_events.sort(key=lambda x: x.get("timing_das", 0))

    organic_summary = None
    if crop_organic_entry and mode_clean in ["organic", "integrated"]:
        pkg = crop_organic_entry.get("organic_package", {})
        organic_summary = {
            "fym_tonnes_acre_range": pkg.get("fym_tonnes_acre_range"),
            "derived_fym_tonnes_acre": pkg.get("derived_fym_tonnes_acre"),
            "fym_tonnes_ha_range": pkg.get("fym_tonnes_ha_range"),
            "derived_fym_tonnes_ha": pkg.get("derived_fym_tonnes_ha"),
            "fym_total_tonnes": round(pkg.get("derived_fym_tonnes_ha", 0) * area_ha, 2),
            "seed_treatments": pkg.get("seed_treatments", []),
            "soil_amendments": pkg.get("soil_amendments", []),
            "notice": "Organic management option based on UAS Package of Practices. Does not imply equivalent NPK quantity or identical yield guarantee to chemical RDF."
        }

    advisories = []
    if status_n == "LOW":
        advisories.append(f"Soil N is low ({soil_n} {soil_unit}); RDF increased by +25% (conservative bound).")
    elif status_n == "HIGH":
        advisories.append(f"Soil N is high ({soil_n} {soil_unit}); RDF reduced by -25%.")

    if status_p == "LOW":
        advisories.append(f"Soil P2O5 is low ({soil_p} {soil_unit}); RDF increased by +25% (conservative bound).")
    elif status_p == "HIGH":
        advisories.append(f"Soil P2O5 is high ({soil_p} {soil_unit}); RDF reduced by -25%.")

    if rdf_k_ha == 0.0:
        advisories.append("UAS Dharwad PoP specifies 0 kg/ha K2O requirement for this crop; no MOP required.")
    elif status_k == "LOW":
        advisories.append(f"Soil K2O is low ({soil_k} {soil_unit}); RDF increased by +25% (conservative bound).")
    elif status_k == "HIGH":
        advisories.append(f"Soil K2O is high ({soil_k} {soil_unit}); RDF reduced by -25%.")

    # Optional Chapter 9 Substitution Options
    substitutions = None
    if include_substitutions or available_fertilizer_grades is not None:
        from backend.modules.fertilizer_substitution import generate_fertilizer_substitution_options
        substitutions = generate_fertilizer_substitution_options(
            target_n_kg_ha=adj_n_ha,
            target_p_kg_ha=adj_p_ha,
            target_k_kg_ha=adj_k_ha,
            area_ha=area_ha,
            available_grades=available_fertilizer_grades
        )

    out = {
        "status": "success",
        "mode": mode_clean,
        "crop_id": cid,
        "crop_name": cname,
        "source": source_ref,
        "area_hectares": round(area_ha, 2),
        "area_acres": round(area_ac, 2),
        "rdf": {
            "n_kg_ha": rdf_n_ha,
            "p_kg_ha": rdf_p_ha,
            "k_kg_ha": rdf_k_ha,
            "n_kg_acre": rdf_n_acre,
            "p_kg_acre": rdf_p_acre,
            "k_kg_acre": rdf_k_acre,
        },
        "soil_status": {
            "n": status_n,
            "p": status_p,
            "k": status_k,
        },
        "adjustment_factors": {
            "n": adj_factor_n,
            "p": adj_factor_p,
            "k": adj_factor_k,
            "derivation": "UAS Dharwad PoP p. 285 (+25% conservative bound for Low, -25% for High)"
        },
        "adjusted_requirement": {
            "n_kg_ha": adj_n_ha,
            "p_kg_ha": adj_p_ha,
            "k_kg_ha": adj_k_ha,
        },
        "farmer_scale": {
            "n_kg_acre": adj_n_acre,
            "p_kg_acre": adj_p_acre,
            "k_kg_acre": adj_k_acre,
        },
        "fertilizer_products": {
            "calculation_type": "DERIVED_FROM_UAS_NUTRIENT_REQUIREMENT",
            "urea_kg_ha": round(urea_kg_ha, 2),
            "dap_kg_ha": round(dap_kg_ha, 2),
            "mop_kg_ha": round(mop_kg_ha, 2),
            "urea_kg_acre": round(urea_kg_acre, 2),
            "dap_kg_acre": round(dap_kg_acre, 2),
            "mop_kg_acre": round(mop_kg_acre, 2),
            "urea_total_kg": urea_total_kg,
            "dap_total_kg": dap_total_kg,
            "mop_total_kg": mop_total_kg,
            "urea_bags": urea_bags,
            "dap_bags": dap_bags,
            "mop_bags": mop_bags,
            "urea_bag_weight_kg": 45,
            "dap_bag_weight_kg": 50,
            "mop_bag_weight_kg": 50,
        },
        "application_schedule": schedule_events,
        "organic_management": organic_summary,
        "Urea": round(urea_kg_ha, 2),
        "DAP": round(dap_kg_ha, 2),
        "SSP": 0.0,
        "MOP": round(mop_kg_ha, 2),
        "recommended_p_source": "DAP",
        "Severity_Level": "Optimal" if not ("LOW" in [status_n, status_p, status_k]) else "Moderate Deficit",
        "Reason": " | ".join(advisories) if advisories else "Soil fertility in benchmark medium range. Applying 100% standard RDF.",
        "total_cost_rs": round(urea_total_kg * 6.0 + dap_total_kg * 27.0 + mop_total_kg * 34.0, 2),
    }

    if substitutions is not None:
        out["substitution_options"] = substitutions

    return out
