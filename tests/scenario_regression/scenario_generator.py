"""
Deterministic Farm Scenario Generator
tests/scenario_regression/scenario_generator.py

Generates valid, reproducible farm-analysis requests under controlled random seeds.
Designed to exercise the full agronomic decision space of the 15-stage FertiOpt-AI pipeline.

Governance Safeguards:
- Always provides a valid non-null rainfall value (prevents pipeline defect float(None)).
- Adheres strictly to the Pydantic FarmAnalysisRequest schema.
- Uses standard pseudo-random number generator (random.Random(seed)) for bitwise reproducibility.
- Preserves the exact request payload and metadata for every scenario.
"""

import random
from typing import Dict, Any, List, Optional


class ScenarioGenerator:
    """
    Deterministic scenario generator for agronomic regression testing.
    """

    SUPPORTED_CROPS = [
        "rabi_jowar", "bengal_gram", "sunflower_rabi", "wheat_irrigated",
        "wheat_rainfed", "cotton_bt_irrigated", "cotton_rainfed", "kharif_jowar",
        "maize_irrigated", "maize_rainfed", "red_gram", "green_gram",
        "groundnut_rainfed", "groundnut_summer", "bajra", "soybean", "chilli_byadgi"
    ]

    DISTRICTS = [
        "gadag", "dharwad", "haveri", "belagavi",
        "vijayapura", "kalaburagi", "raichur", "bagalkot"
    ]

    GADAG_TALUKS = [
        "gadag", "gajendragad", "lakshmeshwar", "mundargi",
        "nargund", "ron", "shirahatti"
    ]

    SOIL_TYPES = [
        "deep black", "black", "red soil", "loamy", "clayey", "sandy"
    ]

    SEASONS = ["kharif", "rabi", "summer"]

    IRRIGATION_TYPES = [
        "electric_pump", "diesel_pump", "drip_irrigation",
        "canal", "borewell", "sprinkler"
    ]

    FARM_AREAS = [
        0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 7.5, 10.0, 15.0, 25.0
    ]

    def __init__(self, seed: int = 42, version: str = "1.0.0"):
        self.seed = seed
        self.version = version
        self.rng = random.Random(seed)

    def generate_scenarios(self, count: int = 100) -> List[Dict[str, Any]]:
        """
        Generates a list of deterministic farm analysis scenarios.
        
        Args:
            count: Number of scenarios to generate.
            
        Returns:
            List of dictionaries containing scenario metadata and request payloads.
        """
        # Re-initialize RNG with fixed seed to guarantee idempotence
        self.rng = random.Random(self.seed)
        scenarios = []

        for idx in range(1, count + 1):
            pad = 5 if count >= 10000 else 4
            scenario_id = f"SCEN-{self.seed}-{idx:0{pad}d}"
            payload = self._generate_single_payload(idx)
            
            scenarios.append({
                "scenario_id": scenario_id,
                "seed": self.seed,
                "index": idx,
                "generator_version": self.version,
                "request_payload": payload,
            })

        return scenarios

    def _generate_single_payload(self, idx: int) -> Dict[str, Any]:
        """Synthesizes a single valid FarmAnalysisRequest payload."""
        # Season selection (weighted: 50% kharif, 40% rabi, 10% summer)
        season_roll = self.rng.random()
        if season_roll < 0.50:
            season = "kharif"
        elif season_roll < 0.90:
            season = "rabi"
        else:
            season = "summer"

        # District selection (Gadag prioritized for soil dataset coverage)
        if self.rng.random() < 0.50:
            district = "gadag"
            taluk = self.rng.choice(self.GADAG_TALUKS) if self.rng.random() < 0.75 else None
        else:
            district = self.rng.choice(self.DISTRICTS[1:])
            taluk = None

        # Soil parameters spanning UAS Dharwad fertility bins (Low, Medium, High)
        # N: low < 280, medium 280-560
        soil_n = round(self.rng.uniform(110.0, 480.0), 1)
        # P: low < 22.5, medium 22.5-55, high > 55
        soil_p = round(self.rng.uniform(12.0, 85.0), 1)
        # K: low < 125, medium 125-300, high > 300
        soil_k = round(self.rng.uniform(85.0, 420.0), 1)
        soil_ph = round(self.rng.uniform(5.8, 8.6), 2)
        oc = round(self.rng.uniform(0.30, 1.40), 2)
        zinc = round(self.rng.uniform(0.40, 2.80), 2)
        iron = round(self.rng.uniform(3.0, 16.0), 2)
        manganese = round(self.rng.uniform(1.2, 5.5), 2)
        soil_type = self.rng.choice(self.SOIL_TYPES)

        # Weather parameters
        # SAFEGUARD: Rainfall is always a non-null float to prevent backend TypeError
        if season == "summer":
            rainfall = round(self.rng.uniform(50.0, 250.0), 1)
            temperature = round(self.rng.uniform(28.0, 41.0), 1)
            humidity = round(self.rng.uniform(30.0, 60.0), 1)
        elif season == "rabi":
            rainfall = round(self.rng.uniform(200.0, 600.0), 1)
            temperature = round(self.rng.uniform(18.0, 31.0), 1)
            humidity = round(self.rng.uniform(40.0, 70.0), 1)
        else: # kharif
            rainfall = round(self.rng.uniform(450.0, 1150.0), 1)
            temperature = round(self.rng.uniform(24.0, 35.0), 1)
            humidity = round(self.rng.uniform(50.0, 85.0), 1)

        # Farm Area: realistic farm size distribution with exact boundary pins
        area_acres = self.rng.choice(self.FARM_AREAS)

        # Irrigation parameters
        irr_avail = self.rng.random() < 0.75
        irr_type = self.rng.choice(self.IRRIGATION_TYPES) if irr_avail else "rainfed"

        # Electrical Conductivity & Organic Carbon
        ec = round(self.rng.uniform(0.25, 1.60), 2)

        # Deficiency flags (~12% chance each)
        zn_def = self.rng.random() < 0.12
        fe_def = self.rng.random() < 0.12
        mn_def = self.rng.random() < 0.10
        s_def = self.rng.random() < 0.12
        b_def = self.rng.random() < 0.10

        # Crop override: ~90% auto recommendation, ~10% explicit selection to test mode preservation
        if self.rng.random() < 0.10:
            selected_crop = self.rng.choice(self.SUPPORTED_CROPS)
        else:
            selected_crop = None

        payload: Dict[str, Any] = {
            "soil_n": soil_n,
            "soil_p": soil_p,
            "soil_k": soil_k,
            "soil_ph": soil_ph,
            "organic_carbon": oc,
            "zinc": zinc,
            "iron": iron,
            "manganese": manganese,
            "soil_type": soil_type,
            "zn_deficient": zn_def,
            "fe_deficient": fe_def,
            "mn_deficient": mn_def,
            "s_deficient": s_def,
            "b_deficient": b_def,
            "rainfall": rainfall,
            "temperature": temperature,
            "humidity": humidity,
            "season": season,
            "district": district,
            "area_acres": area_acres,
            "irrigation_available": irr_avail,
            "irrigation_type": irr_type,
            "ec": ec,
            "oc": oc,
            "target_yield_scale": 1.0,
            "lang": "en",
        }

        if taluk:
            payload["taluk"] = taluk

        if selected_crop:
            payload["selected_crop"] = selected_crop

        return payload
