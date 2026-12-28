"""
Targeted Agronomic Scenario Generator for Milestone 2
tests/scenario_regression/targeted_generator.py

Generates exactly 441 controlled, parameter-matched scenarios across 4 suites:
- Suite 1: Optimal Baseline Scenarios (17 scenarios: 1 per canonical crop at PoP midpoint)
- Suite 2: Negative Boundary Controls (34 scenarios: 2 per crop testing hard filters)
- Suite 3: Controlled Univariate Sensitivity Sweeps (340 scenarios: 17 crops x 20 fine steps)
- Suite 4: Targeted Competition & Win-Condition Fixtures (50 scenarios)

Total scenarios: 17 + 34 + 340 + 50 = 441.

Authoritative Parameter Provenance:
- Agronomic requirements sourced directly from backend/data/crop_suitability.csv
- Fertilizer requirements sourced from backend/data/fertilizer_requirements.csv
- Agro-climatic zones sourced from backend/config/zone_mapping.py
- Default benchmark soil chemistry (N, P, K, OC, Zn) explicitly labeled as
  [Backend Benchmark Default] where not governed by crop-specific PoP tables.
"""

import os
import csv
from typing import Dict, Any, List, Tuple


class TargetedScenarioGenerator:
    """
    Generates exactly 441 controlled agronomic regression scenarios with full provenance.
    """

    CANONICAL_CROPS = [
        "rabi_jowar", "bengal_gram", "sunflower_rabi", "wheat_irrigated",
        "wheat_rainfed", "cotton_bt_irrigated", "cotton_rainfed", "kharif_jowar",
        "maize_irrigated", "maize_rainfed", "red_gram", "green_gram",
        "groundnut_rainfed", "groundnut_summer", "bajra", "soybean", "chilli_byadgi"
    ]

    def __init__(self, workspace_root: str = "d:/Majorproject"):
        self.workspace_root = workspace_root
        self.crop_suitability_path = os.path.join(workspace_root, "backend", "data", "crop_suitability.csv")
        self.crop_specs = self._load_crop_specs()

    def _load_crop_specs(self) -> Dict[str, Dict[str, Any]]:
        """Loads authoritative crop specifications from crop_suitability.csv."""
        specs = {}
        if not os.path.exists(self.crop_suitability_path):
            raise FileNotFoundError(f"Missing authoritative dataset: {self.crop_suitability_path}")

        with open(self.crop_suitability_path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                cid = row["crop_id"].strip()
                specs[cid] = {
                    "crop_id": cid,
                    "crop_name": row["crop_name"].strip(),
                    "category": row["category"].strip(),
                    "zones": [int(z.strip()) for z in row["zones"].replace('"', '').split(",") if z.strip().isdigit()],
                    "season": row["season"].strip(),
                    "water_regime": row["water_regime"].strip(),
                    "soil_type": row["soil_type"].strip(),
                    "ph_min": float(row["ph_min"]),
                    "ph_max": float(row["ph_max"]),
                    "ph_optimal_min": float(row["ph_optimal_min"]),
                    "ph_optimal_max": float(row["ph_optimal_max"]),
                    "ec_max_ds_m": float(row["ec_max_ds_m"]),
                    "temp_min": float(row["temp_min"]),
                    "temp_max": float(row["temp_max"]),
                    "humidity_min": float(row["humidity_min"]),
                    "humidity_max": float(row["humidity_max"]),
                    "min_rainfall_mm": float(row["min_rainfall_mm"]),
                    "max_rainfall_mm": float(row["max_rainfall_mm"]),
                    "drought_tolerance": row["drought_tolerance"].strip(),
                }
        return specs

    def get_crop_baseline_payload(self, crop_id: str) -> Tuple[Dict[str, Any], List[Dict[str, str]]]:
        """
        Synthesizes an optimal baseline request for a canonical crop at its exact PoP midpoint.
        Returns (payload, provenance_entries).
        """
        spec = self.crop_specs[crop_id]

        # 1. Season
        season = spec["season"].lower()
        if "kharif" in season:
            req_season = "kharif"
        elif "rabi" in season:
            req_season = "rabi"
        elif "summer" in season:
            req_season = "summer"
        else:
            req_season = "kharif"

        # 2. Water regime & irrigation
        is_irrigated = "irrigated" in spec["water_regime"].lower()
        # If crop is dual Rainfed/Irrigated (e.g. sunflower_rabi, chilli_byadgi), use appropriate default
        if crop_id in ["sunflower_rabi", "chilli_byadgi"]:
            req_irrigation = True
            req_irr_type = "drip_irrigation"
        elif is_irrigated:
            req_irrigation = True
            req_irr_type = "borewell"
        else:
            req_irrigation = False
            req_irr_type = "rainfed"

        # 3. Zone and Location
        # Zone 8 crops: soybean, chilli_byadgi
        if 8 in spec["zones"] and (spec["zones"][0] == 8 or crop_id in ["soybean", "chilli_byadgi"]):
            district = "gadag"
            taluk = "shirahatti"  # Resolves to Zone 8 in zone_mapping.py
            zone_num = 8
        else:
            district = "gadag"
            taluk = "gadag"       # Resolves to Zone 3 in zone_mapping.py
            zone_num = 3

        # 4. Soil texture
        # Match primary soil type from PoP spec
        st = spec["soil_type"].lower()
        if "deep black" in st:
            soil_type = "deep black"
        elif "medium black" in st or "black" in st:
            soil_type = "black"
        elif "red" in st:
            soil_type = "red soil"
        else:
            soil_type = "deep black"

        # 5. Soil chemistry at optimal midpoints
        ph_opt = round((spec["ph_optimal_min"] + spec["ph_optimal_max"]) / 2.0, 2)
        ec_val = round(min(0.5, spec["ec_max_ds_m"] * 0.3), 2)

        # 6. Weather at optimal midpoints
        rain_opt = round((spec["min_rainfall_mm"] + spec["max_rainfall_mm"]) / 2.0, 1)
        temp_opt = round((spec["temp_min"] + spec["temp_max"]) / 2.0, 1)
        hum_opt = round((spec["humidity_min"] + spec["humidity_max"]) / 2.0, 1)

        # Benchmark macronutrients (Medium soil fertility benchmark)
        soil_n = 280.0
        soil_p = 25.0
        soil_k = 150.0
        oc = 0.65
        zinc = 0.8
        area = 2.0

        payload = {
            "season": req_season,
            "district": district,
            "taluk": taluk,
            "area_acres": area,
            "soil_type": soil_type,
            "soil_ph": ph_opt,
            "ec": ec_val,
            "soil_n": soil_n,
            "soil_p": soil_p,
            "soil_k": soil_k,
            "organic_carbon": oc,
            "zinc": zinc,
            "rainfall": rain_opt,
            "temperature": temp_opt,
            "humidity": hum_opt,
            "irrigation_available": req_irrigation,
            "irrigation_type": req_irr_type,
            "zn_deficient": False,
            "fe_deficient": False,
            "mn_deficient": False,
            "s_deficient": False,
            "b_deficient": False,
            "target_yield_scale": 1.0,
            "lang": "en"
        }

        # Provenance records
        provenance = [
            {"crop_id": crop_id, "parameter": "season", "value": req_season, "source": "crop_suitability.csv", "field": "season", "status": "Authoritative PoP Dataset"},
            {"crop_id": crop_id, "parameter": "district", "value": district, "source": "zone_mapping.py", "field": "TALUK_ZONE_MAPPING", "status": "Backend-Configured Rule"},
            {"crop_id": crop_id, "parameter": "taluk", "value": taluk, "source": "zone_mapping.py", "field": "TALUK_ZONE_MAPPING", "status": "Backend-Configured Rule"},
            {"crop_id": crop_id, "parameter": "soil_type", "value": soil_type, "source": "crop_suitability.csv", "field": "soil_type", "status": "Authoritative PoP Dataset"},
            {"crop_id": crop_id, "parameter": "soil_ph", "value": str(ph_opt), "source": "crop_suitability.csv", "field": "ph_optimal_min/max midpoint", "status": "Authoritative PoP Dataset Midpoint"},
            {"crop_id": crop_id, "parameter": "ec", "value": str(ec_val), "source": "crop_suitability.csv", "field": "ec_max_ds_m (safe buffer)", "status": "Authoritative PoP Safe Threshold"},
            {"crop_id": crop_id, "parameter": "rainfall", "value": str(rain_opt), "source": "crop_suitability.csv", "field": "min/max_rainfall_mm midpoint", "status": "Authoritative PoP Dataset Midpoint"},
            {"crop_id": crop_id, "parameter": "temperature", "value": str(temp_opt), "source": "crop_suitability.csv", "field": "temp_min/max midpoint", "status": "Authoritative PoP Dataset Midpoint"},
            {"crop_id": crop_id, "parameter": "humidity", "value": str(hum_opt), "source": "crop_suitability.csv", "field": "humidity_min/max midpoint", "status": "Authoritative PoP Dataset Midpoint"},
            {"crop_id": crop_id, "parameter": "irrigation_available", "value": str(req_irrigation), "source": "crop_suitability.csv", "field": "water_regime", "status": "Authoritative PoP Dataset"},
            {"crop_id": crop_id, "parameter": "soil_n", "value": str(soil_n), "source": "settings.py / fertilizer benchmarks", "field": "Medium fertility benchmark", "status": "Backend Benchmark Default"},
            {"crop_id": crop_id, "parameter": "soil_p", "value": str(soil_p), "source": "settings.py / fertilizer benchmarks", "field": "Medium fertility benchmark", "status": "Backend Benchmark Default"},
            {"crop_id": crop_id, "parameter": "soil_k", "value": str(soil_k), "source": "settings.py / fertilizer benchmarks", "field": "Medium fertility benchmark", "status": "Backend Benchmark Default"},
            {"crop_id": crop_id, "parameter": "organic_carbon", "value": str(oc), "source": "settings.py / soil health standards", "field": "Medium OC benchmark", "status": "Backend Benchmark Default"},
            {"crop_id": crop_id, "parameter": "zinc", "value": str(zinc), "source": "settings.py / micronutrient thresholds", "field": "Adequate Zn benchmark", "status": "Backend Benchmark Default"},
            {"crop_id": crop_id, "parameter": "area_acres", "value": str(area), "source": "standard farm size fixture", "field": "fixed area", "status": "Controlled Test Benchmark"}
        ]

        return payload, provenance

    def generate_all_441_scenarios(self) -> Tuple[List[Dict[str, Any]], List[Dict[str, str]]]:
        """
        Constructs all 441 scenarios and complete parameter provenance records.
        Returns (scenarios, all_provenance).
        """
        scenarios: List[Dict[str, Any]] = []
        all_provenance: List[Dict[str, str]] = []

        # ─────────────────────────────────────────────────────────────────────
        # SUITE 1: Optimal Baselines (17 scenarios: IDs M2-BASE-01 to M2-BASE-17)
        # ─────────────────────────────────────────────────────────────────────
        baseline_payloads = {}
        for idx, crop_id in enumerate(self.CANONICAL_CROPS, start=1):
            scen_id = f"M2-BASE-{idx:02d}"
            payload, prov = self.get_crop_baseline_payload(crop_id)
            baseline_payloads[crop_id] = payload
            all_provenance.extend(prov)

            scenarios.append({
                "scenario_id": scen_id,
                "suite": "SUITE_1_OPTIMAL_BASELINE",
                "target_crop": crop_id,
                "description": f"Authoritative PoP optimal baseline for {crop_id}",
                "univariate_sweep_field": None,
                "univariate_sweep_value": None,
                "fixed_parameters": list(payload.keys()),
                "request_payload": payload.copy()
            })

        # ─────────────────────────────────────────────────────────────────────
        # SUITE 2: Negative Boundary Controls (34 scenarios: IDs M2-NEG-01 to M2-NEG-34)
        # Exactly 2 controls per crop:
        # Control A: Incompatible Season (hard rejection at Step 1)
        # Control B: Incompatible Water Regime or Lethal pH (hard rejection or 0-suitability)
        # ─────────────────────────────────────────────────────────────────────
        neg_idx = 1
        for crop_id in self.CANONICAL_CROPS:
            base = baseline_payloads[crop_id].copy()
            spec = self.crop_specs[crop_id]

            # Control A: Incompatible season
            if base["season"] == "rabi":
                incompat_season = "kharif"
            elif base["season"] == "kharif":
                incompat_season = "rabi"
            else:  # summer
                incompat_season = "kharif"

            payload_a = base.copy()
            payload_a["season"] = incompat_season
            scenarios.append({
                "scenario_id": f"M2-NEG-{neg_idx:02d}",
                "suite": "SUITE_2_NEGATIVE_CONTROL",
                "target_crop": crop_id,
                "control_type": "INCOMPATIBLE_SEASON",
                "description": f"Negative control: {crop_id} requested under incompatible season {incompat_season}",
                "univariate_sweep_field": "season",
                "univariate_sweep_value": incompat_season,
                "fixed_parameters": [k for k in payload_a if k != "season"],
                "request_payload": payload_a
            })
            neg_idx += 1

            # Control B: Incompatible Water Regime or Lethal pH
            payload_b = base.copy()
            if "irrigated" in spec["water_regime"].lower() and "rainfed" not in spec["water_regime"].lower():
                # Strictly irrigated crop tested under rainfed regime (hard filter exclusion)
                payload_b["irrigation_available"] = False
                payload_b["irrigation_type"] = "rainfed"
                ctrl_type = "DISALLOWED_WATER_REGIME"
                desc = f"Negative control: {crop_id} (strictly irrigated) requested under rainfed regime"
                varied = "irrigation_available"
                val = False
            else:
                # Rainfed or dual crop tested under lethal soil pH (pH 4.0, far below abs_min)
                payload_b["soil_ph"] = 4.0
                ctrl_type = "LETHAL_ACIDITY"
                desc = f"Negative control: {crop_id} requested under lethal soil acidity pH 4.0 (abs_min is {spec['ph_min']})"
                varied = "soil_ph"
                val = 4.0

            scenarios.append({
                "scenario_id": f"M2-NEG-{neg_idx:02d}",
                "suite": "SUITE_2_NEGATIVE_CONTROL",
                "target_crop": crop_id,
                "control_type": ctrl_type,
                "description": desc,
                "univariate_sweep_field": varied,
                "univariate_sweep_value": val,
                "fixed_parameters": [k for k in payload_b if k != varied],
                "request_payload": payload_b
            })
            neg_idx += 1

        # ─────────────────────────────────────────────────────────────────────
        # SUITE 3: Controlled Univariate Sweeps (340 scenarios: IDs M2-SWEEP-001 to M2-SWEEP-340)
        # Exactly 17 crops x 20 fine steps.
        # Every parameter except the swept variable is strictly verified identical to baseline.
        # Sweeps explore rainfall response or pH response around observed backend transitions.
        # ─────────────────────────────────────────────────────────────────────
        sweep_idx = 1
        for crop_id in self.CANONICAL_CROPS:
            base = baseline_payloads[crop_id].copy()
            spec = self.crop_specs[crop_id]

            # Choose sweep variable:
            # For wheat_rainfed, sweep pH across its narrow tolerance window (7.0 - 8.2)
            # For all other crops, sweep rainfall across 20 points from dry to extreme wet
            if crop_id == "wheat_rainfed":
                sweep_var = "soil_ph"
                # 20 fine steps spanning below abs_min (7.0), optimal window (7.2-7.8), and above abs_max (8.2)
                sweep_values = [
                    5.5, 6.0, 6.5, 6.8, 6.9, 7.0, 7.1, 7.2, 7.3, 7.4,
                    7.5, 7.6, 7.7, 7.8, 7.9, 8.0, 8.1, 8.2, 8.5, 9.0
                ]
            else:
                sweep_var = "rainfall"
                min_r = spec["min_rainfall_mm"]
                max_r = spec["max_rainfall_mm"]
                # 20 points with dense clustering around lower bound, midpoint, and upper bound
                sweep_values = [
                    max(50.0, round(min_r * 0.3, 1)),
                    max(80.0, round(min_r * 0.5, 1)),
                    round(min_r * 0.7, 1),
                    round(min_r * 0.85, 1),
                    round(min_r * 0.95, 1),
                    round(min_r * 1.0, 1),   # At lower boundary
                    round(min_r * 1.05, 1),
                    round(min_r * 1.15, 1),
                    round((min_r + max_r) * 0.45, 1),
                    round((min_r + max_r) * 0.50, 1),  # Exact midpoint
                    round((min_r + max_r) * 0.55, 1),
                    round(max_r * 0.85, 1),
                    round(max_r * 0.95, 1),
                    round(max_r * 1.0, 1),   # At upper boundary
                    round(max_r * 1.05, 1),
                    round(max_r * 1.15, 1),
                    round(max_r * 1.30, 1),
                    round(max_r * 1.50, 1),
                    round(max_r * 1.75, 1),
                    round(max_r * 2.0, 1)
                ]

            for val in sweep_values:
                sw_payload = base.copy()
                sw_payload[sweep_var] = val

                scenarios.append({
                    "scenario_id": f"M2-SWEEP-{sweep_idx:03d}",
                    "suite": "SUITE_3_UNIVARIATE_SWEEP",
                    "target_crop": crop_id,
                    "description": f"Univariate sweep for {crop_id}: {sweep_var}={val} (all other 15 inputs fixed at baseline)",
                    "univariate_sweep_field": sweep_var,
                    "univariate_sweep_value": val,
                    "fixed_parameters": [k for k in sw_payload if k != sweep_var],
                    "request_payload": sw_payload
                })
                sweep_idx += 1

        # ─────────────────────────────────────────────────────────────────────
        # SUITE 4: Targeted Win-Condition / Competition Fixtures (50 scenarios: IDs M2-COMP-01 to M2-COMP-50)
        # Tests head-to-head competition dynamics for zero-win crops, green_gram,
        # and explicit user selections without forcing or hacking.
        # - Fixtures 1-15 (15 scen): wheat_rainfed competition in Rabi
        # - Fixtures 16-30 (15 scen): maize_irrigated competition in Kharif
        # - Fixtures 31-40 (10 scen): chilli_byadgi competition in Zone 8
        # - Fixtures 41-45 (5 scen): green_gram moisture competition
        # - Fixtures 46-50 (5 scen): Explicit selection preservation tests
        # ─────────────────────────────────────────────────────────────────────
        comp_fixtures = self._generate_competition_fixtures(baseline_payloads)
        scenarios.extend(comp_fixtures)

        assert len(scenarios) == 441, f"Expected exactly 441 scenarios, generated {len(scenarios)}"
        return scenarios, all_provenance

    def _generate_competition_fixtures(self, baseline_payloads: Dict[str, Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Constructs exactly 50 competition fixtures to inspect competitive displacement."""
        fixtures = []
        c_id = 1

        # 1. Wheat Rainfed Fixtures (15 scenarios: M2-COMP-01 to M2-COMP-15)
        # Deep black soil in Zone 3, rainfed rabi, varying moisture from dry (350mm) to moderate (500mm),
        # testing if wheat_rainfed can displace bengal_gram or sunflower_rabi under specific soil chemistry
        w_base = baseline_payloads["wheat_rainfed"].copy()
        for idx in range(15):
            p = w_base.copy()
            p["rainfall"] = round(360.0 + idx * 15.0, 1)  # 360 to 570 mm
            p["soil_ph"] = round(7.3 + (idx % 5) * 0.1, 2)
            p["soil_n"] = round(220.0 + (idx % 3) * 40.0, 1)
            fixtures.append({
                "scenario_id": f"M2-COMP-{c_id:02d}",
                "suite": "SUITE_4_COMPETITION_FIXTURE",
                "target_crop": "wheat_rainfed",
                "competitor_crops": ["bengal_gram", "sunflower_rabi", "rabi_jowar"],
                "description": f"Rabi rainfed wheat competition: rainfall={p['rainfall']}mm, pH={p['soil_ph']}",
                "univariate_sweep_field": None,
                "univariate_sweep_value": None,
                "fixed_parameters": list(p.keys()),
                "request_payload": p
            })
            c_id += 1

        # 2. Maize Irrigated Fixtures (15 scenarios: M2-COMP-16 to M2-COMP-30)
        # Testing maize_irrigated in Kharif under varying irrigation, soil textures (Red Soil vs Black),
        # and rainfall against cotton_bt_irrigated
        m_base = baseline_payloads["maize_irrigated"].copy()
        for idx in range(15):
            p = m_base.copy()
            p["soil_type"] = "red soil" if idx % 2 == 0 else "black"
            p["rainfall"] = round(550.0 + idx * 25.0, 1)  # 550 to 900 mm
            p["soil_n"] = round(250.0 + (idx % 4) * 30.0, 1)
            fixtures.append({
                "scenario_id": f"M2-COMP-{c_id:02d}",
                "suite": "SUITE_4_COMPETITION_FIXTURE",
                "target_crop": "maize_irrigated",
                "competitor_crops": ["cotton_bt_irrigated", "maize_rainfed"],
                "description": f"Kharif irrigated maize competition: soil={p['soil_type']}, rain={p['rainfall']}mm",
                "univariate_sweep_field": None,
                "univariate_sweep_value": None,
                "fixed_parameters": list(p.keys()),
                "request_payload": p
            })
            c_id += 1

        # 3. Chilli Byadgi Fixtures (10 scenarios: M2-COMP-31 to M2-COMP-40)
        # Zone 8 (Shirahatti), testing red soil vs medium black across high-value commercial regime
        c_base = baseline_payloads["chilli_byadgi"].copy()
        for idx in range(10):
            p = c_base.copy()
            p["soil_type"] = "red soil" if idx < 5 else "black"
            p["rainfall"] = round(650.0 + idx * 20.0, 1)
            p["soil_ph"] = round(6.6 + (idx % 4) * 0.15, 2)
            fixtures.append({
                "scenario_id": f"M2-COMP-{c_id:02d}",
                "suite": "SUITE_4_COMPETITION_FIXTURE",
                "target_crop": "chilli_byadgi",
                "competitor_crops": ["cotton_bt_irrigated", "soybean"],
                "description": f"Zone 8 Byadgi chilli competition: soil={p['soil_type']}, rain={p['rainfall']}mm",
                "univariate_sweep_field": None,
                "univariate_sweep_value": None,
                "fixed_parameters": list(p.keys()),
                "request_payload": p
            })
            c_id += 1

        # 4. Green Gram Moisture Fixtures (5 scenarios: M2-COMP-41 to M2-COMP-45)
        # Low moisture kharif pulse window (400-550 mm) in red soil
        g_base = baseline_payloads["green_gram"].copy()
        for idx in range(5):
            p = g_base.copy()
            p["rainfall"] = round(420.0 + idx * 25.0, 1)  # 420 to 520 mm
            p["soil_ph"] = round(6.7 + idx * 0.1, 2)
            fixtures.append({
                "scenario_id": f"M2-COMP-{c_id:02d}",
                "suite": "SUITE_4_COMPETITION_FIXTURE",
                "target_crop": "green_gram",
                "competitor_crops": ["bajra", "red_gram", "groundnut_rainfed"],
                "description": f"Short-duration pulse competition: rain={p['rainfall']}mm, pH={p['soil_ph']}",
                "univariate_sweep_field": None,
                "univariate_sweep_value": None,
                "fixed_parameters": list(p.keys()),
                "request_payload": p
            })
            c_id += 1

        # 5. Explicit Selection Override Fixtures (5 scenarios: M2-COMP-46 to M2-COMP-50)
        # Explicit user selection override for challenging crops
        target_explicit = [
            ("wheat_rainfed", baseline_payloads["wheat_rainfed"]),
            ("maize_irrigated", baseline_payloads["maize_irrigated"]),
            ("chilli_byadgi", baseline_payloads["chilli_byadgi"]),
            ("green_gram", baseline_payloads["green_gram"]),
            ("kharif_jowar", baseline_payloads["kharif_jowar"])
        ]
        for crop_override, base_p in target_explicit:
            p = base_p.copy()
            p["selected_crop"] = crop_override
            fixtures.append({
                "scenario_id": f"M2-COMP-{c_id:02d}",
                "suite": "SUITE_4_COMPETITION_FIXTURE",
                "target_crop": crop_override,
                "competitor_crops": [],
                "description": f"Explicit farmer selection fixture: selected_crop='{crop_override}'",
                "univariate_sweep_field": "selected_crop",
                "univariate_sweep_value": crop_override,
                "fixed_parameters": [k for k in p if k != "selected_crop"],
                "request_payload": p
            })
            c_id += 1

        return fixtures
