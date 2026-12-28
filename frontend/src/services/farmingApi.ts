/**
 * FertiOpt-AI Backend API Client & Strongly Typed RC 2.0 Contracts
 * frontend/src/services/farmingApi.ts
 *
 * Grounded in the Frozen RC 2.0 Backend Contract.
 * Single source of truth: All agricultural values originate from the backend.
 * Zero client-side agricultural recalculation or fabricated defaults.
 */

// Use 127.0.0.1 explicitly instead of 'localhost' to avoid IPv6 (::1) vs IPv4 (127.0.0.1)
// resolution ambiguity on Windows — the backend binds to 127.0.0.1 by default.
export const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1';

// ─── Provenance Taxonomy ──────────────────────────────────────────────────────

export type ProvenanceClass =
  | 'PRIMARY_CURRENT'
  | 'PRIMARY_HISTORICAL'
  | 'ASSUMPTION_BASED'
  | 'USER_SUPPLIED'
  | 'DERIVED'
  | 'MODEL_OUTPUT'
  | 'ENGINE_RISK_SIGNAL'
  | 'NOT_AVAILABLE_OFFLINE_REFERENCE_MODE'
  | 'NOT_COVERED'
  | 'NOT_SPECIFIED_IN_SOURCE';

// ─── Input Request Type ───────────────────────────────────────────────────────

export interface FarmAnalysisRequest {
  // Soil
  soil_n: number;
  soil_p: number;
  soil_k: number;
  soil_ph: number;
  organic_carbon?: number;
  zinc?: number;
  iron?: number;
  manganese?: number;
  soil_type?: string;

  // Micronutrient flags / values
  soil_zn?: number;
  soil_fe?: number;
  soil_mn?: number;
  soil_s?: number;
  soil_b?: number;
  zn_deficient?: boolean;
  fe_deficient?: boolean;
  mn_deficient?: boolean;
  s_deficient?: boolean;
  b_deficient?: boolean;

  // Weather
  rainfall: number;
  temperature?: number;
  humidity?: number;

  // Farm context
  season?: string;
  district?: string;
  taluk?: string;
  zone?: number;
  area_acres: number;
  ec?: number;
  oc?: number;

  // Irrigation
  irrigation_available?: boolean;
  irrigation_type?: string;

  // Optional overrides
  selected_crop?: string;
  target_yield_scale?: number;

  // Language
  lang?: 'en' | 'hi' | 'kn' | string;
}

// ─── Stage 1: Soil Intelligence Types ─────────────────────────────────────────

export interface SoilAnalysisData {
  soil_health_score?: number;
  fertility_class?: string;
  soil_ph?: number;
  ph_class?: string;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  organic_carbon?: number;
  micronutrient_status?: Record<string, { status?: string; value?: number; unit?: string }>;
  soil_improvement_advisory?: string[];
  provenance_class?: ProvenanceClass;
  [key: string]: unknown;
}

// ─── Stage 2: Weather Intelligence Types ──────────────────────────────────────

export interface WeatherAnalysisData {
  weather_score?: number;
  climate_risk?: string;
  crop_climate_match?: string;
  drought_risk?: string;
  rainfall?: number;
  temperature?: number;
  humidity?: number;
  weather_advisory?: string[];
  recommended_actions?: string[];
  provenance_class?: ProvenanceClass;
  [key: string]: unknown;
}

// ─── Stage 3 & 6: Crop Suitability & Selection Types ──────────────────────────

export interface CropCandidate {
  crop: string;
  crop_name?: string;
  confidence: number;
  suitability_score: number;
  suitability_tag: string;
  risk_level: string;
  climate_compatibility?: string;
  economic_score?: number;
  rank?: number;
  [key: string]: unknown;
}

export interface CropSuitabilityData {
  recommended_crop?: string;
  confidence?: number;
  suitability_score?: number;
  suitability_tag?: string;
  risk_level?: string;
  climate_compatibility?: string;
  top_3_crops?: CropCandidate[];
  candidate_crops?: CropCandidate[];
  summary?: string;
  advisory?: string;
  [key: string]: unknown;
}

export interface CropSelectionData {
  selected_crop: string;
  selection_mode?: string;
  selection_confidence?: number;
  crop_rank?: number;
  selection_reason?: string;
  suitability_tag?: string;
  risk_level?: string;
  [key: string]: unknown;
}

// ─── Stage 4: Market Intelligence (Pre-Crop) Types ────────────────────────────

