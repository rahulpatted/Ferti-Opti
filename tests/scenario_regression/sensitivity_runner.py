"""
Sensitivity Testing Harness
tests/scenario_regression/sensitivity_runner.py

Executes controlled 1-variable parameter sweeps (holding all other inputs constant)
against the authoritative /api/v1/analyze backend to test sensitivity invariants:
- Farm area scaling linearity (0.5 to 25.0 acres)
- Soil Nitrogen sensitivity (Low vs High N impact on Stage 7 fertilizer adjustment)
- Rainfall sensitivity (Drought vs High rainfall on Stage 2 / Stage 10 risks)

This module provides the baseline sensitivity methods for Milestone 1 validation
and will be expanded in Milestone 3.
"""

from typing import Dict, Any, List
from .test_client_adapter import TestClientAdapter


class SensitivityRunner:
    """
    Executes 1-variable sensitivity sweeps against the backend.
    """

    def __init__(self, adapter: TestClientAdapter = None):
        self.adapter = adapter or TestClientAdapter()

    def run_farm_size_sweep(
        self,
        base_payload: Dict[str, Any],
        areas: List[float] = None
    ) -> List[Dict[str, Any]]:
        """
        Runs identical agro-climatic conditions across multiple farm sizes.
        Validates area scaling and rate per acre invariance.
        """
        if areas is None:
            areas = [1.0, 2.5, 5.0, 10.0, 25.0]

        results = []
        for a in areas:
            payload = {**base_payload, "area_acres": a}
            scen = {
                "scenario_id": f"SENS-AREA-{a}ac",
                "request_payload": payload
            }
            res = self.adapter.execute_scenario(scen)
            results.append(res)

        return results

    def run_nitrogen_sensitivity_sweep(
        self,
        base_payload: Dict[str, Any],
        n_levels: List[float] = None
    ) -> List[Dict[str, Any]]:
        """
        Runs identical farm conditions across Low, Medium, and High soil Nitrogen levels.
        UAS PoP Table p. 285 expects: Low N -> +25% RDF, High N -> -25% RDF.
        """
        if n_levels is None:
            n_levels = [180.0, 350.0, 600.0]  # Low (<280), Medium (280-560), High (>560)

        results = []
        for n_val in n_levels:
            payload = {**base_payload, "soil_n": n_val}
            scen = {
                "scenario_id": f"SENS-N-{n_val}kg",
                "request_payload": payload
            }
            res = self.adapter.execute_scenario(scen)
            results.append(res)

        return results
