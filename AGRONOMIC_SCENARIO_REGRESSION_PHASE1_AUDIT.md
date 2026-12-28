# Agronomic Scenario Regression Engine — Phase 1: Read-Only Architecture Audit

**Document:** `AGRONOMIC_SCENARIO_REGRESSION_PHASE1_AUDIT.md`  
**Date:** 2026-10-09  
**Status:** COMPLETE (READ-ONLY AUDIT — ZERO PRODUCTION MUTATIONS)  
**Governance Standard:** UAS Dharwad Package of Practices (PoP) & FertiOpt-AI Architectural Protocol  

---

## Executive Summary

This audit establishes the empirical foundation for building the **Agronomic Scenario Regression Engine**, a standalone testing framework designed to evaluate up to 10,000 reproducible farm scenarios against the authoritative FertiOpt-AI backend.

### Key Audit Findings
1. **API Route & Mounting:** The production REST entry point is mounted on FastAPI at `POST /api/v1/analyze` (defined in `backend/api/routes.py` with router prefix `/api/v1`). It wraps `run_multi_crop_pipeline(request)` from `backend/pipeline/farm_pipeline_15.py`.
2. **Stateless & Zero Database Dependency:** The entire 15-stage pipeline runs completely in-memory using local CSV catalogs (`crop_suitability.csv`, `fertilizer_requirements.csv`) and JSON rule engines. There are **zero database writes**, zero external network calls, and zero persistent farm record mutations.
3. **Execution Throughput:** Sequential execution averages **14.4 ms per full multi-crop 15-stage pipeline run** (~70 requests/second on a single CPU thread). A full 10,000-scenario suite can execute in **under 2.5 minutes** sequentially, or under 45 seconds using 4 worker threads.
4. **Discovered Input Contract Defect:** While `rainfall` is declared as `Optional[float] = Field(None, ge=0, le=5000)` in `FarmAnalysisRequest`, downstream pipeline code at `farm_pipeline_15.py:280` executes `rainfall = float(r.get("rainfall", 450.0))`. If `rainfall` is omitted or passed as `None`, Python executes `float(None)` and raises a `TypeError` (HTTP 500). The scenario generator must explicitly supply valid rainfall values (or this pipeline defect must be logged).
5. **Partial Failure Architecture:** Stages S1–S15 are each protected by `try...except` blocks in `run_15_stage_pipeline`. If an individual stage crashes, it logs an error and returns a fallback dictionary containing an `"error": str(e)` key, but the HTTP endpoint still returns `200 OK`. The regression engine must inspect internal stage dictionaries for `"error"` keys to detect degraded or failed stages.
6. **Existing Governance Baselines:** 
   - Frontend governance suite (`npm run test:governance`): **388 / 388 passed**.
   - Farm-size invariance suite (`pytest tests/test_farm_size_invariance.py`): **12 / 12 passed**.
   - Total collected pytest test items in `tests/`: **631 items across 34 files** (629 passed, 2 existing failures due to `maize` aliasing to `maize_rainfed` instead of `maize_irrigated`).

---

## 1. Verified Analyze API Contract

### 1.1 Endpoint Route & Headers
* **URL:** `POST /api/v1/analyze`
* **Internal Function:** `run_analysis(request: FarmAnalysisRequest)` in `backend/api/routes.py:102`
* **Core Pipeline Runner:** `run_multi_crop_pipeline(request)` in `backend/pipeline/farm_pipeline_15.py:783`
* **Authentication:** None. Public stateless endpoint.
* **Content-Type:** `application/json`

### 1.2 Request Schema (`FarmAnalysisRequest`)
Grounded strictly in `backend/api/schemas.py`:

