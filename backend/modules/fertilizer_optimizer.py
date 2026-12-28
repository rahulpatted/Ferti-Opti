"""
⭐ Module 2: Advanced Fertilizer Optimization Engine
backend/modules/fertilizer_optimizer.py

Features:
  1.  Yield-Target-Based Fertilization     — NPK scaled to farmer's target yield
  2.  Micronutrient Intelligence           — Zn, Fe, Mn, S (Gypsum), B (Borax)
  3.  Crop Stage Nutrition Intelligence    — Basal / Vegetative / Flowering / Grain Filling
  4.  Nutrient Timing Intelligence         — stage → primary nutrient mapping
  5.  Nutrient Uptake Intelligence         — expected_n/p/k_uptake estimates
  6.  Nutrient Recovery Intelligence       — recovery rate + loss per nutrient (kg/ha)
  7.  Fertilizer Loss Estimation           — leaching / volatilization / runoff with % losses
  8.  Precision Scheduling Engine          — DAS-anchored per-stage dose schedule
  9.  Smart Advisory Intelligence          — context-aware agronomic messages
  10. Cost Optimization                    — DAP vs SSP cheapest P-source selection
  11. Organic vs Chemical Balance          — FYM, Compost, Biofertilizer support
  12. Fertilizer Efficiency Score          — NUE + composite efficiency score
  13. Environmental Risk Analysis          — over-fertilization, nitrate, degradation
  14. Multi-Factor Fertilizer Scoring      — yield_response + efficiency + cost − env_risk
"""

from backend.config.settings import (
    CROP_REQUIREMENTS,
    FERTILIZER_PRICES,
    CROP_STANDARD_YIELD,
    MICRONUTRIENT_THRESHOLDS,
    CROP_STAGE_NUTRIENT_PRIORITY,
    ORGANIC_SOURCES,
    FERTILIZER_ALTERNATIVES,
    SPLIT_APPLICATION_SCHEDULE,
)
from backend.utils.helpers import get_translated, get_canonical_crop
from backend.utils.validators import validate_soil_inputs, validate_crop
from backend.utils.constants import NUTRIENT_EFFICIENCY
from backend.utils.calculations import calculate_nutrient_deficit
from backend.modules.fertilizer_service_uas import calculate_fertilizer_uas, get_fertilizer_row


# ─────────────────────────────────────────────────────────────────────────────
# Feature 1 — Yield-Target Scaling
# ─────────────────────────────────────────────────────────────────────────────

def _yield_scale_factor(crop: str, target_yield: float) -> float:
    """Returns target_yield / standard_yield. Higher target → more nutrients."""
    standard = CROP_STANDARD_YIELD.get(crop, target_yield)
    return round(target_yield / standard, 3) if standard > 0 else 1.0


# ─────────────────────────────────────────────────────────────────────────────
# Feature 2 — Micronutrient Intelligence (Zn, Fe, Mn, S, B)
# ─────────────────────────────────────────────────────────────────────────────

def _micronutrient_plan(
    soil_zn: float = None,
    soil_fe: float = None,
    soil_mn: float = None,
    soil_s:  float = None,
    soil_b:  float = None,
) -> dict:
    """
    Compares soil micronutrient levels against deficiency thresholds.
    Outputs fertilizer prescriptions for Zn, Fe, Mn, S (Gypsum), B (Borax).

    Micronutrient  → Fertilizer
    ─────────────────────────────
    Zinc (Zn)      → ZnSO4 (Zinc Sulphate)      @ 25 kg/ha
    Iron (Fe)      → FeSO4 (Ferrous Sulphate)    @ 20 kg/ha
    Manganese (Mn) → MnSO4 (Manganese Sulphate)  @ 15 kg/ha
    Sulfur (S)     → Gypsum (CaSO4·2H2O)         @ 40 kg/ha
    Boron (B)      → Borax (Na2B4O7·10H2O)       @ 10 kg/ha
    """
    soil_inputs = {
        'Zn': soil_zn,
        'Fe': soil_fe,
        'Mn': soil_mn,
        'S':  soil_s,
        'B':  soil_b,
    }
    recs = {}
    for nutrient, soil_val in soil_inputs.items():
        if soil_val is None:
            continue
        thresh = MICRONUTRIENT_THRESHOLDS[nutrient]
        if soil_val < thresh['deficient']:
            status = 'Deficient'
            dose   = thresh['dose_kg_ha']
        elif soil_val < thresh['low']:
            status = 'Low'
            dose   = round(thresh['dose_kg_ha'] * 0.5, 1)
        else:
            status = 'Adequate'
            dose   = 0

        recs[nutrient] = {
            'soil_level':  soil_val,
            'unit':        thresh['unit'],
            'status':      status,
            'fertilizer':  thresh['fertilizer'] if dose > 0 else 'None required',
            'dose_kg_ha':  dose,
            'timing':      thresh.get('timing', '—'),
        }
    return recs


# ─────────────────────────────────────────────────────────────────────────────
# Features 3 & 4 — Nutrient Timing Intelligence + Stage Nutrition
# ─────────────────────────────────────────────────────────────────────────────

