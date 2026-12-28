"""
FertiOpt AI - Chapter 5 Table Image Generator
scripts/generate_chapter_5_table_images.py

Generates professional, high-resolution table box images for Chapter 5:
- Table 5.1: Programming Languages Used
- Table 5.2: Backend Packages and Libraries
- Table 5.3: Frontend Packages and Libraries
"""

import os
import matplotlib.pyplot as plt

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs", "report_diagrams")
os.makedirs(OUTPUT_DIR, exist_ok=True)

plt.rcParams['font.sans-serif'] = 'DejaVu Sans'
plt.rcParams['font.family'] = 'sans-serif'


# ==============================================================================
# TABLE 5.1: PROGRAMMING LANGUAGES USED
# ==============================================================================
def generate_table_5_1():
    fig, ax = plt.subplots(figsize=(10.5, 4.2), dpi=300)
    ax.axis('off')

    col_labels = ["Programming Language", "Version / Standard", "Operational Tier", "Key Role in FertiOpt AI Platform"]
    table_data = [
        ["Python", "3.10+ (64-bit)", "Backend Computational Core", "Executes 15-stage pipeline, in-memory matrix lookups, nutrient kinetics, and REST API in < 15 ms."],
        ["TypeScript", "5.2+", "Frontend Client Layer", "Enforces static compile-time type safety over complex agricultural models, eliminating runtime crashes."],
        ["HTML5 & SVG", "Living Standard (W3C)", "Presentation / Vector Graphics", "Renders semantic UI, custom vector pest/disease diagnostics, and the interactive Farm Digital Twin."],
        ["CSS3 (Tailwind)", "Modern PostCSS", "Styling Design System", "Provides responsive, utility-first styling with high-contrast themes across mobile, tablet, and desktop."]
    ]

    col_widths = [0.18, 0.16, 0.24, 0.42]

    table = ax.table(cellText=table_data, colLabels=col_labels, colWidths=col_widths,
                     cellLoc='left', loc='center')

    table.auto_set_font_size(False)
    table.set_fontsize(7.8)

    # Style header and rows
    c_header = '#D9E8F5'     # Light pastel blue
    c_header_txt = '#0F172A'
    c_alt_row = '#F8FAFC'

    for (row, col), cell in table.get_celld().items():
        cell.set_edgecolor('#94A3B8')
        cell.set_linewidth(1.1)
        if row == 0:
            cell.set_facecolor(c_header)
            cell.set_text_props(weight='bold', color=c_header_txt, ha='center')
            cell.set_height(0.18)
        else:
            cell.set_height(0.19)
            cell.set_facecolor(c_alt_row if row % 2 == 1 else 'white')
            if col in [0, 1]:
                cell.set_text_props(weight='bold', color='#1E293B')
            elif col == 2:
                cell.set_text_props(color='#0F766E')
            else:
                cell.set_text_props(color='#334155')

    plt.title("Table 5.1 Programming Languages and Environments Used", fontsize=11, fontweight='bold', fontfamily='DejaVu Serif', pad=14, color='#0F172A')
    out_path = os.path.join(OUTPUT_DIR, "table_5_1_languages_used.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


# ==============================================================================
# TABLE 5.2: BACKEND PACKAGES AND LIBRARIES
# ==============================================================================
def generate_table_5_2():
    fig, ax = plt.subplots(figsize=(10.5, 5.0), dpi=300)
    ax.axis('off')

    col_labels = ["Library / Package", "Version", "Functional Category", "Purpose & Technical Role in FertiOpt AI"]
    table_data = [
        ["FastAPI", "0.110.0", "Web Framework", "Asynchronous ASGI framework managing REST routing endpoints, client validation, and automated OpenAPI / Swagger docs."],
        ["Uvicorn", "0.28.0", "ASGI Web Server", "High-performance production server operating on uvloop event loop to achieve sustained sub-15ms execution latency."],
        ["Pydantic", "2.6.0", "Data Validation", "Rust-based validation core enforcing compile-time and runtime validation on inputs, preventing corrupted agricultural data."],
        ["NumPy", "1.26.0", "Numerical Computing", "Executes fast vectorized array operations for nutrient deficit kinetics and soil-test adjustment factor calculations."],
        ["Pandas", "2.2.0", "In-Memory Tabular Data", "Manages in-memory spatial lookups for 1,480 Gadag soil profiles, crop limits, and fertilizer catalogs with zero database locks."],
        ["Pytest", "8.0.0", "Test Automation", "Orchestrates 630+ automated unit tests, farm-size scaling invariance proofs, and the 10,000-scenario regression engine."]
    ]

    col_widths = [0.16, 0.12, 0.24, 0.48]

    table = ax.table(cellText=table_data, colLabels=col_labels, colWidths=col_widths,
                     cellLoc='left', loc='center')

    table.auto_set_font_size(False)
    table.set_fontsize(7.8)

    c_header = '#E2EFDA'     # Light pastel green
    c_header_txt = '#14532D'
    c_alt_row = '#F8FAFC'

    for (row, col), cell in table.get_celld().items():
        cell.set_edgecolor('#94A3B8')
        cell.set_linewidth(1.1)
        if row == 0:
            cell.set_facecolor(c_header)
            cell.set_text_props(weight='bold', color=c_header_txt, ha='center')
            cell.set_height(0.16)
        else:
            cell.set_height(0.14)
            cell.set_facecolor(c_alt_row if row % 2 == 1 else 'white')
            if col in [0, 1]:
                cell.set_text_props(weight='bold', color='#1E293B')
            elif col == 2:
                cell.set_text_props(color='#15803D')
            else:
                cell.set_text_props(color='#334155')

    plt.title("Table 5.2 Backend Packages and Computational Libraries", fontsize=11, fontweight='bold', fontfamily='DejaVu Serif', pad=14, color='#0F172A')
    out_path = os.path.join(OUTPUT_DIR, "table_5_2_backend_packages.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


# ==============================================================================
# TABLE 5.3: FRONTEND PACKAGES AND LIBRARIES
# ==============================================================================
def generate_table_5_3():
    fig, ax = plt.subplots(figsize=(10.5, 5.6), dpi=300)
    ax.axis('off')

    col_labels = ["Library / Package", "Version", "Functional Category", "Purpose & Technical Role in FertiOpt AI"]
    table_data = [
        ["React", "18.2.0", "Core UI Framework", "Declarative component-based frontend library building a high-performance Single Page Application (SPA) with concurrent rendering."],
        ["TypeScript", "5.2.0", "Type Safety", "Provides compile-time type definitions across farm setup, candidate dossiers, and companion dashboard state models."],
        ["Vite", "5.1.0", "Build Engine / Bundler", "Native ES modules build engine offering instant local dev boots and Rollup-optimized production bundles under 350 KB."],
        ["Tailwind CSS", "3.4.0", "Styling Framework", "Atomic utility-first styling engine ensuring responsive layouts, high-contrast themes, and compact purged stylesheets."],
        ["Framer Motion", "11.0.0", "Motion & Animation", "Hardware-accelerated declarative animations for the 15-stage pipeline visualizer and smooth tab transitions."],
        ["Wouter", "3.0.0", "Client Routing", "Minimalist, hash-free client-side routing library (~1.5 KB) managing instant view switches without page reloads."],
        ["Lucide React", "0.344.0", "Iconography", "Modern, accessible vector icon set delivering clear visual indicators across all agricultural dashboard cards."]
    ]

    col_widths = [0.16, 0.12, 0.24, 0.48]

    table = ax.table(cellText=table_data, colLabels=col_labels, colWidths=col_widths,
                     cellLoc='left', loc='center')

    table.auto_set_font_size(False)
    table.set_fontsize(7.8)

    c_header = '#FFF2CC'     # Light pastel yellow
    c_header_txt = '#92400E'
    c_alt_row = '#F8FAFC'

    for (row, col), cell in table.get_celld().items():
        cell.set_edgecolor('#94A3B8')
        cell.set_linewidth(1.1)
        if row == 0:
            cell.set_facecolor(c_header)
            cell.set_text_props(weight='bold', color=c_header_txt, ha='center')
            cell.set_height(0.15)
        else:
            cell.set_height(0.13)
            cell.set_facecolor(c_alt_row if row % 2 == 1 else 'white')
            if col in [0, 1]:
                cell.set_text_props(weight='bold', color='#1E293B')
            elif col == 2:
                cell.set_text_props(color='#B45309')
            else:
                cell.set_text_props(color='#334155')

    plt.title("Table 5.3 Frontend Packages and User Interface Libraries", fontsize=11, fontweight='bold', fontfamily='DejaVu Serif', pad=14, color='#0F172A')
    out_path = os.path.join(OUTPUT_DIR, "table_5_3_frontend_packages.png")
    plt.tight_layout()
    plt.savefig(out_path, dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Generated: {out_path}")


if __name__ == "__main__":
    generate_table_5_1()
    generate_table_5_2()
    generate_table_5_3()
    print("All Chapter 5 table box images generated successfully!")

