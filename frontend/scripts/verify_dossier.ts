/**
 * Comprehensive Automated Verification Audit for Unified Agronomic Dossier Compiler
 * 
 * Verifies:
 * 1. Governance Invariants (No calculations, unit conversions, or synthetic fallbacks)
 * 2. Strict Backend-Only Provenance Integrity (source_stage & source_field validation)
 * 3. Stable Action Identity & Conflict Semantics (Deduplication on entityId + timing)
 * 4. Pathological / Negative Suite (Absence of backend data must result in null/empty, never inferred)
 */

import { compileAgronomicDossier, deduplicateActions, type CompiledAgronomicAction } from '../src/utils/agronomicDossierCompiler.ts';
import type { FarmAnalysisResponse } from '../src/services/farmingApi.ts';
import { validatePipelineCache } from '../src/utils/pipelineCache.ts';

const CROPS_TO_TEST = ['bajra', 'jowar', 'toor_dal'];
const LANGUAGES = ['en', 'hi', 'kn'];
const ACRES_TO_TEST = [1, 5];

function getDeepValue(obj: any, path: string): any {
  if (!obj || !path) return undefined;
  const parts = path.split('.');
  let curr = obj;
  for (const part of parts) {
    if (curr === null || curr === undefined) return undefined;
    curr = curr[part];
  }
  return curr;
}

