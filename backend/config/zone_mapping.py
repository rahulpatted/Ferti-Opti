"""
Centralized Agro-Climatic Zone Mapping
backend/config/zone_mapping.py

Maps District + Taluk to official Karnataka Agro-Climatic Zones.
Zone determination is backend-only and not chosen manually by the farmer.
"""

from typing import Optional, Dict, Any

# Centralized District -> Taluk -> Agro-Climatic Zone Mapping
# Gadag District:
# - Shirahatti, Lakshmeshwar: Zone 8 (Northern Transition Zone)
# - Gadag, Ron, Mundargi, Nargund, Gajendragad: Zone 3 (Northern Dry Zone)
TALUK_ZONE_MAPPING: Dict[str, Dict[str, int]] = {
    "gadag": {
        "shirahatti": 8,
        "lakshmeshwar": 8,
        "gadag": 3,
        "ron": 3,
        "mundargi": 3,
        "nargund": 3,
        "gajendragad": 3
    }
}

# Metadata descriptions for zones
ZONE_INFO: Dict[int, Dict[str, Any]] = {
    3: {
        "zone_number": 3,
        "name_en": "Northern Dry Zone",
        "name_kn": "ಉತ್ತರ ಒಣ ವಲಯ",
        "rainfall_range_mm": (450, 750),
        "primary_soil": "Deep Black / Medium Black",
    },
    8: {
        "zone_number": 8,
        "name_en": "Northern Transition Zone",
        "name_kn": "ಉತ್ತರ ಸಂಕ್ರಮಣ ವಲಯ",
        "rainfall_range_mm": (650, 950),
        "primary_soil": "Medium Black / Red Loamy",
    }
}


def get_taluk_zone(district: str, taluk: str) -> Optional[int]:
    """
    Resolves the official Agro-Climatic Zone for a given district and taluk.
    
    Args:
        district (str): District name (e.g., 'Gadag')
        taluk (str): Taluk name (e.g., 'Shirahatti')
        
    Returns:
        Optional[int]: The zone number (e.g., 8 for Shirahatti, 3 for Gadag), or None if unmapped.
    """
    if not district or not taluk:
        return None
        
    dist_key = district.strip().lower()
    taluk_key = taluk.strip().lower()
    
    district_taluks = TALUK_ZONE_MAPPING.get(dist_key)
    if district_taluks:
        return district_taluks.get(taluk_key)
        
    return None
