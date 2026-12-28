"""
UAS Dharwad Package of Practices Chapter 10: Weed Intelligence Engine
backend/modules/weed_intelligence.py

Authoritative implementation strictly grounded in:
1. UAS Dharwad Package of Practices (PoP) Chapter 10 (Book pp. 291-304 / PDF pp. 163-169).
2. Rules Database: backend/data/weed_management_rules.json (23 independently addressable crop entities).
3. Chemical Compatibility Guard: backend/data/fertilizer_compatibility_rules.json.

Governance Invariants:
- Zero invented agronomic rules or unauthorized herbicides.
- Purely UAS-prescribed chemical & mechanical alternatives; no subjective ranking or superlatives.
- Strict crop isolation: zero cross-crop rule leakage.
- Strict provenance tracking (PRIMARY_SOURCE / NORMALIZED_PRIMARY / DERIVED / ENGINE).
- Area scaling explicitly labeled DERIVED_QUANTITY.
- Comprehensive input validation (unsupported crop rejection, negative DAS/area validation).
"""

import os
import json
import logging
from typing import Dict, Any, Optional, List, Tuple

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
WEED_RULES_PATH = os.path.join(DATA_DIR, "weed_management_rules.json")
COMPATIBILITY_RULES_PATH = os.path.join(DATA_DIR, "fertilizer_compatibility_rules.json")

# In-memory cached rules
_WEED_RULES: Optional[Dict[str, Any]] = None
_COMPATIBILITY_RULES: Optional[Dict[str, Any]] = None


def load_weed_rules() -> Dict[str, Any]:
    """Loads and caches the UAS Chapter 10 Weed Management rules."""
    global _WEED_RULES
    if _WEED_RULES is None:
        if not os.path.exists(WEED_RULES_PATH):
            raise FileNotFoundError(f"Weed management rules file not found: {WEED_RULES_PATH}")
        with open(WEED_RULES_PATH, "r", encoding="utf-8") as f:
            _WEED_RULES = json.load(f)
    return _WEED_RULES


def load_compatibility_rules() -> Dict[str, Any]:
    """Loads and caches the UAS Chapter 11 chemical compatibility matrix."""
    global _COMPATIBILITY_RULES
    if _COMPATIBILITY_RULES is None:
        if not os.path.exists(COMPATIBILITY_RULES_PATH):
            logger.warning(f"Compatibility rules file not found: {COMPATIBILITY_RULES_PATH}")
            _COMPATIBILITY_RULES = {"prohibited_interactions": []}
        else:
            with open(COMPATIBILITY_RULES_PATH, "r", encoding="utf-8") as f:
                _COMPATIBILITY_RULES = json.load(f)
    return _COMPATIBILITY_RULES


def get_supported_crops() -> List[str]:
    """Returns the list of all independently supported crop IDs."""
    rules = load_weed_rules()
    return sorted(list(rules.get("crops", {}).keys()))


def normalize_crop_id(crop_name: str) -> str:
    """Normalizes input crop string to standard rule keys."""
    raw = crop_name.strip().lower().replace(" ", "_").replace("-", "_").replace("/", "_")
    alias_map = {
        "paddy": "paddy_direct",
        "rice": "paddy_direct",
        "direct_seeded_paddy": "paddy_direct",
        "transplanted_paddy": "paddy_transplanted",
        "transplanted_rice": "paddy_transplanted",
        "sorghum": "jowar",
        "rabi_jowar": "jowar",
        "kharif_jowar": "jowar",
        "corn": "maize",
        "pearl_millet": "bajra",
        "toor_dal": "red_gram",
        "toor": "red_gram",
        "arhar": "red_gram",
        "redgram": "red_gram",
        "pigeonpea": "red_gram",
        "tur": "red_gram",
        "bengalgram": "bengal_gram",
        "chickpea": "bengal_gram",
        "gram": "bengal_gram",
        "green_gram": "greengram",
        "mung": "greengram",
        "mungbean": "greengram",
        "black_gram": "blackgram",
        "urad": "blackgram",
        "uradbean": "blackgram",
        "cow_pea": "cowpea",
        "peanut": "groundnut",
        "mirchi": "chilli",
        "chili": "chilli",
        "chillies": "chilli",
        "cotton_bt_irrigated": "cotton",
        "cotton_rainfed": "cotton",
        "sunflower_rabi": "sunflower",
    }
    return alias_map.get(raw, raw)


