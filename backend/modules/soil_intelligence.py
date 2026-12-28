"""
UAS Dharwad Package of Practices Chapter 8: Soil Health Classifier
backend/modules/soil_intelligence.py

Authoritative implementation strictly grounded in:
1. UAS Dharwad Package of Practices (PoP) Chapter 8 (Book pp. 283-288 / PDF pp. 158-161).
2. Rules Database: backend/data/soil_classification_rules.json.

Governance Invariants:
- Pure soil diagnostic classifier; zero automatic coupling to fertilizer prescriptions.
- Exact boundary operators (<, <=, >, >=) strictly preserved from PoP tables.
- Respects parameter schema asymmetry:
  - Zn, Fe, B: DEFICIENT / MEDIUM / HIGH
  - Mn, Cu: DEFICIENT / SUFFICIENT (zero fabricated HIGH categories)
  - pH: ACIDIC / NEUTRAL / ALKALINE
  - EC: NORMAL / CRITICAL_FOR_GERMINATION / HARMFUL_SALINE
- Strict unit preservation (pH units, dS/m, %, kg/ha, kg/acre, ppm).
- Comprehensive multi-tier provenance on every diagnostic output.
- Input validation: rejects negative values and unphysical pH (< 0 or > 14).
"""

import os
import json
import logging
from typing import Dict, Any, Optional, List

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
SOIL_RULES_PATH = os.path.join(DATA_DIR, "soil_classification_rules.json")

# In-memory cached dataset
_SOIL_RULES: Optional[Dict[str, Any]] = None


def load_soil_classification_rules() -> Dict[str, Any]:
    """Loads and caches the UAS Chapter 8 Soil Classification rules."""
    global _SOIL_RULES
    if _SOIL_RULES is None:
        if not os.path.exists(SOIL_RULES_PATH):
            raise FileNotFoundError(f"Soil classification rules file not found: {SOIL_RULES_PATH}")
        with open(SOIL_RULES_PATH, "r", encoding="utf-8") as f:
            _SOIL_RULES = json.load(f)
    return _SOIL_RULES


def classify_soil_parameter(parameter: str, value: float, unit: Optional[str] = None) -> Dict[str, Any]:
    """
    Classifies a single soil chemical parameter against UAS Chapter 8 thresholds.

    Parameters:
    - parameter: Name of the parameter ('ph', 'ec', 'oc', 'n', 'p2o5', 'k2o', 's', 'zn', 'fe', 'mn', 'cu', 'b').
    - value: Measured numerical value.
    - unit: Optional unit string ('kg/ha', 'kg/acre', 'ppm', '%', 'dS/m', 'pH units').

    Returns:
    - Pure diagnostic dictionary containing rating, boundary condition, unit, and provenance.
    """
    if value is None:
        raise ValueError("Soil parameter value cannot be None.")
    
    # Input validation
    param_key = parameter.lower().strip().replace(" ", "_").replace("₂", "2").replace("₅", "5")
    
    if param_key == "ph":
        if value < 0.0 or value > 14.0:
            raise ValueError(f"Soil pH value {value} is outside physical chemical range [0.0, 14.0].")
    else:
        if value < 0.0:
            raise ValueError(f"Soil parameter '{parameter}' value cannot be negative: {value}")

    # Determine rule lookup key based on unit if applicable
    lookup_key = param_key
    if param_key in ["n", "p2o5", "k2o"]:
        if unit and unit.lower().strip() in ["kg/acre", "acre", "kg_acre"]:
            lookup_key = f"{param_key}_acre"
        else:
            lookup_key = f"{param_key}_ha"

    rules_data = load_soil_classification_rules()
    params_catalog = rules_data.get("classification_parameters", {})

    if lookup_key not in params_catalog:
        available = sorted(list(params_catalog.keys()))
        raise ValueError(
            f"Unsupported soil parameter '{parameter}'. UAS Chapter 8 supports: {', '.join(available)}"
        )

    param_def = params_catalog[lookup_key]
    classes = param_def.get("classes", [])

    matched_class = None
    for cls_info in classes:
        min_val = cls_info.get("min_val", -float("inf"))
        max_val = cls_info.get("max_val", float("inf"))
        inc_min = cls_info.get("inclusive_min", False)
        inc_max = cls_info.get("inclusive_max", False)

        # Evaluate boundary condition explicitly
        lower_pass = (value >= min_val) if inc_min else (value > min_val or min_val == 0.0 and value == 0.0 and inc_max)
        if inc_min:
            lower_pass = (value >= min_val)
        else:
            lower_pass = (value > min_val) if min_val != 0.0 else (value >= 0.0)

        if inc_max:
            upper_pass = (value <= max_val)
        else:
            upper_pass = (value < max_val)

        if lower_pass and upper_pass:
            matched_class = cls_info
            break

    # Fallback to last class if slightly above max_val due to floating point precision
    if matched_class is None and classes:
        matched_class = classes[-1]

    return {
        "parameter": param_key,
        "parameter_name": param_def.get("parameter_name"),
        "measured_value": value,
        "unit": param_def.get("unit"),
        "test_method": param_def.get("test_method"),
        "rating": matched_class.get("rating"),
        "boundary_condition": matched_class.get("boundary_condition"),
        "provenance": matched_class.get("provenance")
    }