| Parameter | Type | Default | Valid Range / Allowed Values | Units / Format | Classification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `soil_n` | `float` | `None` (120.0 fallback) | `0.0` to `500.0` | kg/ha | Optional in schema |
| `soil_p` | `float` | `None` (30.0 fallback) | `0.0` to `200.0` | kg/ha | Optional in schema |
| `soil_k` | `float` | `None` (40.0 fallback) | `0.0` to `500.0` | kg/ha | Optional in schema |
| `soil_ph` | `float` | `None` (7.0 fallback) | `3.0` to `9.5` | pH units | Optional in schema |
| `organic_carbon` | `float` | `0.75` | `0.0` to `5.0` | % (Walkley-Black) | Optional in schema |
| `zinc` | `float` | `0.8` | `0.0` to `10.0` | ppm (DTPA) | Optional in schema |
| `iron` | `float` | `5.0` | `0.0` to `50.0` | ppm (DTPA) | Optional in schema |
| `manganese` | `float` | `2.5` | `0.0` to `20.0` | ppm (DTPA) | Optional in schema |
| `soil_type` | `str` | `"loamy"` | `deep black`, `red soil`, `black`, `loamy`, `red`, `sandy`, `clayey`, `clay` | Normalized string | Mandatory / Normalized |
| `zn_deficient` | `bool` | `False` | `True`, `False` | Boolean flag | Optional |
| `fe_deficient` | `bool` | `False` | `True`, `False` | Boolean flag | Optional |
| `mn_deficient` | `bool` | `False` | `True`, `False` | Boolean flag | Optional |
| `s_deficient` | `bool` | `False` | `True`, `False` | Boolean flag | Optional |
| `b_deficient` | `bool` | `False` | `True`, `False` | Boolean flag | Optional |
| `rainfall` | `float` | `None` | `0.0` to `5000.0` | mm | **Defacto Mandatory** (crashes if `None`) |
| `temperature` | `float` | `28.0` | `-10.0` to `60.0` | °C | Optional |
| `humidity` | `float` | `65.0` | `0.0` to `100.0` | % | Optional |
| `season` | `str` | `"kharif"` | `kharif`, `rabi`, `annual`, `summer` | Enumeration | Mandatory / Normalized |
| `district` | `str` | `"gadag"` | e.g., `gadag`, `dharwad`, `haveri`, etc. | Case-insensitive str | Mandatory |
| `taluk` | `str` | `None` | e.g., `gadag`, `shirahatti`, `mundargi`, etc. | Case-insensitive str | Optional (derives zone) |
| `zone` | `int` | `None` | Agro-climatic zone (e.g., `3`, `8`) | Integer | Optional (derived if taluk present) |
| `area_acres` | `float` | `1.0` | `0.1` to `2500.0` | Acres | Mandatory (has default 1.0) |
| `irrigation_available`| `bool` | `True` | `True`, `False` | Boolean flag | Optional |
| `irrigation_type` | `str` | `"electric_pump"`| `electric_pump`, `diesel_pump`, `drip_irrigation`, `drip`, `canal`, `rainfed`, `borewell`, `sprinkler` | Normalized string | Optional |
| `ec` | `float` | `None` (0.4 fallback) | `0.0` to `20.0` | dS/m | Optional |
| `oc` | `float` | `None` (0.75 fallback)| `0.0` to `10.0` | % | Optional |
| `selected_crop` | `str` | `None` | Valid crop ID or `None`/`"auto"` | String | Optional (override mode) |
| `target_yield_scale` | `float`| `1.0` | `0.5` to `3.0` | Multiplier | Optional |
| `lang` | `str` | `"en"` | `en`, `hi`, `kn` | Language code | Optional |

### 1.3 Response Schema (`FarmAnalysisResponse`)
The response produces **25 top-level keys**:

```json
{
  "soil_analysis":        { "stage": 1, ... },
  "weather_analysis":     { "stage": 2, ... },
  "crop_suitability":     { "stage": 3, ... },
  "market_analysis":      { "stage": 4, ... },
  "crop_selection":       { "stage": 5, ... },
  "sowing_analysis":      { "stage": 6, ... },
  "fertilizer_plan":      { "stage": 7, ... },
  "irrigation_analysis":  { "stage": 8, ... },
  "disease_analysis":     { "stage": 9, ... },
  "weather_risk_alerts":  { "stage": 10, ... },
  "yield_analysis":       { "stage": 11, ... },
  "harvest_analysis":     { "stage": 12, ... },
  "market_selling_intel": { "stage": 13, ... },
  "profit_analysis":      { "stage": 14, ... },
  "smart_advisory":       { "stage": 15, ... },
  "pipeline_meta":        { "selected_crop": "...", ... },
  "farm_context":         { "farm_size_acres": 1.0, ... },
  "analysis_mode":        "MULTI_CROP_COMPARISON",
  "system_recommended_crop": "...",
  "candidate_crops":      [ ... ],
  "candidate_dossiers":   [ ... ],
  "crop_recommendation":  { ... },
  "market_analysis_pre":  { ... },
  "ai_advisory":          { ... },
  "pipeline_elapsed_s":   0.03
}
```