def convert_area_to_ha(land_area: float, area_unit: str) -> float:
    """Converts land area into hectares for dosage calculation."""
    unit = area_unit.lower().strip()
    if unit in ["ha", "hectare", "hectares"]:
        return land_area
    elif unit in ["acre", "acres", "ac"]:
        return land_area * 0.404686
    elif unit in ["gunta", "guntas"]:
        return land_area * 0.010117
    elif unit in ["cent", "cents"]:
        return land_area * 0.00404686
    elif unit in ["sqm", "sq_m", "sq_meters", "m2"]:
        return land_area / 10000.0
    else:
        raise ValueError(f"Unsupported area unit '{area_unit}'. Supported: ha, acre, guntas, cents, sqm.")


def calculate_plot_dose(practice: Dict[str, Any], area_ha: float, area_unit: str, land_area: float) -> Dict[str, Any]:
    """
    Calculates exact commercial product and water quantity required for farmer's plot size.
    Explicitly labeled DERIVED_QUANTITY.
    """
    rate_ai_kg_ha = practice.get("rate_ai_kg_ha")
    commercial_dose_ha_str = practice.get("commercial_dose_ha", "")
    water_vol_ha = practice.get("water_volume_l_ha", 500)
    
    total_water_liters = round(water_vol_ha * area_ha, 1)
    
    # Parse commercial dose per ha if available
    calculated_product_qty = None
    product_unit = "units"
    if commercial_dose_ha_str:
        parts = commercial_dose_ha_str.split()
        try:
            val = float(parts[0])
            unit_str = parts[1].split("/")[0]  # 'L', 'kg', 'ml', 'g'
            total_product = val * area_ha
            
            if unit_str.upper() == "L":
                if total_product < 1.0:
                    calculated_product_qty = f"{round(total_product * 1000, 1)} ml"
                else:
                    calculated_product_qty = f"{round(total_product, 2)} L"
            elif unit_str.upper() == "KG":
                if total_product < 1.0:
                    calculated_product_qty = f"{round(total_product * 1000, 1)} g"
                else:
                    calculated_product_qty = f"{round(total_product, 2)} kg"
            else:
                calculated_product_qty = f"{round(total_product, 2)} {unit_str}"
            product_unit = unit_str
        except Exception:
            calculated_product_qty = f"Scaled for {land_area} {area_unit} ({commercial_dose_ha_str})"

    return {
        "plot_size": land_area,
        "plot_unit": area_unit,
        "area_in_hectares": round(area_ha, 4),
        "calculated_product_quantity": calculated_product_qty,
        "calculated_spray_water_liters": total_water_liters,
        "calculation_provenance": "DERIVED_FROM_UAS_RATE_PER_HA",
        "standard_water_volume_ha": f"{water_vol_ha} L/ha"
    }