export interface MarketAnalysisData {
  market_score?: number;
  market_trend?: string;
  market_trend_localized?: string;
  price_category?: string;
  profitability_status?: string;
  market_risk?: string;
  msp_support?: boolean;
  market_advisory?: string[];
  statutory_support?: {
    crop_id?: string;
    crop_name?: string;
    pricing_mechanism?: string;
    reference_price_rs_qtl?: number;
    marketing_season?: string;
    procurement_agency?: string;
    source_document?: string;
    classification?: ProvenanceClass;
    statutory_procurement_conditions?: Record<string, unknown>;
    apmc_mandi_channels?: Array<{
      mandi_name: string;
      district: string;
      arrival_peak_months: string;
      cess_percent: number;
      average_distance_km?: number;
    }>;
  };
  governance_disclaimer?: string;
  [key: string]: unknown;
}

// ─── Stage 5: Sowing Intelligence Types ───────────────────────────────────────

export interface SowingAnalysisData {
  sowing_status?: string;
  sowing_window?: string;
  establishment_score?: number;
  early_sowing_risk?: string;
  delayed_sowing_risk?: string;
  soil_temperature_suitability?: string;
  sowing_advisory?: string[];
  seed_rate_kg_ha?: number;
  spacing_cm?: string;
  seed_treatment?: string;
  [key: string]: unknown;
}

// ─── Stage 7: Fertilizer & Organic Nutrition Types ────────────────────────────

export interface FertilizerProductDose {
  product: string;
  dose_kg_ha: number;
  total_farm_bags?: number;
  timing?: string;
}

export interface FertilizerPlanData {
  Urea?: number;
  DAP?: number;
  MOP?: number;
  SSP?: number;
  urea_kg_acre?: number;
  dap_kg_acre?: number;
  mop_kg_acre?: number;
  ssp_kg_acre?: number;
  Reason?: string;
  Timing_Advice?: string;
  Severity_Level?: string;
  target_yield_q_ha?: number;
  standard_yield_q_ha?: number;
  adjusted_npk?: { N: number; P: number; K: number };
  micronutrient_plan?: Record<string, { dose_kg_ha?: number; application_method?: string; status?: string }>;
  organic_recommendations?: {
    fym_tonnes_ha?: number;
    vermicompost_tonnes_ha?: number;
    biofertilizers?: string[];
    green_manure?: string;
    nutrient_credits?: { N_kg_ha: number; P_kg_ha: number; K_kg_ha: number };
  };
  precision_schedule?: Array<{ stage: string; split_pct: number; products: Record<string, number> }>;
  smart_advisory?: string[] | { messages: string[] };
  total_cost_rs?: number;
  [key: string]: unknown;
}

// ─── Stage 8: Dynamic ETc Irrigation Intelligence Types ───────────────────────

export interface IrrigationAnalysisData {
  irrigation_need?: string;
  water_efficiency_score?: number;
  water_stress?: string;
  over_irrigation_risk?: string;
  daily_etc_mm?: number;
  crop_kc?: number;
  irrigation_interval_days?: number;
  irrigation_depth_mm?: number;
  operating_cost_estimate_rs?: number;
  pumping_runtime_hours?: number;
  energy_type?: string;
  irrigation_advisory?: string[];
  [key: string]: unknown;
}

// ─── Stage 9: IPM & Disease Intelligence Types ────────────────────────────────

export interface DiseaseAnalysisData {
  disease_risk?: string;
  fungal_risk?: string;
  pest_risk?: string;
  active_threats?: Array<{
    name: string;
    type: 'fungal' | 'pest' | 'bacterial' | 'viral';
    risk_level: string;
    symptoms?: string;
    organic_treatment?: string;
    chemical_treatment?: string;
    dosage?: string;
    phi_days?: number;
  }>;
  prevention_advisory?: string[];
  disease_alerts?: string[];
  weed_management?: {
    critical_period_das?: string;
    pre_emergence?: string;
    post_emergence?: string;
    advisory?: string[];
  };
  [key: string]: unknown;
}

// ─── Stage 10: Weather Risk Alerts Types ──────────────────────────────────────

export interface WeatherRiskAlertsData {
  alert_level?: string;
  risk_score?: number;
  active_hazards?: Array<{
    hazard_type: string;
    severity: string;
    growth_stage: string;
    mitigation: string;
  }>;
  weather_advisory?: string[];
  emergency_actions?: string[];
  [key: string]: unknown;
}

