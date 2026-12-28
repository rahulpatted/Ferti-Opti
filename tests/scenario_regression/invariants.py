"""
Invariant Validation Framework for Agronomic Scenario Regression
tests/scenario_regression/invariants.py

Validates responses against the authoritative FertiOpt-AI contract, UAS Dharwad Package
of Practices (PoP), and core software invariants.

Categorization:
- Hard Failures (Tier A): Broken schema, crash, farm area distortion, lost candidate integrity.
- Internal Stage Errors: Degraded runs where an S1–S15 stage caught an unhandled exception.
- Conditional Violations (Tier B): Context-specific agronomic rule inconsistencies.
- Diagnostic Warnings (Tier D): Economic distress, distribution skew, unusual alert counts.
- Harness / HTTP Errors: Network, connection, or JSON framing faults.
"""

from enum import Enum
from typing import Dict, Any, List, Optional


class FailureCategory(str, Enum):
    HTTP_FAILURE = "HTTP_FAILURE"
    INTERNAL_STAGE_ERROR = "INTERNAL_STAGE_ERROR"
    SCHEMA_VIOLATION = "SCHEMA_VIOLATION"
    HARD_INVARIANT_VIOLATION = "HARD_INVARIANT_VIOLATION"
    CONDITIONAL_INVARIANT_VIOLATION = "CONDITIONAL_INVARIANT_VIOLATION"
    SENSITIVITY_ANOMALY = "SENSITIVITY_ANOMALY"
    STATISTICAL_WARNING = "STATISTICAL_WARNING"
    HARNESS_ERROR = "HARNESS_ERROR"


class InvariantTier(str, Enum):
    TIER_A_HARD = "TIER_A_HARD"
    TIER_B_CONDITIONAL = "TIER_B_CONDITIONAL"
    TIER_C_SENSITIVITY = "TIER_C_SENSITIVITY"
    TIER_D_WARNING = "TIER_D_WARNING"


class ValidationReport:
    """Encapsulates the complete invariant evaluation outcome for one scenario."""

    def __init__(self, scenario_id: str):
        self.scenario_id = scenario_id
        self.is_valid: bool = True          # True if no hard invariant, schema, or HTTP failures
        self.is_degraded: bool = False      # True if internal stage errors exist
        self.hard_failures: List[Dict[str, Any]] = []
        self.internal_stage_errors: List[Dict[str, Any]] = []
        self.conditional_violations: List[Dict[str, Any]] = []
        self.warnings: List[Dict[str, Any]] = []
        self.extracted_metrics: Dict[str, Any] = {}

    def add_hard_failure(self, rule_name: str, message: str, context: Optional[Dict[str, Any]] = None):
        self.is_valid = False
        self.hard_failures.append({
            "category": FailureCategory.HARD_INVARIANT_VIOLATION.value,
            "rule": rule_name,
            "message": message,
            "context": context or {}
        })

    def add_schema_violation(self, rule_name: str, message: str, context: Optional[Dict[str, Any]] = None):
        self.is_valid = False
        self.hard_failures.append({
            "category": FailureCategory.SCHEMA_VIOLATION.value,
            "rule": rule_name,
            "message": message,
            "context": context or {}
        })

    def add_stage_error(self, stage_name: str, error_message: str):
        self.is_degraded = True
        self.internal_stage_errors.append({
            "category": FailureCategory.INTERNAL_STAGE_ERROR.value,
            "stage": stage_name,
            "error": error_message
        })

    def add_conditional_violation(self, rule_name: str, message: str, context: Optional[Dict[str, Any]] = None):
        self.conditional_violations.append({
            "category": FailureCategory.CONDITIONAL_INVARIANT_VIOLATION.value,
            "rule": rule_name,
            "message": message,
            "context": context or {}
        })

    def add_warning(self, rule_name: str, message: str, context: Optional[Dict[str, Any]] = None):
        self.warnings.append({
            "category": FailureCategory.STATISTICAL_WARNING.value,
            "rule": rule_name,
            "message": message,
            "context": context or {}
        })

    def to_dict(self) -> Dict[str, Any]:
        return {
            "scenario_id": self.scenario_id,
            "is_valid": self.is_valid,
            "is_degraded": self.is_degraded,
            "hard_failures_count": len(self.hard_failures),
            "stage_errors_count": len(self.internal_stage_errors),
            "conditional_violations_count": len(self.conditional_violations),
            "warnings_count": len(self.warnings),
            "hard_failures": self.hard_failures,
            "internal_stage_errors": self.internal_stage_errors,
            "conditional_violations": self.conditional_violations,
            "warnings": self.warnings,
            "metrics": self.extracted_metrics,
        }


