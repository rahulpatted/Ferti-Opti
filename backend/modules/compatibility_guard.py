"""
UAS Dharwad Package of Practices Chapter 11: Cross-Input Chemical Compatibility Guard
backend/modules/compatibility_guard.py

Authoritative implementation strictly grounded in:
1. UAS Dharwad Package of Practices (PoP) Chapter 11 (Book pp. 305-308 / PDF pp. 169-171).
2. Rule Catalog: backend/data/fertilizer_compatibility_rules.json.

Governance Invariants:
- Standalone shared compatibility guard consumable across fertilizer, weed, and plant protection modules.
- Zero modifications or side-effects on locked Stage 7 Fertilizer Intelligence Engine.
- Explicit interaction categories:
    * fertilizer_blend_incompatibility
    * tank_mix_incompatibility
    * seed_treatment_incompatibility
- Strict status actions:
    * BLOCK_DIRECT_MIX
    * APPLICATION_SEQUENCE_SEPARATION
    * NOT_COVERED_BY_UAS_RULES (unlisted pairs are explicitly labeled unverified, NEVER assumed compatible)
- Preserves full UAS Dharwad PoP provenance (source document, chapter, book page, pdf page, Kannada excerpt).
- Respects directional vs symmetric interaction semantics (fertilizer blends are symmetric; seed treatment sequencing is directional).
"""

import os
import json
import logging
from typing import Dict, Any, List, Optional, Set, Tuple

logger = logging.getLogger(__name__)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
COMPATIBILITY_RULES_PATH = os.path.join(DATA_DIR, "fertilizer_compatibility_rules.json")

# In-memory cached dataset
_COMPATIBILITY_RULES: Optional[Dict[str, Any]] = None


def load_compatibility_rules() -> Dict[str, Any]:
    """Loads and caches the UAS Chapter 11 chemical compatibility matrix."""
    global _COMPATIBILITY_RULES
    if _COMPATIBILITY_RULES is None:
        if not os.path.exists(COMPATIBILITY_RULES_PATH):
            raise FileNotFoundError(f"Compatibility rules file not found: {COMPATIBILITY_RULES_PATH}")
        with open(COMPATIBILITY_RULES_PATH, "r", encoding="utf-8") as f:
            _COMPATIBILITY_RULES = json.load(f)
    return _COMPATIBILITY_RULES


def _normalize_name(name: str) -> str:
    """Normalizes substance name for case-insensitive lookup."""
    return name.strip().lower().replace(" ", "").replace("-", "").replace("_", "")


def _match_substance(target: str, reference: Any) -> bool:
    """Checks if target string matches a single reference string or a list of reference strings."""
    norm_target = _normalize_name(target)
    if isinstance(reference, str):
        norm_ref = _normalize_name(reference)
        return norm_target == norm_ref or norm_ref in norm_target or norm_target in norm_ref
    elif isinstance(reference, list):
        return any(_match_substance(target, ref) for ref in reference)
    return False


def evaluate_pairwise_compatibility(substance_a: str, substance_b: str) -> Dict[str, Any]:
    """
    Evaluates compatibility between two agricultural inputs under UAS Chapter 11.

    Parameters:
    - substance_a: Name of first input (e.g. 'ZnSO4', 'DAP', 'Rhizobium', '19:19:19').
    - substance_b: Name of second input (e.g. 'DAP', 'Calcium Nitrate', 'Thiram').

    Returns:
    - Structured compatibility verdict with action, consequence, remedy, and provenance.
    """
    if not substance_a or not substance_b:
        raise ValueError("Both substance names must be non-empty strings.")
    
    if _normalize_name(substance_a) == _normalize_name(substance_b):
        return {
            "status": "IDENTICAL_SUBSTANCE",
            "action": "PERMITTED_HOMOGENEOUS",
            "substance_a": substance_a,
            "substance_b": substance_b,
            "provenance": {
                "classification": "ENGINE_IDENTITY_RULE"
            }
        }

    rules_data = load_compatibility_rules()
    prohibitions = rules_data.get("prohibited_interactions", [])

    for rule in prohibitions:
        sub_a_ref = rule.get("substance_a")
        sub_b_ref = rule.get("substance_b")
        interaction_type = rule.get("interaction_type", "")

        # Check direct match: A in sub_a_ref and B in sub_b_ref
        direct_match = _match_substance(substance_a, sub_a_ref) and _match_substance(substance_b, sub_b_ref)

        # Check reverse match (symmetric for blend and tank mix)
        is_symmetric = interaction_type in ["fertilizer_blend_incompatibility", "tank_mix_incompatibility"]
        reverse_match = is_symmetric and (_match_substance(substance_b, sub_a_ref) and _match_substance(substance_a, sub_b_ref))

        # Check directional seed treatment reverse match
        directional_reverse = (not is_symmetric) and (_match_substance(substance_b, sub_a_ref) and _match_substance(substance_a, sub_b_ref))

        if direct_match or reverse_match or directional_reverse:
            matched_a = substance_a if (direct_match or not directional_reverse) else substance_b
            matched_b = substance_b if (direct_match or not directional_reverse) else substance_a
            
            return {
                "status": "INCOMPATIBLE_INTERACTION_FOUND",
                "interaction_id": rule.get("interaction_id"),
                "interaction_type": rule.get("interaction_type"),
                "substance_a": matched_a,
                "substance_b": matched_b,
                "action": rule.get("action"),
                "is_symmetric": is_symmetric,
                "provenance": rule.get("provenance"),
                "engine_metadata": rule.get("engine_metadata")
            }

    # Governance Invariant: Absence of rule does NOT mean "UAS approved compatible"
    return {
        "status": "NOT_COVERED_BY_UAS_RULES",
        "action": "UNKNOWN_CONSULT_AGRONOMIST",
        "substance_a": substance_a,
        "substance_b": substance_b,
        "governance_note": "No explicit UAS Dharwad Chapter 11 prohibition found for this substance pair. Absence of a rule does NOT imply verified compatibility.",
        "provenance": {
            "source_authority": "UAS Dharwad PoP Chapter 11",
            "classification": "ABSENCE_OF_RULE"
        }
    }


