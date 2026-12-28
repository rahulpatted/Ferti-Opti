"""
Helper utilities for translations and localization
"""

from backend.config.settings import LANG_DICTS


def get_translated(key, lang='en', **kwargs):
    """
    Get translated text for a given key and language
    
    Args:
        key: Translation key
        lang: Language code ('en', 'hi', 'kn')
        **kwargs: Format parameters for placeholders
        
    Returns:
        Translated string
    """
    dic = LANG_DICTS.get(lang, LANG_DICTS['en'])
    val = dic.get(key, LANG_DICTS['en'].get(key, key))
    if kwargs:
        return val.format(**kwargs)
    return val


def get_localized_crop(crop, lang='en'):
    """
    Get localized crop name
    
    Args:
        crop: Crop name in English
        lang: Language code
        
    Returns:
        Translated crop name
    """
    crop_key = crop.lower().replace(' ', '_')
    canonical = CANONICAL_CROP_MAP.get(crop_key, crop_key)
    res = get_translated(crop_key, lang)
    if res == crop_key:
        return get_translated(canonical, lang)
    return res


CANONICAL_CROP_MAP = {
    'cotton_bt_irrigated': 'cotton',
    'cotton_rainfed': 'cotton',
    'groundnut_rainfed': 'groundnut',
    'groundnut_summer': 'groundnut',
    'rabi_jowar': 'jowar',
    'kharif_jowar': 'jowar',
    'maize_irrigated': 'maize',
    'maize_rainfed': 'maize',
    'sunflower_rabi': 'sunflower',
    'wheat_irrigated': 'wheat',
    'wheat_rainfed': 'wheat',
    'red_gram': 'toor_dal',
    'pigeonpea': 'toor_dal',
    'chilli_byadgi': 'chilli',
    'moong': 'green_gram',
    'chickpea': 'bengal_gram',
}


def get_canonical_crop(crop: str) -> str:
    """
    Resolves specific regional/PoP crop IDs to base canonical crop names.
    """
    if not crop:
        return 'jowar'
    clean = str(crop).lower().strip().replace(' ', '_')
    return CANONICAL_CROP_MAP.get(clean, clean)