---

## 2. Trace S1–S15 Outputs & Invariant Mapping

### 2.1 Stage-by-Stage Response Inspection

| Stage | Response Key | Authoritative Outputs | Failure / Degraded Indicator |
| :--- | :--- | :--- | :--- |
| **S1: Soil Analysis** | `soil_analysis` | `soil_health_score`, `fertility_class`, `diagnostics`, `nutrient_status` | `"error" in stage_dict` or `fertility_class == "Unknown"` |
| **S2: Weather Intelligence** | `weather_analysis` | `weather_score`, `climate_risk`, `crop_climate_match`, `drought_risk` | `"error" in stage_dict` or `climate_risk == "Moderate"` fallback |
| **S3: Crop Suitability** | `crop_suitability` | `recommended_crop`, `top_3_crops`, `confidence`, `suitability_tag` | `"error" in stage_dict` or `len(top_3_crops) == 0` |
| **S4: Market Analysis (Pre)**| `market_analysis` | `market_score`, `market_trend`, `candidates`, `price_category` | `"error" in stage_dict` or missing candidates list |
| **S5: Crop Selection** | `crop_selection` | `selected_crop`, `selection_mode`, `final_score`, `recommended_alternative` | `selected_crop == ""` or `"error" in stage_dict` |
| **S6: Sowing Intelligence** | `sowing_analysis` | `sowing_status`, `sowing_window`, `establishment_score`, `sowing_advisory`| `sowing_status == "Unknown"` or `"error" in stage_dict` |
| **S7: Fertilizer Optimizer** | `fertilizer_plan` | `rdf`, `adjusted_requirement`, `commercial_products`, `substitution_options` | `adjusted_requirement == {}` or `"error" in stage_dict` |
| **S8: Irrigation Planning** | `irrigation_analysis` | `irrigation_need`, `water_efficiency_score`, `water_stress`, `schedule` | `"error" in stage_dict` |
| **S9: Disease & Weeds** | `disease_analysis` | `disease_risk`, `fungal_risk`, `disease_alerts`, `weed_management` | `"error" in stage_dict` |
| **S10: Weather Risk Alerts** | `weather_risk_alerts`| `alert_level`, `risk_score`, `risk_factors`, `mitigation_actions` | `alert_level == "UNKNOWN"` or `"error" in stage_dict` |
| **S11: Yield Prediction** | `yield_analysis` | `predicted_yield`, `yield_score`, `yield_risk`, `yield_factors` | `predicted_yield == 0.0` or `"error" in stage_dict` |
| **S12: Harvest Prediction** | `harvest_analysis` | `expected_harvest_days`, `expected_harvest_month`, `harvest_window` | `expected_harvest_days == 120` fallback without factors |
| **S13: Selling Intelligence**| `market_selling_intel`| `market_mode` (`"harvest"`), `predicted_yield_q`, `harvest_window` | `market_mode != "harvest"` or `"error" in stage_dict` |
| **S14: Profit Estimation** | `profit_analysis` | `net_profit`, `gross_revenue`, `total_cost`, `roi`, `economic_risk` | `net_profit == 0 and roi == 0 and "error" in stage_dict` |
| **S15: Smart Advisory** | `smart_advisory` | `critical_alerts`, `warnings`, `info_advisories`, `farm_intelligence_score` | `overall_alert_level == "Unknown"` or missing alerts |