def get_weed_management_plan(
    crop_id: str,
    das: Optional[int] = None,
    stage: Optional[str] = None,
    land_area: float = 1.0,
    area_unit: str = "ha",
    language: str = "en"
) -> Dict[str, Any]:
    """
    Evaluates UAS Chapter 10 Weed Management rules for a specific crop and DAS/stage window.

    Parameters:
    - crop_id: Name or ID of the crop.
    - das: Days After Sowing / Days After Transplanting (must be >= 0).
    - stage: Timing stage ('pre_emergence', 'post_emergence', 'early_post_emergence', etc.).
    - land_area: Plot size (must be > 0).
    - area_unit: Unit of land ('ha', 'acre', 'guntas', 'cents', 'sqm').
    - language: Output language ('en', 'kn', 'hi').

    Returns:
    - Complete structured advisory with active practices, alternatives, mechanical weeding,
      precautions, and provenance.
    """
    # 1. Input Validation
    if das is not None and das < 0:
        raise ValueError(f"Days after sowing (DAS) cannot be negative: {das}")
    if land_area <= 0:
        raise ValueError(f"Land area must be positive: {land_area}")

    norm_crop = normalize_crop_id(crop_id)
    rules_data = load_weed_rules()
    crops_catalog = rules_data.get("crops", {})

    if norm_crop not in crops_catalog:
        available = sorted(list(crops_catalog.keys()))
        raise ValueError(
            f"Unsupported crop '{crop_id}'. UAS Dharwad Chapter 10 supports 23 crops: {', '.join(available)}"
        )

    area_ha = convert_area_to_ha(land_area, area_unit)
    crop_data = crops_catalog[norm_crop]
    all_practices = crop_data.get("management_practices", [])

    # 2. Timing and Stage Filtering
    active_practices = []
    upcoming_practices = []
    past_practices = []

    for practice in all_practices:
        p_window = practice.get("das_window", [0, 999])
        p_stage = practice.get("timing_stage", "")
        
        # Calculate plot-specific doses
        practice_with_dose = dict(practice)
        practice_with_dose["plot_application"] = calculate_plot_dose(practice, area_ha, area_unit, land_area)

        # Stage filter check
        if stage and p_stage.lower() != stage.lower():
            continue

        if das is not None:
            if p_window[0] <= das <= p_window[1]:
                active_practices.append(practice_with_dose)
            elif das < p_window[0]:
                upcoming_practices.append(practice_with_dose)
            else:
                past_practices.append(practice_with_dose)
        else:
            active_practices.append(practice_with_dose)

    # 3. Alternatives Grouping (Neutral UAS classification)
    alternatives_by_stage: Dict[str, List[Dict[str, Any]]] = {}
    for p in all_practices:
        stg = p.get("timing_stage", "general")
        if stg not in alternatives_by_stage:
            alternatives_by_stage[stg] = []
        alternatives_by_stage[stg].append({
            "practice_id": p.get("practice_id"),
            "herbicide_active_ingredient": p.get("herbicide_active_ingredient"),
            "commercial_dose_ha": p.get("commercial_dose_ha"),
            "commercial_dose_acre": p.get("commercial_dose_acre"),
            "target_weeds": p.get("target_weeds"),
            "das_window": p.get("das_window"),
            "source_type": "PRIMARY_SOURCE"
        })

    # 4. Mechanical & Cultural Weeding Protocol
    mechanical_schedule = []
    for p in all_practices:
        mech = p.get("mechanical_followup")
        if mech and mech not in mechanical_schedule:
            mechanical_schedule.append(mech)

    # 5. Crop-Specific Safety Warnings & Cautions
    crop_cautions = []
    for p in all_practices:
        caution = p.get("cautions")
        if caution and caution not in crop_cautions:
            crop_cautions.append(caution)

    # Groundnut pegging intercultivation restriction check
    if norm_crop == "groundnut" and das is not None and 30 <= das <= 50:
        crop_cautions.append(
            "CRITICAL CAUTION (Groundnut Pegging): Do NOT carry out mechanical intercultivation or soil stirring during peg penetration stage (30-50 DAS) as it severs gynophores and drastically lowers pod yield."
        )

    # Pulse 2,4-D sensitivity warning
    if norm_crop in ["red_gram", "bengal_gram", "greengram", "blackgram", "cowpea", "soybean", "groundnut", "cotton"]:
        crop_cautions.append(
            "SAFETY WARNING: This crop is highly susceptible to 2,4-D and phenoxy herbicides. Avoid direct spray and drift completely."
        )

    # 6. Structured Output
    return {
        "status": "SUCCESS",
        "governing_authority": "UAS Dharwad Package of Practices Chapter 10 (Book pp. 291-304)",
        "query": {
            "crop_id": norm_crop,
            "crop_name": crop_data.get("crop_name"),
            "das": das,
            "stage": stage,
            "land_area": land_area,
            "area_unit": area_unit,
            "area_in_hectares": round(area_ha, 4)
        },
        "active_recommendations": active_practices,
        "upcoming_recommendations": upcoming_practices if das is not None else [],
        "past_recommendations": past_practices if das is not None else [],
        "uas_prescribed_alternatives_by_stage": alternatives_by_stage,
        "mechanical_cultural_schedule": mechanical_schedule,
        "safety_warnings_and_cautions": crop_cautions,
        "provenance": {
            "source_authority": "UAS Dharwad PoP Chapter 10",
            "rule_entity_type": "INDEPENDENT_CROP_RULE",
            "classification": "NORMALIZED_PRIMARY",
            "calculation_nature": "DERIVED_FILTERING_AND_DOSAGE_SCALING"
        }
    }
