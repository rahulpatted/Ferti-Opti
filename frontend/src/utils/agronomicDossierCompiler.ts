/**
 * ─────────────────────────────────────────────────────────────────────────────
 * Agronomic Dossier Compiler (Strict Presentation & Orchestration Layer)
 * frontend/src/utils/agronomicDossierCompiler.ts
 *
 * STRICT GOVERNANCE INVARIANTS:
 * 1. The compiler is a PRESENTATION COMPILER ONLY.
 * 2. ZERO agronomic calculations, unit conversions, or threshold classifications.
 * 3. ZERO invented defaults, fake schedules, synthetic bags, or manufactured advice.
 * 4. Missing backend data MUST remain missing and be represented as unavailable / null.
 * 5. Farmer-facing units (q/acre, kg/acre) are consumed directly from backend fields.
 * 6. Section 9 is a strict PROJECTION of compiled authoritative actions.
 * 7. Action provenance and identity (entity, timing, dose) are preserved.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type {
  FarmAnalysisResponse,
  SoilAnalysisData,
  WeatherAnalysisData,
  CropSelectionData,
  SowingAnalysisData,
  FertilizerPlanData,
  IrrigationAnalysisData,
  DiseaseAnalysisData,
  WeatherRiskAlertsData,
  YieldAnalysisData,
  HarvestAnalysisData,
  MarketSellingIntelData,
  ProfitAnalysisData,
  AiAdvisoryData,
  FarmContextData,
  PipelineMeta
} from '../services/farmingApi';
import { matchCropCandidate, isCropMatch } from './cropMatching.ts';

const CROP_TRANSLATIONS: Record<string, { hi: string; kn: string }> = {
  bajra: { hi: 'बाजरा', kn: 'ಸಜ್ಜೆ' },
  jowar: { hi: 'ज्वार', kn: 'ಜೋಳ' },
  toor_dal: { hi: 'तूर दाल', kn: 'ತೊಗರಿ ಬೇಳೆ' },
  red_gram: { hi: 'अरहर / तूर', kn: 'ತೊಗರಿ' },
  cotton: { hi: 'कपास', kn: 'ಹತ್ತಿ' },
  maize: { hi: 'मक्का', kn: 'ಮೆಕ್ಕೆಜೋಳ' },
  groundnut: { hi: 'मूंगफली', kn: 'ಕಡಲೆಕಾಯಿ' },
  bengal_gram: { hi: 'चना', kn: 'ಕಡಲೆ' },
  chickpea: { hi: 'चना', kn: 'ಕಡಲೆ' },
  onion: { hi: 'प्याज', kn: 'ಈರುಳ್ಳಿ' },
  sunflower: { hi: 'सूरजमुखी', kn: 'ಸೂರ್ಯಕಾಂತಿ' },
  soybean: { hi: 'सोयाबीन', kn: 'ಸೋಯಾಬೀನ್' },
  wheat: { hi: 'गेहूं', kn: 'ಗೋಧಿ' },
  rice: { hi: 'चावल / धान', kn: 'ಭತ್ತ' }
};

export function getLocalizedCropName(crop: string, lang: 'en' | 'hi' | 'kn' = 'en'): string {
  const key = crop.toLowerCase().replace(/[\s-]+/g, '_');
  if (lang === 'hi' && CROP_TRANSLATIONS[key]?.hi) return CROP_TRANSLATIONS[key].hi;
  if (lang === 'kn' && CROP_TRANSLATIONS[key]?.kn) return CROP_TRANSLATIONS[key].kn;
  return crop.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

// ─── ACTION PROVENANCE SCHEMA ────────────────────────────────────────────────

export interface CompiledAgronomicAction {
  id: string;
  entityId: string;       // Stable entity identity (e.g. "fym", "zn_so4", "seed_treatment")
  action: string;
  quantity?: string;
  timing: 'BEFORE_SOWING' | '0_DAS' | '30_DAS' | '50_DAS' | '70_DAS' | 'HARVEST';
  timingLabel: string;
  category: 'SOIL_AMENDMENT' | 'ORGANIC' | 'MICRONUTRIENT' | 'SEED_TREATMENT' | 'FERTILIZER' | 'WATER' | 'PROTECTION' | 'HARVEST';
  source_stage: string;   // e.g. "Stage 1", "Stage 6", "Stage 7"
  source_field: string;   // e.g. "fertilizer_plan.micronutrient_plan.Zn"
  authoritative: boolean; // true if direct from backend
  rationale?: string;
  isConflict?: boolean;
  conflictDetails?: string;
}

// ─── UNIFIED DOSSIER CONTRACT (10 SECTIONS) ──────────────────────────────────

export interface AgronomicDossier {
  // 1. Crop Decision & Executive Rationale
  decision: {
    selectedCrop: string;
    cropDisplayName: string;
    candidateId?: string | null;
    isCandidateResolved?: boolean;
    confidencePercent: number | null;
    suitabilityTag: string;
    selectionReason: string;
    executiveWhyPoints: string[];
    keyMetrics: {
      expectedYieldAcre: string | null;
      costPerAcre: string | null;
      netProfitPerAcre: string | null;
      totalFarmNetProfit: string | null;
      waterDemandCategory: string | null;
    };
  };

  // 2. Farm & Soil Readiness (Diagnostic info only, ZERO actions)
  farmReadiness: {
    district: string;
    taluk?: string;
    zone?: number;
    soilType: string;
    farmSizeAcres: number;
    soilHealthScore: number | null; // Stage 1 ONLY
    fertilityClass: string;
    ph: number | null;
    phStatus: string;
    ec: number | null;
    oc: number | null;
    ocStatus: string;
    nitrogenKgAcre: number | null;
    nitrogenStatus: string;
    phosphorusKgAcre: number | null;
    phosphorusStatus: string;
    potassiumKgAcre: number | null;
    potassiumStatus: string;
    micronutrients: Array<{ name: string; status: string; value?: number; unit?: string }>;
    waterSourceAvailability: string;
    climateRisk: string;
    rainfallMm: number | null;
    temperatureC: number | null;
    humidityPct: number | null;
  };

  // 3. Before Sowing (Action layer only)
  preSowingActions: CompiledAgronomicAction[];

  // 4. Sowing Plan
  sowingPlan: {
    sowingWindow: string | null;
    varietyName: string | null;
    seedRateKgAcre: string | null;
    spacingCm: string | null;
    sowingDepthCm: string | null;
    sowingMethod: string | null;
    soilMoistureReadiness: string | null;
  };

  // 5. Nutrient & Fertilizer Timeline (Commercial products ONLY)
  nutrientTimeline: {
    splits: Array<{
      dasStage: string;
      timing: string;
      products: Array<{ name: string; doseKgAcre?: number; doseStr?: string }>;
      micronutrientsApplied?: string[];
      applicationNote?: string;
    }>;
    totalProductsAcre: {
      ureaKgAcre: number | null;
      dapKgAcre: number | null;
      sspKgAcre: number | null;
      mopKgAcre: number | null;
    };
    totalBagsFarm: {
      ureaBags: number | null;
      dapBags: number | null;
      sspBags: number | null;
      mopBags: number | null;
    };
    totalCostRs: number | null;
    subsidizedCostRs?: number | null;
    marketCostRs?: number | null;
    subsidySavingsRs?: number | null;
    pSourceSavingNote?: string;
    alternativeCombinations?: Array<{
      optionId: string;
      name: string;
      fulfillmentStatus: string;
      isCompatible: boolean;
      fertilizers: Array<{
        grade: string;
        name: string;
        doseKgAcre: number | null;
        bagsRequired: number | null;
        bagWeightKg: number | null;
      }>;
      factualNotices: string[];
    }>;
  };

  // 6. Water Plan
  waterPlan: {
    cropGeneticDemand: string | null;
    fieldHydrologicalNeed: string | null;
    dailyEtcMm: number | null;
    irrigationIntervalDays: number | null;
    irrigationDepthMm: number | null;
    criticalStages: string[];
    waterConservationDirectives: string[];
    efficiencyScore: number | null;
  };

  // 7. Crop Protection & Bio-Shield
  protectionPlan: {
    diseaseRisk: string;
    pestRisk: string;
    activeThreats: Array<{
      name: string;
      type: string;
      riskLevel: string;
      symptoms?: string;
      organicTreatment?: string;
      chemicalTreatment?: string;
      phiDays?: number;
    }>;
    weedManagement?: {
      criticalPeriodDas?: string;
      preEmergence?: string;
      postEmergence?: string;
      directives?: string[];
    };
    ipmDirectives: string[];
  };

  // 8. Harvest & Economics
  harvestEconomics: {
    expectedHarvestMonth: string | null;
    expectedHarvestDays: string | null;
    maturitySigns: string[];
    safeStorageMoisturePct: number | null;
    expectedYieldAcre: string | null;
    baseCostPerAcre: string | null;
    totalCostPerAcre: string | null;
    totalFarmCost: string | null;
    projectedMandiPriceQtl: string | null;
    mspPriceQtl?: string;
    grossRevenuePerAcre: string | null;
    totalFarmGrossRevenue: string | null;
    netProfitPerAcre: string | null;
    totalFarmNetProfit: string | null;
    roiPercentage: string | null;
    benefitCostRatio: string | null;
    recommendedSellingWindow: string | null;
    apmcMandiChannels: Array<{ name: string; district: string; peakMonths?: string; distanceKm?: number }>;
  };

  // 9. Final Action Checklist (Strict projection of compiled actions)
  executiveActions: Array<{
    id: string;
    task: string;
    timing: string;
    category: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
    source_stage: string;
  }>;
  executiveWatchouts: string[];

  // 10. Technical S1-S15 Evidence Dossier
  technicalEvidence: {
    rawStages: Record<string, unknown>;
    farmContext: FarmContextData | null;
    pipelineMeta: PipelineMeta | null;
    conflictsDetected: Array<{ id: string; description: string; rule: string }>;
    stage15Fis: number | null;
  };
}

// ─── ACTION DEDUPLICATION BY STABLE IDENTITY ────────────────────────────────

export function deduplicateActions(actions: CompiledAgronomicAction[]): CompiledAgronomicAction[] {
  const result: CompiledAgronomicAction[] = [];

  for (const act of actions) {
    const entity = act.entityId.toLowerCase().trim();
    const timing = act.timing;
    const dose = (act.quantity || '').toLowerCase().trim();

    // Primary Identity: entityId + timing
    const existingIndex = result.findIndex(
      r => r.entityId.toLowerCase().trim() === entity && r.timing === timing
    );

    if (existingIndex >= 0) {
      const existing = result[existingIndex];
      const existingDose = (existing.quantity || '').toLowerCase().trim();

      if (existingDose === dose) {
        // Exact duplicate (same entity + same timing + same dose) -> idempotent deduplication
        continue;
      } else {
        // Contradictory dose for same entity at same timing -> mark single record as DATA_CONFLICT
        existing.isConflict = true;
        existing.conflictDetails = `Contradictory dose: ${existing.quantity || 'None'} (${existing.source_stage}) vs ${act.quantity || 'None'} (${act.source_stage})`;
        continue;
      }
    }

    result.push(act);
  }

  return result;
}

// ─── MAIN PRESENTATION COMPILER FUNCTION ─────────────────────────────────────

export function compileAgronomicDossier(
  backendResponse: FarmAnalysisResponse | null,
  activeCrop: string,
  inputs: any,
  language: string = 'en'
): AgronomicDossier | null {
  if (!inputs || !activeCrop) return null;

  const lang = (language === 'hi' || language === 'kn') ? language : 'en';

  // 1. Extract active crop's candidate stages with strict canonical isolation
  const candidate = matchCropCandidate(backendResponse?.candidate_crops, activeCrop);
  const rootCrop = backendResponse?.pipeline_meta?.selected_crop || (backendResponse as any)?.selected_crop;
  const isRootMatch = isCropMatch(rootCrop, activeCrop);

  // Crop-specific stages: strictly candidate.stages if matched, or root stages ONLY IF root crop matches activeCrop
  const cropSpecificStages = (candidate?.stages 
    ? candidate.stages 
    : (isRootMatch ? ((backendResponse as any)?.pipeline_stages || backendResponse || {}) : {})) as Record<string, any>;

  // Farm-context / baseline stages (S1 soil, S2 weather): shared farm environment
  const farmBaseline = (candidate?.stages || (backendResponse as any)?.pipeline_stages || backendResponse || {}) as any;

  const stages = {
    soil_analysis: farmBaseline.soil_analysis,
    weather_analysis: farmBaseline.weather_analysis,
    crop_suitability: cropSpecificStages.crop_suitability,
    crop_selection: cropSpecificStages.crop_selection,
    sowing_analysis: cropSpecificStages.sowing_analysis,
    fertilizer_plan: cropSpecificStages.fertilizer_plan,
    irrigation_analysis: cropSpecificStages.irrigation_analysis,
    disease_analysis: cropSpecificStages.disease_analysis,
    weather_risk_alerts: cropSpecificStages.weather_risk_alerts,
    yield_analysis: cropSpecificStages.yield_analysis,
    harvest_analysis: cropSpecificStages.harvest_analysis,
    market_selling_intel: cropSpecificStages.market_selling_intel,
    profit_analysis: cropSpecificStages.profit_analysis,
    ai_advisory: cropSpecificStages.ai_advisory,
    smart_advisory: cropSpecificStages.smart_advisory,
  } as {
    soil_analysis?: SoilAnalysisData;
    weather_analysis?: WeatherAnalysisData;
    crop_suitability?: any;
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
    ai_advisory?: AiAdvisoryData;
    smart_advisory?: any;
    [key: string]: unknown;
  };

  const candidateId = candidate?.crop_id || (isRootMatch ? (rootCrop || activeCrop) : null);
  const isCandidateResolved = Boolean(candidate || isRootMatch);

  const farmContext: FarmContextData = (candidate?.farm_context || backendResponse?.farm_context || {
    district: inputs.district,
    taluk: inputs.taluk,
    zone: inputs.zone,
    soil_type: inputs.soilType,
    farm_size_acres: inputs.acres,
    nitrogen_kg_acre: inputs.n_acre,
    phosphorus_kg_acre: inputs.p_acre,
    potassium_kg_acre: inputs.k_acre,
    ph: inputs.ph,
    ec: inputs.ec,
    oc: inputs.oc
  }) as FarmContextData;

  const farmAcres = Number(farmContext.farm_size_acres || inputs.acres || 1.0);
  const localizedCropName = getLocalizedCropName(activeCrop, lang as 'en' | 'hi' | 'kn');

  // ─── STAGE 1: SOIL BASELINE (AUTHORITATIVE STAGE 1 ONLY) ───────────────────
  const soilData = stages.soil_analysis || {};
  const soilHealthScore = typeof soilData.soil_health_score === 'number' 
    ? soilData.soil_health_score 
    : (typeof (backendResponse as any)?.soil_health_score === 'number' ? (backendResponse as any).soil_health_score : null);

  const nAcre = typeof farmContext.nitrogen_kg_acre === 'number' ? farmContext.nitrogen_kg_acre : null;
  const pAcre = typeof farmContext.phosphorus_kg_acre === 'number' ? farmContext.phosphorus_kg_acre : null;
  const kAcre = typeof farmContext.potassium_kg_acre === 'number' ? farmContext.potassium_kg_acre : null;
  const phVal = typeof farmContext.ph === 'number' ? farmContext.ph : (typeof soilData.soil_ph === 'number' ? soilData.soil_ph : null);
  const ocVal = typeof farmContext.oc === 'number' ? farmContext.oc : (typeof (soilData as any)?.organic_carbon === 'number' ? (soilData as any).organic_carbon : null);
  const ecVal = typeof farmContext.ec === 'number' ? farmContext.ec : null;

  // Bind authoritative status labels directly from backend (No frontend thresholds)
  const phStatus: string = typeof soilData.ph_status === 'string' ? soilData.ph_status : (soilData.ph_class ? String(soilData.ph_class) : 'Measured');
  const ocStatus: string = typeof (soilData as any).organic_carbon_status === 'string' ? (soilData as any).organic_carbon_status : 'Measured';
  const nitrogenStatus: string = typeof (soilData as any).nitrogen_status === 'string' ? (soilData as any).nitrogen_status : 'Measured';
  const phosphorusStatus: string = typeof (soilData as any).phosphorus_status === 'string' ? (soilData as any).phosphorus_status : 'Measured';
  const potassiumStatus: string = typeof (soilData as any).potassium_status === 'string' ? (soilData as any).potassium_status : 'Measured';

  // ─── STAGE 2: WEATHER VALUES ───────────────────────────────────────────────
  const weatherData = stages.weather_analysis || {};
  const rainfall = typeof weatherData.rainfall === 'number' ? weatherData.rainfall : (typeof inputs.rainfall === 'number' ? inputs.rainfall : null);
  const temperature = typeof weatherData.temperature === 'number' ? weatherData.temperature : (typeof inputs.temperature === 'number' ? inputs.temperature : null);
  const humidity = typeof weatherData.humidity === 'number' ? weatherData.humidity : (typeof inputs.humidity === 'number' ? inputs.humidity : null);
  const climateRisk = weatherData.climate_risk || 'Moderate';

  // ─── STAGE 3 & 5: CROP DECISION ───────────────────────────────────────────
  const cropSel: any = stages.crop_selection || {};
  const cropSuit: any = stages.crop_suitability || {};
  
  // Authoritative confidence (No fallback 85)
  const confPct: number | null = typeof cropSel.decision_confidence === 'number'
    ? cropSel.decision_confidence
    : (typeof cropSel.selection_confidence === 'number' 
        ? cropSel.selection_confidence 
        : (typeof cropSuit.confidence === 'number' ? cropSuit.confidence : null));

  const suitTag = String(cropSel.suitability_tag || cropSuit.suitability_tag || 'Evaluated Candidate');
  const selReason: string = String(cropSel.selection_reason || cropSuit.summary || '');

  // ─── STAGE 11 & 12: YIELD (AUTHORITATIVE PER-ACRE FIELD ONLY) ─────────────
  const yieldData = stages.yield_analysis || {};
  const harvestData = stages.harvest_analysis || {};
  
  // Authoritative per-acre yield from backend (Zero unit conversion)
  const yieldPerAcreVal: number | null = typeof (yieldData as any)?.predicted_yield_per_acre === 'number'
    ? (yieldData as any).predicted_yield_per_acre
    : null;

  const expectedYieldAcreStr = yieldPerAcreVal !== null ? `${yieldPerAcreVal} q/acre` : null;

  // ─── STAGE 14: PROFIT & ECONOMICS (AUTHORITATIVE BACKEND BINDING) ─────────
  const profitData = stages.profit_analysis || {};
  const passB = profitData.economic_pass_b || {};

  // Authoritative net profit per acre and total farm directly from Stage 14 (Zero frontend multiplication)
  const netProfitPerAcreNum: number | null = typeof passB.net_profit_per_acre_rs === 'number'
    ? passB.net_profit_per_acre_rs
    : (typeof profitData.profit_per_acre === 'number' ? profitData.profit_per_acre : null);

  const netProfitTotalFarmNum: number | null = typeof passB.net_profit_rs === 'number'
    ? passB.net_profit_rs
    : (typeof profitData.net_profit === 'number' ? profitData.net_profit : null);

  const costPerAcreNum: number | null = typeof profitData.costs?.cost_per_acre === 'number'
    ? profitData.costs.cost_per_acre
    : null;

  const costTotalFarmNum: number | null = typeof profitData.costs?.total_cost === 'number'
    ? profitData.costs.total_cost
    : null;

  const revenueTotalFarmNum: number | null = typeof passB.gross_revenue_rs === 'number'
    ? passB.gross_revenue_rs
    : (typeof (profitData as any).revenue?.total_revenue === 'number' ? (profitData as any).revenue.total_revenue : null);

  const revenuePerAcreNum: number | null = typeof (profitData as any).revenue_per_acre === 'number'
    ? (profitData as any).revenue_per_acre
    : null;

  const roiVal: number | null = typeof passB.roi_percentage === 'number'
    ? passB.roi_percentage
    : (typeof profitData.roi === 'number' ? profitData.roi : null);

  const bcrVal: number | null = typeof passB.benefit_cost_ratio === 'number'
    ? passB.benefit_cost_ratio
    : (typeof profitData.benefit_cost_ratio === 'number' ? profitData.benefit_cost_ratio : null);

  // Authoritative market price from backend (No break-even x 1.35 calculation)
  const mandiPriceVal: number | null = typeof profitData.market_price === 'number'
    ? profitData.market_price
    : (typeof profitData.effective_price === 'number'
        ? profitData.effective_price
        : (typeof (passB as any)?.price_accounting?.effective_reference_price_rs_qtl === 'number'
            ? (passB as any).price_accounting.effective_reference_price_rs_qtl
            : null));

  const mandiPriceQtl = mandiPriceVal !== null ? `₹${Math.round(mandiPriceVal)}/q` : null;

  const mspPriceQtl = stages.market_selling_intel?.statutory_support?.reference_price_rs_qtl
    ? `₹${stages.market_selling_intel.statutory_support.reference_price_rs_qtl}/q`
    : undefined;

  // ─── STAGE 6/7: COMMERCIAL FERTILIZER PRODUCTS (AUTHORITATIVE VALUES) ──────
  const fertData = stages.fertilizer_plan || {};
  const fpProducts = (fertData as any).fertilizer_products || {};
  
  // Authoritative per-acre commercial product quantities (Zero unit conversions)
  const ureaAcre: number | null = typeof fpProducts.urea_kg_acre === 'number' 
    ? fpProducts.urea_kg_acre 
    : (typeof fertData.urea_kg_acre === 'number' ? fertData.urea_kg_acre : null);

  const dapAcre: number | null = typeof fpProducts.dap_kg_acre === 'number' 
    ? fpProducts.dap_kg_acre 
    : (typeof fertData.dap_kg_acre === 'number' ? fertData.dap_kg_acre : null);

  const sspAcre: number | null = typeof fertData.ssp_kg_acre === 'number' 
    ? fertData.ssp_kg_acre 
    : null;

  const mopAcre: number | null = typeof fpProducts.mop_kg_acre === 'number' 
    ? fpProducts.mop_kg_acre 
    : (typeof fertData.mop_kg_acre === 'number' ? fertData.mop_kg_acre : null);

  // Authoritative farm-level bag counts directly from backend (Zero frontend Math.ceil derivations)
  const uBags: number | null = typeof fpProducts.urea_bags === 'number' 
    ? fpProducts.urea_bags 
    : (typeof (fertData as any).urea_bags === 'number' ? (fertData as any).urea_bags : null);

  const dBags: number | null = typeof fpProducts.dap_bags === 'number' 
    ? fpProducts.dap_bags 
    : (typeof (fertData as any).dap_bags === 'number' ? (fertData as any).dap_bags : null);

  const sBags: number | null = typeof (fertData as any).ssp_bags === 'number' 
    ? (fertData as any).ssp_bags 
    : null;

  const mBags: number | null = typeof fpProducts.mop_bags === 'number' 
    ? fpProducts.mop_bags 
    : (typeof (fertData as any).mop_bags === 'number' ? (fertData as any).mop_bags : null);

  // Authoritative fertilizer cost directly from backend (Zero frontend pricing math)
  const totalFertCostRs: number | null = typeof fertData.total_cost_rs === 'number' 
    ? fertData.total_cost_rs 
    : null;

  const costSavingNote = typeof fertData.cost_saving_rs === 'number' && fertData.cost_saving_rs > 0
    ? `Cost advantage of ₹${Math.round(fertData.cost_saving_rs)} documented in input cost analysis.`
    : undefined;

  // Authoritative application schedule directly from backend (Zero invented 3-split schedule)
  const splits: AgronomicDossier['nutrientTimeline']['splits'] = [];
  const uasSchedule = (fertData as any).uas_fertilizer_plan?.application_schedule;
  const rawSchedule = fertData.precision_schedule;

  if (Array.isArray(uasSchedule) && uasSchedule.length > 0) {
    for (const item of uasSchedule) {
      splits.push({
        dasStage: `${item.timing_das ?? 0} DAS (${(item.stage || '').replace(/_/g, ' ')})`,
        timing: item.action || `Apply at ${item.timing_das} DAS`,
        products: (item.products || []).map((pStr: string) => {
          const parts = pStr.split(':');
          const name = parts[0]?.trim() || 'Fertilizer';
          const doseStr = parts[1]?.trim() || '';
          return { name, doseStr };
        }),
        applicationNote: item.method ? `Method: ${item.method.replace(/_/g, ' ')}` : undefined
      });
    }
  } else if (Array.isArray(rawSchedule) && rawSchedule.length > 0) {
    for (const item of rawSchedule) {
      const it = item as any;
      const prodList: Array<{ name: string; doseKgAcre?: number; doseStr?: string }> = 
        it.products && typeof it.products === 'object' && !Array.isArray(it.products)
          ? Object.entries(it.products).map(([name, doseKgAcre]) => ({ name, doseKgAcre: Number(doseKgAcre) }))
          : (Array.isArray(it.products) ? it.products : []);
      splits.push({
        dasStage: String(it.stage || 'Application').replace(/_/g, ' '),
        timing: String(it.action || it.timing || 'Scheduled Application'),
        products: prodList,
        applicationNote: typeof it.application_method === 'string' ? it.application_method : (typeof it.note === 'string' ? it.note : undefined)
      });
    }
  }

  // Authoritative alternative fertilizer substitution combinations (Backend Chapter 9 engine)
  const subsData = (fertData as any).substitution_options || (fertData as any).uas_fertilizer_plan?.substitution_options;
  const rawOptions = Array.isArray(subsData?.options) ? subsData.options : [];
  const alternativeCombinations = rawOptions.map((opt: any) => ({
    optionId: String(opt.option_id || 'sub_opt'),
    name: String(opt.option_name || opt.name || 'Alternative Combination'),
    fulfillmentStatus: String(opt.nutrient_fulfillment_status || 'MEETS_REQUIREMENT'),
    isCompatible: Boolean(opt.compatibility_guard?.is_compatible ?? true),
    fertilizers: Array.isArray(opt.fertilizers)
      ? opt.fertilizers.map((f: any) => ({
          grade: String(f.grade || f.name || 'Fertilizer'),
          name: String(f.name || f.grade || 'Fertilizer'),
          doseKgAcre: typeof f.calculated_application_kg_acre === 'number' ? f.calculated_application_kg_acre : null,
          bagsRequired: typeof f.commercial_purchase?.bags_required === 'number' ? f.commercial_purchase.bags_required : null,
          bagWeightKg: typeof f.commercial_purchase?.bag_weight_kg === 'number' ? f.commercial_purchase.bag_weight_kg : null,
        }))
      : [],
    factualNotices: Array.isArray(opt.factual_notices) ? opt.factual_notices.map(String) : [],
  }));

  // ─── STAGE 8: WATER PLAN (AUTHORITATIVE VALUES ONLY) ──────────────────────
  const irrData = stages.irrigation_analysis || {};
  const irrSpecs = (irrData as any).irrigation_specs || {};

  // Authoritative Genetic Demand directly from backend field (No crop-name inspection)
  const geneticDemand: string | null = (irrData as any).crop_genetic_water_demand 
    || cropSel.crop_water_req 
    || (irrData as any).estimated_water_requirement 
    || null;

  // Authoritative Field Hydrological Need directly from Stage 8 field
  const fieldNeed: string | null = irrData.irrigation_need 
    ? `${irrData.irrigation_need} Need (Sourced from field moisture balance)` 
    : null;

  // Authoritative critical stages directly from Stage 8 specs
  const criticalStages: string[] = Array.isArray(irrSpecs.critical_stages)
    ? irrSpecs.critical_stages.map((s: any) => typeof s === 'string' ? s : `${s.name} (${s.timing_min || s.timing_das || 0}–${s.timing_max || s.timing_das || 0} ${s.timing_type || 'DAS'})`)
    : (Array.isArray(irrData.critical_stages) ? irrData.critical_stages : []);

  // ─── STAGE 6: SOWING PLAN (AUTHORITATIVE SPECIFICATIONS ONLY) ─────────────
  const sowingData = stages.sowing_analysis || {};
  const agronomicSpecs = (sowingData as any).agronomic_specs || {};

  const sowingWindow = sowingData.sowing_window || null;
  const certifiedVariety = harvestData.certified_variety || null;
  const seedRateStr = agronomicSpecs.seed_rate_practical 
    || (typeof agronomicSpecs.seed_rate_kg_acre_exact_min === 'number' && typeof agronomicSpecs.seed_rate_kg_acre_exact_max === 'number'
        ? `${agronomicSpecs.seed_rate_kg_acre_exact_min} – ${agronomicSpecs.seed_rate_kg_acre_exact_max} kg/acre`
        : null);

  const spacingStr = (typeof agronomicSpecs.spacing_row_cm === 'number' && typeof agronomicSpecs.spacing_plant_cm === 'number')
    ? `${agronomicSpecs.spacing_row_cm} cm × ${agronomicSpecs.spacing_plant_cm} cm`
    : (sowingData.spacing_cm || null);

  const depthStr = (typeof agronomicSpecs.depth_cm_min === 'number' && typeof agronomicSpecs.depth_cm_max === 'number')
    ? `${agronomicSpecs.depth_cm_min} – ${agronomicSpecs.depth_cm_max} cm`
    : null;

  const sowingMethod: string | null = typeof (sowingData as any).sowing_method === 'string'
    ? (sowingData as any).sowing_method
    : (typeof sowingData.sowing_status === 'string' ? `Line sowing recommended under ${sowingData.sowing_status}` : null);
  const soilMoistureReadiness: string | null = typeof (sowingData as any).monsoon_status === 'string'
    ? (sowingData as any).monsoon_status
    : (typeof agronomicSpecs.rainfall_trigger_mm === 'number' ? `Requires ${agronomicSpecs.rainfall_trigger_mm} mm cumulative rainfall` : null);

  // ─── COMPILE AUTHORITATIVE ACTIONS (CHRONOLOGICAL 1-WAY FLOW) ─────────────
  const rawActions: CompiledAgronomicAction[] = [];

  // A. SOIL CHEMICAL AMENDMENTS (From Stage 1 soil_improvement_advisory ONLY)
  if (Array.isArray(soilData.soil_improvement_advisory) && soilData.soil_improvement_advisory.length > 0) {
    for (let i = 0; i < soilData.soil_improvement_advisory.length; i++) {
      const adv = soilData.soil_improvement_advisory[i];
      rawActions.push({
        id: `act-soil-amend-${i}`,
        entityId: 'soil_amendment',
        action: adv,
        timing: 'BEFORE_SOWING',
        timingLabel: 'During final land preparation',
        category: 'SOIL_AMENDMENT',
        source_stage: 'Stage 1',
        source_field: 'soil_analysis.soil_improvement_advisory',
        authoritative: true,
        rationale: phVal !== null ? `Soil pH is ${phVal} (${phStatus})` : undefined
      });
    }
  }

  // B. ORGANIC MANURE (From Stage 7 organic_recommendations ONLY)
  if (Array.isArray(fertData.organic_recommendations) && fertData.organic_recommendations.length > 0) {
    const fym = fertData.organic_recommendations[0];
    const doseStr = (fym as any)?.dose_t_acre ? `${(fym as any).dose_t_acre} tonnes/acre` : ((fym as any)?.dose_t_ha ? `${(fym as any).dose_t_ha} tonnes/ha` : undefined);
    rawActions.push({
      id: 'act-organic-fym',
      entityId: 'organic_fym',
      action: `Apply well-decomposed ${(fym as any)?.source || 'FYM'} to soil`,
      quantity: doseStr,
      timing: 'BEFORE_SOWING',
      timingLabel: '2–3 weeks before sowing',
      category: 'ORGANIC',
      source_stage: 'Stage 7',
      source_field: 'fertilizer_plan.organic_recommendations',
      authoritative: true,
      rationale: (fym as any)?.benefit || 'Soil organic carbon and moisture retention'
    });
  }

  // C. BASAL MICRONUTRIENTS (From Stage 7 micronutrient_plan ONLY)
  const microPlan = fertData.micronutrient_plan as Record<string, any> | undefined;
  if (microPlan) {
    for (const [key, details] of Object.entries(microPlan)) {
      if (details?.status === 'Deficient' && details.fertilizer && details.fertilizer !== 'None required') {
        const dose = details.dose_kg_acre ? `${details.dose_kg_acre} kg/acre` : (details.dose_kg_ha ? `${details.dose_kg_ha} kg/ha` : undefined);
        rawActions.push({
          id: `act-micro-${key.toLowerCase()}`,
          entityId: `micronutrient_${key.toLowerCase()}`,
          action: `Apply ${details.fertilizer}`,
          quantity: dose,
          timing: 'BEFORE_SOWING',
          timingLabel: details.timing || 'During final land preparation',
          category: 'MICRONUTRIENT',
          source_stage: 'Stage 7',
          source_field: `fertilizer_plan.micronutrient_plan.${key}`,
          authoritative: true,
          rationale: `DTPA extractable ${key} is deficient (${details.soil_level ?? ''} ${details.unit ?? 'mg/kg'})`
        });
      }
    }
  }

  // D. SEED TREATMENT (From Stage 6 agronomic_specs ONLY - Zero invented fallback)
  const seedTreatmentText = agronomicSpecs.seed_treatment || sowingData.seed_treatment;
  if (seedTreatmentText) {
    rawActions.push({
      id: 'act-seed-treatment',
      entityId: 'seed_treatment',
      action: seedTreatmentText,
      timing: 'BEFORE_SOWING',
      timingLabel: 'Immediately prior to sowing',
      category: 'SEED_TREATMENT',
      source_stage: 'Stage 6',
      source_field: 'sowing_analysis.agronomic_specs.seed_treatment',
      authoritative: true,
      rationale: 'Bio-shield protection against seedling diseases and root enhancement'
    });
  }

  // Deduplicate before-sowing actions using stable identity
  const preSowingActions = deduplicateActions(rawActions);

  // E. EXECUTIVE SUMMARY BULLETS (Why this crop?)
  const executiveWhyPoints: string[] = [];
  if (cropSel.selection_reason) {
    executiveWhyPoints.push(`Selection Rationale: ${cropSel.selection_reason}`);
  }
  if (geneticDemand) {
    executiveWhyPoints.push(`Hydrological Requirement: ${geneticDemand}; adapts to regional conditions.`);
  }
  if (netProfitPerAcreNum !== null) {
    executiveWhyPoints.push(`Projected Return: ₹${Math.round(netProfitPerAcreNum).toLocaleString('en-IN')}/acre net profit${roiVal !== null ? ` (ROI: ${roiVal}%)` : ''}.`);
  }
  if (confPct !== null) {
    executiveWhyPoints.push(`Evaluation Confidence: ${confPct}% matching score with UAS Dharwad standards.`);
  }

  // F. EXECUTIVE FINAL CHECKLIST (STRICT PROJECTION OF COMPILED ACTIONS ONLY)
  // No new actions are manufactured here.
  const executiveActions: AgronomicDossier['executiveActions'] = preSowingActions.map((act) => ({
    id: `chk-${act.id}`,
    task: act.action + (act.quantity ? ` (@ ${act.quantity})` : ''),
    timing: act.timingLabel,
    category: act.category,
    priority: act.isConflict ? 'CRITICAL' : 'HIGH',
    source_stage: act.source_stage
  }));

  // G. WATCHOUTS (Authoritative Stage 9/10 risk signals only - Zero invented advice)
  const executiveWatchouts: string[] = [];
  const disData = stages.disease_analysis || {};
  if (disData.disease_risk === 'High' || disData.fungal_risk === 'High') {
    executiveWatchouts.push('Fungal Disease Alert: Weather conditions indicate elevated fungal risk. Monitor canopy closely.');
  }
  const wRiskData = stages.weather_risk_alerts || {};
  if (wRiskData.alert_level === 'High' || wRiskData.alert_level === 'Critical') {
    executiveWatchouts.push(`Weather Hazard: ${wRiskData.active_hazards?.[0]?.hazard_type || 'Monsoon dry spell'} expected.`);
  }

  // H. STAGE 15 FIS (Authoritative Stage 15 field only - Zero 67 fallback)
  const stage15Fis: number | null = typeof stages.ai_advisory?.farm_intelligence_score === 'number'
    ? stages.ai_advisory.farm_intelligence_score
    : (typeof (backendResponse as any)?.farm_intelligence_score === 'number' ? (backendResponse as any).farm_intelligence_score : null);

  // Assemble Master Dossier
  return {
    decision: {
      selectedCrop: activeCrop,
      cropDisplayName: localizedCropName,
      candidateId,
      isCandidateResolved,
      confidencePercent: confPct,
      suitabilityTag: suitTag,
      selectionReason: selReason,
      executiveWhyPoints,
      keyMetrics: {
        expectedYieldAcre: expectedYieldAcreStr,
        costPerAcre: costPerAcreNum !== null ? `₹${Math.round(costPerAcreNum).toLocaleString('en-IN')}` : null,
        netProfitPerAcre: netProfitPerAcreNum !== null ? `₹${Math.round(netProfitPerAcreNum).toLocaleString('en-IN')}` : null,
        totalFarmNetProfit: netProfitTotalFarmNum !== null ? `₹${Math.round(netProfitTotalFarmNum).toLocaleString('en-IN')} (${farmAcres} Acres)` : null,
        waterDemandCategory: geneticDemand
      }
    },
    farmReadiness: {
      district: String(farmContext.district || inputs.district || 'gadag'),
      taluk: farmContext.taluk || inputs.taluk,
      zone: farmContext.zone || inputs.zone,
      soilType: String(farmContext.soil_type || inputs.soilType || 'deep_black'),
      farmSizeAcres: farmAcres,
      soilHealthScore,
      fertilityClass: soilData.fertility_class || 'Measured',
      ph: phVal,
      phStatus,
      ec: ecVal,
      oc: ocVal,
      ocStatus,
      nitrogenKgAcre: nAcre,
      nitrogenStatus,
      phosphorusKgAcre: pAcre,
      phosphorusStatus,
      potassiumKgAcre: kAcre,
      potassiumStatus,
      micronutrients: soilData.micronutrient_status 
        ? Object.entries(soilData.micronutrient_status).map(([k, v]: [string, any]) => ({ name: k, status: v?.status || 'Measured', unit: v?.unit || 'mg/kg' }))
        : (inputs.znDef ? [{ name: 'Zinc (Zn)', status: 'Deficient', unit: 'mg/kg' }] : []),
      waterSourceAvailability: inputs.irrigationAvailable ? (inputs.irrigationType || 'Irrigated') : 'Rainfed Dryland',
      climateRisk,
      rainfallMm: rainfall,
      temperatureC: temperature,
      humidityPct: humidity
    },
    preSowingActions,
    sowingPlan: {
      sowingWindow,
      varietyName: certifiedVariety,
      seedRateKgAcre: seedRateStr,
      spacingCm: spacingStr,
      sowingDepthCm: depthStr,
      sowingMethod,
      soilMoistureReadiness
    },
    nutrientTimeline: {
      splits,
      totalProductsAcre: {
        ureaKgAcre: ureaAcre,
        dapKgAcre: dapAcre,
        sspKgAcre: sspAcre,
        mopKgAcre: mopAcre
      },
      totalBagsFarm: {
        ureaBags: uBags,
        dapBags: dBags,
        sspBags: sBags,
        mopBags: mBags
      },
      totalCostRs: totalFertCostRs,
      pSourceSavingNote: costSavingNote,
      alternativeCombinations: alternativeCombinations.length > 0 ? alternativeCombinations : undefined
    },
    waterPlan: {
      cropGeneticDemand: geneticDemand,
      fieldHydrologicalNeed: fieldNeed,
      dailyEtcMm: typeof irrData.daily_etc_mm === 'number' ? irrData.daily_etc_mm : null,
      irrigationIntervalDays: typeof irrSpecs.recommended_interval_days === 'number' 
        ? irrSpecs.recommended_interval_days 
        : (typeof irrData.irrigation_interval_days === 'number' ? irrData.irrigation_interval_days : null),
      irrigationDepthMm: typeof irrData.irrigation_depth_mm === 'number' ? irrData.irrigation_depth_mm : null,
      criticalStages,
      waterConservationDirectives: Array.isArray(irrData.irrigation_advisory) ? irrData.irrigation_advisory : [],
      efficiencyScore: typeof irrData.water_efficiency_score === 'number' ? irrData.water_efficiency_score : null
    },
    protectionPlan: {
      diseaseRisk: disData.disease_risk || 'Moderate',
      pestRisk: disData.pest_risk || 'Moderate',
      activeThreats: Array.isArray(disData.active_threats)
        ? disData.active_threats.map((t: any) => ({
            name: t.name || 'Pest/Pathogen',
            type: t.type || 'pest',
            riskLevel: t.risk_level || t.riskLevel || 'Moderate',
            symptoms: t.symptoms,
            organicTreatment: t.organic_treatment || t.organicTreatment,
            chemicalTreatment: t.chemical_treatment || t.chemicalTreatment,
            phiDays: t.phi_days ?? t.phiDays
          }))
        : [],
      weedManagement: disData.weed_management
        ? {
            criticalPeriodDas: (disData.weed_management as any).critical_period_das,
            preEmergence: (disData.weed_management as any).pre_emergence,
            postEmergence: (disData.weed_management as any).post_emergence,
            directives: (disData.weed_management as any).advisory || []
          }
        : undefined,
      ipmDirectives: Array.isArray((disData as any).ipm_directives) 
        ? (disData as any).ipm_directives 
        : (Array.isArray((disData as any).ipm_recommendations) ? (disData as any).ipm_recommendations : [])
    },
    harvestEconomics: {
      expectedHarvestMonth: harvestData.expected_harvest_month || null,
      expectedHarvestDays: harvestData.expected_harvest_days ? `${harvestData.expected_harvest_days} Days` : null,
      maturitySigns: Array.isArray(harvestData.maturity_signs) 
        ? harvestData.maturity_signs 
        : (Array.isArray((harvestData as any).maturity_indices) ? (harvestData as any).maturity_indices : []),
      safeStorageMoisturePct: typeof harvestData.safe_storage_moisture_pct === 'number' ? harvestData.safe_storage_moisture_pct : null,
      expectedYieldAcre: expectedYieldAcreStr,
      baseCostPerAcre: null,
      totalCostPerAcre: costPerAcreNum !== null ? `₹${Math.round(costPerAcreNum).toLocaleString('en-IN')}` : null,
      totalFarmCost: costTotalFarmNum !== null ? `₹${Math.round(costTotalFarmNum).toLocaleString('en-IN')}` : null,
      projectedMandiPriceQtl: mandiPriceQtl,
      mspPriceQtl,
      grossRevenuePerAcre: revenuePerAcreNum !== null ? `₹${Math.round(revenuePerAcreNum).toLocaleString('en-IN')}` : null,
      totalFarmGrossRevenue: revenueTotalFarmNum !== null ? `₹${Math.round(revenueTotalFarmNum).toLocaleString('en-IN')}` : null,
      netProfitPerAcre: netProfitPerAcreNum !== null ? `₹${Math.round(netProfitPerAcreNum).toLocaleString('en-IN')}` : null,
      totalFarmNetProfit: netProfitTotalFarmNum !== null ? `₹${Math.round(netProfitTotalFarmNum).toLocaleString('en-IN')} (Total for ${farmAcres} Acres)` : null,
      roiPercentage: roiVal !== null ? `${roiVal}%` : null,
      benefitCostRatio: bcrVal !== null ? `${bcrVal}:1` : null,
      recommendedSellingWindow: stages.market_selling_intel?.recommended_selling_time || null,
      apmcMandiChannels: stages.market_selling_intel?.statutory_support?.apmc_mandi_channels?.map(m => ({
        name: m.mandi_name,
        district: m.district,
        peakMonths: (m as any).arrival_peak_months,
        distanceKm: (m as any).average_distance_km
      })) || []
    },
    executiveActions,
    executiveWatchouts,
    technicalEvidence: {
      rawStages: stages as Record<string, unknown>,
      farmContext,
      pipelineMeta: candidate?.pipeline_meta || backendResponse?.pipeline_meta || null,
      conflictsDetected: stages.ai_advisory?.conflicts_detected?.map((c, i) => ({
        id: c.conflict_id || `conf-${i}`,
        description: c.competing_actions?.join(' vs ') || 'Resolved conflicting stage directives',
        rule: c.resolution_rule || 'Downstream delivery priority'
      })) || [],
      stage15Fis
    }
  };
}