### 2.2 Candidate Identity & Provenance Behavior
* **Top-3 Candidates:** Stage 3 identifies up to 3 candidate crops (`crop_suitability.top_3_crops`).
* **Candidate Dossier Isolation:** `candidate_dossiers` contains 1 to 3 items. For each candidate:
  - `crop_id`: Unique identifier (e.g. `cotton_bt_irrigated`, `cotton_rainfed`, `bajra`).
  - `recommendation_status`: Strictly `"AI_RECOMMENDED"` for the top system choice, `"ELIGIBLE_ALTERNATIVE"` for the rest.
  - `selection_eligible`: Always `True`.
  - `stages`: Contains the complete independent S1–S15 execution payload calculated specifically for that candidate crop.
* **Farmer Selection vs System Recommendation:**
  - When `selected_crop` is passed explicitly, `final_crop` becomes the user's crop. S5 records `selection_mode: "EXPLICIT_USER_SELECTION"` and preserves `recommended_alternative: system_rec`.
  - When `selected_crop` is omitted, S5 records `selection_mode: "AUTO_RECOMMENDATION"`.
* **Farm Size Invariance:**
  - Input `area_acres` is propagated without alteration into `farm_context.farm_size_acres` and into every candidate dossier's `farm_context`.
  - Rate per acre (`kg/acre`) remains invariant across farm sizes, while bulk quantities (`total_cost`, `predicted_yield`, total fertilizer bags) scale strictly with area.

---

## 3. Defensible Validation Rules

To prevent test fragility and avoid inventing artificial agronomic expectations, validation rules are categorized into four rigorous tiers:

### Tier A: Hard Invariants (Zero-Tolerance Defect)
A failure in this tier indicates a broken API contract, crash, or corrupted data integrity.
1. **HTTP Status:** Must return HTTP `200 OK` (or HTTP `422` for deliberately malformed inputs in edge tests). Never HTTP `500`.
2. **Schema Integrity:** All 25 top-level keys must exist in the response payload.
3. **No Uncaught Stage Crashes:** None of the 15 stage dictionaries may contain an `"error"` key during valid scenarios.
4. **Farm Area Conservation:** For any input `A`, `response.farm_context.farm_size_acres == A` and `dossier.farm_context.farm_size_acres == A` for all candidates in `candidate_dossiers`.
5. **Candidate Dossier Completeness:** `len(response.candidate_dossiers) >= 1`. Every dossier contains a non-null `stages` object containing all 15 stage keys.
6. **Singular AI Recommendation:** Exactly one candidate dossier in `candidate_dossiers` has `recommendation_status == "AI_RECOMMENDED"`.
7. **Explicit Crop Selection Preservation:** If `request.selected_crop` is specified, `response.pipeline_meta.selected_crop == request.selected_crop` and `response.crop_selection.selection_mode == "EXPLICIT_USER_SELECTION"`.
8. **Mathematical & Physical Bounds:**
   - `0.0 <= soil_health_score <= 100.0`
   - `0.0 <= weather_score <= 100.0`
   - `0.0 <= water_efficiency_score <= 100.0`
   - `predicted_yield >= 0.0`
   - `expected_harvest_days > 0`

### Tier B: Conditional Invariants
Rules that apply only when specific prerequisites are satisfied:
1. **UAS Dharwad Package of Practices RDF:** If candidate `crop_id` exists in `fertilizer_requirements.csv`, `fertilizer_plan.rdf` must match the published standard values for that crop, zone, and water regime.
2. **Rainfed Constraint:** If `irrigation_available == False`, `irrigation_analysis.irrigation_type` must be `"rainfed"`, and irrigation recommendations must advise rainfed water conservation.
3. **Soil Deficiency Response:** If `zn_deficient == True`, `soil_analysis.diagnostics.zn.rating` must equal `"DEFICIENT"`, and Stage 15 advisories must include micronutrient zinc guidance.
4. **Area Scaling Linearity:** If farm size is scaled by factor $k$ (e.g. 1 acre to 5 acres) holding all other inputs identical:
   - `total_cost(k * A) == k * total_cost(A)` (within floating point precision $\pm 1\%$).
   - `predicted_yield(k * A) == k * predicted_yield(A)` (within $\pm 1\%$).
   - Fertilizer rate per acre (`n_kg_acre`, `p_kg_acre`, `k_kg_acre`) remains invariant ($k^0$).

