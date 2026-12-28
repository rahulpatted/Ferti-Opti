"""
Soil Data Service & Repository
backend/modules/soil_service.py

Source of truth for soil test dataset lookups and taluk-level soil profiles.
Supports Gadag district dataset and centralized zone mappings.
"""

import os
import json
import logging
from typing import Dict, List, Optional, Any
from backend.config.zone_mapping import get_taluk_zone

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
TALUK_SOIL_JSON = os.path.join(DATA_DIR, "gadag_taluk_soil.json")
FULL_DATASET_CSV = os.path.join(DATA_DIR, "gadag_soil_dataset.csv")

# In-memory cache for fast lookups
_TALUK_SOIL_CACHE: Optional[Dict[str, Dict[str, Any]]] = None


def _load_taluk_soil_data() -> Dict[str, Dict[str, Any]]:
    """Loads and caches the taluk soil profiles from the dataset JSON."""
    global _TALUK_SOIL_CACHE
    if _TALUK_SOIL_CACHE is not None:
        return _TALUK_SOIL_CACHE

    if os.path.exists(TALUK_SOIL_JSON):
        try:
            with open(TALUK_SOIL_JSON, "r", encoding="utf-8") as f:
                _TALUK_SOIL_CACHE = json.load(f)
                logger.info(f"Loaded {len(_TALUK_SOIL_CACHE)} taluk soil profiles from {TALUK_SOIL_JSON}")
                return _TALUK_SOIL_CACHE
        except Exception as e:
            logger.error(f"Error loading {TALUK_SOIL_JSON}: {e}")

    _TALUK_SOIL_CACHE = {}
    return _TALUK_SOIL_CACHE


def get_available_taluks(district: str = "gadag") -> List[str]:
    """
    Returns the list of available taluks for a given district from the dataset.
    
    Args:
        district (str): District name (e.g., 'gadag')
        
    Returns:
        List[str]: List of canonical taluk names (e.g., ['Gadag', 'Gajendragad', 'Lakshmeshwar', ...])
    """
    if not district or district.strip().lower() != "gadag":
        # Project currently focuses strictly on Gadag district soil dataset
        return []

    data = _load_taluk_soil_data()
    # Return sorted list of display taluk names
    return sorted([item["taluk"] for item in data.values()])


def get_taluk_soil_profile(district: str, taluk: str) -> Optional[Dict[str, Any]]:
    """
    Looks up official baseline soil test metrics (N, P, K, pH, EC, OC) and zone for a taluk.
    
    Args:
        district (str): District name (e.g., 'Gadag')
        taluk (str): Taluk name (e.g., 'Shirahatti')
        
    Returns:
        Optional[Dict[str, Any]]: Soil profile dict with units, or None if taluk not found.
    """
    if not district or not taluk:
        return None

    dist_key = district.strip().lower()
    if dist_key != "gadag":
        # Do not guess or fabricate data for unsupported districts
        return None

    taluk_key = taluk.strip().lower()
    data = _load_taluk_soil_data()

    profile = data.get(taluk_key)
    if not profile:
        return None

    # Derive agro-climatic zone automatically
    zone = get_taluk_zone(dist_key, taluk_key)

    return {
        "district": "Gadag",
        "taluk": profile["taluk"],
        "zone": zone,
        "ph": profile["ph"],
        "ec": profile["ec"],          # dS/m
        "oc": profile["oc"],          # %
        "n_kg_acre": profile["n_kg_acre"],
        "p_kg_acre": profile["p_kg_acre"],
        "k_kg_acre": profile["k_kg_acre"],
        "n_kg_ha": profile.get("n_kg_ha", round(profile["n_kg_acre"] * 2.47105, 2)),
        "p_kg_ha": profile.get("p_kg_ha", round(profile["p_kg_acre"] * 2.47105, 2)),
        "k_kg_ha": profile.get("k_kg_ha", round(profile["k_kg_acre"] * 2.47105, 2)),
    }