// ─── Stage 11: Yield Prediction Types ─────────────────────────────────────────

export interface YieldAnalysisData {
  predicted_yield?: number;
  predicted_yield_qtl_ha?: number;
  yield_score?: number;
  yield_confidence?: number;
  yield_potential?: string;
  yield_potential_localized?: string;
  benchmark_yield_qtl_ha?: number;
  yield_gap_qtl_ha?: number;
  yield_source?: 'MODEL_OUTPUT' | 'PRIMARY_HISTORICAL' | string;
  yield_advisory?: string[];
  [key: string]: unknown;
}

// ─── Stage 12: Harvest Prediction Types ───────────────────────────────────────

export interface HarvestAnalysisData {
  expected_harvest_month?: string;
  expected_harvest_days?: number;
  harvest_readiness?: string;
  harvest_readiness_localized?: string;
  certified_variety?: string;
  safe_storage_moisture_pct?: number;
  harvest_window?: string;
  harvest_advisory?: string[];
  post_harvest_handling?: string[];
  [key: string]: unknown;
}

// ─── Stage 13: Selling Intelligence Types ─────────────────────────────────────

export interface MarketSellingIntelData {
  market_score?: number;
  market_trend?: string;
  market_risk?: string;
  market_mode?: string;
  predicted_yield_q?: number;
  harvest_window?: string;
  recommended_selling_time?: string;
  statutory_support?: {
    crop_id?: string;
    crop_name?: string;
    pricing_mechanism?: string;
    reference_price_rs_qtl?: number;
    marketing_season?: string;
    procurement_agency?: string;
    source_document?: string;
    classification?: ProvenanceClass;
    apmc_mandi_channels?: Array<{
      mandi_name: string;
      district: string;
      arrival_peak_months: string;
      cess_percent: number;
    }>;
  };
  storage_advice?: string;
  apmc_guidance?: string;
  live_mandi_status?: string;
  governance_disclaimer?: string;
  [key: string]: unknown;
}

// ─── Stage 14: Farm Economics & Profit Types ──────────────────────────────────

export interface ProfitCostBreakdown {
  base_cost?: number;
  fertilizer_cost?: number;
  irrigation_cost?: number;
  harvest_handling_cost?: number;
  total_cost?: number;
  cost_per_ha?: number;
  cost_per_acre?: number;
}

export interface EconomicPassBData {
  gross_revenue_rs?: number;
  net_profit_rs?: number;
  net_profit_per_ha_rs?: number;
  net_profit_per_acre_rs?: number;
  break_even_price_rs_qtl?: number;
  break_even_yield_qtl_ha?: number;
  roi_percentage?: number;
  benefit_cost_ratio?: number;
  risk_adjusted_roi_pct?: number;
  economic_risk_level?: string;
}

export interface ProfitAnalysisData {
  crop?: string;
  crop_id?: string;
  crop_name?: string;
  district?: string;
  farm_size_hectares?: number;
  farm_size_acres?: number;
  costs?: ProfitCostBreakdown;
  economic_pass_b?: EconomicPassBData;
  gross_revenue?: number;
  net_profit?: number;
  roi?: number;
  profit_per_acre?: number;
  profit_per_ha?: number;
  break_even_price?: number;
  break_even_yield?: number;
  benefit_cost_ratio?: number;
  economic_score?: number;
  economic_risk?: string;
  economic_advisory?: string[];
  investment_recommendation?: string;
  live_mandi_status?: string;
  governance_notice?: string;
  [key: string]: unknown;
}

// ─── Stage 15: AI Smart Advisory Types ────────────────────────────────────────

export interface ConflictRecord {
  conflict_detected: boolean;
  conflict_id: string;
  sources: string[];
  competing_actions: string[];
  resolution_rule: string;
  selected_action_source: string;
  provenance_class: ProvenanceClass;
  action?: string;
}

export interface StructuredAdvisoryObject {
  advisory_item_id: string;
  source_stage: string;
  source_field: string;
  original_provenance: ProvenanceClass;
  evidence_reference: string;
  stage15_operation: string;
  resolution_rule_id: string | null;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  actionable: boolean;
  content: {
    en: string;
    hi?: string;
    kn?: string;
  };
  final_provenance: ProvenanceClass;
}

export interface FISMetadata {
  missing_components: string[];
  available_components: Record<string, number | null>;
}

