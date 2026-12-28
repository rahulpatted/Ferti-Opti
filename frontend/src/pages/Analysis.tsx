import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, Loader2, FlaskConical, CloudSun, Sprout, Droplets, Bug, TestTube,
  BarChart3, TrendingUp, CloudLightning, Calendar, Award, ShoppingCart,
  DollarSign, Lightbulb, Landmark, Sparkles, AlertTriangle, RefreshCw
} from 'lucide-react';
import {
  analyzeSoil,
  recommendCrop,
  fertilizerOptimizer,
  estimateProfit,
  selectCrop,
  generateAdvisories,
  analyzeMarketIntelligence,
  analyzeWeatherIntelligence,
  analyzeIrrigationIntelligence,
  analyzeDiseaseIntelligence,
  analyzeSowingIntelligence,
  predictYield,
  predictHarvest,
  analyzeWeatherRiskAlerts,
  generateSmartAdvisory
} from '../smartFarmingEngine';
import { checkApiHealth, runFarmAnalysis } from '../services/farmingApi';
import { saveCropApi } from '../services/authApi';

interface Step {
  id: number;
  labelEn: string;
  labelHi: string;
  labelKn: string;
  detailEn: string;
  icon: any;
  color: string;
}

const STEPS: Step[] = [
  {
    id: 1, icon: FlaskConical, color: 'amber',
    labelEn: '1. Soil Intelligence Diagnostics', labelHi: '1. मृदा स्वास्थ्य निदान', labelKn: '೧. ಮಣ್ಣಿನ ಆರೋಗ್ಯ ತಪಾಸಣೆ',
    detailEn: 'Analyzing NPK macronutrient reserves, soil pH chemistry, and micronutrients...'
  },
  {
    id: 2, icon: CloudSun, color: 'sky',
    labelEn: '2. Agro-Climate Forecasting', labelHi: '2. मौसम बुद्धिमत्ता विश्लेषण', labelKn: '೨. ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ',
    detailEn: 'Evaluating seasonal rainfall bands, heat-stress index, and drought probability...'
  },
  {
    id: 3, icon: Sprout, color: 'emerald',
    labelEn: '3. Crop Suitability Ranking', labelHi: '3. फसल उपयुक्तता मिलान', labelKn: '೩. ಬೆಳೆ ಸೂಕ್ತತೆ ಶ್ರೇಯಾಂಕ',
    detailEn: 'Physiological scoring of 12 candidate crops against current agro-climatic conditions...'
  },
  {
    id: 4, icon: TrendingUp, color: 'blue',
    labelEn: '4. Pre-Crop Market Feasibility', labelHi: '4. बुआई पूर्व बाजार व्यवहार्यता', labelKn: '೪. ಮಾರುಕಟ್ಟೆ ಸಾಧ್ಯತೆ ವಿಶ್ಲೇಷಣೆ',
    detailEn: 'Checking APMC price volatility, historical trends, and Government MSP protection floors...'
  },
  {
    id: 5, icon: Landmark, color: 'indigo',
    labelEn: '5. Multi-Criteria Crop Selection', labelHi: '5. बहु-मानदंड फसल चयन', labelKn: '೫. ಅಂತಿಮ ಬೆಳೆ ಆಯ್ಕೆ ನಿರ್ಧಾರ',
    detailEn: 'Synthesizing agronomic score, market demand, irrigation constraints, and district incentives...'
  },
  {
    id: 6, icon: Calendar, color: 'teal',
    labelEn: '6. Precision Sowing Guidelines', labelHi: '6. सटीक बुआई दिशानिर्देश', labelKn: '೬. ನಿಖರ ಬಿತ್ತನೆ ವೇಳಾಪಟ್ಟಿ',
    detailEn: 'Computing safe planting windows, seed depth, seed rates, and row spacing guidelines...'
  },
  {
    id: 7, icon: TestTube, color: 'violet',
    labelEn: '7. Precision Fertilizer Optimization', labelHi: '7. सटीक उर्वरक अनुकूलन', labelKn: '೭. ನಿಖರ ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣ',
    detailEn: 'Linear programming solver optimizing Urea, DAP, MOP doses and basal/top-dress schedules...'
  },
  {
    id: 8, icon: Droplets, color: 'cyan',
    labelEn: '8. Hydrological Irrigation Planning', labelHi: '8. जल विज्ञान एवं सिंचाई योजना', labelKn: '೮. ನೀರಾವರಿ ನಿರ್ವಹಣೆ ಯೋಜನೆ',
    detailEn: 'Modeling evapotranspiration rates, soil moisture depletion, and irrigation intervals...'
  },
  {
    id: 9, icon: Bug, color: 'rose',
    labelEn: '9. Disease & Pest Threat Matrix', labelHi: '9. रोग और कीट खतरा मैट्रिक्स', labelKn: '೯. ರೋಗ ಮತ್ತು ಕೀಟ ಮುನ್ನೆಚ್ಚರಿಕೆ',
    detailEn: 'Correlating temperature-humidity spikes with known pathogens to build a preventive bio-shield...'
  },
  {
    id: 10, icon: CloudLightning, color: 'amber',
    labelEn: '10. Weather Risk & Alerts Engine', labelHi: '10. मौसम जोखिम और त्वरित चेतावनी', labelKn: '೧೦. ಹವಾಮಾನ ತುರ್ತು ಎಚ್ಚರಿಕೆ',
    detailEn: 'Computing growth-stage stress thresholds and compound risk factors for immediate mitigation...'
  },
  {
    id: 11, icon: BarChart3, color: 'indigo',
    labelEn: '11. Physiological Yield Prediction', labelHi: '11. शारीरिक उपज पूर्वानुमान', labelKn: '೧೧. ಸಂಭವನೀಯ ಇಳುವರಿ ಅಂದಾಜು',
    detailEn: 'Estimating harvest volume (quintals/acre) and identifying physical growth limiters...'
  },
  {
    id: 12, icon: Award, color: 'emerald',
    labelEn: '12. Harvest Readiness & GDD Window', labelHi: '12. कटाई तत्परता एवं समय सीमा', labelKn: '೧೨. ಕೊಯ್ಲು ಸಿದ್ಧತೆ ಮತ್ತು ಸಮಯ',
    detailEn: 'Tracking Growing Degree Days (GDD) to pinpoint physiological maturity and safe harvest windows...'
  },
  {
    id: 13, icon: ShoppingCart, color: 'violet',
    labelEn: '13. Post-Harvest Selling Intelligence', labelHi: '13. कटाई उपरांत विक्रय बुद्धिमत्ता', labelKn: '೧೩. ಕೊಯ್ಲು ನಂತರದ ಮಾರಾಟ ತಂತ್ರ',
    detailEn: 'Strategic hold vs. sell recommendations, grain storage guidelines, and APMC e-NAM rates...'
  },
  {
    id: 14, icon: DollarSign, color: 'emerald',
    labelEn: '14. Economic Ledger & Profit Forecast', labelHi: '14. आर्थिक बहीखाता और शुद्ध लाभ', labelKn: '೧೪. ಆರ್ಥಿಕ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಲಾಭ',
    detailEn: 'Compiling operational outlays, fertilizer expenses, gross returns, net profit, and farm ROI...'
  },
  {
    id: 15, icon: Lightbulb, color: 'amber',
    labelEn: '15. Unified Smart Advisory Synthesis', labelHi: '15. एकीकृत स्मार्ट सलाहकार संश्लेषण', labelKn: '೧೫. ಸಮಗ್ರ ಎಐ ಕೃಷಿ ಸಲಹೆ ಸಾರಾಂಶ',
    detailEn: 'Synthesizing all 14 upstream outputs into a prioritized farm checklist in local languages...'
  }
];