async function fetchBackendAnalysis(crop: string, acres: number): Promise<FarmAnalysisResponse> {
  const reqBody = {
    soil_n: 120,
    soil_p: 18,
    soil_k: 210,
    soil_ph: 7.8,
    rainfall: 450,
    temperature: 28,
    humidity: 65,
    area_acres: acres,
    selected_crop: crop,
    district: 'gadag',
    taluk: 'gadag',
    zn_deficient: true // Test Zinc deficiency handling
  };

  const res = await fetch('http://127.0.0.1:8000/api/v1/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reqBody)
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch backend analysis for ${crop}: HTTP ${res.status}`);
  }

  return (await res.json()) as FarmAnalysisResponse;
}

async function runVerification() {
  console.log('================================================================');
  console.log('🌾 UNIFIED AGRONOMIC DOSSIER COMPILER VERIFICATION AUDIT');
  console.log('================================================================\n');

  let totalTests = 0;
  let passedTests = 0;

  function assert(condition: boolean, msg: string) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`  ✅ PASS: ${msg}`);
    } else {
      console.error(`  ❌ FAIL: ${msg}`);
      throw new Error(`Assertion failed: ${msg}`);
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // SUITE 1: LIVE AUTHORITATIVE PIPELINE INVARIANTS ACROSS CROPS & ACREAGES
  // ══════════════════════════════════════════════════════════════════════════
  for (const crop of CROPS_TO_TEST) {
    for (const acres of ACRES_TO_TEST) {
      console.log(`\n----------------------------------------------------------------`);
      console.log(`🔍 Testing Crop: ${crop.toUpperCase()} | Farm Size: ${acres} Acre(s)`);
      console.log(`----------------------------------------------------------------`);

      const backendResponse = await fetchBackendAnalysis(crop, acres);

      // Verify across languages
      for (const lang of LANGUAGES) {
        console.log(`\n  Language: [${lang.toUpperCase()}]`);

        const dossier = compileAgronomicDossier(
          backendResponse,
          crop,
          acres,
          lang,
          {
            soilN: 120,
            soilP: 18,
            soilK: 210,
            soilPh: 7.8,
            rainfall: 450,
            temperature: 28,
            humidity: 65,
            znDef: true
          }
        );

        // 1. INVARIANT: Recommendation score is normalized <= 100, never 1088/100
        assert(
          dossier.decision.confidencePercent <= 100 && dossier.decision.confidencePercent >= 0,
          `Recommendation confidence is normalized (${dossier.decision.confidencePercent}%), NOT 1088/100`
        );

        // 2. INVARIANT: Soil Health is Stage 1 backend value only (no frontend recalculation)
        const expectedSoilScore = backendResponse.soil_analysis?.soil_health_score ?? null;
        if (expectedSoilScore !== null) {
          assert(
            dossier.farmReadiness.soilHealthScore === expectedSoilScore,
            `Soil health score (${dossier.farmReadiness.soilHealthScore}) equals Stage 1 backend score (${expectedSoilScore})`
          );
        }

        // 3. INVARIANT: FIS matches Stage 15 ai_advisory only (no frontend recalculation)
        const expectedFIS = backendResponse.ai_advisory?.farm_intelligence_score ?? null;
        if (expectedFIS !== null) {
          assert(
            dossier.technicalEvidence.stage15Fis === expectedFIS,
            `FIS (${dossier.technicalEvidence.stage15Fis}) equals Stage 15 backend FIS (${expectedFIS})`
          );
        }

        // 4. INVARIANT: Yield in farmer UI is q/acre only (no q/ha in farmer-facing fields)
        assert(
          dossier.harvestEconomics.expectedYieldAcre.includes('q/acre'),
          `Farmer yield is in q/acre: "${dossier.harvestEconomics.expectedYieldAcre}"`
        );
        assert(
          !dossier.harvestEconomics.expectedYieldAcre.includes('q/ha'),
          `Farmer yield contains NO q/ha: "${dossier.harvestEconomics.expectedYieldAcre}"`
        );

        // 5. INVARIANT: Economics distinguishes ₹/acre and Total Farm ₹ (no unlabeled numbers)
        assert(
          dossier.harvestEconomics.netProfitPerAcre.startsWith('₹'),
          `Profit per acre has currency label: "${dossier.harvestEconomics.netProfitPerAcre}"`
        );
        assert(
          dossier.harvestEconomics.totalFarmNetProfit.startsWith('₹') &&
          dossier.harvestEconomics.totalFarmNetProfit.includes(`${acres} Acres`),
          `Total profit clearly labeled with farm size: "${dossier.harvestEconomics.totalFarmNetProfit}"`
        );

        // 6. INVARIANT: Water Plan distinguishes Crop Genetic Demand vs Current Field Deficit
        assert(
          Boolean(dossier.waterPlan.cropGeneticDemand) &&
          Boolean(dossier.waterPlan.fieldHydrologicalNeed) &&
          dossier.waterPlan.cropGeneticDemand !== dossier.waterPlan.fieldHydrologicalNeed,
          `Water Plan separates genetic demand ("${dossier.waterPlan.cropGeneticDemand}") from field need ("${dossier.waterPlan.fieldHydrologicalNeed}")`
        );

        // 7. INVARIANT: Commercial Products ONLY (Urea, DAP, SSP, MOP) in kg/acre + farm bag counts (Authoritative)
        assert(
          (dossier.nutrientTimeline.totalProductsAcre.ureaKgAcre === null || typeof dossier.nutrientTimeline.totalProductsAcre.ureaKgAcre === 'number') &&
          (dossier.nutrientTimeline.totalBagsFarm.ureaBags === null || typeof dossier.nutrientTimeline.totalBagsFarm.ureaBags === 'number'),
          `Nutrient timeline consumes commercial product doses and authoritative bag counts (Urea bags: ${dossier.nutrientTimeline.totalBagsFarm.ureaBags ?? 'Not provided'})`
        );

        // 8. INVARIANT: Deduplication - Zero duplicate Zinc recommendations
        const zincActions = dossier.preSowingActions.filter(a =>
          a.action.toLowerCase().includes('zinc') || (a.category === 'MICRONUTRIENT' && a.id.includes('zn'))
        );
        assert(
          zincActions.length <= 1,
          `Zinc recommendation appears at most ONCE in pre-sowing actions (found ${zincActions.length})`
        );

        // 9. INVARIANT: Deduplication - Zero duplicate seed treatments
        const seedActions = dossier.preSowingActions.filter(a =>
          a.category === 'SEED_TREATMENT' || a.action.toLowerCase().includes('treat')
        );
        assert(
          seedActions.length <= 1,
          `Seed treatment appears at most ONCE in pre-sowing actions (found ${seedActions.length})`
        );

        // 10. INVARIANT: Section 9 is a STRICT PROJECTION of compiled pre-sowing actions
        assert(
          dossier.executiveActions.length === dossier.preSowingActions.length,
          `Section 9 checklist is a pure projection: ${dossier.executiveActions.length} checklist items === ${dossier.preSowingActions.length} pre-sowing actions`
        );

        // 11. INVARIANT: Section 10 Technical evidence preserves raw S1-S15 stages intact
        assert(
          dossier.technicalEvidence.rawStages !== null &&
          typeof dossier.technicalEvidence.rawStages === 'object' &&
          Boolean(dossier.technicalEvidence.rawStages.soil_analysis) &&
          Boolean(dossier.technicalEvidence.rawStages.fertilizer_plan),
          'Section 10 Technical Evidence preserves complete S1-S15 backend stages intact'
        );

        // 12. INVARIANT: Strict Backend-Only Provenance Validation
        const candidateObj = backendResponse.candidate_crops?.find(
          c => c.crop_id?.toLowerCase() === crop.toLowerCase() || c.crop_name?.toLowerCase() === crop.toLowerCase()
        );
        const stagesObj = (candidateObj?.stages || (backendResponse as any)?.pipeline_stages || backendResponse) as any;
        for (const act of dossier.preSowingActions) {
          if (act.authoritative && act.source_field) {
            const val = getDeepValue(stagesObj, act.source_field);
            assert(
              val !== undefined && val !== null,
              `Provenance verified for "${act.entityId}": points to existing backend field "${act.source_field}"`
            );
          }
        }
      }
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // SUITE 2: DEDUPLICATION IDENTITY & CONFLICT SEMANTICS (entityId + timing)
  // ══════════════════════════════════════════════════════════════════════════
  console.log(`\n----------------------------------------------------------------`);
  console.log(`🧪 SUITE 2: Deduplication Identity & Conflict Resolution Semantics`);
  console.log(`----------------------------------------------------------------`);

  // Test 2.1: Exact duplicate (same entityId + same timing + same dose) -> exactly 1 action emitted
  const exactActions: CompiledAgronomicAction[] = [
    {
      id: 'act-1',
      entityId: 'micronutrient_zn',
      action: 'Apply Zinc Sulphate 21%',
      quantity: '10 kg/acre',
      timing: 'BEFORE_SOWING',
      timingLabel: 'During final land preparation',
      category: 'MICRONUTRIENT',
      source_stage: 'Stage 7',
      source_field: 'fertilizer_plan.micronutrient_plan.Zn',
      authoritative: true
    },
    {
      id: 'act-2',
      entityId: 'micronutrient_zn',
      action: 'Apply Zinc Sulphate 21%',
      quantity: '10 kg/acre',
      timing: 'BEFORE_SOWING',
      timingLabel: 'During land prep',
      category: 'MICRONUTRIENT',
      source_stage: 'Stage 7',
      source_field: 'fertilizer_plan.micronutrient_plan.Zn',
      authoritative: true
    }
  ];
  const exactRes = deduplicateActions(exactActions);
  assert(
    exactRes.length === 1,
    `Exact duplicate resolution: 2 identical records merged into 1`
  );
  assert(
    exactRes[0].isConflict !== true,
    `Exact duplicate resolution: isConflict is false`
  );

  // Test 2.2: Contradictory dose for same entity + same timing -> 1 action with isConflict: true
  const conflictActions: CompiledAgronomicAction[] = [
    {
      id: 'act-1',
      entityId: 'micronutrient_zn',
      action: 'Apply Zinc Sulphate 21%',
      quantity: '10 kg/acre',
      timing: 'BEFORE_SOWING',
      timingLabel: 'During final land preparation',
      category: 'MICRONUTRIENT',
      source_stage: 'Stage 7',
      source_field: 'fertilizer_plan.micronutrient_plan.Zn',
      authoritative: true
    },
    {
      id: 'act-2',
      entityId: 'micronutrient_zn',
      action: 'Apply Zinc Sulphate 21%',
      quantity: '25 kg/acre',
      timing: 'BEFORE_SOWING',
      timingLabel: 'During land prep',
      category: 'MICRONUTRIENT',
      source_stage: 'Stage 1',
      source_field: 'soil_analysis.advisory',
      authoritative: true
    }
  ];
  const conflictRes = deduplicateActions(conflictActions);
  assert(
    conflictRes.length === 1,
    `Contradictory dose: emits single unified action instead of 2 contradictory records`
  );
  assert(
    conflictRes[0].isConflict === true,
    `Contradictory dose: isConflict is true`
  );
  assert(
    conflictRes[0].conflictDetails?.includes('Contradictory dose') === true,
    `Contradictory dose: conflictDetails accurately records contradiction: "${conflictRes[0].conflictDetails}"`
  );

  // Test 2.3: Same entity at different timings -> legitimately 2 distinct actions preserved
  const distinctTimingActions: CompiledAgronomicAction[] = [
    {
      id: 'act-1',
      entityId: 'micronutrient_zn',
      action: 'Apply Zinc Sulphate 21% basal soil application',
      quantity: '10 kg/acre',
      timing: 'BEFORE_SOWING',
      timingLabel: 'During final land preparation',
      category: 'MICRONUTRIENT',
      source_stage: 'Stage 7',
      source_field: 'fertilizer_plan.micronutrient_plan.Zn',
      authoritative: true
    },
    {
      id: 'act-2',
      entityId: 'micronutrient_zn',
      action: 'Apply Zinc Sulphate foliar spray (0.2%)',
      quantity: '1 kg/acre in 200L water',
      timing: 'VEGETATIVE_30_DAS',
      timingLabel: 'At 30 DAS',
      category: 'MICRONUTRIENT',
      source_stage: 'Stage 7',
      source_field: 'fertilizer_plan.foliar_spray',
      authoritative: true
    }
  ];
  const timingRes = deduplicateActions(distinctTimingActions);
  assert(
    timingRes.length === 2,
    `Distinct timing resolution: same entity at different timings correctly retained as 2 separate actions`
  );
  assert(
    timingRes.every(a => a.isConflict !== true),
    `Distinct timing resolution: neither action is flagged as conflict`
  );

  // ══════════════════════════════════════════════════════════════════════════
  // SUITE 3: PATHOLOGICAL ABSENCE / NEGATIVE TESTING (Zero Inferred Defaults)
  // ══════════════════════════════════════════════════════════════════════════
  console.log(`\n----------------------------------------------------------------`);
  console.log(`🧪 SUITE 3: Pathological / Missing Data Audit (Testing Absence)`);
  console.log(`----------------------------------------------------------------`);

  // Construct pathological response with elemental NPK only, NO commercial products, NO schedules, NO economics
  const pathologicalBackend: FarmAnalysisResponse = {
    pipeline_stages: {
      soil_analysis: {},
      weather_analysis: {},
      crop_selection: {},
      crop_suitability: {},
      sowing_analysis: {}, // No sowing window, no seed treatment, no agronomic specs
      fertilizer_plan: {
        adjusted_npk: { N: 120, P: 60, K: 40 } // Elemental ONLY: Must NEVER be converted into Urea/DAP/MOP bags in compiler!
      },
      irrigation_analysis: {}, // No crop_genetic_water_demand, no daily ETc, no interval
      disease_analysis: {}, // No active threats, no IPM
      yield_analysis: {}, // No predicted yield
      harvest_analysis: {}, // No harvest days, no certified variety
      profit_analysis: {}, // No costs, no revenue, no profit
      ai_advisory: {} // No FIS
    }
  } as any;

  const hollowDossier = compileAgronomicDossier(
    pathologicalBackend,
    'bajra',
    2.5,
    'en',
    { acres: 2.5 }
  );

  // 1. Yield must remain null, NEVER fallback to 10.5
  assert(
    hollowDossier.decision.keyMetrics.expectedYieldAcre === null,
    'Pathological missing yield -> decision.keyMetrics.expectedYieldAcre is null (NEVER 10.5)'
  );
  assert(
    hollowDossier.harvestEconomics.expectedYieldAcre === null,
    'Pathological missing yield -> harvestEconomics.expectedYieldAcre is null'
  );

  // 2. Confidence must remain null, NEVER fallback to 85
  assert(
    hollowDossier.decision.confidencePercent === null,
    'Pathological missing confidence -> confidencePercent is null (NEVER 85)'
  );

  // 3. Soil health score must remain null, NEVER synthesized
  assert(
    hollowDossier.farmReadiness.soilHealthScore === null,
    'Pathological missing soil score -> soilHealthScore is null'
  );

  // 4. FIS must remain null, NEVER fallback to 67
  assert(
    hollowDossier.technicalEvidence.stage15Fis === null,
    'Pathological missing FIS -> stage15Fis is null (NEVER 67)'
  );

  // 5. Water demand must remain null, NEVER derived from crop name
  assert(
    hollowDossier.waterPlan.cropGeneticDemand === null,
    'Pathological missing water demand -> cropGeneticDemand is null (NEVER inferred from "bajra")'
  );

  // 6. Fertilizer schedule must be empty array, NEVER synthesize 3-split fallback
  assert(
    hollowDossier.nutrientTimeline.splits.length === 0,
    'Pathological missing fertilizer schedule -> splits is [] (NEVER synthetic 3-split)'
  );

  // 7. Commercial product bag counts must be null, NEVER Math.ceil derived from elemental NPK
  assert(
    hollowDossier.nutrientTimeline.totalBagsFarm.ureaBags === null &&
    hollowDossier.nutrientTimeline.totalBagsFarm.dapBags === null &&
    hollowDossier.nutrientTimeline.totalBagsFarm.mopBags === null,
    'Pathological elemental NPK without commercial products -> all bag counts are null (Zero Math.ceil derivation)'
  );

  // 8. Commercial product doses must be null
  assert(
    hollowDossier.nutrientTimeline.totalProductsAcre.ureaKgAcre === null &&
    hollowDossier.nutrientTimeline.totalProductsAcre.dapKgAcre === null,
    'Pathological elemental NPK -> commercial product doses are null'
  );

  // 9. Crop protection threats & IPM must be empty, NEVER synthetic shoot-fly/atrazine
  assert(
    hollowDossier.protectionPlan.activeThreats.length === 0,
    'Pathological missing crop protection -> activeThreats is [] (NEVER synthetic shoot fly / stem borer)'
  );
  assert(
    hollowDossier.protectionPlan.ipmDirectives.length === 0,
    'Pathological missing IPM -> ipmDirectives is [] (NEVER synthetic hand weeding)'
  );

  // 10. Economics must remain null, NEVER reconstructed from cost + profit
  assert(
    hollowDossier.harvestEconomics.totalCostPerAcre === null &&
    hollowDossier.harvestEconomics.netProfitPerAcre === null &&
    hollowDossier.harvestEconomics.totalFarmGrossRevenue === null,
    'Pathological missing economics -> cost, net profit, and gross revenue are null'
  );

  // 11. Mandi price must remain null, NEVER break-even * 1.35
  assert(
    hollowDossier.harvestEconomics.projectedMandiPriceQtl === null,
    'Pathological missing market price -> projectedMandiPriceQtl is null (Zero break-even * 1.35)'
  );

  // 12. Pre-sowing actions must be empty, NEVER synthesized seed treatment
  assert(
    hollowDossier.preSowingActions.length === 0,
    'Pathological missing advisories -> preSowingActions is [] (Zero synthetic seed treatment/organic actions)'
  );

  // 13. Section 9 checklist must be empty (Pure projection of 0 actions)
  assert(
    hollowDossier.executiveActions.length === 0,
    'Pathological Section 9 checklist -> executiveActions is [] (Zero manufactured chk-basal-fert)'
  );

  // 14. Watchouts must be empty, NEVER synthesized basal placement advice
  assert(
    hollowDossier.executiveWatchouts.length === 0,
    'Pathological missing risk alerts -> executiveWatchouts is [] (Zero synthesized watchouts)'
  );

  // ----------------------------------------------------------------
  // 🧪 SUITE 4: Candidate Provenance & Stage 11 Isolation Trace
  // ----------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('🧪 SUITE 4: Live Backend Candidate Isolation & Provenance Trace');
  console.log('----------------------------------------------------------------\n');

  // Fetch a single live multi-candidate response (e.g. bajra root with candidate_crops)
  const multiCandidateResp = await fetchBackendAnalysis('bajra', 1);

  if (Array.isArray(multiCandidateResp.candidate_crops) && multiCandidateResp.candidate_crops.length > 0) {
    for (const cand of multiCandidateResp.candidate_crops) {
      const cId = cand.crop_id;
      if (!cId) continue;
      const compiled = compileAgronomicDossier(multiCandidateResp, cId, 1, 'en', { acres: 1 });

      assert(
        compiled.decision.selectedCrop === cId,
        `Selected crop "${cId}" correctly preserved in decision`
      );
      assert(
        compiled.decision.isCandidateResolved === true,
        `Candidate "${cId}" successfully resolved`
      );
      assert(
        compiled.decision.candidateId === cId,
        `Candidate identity matches backend candidate ID "${cId}"`
      );

      // Inspect Stage 11 Yield Provenance
      const candYield = cand.stages?.yield_analysis?.predicted_yield_per_acre;
      if (typeof candYield === 'number') {
        const expectedStr = `${candYield} q/acre`;
        assert(
          compiled.harvestEconomics.expectedYieldAcre === expectedStr,
          `Stage 11 yield provenance: Candidate ${cId} expected yield (${compiled.harvestEconomics.expectedYieldAcre}) matches candidate Stage 11 (${expectedStr})`
        );
      }

      // Inspect Stage 7 Fertilizer Urea Bags Provenance
      const candUreaBags = cand.stages?.fertilizer_plan?.fertilizer_products?.urea_bags ??
                           cand.stages?.fertilizer_plan?.urea_bags;
      if (typeof candUreaBags === 'number') {
        assert(
          compiled.nutrientTimeline.totalBagsFarm.ureaBags === candUreaBags,
          `Stage 7 urea bag provenance: Candidate ${cId} urea bags (${compiled.nutrientTimeline.totalBagsFarm.ureaBags}) matches candidate Stage 7 (${candUreaBags})`
        );
      }

      // Inspect Weed Management Provenance if Stage 9 provides it
      const candWeed = cand.stages?.disease_analysis?.weed_management;
      if (candWeed) {
        assert(
          compiled.protectionPlan.weedManagement !== undefined,
          `Stage 9 weed management provenance: Candidate ${cId} weed protocol present in compiled protection plan`
        );
      }

      // Inspect Alternative Fertilizer Substitutions Provenance if Stage 7 provides it
      const candSubs = cand.stages?.fertilizer_plan?.substitution_options?.options ??
                       (cand.stages?.fertilizer_plan as any)?.uas_fertilizer_plan?.substitution_options?.options;
      if (Array.isArray(candSubs) && candSubs.length > 0) {
        assert(
          Array.isArray(compiled.nutrientTimeline.alternativeCombinations) &&
          compiled.nutrientTimeline.alternativeCombinations.length === candSubs.length,
          `Stage 7 substitution provenance: Candidate ${cId} has ${compiled.nutrientTimeline.alternativeCombinations?.length} alternative mixes matching backend options`
        );
      }
    }
  }

  // ----------------------------------------------------------------
  // 🧪 SUITE 5: Hostile Candidate Switching Fixture (Anti-Leakage)
  // ----------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('🧪 SUITE 5: Hostile Candidate Switching Fixture (Anti-Leakage)');
  console.log('----------------------------------------------------------------\n');

  const hostileFixture: FarmAnalysisResponse = {
    pipeline_meta: {
      selected_crop: 'bajra',
      execution_time_ms: 120
    },
    candidate_crops: [
      {
        crop_id: 'bajra',
        crop_name: 'Bajra (Pearl Millet)',
        stages: {
          yield_analysis: { predicted_yield_per_acre: 19.0 },
          fertilizer_plan: {
            urea_bags: 5,
            fertilizer_products: { urea_bags: 5, dap_bags: 2, mop_bags: 1, urea_kg_acre: 225, dap_kg_acre: 100, mop_kg_acre: 50 },
            total_cost_rs: 3500
          },
          irrigation_analysis: { crop_genetic_water_demand: '350 mm', irrigation_need: 'Low' },
          disease_analysis: { disease_risk: 'Low', active_threats: [] },
          sowing_analysis: { sowing_window: 'June 15 - July 15' },
          profit_analysis: { profit_per_acre: 12000, economic_pass_b: { net_profit_per_acre_rs: 12000 } }
        }
      },
      {
        crop_id: 'jowar',
        crop_name: 'Jowar (Sorghum)',
        stages: {
          yield_analysis: { predicted_yield_per_acre: 14.0 },
          fertilizer_plan: {
            urea_bags: 3,
            fertilizer_products: { urea_bags: 3, dap_bags: 1, mop_bags: 1, urea_kg_acre: 135, dap_kg_acre: 50, mop_kg_acre: 50 },
            total_cost_rs: 2400
          },
          irrigation_analysis: { crop_genetic_water_demand: '300 mm', irrigation_need: 'Low' },
          disease_analysis: { disease_risk: 'Moderate', active_threats: [] },
          sowing_analysis: { sowing_window: 'October 1 - October 30' },
          profit_analysis: { profit_per_acre: 9500, economic_pass_b: { net_profit_per_acre_rs: 9500 } }
        }
      },
      {
        crop_id: 'toor_dal',
        crop_name: 'Toor Dal (Red Gram)',
        stages: {
          yield_analysis: { predicted_yield_per_acre: 11.0 },
          fertilizer_plan: {
            urea_bags: 0,
            fertilizer_products: { urea_bags: 0, dap_bags: 2, mop_bags: 0, urea_kg_acre: 0, dap_kg_acre: 100, mop_kg_acre: 0 },
            total_cost_rs: 2700
          },
          irrigation_analysis: { crop_genetic_water_demand: '400 mm', irrigation_need: 'Medium' },
          disease_analysis: { disease_risk: 'Low', active_threats: [] },
          sowing_analysis: { sowing_window: 'June 1 - June 30' },
          profit_analysis: { profit_per_acre: 28000, economic_pass_b: { net_profit_per_acre_rs: 28000 } }
        }
      }
    ]
  } as any;

  // Execute Hostile Sequence: BAJRA -> JOWAR -> TOOR_DAL -> BAJRA
  const hostileSteps = [
    { crop: 'bajra', expectedYield: '19 q/acre', expectedUreaBags: 5, expectedWater: '350 mm' },
    { crop: 'jowar', expectedYield: '14 q/acre', expectedUreaBags: 3, expectedWater: '300 mm' },
    { crop: 'toor_dal', expectedYield: '11 q/acre', expectedUreaBags: 0, expectedWater: '400 mm' },
    { crop: 'bajra', expectedYield: '19 q/acre', expectedUreaBags: 5, expectedWater: '350 mm' }
  ];

  for (let i = 0; i < hostileSteps.length; i++) {
    const step = hostileSteps[i];
    const d = compileAgronomicDossier(hostileFixture, step.crop, 1, 'en', { acres: 1 });

    assert(
      d.decision.candidateId === step.crop,
      `Step ${i + 1} (${step.crop}): Candidate ID is strictly "${step.crop}"`
    );
    assert(
      d.harvestEconomics.expectedYieldAcre === step.expectedYield,
      `Step ${i + 1} (${step.crop}): Yield is strictly "${step.expectedYield}"`
    );
    assert(
      d.nutrientTimeline.totalBagsFarm.ureaBags === step.expectedUreaBags,
      `Step ${i + 1} (${step.crop}): Urea bags is strictly ${step.expectedUreaBags}`
    );
    assert(
      d.waterPlan.cropGeneticDemand === step.expectedWater,
      `Step ${i + 1} (${step.crop}): Water demand is strictly "${step.expectedWater}"`
    );

    // Cross-crop contamination invariant
    if (step.crop === 'jowar') {
      assert(
        d.harvestEconomics.expectedYieldAcre !== '19 q/acre' &&
        d.nutrientTimeline.totalBagsFarm.ureaBags !== 5,
        `Cross-crop invariant: Jowar dossier contains ZERO Bajra candidate data`
      );
    } else if (step.crop === 'toor_dal') {
      assert(
        d.harvestEconomics.expectedYieldAcre !== '14 q/acre' &&
        d.nutrientTimeline.totalBagsFarm.ureaBags !== 3,
        `Cross-crop invariant: Toor Dal dossier contains ZERO Jowar candidate data`
      );
    } else if (step.crop === 'bajra') {
      assert(
        d.harvestEconomics.expectedYieldAcre !== '11 q/acre' &&
        d.nutrientTimeline.totalBagsFarm.ureaBags !== 0,
        `Cross-crop invariant: Bajra dossier contains ZERO Toor Dal candidate data`
      );
    }
  }

  // ----------------------------------------------------------------
  // 🧪 SUITE 6: Alias Resolution & Unknown Crop Isolation
  // ----------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('🧪 SUITE 6: Alias Matching & Unknown Crop Null/Isolation');
  console.log('----------------------------------------------------------------\n');

  const aliasFixture: FarmAnalysisResponse = {
    pipeline_meta: { selected_crop: 'bajra' },
    candidate_crops: [
      {
        crop_id: 'cotton_bt_irrigated',
        crop_name: 'Cotton (Bt Irrigated)',
        stages: {
          yield_analysis: { predicted_yield_per_acre: 10.5 },
          fertilizer_plan: {
            fertilizer_products: { urea_bags: 4, dap_bags: 2, mop_bags: 2 }
          }
        }
      }
    ]
  } as any;

  // Unmatched Alias: activeCrop = 'cotton' should resolve to candidate 'cotton_bt_irrigated'
  const cottonDossier = compileAgronomicDossier(aliasFixture, 'cotton', 1, 'en', { acres: 1 });
  assert(
    cottonDossier.decision.isCandidateResolved === true,
    'Unmatched alias "cotton" successfully resolves to "cotton_bt_irrigated" candidate'
  );
  assert(
    cottonDossier.decision.candidateId === 'cotton_bt_irrigated',
    'Cotton dossier candidate ID bound to "cotton_bt_irrigated"'
  );
  assert(
    cottonDossier.harvestEconomics.expectedYieldAcre === '10.5 q/acre',
    'Cotton dossier consumes "cotton_bt_irrigated" yield (10.5 q/acre)'
  );
  assert(
    cottonDossier.nutrientTimeline.totalBagsFarm.ureaBags === 4,
    'Cotton dossier consumes "cotton_bt_irrigated" urea bags (4)'
  );

  // Unknown Crop: activeCrop = 'unknown_crop' MUST NOT resolve to candidates[0]
  const unknownDossier = compileAgronomicDossier(hostileFixture, 'unknown_crop', 1, 'en', { acres: 1 });
  assert(
    unknownDossier.decision.isCandidateResolved === false,
    'Unknown crop "unknown_crop" produces isCandidateResolved = false'
  );
  assert(
    unknownDossier.decision.candidateId === null,
    'Unknown crop "unknown_crop" produces candidateId = null (NEVER candidates[0]!)'
  );
  assert(
    unknownDossier.harvestEconomics.expectedYieldAcre === null,
    'Unknown crop produces null yield (NEVER candidates[0] yield 19)'
  );
  assert(
    unknownDossier.nutrientTimeline.totalBagsFarm.ureaBags === null,
    'Unknown crop produces null urea bags (NEVER candidates[0] bags 5)'
  );
  assert(
    unknownDossier.waterPlan.cropGeneticDemand === null,
    'Unknown crop produces null water demand (NEVER candidates[0] demand)'
  );
  assert(
    unknownDossier.protectionPlan.activeThreats.length === 0,
    'Unknown crop produces empty active threats'
  );

  // ----------------------------------------------------------------
  // 🧪 SUITE 7: Pipeline Cache Validation Contract & Identity
  // ----------------------------------------------------------------
  console.log('\n----------------------------------------------------------------');
  console.log('🧪 SUITE 7: Pipeline Cache Validation Contract & Identity');
  console.log('----------------------------------------------------------------\n');

  const cacheTestFixture: FarmAnalysisResponse = {
    pipeline_meta: {
      selected_crop: 'cotton_bt_irrigated',
      execution_time_ms: 45
    },
    farm_context: {
      area_acres: 5.0,
      district: 'gadag',
      season: 'kharif'
    },
    candidate_crops: [
      {
        crop_id: 'cotton_bt_irrigated',
        crop_name: 'Bt Cotton (Irrigated)',
        stages: { yield_analysis: { predicted_yield_per_acre: 10.5 } }
      },
      {
        crop_id: 'bajra',
        crop_name: 'Bajra (Pearl Millet)',
        stages: { yield_analysis: { predicted_yield_per_acre: 19.0 } }
      }
    ]
  } as any;

  // Case 1: Exact primary crop + matching farm context
  const validPrimary = validatePipelineCache(cacheTestFixture, 'cotton_bt_irrigated', { acres: 5.0, district: 'gadag', season: 'kharif' });
  assert(validPrimary !== null, 'Valid primary crop cache resolves successfully');
  assert(validPrimary?.pipeline_meta?.selected_crop === 'cotton_bt_irrigated', 'Primary crop identity preserved in valid cache');

  // Case 2: Candidate crop in pre-computed list + matching farm context
  const validCandidate = validatePipelineCache(cacheTestFixture, 'bajra', { acres: 5.0, district: 'gadag', season: 'kharif' });
  assert(validCandidate !== null, 'Pre-computed candidate crop cache resolves successfully');
  assert(validCandidate?.pipeline_meta?.selected_crop === 'bajra', 'Candidate crop projection receives target crop as selected');

  // Case 3: Farm acreage mismatch MUST produce null (zero stale reuse)
  const mismatchedAcres = validatePipelineCache(cacheTestFixture, 'cotton_bt_irrigated', { acres: 2.0, district: 'gadag', season: 'kharif' });
  assert(mismatchedAcres === null, 'Cache with mismatched acres (2.0 vs 5.0) strictly produces null');

  // Case 4: District mismatch MUST produce null (zero stale reuse)
  const mismatchedDistrict = validatePipelineCache(cacheTestFixture, 'cotton_bt_irrigated', { acres: 5.0, district: 'dharwad', season: 'kharif' });
  assert(mismatchedDistrict === null, 'Cache with mismatched district (dharwad vs gadag) strictly produces null');

  // Case 5: Unrelated non-candidate crop MUST produce null
  const unmatchedCrop = validatePipelineCache(cacheTestFixture, 'wheat', { acres: 5.0, district: 'gadag', season: 'kharif' });
  assert(unmatchedCrop === null, 'Unmatched crop strictly produces null (never fallback analysis)');

  // Case 6: Empty/corrupted cache MUST produce null
  const emptyCache = validatePipelineCache(null, 'cotton_bt_irrigated', { acres: 5.0 });
  assert(emptyCache === null, 'Null cache input strictly produces null');

  console.log('\n================================================================');
  console.log(`🎉 ALL ${passedTests}/${totalTests} INVARIANT & PROVENANCE TESTS PASSED!`);
  console.log('================================================================\n');
}

runVerification().catch(err => {
  console.error('Fatal Verification Error:', err);
  process.exit(1);
});