export interface AiAdvisoryData {
  overall_farm_status: string;
  farm_intelligence_score: number | null;
  is_strict_fis_complete: boolean;
  fis_metadata?: FISMetadata;
  overall_risk: string;
  overall_risk_localized?: string;
  conflicts_detected: ConflictRecord[];
  critical_alerts: string[];
  warnings: string[];
  priority_actions: string[];
  structured_advisory_objects?: StructuredAdvisoryObject[];
  soil_advisory?: string[];
  weather_advisory?: string[];
  irrigation_advisory?: string[];
  disease_advisory?: string[];
  fertilizer_advisory?: string[];
  market_advisory?: string[];
  economic_advisory?: string[];
  final_recommendation?: string;
  recommendations?: string[];
  ai_farming_assistant: string[];
  statutory_disclaimer: string;
  [key: string]: unknown;
}

// ─── Dashboard Metadata & Complete Response Contract ──────────────────────────

export interface PipelineMeta {
  selected_crop: string;
  language: string;
  soil_health_score?: number;
  fertility_class?: string;
  weather_score?: number;
  climate_risk?: string;
  crop_confidence?: number;
  crop_suitability?: string;
  market_score?: number;
  market_trend?: string;
  sowing_status?: string;
  irrigation_need?: string;
  disease_risk?: string;
  weather_alert_level?: string;
  predicted_yield?: number;
  expected_harvest_month?: string;
  net_profit_rs?: number;
  roi_pct?: number;
  economic_risk?: string;
  farm_intelligence_score?: number | null;
  overall_farm_status?: string;
  overall_risk?: string;
  [key: string]: unknown;
}

export interface FarmContextData {
  district: string;
  taluk?: string | null;
  zone?: number | null;
  soil_type: string;
  farm_size_acres: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  nitrogen_kg_acre?: number;
  phosphorus_kg_acre?: number;
  potassium_kg_acre?: number;
  ph?: number;
  ec?: number | null;
  oc?: number;
  [key: string]: unknown;
}

export interface CandidateCropDossier {
  crop_id: string;
  crop_name: string;
  kannada_name?: string;
  recommendation_status: 'AI_RECOMMENDED' | 'ELIGIBLE_ALTERNATIVE';
  selection_eligible: boolean;
  decision_score?: number;
  stages: {
    soil_analysis?: SoilAnalysisData;
    weather_analysis?: WeatherAnalysisData;
    crop_suitability?: CropSuitabilityData;
    market_analysis?: MarketAnalysisData;
    market_analysis_pre?: MarketAnalysisData;
    crop_selection?: CropSelectionData;
    sowing_analysis?: SowingAnalysisData;
    fertilizer_plan?: FertilizerPlanData;
    irrigation_analysis?: IrrigationAnalysisData;
    disease_analysis?: DiseaseAnalysisData;
    weather_risk_alerts?: WeatherRiskAlertsData;
    yield_analysis?: YieldAnalysisData;
    harvest_analysis?: HarvestAnalysisData;
    market_selling_intel?: MarketSellingIntelData;
    profit_analysis?: ProfitAnalysisData;
    smart_advisory?: Record<string, unknown>;
    [key: string]: unknown;
  };
  pipeline_meta?: PipelineMeta;
  farm_context?: FarmContextData;
}

export interface FarmAnalysisResponse {
  // Dual-mode multi-crop properties
  analysis_mode?: 'MULTI_CROP_COMPARISON' | string;
  system_recommended_crop?: string;
  candidate_crops?: CandidateCropDossier[];

  // All 15 Stage outputs
  soil_analysis: SoilAnalysisData;
  weather_analysis: WeatherAnalysisData;
  crop_suitability: CropSuitabilityData;
  market_analysis: MarketAnalysisData;
  crop_selection: CropSelectionData;
  sowing_analysis: SowingAnalysisData;
  fertilizer_plan: FertilizerPlanData;
  irrigation_analysis: IrrigationAnalysisData;
  disease_analysis: DiseaseAnalysisData;
  weather_risk_alerts: WeatherRiskAlertsData;
  yield_analysis: YieldAnalysisData;
  harvest_analysis: HarvestAnalysisData;
  market_selling_intel: MarketSellingIntelData;
  profit_analysis: ProfitAnalysisData;
  smart_advisory: Record<string, unknown>;

  // Dedicated AI Advisory & Synthesis Layer
  ai_advisory: AiAdvisoryData;

  // Farm Context & Dashboard Meta
  pipeline_meta: PipelineMeta;
  farm_context: FarmContextData;

