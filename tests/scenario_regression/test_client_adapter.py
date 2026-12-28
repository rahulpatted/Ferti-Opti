"""
FastAPI TestClient Adapter for Agronomic Regression Testing
tests/scenario_regression/test_client_adapter.py

Exercises the real authoritative POST /api/v1/analyze FastAPI route via TestClient.
Captures exact request payloads, HTTP statuses, response payloads, execution duration,
and connection/processing exceptions.

Governance Safeguards:
- Uses real application routing, Pydantic validation, and response serialization.
- Zero mocking of pipeline calculations.
- Safe exception isolation: errors are recorded per-scenario without terminating the test batch.
- Bounded sequential execution with execution time tracking.
"""

import time
import logging
from typing import Dict, Any, List, Optional
from fastapi.testclient import TestClient

from backend.api.server import app

logger = logging.getLogger(__name__)


class TestClientAdapter:
    """
    Adapter executing scenarios against the real FastAPI /api/v1/analyze endpoint.
    """

    __test__ = False  # Inform pytest this is a helper adapter, not a test case
    ENDPOINT_PATH = "/api/v1/analyze"

    def __init__(self, raise_server_exceptions: bool = False):
        """
        Args:
            raise_server_exceptions: If False, TestClient converts 500 errors to
                                    HTTP 500 responses rather than raising Python exceptions.
        """
        self.client = TestClient(app, raise_server_exceptions=raise_server_exceptions)

    def execute_scenario(self, scenario: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes a single scenario through the HTTP endpoint.
        
        Args:
            scenario: Dictionary containing 'scenario_id' and 'request_payload'.
            
        Returns:
            Dictionary containing execution metadata, status code, response, and timings.
        """
        scenario_id = scenario.get("scenario_id", "UNKNOWN")
        request_payload = scenario.get("request_payload", {})
        
        start_time = time.perf_counter()
        status_code = 0
        response_data: Optional[Dict[str, Any]] = None
        error_message: Optional[str] = None
        exception_class: Optional[str] = None
        is_http_ok = False

        try:
            response = self.client.post(self.ENDPOINT_PATH, json=request_payload)
            status_code = response.status_code
            is_http_ok = (status_code == 200)

            try:
                response_data = response.json()
            except Exception as json_err:
                error_message = f"Failed to decode response JSON: {json_err}"
                exception_class = json_err.__class__.__name__

            if not is_http_ok and not error_message:
                error_message = f"HTTP {status_code}: {response.text[:300]}"

        except Exception as exc:
            status_code = 500
            error_message = f"Unhandled client adapter exception: {str(exc)}"
            exception_class = exc.__class__.__name__
            logger.error(f"Scenario {scenario_id} execution failed: {exc}", exc_info=True)

        duration_ms = round((time.perf_counter() - start_time) * 1000.0, 2)

        return {
            "scenario_id": scenario_id,
            "seed": scenario.get("seed"),
            "index": scenario.get("index"),
            "request_payload": request_payload,
            "status_code": status_code,
            "is_http_ok": is_http_ok,
            "duration_ms": duration_ms,
            "response_payload": response_data,
            "error_message": error_message,
            "exception_class": exception_class,
        }

    def execute_batch(
        self,
        scenarios: List[Dict[str, Any]],
        progress_interval: int = 25,
        workers: int = 1
    ) -> List[Dict[str, Any]]:
        """
        Executes a list of scenarios sequentially or with bounded process workers.
        
        Args:
            scenarios: List of scenario dictionaries.
            progress_interval: Log progress every N scenarios.
            workers: Concurrency level. If 1, runs sequentially; if >1, runs via ProcessPoolExecutor.
            
        Returns:
            List of execution result dictionaries in original scenario order.
        """
        total = len(scenarios)
        if total == 0:
            return []

        if workers <= 1:
            results = []
            for i, scen in enumerate(scenarios, start=1):
                res = self.execute_scenario(scen)
                results.append(res)
                if i % progress_interval == 0 or i == total:
                    logger.info(f"Executed {i}/{total} scenarios ({res['duration_ms']:.1f}ms last run)")
            return results

        # Bounded multiprocessing execution
        from concurrent.futures import ProcessPoolExecutor
        chunk_size = max(10, total // (workers * 4))
        chunks = [scenarios[i:i + chunk_size] for i in range(0, total, chunk_size)]
        
        results = []
        completed = 0
        with ProcessPoolExecutor(max_workers=workers) as executor:
            for chunk_res in executor.map(_worker_execute_scenario_chunk, chunks):
                results.extend(chunk_res)
                completed += len(chunk_res)
                if completed % progress_interval == 0 or completed == total:
                    logger.info(f"Executed {completed}/{total} scenarios across {workers} workers")

        return results


def _worker_execute_scenario_chunk(chunk: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Worker function for ProcessPoolExecutor executing a chunk of scenarios."""
    import logging
    logging.getLogger("backend").setLevel(logging.WARNING)
    logging.getLogger("httpx").setLevel(logging.WARNING)
    adapter = TestClientAdapter()
    return [adapter.execute_scenario(scen) for scen in chunk]