// Circular progress arc
function CircularProgress({ progress }: { progress: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="currentColor" strokeWidth="8"
          className="text-emerald-950/40 dark:text-emerald-900/60" />
        <motion.circle
          cx="64" cy="64" r={radius} fill="none"
          stroke="url(#arcGrad)" strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
          {Math.round(progress)}%
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mt-0.5">Complete</span>
      </div>
    </div>
  );
}

export default function Analysis() {
  const [, setLocation] = useLocation();
  const { language } = useLanguage();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentDetail, setCurrentDetail] = useState(STEPS[0].detailEn);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [retryTrigger, setRetryTrigger] = useState<number>(0);

  useEffect(() => {
    let apiResolved = false;
    // 1. Gather inputs
    const savedValues = localStorage.getItem('last_form_values');
    if (!savedValues) {
      setLocation('/setup');
      return;
    }

    try {
      const parsed = JSON.parse(savedValues);
      const {
        n, p, k, ph, rainfall, season, soilType, acres,
        district = 'gadag', temperature = 28, humidity = 60,
        irrigationAvailable = true, irrigationType = 'electric_pump',
        znDef = false, feDef = false, mnDef = false, sDef = false, bDef = false,
        targetYieldScale = 1.0
      } = parsed;

      const areaHectares = acres / 2.47105;

      const standardYields: Record<string, number> = {
        jowar: 25, maize: 55, cotton: 20, groundnut: 20, bengal_gram: 12,
        sunflower: 18, bajra: 22, wheat: 45, toor_dal: 12, soybean: 20, rice: 60, sugarcane: 600
      };

      // ── Step A: Run local fallback computation (True 15-Stage Pipeline) ──
      // ── Stage 1: Soil Analysis (fallback) ──
      const soilZn = znDef ? 0.3 : 1.2;
      const soilFe = feDef ? 4.0 : 8.0;
      const soilMn = mnDef ? 1.5 : 4.0;
      const soilS = sDef ? 30.0 : 50.0;
      const soilB = bDef ? 0.3 : 1.0;
      const soilRes = analyzeSoil(
        n, p, k, ph, 0.75, soilZn, soilFe, soilMn, soilType, language
      );

      // ── Stage 2: Weather Analysis ──
      const weatherRes = analyzeWeatherIntelligence(
        rainfall, temperature, humidity, '', season, language
      );

      // ── Stage 3: Crop Suitability Ranking ──
      const cropRes = recommendCrop(
        n, p, k, ph, rainfall, season, soilType, language,
        district, temperature, humidity, weatherRes
      );

      if ('error' in cropRes) {
        alert(cropRes.error);
        setLocation('/setup');
        return;
      }

      // ── Stage 4: Pre-Crop Market Feasibility (Runs for each candidate BEFORE crop selection) ──
      const candidates = (cropRes.top_3_crops || []).map((item: any) => {
        const cropName = item.crop;
        const estYield = (standardYields[cropName] || 20) * targetYieldScale;
        const estMandiPrice = cropName === 'cotton' ? 6200 : cropName === 'groundnut' ? 5800 : cropName === 'jowar' ? 3180 : 3500;
        const estCost = 22000 * areaHectares;
        const estProfit = Math.max(5000, estYield * areaHectares * estMandiPrice - estCost);

        const candidateMarket = analyzeMarketIntelligence(
          cropName, district, estMandiPrice, estProfit, estCost,
          item.risk_level || 'Moderate', season, language
        );

        return {
          crop: cropName,
          soil_score: Math.max(10, 100 - (item.deficit * 0.4 + item.ph_penalty)),
          climate_score: Math.max(10, 100 - (item.climate_penalty * 2.0)),
          profit_score: item.economic_score ? item.economic_score * 10 : 70,
          risk_score: Math.min(95, item.deficit * 0.3 + item.ph_penalty),
          market_score: candidateMarket.market_score || 70,
          sustainability_score: item.sustainability_score || 60,
          district_priority: item.district_priority_bonus || 0,
          candidate_market: candidateMarket
        };
      });

      // ── Stage 5: Multi-Criteria Crop Selection Decision ──
      const decisionReport = selectCrop(candidates, irrigationAvailable, district, null);
      const selectedCropName = ('error' in decisionReport ? cropRes.recommended_crop : decisionReport.selected_crop) || cropRes.recommended_crop;

      // ── Stage 6: Precision Sowing Guidelines ──
      const sowingRes = analyzeSowingIntelligence(selectedCropName, season, rainfall, temperature, humidity, district, language);

      // ── Stage 7: Precision Fertilizer Optimization (Calculated for SELECTED crop) ──
      const stdYield = standardYields[selectedCropName] || 20;
      const customTargetYield = targetYieldScale * stdYield;

      const plan = fertilizerOptimizer(
        selectedCropName, n, p, k, ph, language,
        customTargetYield, rainfall, temperature,
        soilZn, soilFe, soilMn, soilS, soilB
      );

      if ('error' in plan) {
        alert(plan.error);
        setLocation('/setup');
        return;
      }

      // ── Stage 8: Hydrological Irrigation Planning ──
      const irrRes = analyzeIrrigationIntelligence(rainfall, temperature, humidity, soilType, selectedCropName, season, weatherRes, language);

      // ── Stage 9: Disease & Pest Threat Matrix ──
      const disRes = analyzeDiseaseIntelligence(temperature, humidity, rainfall, selectedCropName, season, weatherRes, irrRes, language);

      // ── Stage 10: Weather Risk & Alerts Engine ──
      const weatherRiskRes = analyzeWeatherRiskAlerts(selectedCropName, 'vegetative', rainfall, temperature, humidity, disRes, irrRes, language);

      // ── Stage 11: Physiological Yield Prediction ──
      const yieldRes = predictYield(selectedCropName, soilRes, weatherRes, sowingRes, irrRes, disRes, plan, areaHectares, language);

      // ── Stage 12: Harvest Readiness & GDD Window ──
      const harvestRes = predictHarvest(selectedCropName, season, sowingRes, weatherRes, yieldRes, language);

      // ── Stage 13: Post-Harvest Market & Selling Intelligence ──
      const baseProfit = estimateProfit(
        selectedCropName, plan, areaHectares, language,
        district, cropRes.climate_compatibility,
        weatherRes.climate_risk,
        irrigationAvailable, irrigationType,
        null
      );

      if ('error' in baseProfit) {
        alert(baseProfit.error);
        setLocation('/setup');
        return;
      }

      const marketResult = analyzeMarketIntelligence(
        selectedCropName, district,
        baseProfit.market_price || 0,
        baseProfit.revenue?.net_profit || 0,
        baseProfit.costs?.total_cost || 0,
        cropRes.risk_level || 'Moderate',
        season, language
      );

      // ── Stage 14: Economic Ledger & Net Profit Forecast ──
      const profit = estimateProfit(
        selectedCropName, plan, areaHectares, language,
        district, cropRes.climate_compatibility,
        weatherRes.climate_risk,
        irrigationAvailable, irrigationType,
        marketResult
      );

      if ('error' in profit) {
        alert(profit.error);
        setLocation('/setup');
        return;
      }

      // ── Stage 15: Unified Smart Advisory Synthesis ──
      const micronutrientsDict = {
        zn_deficient: znDef, fe_deficient: feDef, mn_deficient: mnDef,
        s_deficient: sDef, b_deficient: bDef,
        Zn: soilZn, Fe: soilFe, Mn: soilMn, S: soilS, B: soilB
      };
      const economicData = {
        market_price: profit.market_price || 0,
        msp_price: profit.msp_value || 0,
        volatility: profit.market_volatility || 50,
        demand: profit.demand_stability || 70,
        expected_profit: profit.revenue?.net_profit || 0,
        production_cost: profit.costs?.total_cost || 0,
        district: district,
        risk_level: cropRes.risk_level || 'Moderate'
      };

      const advisoryReport = generateSmartAdvisory(
        soilRes,
        weatherRes,
        cropRes,
        marketResult,
        irrRes,
        disRes,
        plan,
        yieldRes,
        harvestRes,
        profit,
        sowingRes,
        language
      );

      const runResults = {
        cropResult: cropRes,
        fertPlan: plan,
        profitResult: profit,
        decisionReport: 'error' in decisionReport ? null : decisionReport,
        advisoryReport,
        inputs: parsed,
        soilResult: soilRes,
        weatherResult: weatherRes,
        sowingResult: sowingRes,
        irrigationResult: irrRes,
        diseaseResult: disRes,
        weatherRiskResult: weatherRiskRes,
        yieldResult: yieldRes,
        harvestResult: harvestRes,
        marketResult: marketResult,
        candidateMarkets: candidates.map(c => ({ crop: c.crop, market_score: c.market_score, market_result: c.candidate_market }))
      };

      localStorage.setItem('last_run_results', JSON.stringify(runResults));
      localStorage.setItem('selected_crop', selectedCropName);

      // ── Step B: Trigger authoritative 15-stage FastAPI Backend Pipeline ──
      apiResolved = false;
      localStorage.removeItem('backend_analysis_error');
      localStorage.removeItem('pipeline_15_results');

      checkApiHealth()
        .then(async (online) => {
          setIsBackendConnected(online);
          if (!online) {
            const msg = 'FastAPI backend server is not reachable on port 8000. Please start the backend service.';
            setBackendError(msg);
            localStorage.setItem('backend_analysis_error', JSON.stringify({ message: msg, status: 503 }));
            return;
          }

          try {
            const apiResult = await runFarmAnalysis({
              soil_n: n,
              soil_p: p,
              soil_k: k,
              soil_ph: ph,
              ec: parsed.ec,
              oc: parsed.oc,
              rainfall,
              temperature,
              humidity,
              season,
              soil_type: soilType,
              area_acres: acres,
              district,
              taluk: parsed.taluk,
              zone: parsed.zone,
              irrigation_available: irrigationAvailable,
              irrigation_type: irrigationType,
              target_yield_scale: targetYieldScale,
              zn_deficient: znDef,
              fe_deficient: feDef,
              mn_deficient: mnDef,
              s_deficient: sDef,
              b_deficient: bDef,
              lang: language
            });

            localStorage.setItem('pipeline_15_results', JSON.stringify(apiResult));
            localStorage.removeItem('backend_analysis_error');

            // ── Auto-save crop analysis run to MongoDB Atlas for logged-in farmer ──
            try {
              const token = localStorage.getItem('fertiopt_auth_token');
              if (token) {
                const chosenCrop = apiResult.pipeline_meta?.selected_crop || selectedCropName;
                const expYield = (apiResult as any).stages?.yield_prediction?.predicted_yield || yieldRes.predicted_yield || 15.0;
                const expRev = (apiResult as any).stages?.profit_estimation?.revenue?.total_revenue || 0;
                const expProf = (apiResult as any).stages?.profit_estimation?.revenue?.net_profit || 0;
                saveCropApi(token, {
                  crop_name: chosenCrop,
                  season: season,
                  area_acres: acres,
                  taluk: parsed.taluk || 'gadag',
                  district: district,
                  soil_n: n,
                  soil_p: p,
                  soil_k: k,
                  soil_ph: ph,
                  expected_yield_q_acre: expYield,
                  expected_revenue_rs: expRev,
                  expected_profit_rs: expProf,
                  notes: 'Auto-saved from 15-stage AI farm analysis pipeline'
                }).then(saved => {
                  if (saved && saved.id) {
                    localStorage.setItem('current_crop_record_id', saved.id);
                  }
                }).catch(err => console.warn('Atlas cloud sync notice:', err));
              }
            } catch (_) {}

            if (apiResult.pipeline_meta) {
              localStorage.setItem('pipeline_meta', JSON.stringify(apiResult.pipeline_meta));
              if (apiResult.pipeline_meta.selected_crop) {
                localStorage.setItem('selected_crop', apiResult.pipeline_meta.selected_crop);
              }
            }

            // Synchronize last_run_results with authoritative backend candidates
            if (apiResult.candidate_crops && apiResult.candidate_crops.length > 0) {
              try {
                const lastRunStr = localStorage.getItem('last_run_results');
                if (lastRunStr) {
                  const lastRun = JSON.parse(lastRunStr);
                  if (lastRun.cropResult) {
                    lastRun.cropResult.top_3_crops = apiResult.candidate_crops.map((c: any) => ({
                      crop: c.crop_id || c.crop_name,
                      confidence: c.stages?.crop_selection?.decision_confidence || 90
                    }));
                    if (apiResult.pipeline_meta?.selected_crop) {
                      lastRun.cropResult.recommended_crop = apiResult.pipeline_meta.selected_crop;
                    }
                    localStorage.setItem('last_run_results', JSON.stringify(lastRun));
                  }
                }
              } catch (_) {}
            }
            apiResolved = true;
          } catch (e: any) {
            const msg = e?.message || 'Authoritative backend pipeline analysis failed.';
            console.error('FastAPI backend run failed:', msg);
            localStorage.removeItem('pipeline_15_results');
            localStorage.setItem('backend_analysis_error', JSON.stringify({ message: msg, status: e?.status || 500 }));
            setBackendError(msg);
          }
        })
        .catch((err) => {
          const msg = err?.message || 'Failed to check backend server connectivity.';
          localStorage.removeItem('pipeline_15_results');
          localStorage.setItem('backend_analysis_error', JSON.stringify({ message: msg, status: 500 }));
          setBackendError(msg);
        });

    } catch (e) {
      console.error('Calculation error:', e);
      setLocation('/setup');
      return;
    }

    // 2. Run step-by-step loaders (theatrical 15-stage display with synchronization)
    let currentStep = 0;
    let maxWaitCycles = 0;
    const interval = setInterval(() => {
      if (currentStep < STEPS.length - 1) {
        currentStep += 1;
        setCurrentStepIndex(currentStep);
        setProgress((currentStep / STEPS.length) * 100);
        setCurrentDetail(STEPS[currentStep].detailEn);
      } else {
        // At final stage (Stage 15), wait for backend API to finish saving results or timeout
        maxWaitCycles += 1;
        setCurrentStepIndex(STEPS.length - 1);
        setProgress(100);
        setCurrentDetail(STEPS[STEPS.length - 1].detailEn);

        if (apiResolved) {
          clearInterval(interval);
          setTimeout(() => {
            setLocation('/explore');
          }, 300);
        } else if (maxWaitCycles >= 25) {
          clearInterval(interval);
          const msg = 'Backend analysis timed out. Please verify server connection and retry.';
          setBackendError(msg);
          localStorage.setItem('backend_analysis_error', JSON.stringify({ message: msg, status: 408 }));
        }
      }
    }, 220);

    return () => clearInterval(interval);
  }, [setLocation, language, retryTrigger]);

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  if (backendError) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="w-full max-w-lg mx-auto space-y-6 relative z-10 text-center p-8 rounded-3xl border border-destructive/30 bg-destructive/5 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto shadow-inner">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black font-serif text-foreground">
              {loc('Analysis Pipeline Error', 'विश्लेषण पाइपलाइन त्रुटि', 'ವಿಶ್ಲೇಷಣಾ ಪೈಪ್‌ಲೈನ್ ದೋಷ')}
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-md mx-auto">
              {backendError}
            </p>
          </div>
          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              onClick={() => {
                setBackendError(null);
                setCurrentStepIndex(0);
                setProgress(0);
                setRetryTrigger(c => c + 1);
              }}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{loc('Retry Analysis', 'पुनः प्रयास करें', 'ಮರುಪ್ರಯತ್ನಿಸಿ')}</span>
            </button>
            <button
              onClick={() => setLocation('/setup')}
              className="px-5 py-2.5 bg-muted hover:bg-muted/80 text-foreground text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              <span>{loc('Return to Setup', 'सेटअप पर वापस जाएं', 'ಸೆಟಪ್‌ಗೆ ಹಿಂತಿರುಗಿ')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentStepObj = STEPS[Math.min(currentStepIndex, STEPS.length - 1)];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background glowing blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-xl mx-auto space-y-8 relative z-10 text-center">

        {/* Header Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-black uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5 animate-spin" />
          <span>{loc('Complete 15-Stage Decision Pipeline', 'पूर्ण 15-चरणीय निर्णय पाइपलाइन', 'ಸಂಪೂರ್ಣ ೧೫-ಹಂತಗಳ ಕೃಷಿ ಪೈಪ್‌ಲೈನ್')}</span>
        </div>

        {/* Progress Circular Arc */}
        <div className="py-2">
          <CircularProgress progress={progress} />
        </div>

        {/* Current Active Step Heading */}
        <div className="space-y-2 min-h-[70px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStepObj.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <h2 className="text-xl md:text-2xl font-black font-serif text-foreground">
                {loc(currentStepObj.labelEn, currentStepObj.labelHi, currentStepObj.labelKn)}
              </h2>
              <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto leading-relaxed">
                {currentDetail}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pipeline Progress Stages Checklist */}
        <div className="bg-card/70 backdrop-blur-md rounded-2xl border border-border p-4 shadow-lg text-left max-h-56 overflow-y-auto scrollbar-thin space-y-1.5">
          {STEPS.map((s, idx) => {
            const isDone = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            const StepIcon = s.icon;

            return (
              <div
                key={s.id}
                className={`flex items-center justify-between p-2 rounded-xl text-xs transition-colors ${isCurrent
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-foreground font-bold'
                    : isDone
                      ? 'text-muted-foreground opacity-80'
                      : 'text-muted-foreground/40'
                  }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center ${isDone
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      : isCurrent
                        ? 'bg-emerald-700 text-white'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                    {isDone ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : isCurrent ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <StepIcon className="w-3 h-3" />
                    )}
                  </div>
                  <span className="truncate max-w-[320px]">
                    {loc(s.labelEn, s.labelHi, s.labelKn)}
                  </span>
                </div>

                <span className="font-mono text-[10px] uppercase font-bold shrink-0">
                  {isDone ? (
                    <span className="text-emerald-600 dark:text-emerald-400">Done</span>
                  ) : isCurrent ? (
                    <span className="text-emerald-700 dark:text-emerald-400 animate-pulse">Running</span>
                  ) : (
                    <span>Pending</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* Backend Connectivity Status Note */}
        <div className="text-[11px] text-muted-foreground flex items-center justify-center gap-1.5 opacity-70">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>FertiOpt-AI Connected Agricultural Orchestrator Active</span>
        </div>

      </div>
    </div>
  );
}
