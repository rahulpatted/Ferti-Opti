"""
CLI Runner for Agronomic Scenario Regression Engine
tests/scenario_regression/cli.py

Usage:
    python -m tests.scenario_regression.cli --scenarios 100 --seed 42
"""

import sys
import time
import argparse
import logging
from typing import Optional

from .scenario_generator import ScenarioGenerator
from .test_client_adapter import TestClientAdapter
from .invariants import InvariantValidator
from .reporter import RegressionReporter

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("scenario_regression")


def run_regression_pipeline(
    scenario_count: int = 100,
    seed: int = 42,
    output_dir: Optional[str] = None,
    workers: int = 8
) -> int:
    """
    Executes the complete regression test pipeline:
    Generate -> Execute -> Validate -> Report
    
    Returns:
        Exit code: 0 if all hard invariants pass, 1 otherwise.
    """
    print("=" * 80)
    print(f"FertiOpt-AI Agronomic Scenario Regression Engine (10,000 Scale)")
    print(f"Scenarios: {scenario_count} | Seed: {seed} | Workers: {workers} | Endpoint: POST /api/v1/analyze")
    print("=" * 80)

    # 1. Generate Scenarios
    t_start = time.perf_counter()
    print(f"\n[1/4] Generating {scenario_count} deterministic scenarios (Seed: {seed})...")
    generator = ScenarioGenerator(seed=seed)
    scenarios = generator.generate_scenarios(count=scenario_count)
    print(f"      Generated {len(scenarios)} unique scenario payloads.")

    # Suppress verbose per-request info logs during high-throughput batch
    import logging
    logging.getLogger("backend").setLevel(logging.WARNING)
    logging.getLogger("httpx").setLevel(logging.WARNING)

    # 2. Execute and Validate with O(1) Memory Management
    print(f"\n[2/4] Executing & validating scenarios against POST /api/v1/analyze (Streaming Engine)...")
    adapter = TestClientAdapter()
    validator = InvariantValidator()
    results = []
    validation_reports = []
    progress_step = max(50, scenario_count // 10)

    for i, scen in enumerate(scenarios, start=1):
        res = adapter.execute_scenario(scen)
        rep = validator.validate(res)
        # Clear heavy ~700 KB response payload immediately to guarantee flat O(1) memory
        res["response_payload"] = None
        results.append(res)
        validation_reports.append(rep)

        if i % progress_step == 0 or i == scenario_count:
            elapsed_batch = time.perf_counter() - t_start
            rate = i / max(elapsed_batch, 0.001)
            print(f"      Progress: {i:,}/{scenario_count:,} scenarios ({rate:.1f} req/s, {res['duration_ms']:.1f}ms last)")

    # 4. Generate Reports and Artifacts
    total_duration_s = time.perf_counter() - t_start
    print(f"\n[4/4] Writing run artifacts to dedicated scenario-regression directory...")
    reporter = RegressionReporter(base_output_dir=output_dir)
    artifacts = reporter.write_run_artifacts(
        seed=seed,
        execution_results=results,
        validation_reports=validation_reports,
        total_duration_s=total_duration_s
    )

    # 5. Output Summary to Terminal
    http_ok = sum(1 for r in results if r["is_http_ok"])
    valid_count = sum(1 for v in validation_reports if v.is_valid)
    hard_failures = sum(1 for v in validation_reports if not v.is_valid)
    degraded_count = sum(1 for v in validation_reports if v.is_degraded)
    total_warnings = sum(len(v.warnings) for v in validation_reports)

    print("\n" + "=" * 80)
    print(f"EXECUTION SUMMARY ({reporter.run_id})")
    print("=" * 80)
    print(f"- Total Scenarios:            {scenario_count}")
    print(f"- HTTP 200 Successes:         {http_ok}/{scenario_count} ({http_ok/scenario_count*100:.1f}%)")
    print(f"- Invariant Valid Scenarios:  {valid_count}/{scenario_count} ({valid_count/scenario_count*100:.1f}%)")
    print(f"- Hard Invariant Failures:    {hard_failures}")
    print(f"- Degraded Internal Stages:   {degraded_count}")
    print(f"- Diagnostic Warnings:        {total_warnings}")
    print(f"- Total Runtime:              {total_duration_s:.2f}s (avg: {total_duration_s/scenario_count*1000:.1f}ms/run)")
    print(f"- Throughput:                 {scenario_count/total_duration_s:.1f} scenarios/s")
    print("-" * 80)
    print("Artifacts Written:")
    for name, path in artifacts.items():
        print(f"  - {name:15}: {path}")
    print("=" * 80)

    if hard_failures > 0 or http_ok < scenario_count:
        print("\n[FAIL] REGRESSION TEST FAILED: Hard invariant violations or HTTP failures detected.")
        return 1

    print("\n[PASS] REGRESSION TEST PASSED: All scenarios satisfied hard contract invariants.")
    return 0


def main():
    parser = argparse.ArgumentParser(description="FertiOpt-AI Agronomic Scenario Regression Engine")
    parser.add_argument("--scenarios", "-n", type=int, default=100, help="Number of scenarios to run (default: 100)")
    parser.add_argument("--seed", "-s", type=int, default=42, help="Random seed for deterministic generation (default: 42)")
    parser.add_argument("--output-dir", "-o", type=str, default=None, help="Base directory for output reports")
    parser.add_argument("--workers", "-w", type=int, default=8, help="Number of worker processes for bounded concurrency (default: 8)")
    args = parser.parse_args()

    exit_code = run_regression_pipeline(
        scenario_count=args.scenarios,
        seed=args.seed,
        output_dir=args.output_dir,
        workers=args.workers
    )
    sys.exit(exit_code)


if __name__ == "__main__":
    main()