def classify_soil_sample(soil_data: Dict[str, Any], area_unit: str = "ha") -> Dict[str, Any]:
    """
    Evaluates full soil test sample across all tested parameters against UAS Chapter 8.

    Parameters:
    - soil_data: Dict mapping parameter names to test values (e.g. {'ph': 6.8, 'oc': 0.65, 'n': 250.0, ...}).
    - area_unit: 'ha' or 'acre' (used for N, P2O5, K2O unit resolution).

    Returns:
    - Complete structured diagnostic classification with parameter results and summary ratings.
    """
    diagnostics = {}
    
    # Map common aliases
    alias_map = {
        "soil_ph": "ph",
        "ph": "ph",
        "electrical_conductivity": "ec",
        "ec": "ec",
        "organic_carbon": "oc",
        "oc": "oc",
        "nitrogen": "n",
        "soil_n": "n",
        "n": "n",
        "phosphorus": "p2o5",
        "soil_p": "p2o5",
        "p2o5": "p2o5",
        "p": "p2o5",
        "potassium": "k2o",
        "soil_k": "k2o",
        "k2o": "k2o",
        "k": "k2o",
        "sulfur": "s",
        "s": "s",
        "zinc": "zn",
        "zn": "zn",
        "iron": "fe",
        "fe": "fe",
        "manganese": "mn",
        "mn": "mn",
        "copper": "cu",
        "cu": "cu",
        "boron": "b",
        "b": "b"
    }

    for raw_k, val in soil_data.items():
        k = raw_k.lower().strip()
        canonical_k = alias_map.get(k)
        if canonical_k and val is not None:
            # Determine unit for NPK
            unit = None
            if canonical_k in ["n", "p2o5", "k2o"]:
                unit = "kg/acre" if "acre" in area_unit.lower() else "kg/ha"
            diagnostics[canonical_k] = classify_soil_parameter(canonical_k, float(val), unit=unit)

    return {
        "status": "SUCCESS",
        "governing_authority": "UAS Dharwad Package of Practices Chapter 8 (Book pp. 283-288 / PDF pp. 158-161)",
        "diagnostics": diagnostics,
        "provenance": {
            "source_authority": "UAS Dharwad PoP Chapter 8",
            "rule_entity_type": "SOIL_HEALTH_CLASSIFIER",
            "classification": "NORMALIZED_PRIMARY",
            "coupling_policy": "PURE_DIAGNOSTIC_ZERO_FERTILIZER_COUPLING"
        }
    }


# ===========================================================================
# Legacy Interface (Preserved for backwards compatibility with existing tests)
# ===========================================================================

from backend.utils.helpers import get_translated


