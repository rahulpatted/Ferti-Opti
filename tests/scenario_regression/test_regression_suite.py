"""
Pytest Suite for Scenario Regression Engine
tests/scenario_regression/test_regression_suite.py

Integrates the 100-scenario deterministic regression test into pytest.
"""

import pytest
from tests.scenario_regression.scenario_generator import ScenarioGenerator
from tests.scenario_regression.test_client_adapter import TestClientAdapter
from tests.scenario_regression.invariants import InvariantValidator
from tests.scenario_regression.reporter import RegressionReporter


def test_scenario_generator_deterministic_reproducibility():
    """
    Verifies that ScenarioGenerator with identical seeds produces bitwise identical scenarios.
    """
    gen1 = ScenarioGenerator(seed=42)
    scenarios1 = gen1.generate_scenarios(count=20)

    gen2 = ScenarioGenerator(seed=42)
    scenarios2 = gen2.generate_scenarios(count=20)

    assert len(scenarios1) == 20
    assert scenarios1 == scenarios2, "Scenarios with identical seed must be exactly identical"


def test_scenario_generator_rainfall_safeguard():
    """
    Verifies that every generated scenario supplies a valid, non-null rainfall float.
    Prevents the backend float(None) pipeline defect.
    """
    generator = ScenarioGenerator(seed=99)
    scenarios = generator.generate_scenarios(count=50)

    for scen in scenarios:
        rainfall = scen["request_payload"].get("rainfall")
        assert rainfall is not None, f"Scenario {scen['scenario_id']} has null rainfall"
        assert isinstance(rainfall, (int, float)), f"Rainfall must be float, got {type(rainfall)}"
        assert rainfall > 0, f"Rainfall must be positive, got {rainfall}"


def test_milestone1_100_scenarios_hard_invariants():
    """
    Milestone 1 Core Acceptance Test:
    Executes 100 deterministic scenarios against the live POST /api/v1/analyze route
    and validates all Tier A hard invariants.
    """
    seed = 42
    count = 100

    # 1. Generate
    generator = ScenarioGenerator(seed=seed)
    scenarios = generator.generate_scenarios(count=count)
    assert len(scenarios) == count

    # 2. Execute
    adapter = TestClientAdapter()
    results = adapter.execute_batch(scenarios, progress_interval=50)
    assert len(results) == count

    # 3. Validate
    validator = InvariantValidator()
    reports = [validator.validate(r) for r in results]
    assert len(reports) == count

    # 4. Verify Hard Invariants
    http_failures = [r for r in results if not r["is_http_ok"]]
    hard_invariant_failures = [rep for rep in reports if not rep.is_valid]

    assert len(http_failures) == 0, f"Encountered {len(http_failures)} HTTP failures: {[f['error_message'] for f in http_failures[:3]]}"
    assert len(hard_invariant_failures) == 0, f"Encountered {len(hard_invariant_failures)} hard invariant failures"

    # 5. Verify Farm Area Conservation across all 100 runs
    for r, rep in zip(results, reports):
        req_area = r["request_payload"]["area_acres"]
        resp_area = rep.extracted_metrics.get("area_acres")
        assert resp_area == req_area, f"Area mismatch for {r['scenario_id']}: expected {req_area}, got {resp_area}"