def validate_input_mix(substances: List[str]) -> Dict[str, Any]:
    """
    Evaluates a candidate multi-input blend, tank-mix, or seed treatment package.

    Parameters:
    - substances: List of substance names to be mixed or applied together.

    Returns:
    - Comprehensive compatibility report with all detected prohibitions, warnings, and unverified pairs.
    """
    if not substances:
        raise ValueError("Substances list cannot be empty.")
    
    # Remove empty/whitespace strings while preserving order
    clean_subs = [s.strip() for s in substances if s and s.strip()]
    if not clean_subs:
        raise ValueError("Substances list contains no valid substance names.")

    if len(clean_subs) == 1:
        return {
            "status": "SINGLE_INPUT_VALID",
            "total_substances": 1,
            "prohibitions_found": 0,
            "prohibited_interactions": [],
            "unverified_pairs": [],
            "verdict": "PERMITTED_SINGLE_INPUT"
        }

    prohibitions = []
    unverified = []
    checked_pairs: Set[Tuple[str, str]] = set()

    for i in range(len(clean_subs)):
        for j in range(i + 1, len(clean_subs)):
            sub_a = clean_subs[i]
            sub_b = clean_subs[j]
            
            # Avoid duplicate pair evaluations
            pair_key = tuple(sorted([_normalize_name(sub_a), _normalize_name(sub_b)]))
            if pair_key in checked_pairs:
                continue
            checked_pairs.add(pair_key)

            eval_res = evaluate_pairwise_compatibility(sub_a, sub_b)
            
            if eval_res["status"] == "INCOMPATIBLE_INTERACTION_FOUND":
                prohibitions.append(eval_res)
            elif eval_res["status"] == "NOT_COVERED_BY_UAS_RULES":
                unverified.append(eval_res)

    has_hard_block = any(p.get("action") == "BLOCK_DIRECT_MIX" for p in prohibitions)
    has_sequence_req = any(p.get("action") == "APPLICATION_SEQUENCE_SEPARATION" for p in prohibitions)

    if has_hard_block:
        verdict = "BLOCK_DIRECT_MIX"
    elif has_sequence_req:
        verdict = "APPLICATION_SEQUENCE_SEPARATION_REQUIRED"
    elif prohibitions:
        verdict = "CAUTION_PROHIBITED_INTERACTION"
    elif unverified:
        verdict = "NO_UAS_PROHIBITION_RECORDED"
    else:
        verdict = "PERMITTED"

    return {
        "status": "SUCCESS",
        "governing_authority": "UAS Dharwad Package of Practices Chapter 11 (Book pp. 305-308 / PDF pp. 169-171)",
        "total_substances_evaluated": len(clean_subs),
        "total_pairs_checked": len(checked_pairs),
        "prohibitions_count": len(prohibitions),
        "prohibitions": prohibitions,
        "unverified_pairs_count": len(unverified),
        "unverified_pairs": unverified,
        "verdict": verdict,
        "provenance": {
            "source_authority": "UAS Dharwad PoP Chapter 11",
            "rule_entity_type": "CHEMICAL_COMPATIBILITY_GUARD",
            "classification": "NORMALIZED_PRIMARY"
        }
    }
