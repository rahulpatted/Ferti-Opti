import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import os, shutil

OUT = r"D:\Majorproject\outputs\report_diagrams"
ART = r"C:\Users\DELL\.gemini\antigravity\brain\b0ba4679-c3d7-4f90-97b6-1f129029c435"
os.makedirs(OUT, exist_ok=True)

# Full 69-line Algorithm 5.1 content
lines = [
    ("header",  "5.2.1  Algorithm 5.1: Complete FertiOpt AI Decision Support & Fertilizer Optimization Pipeline"),
    ("blank",   ""),
    ("code",    "ALGORITHM:   FertiOpt_Unified_Agricultural_Pipeline"),
    ("code",    "INPUT:       soil (N, P, K, pH, OC, EC, Zn, Fe), context (taluk, acreage, season, irrigation)"),
    ("code",    "OUTPUT:      unified_farm_dossier (Candidate Dossiers, Quantized Bags, Schedules, Financials)"),
    ("blank",   ""),
    ("code",    "BEGIN"),
    ("phase",   "  // Step 1: Input Validation & Boundary Verification"),
    ("code",    "  IF    (soil.pH < 3.0 OR soil.pH > 9.5 OR soil.OC < 0.0 OR soil.OC > 5.0)        THEN"),
    ("code",    "      RETURN  ERROR_RESPONSE    {422, 'Soil parameters exceed physiological bounds'}"),
    ("code",    "  END IF"),
    ("code",    "  zone_id  ←     RESOLVE_AGRO_CLIMATIC_ZONE              (context.taluk)"),
    ("blank",   ""),
    ("phase",   "  // Step 2: Soil Health Classification & Weather Modeling  (Stages 1 & 2)"),
    ("code",    "  soil_score, fertility_bins  ←    CLASSIFY_SOIL_HEALTH      (soil.N, soil.P, soil.K, soil.pH, soil.OC)"),
    ("code",    "  weather_score, climate_risk ←    MODEL_WEATHER_STRESS       (context.season, context.taluk)"),
    ("blank",   ""),
    ("phase",   "  // Step 3: Candidate Crop Suitability & Hard Gating  (Stages 3 & 4)"),
    ("code",    "  eligible_candidates ← []"),
    ("code",    "  FOR EACH  crop  IN  canonical_crop_catalog  DO"),
    ("code",    "    IF   (crop.season == context.season AND |soil.pH − crop.opt_pH| <= 2.0)        THEN"),
    ("code",    "      IF   (context.irrigation == TRUE OR crop.water_regime == 'Rainfed')          THEN"),
    ("code",    "        APPEND crop TO eligible_candidates"),
    ("code",    "      END IF"),
    ("code",    "    END IF"),
    ("code",    "  END FOR"),
    ("code",    "  IF   (eligible_candidates IS EMPTY)                                              THEN"),
    ("code",    "      RETURN  SAFE_EXIT   {'NO_SUITABLE_CANDIDATE_FOR_ENVIRONMENTAL_CONDITIONS'}"),
    ("code",    "  END IF"),
    ("blank",   ""),
    ("phase",   "  // Step 4: Multi-Criteria Ranking & Crop Selection  (Stage 5)"),
    ("code",    "  FOR EACH  candidate  IN  eligible_candidates  DO"),
    ("code",    "    pareto_score ← (0.20 * candidate.soil_score + 0.20 * candidate.climate_score +"),
    ("code",    "                    0.25 * candidate.profit_score − 0.15 * candidate.market_score +"),
    ("code",    "                    0.10 * candidate.sustainability_score − 0.10 * candidate.risk_score)"),
    ("code",    "    candidate.final_score ← pareto_score"),
    ("code",    "  END FOR"),
    ("code",    "  selected_crop  ←  GET_HIGHEST_SCORING_CROP           (eligible_candidates)"),
    ("blank",   ""),
    ("phase",   "  // Step 5: UAS Dharwad Fertilizer Optimization & Bag Quantization  (Stage 7)"),
    ("code",    "  adj_factor  ←  GET_SOIL_ADJUSTMENT_FACTOR      (fertility_bins)  // Low:1.25, Med:1.00, High:0.75"),
    ("code",    "  target_N  ← (selected_crop.rdf_N * adj_factor − soil.N) / 0.50"),
    ("code",    "  target_P  ← (selected_crop.rdf_P * adj_factor − soil.P) / 0.30"),
    ("code",    "  target_K  ← (selected_crop.rdf_K * adj_factor − soil.K) / 0.60"),
    ("code",    "  commercial_plan  ←  SOLVE_COMMERCIAL_SUBSTITUTION    (target_N, target_P, target_K)"),
    ("code",    "  FOR EACH  product  IN  commercial_plan  DO"),
    ("code",    "    unit_weight ← (product.name == 'Urea') ? 45 : 50"),
    ("code",    "    product.required_bags ← CEIL ((product.required_kg * context.acreage) / unit_weight)"),
    ("code",    "  END FOR"),
    ("blank",   ""),
    ("phase",   "  // Step 6: Chemical Mixing Compatibility Verification"),
    ("code",    "  compatibility_status  ←  VERIFY_TANK_MIX_MATRIX       (commercial_plan.products)"),
    ("code",    "  IF   (compatibility_status == 'INCOMPATIBLE')                                    THEN"),
    ("code",    "    FLAG_ALERT   {'Chemical mixing incompatibility: Risk of precipitation/volatilization'}"),
    ("code",    "  END IF"),
    ("blank",   ""),
    ("phase",   "  // Step 7: Agronomic Management & Cultivation Economics  (Stages 6, 8, 9, 11–15)"),
    ("code",    "  sowing_spec        ←  COMPUTE_SOWING_GEOMETRY         (selected_crop, context.season)"),
    ("code",    "  irrigation_schedule ← COMPUTE_PHENOLOGICAL_WATERING   (selected_crop, soil)"),
    ("code",    "  weed_ipm_plan      ←  COMPUTE_WEED_CPWC_AND_PEST_RISK (selected_crop, context.season)"),
    ("code",    "  predicted_yield    ←  COMPUTE_MULTI_FACTOR_YIELD      (selected_crop, soil_score, weather_score)"),
    ("code",    "  harvest_window     ←  COMPUTE_PHYSIOLOGICAL_MATURITY  (selected_crop, sowing_spec)"),
    ("code",    "  total_cost         ←  COMPUTE_CULTIVATION_EXPENSES    (selected_crop, commercial_plan, context.acreage)"),
    ("code",    "  gross_revenue      ←  predicted_yield * MAX(market.spot_price, market.msp_floor) * context.acreage"),
    ("code",    "  net_profit         ←  gross_revenue − total_cost"),
    ("code",    "  roi_percentage     ←  (net_profit / total_cost) * 100"),
    ("blank",   ""),
    ("phase",   "  // Step 8: Multi-Lingual Synthesis & Return Unified Dossier"),
    ("code",    "  advisory_dossier  ←  SYNTHESIZE_TRILINGUAL_ADVISORY   (selected_crop, net_profit, compatibility_status)"),
    ("code",    "  RETURN  COMPILE_UNIFIED_RESPONSE  (selected_crop, commercial_plan, total_cost, net_profit, advisory_dossier)"),
    ("code",    "END"),
    ("blank",   ""),
    ("footer",  "Fig. 5.2  Algorithm 5.1 Pseudocode of the Unified Pipeline"),
]