def _nutrient_timing_intelligence() -> dict:
    """
    Returns the canonical stage → primary nutrient priority mapping.
    Vegetative → N | Flowering → P | Grain Filling → K
    """
    return {
        stage: {
            'days_after_sowing': data['das'],
            'primary_nutrient':  data['primary_nutrient'],
            'rationale':         data['rationale'],
            'application_method': data['application'],
        }
        for stage, data in CROP_STAGE_NUTRIENT_PRIORITY.items()
    }


# ─────────────────────────────────────────────────────────────────────────────
# Feature 5 — Nutrient Uptake Intelligence
# ─────────────────────────────────────────────────────────────────────────────

def _nutrient_uptake_intelligence(
    applied_n: float, applied_p: float, applied_k: float,
    n_eff: float, p_eff: float, k_eff: float,
) -> dict:
    """
    Estimates actual crop uptake from the physically applied nutrients,
    accounting for soil efficiency rates (N 50%, P 30%, K 60%).
    """
    return {
        'expected_n_uptake_kg_ha': round(applied_n * n_eff, 2),
        'expected_p_uptake_kg_ha': round(applied_p * p_eff, 2),
        'expected_k_uptake_kg_ha': round(applied_k * k_eff, 2),
        'n_efficiency_pct':        round(n_eff * 100, 1),
        'p_efficiency_pct':        round(p_eff * 100, 1),
        'k_efficiency_pct':        round(k_eff * 100, 1),
    }


# ─────────────────────────────────────────────────────────────────────────────
# Feature 6 — Nutrient Recovery Intelligence
# ─────────────────────────────────────────────────────────────────────────────

def _nutrient_recovery_intelligence(
    applied_n: float, applied_p: float, applied_k: float,
    n_eff: float, p_eff: float, k_eff: float,
) -> dict:
    """
    Calculates how much of each applied nutrient is recovered (crop uptake)
    vs lost to the environment. Drives fertilizer analytics.
    """
    n_recovered = applied_n * n_eff
    p_recovered = applied_p * p_eff
    k_recovered = applied_k * k_eff

    return {
        'n_recovery_rate_pct': round(n_eff * 100, 1),
        'p_recovery_rate_pct': round(p_eff * 100, 1),
        'k_recovery_rate_pct': round(k_eff * 100, 1),
        'n_recovered_kg_ha':   round(n_recovered, 2),
        'p_recovered_kg_ha':   round(p_recovered, 2),
        'k_recovered_kg_ha':   round(k_recovered, 2),
        'n_lost_kg_ha':        round(applied_n - n_recovered, 2),
        'p_lost_kg_ha':        round(applied_p - p_recovered, 2),
        'k_lost_kg_ha':        round(applied_k - k_recovered, 2),
    }


# ─────────────────────────────────────────────────────────────────────────────
# Feature 7 — Fertilizer Loss Estimation (with % loss)
# ─────────────────────────────────────────────────────────────────────────────

def _nutrient_loss_intelligence(
    rainfall: float, soil_ph: float, temperature: float
) -> dict:
    """
    Estimates leaching, volatilization, and runoff risks with percentage loss
    estimates so callers can compute actual nutrient loss in kg/ha.
    """
    # ── Leaching (N washed below root zone by rain) ──────────────────────────
    if rainfall > 1500:
        leaching_risk = 'Very High';  n_leaching_pct = 30
    elif rainfall > 1200:
        leaching_risk = 'High';       n_leaching_pct = 20
    elif rainfall > 800:
        leaching_risk = 'Medium';     n_leaching_pct = 10
    else:
        leaching_risk = 'Low';        n_leaching_pct = 3

    # ── Volatilization (urea N lost as ammonia gas) ───────────────────────────
    if soil_ph > 7.5 and temperature > 30:
        volatilization_risk = 'High';   n_vol_pct = 20
    elif soil_ph > 7.0 or temperature > 28:
        volatilization_risk = 'Medium'; n_vol_pct = 10
    else:
        volatilization_risk = 'Low';    n_vol_pct = 3

    # ── Runoff (surface nutrient loss in high-rain fields) ────────────────────
    if rainfall > 1200:
        runoff_risk = 'High';   runoff_pct = 15
    elif rainfall > 800:
        runoff_risk = 'Medium'; runoff_pct = 8
    else:
        runoff_risk = 'Low';    runoff_pct = 2

    total_n_loss_pct = min(60, n_leaching_pct + n_vol_pct)

    return {
        'leaching_risk':            leaching_risk,
        'volatilization_risk':      volatilization_risk,
        'runoff_risk':              runoff_risk,
        'n_leaching_loss_pct':      n_leaching_pct,
        'n_volatilization_loss_pct': n_vol_pct,
        'runoff_loss_pct':          runoff_pct,
        'total_estimated_n_loss_pct': total_n_loss_pct,
    }


# ─────────────────────────────────────────────────────────────────────────────
# Feature 8 — Precision Scheduling Engine (DAS-anchored stage schedule)
# ─────────────────────────────────────────────────────────────────────────────