  // Aliases & Performance
  crop_recommendation?: CropSuitabilityData;
  market_analysis_pre?: MarketAnalysisData;
  pipeline_elapsed_s?: number;
}

export interface ApiError {
  status: number;
  message: string;
  detail?: unknown;
}

// ─── API Client Calls ─────────────────────────────────────────────────────────

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function runFarmAnalysis(
  req: FarmAnalysisRequest,
  onProgress?: (stage: number, stageName: string) => void,
  externalSignal?: AbortSignal,
): Promise<FarmAnalysisResponse> {
  const url = `${API_BASE}/analyze`;

  onProgress?.(0, 'Connecting to backend intelligence engine...');

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort(new DOMException('Backend analysis request timed out after 10 seconds.', 'TimeoutError'));
  }, 10000);

  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      controller.abort(externalSignal.reason);
    } else {
      externalSignal.addEventListener('abort', () => {
        clearTimeout(timeoutId);
        controller.abort(externalSignal.reason);
      }, { once: true });
    }
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal: controller.signal,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw {
        status: res.status,
        message: `Analysis failed: ${res.statusText}`,
        detail: err.detail,
      } as ApiError;
    }

    const data: FarmAnalysisResponse = await res.json();
    onProgress?.(15, 'Analysis Complete');
    return data;
  } catch (err: any) {
    if (timedOut || err?.name === 'TimeoutError') {
      throw {
        status: 408,
        message: 'Backend analysis request timed out after 10 seconds. Please check backend server status and retry.',
        detail: 'TimeoutError',
      } as ApiError;
    }
    if (externalSignal?.aborted || err?.name === 'AbortError') {
      throw {
        status: 499,
        message: 'Request was cancelled by a newer selection.',
        detail: 'AbortError',
      } as ApiError;
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}


import { getGadagTaluks, getSoilProfileByTaluk } from '../data/gadagSoilData';

export async function fetchTaluksFromApi(district: string = 'gadag'): Promise<string[]> {
  try {
    const res = await fetch(`${API_BASE}/soil/taluks?district=${encodeURIComponent(district)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.taluks || [];
  } catch {
    return getGadagTaluks().map(t => t.nameEn);
  }
}

export async function fetchSoilProfileFromApi(district: string, taluk: string) {
  try {
    const res = await fetch(`${API_BASE}/soil/profile?district=${encodeURIComponent(district)}&taluk=${encodeURIComponent(taluk)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return getSoilProfileByTaluk(taluk);
  }
}

// ─── Stage Helpers & Metadata ─────────────────────────────────────────────────

export const STAGE_NAMES: Record<number, string> = {
  1: 'Soil Analysis',
  2: 'Weather Intelligence',
  3: 'Crop Suitability',
  4: 'Market Intelligence (Pre-Crop)',
  5: 'Crop Selection',
  6: 'Sowing Intelligence',
  7: 'Fertilizer Optimization',
  8: 'Irrigation Planning',
  9: 'Disease & Pest Management',
  10: 'Weather Risk Alerts',
  11: 'Yield Prediction',
  12: 'Harvest Prediction',
  13: 'Market Selling Intelligence',
  14: 'Profit Estimation',
  15: 'AI Smart Advisory',
};

export function getStageData(resp: FarmAnalysisResponse, stageNumber: number): Record<string, unknown> | null {
  switch (stageNumber) {
    case 1: return resp.soil_analysis as Record<string, unknown>;
    case 2: return resp.weather_analysis as Record<string, unknown>;
    case 3: return resp.crop_suitability as Record<string, unknown>;
    case 4: return resp.market_analysis as Record<string, unknown>;
    case 5: return resp.crop_selection as Record<string, unknown>;
    case 6: return resp.sowing_analysis as Record<string, unknown>;
    case 7: return resp.fertilizer_plan as Record<string, unknown>;
    case 8: return resp.irrigation_analysis as Record<string, unknown>;
    case 9: return resp.disease_analysis as Record<string, unknown>;
    case 10: return resp.weather_risk_alerts as Record<string, unknown>;
    case 11: return resp.yield_analysis as Record<string, unknown>;
    case 12: return resp.harvest_analysis as Record<string, unknown>;
    case 13: return resp.market_selling_intel as Record<string, unknown>;
    case 14: return resp.profit_analysis as Record<string, unknown>;
    case 15: return resp.ai_advisory as unknown as Record<string, unknown>;
    default: return null;
  }
}