### Tier C: Sensitivity Expectations (Directional Consistency)
Validated across controlled 1-variable parameter sweeps:
1. **Soil Nitrogen Adjustment:** UAS Dharwad PoP specifies +25% N for low soil N (< 280 kg/ha) and -25% N for high soil N (> 560 kg/ha). Therefore, evaluating identical conditions with Low N vs High N must produce:
   $$\text{adjusted\_requirement.n\_kg\_ha}(\text{Low N}) > \text{adjusted\_requirement.n\_kg\_ha}(\text{High N})$$
2. **Rainfall Deficit Sensitivity:** Decreasing rainfall from 800 mm to 150 mm must increase climate risk or drought stress in Stage 2 / Stage 10.
3. **Season Candidate Shift:** Changing season from `kharif` to `rabi` must change the candidate pool (e.g. Bengal Gram and Rabi Jowar eligible in Rabi; Bt Cotton and Groundnut in Kharif).

### Tier D: Diagnostic Warnings (Non-Failing Anomaly Detection)
Statistical and distribution indicators that highlight agronomic or coverage shifts without breaking regression:
1. **Monoculture Skew Warning:** If any single crop exceeds 75% of recommendations across a randomized multi-district scenario batch.
2. **Negative Economic Return:** Scenarios where `net_profit < 0` or `roi < -50%` are flagged as economic distress warnings for review.
3. **High Advisory Volatility:** Scenarios triggering > 15 critical alerts or 0 total advisories.

---

## 4. Current Testing and Governance Inspection

### 4.1 Backend Pytest Baseline
* **Current Total Tests:** **631 items collected across 34 files** in `d:/Majorproject/tests/`.
* **Status:** 629 passed, 2 failed.
* **Failure Analysis:** The 2 failures (`test_journey_a_soil_to_fertilizer_complete_pipeline` and `test_audit_02_soil_deficient_crop_authenticated_rules`) stem from `crop_id="maize"` aliasing to `maize_rainfed` (base N 100 kg/ha -> 125 kg/ha) instead of `maize_irrigated` (base N 150 kg/ha -> 187.5 kg/ha).
* **Key Governed Suites:**
  - `tests/test_farm_size_invariance.py`: 12 passed in 0.73s.
  - `tests/test_pipeline.py`: 80 passed in 1.21s.
  - `tests/test_fertilizer_engine_uas.py`: 29 passed in 0.65s.

### 4.2 Frontend Governance Baseline
* **Command:** `npm run test:governance` in `d:/Majorproject/frontend`
* **Execution Script:** `node --experimental-strip-types scripts/verify_dossier.ts`
* **Current Result:** **388 / 388 passed** (100% compliance with candidate isolation, anti-leakage, and deduplication).

### 4.3 Database and Persistence Audit
* **Database Engine:** None. The backend uses no SQLite, PostgreSQL, MongoDB, or ORM.
* **State Mutation Risk:** **Zero**. The `/api/v1/analyze` endpoint is completely stateless. It performs zero file writes and zero database inserts.
* **Network Call Risk:** **Zero**. All weather, soil, market, and agronomic logic executes purely via local in-memory Python data structures.

---

## 5. Proposed Architecture: Standalone Scenario Regression Engine

### 5.1 Directory and File Structure
Following existing repository conventions (where backend tests live in `d:/Majorproject/tests/`):

```
d:/Majorproject/tests/scenario_regression/
├── __init__.py
├── scenario_generator.py     # Deterministic scenario synthesis with fixed seeds
├── test_client_adapter.py    # Direct FastAPI TestClient / pipeline caller with timeout guards
├── invariants.py             # Tier A, B, C, D invariant evaluators
├── sensitivity_runner.py     # Isolated 1-variable sensitivity sweeps (NPK, area, rainfall)
├── reporter.py               # JSON artifact writer, CSV summary, failure ledger generator
├── cli.py                    # Standalone CLI entry point (python -m tests.scenario_regression.cli)
└── test_regression_suite.py  # Pytest wrapper for deterministic CI integration (100 scenarios)
```