# DAS timing + application notes keyed to SPLIT_APPLICATION_SCHEDULE stage names
_STAGE_META = {
    # Default schedule stages
    'Basal Dose (Sowing)':          {'das': 0,  'priority': 'P + K + ⅓N', 'note': 'Broadcast and incorporate before sowing.'},
    'Vegetative Stage (30 DAS)':    {'das': 30, 'priority': 'Nitrogen (N)', 'note': 'Side-dress urea in rows; avoid leaf contact.'},
    'Flowering Stage (50 DAS)':     {'das': 50, 'priority': 'P + N',        'note': 'Top-dress urea; foliar P if deficient.'},
    'Grain Filling Stage (70 DAS)': {'das': 70, 'priority': 'Potassium (K)', 'note': 'Foliar K spray or soil application.'},
    # Rice
    'Basal Dose (Transplanting)':   {'das': 0,  'priority': 'P + K + ¼N',  'note': 'Apply before transplanting.'},
    'Tillering (21 DAT)':           {'das': 21, 'priority': 'Nitrogen (N)',  'note': 'Top-dress Urea at active tillering.'},
    'Panicle Initiation (45 DAT)':  {'das': 45, 'priority': 'N + K',        'note': 'Critical stage — do not miss.'},
    'Heading Stage (60 DAT)':       {'das': 60, 'priority': 'K (foliar)',    'note': 'Foliar potassium to improve grain quality.'},
    # Sugarcane
    'Basal Dose (Planting)':        {'das': 0,  'priority': 'P + K + ¼N',  'note': 'Apply in furrows at planting.'},
    'Grand Growth (60 DAP)':        {'das': 60, 'priority': 'Nitrogen (N)',  'note': 'Major N top-dressing at rapid growth phase.'},
    'Maturity Phase (120 DAP)':     {'das': 120,'priority': 'N + K',        'note': 'Final dose; avoid excess N near harvest.'},
    # Cotton
    'Squaring Stage (45 DAS)':      {'das': 45, 'priority': 'Nitrogen (N)',  'note': 'N drives square/boll formation.'},
    'Boll Development (75 DAS)':    {'das': 75, 'priority': 'P + K',        'note': 'Improves boll retention and fibre quality.'},
    # Wheat
    'Crown Root (21 DAS)':          {'das': 21, 'priority': 'Nitrogen (N)',  'note': 'First irrigation + N top-dressing.'},
    'Jointing Stage (45 DAS)':      {'das': 45, 'priority': 'Nitrogen (N)',  'note': 'Critical for grain number; split urea here.'},
}


def _precision_scheduling_engine(
    crop: str,
    urea_kg: float, dap_kg: float,
    ssp_kg: float,  mop_kg: float,
) -> dict:
    """
    ⭐ Feature 8 — Precision Scheduling Engine.
    Produces a DAS-anchored, stage-wise dose schedule with nutrient priority
    context for every growth stage specific to the crop.

    Output format:
        {
            "Basal Dose (Sowing)": {
                "Urea_kg_ha": 40,
                "DAP_SSP_kg_ha": 100,
                "MOP_kg_ha": 50,
                "days_after_sowing": 0,
                "primary_nutrient": "P + K + ⅓N",
                "application_note": "Broadcast and incorporate before sowing."
            },
            ...
        }
    """
    template = SPLIT_APPLICATION_SCHEDULE.get(
        crop, SPLIT_APPLICATION_SCHEDULE['default']
    )
    schedule = {}
    for stage, fractions in template.items():
        meta = _STAGE_META.get(stage, {'das': '—', 'priority': 'Mixed', 'note': ''})
        schedule[stage] = {
            'Urea_kg_ha':      round(urea_kg          * fractions['N'], 2),
            'DAP_SSP_kg_ha':   round((dap_kg + ssp_kg) * fractions['P'], 2),
            'MOP_kg_ha':       round(mop_kg            * fractions['K'], 2),
            'days_after_sowing': meta['das'],
            'primary_nutrient':  meta['priority'],
            'application_note':  meta['note'],
            
            # Farmer-scale operational units (kg/acre)
            'urea_kg_acre':    round((urea_kg * fractions['N']) / 2.47105, 2),
            'dap_ssp_kg_acre': round(((dap_kg + ssp_kg) * fractions['P']) / 2.47105, 2),
            'mop_kg_acre':     round((mop_kg * fractions['K']) / 2.47105, 2),

            # Backward compatibility fields to match expectations of app.py and prevent KeyError
            'urea_kg_ha':      round(urea_kg          * fractions['N'], 2),
            'dap_ssp_kg_ha':   round((dap_kg + ssp_kg) * fractions['P'], 2),
            'mop_kg_ha':       round(mop_kg            * fractions['K'], 2),
            'timing':          f"{meta['das']} DAS" if isinstance(meta['das'], int) else str(meta['das']),
            'priority_nutrient': meta['priority'],
            'applied_npk':     {'N': round(urea_kg * fractions['N'] * 0.46 + (dap_kg + ssp_kg) * fractions['P'] * 0.18, 2),
                                'P': round((dap_kg + ssp_kg) * fractions['P'] * 0.46, 2),
                                'K': round(mop_kg * fractions['K'] * 0.60, 2)},
        }
    return schedule


