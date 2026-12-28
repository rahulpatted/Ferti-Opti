import { useState, useCallback, useEffect } from 'react';
import {
  recommendCrop,
  fertilizerOptimizer,
  estimateProfit,
  selectCrop,
  generateAdvisories,
  analyzeMarketIntelligence,
  analyzeWeatherIntelligence,
  analyzeSoil,
  analyzeIrrigationIntelligence,
  analyzeDiseaseIntelligence,
  analyzeSowingIntelligence,
  predictYield,
  predictHarvest,
} from '../smartFarmingEngine';

export interface FarmAnalysisInputs {
  n: number;
  p: number;
  k: number;
  ph: number;
  rainfall: number;
  season: string;
  soilType: string;
  acres: number;
  district?: string;
  temperature?: number;
  humidity?: number;
  irrigationAvailable?: boolean;
  irrigationType?: string;
  znDef?: boolean;
  feDef?: boolean;
  mnDef?: boolean;
  sDef?: boolean;
  bDef?: boolean;
  targetYieldScale?: number;
}

export interface FarmAnalysisResults {
  cropResult: any;
  weatherResult: any;
  soilResult: any;
  decisionResult: any;
  irrigationResult: any;
  diseaseResult: any;
  sowingResult: any;
  fertilizeResult: any;
  yieldResult: any;
  harvestResult: any;
  marketResult: any;
  economicResult: any;
  advisoryResult: any;
  micronutrientsDict: Record<string, any>;
  economicData: Record<string, any>;
}

export interface UseFarmAnalysisState {
  results: FarmAnalysisResults | null;
  error: { step: string; message: string } | null;
  loading: boolean;
}

const CALCULATION_TIMEOUT = 30000; // 30 seconds

/**
 * Consolidates all farm analysis calculations in a single, reusable hook
 * Eliminates code duplication across Advice, Analysis, Home, Dashboard pages
 */
