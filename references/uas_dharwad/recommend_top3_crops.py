"""
Differentiated Crop Suitability & Soil-Test-Based Fertilizer Advisor
Based on UAS Dharwad Package of Practices (PoP) 2023 Guidelines.

Architecture:
1. Hard Filtering: Zone + Season + Irrigation Regime
2. Continuous Scoring (0-100%):
   - pH Optimality Curve (how close to ideal center)
   - Salinity Margin (EC safe distance)
   - Soil Texture Compatibility
   - Drought / Water Stress Resilience
3. Separate Fertilizer Step:
   - Evaluates Farmer Soil Test (N, P, K, OC)
   - Applies UAS +/-25% Adjustment
   - Generates exact Bag Plan (Urea, DAP, MOP)
"""

import os
import sys
import pandas as pd

sys.stdout.reconfigure(encoding='utf-8')

SUITABILITY_CSV = "d:/Majorproject/backend/data/crop_suitability.csv"
FERTILIZER_CSV = "d:/Majorproject/backend/data/fertilizer_requirements.csv"

def classify_soil_test(val: float, nutrient: str, unit: str = "kg/acre") -> str:
    """Classifies soil test value into LOW, MEDIUM, or HIGH using UAS thresholds."""
    # Thresholds in kg/acre
    thresholds_acre = {
        "N": (113.3, 226.6),
        "P": (9.3, 22.7),
        "K": (56.7, 136.0),
        "OC": (0.50, 0.75)
    }
    # Thresholds in kg/ha
    thresholds_ha = {
        "N": (280.0, 560.0),
        "P": (23.0, 56.0),
        "K": (140.0, 336.0),
        "OC": (0.50, 0.75)
    }
    tbl = thresholds_acre if unit == "kg/acre" else thresholds_ha
    low, high = tbl.get(nutrient, (0, 9999))
    if val < low:
        return "LOW"
    elif val > high:
        return "HIGH"
    return "MEDIUM"

def compute_continuous_suitability(crop_row: pd.Series, farmer: dict) -> float:
    """
    Computes continuous agronomic score (out of 100) to avoid artificial ties:
    1. pH Optimality (35 pts): Scores highest at exact optimal center of the range.
    2. Salinity Margin (25 pts): Higher buffer between farmer EC and crop max EC gives higher score.
    3. Soil Texture Compatibility (25 pts): Preferred vs tolerable textures.
    4. Moisture / Resilience Match (15 pts).
    """
    # 1. pH Optimality Curve (35 pts)
    f_ph = farmer["ph"]
    opt_min, opt_max = crop_row["ph_optimal_min"], crop_row["ph_optimal_max"]
    abs_min, abs_max = crop_row["ph_min"], crop_row["ph_max"]
    
    if opt_min <= f_ph <= opt_max:
        ph_score = 35.0  # Perfect optimum
    elif abs_min <= f_ph <= abs_max:
        # Linear decay from optimum border to absolute limit
        if f_ph < opt_min:
            ph_score = 35.0 * (1.0 - 0.5 * (opt_min - f_ph) / (opt_min - abs_min))
        else:
            ph_score = 35.0 * (1.0 - 0.5 * (f_ph - opt_max) / (abs_max - opt_max))
    else:
        return 0.0  # Toxic/unsuitable pH
        
    # 2. Salinity / EC Safety Margin (25 pts)
    f_ec = farmer.get("ec", 0.5)
    ec_max = crop_row["ec_max_ds_m"]
    if f_ec > ec_max:
        return 0.0  # Salinity threshold exceeded
    # Higher safety buffer = better score
    ec_score = 25.0 * (1.0 - (f_ec / (ec_max * 1.5)))
    
    # 3. Soil Texture Compatibility (25 pts)
    f_soil = farmer["soil_type"].lower()
    crop_soils = [s.strip().lower() for s in crop_row["soil_type"].split("/")]
    if any(f_soil in s for s in crop_soils):
        soil_score = 25.0
    elif "black" in f_soil and any("black" in s for s in crop_soils):
        soil_score = 22.0
    else:
        soil_score = 14.0
        
    # 4. Moisture / Drought Resilience (15 pts)
    drought = crop_row["drought_tolerance"]
    if farmer["water_source"].lower() == "rainfed":
        if drought in ["VERY_HIGH", "HIGH"]:
            resilience_score = 15.0
        elif drought == "MEDIUM_HIGH":
            resilience_score = 12.0
        elif drought == "MEDIUM":
            resilience_score = 9.0
        else:
            resilience_score = 4.0
    else:
        # Irrigated has water security
        resilience_score = 15.0
        
    total_score = ph_score + ec_score + soil_score + resilience_score
    return round(total_score, 2)