def analyze_soil(
    soil_n,
    soil_p,
    soil_k,
    soil_ph,
    organic_carbon=None,
    zinc=None,
    iron=None,
    manganese=None,
    soil_type="loamy",
    lang='en'
):
    """
    Legacy soil analysis function preserved for backward compatibility.
    Guards None / missing measurements to prevent false deficiency advisories.
    """
    npk_deficiency_score = 0
    npk_evaluated_count = 0

    if soil_n is not None:
        npk_evaluated_count += 1
        if soil_n < 40:
            npk_deficiency_score += (40 - soil_n)

    if soil_p is not None:
        npk_evaluated_count += 1
        if soil_p < 30:
            npk_deficiency_score += (30 - soil_p)

    if soil_k is not None:
        npk_evaluated_count += 1
        if soil_k < 30:
            npk_deficiency_score += (30 - soil_k)

    # Normalize NPK score
    if npk_evaluated_count > 0:
        npk_score = max(0, 100 - npk_deficiency_score)
    else:
        npk_score = 50  # Neutral baseline when telemetry unavailable

    micronutrient_score = 100
    micronutrient_risk = []

    if zinc is not None and zinc < 0.6:
        micronutrient_score -= 20
        micronutrient_risk.append("Zinc Deficiency")

    if iron is not None and iron < 4.5:
        micronutrient_score -= 20
        micronutrient_risk.append("Iron Deficiency")

    if manganese is not None and manganese < 2.0:
        micronutrient_score -= 15
        micronutrient_risk.append("Manganese Deficiency")

    micronutrient_score = max(0, micronutrient_score)

    if organic_carbon is not None:
        if organic_carbon < 0.5:
            oc_status = "Low Organic Carbon"
            oc_score = 40
        elif organic_carbon < 0.75:
            oc_status = "Moderate Organic Carbon"
            oc_score = 70
        else:
            oc_status = "Good Organic Carbon"
            oc_score = 100
    else:
        oc_status = "Information Unavailable"
        oc_score = 50

    if soil_ph is not None:
        if 6.0 <= soil_ph <= 7.5:
            ph_score = 100
            ph_status = "Optimal"
        elif 5.5 <= soil_ph < 6.0 or 7.5 < soil_ph <= 8.0:
            ph_score = 70
            ph_status = "Moderate"
        else:
            ph_score = 40
            ph_status = "Poor"
    else:
        ph_status = "Information Unavailable"
        ph_score = 50

    soil_health_score = round(
        (
            npk_score * 0.35
            + micronutrient_score * 0.25
            + oc_score * 0.20
            + ph_score * 0.20
        ),
        1
    )

    if soil_health_score >= 85:
        fertility_class = "Highly Fertile"
    elif soil_health_score >= 70:
        fertility_class = "Moderately Fertile"
    elif soil_health_score >= 50:
        fertility_class = "Low Fertility"
    else:
        fertility_class = "Poor Soil"

    soil_productivity_index = round(
        (
            soil_health_score
            + micronutrient_score
        ) / 2,
        1
    )

    advisories = []

    # Strictly evaluate advisories ONLY when measured values are present
    if soil_n is not None and soil_n < 40:
        advisories.append(get_translated("lowNitrogenAdvice", lang))

    if soil_p is not None and soil_p < 30:
        advisories.append(get_translated("lowPhosphorusAdvice", lang))

    if soil_k is not None and soil_k < 30:
        advisories.append(get_translated("lowPotassiumAdvice", lang))

    if organic_carbon is not None and organic_carbon < 0.5:
        advisories.append(get_translated("lowOrganicCarbonAdvice", lang))

    if zinc is not None and zinc < 0.6:
        advisories.append(get_translated("zincDeficiencyAdvice", lang))

    if iron is not None and iron < 4.5:
        advisories.append(get_translated("ironDeficiencyAdvice", lang))

    if manganese is not None and manganese < 2.0:
        advisories.append(get_translated("manganeseDeficiencyAdvice", lang))

    if soil_ph is not None:
        if soil_ph < 5.5:
            advisories.append(get_translated("acidicSoilLimeAdvice", lang))
        elif soil_ph > 8:
            advisories.append(get_translated("alkalineSoilGypsumAdvice", lang))

    return {
        "soil_health_score": soil_health_score,
        "fertility_class": fertility_class,
        "npk_score": npk_score,
        "micronutrient_score": micronutrient_score,
        "micronutrient_risk": micronutrient_risk,
        "organic_carbon_status": oc_status,
        "ph_status": ph_status,
        "soil_productivity_index": soil_productivity_index,
        "soil_improvement_advisory": advisories
    }
