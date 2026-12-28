"""
Agronomic Scenario Regression Engine
tests/scenario_regression/__init__.py

Independent, reproducible regression testing framework for evaluating the authoritative
FertiOpt-AI backend across thousands of diverse, simulated farm scenarios.
"""

from .scenario_generator import ScenarioGenerator
from .test_client_adapter import TestClientAdapter
from .invariants import InvariantValidator, InvariantTier, FailureCategory
from .reporter import RegressionReporter

__all__ = [
    "ScenarioGenerator",
    "TestClientAdapter",
    "InvariantValidator",
    "InvariantTier",
    "FailureCategory",
    "RegressionReporter",
]
