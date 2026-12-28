"""
FertiOpt AI - Chapter 5 Diagram Generator
scripts/generate_fig_5_1.py

Generates Fig. 5.1 15-Stage Pipeline Implementation Flowchart
matching the pastel styling and layout of previous diagrams.
"""

import os
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs", "report_diagrams")
os.makedirs(OUTPUT_DIR, exist_ok=True)

plt.rcParams['font.sans-serif'] = 'DejaVu Sans'
plt.rcParams['font.family'] = 'sans-serif'

def generate_fig_5_1():
    fig, ax = plt.subplots(figsize=(10, 10.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 105)
    ax.axis('off')

    c_blue = '#D9E8F5'       # Input / UI steps
    c_blue_b = '#3B6E9F'
    c_green = '#D5E8D4'      # Core algorithm processing
    c_green_b = '#5E9B4E'
    c_yellow = '#FFF2CC'     # Decision / Constraint checks
    c_yellow_b = '#D6B656'
    c_orange = '#FCE4D6'     # Optimization & Output deliverables
    c_orange_b = '#C65911'
    c_flow = '#334155'

    # Title
    ax.text(50, 101, "Fig 5.1 15-Stage Pipeline Implementation Flowchart", fontsize=13, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    # Flowchart Blocks (Sequential Steps from Top to Bottom)
    # y positions from 92 down to 12
    steps = [
        ("Step 1: Input Ingestion & Boundary Validation", "Ingest Soil NPK, pH, Organic Carbon, EC, Micronutrients, Taluk, Acreage & Season", 92, c_blue, c_blue_b),
        ("Step 2: Soil Health & Zone Resolution (Stage 1 & 2)", "Map Taluk to Zone (3 vs 8), evaluate UAS fertility bins, compute Soil Health Score", 79, c_green, c_green_b),
        ("Step 3: Crop Suitability & Hard Gating (Stage 3 & 4)", "Screen 17 canonical crops against pH, season, and water availability; eliminate unviable crops", 66, c_yellow, c_yellow_b),
        ("Step 4: Multi-Criteria Crop Selection (Stage 5)", "Rank viable crops across Soil, Climate, Profit, Market, Sustainability & Risk dimensions", 53, c_green, c_green_b),
        ("Step 5: Resource Optimization & Sowing (Stage 6 - 9)", "Solve UAS Chapter 9 commercial fertilizer substitution, quantize bags, verify tank-mix safety & CPWC", 40, c_orange, c_orange_b),
        ("Step 6: Risk Alerts & Yield Modeling (Stage 10 - 12)", "Trigger weather stress alerts, calculate multi-factor yield benchmarks, forecast harvest dates", 27, c_green, c_green_b),
        ("Step 7: Economics & Trilingual Advisory (Stage 13 - 15)", "Compute two-pass line-item cultivation costs, net profit, ROI & compile Candidate Dossiers", 14, c_orange, c_orange_b)
    ]

    for title, desc, y, bg_color, border_color in steps:
        patch = FancyBboxPatch((15, y - 4.5), 70, 9, boxstyle="round,pad=0,rounding_size=1.2",
                               facecolor=bg_color, edgecolor=border_color, linewidth=1.4)
        ax.add_patch(patch)
        ax.text(50, y + 1.2, title, fontsize=8.2, fontweight='bold', color='#0f172a', ha='center', va='center')
        ax.text(50, y - 1.8, desc, fontsize=6.8, color='#334155', ha='center', va='center')

    # Connecting Flow Arrows between steps
    for y_top in [87.5, 74.5, 61.5, 48.5, 35.5, 22.5]:
        ax.annotate('', xy=(50, y_top - 4.5), xytext=(50, y_top),
                    arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.6))

    # Caption at bottom
    ax.text(50, 4, "Fig. 5.1 Core 15-Stage Pipeline Implementation Flowchart", fontsize=12, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    out_path = os.path.join(OUTPUT_DIR, "fig_5_1_implementation_flowchart.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")

if __name__ == "__main__":
    generate_fig_5_1()