# ─────────────────────────────────────────────────────────────────────────────
# Feature 9 — Smart Advisory Intelligence
# ─────────────────────────────────────────────────────────────────────────────

def _smart_advisory(
    nutrient_loss: dict,
    micronutrients: dict,
    urea: float,
    soil_ph: float,
    dap: float,
    ssp: float,
    rainfall: float,
    organic_recs: list,
) -> list[str]:
    """
    Generates intelligent, context-aware agronomic advisory messages covering:
    - Nitrogen loss risk and split recommendations
    - Micronutrient timing (Zn at basal, B at flowering, etc.)
    - pH-specific fertilizer cautions
    - Organic integration suggestions
    - Runoff and volatilization mitigation
    """
    advisories = []

    # ── Nitrogen loss & split advice ─────────────────────────────────────────
    if nutrient_loss['leaching_risk'] in ('High', 'Very High'):
        advisories.append(
            f"⚠ High nitrogen leaching risk (rainfall {rainfall:.0f} mm, "
            f"estimated {nutrient_loss['n_leaching_loss_pct']}% N loss). "
            f"Split urea into 3–4 smaller applications to reduce leaching losses."
        )
    if nutrient_loss['volatilization_risk'] == 'High':
        advisories.append(
            "⚠ High urea volatilization risk (alkaline pH + high temperature). "
            "Use neem-coated urea or incorporate urea into the soil immediately after application."
        )
    if nutrient_loss['runoff_risk'] == 'High':
        advisories.append(
            "⚠ High surface runoff risk. Apply fertilizers in bands rather than broadcast "
            "to minimise nutrient loss in runoff water."
        )

    # ── Micronutrient advisories (stage-specific timing) ─────────────────────
    for nutrient, info in micronutrients.items():
        if info['status'] == 'Deficient':
            advisories.append(
                f"✅ Apply {info['fertilizer']} @ {info['dose_kg_ha']} kg/ha. "
                f"Timing: {info['timing']}. "
                f"(Soil {nutrient}: {info['soil_level']} {info['unit']} — Deficient)"
            )
        elif info['status'] == 'Low':
            advisories.append(
                f"ℹ {nutrient} is low ({info['soil_level']} {info['unit']}). "
                f"Apply {info['fertilizer']} @ {info['dose_kg_ha']} kg/ha preventively. "
                f"Timing: {info['timing']}."
            )

    # ── Urea split advisory ───────────────────────────────────────────────────
    if urea > 100:
        advisories.append(
            "✅ Split urea into 3 applications: ⅓ at basal (0 DAS), "
            "⅓ at vegetative stage (25–30 DAS), ⅓ at flowering (50 DAS). "
            "Prevents root burn and maximises N use efficiency."
        )
    elif urea > 0:
        advisories.append(
            "✅ Split urea into 2 applications: 50% at basal (0 DAS) "
            "and 50% at vegetative stage (25–30 DAS) as top dressing."
        )

    # ── pH-specific fertilizer cautions ─────────────────────────────────────
    if soil_ph > 8.0:
        if dap > 0:
            advisories.append(
                "⚠ Avoid heavy DAP in alkaline soil (pH > 8.0). Phosphorus becomes "
                "unavailable above pH 8. Prefer SSP or acidify the root zone with Gypsum."
            )
        if urea > 80:
            advisories.append(
                "⚠ In alkaline soil, urea volatilization accelerates rapidly. "
                "Incorporate urea immediately after broadcasting — do not leave on surface."
            )
    if soil_ph < 5.5:
        advisories.append(
            "⚠ Highly acidic soil reduces nutrient availability. "
            "Apply Agricultural Lime @ 1–2 t/ha before fertilization to raise pH above 6.0."
        )

    # ── Sulfur / Boron special notes ─────────────────────────────────────────
    if 'S' in micronutrients and micronutrients['S']['status'] != 'Adequate':
        advisories.append(
            "✅ Apply Gypsum (CaSO4) at basal dose. Sulfur is critical for protein synthesis "
            "in oilseeds and pulses — deficiency causes pale young leaves."
        )
    if 'B' in micronutrients and micronutrients['B']['status'] != 'Adequate':
        advisories.append(
            "✅ Apply Borax @ 10 kg/ha at basal or as 0.2% foliar spray at flowering. "
            "Boron deficiency causes hollow heart in groundnut and poor fruit set in cotton."
        )

    # ── Organic integration ───────────────────────────────────────────────────
    if organic_recs:
        sources = [r['source'].replace('_', ' ') for r in organic_recs[:2]]
        advisories.append(
            f"🌱 Integrate organic inputs ({', '.join(sources)}) to reduce chemical "
            f"fertilizer dependency by 20–30% and improve long-term soil health and water retention."
        )

    return advisories


# ─────────────────────────────────────────────────────────────────────────────
# Feature 10 — Cost Optimization (P source)
# ─────────────────────────────────────────────────────────────────────────────

