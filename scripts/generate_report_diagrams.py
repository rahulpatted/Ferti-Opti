"""
FertiOpt AI - Report Diagram Generator
scripts/generate_report_diagrams.py

Generates professional, publication-quality diagrams for Chapter 4
matching the exact visual style, colors, and layout of VTU report references.
"""

import os
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, ArrowStyle

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs", "report_diagrams")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Set common font settings
plt.rcParams['font.sans-serif'] = 'DejaVu Sans'
plt.rcParams['font.family'] = 'sans-serif'


# ==============================================================================
# 1. FIG 4.1: SYSTEM ARCHITECTURE
# ==============================================================================
def generate_fig_4_1():
    fig, ax = plt.subplots(figsize=(10, 10.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 105)
    ax.axis('off')

    # Color Palette matching reference
    c_blue = '#D9E8F5'       # Presentation tier items
    c_blue_b = '#3B6E9F'
    c_green = '#D5E8D4'      # Application tier items
    c_green_b = '#5E9B4E'
    c_yellow = '#FFF2CC'     # Middleware / Services
    c_yellow_b = '#D6B656'
    c_orange = '#FCE4D6'     # Data tier items
    c_orange_b = '#C65911'
    c_border = '#334155'     # Tier container border
    c_arrow = '#991B1B'      # Red connector arrows

    # Top Section Title
    ax.text(6, 101, "4.1 System Architecture", fontsize=15, fontweight='bold', fontfamily='DejaVu Serif', color='#0f172a')

    # ── TIER 1: PRESENTATION TIER ──
    # Outer box: y from 70 to 97
    box1 = FancyBboxPatch((8, 70), 84, 27, boxstyle="round,pad=0,rounding_size=1.5",
                          facecolor='white', edgecolor=c_border, linewidth=1.5)
    ax.add_patch(box1)
    ax.text(12, 94.5, "PRESENTATION TIER (Client Side)", fontsize=9.5, fontweight='bold', color='#1e293b')
    ax.text(12, 92, "Web Browser (Desktop / Tablet / Mobile)", fontsize=8, fontstyle='italic', color='#475569')

    # Tier 1 components (4 boxes)
    p_boxes = [
        ("Farm Input Studio\n& Presets", 12),
        ("15-Stage Animated\nMonitor", 32),
        ("Multi-Crop Comparison\nDeck", 52),
        ("Farm Companion &\nDigital Twin Canvas", 72)
    ]
    for text, x in p_boxes:
        p_patch = FancyBboxPatch((x, 74), 16, 14, boxstyle="round,pad=0,rounding_size=1.0",
                                facecolor=c_blue, edgecolor=c_blue_b, linewidth=1.2)
        ax.add_patch(p_patch)
        ax.text(x + 8, 81, text, fontsize=7.5, ha='center', va='center', fontweight='bold', color='#0f172a')

    # Connector 1: Tier 1 to Tier 2
    ax.annotate('', xy=(50, 66.8), xytext=(50, 70),
                arrowprops=dict(arrowstyle='<->', color=c_arrow, lw=1.6))
    ax.text(51.5, 68.4, "HTTPS / REST APIs (JSON Request & Response)", fontsize=7.5, fontweight='bold', color=c_arrow, va='center')

    # ── TIER 2: APPLICATION & LOGIC TIER ──
    # Outer box: y from 35 to 66.8
    box2 = FancyBboxPatch((8, 35), 84, 31.8, boxstyle="round,pad=0,rounding_size=1.5",
                          facecolor='white', edgecolor=c_border, linewidth=1.5)
    ax.add_patch(box2)
    ax.text(12, 64, "APPLICATION & LOGIC TIER (API Gateway & Core Pipeline)", fontsize=9.5, fontweight='bold', color='#1e293b')
    ax.text(12, 61.8, "FastAPI High-Throughput Engine & 15-Stage Agronomic Orchestrator", fontsize=8, fontstyle='italic', color='#475569')

    # Tier 2 Row 1 components (4 green boxes)
    a_boxes = [
        ("Request & Soil\nBoundary Validator", 12),
        ("Spatial Zone & Taluk\nProfile Resolver", 32),
        ("15-Stage Multi-Crop\nPipeline Runner", 52),
        ("Advisory Synthesis &\nDecision Merger", 72)
    ]
    for text, x in a_boxes:
        a_patch = FancyBboxPatch((x, 49.5), 16, 10.5, boxstyle="round,pad=0,rounding_size=1.0",
                                facecolor=c_green, edgecolor=c_green_b, linewidth=1.2)
        ax.add_patch(a_patch)
        ax.text(x + 8, 54.75, text, fontsize=7.5, ha='center', va='center', fontweight='bold', color='#0f172a')

    # Tier 2 Sub-section: Middleware & Services
    ax.text(12, 47, "Middleware & Governance Engines:", fontsize=8, fontweight='bold', color='#1e293b')
    m_boxes = [
        ("Pydantic Contract\n& Provenance Guard", 12, 23),
        ("UAS Chemical Mixing\nCompatibility Guard", 37, 25),
        ("Dynamic Expense & ROI\nRecalculation Engine", 64, 24)
    ]
    for text, x, w in m_boxes:
        m_patch = FancyBboxPatch((x, 37.5), w, 7.8, boxstyle="round,pad=0,rounding_size=0.8",
                                facecolor=c_yellow, edgecolor=c_yellow_b, linewidth=1.2)
        ax.add_patch(m_patch)
        ax.text(x + w/2, 41.4, text, fontsize=7.2, ha='center', va='center', fontweight='bold', color='#0f172a')

    # Connector 2: Tier 2 to Tier 3
    ax.annotate('', xy=(50, 31.8), xytext=(50, 35),
                arrowprops=dict(arrowstyle='<->', color=c_arrow, lw=1.6))
    ax.text(51.5, 33.4, "Zero-Latency In-Memory Memory Mappings (NumPy & Pandas)", fontsize=7.5, fontweight='bold', color=c_arrow, va='center')

    # ── TIER 3: DATA & PERSISTENCE TIER ──
    # Outer box: y from 8 to 31.8
    box3 = FancyBboxPatch((8, 8), 84, 23.8, boxstyle="round,pad=0,rounding_size=1.5",
                          facecolor='white', edgecolor=c_border, linewidth=1.5)
    ax.add_patch(box3)
    ax.text(12, 29, "DATA & PERSISTENCE TIER (In-Memory Agronomic Datasets)", fontsize=9.5, fontweight='bold', color='#1e293b')
    ax.text(12, 26.8, "Stateless In-Memory Storage (Locked with SHA-256 Checksums)", fontsize=8, fontstyle='italic', color='#475569')

    # Tier 3 components (4 orange boxes)
    d_boxes = [
        ("Regional Soil Profiles\n(1,480 Gadag Samples)", 12),
        ("UAS Dharwad PoP\nCrop Suitability Rules", 32),
        ("9 Authenticated Fertilizer\nGrades & Bag Weights", 52),
        ("Physical-Chemical Tank\nCompatibility Matrix", 72)
    ]
    for text, x in d_boxes:
        d_patch = FancyBboxPatch((x, 11), 16, 13.5, boxstyle="round,pad=0,rounding_size=1.0",
                                facecolor=c_orange, edgecolor=c_orange_b, linewidth=1.2)
        ax.add_patch(d_patch)
        ax.text(x + 8, 17.75, text, fontsize=7.5, ha='center', va='center', fontweight='bold', color='#0f172a')

    # Caption at bottom
    ax.text(50, 2.5, "Fig. 4.1 3-Tier System Architecture", fontsize=12.5, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    out_path = os.path.join(OUTPUT_DIR, "fig_4_1_system_architecture.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


# ==============================================================================
# 2. FIG 4.2: CONTEXT DIAGRAM (LEVEL 0 DFD)
# ==============================================================================
def generate_fig_4_2():
    fig, ax = plt.subplots(figsize=(10, 9.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')

    # Color Palette matching reference 2
    c_entity = '#D9E8F5'       # Light pastel blue
    c_entity_b = '#3B6E9F'
    c_system = '#E2EFDA'       # Light pastel green
    c_system_b = '#5E9B4E'
    c_in = '#15803D'           # Green arrow (Input)
    c_out = '#B91C1C'          # Red arrow (Output)

    # Title at top
    ax.text(50, 96, "Fig 4.2 Context Diagram (Level 0 DFD)", fontsize=13, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    # Entities on the left (5 boxes)
    entities = [
        ("FARMER", 82),
        ("KVK SOIL LAB\nOFFICER", 66),
        ("AGRICULTURAL\nEXTENSION OFFICER", 50),
        ("APMC MANDI &\nMARKET FEEDS", 34),
        ("SYSTEM\nADMINISTRATOR", 18)
    ]
    for text, y in entities:
        e_patch = FancyBboxPatch((8, y - 5), 18, 10, boxstyle="round,pad=0,rounding_size=1.0",
                                facecolor=c_entity, edgecolor=c_entity_b, linewidth=1.5)
        ax.add_patch(e_patch)
        ax.text(17, y, text, fontsize=7.5, ha='center', va='center', fontweight='bold', color='#0f172a')

    # Large System Box on the right
    s_patch = FancyBboxPatch((64, 12), 28, 79, boxstyle="round,pad=0,rounding_size=2.0",
                            facecolor=c_system, edgecolor=c_system_b, linewidth=2.0)
    ax.add_patch(s_patch)
    ax.text(78, 51.5, "FERTIOPT AI\nPRECISION\nAGRICULTURE\nDECISION\nSUPPORT\nPLATFORM",
            fontsize=11.5, ha='center', va='center', fontweight='bold', color='#14532D', linespacing=1.4)

    # Flows between entities and system
    # (Entity Y, Green Input Label, Red Output Label)
    flows = [
        (82, "Soil NPK, pH, OC, EC + Farm Acreage + Season", "15-Stage Farm Dossiers + Fertilizer Schedule + Digital Twin"),
        (66, "Empirical Soil Lab Batch Records + Taluk Profiles", "Printable KVK Soil Health Cards + Validation Status"),
        (50, "UAS Package of Practices Rules + Constraint Gates", "Agronomic Provenance Audit + Reasoning Chains"),
        (34, "APMC Commodity Spot Prices + Statutory MSP Baselines", "Distress Sale Alerts + Scientific Warehousing Strategy"),
        (18, "System Configuration + Governance Checksum Updates", "10,000-Scenario Regression Metrics + Audit Reports")
    ]

    for y, in_lbl, out_lbl in flows:
        # Green Input arrow (left to right, top of pair)
        y_in = y + 2.2
        ax.annotate('', xy=(64, y_in), xytext=(26, y_in),
                    arrowprops=dict(arrowstyle='->', color=c_in, lw=1.5, mutation_scale=12))
        ax.text(45, y_in + 1.2, in_lbl, fontsize=6.5, ha='center', va='bottom', color='#166534', fontweight='semibold')

        # Red Output arrow (right to left, bottom of pair)
        y_out = y - 2.2
        ax.annotate('', xy=(26, y_out), xytext=(64, y_out),
                    arrowprops=dict(arrowstyle='->', color=c_out, lw=1.5, mutation_scale=12))
        ax.text(45, y_out - 1.2, out_lbl, fontsize=6.5, ha='center', va='top', color='#991B1B', fontweight='semibold')

    # Legend at bottom
    ax.plot([12, 18], [6, 6], color=c_in, lw=2.2)
    ax.text(20, 6, "Input to system", fontsize=8, va='center', color='#1e293b', fontweight='semibold')

    ax.plot([34, 40], [6, 6], color=c_out, lw=2.2)
    ax.text(42, 6, "Output from system", fontsize=8, va='center', color='#1e293b', fontweight='semibold')

    # Caption at bottom
    ax.text(50, 1.2, "Fig. 4.2 Context Diagram (Level 0 DFD)", fontsize=12, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    out_path = os.path.join(OUTPUT_DIR, "fig_4_2_context_diagram.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


# ==============================================================================
# 3. FIG 4.3: DATA FLOW DIAGRAM (LEVEL 1 DFD)
# ==============================================================================
def generate_fig_4_3():
    fig, ax = plt.subplots(figsize=(10, 10.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')

    c_proc = '#E2EFDA'      # Processes
    c_proc_b = '#5E9B4E'
    c_ds = '#FFF2CC'        # Data Stores
    c_ds_b = '#D6B656'
    c_ext = '#D9E8F5'       # External Entity
    c_ext_b = '#3B6E9F'
    c_flow = '#334155'

    # Title
    ax.text(50, 96, "Fig 4.3 Data Flow Diagram (Level 1 DFD)", fontsize=13, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    # External Entity: Farmer / User (Left)
    f_patch = FancyBboxPatch((6, 45), 15, 12, boxstyle="round,pad=0,rounding_size=1.0",
                             facecolor=c_ext, edgecolor=c_ext_b, linewidth=1.5)
    ax.add_patch(f_patch)
    ax.text(13.5, 51, "FARMER /\nUSER", fontsize=8.5, ha='center', va='center', fontweight='bold', color='#0f172a')

    # 4 Core Processes in Central Spine
    procs = [
        ("1.0", "Soil Health & Environmental\nStress Analysis", 80),
        ("2.0", "Multi-Crop Suitability &\nPareto Selection Engine", 59),
        ("3.0", "UAS Fertilizer & Input\nResource Optimization", 38),
        ("4.0", "Cultivation Economics, Harvest\n& Advisory Synthesis", 17)
    ]
    for p_id, p_name, y in procs:
        p_patch = FancyBboxPatch((28, y - 6), 38, 12, boxstyle="round,pad=0,rounding_size=1.5",
                                 facecolor=c_proc, edgecolor=c_proc_b, linewidth=1.5)
        ax.add_patch(p_patch)
        ax.text(32, y, p_id, fontsize=9.5, fontweight='bold', color='#14532D', va='center')
        ax.text(48, y, p_name, fontsize=8, fontweight='bold', color='#0f172a', ha='center', va='center')

    # Data Stores on the Right
    stores = [
        ("DS1", "Empirical Soil Dataset\n(1,480 Gadag Profiles)", 80),
        ("DS2", "UAS Dharwad Crop\nSuitability Rules", 59),
        ("DS3", "9 Commercial Grades &\nCompatibility Rules", 38),
        ("DS4", "APMC Mandi Rates &\nGovernment MSP Data", 17)
    ]
    for d_id, d_name, y in stores:
        d_patch = FancyBboxPatch((74, y - 5), 20, 10, boxstyle="round,pad=0,rounding_size=0.8",
                                 facecolor=c_ds, edgecolor=c_ds_b, linewidth=1.3)
        ax.add_patch(d_patch)
        ax.text(77, y, d_id, fontsize=8, fontweight='bold', color='#92400E', va='center')
        ax.text(85, y, d_name, fontsize=6.8, fontweight='bold', color='#0f172a', ha='center', va='center')

    # Arrows from Farmer to Processes
    ax.annotate('', xy=(28, 80), xytext=(21, 55), arrowprops=dict(arrowstyle='->', color='#166534', lw=1.4))
    ax.text(21, 71, "Soil Parameters", fontsize=6.5, rotation=48, color='#166534', fontweight='bold')

    ax.annotate('', xy=(28, 59), xytext=(21, 51), arrowprops=dict(arrowstyle='->', color='#166534', lw=1.4))
    ax.text(23.5, 54, "Acreage & Season", fontsize=6.5, color='#166534', fontweight='bold')

    # Inter-process flows (vertical spine)
    ax.annotate('', xy=(47, 65), xytext=(47, 74), arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.4))
    ax.text(48.5, 69.5, "Soil Health Score & Zone", fontsize=6.8, color='#1e293b', fontweight='semibold')

    ax.annotate('', xy=(47, 44), xytext=(47, 53), arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.4))
    ax.text(48.5, 48.5, "Top Candidate Crops", fontsize=6.8, color='#1e293b', fontweight='semibold')

    ax.annotate('', xy=(47, 23), xytext=(47, 32), arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.4))
    ax.text(48.5, 27.5, "Fertilizer Schedule & Bags", fontsize=6.8, color='#1e293b', fontweight='semibold')

    # Data Store reads (Left-pointing arrows from stores to processes)
    for y in [80, 59, 38, 17]:
        ax.annotate('', xy=(66, y), xytext=(74, y), arrowprops=dict(arrowstyle='->', color='#B45309', lw=1.3))

    # Flow from Process 4.0 back to Farmer (return deliverables)
    ax.annotate('', xy=(13.5, 45), xytext=(28, 17),
                arrowprops=dict(arrowstyle='->', color='#991B1B', lw=1.5, connectionstyle="arc3,rad=0.2"))
    ax.text(12, 28, "Complete 15-Stage Farm Dossier,\nNet Profit & Printable Soil Card", fontsize=7.2, color='#991B1B', fontweight='bold')

    # Caption at bottom
    ax.text(50, 3, "Fig. 4.3 Data Flow Diagram (Level 1 DFD)", fontsize=12, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    out_path = os.path.join(OUTPUT_DIR, "fig_4_3_level_1_dfd.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


# ==============================================================================
# 4. FIG 4.4: DFD LEVEL 2 (PROCESS 3.0: FERTILIZER OPTIMIZATION)
# ==============================================================================
def generate_fig_4_4():
    fig, ax = plt.subplots(figsize=(10, 9.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')

    c_sub = '#E2EFDA'      # Subprocesses
    c_sub_b = '#5E9B4E'
    c_ds = '#FFF2CC'       # Catalogs
    c_ds_b = '#D6B656'
    c_flow = '#334155'

    # Title
    ax.text(50, 96, "Fig 4.4 Level 2 DFD: Fertilizer Optimization Engine (Process 3.0)", fontsize=12, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    # 6 Sub-processes arranged in 2 columns
    # Col 1: X=12, Col 2: X=58
    sub_procs = [
        ("3.1", "Compute Soil-Test\nAdjustment Factor", 12, 78),
        ("3.2", "Calculate Net Nutrient\nDeficits (NPK Kinetics)", 12, 51),
        ("3.3", "Solve Multi-Grade\nCommercial Substitution", 12, 24),
        ("3.4", "Commercial Bag\nQuantization (45/50 kg)", 58, 24),
        ("3.5", "Tank-Mix Chemical\nCompatibility Guard", 58, 51),
        ("3.6", "Phenological Split\nCalendar (DAS Stages)", 58, 78)
    ]

    for p_id, p_name, x, y in sub_procs:
        p_patch = FancyBboxPatch((x, y - 6), 32, 12, boxstyle="round,pad=0,rounding_size=1.2",
                                 facecolor=c_sub, edgecolor=c_sub_b, linewidth=1.4)
        ax.add_patch(p_patch)
        ax.text(x + 4, y, p_id, fontsize=9.5, fontweight='bold', color='#14532D', va='center')
        ax.text(x + 18, y, p_name, fontsize=7.6, fontweight='bold', color='#0f172a', ha='center', va='center')

    # Connecting Flow Arrows
    # 3.1 -> 3.2
    ax.annotate('', xy=(28, 57), xytext=(28, 72), arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.4))
    ax.text(29, 64.5, "Adjusted RDF (+25%, 100%, -25%)", fontsize=6.8, color='#1e293b', fontweight='semibold')

    # 3.2 -> 3.3
    ax.annotate('', xy=(28, 30), xytext=(28, 45), arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.4))
    ax.text(29, 37.5, "Elemental Nutrient Deficits", fontsize=6.8, color='#1e293b', fontweight='semibold')

    # 3.3 -> 3.4 (Horizontal)
    ax.annotate('', xy=(58, 24), xytext=(44, 24), arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.4))
    ax.text(51, 26, "Continuous Doses", fontsize=6.8, ha='center', color='#1e293b', fontweight='semibold')

    # 3.4 -> 3.5 (Upwards)
    ax.annotate('', xy=(74, 45), xytext=(74, 30), arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.4))
    ax.text(75, 37.5, "Integer Commercial Bags", fontsize=6.8, color='#1e293b', fontweight='semibold')

    # 3.5 -> 3.6 (Upwards)
    ax.annotate('', xy=(74, 72), xytext=(74, 57), arrowprops=dict(arrowstyle='->', color=c_flow, lw=1.4))
    ax.text(75, 64.5, "Verified Safe Blend", fontsize=6.8, color='#1e293b', fontweight='semibold')

    # Final Output from 3.6
    ax.annotate('', xy=(96, 78), xytext=(90, 78), arrowprops=dict(arrowstyle='->', color='#15803D', lw=1.6))
    ax.text(93, 81.5, "Final Plan &\nSchedule", fontsize=7.2, ha='center', color='#15803D', fontweight='bold')

    # Caption at bottom
    ax.text(50, 4, "Fig. 4.4 Level 2 DFD: UAS Fertilizer Optimization Engine", fontsize=12, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    out_path = os.path.join(OUTPUT_DIR, "fig_4_4_level_2_dfd.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


# ==============================================================================
# MAIN EXECUTION
# ==============================================================================
if __name__ == "__main__":
    generate_fig_4_1()
    generate_fig_4_2()
    generate_fig_4_3()
    generate_fig_4_4()
    print("All Chapter 4 diagrams generated successfully!")


# ==============================================================================
# 5. FIG 4.5: SEQUENCE DIAGRAM (15-STAGE PIPELINE EXECUTION)
# ==============================================================================
def generate_fig_4_5():
    fig, ax = plt.subplots(figsize=(10, 10.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')

    c_lifeline = '#334155'
    c_box = '#D9E8F5'
    c_box_b = '#3B6E9F'
    c_msg = '#0F172A'

    # Title
    ax.text(50, 96, "Fig 4.5 Sequence Diagram: 15-Stage Pipeline Execution", fontsize=12, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    # Lifeline participants (5 columns)
    actors = [
        ("Farmer /\nBrowser", 12),
        ("Presentation\nLayer", 30),
        ("FastAPI\nGateway", 48),
        ("Pipeline\nOrchestrator", 68),
        ("In-Memory\nDatasets", 88)
    ]

    for name, x in actors:
        patch = FancyBboxPatch((x - 8, 86), 16, 7.5, boxstyle="round,pad=0,rounding_size=0.8",
                               facecolor=c_box, edgecolor=c_box_b, linewidth=1.3)
        ax.add_patch(patch)
        ax.text(x, 89.75, name, fontsize=7.2, fontweight='bold', ha='center', va='center', color='#0f172a')
        # Dashed lifeline
        ax.plot([x, x], [12, 86], color=c_lifeline, linestyle='--', lw=1.0)

    # Messages (Sequence of interactions)
    messages = [
        (80, 12, 30, "1. Enters soil parameters & submits", True),
        (73, 30, 48, "2. POST /api/v1/analyze (JSON request)", True),
        (66, 48, 68, "3. run_multi_crop_pipeline(request)", True),
        (59, 68, 88, "4. Query 1,480 Gadag Soil & UAS PoP catalogs", True),
        (52, 88, 68, "5. Returns cached agronomic records", False),
        (45, 68, 68, "6. Executes Stages 1-15 sequentially in-memory", True, True),
        (37, 68, 48, "7. Returns unified 15-stage response", False),
        (29, 48, 30, "8. HTTP 200 OK (FarmAnalysisResponse)", False),
        (21, 30, 12, "9. Renders Multi-Crop Dossiers & Farm Companion OS", False)
    ]

    for item in messages:
        if len(item) == 5:
            y, x1, x2, text, forward = item
            self_loop = False
        else:
            y, x1, x2, text, forward, self_loop = item

        if self_loop:
            # Self-loop execution activation box
            ax.annotate('', xy=(x1, y - 4), xytext=(x1, y),
                        arrowprops=dict(arrowstyle='->', color='#15803D', lw=1.4, connectionstyle="arc3,rad=-0.8"))
            ax.text(x1 + 1.5, y - 2, text, fontsize=6.8, color='#15803D', fontweight='bold')
        else:
            c_arrow = '#166534' if forward else '#991B1B'
            ls = '-' if forward else '--'
            ax.annotate('', xy=(x2, y), xytext=(x1, y),
                        arrowprops=dict(arrowstyle='->', color=c_arrow, lw=1.3, linestyle=ls))
            ax.text((x1 + x2)/2, y + 1.2, text, fontsize=6.8, ha='center', va='bottom', color=c_msg, fontweight='semibold')

    # Caption
    ax.text(50, 4, "Fig. 4.5 Sequence Diagram: Full Pipeline Execution", fontsize=12, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    out_path = os.path.join(OUTPUT_DIR, "fig_4_5_sequence_diagram.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


# ==============================================================================
# 6. FIG 4.6: ENTITY-RELATIONSHIP (E-R) DIAGRAM
# ==============================================================================
def generate_fig_4_6():
    fig, ax = plt.subplots(figsize=(10, 10.5), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')

    c_ent = '#D9E8F5'
    c_ent_b = '#3B6E9F'
    c_rel = '#FFF2CC'
    c_rel_b = '#D6B656'

    # Title
    ax.text(50, 96, "Fig 4.6 Entity-Relationship (E-R) Schema", fontsize=13, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    # Entities definitions: (Name, X, Y, W, H, Attributes)
    entities = [
        ("FARM PLOT", 12, 75, 24, 15, "plot_id (PK)\ndistrict, taluk\nfarm_size_acres\nirrigation_type"),
        ("SOIL PROFILE", 64, 75, 26, 15, "soil_id (PK)\nnitrogen, phosphorus\npotassium, ph, oc\nzinc, iron, ec"),
        ("CROP CANDIDATE", 12, 44, 24, 16, "crop_id (PK)\ncrop_name\nwater_regime\nsuitability_score\nrecommendation_status"),
        ("FERTILIZER PLAN", 64, 44, 26, 16, "plan_id (PK)\ntarget_npk_deficit\ncommercial_bags_count\ncompatibility_status\norganic_substitution_pct"),
        ("CULTIVATION ECONOMICS", 12, 13, 26, 16, "economics_id (PK)\ntotal_cultivation_cost\ngross_revenue\nnet_profit\nreturn_on_investment_pct"),
        ("AI ADVISORY DOSSIER", 64, 13, 26, 16, "dossier_id (PK)\nfarm_intelligence_score\nprioritized_alerts\ntrilingual_narrative\nprovenance_status")
    ]

    for name, x, y, w, h, attrs in entities:
        # Entity Header
        hdr = FancyBboxPatch((x, y + h - 4.5), w, 4.5, boxstyle="round,pad=0,rounding_size=0.6",
                             facecolor=c_ent_b, edgecolor=c_ent_b, linewidth=1.2)
        ax.add_patch(hdr)
        ax.text(x + w/2, y + h - 2.25, name, fontsize=7.8, fontweight='bold', color='white', ha='center', va='center')

        # Entity Body
        body = FancyBboxPatch((x, y), w, h - 4.5, boxstyle="round,pad=0,rounding_size=0.6",
                              facecolor=c_ent, edgecolor=c_ent_b, linewidth=1.2)
        ax.add_patch(body)
        ax.text(x + 1.5, y + (h - 4.5)/2, attrs, fontsize=6.8, color='#0f172a', va='center', linespacing=1.35)

    # Relationship Connectors with diamonds
    # Relationship 1: FARM PLOT -- characterizes -- SOIL PROFILE
    ax.plot([36, 64], [82.5, 82.5], color='#334155', lw=1.4)
    r1 = FancyBboxPatch((46, 79.5), 8, 6, boxstyle="round,pad=0,rounding_size=0.5", facecolor=c_rel, edgecolor=c_rel_b, lw=1.1)
    ax.add_patch(r1)
    ax.text(50, 82.5, "1:1", fontsize=7.5, fontweight='bold', color='#92400E', ha='center', va='center')

    # Relationship 2: FARM PLOT -- evaluates -- CROP CANDIDATE
    ax.plot([24, 24], [75, 60], color='#334155', lw=1.4)
    r2 = FancyBboxPatch((20, 64.5), 8, 6, boxstyle="round,pad=0,rounding_size=0.5", facecolor=c_rel, edgecolor=c_rel_b, lw=1.1)
    ax.add_patch(r2)
    ax.text(24, 67.5, "1:N", fontsize=7.5, fontweight='bold', color='#92400E', ha='center', va='center')

    # Relationship 3: CROP CANDIDATE -- requires -- FERTILIZER PLAN
    ax.plot([36, 64], [52, 52], color='#334155', lw=1.4)
    r3 = FancyBboxPatch((46, 49), 8, 6, boxstyle="round,pad=0,rounding_size=0.5", facecolor=c_rel, edgecolor=c_rel_b, lw=1.1)
    ax.add_patch(r3)
    ax.text(50, 52, "1:1", fontsize=7.5, fontweight='bold', color='#92400E', ha='center', va='center')

    # Relationship 4: CROP CANDIDATE -- yields -- CULTIVATION ECONOMICS
    ax.plot([24, 24], [44, 29], color='#334155', lw=1.4)
    r4 = FancyBboxPatch((20, 33.5), 8, 6, boxstyle="round,pad=0,rounding_size=0.5", facecolor=c_rel, edgecolor=c_rel_b, lw=1.1)
    ax.add_patch(r4)
    ax.text(24, 36.5, "1:1", fontsize=7.5, fontweight='bold', color='#92400E', ha='center', va='center')

    # Relationship 5: CULTIVATION ECONOMICS -- synthesizes -- AI ADVISORY DOSSIER
    ax.plot([38, 64], [21, 21], color='#334155', lw=1.4)
    r5 = FancyBboxPatch((47, 18), 8, 6, boxstyle="round,pad=0,rounding_size=0.5", facecolor=c_rel, edgecolor=c_rel_b, lw=1.1)
    ax.add_patch(r5)
    ax.text(51, 21, "1:1", fontsize=7.5, fontweight='bold', color='#92400E', ha='center', va='center')

    # Caption
    ax.text(50, 3.5, "Fig. 4.6 Entity-Relationship (E-R) Diagram", fontsize=12, fontweight='bold', fontfamily='DejaVu Serif', ha='center', color='#0f172a')

    out_path = os.path.join(OUTPUT_DIR, "fig_4_6_er_diagram.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


if __name__ == "__main__":
    generate_fig_4_5()
    generate_fig_4_6()
    print("All sequence and ER diagrams generated!")