def recommend_crops(farmer: dict, top_k: int = 3):
    suit_df = pd.read_csv(SUITABILITY_CSV)
    fert_df = pd.read_csv(FERTILIZER_CSV)
    
    # Hard Filters: Zone & Season & Water Regime
    f_zone = farmer["zone"]
    f_season = farmer["season"]
    f_water = farmer["water_source"]
    
    candidates = suit_df[
        (suit_df["zone"] == f_zone) & 
        (suit_df["season"].str.contains(f_season, case=False))
    ].copy()
    
    if f_water.lower() == "rainfed":
        candidates = candidates[candidates["water_regime"].str.contains("Rainfed", case=False)]
    
    # Compute Continuous Scores
    scores = []
    for _, row in candidates.iterrows():
        score = compute_continuous_suitability(row, farmer)
        scores.append(score)
    
    candidates["suitability_score"] = scores
    candidates = candidates[candidates["suitability_score"] > 0]
    candidates = candidates.sort_values(by="suitability_score", ascending=False)
    
    # Merge with Fertilizer Requirements for Top K
    top_crops = candidates.head(top_k)
    results = []
    
    unit = farmer.get("unit", "kg/acre")
    n_status = classify_soil_test(farmer["n"], "N", unit)
    p_status = classify_soil_test(farmer["p"], "P", unit)
    k_status = classify_soil_test(farmer["k"], "K", unit)
    
    adj_map = {"LOW": 1.25, "MEDIUM": 1.00, "HIGH": 0.75}
    
    for _, row in top_crops.iterrows():
        cid = row["crop_id"]
        fert_row = fert_df[fert_df["crop_id"] == cid].iloc[0] if cid in fert_df["crop_id"].values else None
        
        if fert_row is not None:
            base_n = fert_row["rdf_n_kg_acre"] if unit == "kg/acre" else fert_row["rdf_n_kg_ha"]
            base_p = fert_row["rdf_p_kg_acre"] if unit == "kg/acre" else fert_row["rdf_p_kg_ha"]
            base_k = fert_row["rdf_k_kg_acre"] if unit == "kg/acre" else fert_row["rdf_k_kg_ha"]
            
            adj_n = round(base_n * adj_map[n_status], 1)
            adj_p = round(base_p * adj_map[p_status], 1)
            adj_k = round(base_k * adj_map[k_status], 1)
            
            # 45kg Urea (20.7kg N), 50kg DAP (9kg N + 23kg P), 50kg MOP (30kg K)
            dap_bags = round(adj_p / 23.0, 1) if adj_p > 0 else 0.0
            n_from_dap = dap_bags * 9.0
            rem_n = max(0.0, adj_n - n_from_dap)
            urea_bags = round(rem_n / 20.7, 1) if rem_n > 0 else 0.0
            mop_bags = round(adj_k / 30.0, 1) if adj_k > 0 else 0.0
        else:
            adj_n, adj_p, adj_k, urea_bags, dap_bags, mop_bags = 0, 0, 0, 0, 0, 0
            
        results.append({
            "crop_name": row["crop_name"],
            "kannada_name": row["kannada_name"],
            "category": row["category"],
            "suitability_score": row["suitability_score"],
            "soil_rating": f"N={farmer['n']} ({n_status}), P={farmer['p']} ({p_status}), K={farmer['k']} ({k_status})",
            "adjusted_fertilizer": f"N={adj_n}, P={adj_p}, K={adj_k} {unit}",
            "bags_plan": f"{urea_bags} Urea (45kg), {dap_bags} DAP (50kg), {mop_bags} MOP (50kg)"
        })
        
    return results

if __name__ == "__main__":
    # Test for Gadag (Zone 3), Rabi season, Deep Black Soil, Rainfed, pH 7.6, EC 0.4
    gadag_farmer = {
        "zone": 3,
        "season": "Rabi",
        "soil_type": "Deep Black",
        "water_source": "Rainfed",
        "ph": 7.6,
        "ec": 0.4,
        "n": 95.0,     # LOW -> +25% N
        "p": 16.0,     # MEDIUM -> 100% P
        "k": 180.0,    # HIGH -> -25% K
        "unit": "kg/acre"
    }
    
    print("🌾 Running Differentiated UAS Dharwad Recommendation Engine (Gadag District):\n")
    top_3 = recommend_crops(gadag_farmer, top_k=3)
    for i, r in enumerate(top_3, 1):
        print(f"Rank #{i}: {r['crop_name']} ({r['kannada_name']})")
        print(f"  ⭐ Suitability Score: {r['suitability_score']}/100")
        print(f"  🧪 Soil Status: {r['soil_rating']}")
        print(f"  🌿 Adjusted Fertilizer: {r['adjusted_fertilizer']}")
        print(f"  📦 Suggested Bags: {r['bags_plan']}\n")
