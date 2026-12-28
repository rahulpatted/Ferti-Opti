"""
FertiOpt AI - Compact Pseudocode Image Generator
scripts/generate_compact_pseudocode_image.py

Generates a single-page, compact pseudocode image matching the exact
visual layout and font style of the user's reference document.
"""

import os
import matplotlib.pyplot as plt

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs", "report_diagrams")
os.makedirs(OUTPUT_DIR, exist_ok=True)

plt.rcParams['font.sans-serif'] = 'DejaVu Sans'
plt.rcParams['font.family'] = 'sans-serif'

def generate_compact_pseudocode_image():
    # 8.5 x 11 inch proportions (standard report page)
    fig, ax = plt.subplots(figsize=(8.5, 11), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 130)
    ax.axis('off')

    # Title in bold serif matching user's reference
    ax.text(8, 122, "5.3.1 Pseudocode: 15-Stage Farm Lifecycle & Fertilizer Optimization Engine",
            fontsize=13, fontweight='bold', fontfamily='DejaVu Serif', color='#000000')

    # Plain text lines matching user's exact format
    pseudocode_lines = [
        "ALGORITHM Run15StageFarmOptimizationPipeline(soilData, farmContext)",
        "BEGIN",
        "  SET soilProfile = ValidateAndNormalizeSoil(soilData)",
        "  SET zoneId = ResolveAgroClimaticZone(farmContext.taluk)",
        "",
        "  // PHASE 1: Soil Health & Climate Stress Modeling",
        "  SET soilHealthScore = CalculateSoilHealthIndex(soilProfile)",
        "  SET weatherStress = EvaluateClimateStress(farmContext.season, farmContext.rainfall)",
        "",
        "  // PHASE 2: Multi-Crop Gating & Pareto Selection",
        "  SET eligibleCrops = FilterCropsByHardGates(soilProfile.pH, farmContext.season, farmContext.water)",
        "  FOR EACH crop IN eligibleCrops DO",
        "    SET crop.score = (0.20 * crop.soil + 0.20 * crop.climate + 0.25 * crop.profit +",
        "                      0.15 * crop.market + 0.10 * crop.sustainability - 0.10 * crop.risk)",
        "  END FOR",
        "  SET selectedCrop = GetHighestScoringCandidate(eligibleCrops)",
        "",
        "  // PHASE 3: UAS Fertilizer Optimization & Bag Quantization",
        "  SET soilAdjustment = GetUASAdjustmentFactor(soilProfile.fertilityBins) // Low:+25%, Med:100%, High:-25%",
        "  SET netDeficit = CalculateUASDeficits(selectedCrop.rdf, soilProfile.npk, soilAdjustment)",
        "  SET commercialBlend = SolveChapter9Substitution(netDeficit, selectedCrop.id)",
        "  FOR EACH product IN commercialBlend DO",
        "    SET bagSize = (product.name EQUALS \"Urea\") ? 45 : 50",
        "    SET product.bagsCount = CEIL((product.requiredKg * farmContext.acres) / bagSize)",
        "  END FOR",
        "",
        "  // PHASE 4: Chemical Mixing Compatibility & Risk Guard",
        "  SET compatibilityAlert = VerifyTankMixMatrix(commercialBlend.products)",
        "  IF compatibilityAlert EQUALS \"Incompatible\" THEN",
        "    LOG \"[WARNING] Hazardous tank-mix detected. Separate application advised.\"",
        "  END IF",
        "",
        "  // PHASE 5: Economics, Harvest & Advisory Synthesis",
        "  SET predictedYield = ComputeMultiFactorYield(selectedCrop, soilHealthScore)",
        "  SET totalCost = ComputeCultivationCost(selectedCrop, commercialBlend, farmContext.acres)",
        "  SET grossRevenue = predictedYield * MAX(market.spotPrice, market.mspFloor) * farmContext.acres",
        "  SET netProfit = grossRevenue - totalCost",
        "  SET advisory = SynthesizeTrilingualAdvisory(selectedCrop, netProfit, compatibilityAlert)",
        "",
        "  RETURN CreateUnifiedFarmDossier(selectedCrop, commercialBlend, netProfit, advisory)",
        "END ALGORITHM"
    ]

    y = 114
    y_step = 2.45

    for line in pseudocode_lines:
        font_weight = 'normal'
        font_color = '#000000'

        if line.startswith("ALGORITHM") or line.startswith("BEGIN") or line.startswith("END ALGORITHM"):
            font_weight = 'bold'
        elif line.strip().startswith("//"):
            font_color = '#334155'
            font_weight = 'bold'

        ax.text(8, y, line, fontsize=9.2, fontfamily='DejaVu Sans Mono',
                fontweight=font_weight, color=font_color, va='center')
        y -= y_step

    out_path = os.path.join(OUTPUT_DIR, "fig_5_2_compact_pseudocode.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")

if __name__ == "__main__":
    generate_compact_pseudocode_image()