### 5.2 Scenario Generation Strategy
To guarantee 100% reproducibility:
* **Seeded RNG:** Uses `random.Random(seed)` and `numpy.random.default_rng(seed)`.
* **Realistic Agronomic Parameter Domains:**
  - Districts: `gadag`, `dharwad`, `belagavi`, `haveri`, `bagalkot`
  - Seasons: `kharif`, `rabi`, `summer`
  - Soil Types: `deep black`, `black`, `red soil`, `loamy`, `sandy`, `clayey`
  - Area: Log-uniform distribution from `0.5` to `50.0` acres (with special boundary pins: `0.1`, `1.0`, `2.5`, `5.0`, `10.0`, `25.0`, `100.0`)
  - Soil N: Uniform `100` to `500` kg/ha (spanning Low, Medium, High UAS bins)
  - Soil P: Uniform `10` to `90` kg/ha
  - Soil K: Uniform `80` to `450` kg/ha
  - Soil pH: Uniform `5.5` to `8.8`
  - Rainfall: Truncated normal distribution `150` to `1200` mm
  - Temperature: `18` to `42` °C
  - Irrigation: `True` (80%), `False` (20%)
* **Edge-Case Pinning:** 10% of generated scenarios specifically probe extreme combinations (e.g. severe drought + alkaline soil, heavy rainfall + acid soil, high NPK + saline EC).

### 5.3 Execution and Resource Strategy
* **Direct Caller:** Use `fastapi.testclient.TestClient(app)` to exercise the real HTTP routing, Pydantic serialization, validation handlers, and JSONResponse encoding.
* **Concurrency:** In-process `ThreadPoolExecutor(max_workers=4)` or batch-processing in chunks of 500 scenarios to keep peak RAM under 250 MB.
* **Failure Ledger:** Any failing scenario is immediately recorded with its full request payload, random seed, scenario index, and the exact invariant violation stack trace in `outputs/scenario_regression/failures.json`.

---

## 6. Incremental Scaling Roadmap

| Scale | Scenario Count | Purpose | Estimated Runtime | Primary Output |
| :--- | :--- | :--- | :--- | :--- |
| **Milestone 1** | **100 scenarios** | Smoke test & validation framework verification | ~2.5 seconds | `report_smoke_100.json`, validation check |
| **Milestone 2** | **1,000 scenarios** | Broad parameter space coverage & sensitivity tests | ~20 seconds | `report_validation_1000.json`, distribution analysis |
| **Milestone 3** | **10,000 scenarios** | Large-scale stress test & agronomic anomaly detection | ~2.5 minutes | `report_stress_10000.json`, failure ledger, CSV export |

---

## 7. Risks, Unresolved Questions & Explicit Assumptions

### Verified Code Facts
1. `/api/v1/analyze` accepts `FarmAnalysisRequest` and returns `FarmAnalysisResponse` containing candidate dossiers and 15 stage outputs.
2. The pipeline is 100% local, stateless, and has zero external network calls or persistent database writes.
3. Farm size invariance is already enforced by backend architecture and verified by `tests/test_farm_size_invariance.py`.

### Risks & Unresolved Observations
1. **Omitted Rainfall Bug:** Passing `rainfall: None` causes `TypeError` in `farm_pipeline_15.py:280`. The scenario generator must always populate `rainfall` with a valid float.
2. **Maize Alias Ambiguity:** In `fertilizer_service_uas.py:205`, `CROP_ID_ALIASES["maize"]` maps to `"maize_rainfed"`, ignoring `water_regime="irrigated"`. This causes 2 existing tests in `tests/` to fail. The regression engine must evaluate candidate crops using their canonical IDs (`maize_irrigated`, `maize_rainfed`) rather than bare `"maize"`.
3. **Stage 10 Fallback Status:** In some scenarios, Stage 10 returns `alert_level: "UNKNOWN"` when growth stage rules do not match. The regression engine should treat this as a conditional warning rather than a fatal crash.

### Strict Boundary Confirmation
* **No project code, tests, datasets, or manifests were modified.**
* **Phase 1 is 100% complete.**
* **Awaiting explicit user authorization before starting Phase 2 (Scenario Generator Implementation).**
