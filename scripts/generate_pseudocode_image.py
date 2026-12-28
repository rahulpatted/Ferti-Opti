"""
FertiOpt AI - Pseudocode Image Generator
scripts/generate_pseudocode_image.py

Generates a clean, publication-grade academic code box image for Algorithm 5.1
matching the report's pastel theme and crisp typography.
"""

import os
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs", "report_diagrams")
os.makedirs(OUTPUT_DIR, exist_ok=True)

plt.rcParams['font.sans-serif'] = 'DejaVu Sans'
plt.rcParams['font.family'] = 'sans-serif'

def generate_pseudocode_image():
    # Height tuned to comfortably fit all pseudocode lines
    fig, ax = plt.subplots(figsize=(10.5, 13.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 140)
    ax.axis('off')

    c_border = '#334155'
    c_header_bg = '#D9E8F5'      # Soft pastel blue
    c_header_txt = '#0F172A'
    c_body_bg = '#FFFFFF'
    c_line_num = '#64748B'
    c_kw = '#1E3A8A'             # Dark blue for keywords
    c_comment = '#15803D'        # Forest green for comments
    c_fn = '#B45309'             # Warm amber for function names
    c_txt = '#1E293B'

    # Outer Container Box
    outer_box = FancyBboxPatch((4, 4), 92, 132, boxstyle="round,pad=0,rounding_size=1.2",
                               facecolor=c_body_bg, edgecolor=c_border, linewidth=1.5)
    ax.add_patch(outer_box)

    # Header Box
    header_box = FancyBboxPatch((4, 126), 92, 10, boxstyle="round,pad=0,rounding_size=1.2",
                                facecolor=c_header_bg, edgecolor=c_border, linewidth=1.5)
    ax.add_patch(header_box)
    ax.text(50, 131, "Algorithm 5.1: Complete FertiOpt AI Decision Support & Fertilizer Optimization Pipeline",
            fontsize=9.2, fontweight='bold', ha='center', va='center', color=c_header_txt, fontfamily='DejaVu Serif')

    # Pseudocode Lines with syntax highlighting logic
    code_lines = [
        ("kw", "ALGORITHM: ", "txt", "FertiOpt_Unified_Agricultural_Pipeline"),
        ("kw", "INPUT:     ", "txt", "soil (N, P, K, pH, OC, EC, Zn, Fe), context (taluk, acreage, season, irrigation)"),
        ("kw", "OUTPUT:    ", "txt", "unified_farm_dossier (Candidate Dossiers, Quantized Bags, Schedules, Financials)"),
        ("txt", "", "", ""),
        ("kw", "BEGIN", "", ""),
        ("comment", "    // Step 1: Input Validation & Boundary Verification", "", ""),
        ("kw", "    IF ", "txt", "(soil.pH < 3.0 OR soil.pH > 9.5 OR soil.OC < 0.0 OR soil.OC > 5.0) ", "kw", "THEN"),
        ("kw", "        RETURN ", "fn", "ERROR_RESPONSE", "txt", "(422, 'Soil parameters exceed physiological bounds')"),
        ("kw", "    END IF", "", ""),
        ("txt", "    zone_id ← ", "fn", "RESOLVE_AGRO_CLIMATIC_ZONE", "txt", "(context.taluk)"),
        ("txt", "", "", ""),
        ("comment", "    // Step 2: Soil Health Classification & Weather Modeling (Stages 1 & 2)", "", ""),
        ("txt", "    soil_score, fertility_bins ← ", "fn", "CLASSIFY_SOIL_HEALTH", "txt", "(soil.N, soil.P, soil.K, soil.pH, soil.OC)"),
        ("txt", "    weather_score, climate_risk ← ", "fn", "MODEL_WEATHER_STRESS", "txt", "(context.season, context.taluk)"),
        ("txt", "", "", ""),
        ("comment", "    // Step 3: Candidate Crop Suitability & Hard Gating (Stages 3 & 4)", "", ""),
        ("txt", "    eligible_candidates ← []", "", ""),
        ("kw", "    FOR EACH ", "txt", "crop ", "kw", "IN ", "txt", "canonical_crop_catalog ", "kw", "DO"),
        ("kw", "        IF ", "txt", "(crop.season == context.season AND |soil.pH - crop.opt_pH| <= 2.0) ", "kw", "THEN"),
        ("kw", "            IF ", "txt", "(context.irrigation == TRUE OR crop.water_regime == 'Rainfed') ", "kw", "THEN"),
        ("txt", "                APPEND crop TO eligible_candidates", "", ""),
        ("kw", "            END IF", "", ""),
        ("kw", "        END IF", "", ""),
        ("kw", "    END FOR", "", ""),
        ("kw", "    IF ", "txt", "(eligible_candidates IS EMPTY) ", "kw", "THEN"),
        ("kw", "        RETURN ", "fn", "SAFE_EXIT", "txt", "('NO_SUITABLE_CANDIDATE_FOR_ENVIRONMENTAL_CONDITIONS')"),
        ("kw", "    END IF", "", ""),
        ("txt", "", "", ""),
        ("comment", "    // Step 4: Multi-Criteria Ranking & Crop Selection (Stage 5)", "", ""),
        ("kw", "    FOR EACH ", "txt", "candidate ", "kw", "IN ", "txt", "eligible_candidates ", "kw", "DO"),
        ("txt", "        pareto_score ← (0.20 * candidate.soil_score + 0.20 * candidate.climate_score +", "", ""),
        ("txt", "                        0.25 * candidate.profit_score + 0.15 * candidate.market_score +", "", ""),
        ("txt", "                        0.10 * candidate.sustainability_score - 0.10 * candidate.risk_score)", "", ""),
        ("txt", "        candidate.final_score ← pareto_score", "", ""),
        ("kw", "    END FOR", "", ""),
        ("txt", "    selected_crop ← ", "fn", "GET_HIGHEST_SCORING_CROP", "txt", "(eligible_candidates)"),
        ("txt", "", "", ""),
        ("comment", "    // Step 5: UAS Dharwad Fertilizer Optimization & Bag Quantization (Stage 7)", "", ""),
        ("txt", "    adj_factor ← ", "fn", "GET_SOIL_ADJUSTMENT_FACTOR", "txt", "(fertility_bins)  // Low: 1.25, Med: 1.00, High: 0.75"),
        ("txt", "    target_N ← (selected_crop.rdf_N * adj_factor - soil.N) / 0.50", "", ""),
        ("txt", "    target_P ← (selected_crop.rdf_P * adj_factor - soil.P) / 0.30", "", ""),
        ("txt", "    target_K ← (selected_crop.rdf_K * adj_factor - soil.K) / 0.60", "", ""),
        ("txt", "    commercial_plan ← ", "fn", "SOLVE_COMMERCIAL_SUBSTITUTION", "txt", "(target_N, target_P, target_K)"),
        ("kw", "    FOR EACH ", "txt", "product ", "kw", "IN ", "txt", "commercial_plan ", "kw", "DO"),
        ("txt", "        unit_weight ← (product.name == 'Urea') ? 45 : 50", "", ""),
        ("txt", "        product.required_bags ← ", "fn", "CEIL", "txt", "((product.required_kg * context.acreage) / unit_weight)"),
        ("kw", "    END FOR", "", ""),
        ("txt", "", "", ""),
        ("comment", "    // Step 6: Chemical Mixing Compatibility Verification", "", ""),
        ("txt", "    compatibility_status ← ", "fn", "VERIFY_TANK_MIX_MATRIX", "txt", "(commercial_plan.products)"),
        ("kw", "    IF ", "txt", "(compatibility_status == 'INCOMPATIBLE') ", "kw", "THEN"),
        ("txt", "        ", "fn", "FLAG_ALERT", "txt", "('Chemical mixing incompatibility: Risk of precipitation/volatilization')"),
        ("kw", "    END IF", "", ""),
        ("txt", "", "", ""),
        ("comment", "    // Step 7: Agronomic Management & Cultivation Economics (Stages 6, 8, 9, 11-15)", "", ""),
        ("txt", "    sowing_spec ← ", "fn", "COMPUTE_SOWING_GEOMETRY", "txt", "(selected_crop, context.season)"),
        ("txt", "    irrigation_schedule ← ", "fn", "COMPUTE_PHENOLOGICAL_WATERING", "txt", "(selected_crop, soil)"),
        ("txt", "    weed_ipm_plan ← ", "fn", "COMPUTE_WEED_CPWC_AND_PEST_RISK", "txt", "(selected_crop, context.season)"),
        ("txt", "    predicted_yield ← ", "fn", "COMPUTE_MULTI_FACTOR_YIELD", "txt", "(selected_crop, soil_score, weather_score)"),
        ("txt", "    harvest_window ← ", "fn", "COMPUTE_PHYSIOLOGICAL_MATURITY", "txt", "(selected_crop, sowing_spec)"),
        ("txt", "    total_cost ← ", "fn", "COMPUTE_CULTIVATION_EXPENSES", "txt", "(selected_crop, commercial_plan, context.acreage)"),
        ("txt", "    gross_revenue ← predicted_yield * ", "fn", "MAX", "txt", "(market.spot_price, market.msp_floor) * context.acreage"),
        ("txt", "    net_profit ← gross_revenue - total_cost", "", ""),
        ("txt", "    roi_percentage ← (net_profit / total_cost) * 100", "", ""),
        ("txt", "", "", ""),
        ("comment", "    // Step 8: Multi-Lingual Synthesis & Return Unified Dossier", "", ""),
        ("txt", "    advisory_dossier ← ", "fn", "SYNTHESIZE_TRILINGUAL_ADVISORY", "txt", "(selected_crop, net_profit, compatibility_status)"),
        ("kw", "    RETURN ", "fn", "COMPILE_UNIFIED_RESPONSE", "txt", "(selected_crop, commercial_plan, total_cost, net_profit, advisory_dossier)"),
        ("kw", "END", "", "")
    ]

    y = 122.5
    y_step = 1.68
    line_num = 1

    for item in code_lines:
        # Print line number on left
        if any(item):
            ax.text(6.8, y, f"{line_num:2d}", fontsize=6.8, color=c_line_num, fontfamily='DejaVu Sans Mono', ha='right', va='center')
            line_num += 1

        # Render tokens across horizontal line
        curr_x = 8.5
        for i in range(0, len(item), 2):
            if i >= len(item):
                break
            tok_type = item[i]
            if not tok_type:
                continue
            tok_txt = item[i+1]

            t_weight = 'normal'
            t_color = c_txt

            if tok_type == "kw":
                t_weight = 'bold'
                t_color = c_kw
            elif tok_type == "comment":
                t_weight = 'bold'
                t_color = c_comment
            elif tok_type == "fn":
                t_weight = 'bold'
                t_color = c_fn
            elif tok_type == "txt":
                t_color = c_txt

            ax.text(curr_x, y, tok_txt, fontsize=6.9, fontfamily='DejaVu Sans Mono',
                    fontweight=t_weight, color=t_color, va='center')
            curr_x += len(tok_txt) * 1.05

        y -= y_step

    # Bottom Caption outside box
    ax.text(50, 1.2, "Fig. 5.2 Algorithm 5.1 Pseudocode of the Unified Pipeline",
            fontsize=11.5, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    out_path = os.path.join(OUTPUT_DIR, "fig_5_2_unified_pseudocode.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")

if __name__ == "__main__":
    generate_pseudocode_image()