export function useFarmAnalysis(
  inputs: FarmAnalysisInputs | null,
  language: 'en' | 'hi' | 'kn' = 'en'
): UseFarmAnalysisState {
  const [state, setState] = useState<UseFarmAnalysisState>({
    results: null,
    error: null,
    loading: false,
  });

  const calculate = useCallback(async () => {
    if (!inputs) {
      setState({ results: null, error: null, loading: false });
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Timeout wrapper
      const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> => {
        return Promise.race([
          promise,
          new Promise<T>((_, reject) =>
            setTimeout(
              () => reject(new Error('Calculation timeout - server is taking too long')),
              ms
            )
          ),
        ]);
      };

      const areaHectares = inputs.acres / 2.47105;
      const district = inputs.district || 'gadag';
      const temperature = inputs.temperature || 28;
      const humidity = inputs.humidity || 60;
      const irrigationAvailable = inputs.irrigationAvailable !== false;
      const irrigationType = inputs.irrigationType || 'electric_pump';

      // STEP 1: Weather Intelligence
      const weatherResult = await withTimeout(
        Promise.resolve(
          analyzeWeatherIntelligence(
            inputs.rainfall,
            temperature,
            humidity,
            '',
            inputs.season,
            language
          )
        ),
        CALCULATION_TIMEOUT
      );

      if ('error' in weatherResult) {
        throw new Error(`Weather analysis failed: ${weatherResult.error}`);
      }

      // STEP 2: Crop Recommendation
      const cropResult = await withTimeout(
        Promise.resolve(
          recommendCrop(
            inputs.n,
            inputs.p,
            inputs.k,
            inputs.ph,
            inputs.rainfall,
            inputs.season,
            inputs.soilType,
            language,
            district,
            temperature,
            humidity,
            weatherResult
          )
        ),
        CALCULATION_TIMEOUT
      );

      if ('error' in cropResult) {
        throw new Error(`Crop recommendation failed: ${cropResult.error}`);
      }

      // STEP 3: Soil Intelligence
      const soilResult = await withTimeout(
        Promise.resolve(
          analyzeSoil(
            inputs.n,
            inputs.p,
            inputs.k,
            inputs.ph,
            0.6,
            inputs.znDef ? 0.3 : 1.2,
            inputs.feDef ? 4.0 : 8.0,
            inputs.mnDef ? 1.5 : 4.0,
            inputs.soilType,
            language
          )
        ),
        CALCULATION_TIMEOUT
      );

      // STEP 4: Crop Selection Decision Engine
      const crop = cropResult.recommended_crop;
      const candidates = (cropResult.top_3_crops || []).map((item: any) => ({
        crop: item.crop,
        soil_score: Math.max(10, 100 - (item.deficit * 0.4 + item.ph_penalty)),
        climate_score: Math.max(10, 100 - (item.climate_penalty * 2.0)),
        profit_score: 70,
        risk_score: Math.min(95, item.deficit * 0.3 + item.ph_penalty),
        sustainability_score: 60,
        district_priority: item.district_priority_bonus || 0,
      }));

      const decisionResult = await withTimeout(
        Promise.resolve(
          selectCrop(candidates, irrigationAvailable, district, null)
        ),
        CALCULATION_TIMEOUT
      );

      // STEP 5: Irrigation Intelligence
      const irrigationResult = await withTimeout(
        Promise.resolve(
          analyzeIrrigationIntelligence(
            inputs.rainfall,
            temperature,
            humidity,
            inputs.soilType,
            crop,
            inputs.season,
            weatherResult,
            language
          )
        ),
        CALCULATION_TIMEOUT
      );

      // STEP 6: Disease Intelligence
      const diseaseResult = await withTimeout(
        Promise.resolve(
          analyzeDiseaseIntelligence(
            temperature,
            humidity,
            inputs.rainfall,
            crop,
            inputs.season,
            weatherResult,
            irrigationResult,
            language
          )
        ),
        CALCULATION_TIMEOUT
      );

      // STEP 7: Sowing Intelligence
      const sowingResult = await withTimeout(
        Promise.resolve(
          analyzeSowingIntelligence(
            crop,
            inputs.season,
            inputs.rainfall,
            temperature,
            humidity,
            district,
            language
          )
        ),
        CALCULATION_TIMEOUT
      );

      // STEP 8: Micronutrient setup
      const soilZn = inputs.znDef ? 0.3 : 1.2;
      const soilFe = inputs.feDef ? 4.0 : 8.0;
      const soilMn = inputs.mnDef ? 1.5 : 4.0;
      const soilS = inputs.sDef ? 30.0 : 50.0;
      const soilB = inputs.bDef ? 0.3 : 1.0;

      // STEP 9: Fertilizer Optimization
      const standardYields: Record<string, number> = {
        jowar: 25,
        maize: 55,
        cotton: 20,
        groundnut: 20,
        bengal_gram: 12,
        sunflower: 18,
        bajra: 22,
        wheat: 45,
        toor_dal: 12,
        soybean: 20,
        rice: 60,
        sugarcane: 600,
      };
      const stdYield = standardYields[crop.toLowerCase()] || 20;
      const customTargetYield = (inputs.targetYieldScale || 1.0) * stdYield;

      const fertilizeResult = await withTimeout(
        Promise.resolve(
          fertilizerOptimizer(
            crop,
            inputs.n,
            inputs.p,
            inputs.k,
            inputs.ph,
            language,
            customTargetYield,
            inputs.rainfall,
            temperature,
            soilZn,
            soilFe,
            soilMn,
            soilS,
            soilB
          )
        ),
        CALCULATION_TIMEOUT
      );

      if ('error' in fertilizeResult) {
        throw new Error(`Fertilizer optimization failed: ${fertilizeResult.error}`);
      }

      // STEP 10: Yield Prediction
      const yieldResult = await withTimeout(
        Promise.resolve(
          predictYield(crop, soilResult, weatherResult, sowingResult, irrigationResult, diseaseResult, fertilizeResult, areaHectares, language)
        ),
        CALCULATION_TIMEOUT
      );

      // STEP 11: Harvest Prediction
      const harvestResult = await withTimeout(
        Promise.resolve(
          predictHarvest(crop, inputs.season, sowingResult, weatherResult, yieldResult, language)
        ),
        CALCULATION_TIMEOUT
      );

      // STEP 12: Profit Estimation - Pass 1
      const baseProfit = await withTimeout(
        Promise.resolve(
          estimateProfit(
            crop,
            fertilizeResult,
            areaHectares,
            language,
            district,
            cropResult.climate_compatibility,
            weatherResult.climate_risk || 'Low',
            irrigationAvailable,
            irrigationType,
            null
          )
        ),
        CALCULATION_TIMEOUT
      );

      if ('error' in baseProfit) {
        throw new Error(`Profit estimation failed: ${baseProfit.error}`);
      }

      // STEP 13: Market Intelligence
      const marketResult = await withTimeout(
        Promise.resolve(
          analyzeMarketIntelligence(
            crop,
            district,
            baseProfit.market_price || 0,
            baseProfit.revenue?.net_profit || 0,
            baseProfit.costs?.total_cost || 0,
            cropResult.risk_level || 'Moderate',
            inputs.season,
            language
          )
        ),
        CALCULATION_TIMEOUT
      );

      // STEP 14: Profit Estimation - Pass 2 (with market data)
      const economicResult = await withTimeout(
        Promise.resolve(
          estimateProfit(
            crop,
            fertilizeResult,
            areaHectares,
            language,
            district,
            cropResult.climate_compatibility,
            weatherResult.climate_risk || 'Low',
            irrigationAvailable,
            irrigationType,
            marketResult
          )
        ),
        CALCULATION_TIMEOUT
      );

      if ('error' in economicResult) {
        throw new Error(`Final profit estimation failed: ${economicResult.error}`);
      }

      // STEP 15: Advisory Generation
      const micronutrientsDict = {
        zn_deficient: inputs.znDef ?? false,
        fe_deficient: inputs.feDef ?? false,
        mn_deficient: inputs.mnDef ?? false,
        s_deficient: inputs.sDef ?? false,
        b_deficient: inputs.bDef ?? false,
        Zn: soilZn,
        Fe: soilFe,
        Mn: soilMn,
        S: soilS,
        B: soilB,
      };

      const economicData = {
        market_price: economicResult.market_price || 0,
        msp_price: economicResult.msp_value || 0,
        volatility: economicResult.market_volatility || 50,
        demand: economicResult.demand_stability || 70,
        expected_profit: economicResult.revenue?.net_profit || 0,
        production_cost: economicResult.costs?.total_cost || 0,
        district,
        risk_level: cropResult.risk_level || 'Moderate',
      };

      const advisoryResult = await withTimeout(
        Promise.resolve(
          generateAdvisories(
            inputs.n,
            inputs.p,
            inputs.k,
            inputs.ph,
            inputs.rainfall,
            temperature,
            humidity,
            inputs.season,
            inputs.soilType,
            crop,
            micronutrientsDict,
            economicData,
            language,
            weatherResult
          )
        ),
        CALCULATION_TIMEOUT
      );

      // All calculations succeeded
      setState({
        results: {
          cropResult,
          weatherResult,
          soilResult,
          decisionResult: 'error' in decisionResult ? null : decisionResult,
          irrigationResult,
          diseaseResult,
          sowingResult,
          fertilizeResult,
          yieldResult,
          harvestResult,
          marketResult,
          economicResult,
          advisoryResult,
          micronutrientsDict,
          economicData,
        },
        error: null,
        loading: false,
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error('Farm analysis error:', error);

      setState({
        results: null,
        error: {
          step: 'calculation',
          message: error.message,
        },
        loading: false,
      });
    }
  }, [inputs, language]);

  // Recalculate when inputs change
  useEffect(() => {
    const timeoutId = setTimeout(calculate, 300); // Debounce
    return () => clearTimeout(timeoutId);
  }, [calculate]);

  return state;
}