def _optimize_p_source(deficiency_p: float, p_eff: float) -> dict:
    """Compares DAP vs SSP for delivering phosphorus; selects cheapest per-unit-P."""
    alts = FERTILIZER_ALTERNATIVES['P_source']
    dap_data = alts['DAP']
    ssp_data = alts['SSP']

    dap_needed  = (deficiency_p / p_eff) / dap_data['content'] if deficiency_p > 0 else 0
    ssp_needed  = (deficiency_p / p_eff) / ssp_data['content'] if deficiency_p > 0 else 0
    dap_cost    = dap_needed * dap_data['price_per_kg']
    ssp_cost    = ssp_needed * ssp_data['price_per_kg']
    dap_n_bonus = dap_needed * dap_data['also_n']

    recommended = 'SSP' if (deficiency_p > 0 and ssp_cost < dap_cost) else 'DAP'
    saving = round(dap_cost - ssp_cost, 2) if recommended == 'SSP' else 0.0

    return {
        'recommended_p_source': recommended,
        'dap_kg_ha': round(dap_needed, 2), 'dap_cost_rs': round(dap_cost, 2),
        'ssp_kg_ha': round(ssp_needed, 2), 'ssp_cost_rs': round(ssp_cost, 2),
        'n_bonus_from_dap': round(dap_n_bonus, 2),
        'cost_saving_rs': saving,
    }


# ─────────────────────────────────────────────────────────────────────────────
# Feature 11 — Organic vs Chemical Balance
# ─────────────────────────────────────────────────────────────────────────────

def _organic_recommendations(crop: str) -> list[dict]:
    """Returns applicable organic / biofertilizer options for the crop."""
    recs = []
    for name, data in ORGANIC_SOURCES.items():
        if 'applicable_crops' in data and crop not in data['applicable_crops']:
            continue
        recs.append({'source': name, 'dose_t_ha': data['dose_t_ha'], 'benefit': data['benefit']})
    return recs


# ─────────────────────────────────────────────────────────────────────────────
# Feature 12 — Fertilizer Efficiency Score (NUE)
# ─────────────────────────────────────────────────────────────────────────────

def _fertilizer_efficiency_score(
    urea: float, dap: float, mop: float, ssp: float,
    deficiency_n: float, deficiency_p: float, deficiency_k: float,
    n_eff: float, p_eff: float, k_eff: float,
) -> dict:
    total_n = (urea * 0.46 + dap * 0.18) * n_eff
    total_p = (dap * 0.46 + ssp * 0.16)  * p_eff
    total_k = (mop * 0.60)                * k_eff

    def _nue(applied, deficit):
        if deficit <= 0: return 100.0
        if applied  <= 0: return 0.0
        return round(min(100.0, (deficit / applied) * 100), 1)

    nue_n = _nue(total_n, deficiency_n)
    nue_p = _nue(total_p, deficiency_p)
    nue_k = _nue(total_k, deficiency_k)
    avg   = round((nue_n + nue_p + nue_k) / 3, 1)

    return {
        'nue_nitrogen':   nue_n,
        'nue_phosphorus': nue_p,
        'nue_potassium':  nue_k,
        'average_nue':    avg,
        'fertilizer_efficiency_score': round(min(100, avg * 0.8 + 20), 1),
    }


# ─────────────────────────────────────────────────────────────────────────────
# Feature 13 — Environmental Risk Analysis
# ─────────────────────────────────────────────────────────────────────────────

def _environmental_risk(
    urea: float, dap: float, mop: float, soil_ph: float, rainfall: float
) -> dict:
    advisories = []
    over_fert = False
    nitrate_risk = 'Low'
    deg_risk = 'Low'

    if urea > 150:
        over_fert = True
        advisories.append("Over-fertilization: Urea > 150 kg/ha — root burn & N runoff risk.")
    if dap > 200:
        over_fert = True
        advisories.append("DAP is very high — eutrophication of water bodies risk.")
    if mop > 80:
        advisories.append("Excess MOP can block Ca/Mg uptake — keep below 80 kg/ha.")
    if urea > 100 and rainfall > 1000:
        nitrate_risk = 'High'
        advisories.append("High nitrate leaching risk: heavy rainfall + high urea → groundwater hazard.")
    elif urea > 60 and rainfall > 700:
        nitrate_risk = 'Medium'
    if soil_ph < 5.5 and urea > 80:
        deg_risk = 'High'
        advisories.append("Acidic soil + high urea accelerates acidification — apply lime before urea.")
    elif soil_ph > 8.0 and dap > 100:
        deg_risk = 'Medium'
        advisories.append("Alkaline soil reduces DAP P-availability — consider SSP + acidifying agents.")

    return {
        'over_fertilization': over_fert,
        'nitrate_risk': nitrate_risk,
        'soil_degradation_risk': deg_risk,
        'environmental_advisories': advisories,
    }


# ─────────────────────────────────────────────────────────────────────────────
# Feature 14 — Multi-Factor Fertilizer Scoring
# ─────────────────────────────────────────────────────────────────────────────