# ── layout ──────────────────────────────────────────────────
FIG_W   = 16
FIG_H   = 23
MARGIN_L = 0.04
MARGIN_R = 0.98
TOP_Y    = 0.975
BOT_Y    = 0.015

TITLE_FS  = 13.5
CODE_FS   = 8.4
PHASE_FS  = 8.4
FOOTER_FS = 10

TITLE_LH  = 0.022   # fractional axes height
BLANK_LH  = 0.006
CODE_LH   = 0.012
PHASE_LH  = 0.013
FOOTER_LH = 0.018

fig, ax = plt.subplots(figsize=(FIG_W, FIG_H))
ax.set_xlim(0, 1)
ax.set_ylim(0, 1)
ax.axis('off')
fig.patch.set_facecolor('white')

y = TOP_Y

for kind, text in lines:
    if kind == "header":
        fig.text(MARGIN_L, y, text,
                 ha='left', va='top',
                 fontsize=TITLE_FS, fontweight='bold', fontfamily='serif',
                 color='#111111', transform=fig.transFigure)
        y -= TITLE_LH
        # thin rule under title
        line = plt.Line2D([MARGIN_L, MARGIN_R], [y + 0.004, y + 0.004],
                          transform=fig.transFigure, color='#555555', linewidth=0.8)
        fig.add_artist(line)
        y -= 0.008

    elif kind == "blank":
        y -= BLANK_LH

    elif kind == "phase":
        fig.text(MARGIN_L, y, text,
                 ha='left', va='top',
                 fontsize=PHASE_FS, fontweight='bold', fontfamily='monospace',
                 color='#1A1A1A', transform=fig.transFigure)
        y -= PHASE_LH

    elif kind == "code":
        fig.text(MARGIN_L, y, text,
                 ha='left', va='top',
                 fontsize=CODE_FS, fontweight='normal', fontfamily='monospace',
                 color='#1A1A1A', transform=fig.transFigure)
        y -= CODE_LH

    elif kind == "footer":
        # thin rule above footer
        line = plt.Line2D([MARGIN_L, MARGIN_R], [BOT_Y + FOOTER_LH + 0.003,
                                                   BOT_Y + FOOTER_LH + 0.003],
                          transform=fig.transFigure, color='#AAAAAA', linewidth=0.6)
        fig.add_artist(line)
        fig.text(0.5, BOT_Y, text,
                 ha='center', va='bottom',
                 fontsize=FOOTER_FS, fontstyle='italic', fontfamily='serif',
                 color='#333333', transform=fig.transFigure)

out_name = "fig_5_2_algorithm_5_1_white.png"
path = os.path.join(OUT, out_name)
plt.savefig(path, dpi=180, bbox_inches='tight', facecolor='white')
plt.close()
print(f"Saved → {path}")
shutil.copy(path, os.path.join(ART, out_name))
print("Copied to artifact dir ✓")