class InvariantValidator:
    """
    Validates execution results against authoritative invariants.
    """

    REQUIRED_TOP_LEVEL_KEYS = [
        "soil_analysis", "weather_analysis", "crop_suitability", "market_analysis",
        "crop_selection", "sowing_analysis", "fertilizer_plan", "irrigation_analysis",
        "disease_analysis", "weather_risk_alerts", "yield_analysis", "harvest_analysis",
        "market_selling_intel", "profit_analysis", "smart_advisory", "pipeline_meta",
        "farm_context", "analysis_mode", "system_recommended_crop", "candidate_dossiers"
    ]

    STAGE_KEYS_S1_S15 = [
        ("S1_soil", "soil_analysis"),
        ("S2_weather", "weather_analysis"),
        ("S3_suitability", "crop_suitability"),
        ("S4_market_pre", "market_analysis"),
        ("S5_selection", "crop_selection"),
        ("S6_sowing", "sowing_analysis"),
        ("S7_fertilizer", "fertilizer_plan"),
        ("S8_irrigation", "irrigation_analysis"),
        ("S9_disease", "disease_analysis"),
        ("S10_weather_risk", "weather_risk_alerts"),
        ("S11_yield", "yield_analysis"),
        ("S12_harvest", "harvest_analysis"),
        ("S13_market_selling", "market_selling_intel"),
        ("S14_profit", "profit_analysis"),
        ("S15_smart_advisory", "smart_advisory"),
    ]

    def validate(self, execution_result: Dict[str, Any]) -> ValidationReport:
        """
        Performs thorough validation of an execution result against all invariant tiers.
        """
        scenario_id = execution_result.get("scenario_id", "UNKNOWN")
        report = ValidationReport(scenario_id)

        req_payload = execution_result.get("request_payload", {})
        resp_data = execution_result.get("response_payload")
        status_code = execution_result.get("status_code", 0)

        # ── 1. HTTP Status & Framing Check ───────────────────────────────────
        if status_code != 200:
            report.is_valid = False
            report.hard_failures.append({
                "category": FailureCategory.HTTP_FAILURE.value,
                "rule": "HTTP_200_OK",
                "message": f"Expected HTTP 200, got HTTP {status_code}: {execution_result.get('error_message')}",
                "context": {"status_code": status_code}
            })
            return report

        if not isinstance(resp_data, dict):
            report.add_schema_violation(
                "RESPONSE_PAYLOAD_DICT",
                "Response payload is not a valid JSON dictionary",
                {"type": type(resp_data).__name__}
            )
            return report

        # ── 2. Top-Level Schema Completeness ─────────────────────────────────
        missing_keys = [k for k in self.REQUIRED_TOP_LEVEL_KEYS if k not in resp_data]
        if missing_keys:
            report.add_schema_violation(
                "REQUIRED_KEYS_PRESENT",
                f"Response is missing required top-level keys: {missing_keys}",
                {"missing_keys": missing_keys}
            )

        # ── 3. Internal Stage Error Detection (Degraded Response Guard) ──────
        for stage_code, stage_key in self.STAGE_KEYS_S1_S15:
            stg_dict = resp_data.get(stage_key)
            if not isinstance(stg_dict, dict):
                report.add_schema_violation(
                    f"{stage_code}_IS_DICT",
                    f"Stage output '{stage_key}' is not a dict: {type(stg_dict).__name__}"
                )
                continue

            if "error" in stg_dict:
                err_msg = str(stg_dict["error"])
                report.add_stage_error(stage_key, err_msg)

        # ── 4. Hard Invariants (Zero-Tolerance) ───────────────────────────────
        # Invariant 4.1: Farm Area Conservation
        req_area = float(req_payload.get("area_acres", 1.0))
        resp_fc = resp_data.get("farm_context", {})
        resp_area = resp_fc.get("farm_size_acres")
        if resp_area is None or abs(float(resp_area) - req_area) > 1e-4:
            report.add_hard_failure(
                "FARM_AREA_CONSERVATION_TOP_LEVEL",
                f"Farm size in top-level context ({resp_area}) does not match input request ({req_area})",
                {"input_area": req_area, "response_area": resp_area}
            )

        # Invariant 4.2: Candidate Dossiers Integrity
        cands = resp_data.get("candidate_dossiers")
        if not isinstance(cands, list) or len(cands) == 0:
            report.add_hard_failure(
                "CANDIDATE_DOSSIERS_NON_EMPTY",
                f"Expected non-empty list of candidate dossiers, got {type(cands).__name__} with len {len(cands) if isinstance(cands, list) else 0}",
                {"candidate_count": len(cands) if isinstance(cands, list) else None}
            )
        else:
            rec_status_counts = {"AI_RECOMMENDED": 0, "ELIGIBLE_ALTERNATIVE": 0, "OTHER": 0}
            for c_idx, cand in enumerate(cands):
                cid = cand.get("crop_id")
                c_fc = cand.get("farm_context", {})
                c_area = c_fc.get("farm_size_acres")
                if c_area is None or abs(float(c_area) - req_area) > 1e-4:
                    report.add_hard_failure(
                        f"FARM_AREA_CONSERVATION_CANDIDATE_{cid}",
                        f"Candidate '{cid}' farm size ({c_area}) does not match input request ({req_area})",
                        {"candidate_id": cid, "candidate_area": c_area, "input_area": req_area}
                    )

                # Completeness of S1-S15 in candidate dossier
                c_stages = cand.get("stages", {})
                for _, stg_key in self.STAGE_KEYS_S1_S15:
                    if stg_key not in c_stages:
                        report.add_hard_failure(
                            f"CANDIDATE_STAGE_MISSING_{stg_key}",
                            f"Candidate '{cid}' stages missing key '{stg_key}'"
                        )

                # Check recommendation status
                status = cand.get("recommendation_status")
                if status in rec_status_counts:
                    rec_status_counts[status] += 1
                else:
                    rec_status_counts["OTHER"] += 1

            # Exactly one candidate should be AI_RECOMMENDED
            if rec_status_counts["AI_RECOMMENDED"] != 1:
                report.add_hard_failure(
                    "SINGULAR_AI_RECOMMENDATION",
                    f"Expected exactly 1 candidate with AI_RECOMMENDED status, found {rec_status_counts['AI_RECOMMENDED']}",
                    {"status_counts": rec_status_counts}
                )

        # Invariant 4.3: Explicit Crop Selection Preservation
        explicit_crop = req_payload.get("selected_crop")
        if explicit_crop and str(explicit_crop).lower().strip() not in ["", "none", "auto"]:
            clean_sel = str(explicit_crop).lower().strip()
            final_crop = resp_data.get("pipeline_meta", {}).get("selected_crop")
            sel_mode = resp_data.get("crop_selection", {}).get("selection_mode")
            if final_crop != clean_sel:
                report.add_hard_failure(
                    "EXPLICIT_SELECTION_PRESERVATION",
                    f"Farmer selected '{clean_sel}', but pipeline_meta selected crop was '{final_crop}'",
                    {"requested": clean_sel, "selected": final_crop}
                )
            if sel_mode != "EXPLICIT_USER_SELECTION":
                report.add_hard_failure(
                    "EXPLICIT_SELECTION_MODE_FLAG",
                    f"Expected selection_mode 'EXPLICIT_USER_SELECTION', got '{sel_mode}'"
                )

        # Invariant 4.4: Physical & Mathematical Bounds
        s1 = resp_data.get("soil_analysis", {})
        s_score = s1.get("soil_health_score")
        if s_score is not None and not (0 <= s_score <= 100):
            report.add_hard_failure("SOIL_SCORE_BOUNDS", f"Soil health score {s_score} outside [0, 100]")

        s2 = resp_data.get("weather_analysis", {})
        w_score = s2.get("weather_score")
        if w_score is not None and not (0 <= w_score <= 100):
            report.add_hard_failure("WEATHER_SCORE_BOUNDS", f"Weather score {w_score} outside [0, 100]")

        s11 = resp_data.get("yield_analysis", {})
        y_val = s11.get("predicted_yield")
        if y_val is not None and y_val < 0:
            report.add_hard_failure("PREDICTED_YIELD_NON_NEGATIVE", f"Predicted yield {y_val} < 0")

        s12 = resp_data.get("harvest_analysis", {})
        h_days = s12.get("expected_harvest_days")
        if h_days is not None and h_days <= 0:
            report.add_hard_failure("HARVEST_DAYS_POSITIVE", f"Harvest days {h_days} <= 0")

        # ── 5. Conditional Invariants (Tier B) ────────────────────────────────
        # Invariant 5.1: Rainfed regime alignment
        if not req_payload.get("irrigation_available", True):
            s8 = resp_data.get("irrigation_analysis", {})
            irr_type = s8.get("irrigation_type", "").lower()
            if "rainfed" not in irr_type:
                report.add_conditional_violation(
                    "RAINFED_REGIME_ALIGNMENT",
                    f"Irrigation unavailable, but irrigation_analysis reported type '{irr_type}'"
                )

        # Invariant 5.2: Micronutrient deficiency propagation
        if req_payload.get("zn_deficient"):
            zn_diag = s1.get("diagnostics", {}).get("zn", {}).get("rating")
            if zn_diag and zn_diag != "DEFICIENT":
                report.add_conditional_violation(
                    "ZN_DEFICIENCY_PROPAGATION",
                    f"Input zn_deficient=True, but diagnostic rating was '{zn_diag}'"
                )

        # ── 6. Diagnostic Warnings (Tier D) ───────────────────────────────────
        # Warning 6.1: Negative Net Profit
        s14 = resp_data.get("profit_analysis", {})
        net_prof = s14.get("net_profit", 0)
        roi = s14.get("roi", 0)
        if net_prof < 0:
            report.add_warning(
                "NEGATIVE_NET_PROFIT",
                f"Negative net profit calculated: Rs. {net_prof} (ROI: {roi}%)",
                {"net_profit": net_prof, "roi": roi}
            )

        # Warning 6.2: Stage 10 Alert Level Unknown
        s10 = resp_data.get("weather_risk_alerts", {})
        s10_lvl = s10.get("alert_level")
        if s10_lvl in ["UNKNOWN", "Unknown", None]:
            report.add_warning(
                "STAGE10_UNKNOWN_ALERT_LEVEL",
                "Stage 10 weather risk alert level returned as Unknown",
                {"alert_level": s10_lvl}
            )

        # Warning 6.3: Excessive Critical Alert Count
        s15 = resp_data.get("smart_advisory", {})
        crit_alerts = s15.get("critical_alerts", [])
        if len(crit_alerts) > 10:
            report.add_warning(
                "EXCESSIVE_CRITICAL_ALERTS",
                f"High volume of critical alerts ({len(crit_alerts)})",
                {"count": len(crit_alerts)}
            )

        # ── 7. Extract Summary Metrics for Aggregation ───────────────────────
        sys_crop = resp_data.get("system_recommended_crop") or resp_data.get("crop_selection", {}).get("selected_crop")
        candidate_ids = [c.get("crop_id") for c in (cands or []) if c.get("crop_id")]
        
        # Extract all eligible crops from Stage 3
        s3 = resp_data.get("crop_suitability", {})
        eligible_crops_raw = s3.get("candidate_crops", [])
        eligible_ids = [c.get("crop") for c in eligible_crops_raw if c.get("crop")]
        cand_summary = []
        for rank, d in enumerate(cands or [], start=1):
            s3_d = d.get("crop_suitability", {})
            s11_d = d.get("yield_prediction", {})
            s14_d = d.get("profit_estimation", {})
            s12_d = d.get("harvest_prediction", {})
            cand_summary.append({
                "crop_id": d.get("crop_id"),
                "rank": rank,
                "suitability_score": s3_d.get("suitability_score") or d.get("suitability_score", 0),
                "yield_q": s11_d.get("predicted_yield_q_acre") or s11_d.get("expected_yield_q_ha", 0),
                "net_profit": s14_d.get("net_profit", 0),
                "harvest_days": s12_d.get("harvest_duration_days", 0)
            })

        report.extracted_metrics = {
            "system_recommended_crop": sys_crop,
            "candidate_crops": candidate_ids,
            "candidate_count": len(candidate_ids),
            "candidate_dossiers_summary": cand_summary,
            "eligible_crops": eligible_ids,
            "eligible_count": len(eligible_ids),
            "explicit_crop": req_payload.get("selected_crop"),
            "district": req_payload.get("district"),
            "season": req_payload.get("season"),
            "area_acres": req_area,
            "soil_health_score": s_score,
            "weather_score": w_score,
            "predicted_yield_q": y_val,
            "net_profit": net_prof,
            "duration_ms": execution_result.get("duration_ms"),
            "status_code": status_code,
        }

        return report