def _multi_factor_score(
    efficiency: dict, env_risk: dict,
    cost_saving: float, organic_count: int, yield_scale: float,
) -> dict:
    """
    fertilizer_score = yield_response + efficiency + cost_efficiency
                     + sustainability - environmental_penalty
    """
    yield_pts       = min(100, yield_scale * 60)
    efficiency_pts  = efficiency['fertilizer_efficiency_score'] * 0.30
    cost_pts        = min(20, cost_saving / 10)
    sustain_pts     = min(15, organic_count * 5)

    env_penalty = (20 if env_risk['over_fertilization'] else 0)
    if env_risk['nitrate_risk'] == 'High':    env_penalty += 15
    elif env_risk['nitrate_risk'] == 'Medium': env_penalty += 8
    if env_risk['soil_degradation_risk'] == 'High':   env_penalty += 10
    elif env_risk['soil_degradation_risk'] == 'Medium': env_penalty += 5

    score = round(max(0, min(100, yield_pts + efficiency_pts + cost_pts + sustain_pts - env_penalty)), 1)
    return {
        'fertilizer_score':      score,
        'yield_response_pts':    round(yield_pts, 1),
        'efficiency_pts':        round(efficiency_pts, 1),
        'cost_efficiency_pts':   round(cost_pts, 1),
        'sustainability_pts':    round(sustain_pts, 1),
        'environmental_penalty': env_penalty,
    }


# ─────────────────────────────────────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────────────────────────────────────

def fertilizer_optimizer(
    crop:         str,
    soil_n:       float,
    soil_p:       float,
    soil_k:       float,
    soil_ph:      float,
    # ── New parameters ───────────────────────────────────────────────────────
    target_yield: float = None,   # quintals/ha  (None → standard yield)
    rainfall:     float = 800,    # mm/year      (nutrient loss analysis)
    temperature:  float = 28,     # °C           (volatilization risk)
    soil_zn:      float = None,   # mg/kg        (Zinc)
    soil_fe:      float = None,   # mg/kg        (Iron)
    soil_mn:      float = None,   # mg/kg        (Manganese)
    soil_s:       float = None,   # mg/kg        (Sulfur)
    soil_b:       float = None,   # mg/kg        (Boron)
    lang:         str   = 'en',
    # ── UAS Context Parameters ────────────────────────────────────────────────
    zone:         int   = 3,
    season:       str   = 'kharif',
    water_regime: str   = 'rainfed',
    area_hectares: float = 1.0,
    area_acres:   float = None,
    **kwargs
) -> dict:
    """
    Advanced Fertilizer Optimization Engine with UAS Dharwad Ground-Truth Integration.
    """

    # ── 0. Validation ────────────────────────────────────────────────────────
    validation = validate_soil_inputs(soil_n, soil_p, soil_k, soil_ph, lang)
    if "error" in validation:
        return validation

    crop = crop.lower().strip()
    canonical = get_canonical_crop(crop)
    if not validate_crop(crop) and not validate_crop(canonical):
        return {"error": "Crop not supported for this region."}

    req = CROP_REQUIREMENTS.get(crop) or CROP_REQUIREMENTS.get(canonical, {
        'N': 60, 'P': 30, 'K': 20, 'pH_center': 7.0, 'standard_yield': 20
    })

    # ── UAS Ground-Truth Calculation ─────────────────────────────────────────
    uas_calc = calculate_fertilizer_uas(
        crop_id=crop,
        soil_n=soil_n,
        soil_p=soil_p,
        soil_k=soil_k,
        soil_ph=soil_ph,
        zone=zone,
        season=season,
        water_regime=water_regime,
        area_hectares=area_hectares,
        area_acres=area_acres,
        soil_unit="kg/ha",
        lang=lang,
        include_substitutions=True,
    )

    # ── 1. Yield-Target Scaling ──────────────────────────────────────────────
    standard_yield = CROP_STANDARD_YIELD.get(crop, CROP_STANDARD_YIELD.get(canonical, 20))
    if not target_yield or target_yield <= 0:
        target_yield = standard_yield
    yield_scale = _yield_scale_factor(crop if crop in CROP_STANDARD_YIELD else canonical, target_yield)

    target_n = req['N'] * yield_scale
    target_p = req['P'] * yield_scale
    target_k = req['K'] * yield_scale

    # ── pH Advisory ──────────────────────────────────────────────────────────
    if soil_ph < 5.5:
        ph_recommendation = get_translated("phHighlyAcidic", lang, ph=soil_ph)
    elif soil_ph > 8.0:
        ph_recommendation = get_translated("phHighlyAlkaline", lang, ph=soil_ph)
    else:
        ph_recommendation = get_translated("phOptimal", lang, ph=soil_ph)

    # ── NPK Deficiencies ─────────────────────────────────────────────────────
    deficiency_n = calculate_nutrient_deficit(target_n, soil_n)
    deficiency_p = calculate_nutrient_deficit(target_p, soil_p)
    deficiency_k = calculate_nutrient_deficit(target_k, soil_k)

    total_required = target_n + target_p + target_k
    total_deficit  = deficiency_n + deficiency_p + deficiency_k
    deficit_ratio  = total_deficit / total_required if total_required > 0 else 0

    if deficit_ratio == 0:       severity = "Optimal"
    elif deficit_ratio <= 0.3:   severity = "Mild Deficit"
    elif deficit_ratio <= 0.6:   severity = "Moderate Deficit"
    else:                        severity = "Severe Deficit"

    # ── Efficiency rates ─────────────────────────────────────────────────────
    n_eff = NUTRIENT_EFFICIENCY['N']   # 0.50
    p_eff = NUTRIENT_EFFICIENCY['P']   # 0.30
    k_eff = NUTRIENT_EFFICIENCY['K']   # 0.60

    # ── 10. Cost-Optimised P Source ──────────────────────────────────────────
    p_opt = _optimize_p_source(deficiency_p, p_eff)
    if p_opt['recommended_p_source'] == 'SSP':
        ssp_needed = p_opt['ssp_kg_ha']
        dap_needed = 0.0
        n_from_p   = 0.0
    else:
        dap_needed = p_opt['dap_kg_ha']
        ssp_needed = 0.0
        n_from_p   = dap_needed * 0.18 * n_eff

    remaining_n = max(0, deficiency_n - n_from_p)
    urea_needed = (remaining_n / n_eff) / 0.46 if remaining_n > 0 else 0
    mop_needed  = (deficiency_k / k_eff) / 0.60 if deficiency_k > 0 else 0

    # ── Physical nutrients applied ───────────────────────────────────────────
    applied_n = urea_needed * 0.46 + dap_needed * 0.18
    applied_p = dap_needed * 0.46 + ssp_needed * 0.16
    applied_k = mop_needed * 0.60

    # ── 2. Micronutrient Plan ────────────────────────────────────────────────
    micronutrients = _micronutrient_plan(soil_zn, soil_fe, soil_mn, soil_s, soil_b)

    # ── 4. Nutrient Timing Intelligence ─────────────────────────────────────
    nutrient_timing = _nutrient_timing_intelligence()

    # ── 5. Nutrient Uptake ───────────────────────────────────────────────────
    uptake = _nutrient_uptake_intelligence(applied_n, applied_p, applied_k, n_eff, p_eff, k_eff)

    # ── 6. Nutrient Recovery ─────────────────────────────────────────────────
    recovery = _nutrient_recovery_intelligence(applied_n, applied_p, applied_k, n_eff, p_eff, k_eff)

    # ── 7. Nutrient Loss Estimation ──────────────────────────────────────────
    nutrient_loss = _nutrient_loss_intelligence(rainfall, soil_ph, temperature)

    # ── 3 & 8. Precision Schedule ────────────────────────────────────────────
    precision_schedule = _precision_scheduling_engine(
        crop, urea_needed, dap_needed, ssp_needed, mop_needed
    )

    # ── 11. Organic Recommendations ──────────────────────────────────────────
    organic_recs = _organic_recommendations(crop)

    # ── 12. Efficiency Score ─────────────────────────────────────────────────
    efficiency = _fertilizer_efficiency_score(
        urea_needed, dap_needed, mop_needed, ssp_needed,
        deficiency_n, deficiency_p, deficiency_k, n_eff, p_eff, k_eff
    )

    # ── 13. Environmental Risk ───────────────────────────────────────────────
    env_risk = _environmental_risk(urea_needed, dap_needed, mop_needed, soil_ph, rainfall)

    # ── 9. Smart Advisory ────────────────────────────────────────────────────
    smart_advisory = _smart_advisory(
        nutrient_loss, micronutrients, urea_needed,
        soil_ph, dap_needed, ssp_needed, rainfall, organic_recs
    )

    # ── 14. Multi-Factor Score ───────────────────────────────────────────────
    scoring = _multi_factor_score(
        efficiency, env_risk,
        cost_saving=p_opt['cost_saving_rs'],
        organic_count=len(organic_recs),
        yield_scale=yield_scale,
    )

    # ── Cost totals ──────────────────────────────────────────────────────────
    prices = FERTILIZER_PRICES
    total_cost = round(
        urea_needed * prices['Urea']
        + dap_needed * prices['DAP']
        + ssp_needed * prices['SSP']
        + mop_needed * prices['MOP'], 2
    )

    # ── Legacy reason string (backward-compatible) ────────────────────────────
    reasons = [ph_recommendation]
    rec_p = p_opt['recommended_p_source']

    if deficiency_p > 0:
        if rec_p == 'SSP':
            reasons.append(get_translated("lowPhosphorusReasonSSP", lang,
                                          deficit=round(deficiency_p, 2)))
        else:
            reasons.append(get_translated("lowPhosphorusReasonDAP", lang,
                                          deficit=round(deficiency_p, 2), n_dap=round(p_opt['n_bonus_from_dap'], 2)))
    if remaining_n > 0:
        n_reason_key = "lowNitrogenReasonAfterSSP" if rec_p == 'SSP' else "lowNitrogenReasonAfterDAP"
        reasons.append(get_translated(n_reason_key, lang, deficit=round(remaining_n, 2)))
    elif deficiency_n > 0:
        n_covered_key = "nitrogenCoveredBySSP" if rec_p == 'SSP' else "nitrogenCoveredByDAP"
        reasons.append(get_translated(n_covered_key, lang, deficit=deficiency_n))
    if deficiency_k > 0:
        reasons.append(get_translated("lowPotassiumReason", lang, deficit=deficiency_k))
    if total_deficit == 0:
        reasons.append(get_translated("optimalNPK", lang))
    if urea_needed > 100:
        reasons.append(get_translated("highUreaWarning", lang))
    if mop_needed > 50:
        reasons.append(get_translated("highMopWarning", lang))

    timing_parts = []
    if dap_needed > 0 or ssp_needed > 0 or mop_needed > 0:
        timing_parts.append(get_translated("basalDose", lang, psource=rec_p))
    if urea_needed > 100:
        timing_parts.append(get_translated("splitUreaHigh", lang))
    elif urea_needed > 0:
        timing_parts.append(get_translated("splitUreaNormal", lang))
    timing_str = " ".join(timing_parts) if timing_parts else get_translated("noTimingNeeded", lang)

    # ── Final Report ─────────────────────────────────────────────────────────
    return {
        # ── Backward-compatible keys (app.py / frontend) ──────────────────────
        'Urea':           round(urea_needed, 2),
        'DAP':            round(dap_needed, 2),
        'MOP':            round(mop_needed, 2),
        'SSP':            round(ssp_needed, 2),
        'urea_kg_ha':     round(urea_needed, 2),
        'dap_kg_ha':      round(dap_needed, 2),
        'mop_kg_ha':      round(mop_needed, 2),
        'ssp_kg_ha':      round(ssp_needed, 2),
        'urea_kg_acre':   round(urea_needed / 2.47105, 2),
        'dap_kg_acre':    round(dap_needed / 2.47105, 2),
        'mop_kg_acre':    round(mop_needed / 2.47105, 2),
        'ssp_kg_acre':    round(ssp_needed / 2.47105, 2),
        'Reason':         " ".join(reasons),
        'Timing_Advice':  timing_str,
        'Severity_Level': get_translated(severity, lang),

        # ── Feature 1: Yield-Target Intelligence ──────────────────────────────
        'target_yield_q_ha':   round(target_yield, 1),
        'standard_yield_q_ha': standard_yield,
        'yield_scale_factor':  yield_scale,
        'adjusted_npk':        {'N': round(target_n, 1), 'P': round(target_p, 1), 'K': round(target_k, 1)},

        # ── Feature 2: Micronutrient Plan (Zn, Fe, Mn, S, B) ─────────────────
        'micronutrient_plan': micronutrients,

        # ── Feature 4: Nutrient Timing Intelligence ───────────────────────────
        'nutrient_timing_intelligence': nutrient_timing,

        # ── Feature 5: Nutrient Uptake ────────────────────────────────────────
        'nutrient_uptake': uptake,

        # ── Feature 6: Nutrient Recovery ─────────────────────────────────────
        'nutrient_recovery': recovery,

        # ── Feature 7: Fertilizer Loss Estimation ────────────────────────────
        'nutrient_loss_risk': nutrient_loss,

        # ── Feature 3 & 8: Precision Scheduling (DAS-anchored) ───────────────
        'precision_schedule': precision_schedule,

        # ── Feature 9: Smart Advisory ─────────────────────────────────────────
        'smart_advisory': smart_advisory,

        # ── Feature 10: Cost Optimization ────────────────────────────────────
        'SSP':                      round(ssp_needed, 2),
        'recommended_p_source':     p_opt['recommended_p_source'],
        'p_source_cost_comparison': {
            'DAP': {'kg_ha': p_opt['dap_kg_ha'], 'cost_rs': p_opt['dap_cost_rs']},
            'SSP': {'kg_ha': p_opt['ssp_kg_ha'], 'cost_rs': p_opt['ssp_cost_rs']},
        },
        'cost_saving_rs': p_opt['cost_saving_rs'],
        'total_cost_rs':  total_cost,

        # ── Feature 11: Organic Balance ───────────────────────────────────────
        'organic_recommendations': organic_recs,

        # ── Feature 12: Efficiency ────────────────────────────────────────────
        'efficiency': efficiency,

        # ── Feature 13: Environmental Risk ───────────────────────────────────
        'environmental_risk': env_risk,

        # ── Feature 14: Multi-Factor Scoring ─────────────────────────────────
        'scoring': scoring,

        # ── UAS Dharwad Ground-Truth Integration ─────────────────────────────
        'crop_id':              uas_calc.get('crop_id', crop),
        'crop_name':            uas_calc.get('crop_name', crop.capitalize()),
        'source':               uas_calc.get('source', 'UAS Dharwad PoP 2023'),
        'rdf':                  uas_calc.get('rdf', {}),
        'soil_status':          uas_calc.get('soil_status', {}),
        'adjustment_factors':   uas_calc.get('adjustment_factors', {}),
        'adjusted_requirement': uas_calc.get('adjusted_requirement', {}),
        'farmer_scale':         uas_calc.get('farmer_scale', {}),
        'fertilizer_products':  uas_calc.get('fertilizer_products', {}),
        'substitution_options': uas_calc.get('substitution_options'),
        'uas_fertilizer_plan':  uas_calc,
    }
