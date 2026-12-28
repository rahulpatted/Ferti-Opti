import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  ArrowLeft, RefreshCw, Printer, Award, Leaf, 
  Sprout, CloudSun, Target, FlaskConical, Droplet, TrendingUp, 
  AlertTriangle, ShieldCheck, CloudLightning, Thermometer, Calendar, FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip, Cell,
  PieChart, Pie
} from 'recharts';
import KvkSoilHealthCardModal from '../components/KvkSoilHealthCardModal';
import { 
  getKvkNitrogenStatus, 
  getKvkPhosphorusStatus, 
  getKvkPotassiumStatus, 
  getKvkPhStatus 
} from '../utils/kvkSoilStandards';
import {
  recommendCrop,
  fertilizerOptimizer,
  estimateProfit,
  getLocalizedCropName,
  selectCrop,
  generateAdvisories,
  analyzeWeatherIntelligence,
  analyzeSowingIntelligence,
  analyzeMarketIntelligence
} from '../smartFarmingEngine';
import type { RecommendationResult, FertilizerPlan, ProfitReport, WeatherResult, MarketResult } from '../smartFarmingEngine';

interface RunResults {
  cropResult: RecommendationResult;
  fertPlan: FertilizerPlan;
  profitResult: ProfitReport;
  inputs: {
    n: number;
    p: number;
    k: number;
    n_acre?: number;
    p_acre?: number;
    k_acre?: number;
    ph: number;
    rainfall: number;
    season: string;
    soilType: string;
    acres: number;
  };
}

export default function Results() {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const [data, setData] = useState<RunResults | null>(null);
  const [showKvkModal, setShowKvkModal] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  const [selectedFertPlan, setSelectedFertPlan] = useState<FertilizerPlan | null>(null);
  const [selectedProfit, setSelectedProfit] = useState<ProfitReport | null>(null);
  const [activeTab, setActiveTab] = useState<'soil' | 'weather' | 'sowing' | 'market' | 'climate' | 'crop' | 'nutrient' | 'irrigation' | 'economic' | 'risk' | 'sustainability'>('soil');
  const [weatherResult, setWeatherResult] = useState<WeatherResult | null>(null);
  const [shcRefSuffix] = useState<string>(() => Date.now().toString().slice(-6));

  useEffect(() => {
    try {
      const saved = localStorage.getItem('last_run_results');
      if (saved) {
        const parsed = JSON.parse(saved) as RunResults;

        // Re-run decision engine using the active language context
        const areaHectares = parsed.inputs.acres / 2.47105;
        const tempVal = (parsed.inputs as any).temperature || 28;
        const humVal = (parsed.inputs as any).humidity || 60;
        const weatherRes = analyzeWeatherIntelligence(
          parsed.inputs.rainfall,
          tempVal,
          humVal,
          '',
          parsed.inputs.season,
          language
        );

        const cropRes = recommendCrop(
          parsed.inputs.n,
          parsed.inputs.p,
          parsed.inputs.k,
          parsed.inputs.ph,
          parsed.inputs.rainfall,
          parsed.inputs.season,
          parsed.inputs.soilType,
          language,
          (parsed.inputs as any).district || 'gadag',
          tempVal,
          humVal,
          weatherRes
        );

        if ('error' in cropRes) {
          setData(parsed);
          return;
        }

        // Target Yield calculations
        const standardYields: Record<string, number> = {
          jowar: 25, maize: 55, cotton: 20, groundnut: 20, bengal_gram: 12,
          sunflower: 18, bajra: 22, wheat: 45, toor_dal: 12, soybean: 20, rice: 60, sugarcane: 600
        };
        const stdYield = standardYields[cropRes.recommended_crop] || 20;
        const targetYieldScale = (parsed.inputs as any).targetYieldScale || 1.0;
        const customTargetYield = targetYieldScale * stdYield;

        // Resolve micronutrients values
        const soilZn = (parsed.inputs as any).znDef ? 0.3 : 1.2;
        const soilFe = (parsed.inputs as any).feDef ? 4.0 : 8.0;
        const soilMn = (parsed.inputs as any).mnDef ? 1.5 : 4.0;
        const soilS  = (parsed.inputs as any).sDef  ? 30.0 : 50.0;
        const soilB  = (parsed.inputs as any).bDef  ? 0.3 : 1.0;

        const plan = fertilizerOptimizer(
          cropRes.recommended_crop,
          parsed.inputs.n,
          parsed.inputs.p,
          parsed.inputs.k,
          parsed.inputs.ph,
          language,
          customTargetYield,
          parsed.inputs.rainfall,
          tempVal,
          soilZn, soilFe, soilMn, soilS, soilB
        );

        if ('error' in plan) {
          setData(parsed);
          return;
        }

        const baseProfit = estimateProfit(
          cropRes.recommended_crop,
          plan,
          areaHectares,
          language,
          (parsed.inputs as any).district || 'gadag',
          cropRes.climate_compatibility,
          weatherRes.climate_risk,
          (parsed.inputs as any).irrigationAvailable !== false,
          (parsed.inputs as any).irrigationType || 'electric_pump',
          null
        );

        if ('error' in baseProfit) {
          setData(parsed);
          return;
        }

        const marketResult = analyzeMarketIntelligence(
          cropRes.recommended_crop,
          (parsed.inputs as any).district || 'gadag',
          baseProfit.market_price || 0,
          baseProfit.revenue?.net_profit || 0,
          baseProfit.costs?.total_cost || 0,
          cropRes.risk_level || 'Moderate',
          parsed.inputs.season,
          language
        );

        const profit = estimateProfit(
          cropRes.recommended_crop,
          plan,
          areaHectares,
          language,
          (parsed.inputs as any).district || 'gadag',
          cropRes.climate_compatibility,
          weatherRes.climate_risk,
          (parsed.inputs as any).irrigationAvailable !== false,
          (parsed.inputs as any).irrigationType || 'electric_pump',
          marketResult
        );

        if ('error' in profit) {
          setData(parsed);
          return;
        }

        setWeatherResult(weatherRes);
        setData({
          cropResult: cropRes,
          fertPlan: plan,
          profitResult: profit,
          inputs: parsed.inputs
        });

        // Set initial selected crop to recommended crop
        setSelectedCrop(cropRes.recommended_crop);
        setSelectedFertPlan(plan);
        setSelectedProfit(profit);
      } else {
        setLocation('/advice');
      }
    } catch (e) {
      setLocation('/advice');
    }
  }, [setLocation, language]);

  // Handle crop selection - recalculate fertilizer and profit for selected crop
  const handleSelectCrop = (cropName: string) => {
    if (!data) return;
    const { cropResult, inputs } = data;
    setSelectedCrop(cropName);

    const areaHectares = inputs.acres / 2.47105;

    // Target Yield calculations
    const standardYields: Record<string, number> = {
      jowar: 25, maize: 55, cotton: 20, groundnut: 20, bengal_gram: 12,
      sunflower: 18, bajra: 22, wheat: 45, toor_dal: 12, soybean: 20, rice: 60, sugarcane: 600
    };
    const stdYield = standardYields[cropName] || 20;
    const targetYieldScale = (inputs as any).targetYieldScale || 1.0;
    const customTargetYield = targetYieldScale * stdYield;

    // Resolve micronutrients values
    const soilZn = (inputs as any).znDef ? 0.3 : 1.2;
    const soilFe = (inputs as any).feDef ? 4.0 : 8.0;
    const soilMn = (inputs as any).mnDef ? 1.5 : 4.0;
    const soilS  = (inputs as any).sDef  ? 30.0 : 50.0;
    const soilB  = (inputs as any).bDef  ? 0.3 : 1.0;

    const tempVal = (inputs as any).temperature || 28;
    const humVal = (inputs as any).humidity || 60;
    const weatherRes = analyzeWeatherIntelligence(inputs.rainfall, tempVal, humVal, cropName, inputs.season, language);
    setWeatherResult(weatherRes);

    // Recalculate fertilizer optimizer for this crop
    const newFertPlan = fertilizerOptimizer(
      cropName,
      inputs.n,
      inputs.p,
      inputs.k,
      inputs.ph,
      language,
      customTargetYield,
      inputs.rainfall,
      tempVal,
      soilZn, soilFe, soilMn, soilS, soilB
    );

    if (!('error' in newFertPlan)) {
      setSelectedFertPlan(newFertPlan);

      // Recalculate profit for this crop (Pass 1)
      const baseProfit = estimateProfit(
        cropName,
        newFertPlan,
        areaHectares,
        language,
        (inputs as any).district || 'gadag',
        cropResult.top_3_crops.find(c => c.crop === cropName)?.climate_compatibility || 'Good',
        weatherRes.climate_risk,
        (inputs as any).irrigationAvailable !== false,
        (inputs as any).irrigationType || 'electric_pump',
        null
      );

      if (!('error' in baseProfit)) {
        // Run market intelligence on computed base metrics
        const marketResult = analyzeMarketIntelligence(
          cropName,
          (inputs as any).district || 'gadag',
          baseProfit.market_price || 0,
          baseProfit.revenue?.net_profit || 0,
          baseProfit.costs?.total_cost || 0,
          cropResult.top_3_crops.find(c => c.crop === cropName)?.risk_level || 'Moderate',
          inputs.season,
          language
        );

        // Pass 2: market-aware profit estimation
        const newProfit = estimateProfit(
          cropName,
          newFertPlan,
          areaHectares,
          language,
          (inputs as any).district || 'gadag',
          cropResult.top_3_crops.find(c => c.crop === cropName)?.climate_compatibility || 'Good',
          weatherRes.climate_risk,
          (inputs as any).irrigationAvailable !== false,
          (inputs as any).irrigationType || 'electric_pump',
          marketResult
        );

        if (!('error' in newProfit)) {
          setSelectedProfit(newProfit);
        }
      }
    }
  };

  if (!data) return null;

  const { cropResult, fertPlan, profitResult, inputs } = data;

  // ── Display helpers: translate engine-returned English keys without breaking logic ──
  const _rMap: Record<string, Record<string, string>> = {
    High:     { en: 'High',     hi: 'उच्च',   kn: 'ಹೆಚ್ಚು' },
    Moderate: { en: 'Moderate', hi: 'मध्यम',  kn: 'ಮಧ್ಯಮ' },
    Low:      { en: 'Low',      hi: 'कम',     kn: 'ಕಡಿಮೆ' },
  };
  const getRisk = (v: string) => _rMap[v]?.[language] ?? v;

  const _ccmMap: Record<string, Record<string, string>> = {
    'Highly Suitable':    { en: 'Highly Suitable',    hi: 'अत्यधिक उपयुक्त',  kn: 'ಹೆಚ್ಚು ಸೂಕ್ತ' },
    'Moderately Suitable':{ en: 'Moderately Suitable', hi: 'मध्यम उपयुक्त',    kn: 'ಮಧ್ಯಮ ಸೂಕ್ತ' },
    'Climate Risk':       { en: 'Climate Risk',        hi: 'जलवायु जोखिम',     kn: 'ಹವಾಮಾನ ಅಪಾಯ' },
    'Unsuitable':         { en: 'Unsuitable',          hi: 'अनुपयुक्त',         kn: 'ಅಸೂಕ್ತ' },
    'Unknown':            { en: 'Select crop for match score', hi: 'मिलान स्कोर के लिए फसल चुनें', kn: 'ಮ್ಯಾಚ್ ಸ್ಕೋರ್‌ಗಾಗಿ ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡಿ' },
  };
  const getClimateMatch = (v: string) => _ccmMap[v]?.[language] ?? v;

  const _wcMap: Record<string, Record<string, string>> = {
    'Favorable':      { en: 'Favorable',      hi: 'अनुकूल',       kn: 'ಅನುಕೂಲಕರ' },
    'Moderate Stress':{ en: 'Moderate Stress', hi: 'मध्यम तनाव',   kn: 'ಮಧ್ಯಮ ಒತ್ತಡ' },
    'High Risk':      { en: 'High Risk',       hi: 'उच्च जोखिम',   kn: 'ಹೆಚ್ಚಿನ ಅಪಾಯ' },
  };
  const getWeatherCond = (v: string) => _wcMap[v]?.[language] ?? v;

  const _msMap: Record<string, Record<string, string>> = {
    Adequate:  { en: 'Adequate',  hi: 'पर्याप्त', kn: 'ಸಾಕಷ್ಟು' },
    Deficient: { en: 'Deficient', hi: 'कमी',       kn: 'ಕೊರತೆ' },
    Low:       { en: 'Low',       hi: 'कम',        kn: 'ಕಡಿಮೆ' },
  };
  const getMicroStatus = (v: string) => _msMap[v]?.[language] ?? v;
  // ────────────────────────────────────────────────────────────────────────────

  const riskColor = cropResult.risk_level.includes('Low')
    ? 'text-emerald-700 bg-emerald-50/70 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/20 dark:border-emerald-900/50'
    : (cropResult.risk_level.includes('Medium')
      ? 'text-amber-700 bg-amber-50/70 border-amber-200 dark:text-amber-300 dark:bg-amber-950/20 dark:border-amber-900/50'
      : 'text-rose-700 bg-rose-50/70 border-rose-200 dark:text-rose-300 dark:bg-rose-950/20 dark:border-rose-900/50');

  // Use selected profit data or fallback to original
  const displayProfit = selectedProfit || profitResult;
  const displayFert = selectedFertPlan || fertPlan;

  const costPieData = [
    { name: 'Base Land/Seeds', value: displayProfit.costs.base_cost, color: '#1b4332' },
    { name: 'Urea', value: displayProfit.costs.urea_cost, color: '#3b82f6' },
    { name: 'DAP', value: displayProfit.costs.dap_cost, color: '#10b981' },
    { name: 'MOP', value: displayProfit.costs.mop_cost, color: '#f59e0b' }
  ];

  // --- Premium Subsidy Calculations ---
  // standard GOI guidelines: Urea (45kg bag = Rs 266.50, market = Rs 1200), DAP (50kg bag = Rs 1350, market = Rs 3200), MOP (50kg bag = Rs 1700, market = Rs 3000)
  const totalHectares = inputs.acres / 2.47105;
  const ureaBags = Math.ceil((displayFert.Urea * totalHectares) / 45);
  const dapBags = Math.ceil((displayFert.DAP * totalHectares) / 50);
  const mopBags = Math.ceil((displayFert.MOP * totalHectares) / 50);

  const marketUrea = ureaBags * 1200;
  const marketDAP = dapBags * 3200;
  const marketMOP = mopBags * 3000;
  const totalMarketCost = marketUrea + marketDAP + marketMOP;

  const govUrea = ureaBags * 266.50;
  const govDAP = dapBags * 1350;
  const govMOP = mopBags * 1700;
  const totalGovCost = govUrea + govDAP + govMOP;

  const totalSubsidySavings = totalMarketCost - totalGovCost;

  // 1. Resolve micronutrients deficient states from inputs
  const micronutrientsDict = {
    zn_deficient: (inputs as any).znDef || false,
    fe_deficient: (inputs as any).feDef || false,
    mn_deficient: (inputs as any).mnDef || false,
    s_deficient: (inputs as any).sDef || false,
    b_deficient: (inputs as any).bDef || false,
    Zn: (inputs as any).znDef ? 0.3 : 1.2,
    Fe: (inputs as any).feDef ? 4.0 : 8.0,
    Mn: (inputs as any).mnDef ? 1.5 : 4.0,
    S: (inputs as any).sDef ? 30.0 : 50.0,
    B: (inputs as any).bDef ? 0.3 : 1.0
  };

  // 2. Resolve economic data values from displayProfit
  const economicDataDict = {
    market_price: displayProfit.market_price || 0,
    msp_price: (displayProfit as any).msp_value || 0,
    volatility: (displayProfit as any).market_volatility || 0,
    demand: (displayProfit as any).demand_stability || 0,
    expected_profit: displayProfit.revenue?.net_profit || 0,
    production_cost: displayProfit.costs?.total_cost || 0,
    district: (inputs as any).district || 'Gadag',
    risk_level: cropResult.risk_level || 'Moderate'
  };

  // 3. Generate the 8-category Advisories Report (now with climate intelligence)
  const advisories = generateAdvisories(
    inputs.n,
    inputs.p,
    inputs.k,
    inputs.ph,
    inputs.rainfall,
    (inputs as any).temperature || 28,
    (inputs as any).humidity || 60,
    inputs.season,
    inputs.soilType,
    selectedCrop,
    micronutrientsDict,
    economicDataDict,
    language,
    weatherResult
  );

  // 4. Resolve the candidate matching selectedCrop
  const selectedCandidate = cropResult.top_3_crops.find(c => c.crop === selectedCrop);
  const selectedSuitabilityScore = selectedCandidate ? selectedCandidate.confidence : cropResult.confidence;

  // 5. Run Decision Score Engine on candidates
  const candidates = (cropResult.top_3_crops || []).map((item: any) => ({
    crop: item.crop,
    soil_score: Math.max(10, 100 - (item.deficit * 0.4 + item.ph_penalty)),
    climate_score: Math.max(10, 100 - (item.climate_penalty * 2.0)),
    profit_score: 70,
    risk_score: Math.min(95, item.deficit * 0.3 + item.ph_penalty),
    sustainability_score: 60,
    district_priority: item.district_priority_bonus || 0
  }));
  
  const decisionReport = selectCrop(
    candidates,
    (inputs as any).irrigationAvailable !== false,
    (inputs as any).district || 'gadag'
  );

  let selectedDecisionScore = 0;
  if (decisionReport && !('error' in decisionReport)) {
    if (decisionReport.selected_crop === selectedCrop) {
      selectedDecisionScore = decisionReport.final_score;
    } else {
      const match = decisionReport.alternative_crops.find(ac => ac.crop === selectedCrop);
      selectedDecisionScore = match ? match.final_score : 0;
    }
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex-1 bg-background text-foreground transition-colors duration-300 py-16">

      {/* Dynamic Printing Stylesheet to isolate the Soil Health Card during printing */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-soil-card, .printable-soil-card * {
            visibility: visible;
          }
          .printable-soil-card {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: 2px solid #1b4332 !important;
            padding: 24px !important;
            background: #ffffff !important;
            color: #0c1a10 !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
        /* Hide scrollbar for Chrome, Safari and Opera */
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        /* Hide scrollbar for IE, Edge and Firefox */
        .hide-scrollbar {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>

      <div className="container mx-auto px-4 md:px-6 max-w-4xl space-y-12">

        {/* Navigation Actions */}
        <div className="flex justify-between items-center no-print">
          <button
            onClick={() => setLocation('/advice')}
            className="flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('recalibrateInputs')}</span>
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowKvkModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{language === 'kn' ? 'ಕೆ.ವಿ.ಕೆ. ಮಾನದಂಡ ಕಾರ್ಡ್' : 'KVK Benchmark Card'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('printSoilCard')}</span>
            </button>

            <button
              onClick={() => setLocation('/advice')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-card border border-border rounded-lg text-xs font-semibold hover:border-emerald-700/30 text-foreground transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{t('runNewQuery')}</span>
            </button>
          </div>
        </div>

        {/* Results Header */}
        <div className="text-center space-y-2 no-print">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-700/25 bg-emerald-50/50 dark:bg-emerald-950/20 text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <Award className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>{t('nicCertified')}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-black text-foreground">
            {t('resultsTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t('resultsSubtitle')}
          </p>
        </div>

        {/* ============================================================== */}
        {/* ⚠️ CRITICAL AGRI-INTELLIGENCE ALERTS BANNER                    */}
        {/* ============================================================== */}
        {advisories.priority_actions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl border border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/20 space-y-2 no-print"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base">⚠️</span>
              <h4 className="text-xs font-black uppercase text-rose-700 dark:text-rose-400 tracking-widest">
                {t('priorityAlertsTitle')}
              </h4>
              <span className="ml-auto px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-900/30 text-[9px] font-bold text-rose-700 dark:text-rose-400">
                {advisories.priority_actions.length} Alert{advisories.priority_actions.length > 1 ? 's' : ''}
              </span>
            </div>
            <ul className="space-y-1.5">
              {advisories.priority_actions.map((alert, idx) => (
                <li key={idx} className={`text-[11px] font-medium leading-snug px-3 py-2 rounded-lg border ${
                  alert.includes('[CRITICAL]')
                    ? 'text-rose-800 dark:text-rose-300 bg-rose-100/70 dark:bg-rose-900/20 border-rose-300/50 dark:border-rose-800/30'
                    : 'text-amber-800 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-900/10 border-amber-300/40 dark:border-amber-800/25'
                }`}>
                  {alert}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* ============================================================== */}
        {/* OFFICIAL DIGITAL SOIL HEALTH CARD (PRINTABLE & HIGH-FIDELITY) */}
        {/* ============================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="printable-soil-card p-6 md:p-8 rounded-2xl border-4 border-double border-emerald-800/40 bg-card dark:border-emerald-600/30 dark:bg-gradient-to-br dark:from-[#0d271e]/40 dark:to-card shadow-lg space-y-6 relative overflow-hidden"
        >
          {/* Subtle emblem watermark */}
          <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-64 h-64 bg-emerald-700/5 dark:bg-emerald-400/5 rounded-full blur-3xl pointer-events-none"></div>

          {/* Card Top Branding */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-emerald-800/20 pb-6">
            <div className="flex items-center gap-3 text-center sm:text-left">
              {/* Emblem Logo */}
              <div className="shrink-0 flex items-center justify-center">
                <svg className="w-12 h-12 text-emerald-800 dark:text-emerald-400" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="50" cy="50" r="45" stroke="#d4af37" strokeWidth="2.5" fill="none" />
                  <circle cx="50" cy="50" r="41" stroke="#d4af37" strokeWidth="1" strokeDasharray="3 3" fill="none" />
                  <path d="M50 20C58 20 65 24 68 30C68 45 62 65 50 78C38 65 32 45 32 30C35 24 42 20 50 20Z" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="2" />
                  <path d="M50 32C50 32 47 42 42 45C38 47 38 52 42 54C47 56 50 64 50 64C50 64 53 56 58 54C62 52 62 47 58 45C53 42 50 32 50 32Z" fill="#d4af37" />
                  <circle cx="50" cy="48" r="4" fill="currentColor" />
                  <path d="M25 65C28 55 33 48 38 45M75 65C72 55 67 48 62 45" stroke="#d4af37" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-[#d4af37] dark:text-amber-500 uppercase tracking-widest leading-none">
                  {t('shcGovIndia')}
                </span>
                <span className="text-[11px] font-extrabold text-foreground tracking-wide mt-0.5 uppercase leading-none">
                  {t('govName')} • {t('deptName')}
                </span>
                <h3 className="font-serif text-xl font-black text-emerald-800 dark:text-emerald-400 mt-1 leading-none">
                  {t('shcTitle')} / ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್
                </h3>
              </div>
            </div>

            {/* Reference & Badge */}
            <div className="text-center sm:text-right flex flex-col items-center sm:items-end gap-1 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/55 uppercase tracking-wide">
                {t('nicVerifiedModel')}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground mt-1">
                Ref: SHC-GADAG-{inputs.season.toUpperCase()}-{shcRefSuffix}
              </span>
            </div>
          </div>

          {/* Card Info Fields Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-background/50 border border-border text-xs">
            <div className="space-y-0.5">
              <p className="text-[9px] uppercase font-bold text-muted-foreground">District / ಜಿಲ್ಲೆ</p>
              <p className="font-bold text-foreground">Gadag (ಗದಗ)</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[9px] uppercase font-bold text-muted-foreground">Season / ಋತು</p>
              <p className="font-bold text-foreground capitalize">{inputs.season}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[9px] uppercase font-bold text-muted-foreground">Soil Type / ಮಣ್ಣು</p>
              <p className="font-bold text-foreground capitalize">{inputs.soilType}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[9px] uppercase font-bold text-muted-foreground">Land Size / ವಿಸ್ತೀರ್ಣ</p>
              <p className="font-bold text-foreground">{inputs.acres} Acres</p>
            </div>
          </div>

          {/* Color-Coded Nutrient Gauges Row */}
          {(() => {
            const actualNAcre = inputs.n_acre ?? Math.round(inputs.n / 2.47105);
            const actualPAcre = inputs.p_acre ?? Math.round(inputs.p / 2.47105);
            const actualKAcre = inputs.k_acre ?? Math.round(inputs.k / 2.47105);

            const nKvk = getKvkNitrogenStatus(actualNAcre);
            const pKvk = getKvkPhosphorusStatus(actualPAcre);
            const kKvk = getKvkPotassiumStatus(actualKAcre);
            const phKvk = getKvkPhStatus(inputs.ph);

            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-400 tracking-wider flex items-center gap-1">
                    <Leaf className="w-3.5 h-3.5 shrink-0" />
                    1. Soil Chemistry Diagnostics / ರಾಸಾಯನಿಕ ಮಾಪನಗಳು
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowKvkModal(true)}
                    className="no-print flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 cursor-pointer transition-all"
                  >
                    <FileText className="w-3 h-3" />
                    <span>ICAR - KVK Hulkoti Standard (Gadag)</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                  {/* Nitrogen Dial */}
                  <div className="p-4 rounded-xl border border-border bg-background text-center flex flex-col justify-between space-y-2 card-hover">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Nitrogen (N)</span>
                      <span className={`px-1.5 py-0.2 rounded text-[8px] font-black border ${nKvk.bgClass} ${nKvk.textClass} ${nKvk.borderClass}`}>
                        {language === 'kn' ? nKvk.badgeKn : nKvk.badgeEn}
                      </span>
                    </div>
                    <div className="relative inline-flex items-center justify-center mx-auto my-2">
                      <svg className="w-18 h-18 transform -rotate-90">
                        <circle cx="36" cy="36" r="30" className="stroke-slate-100 dark:stroke-emerald-950/40 fill-none" strokeWidth="6" />
                        <circle cx="36" cy="36" r="30" className="stroke-emerald-500 fill-none" strokeWidth="6" strokeDasharray="188" strokeDashoffset={188 - (188 * Math.min(100, (actualNAcre / 250) * 100)) / 100} strokeLinecap="round" />
                      </svg>
                      <span className="absolute text-sm font-black text-foreground font-mono">{actualNAcre}</span>
                    </div>
                    <span className="text-[9px] font-extrabold uppercase text-emerald-600 dark:text-emerald-400">
                      kg/acre • {nKvk.level.toUpperCase()}
                    </span>
                  </div>

                  {/* Phosphorus Dial */}
                  <div className="p-4 rounded-xl border border-border bg-background text-center flex flex-col justify-between space-y-2 card-hover">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Phosphorus (P)</span>
                      <span className={`px-1.5 py-0.2 rounded text-[8px] font-black border ${pKvk.bgClass} ${pKvk.textClass} ${pKvk.borderClass}`}>
                        {language === 'kn' ? pKvk.badgeKn : pKvk.badgeEn}
                      </span>
                    </div>
                    <div className="relative inline-flex items-center justify-center mx-auto my-2">
                      <svg className="w-18 h-18 transform -rotate-90">
                        <circle cx="36" cy="36" r="30" className="stroke-slate-100 dark:stroke-emerald-950/40 fill-none" strokeWidth="6" />
                        <circle cx="36" cy="36" r="30" className="stroke-emerald-500 fill-none" strokeWidth="6" strokeDasharray="188" strokeDashoffset={188 - (188 * Math.min(100, (actualPAcre / 30) * 100)) / 100} strokeLinecap="round" />
                      </svg>
                      <span className="absolute text-sm font-black text-foreground font-mono">{actualPAcre}</span>
                    </div>
                    <span className="text-[9px] font-extrabold uppercase text-emerald-600 dark:text-emerald-400">
                      kg/acre • {pKvk.level.toUpperCase()}
                    </span>
                  </div>

                  {/* Potassium Dial */}
                  <div className="p-4 rounded-xl border border-border bg-background text-center flex flex-col justify-between space-y-2 card-hover">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Potassium (K)</span>
                      <span className={`px-1.5 py-0.2 rounded text-[8px] font-black border ${kKvk.bgClass} ${kKvk.textClass} ${kKvk.borderClass}`}>
                        {language === 'kn' ? kKvk.badgeKn : kKvk.badgeEn}
                      </span>
                    </div>
                    <div className="relative inline-flex items-center justify-center mx-auto my-2">
                      <svg className="w-18 h-18 transform -rotate-90">
                        <circle cx="36" cy="36" r="30" className="stroke-slate-100 dark:stroke-emerald-950/40 fill-none" strokeWidth="6" />
                        <circle cx="36" cy="36" r="30" className="stroke-amber-500 fill-none" strokeWidth="6" strokeDasharray="188" strokeDashoffset={188 - (188 * Math.min(100, (actualKAcre / 200) * 100)) / 100} strokeLinecap="round" />
                      </svg>
                      <span className="absolute text-sm font-black text-foreground font-mono">{actualKAcre}</span>
                    </div>
                    <span className="text-[9px] font-extrabold uppercase text-amber-600 dark:text-amber-400">
                      kg/acre • {kKvk.level.toUpperCase()}
                    </span>
                  </div>

                  {/* pH Dial */}
                  <div className="p-4 rounded-xl border border-border bg-background text-center flex flex-col justify-between space-y-2 card-hover">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Soil pH Value</span>
                      <span className={`px-1.5 py-0.2 rounded text-[8px] font-black border ${phKvk.bgClass} ${phKvk.textClass} ${phKvk.borderClass}`}>
                        {language === 'kn' ? phKvk.badgeKn : phKvk.badgeEn}
                      </span>
                    </div>
                    <div className="relative inline-flex items-center justify-center mx-auto my-2">
                      <svg className="w-18 h-18 transform -rotate-90">
                        <circle cx="36" cy="36" r="30" className="stroke-slate-100 dark:stroke-emerald-950/40 fill-none" strokeWidth="6" />
                        <circle cx="36" cy="36" r="30" className="stroke-blue-500 fill-none" strokeWidth="6" strokeDasharray="188" strokeDashoffset={188 - (188 * (inputs.ph / 14) * 100) / 100} strokeLinecap="round" />
                      </svg>
                      <span className="absolute text-sm font-black text-foreground font-mono">{inputs.ph.toFixed(1)}</span>
                    </div>
                    <span className="text-[9px] font-extrabold uppercase text-blue-600 dark:text-blue-400">
                      {language === 'kn' ? phKvk.badgeKn : phKvk.badgeEn}
                    </span>
                  </div>

                </div>
              </div>
            );
          })()}

          {/* Primary & Alternative Predictions */}
          <div className="space-y-3 pt-2">
            <h4 className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-400 tracking-wider flex items-center gap-1">
              <Award className="w-3.5 h-3.5 shrink-0" />
              2. Target Recommendation & Suitability / ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆ
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

              <div className="sm:col-span-2 p-5 rounded-xl border border-emerald-800/10 dark:border-emerald-600/25 bg-[#1b4332]/5 dark:bg-emerald-950/10 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">Active Selection / ಆಯ್ಕೆ ಮಾಡಿದ ಬೆಳೆ</p>
                    <h4 className="text-3xl font-serif font-black text-foreground uppercase tracking-wide mt-1">
                      {getLocalizedCropName(selectedCrop, language)}
                    </h4>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('agronomicConfidenceLabel')}</p>
                    <p className="text-xl font-mono font-black text-emerald-700 dark:text-emerald-400 mt-1">{selectedSuitabilityScore}%</p>
                  </div>
                </div>

                {/* Dual-Layer Suitability vs Decision Score Metrics */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-emerald-800/10 dark:border-emerald-600/25">
                  <div className="p-2.5 rounded bg-background/50 border border-emerald-500/10 flex flex-col justify-between">
                    <span className="text-[8px] font-bold uppercase text-muted-foreground">{t('agronomicSuitabilityLabel')}</span>
                    <div className="flex items-baseline gap-0.5 mt-1">
                      <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
                        {(selectedSuitabilityScore / 10).toFixed(1)}
                      </span>
                      <span className="text-[10px] text-muted-foreground">/10</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-background/50 border border-emerald-500/10 flex flex-col justify-between">
                    <span className="text-[8px] font-bold uppercase text-muted-foreground">{t('decisionEngineScoreLabel')}</span>
                    <div className="flex items-baseline gap-0.5 mt-1">
                      <span className="text-lg font-black text-[#00f2fe] font-mono">
                        {selectedDecisionScore.toFixed(1)}
                      </span>
                      <span className="text-[10px] text-muted-foreground">/100</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`p-5 rounded-xl border ${
                selectedCrop === cropResult.recommended_crop ? riskColor : 
                selectedCandidate?.risk_level === 'High Risk' ? 'text-rose-700 bg-rose-50/70 border-rose-200 dark:text-rose-300 dark:bg-rose-950/20 dark:border-rose-900/50' :
                selectedCandidate?.risk_level === 'Medium Risk' ? 'text-amber-700 bg-amber-50/70 border-amber-200 dark:text-amber-300 dark:bg-amber-950/20 dark:border-amber-900/50' :
                'text-emerald-700 bg-emerald-50/70 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/20 dark:border-emerald-900/50'
              } flex flex-col justify-between`}>
                <div>
                  <p className="text-[9px] uppercase font-bold opacity-75">{t('systemRisk')}</p>
                  <h4 className="text-base font-extrabold mt-0.5 uppercase tracking-wide">
                    {selectedCandidate ? selectedCandidate.risk_level : cropResult.risk_level}
                  </h4>
                </div>
                <p className="text-[10px] opacity-80 mt-2">
                  Suitability: {selectedCandidate ? selectedCandidate.suitability_tag : cropResult.suitability_tag}
                </p>
              </div>

            </div>

            {/* Top 3 Alternative Crops - CLICKABLE */}
            <div className="mt-6 pt-6 border-t border-emerald-800/10 dark:border-emerald-600/25">
              <p className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-400 mb-4 tracking-wider">
                {t('top3CropsTitle')}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {cropResult.top_3_crops.map((crop, index) => (
                  <div
                    key={index}
                    onClick={() => handleSelectCrop(crop.crop)}
                    className={`p-4 rounded-lg border-2 transition-all cursor-pointer hover:shadow-lg ${selectedCrop === crop.crop
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 shadow-lg scale-105'
                        : index === 0
                          ? 'border-emerald-600/50 bg-emerald-50 dark:bg-emerald-950/30 shadow-md hover:border-emerald-600'
                          : 'border-border bg-card/50 hover:border-emerald-600/50'
                      }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className={`inline-block px-2 py-1 rounded text-[9px] font-bold ${selectedCrop === crop.crop
                            ? 'bg-emerald-600 text-white'
                            : index === 0
                              ? 'bg-emerald-600 text-white'
                              : 'bg-muted text-muted-foreground'
                          }`}>
                          #{index + 1} {selectedCrop === crop.crop ? '✓' : ''}
                        </span>
                        <h5 className="text-lg font-black uppercase mt-2 text-foreground">
                          {getLocalizedCropName(crop.crop, language)}
                        </h5>
                      </div>
                    </div>

                    <div className="space-y-2 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('confidenceLabel')}:</span>
                        <span className="font-bold text-foreground">{crop.confidence}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('suitabilityLabel')}:</span>
                        <span className="font-bold text-foreground">{crop.suitability_tag}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('riskLevelLabel')}:</span>
                        <span className={`font-bold ${crop.risk_level === 'High Risk' ? 'text-red-600' :
                            crop.risk_level === 'Medium Risk' ? 'text-yellow-600' :
                              'text-green-600'
                          }`}>
                          {crop.risk_level}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('npkDeficitLabel')}:</span>
                        <span className="font-bold text-foreground">{Math.round(crop.deficit / 2.47105)} kg/acre</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('scoreLabel')}:</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {crop.adjusted_score.toFixed(1)}
                        </span>
                      </div>
                      {/* Climate Intelligence Fields */}
                      {crop.crop_climate_match && crop.crop_climate_match !== 'Unknown' && (
                        <div className="flex justify-between items-center pt-1 border-t border-border/50">
                          <span className="text-muted-foreground">{t('climateMatchLabel')}:</span>
                          <span className={`font-bold text-[10px] px-1.5 py-0.5 rounded ${
                            crop.crop_climate_match === 'Highly Suitable'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : crop.crop_climate_match === 'Moderately Suitable'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                          }`}>
                            {getClimateMatch(crop.crop_climate_match)}
                          </span>
                        </div>
                      )}
                      {weatherResult && (
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('weatherScoreLabel')}:</span>
                          <span className={`font-bold font-mono ${
                            weatherResult.weather_score >= 75 ? 'text-emerald-600 dark:text-emerald-400' :
                            weatherResult.weather_score >= 50 ? 'text-amber-600 dark:text-amber-400' :
                            'text-rose-600 dark:text-rose-400'
                          }`}>{weatherResult.weather_score}/100</span>
                        </div>
                      )}
                      {weatherResult && (
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">{t('climateRiskLabel')}:</span>
                          <span className={`font-bold ${
                            weatherResult.climate_risk === 'High' ? 'text-rose-600 dark:text-rose-400' :
                            weatherResult.climate_risk === 'Moderate' ? 'text-amber-600 dark:text-amber-400' :
                            'text-emerald-600 dark:text-emerald-400'
                          }`}>{getRisk(weatherResult.climate_risk)} Risk</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Print Signoff area (styled specifically for the print version) */}
          <div className="hidden sm:flex border-t border-dashed border-emerald-800/15 pt-6 justify-between text-[10px] text-muted-foreground">
            <span>Soil Card issued automatically based on agricultural telemetry models.</span>
            <span className="font-bold uppercase tracking-wider text-emerald-800/80 dark:text-emerald-400/80">Department of Agriculture, Gadag</span>
          </div>

        </motion.div>

        {/* Phase 1: Telemetry Diagnostics (Informational cards under the main SHC) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 no-print"
        >
          <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-[10px] text-primary">{t('phase1')}</span>
            {t('telemetryTitle')}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('phStatus')}</p>
                <h4 className="text-base font-bold mt-1 text-foreground">
                  {inputs.ph >= 5.5 && inputs.ph <= 8.0 ? t('optimalNeutralZoneLabel') : t('correctionRequiredLabel')}
                </h4>
              </div>
              <p className="text-[11px] text-muted-foreground mt-4">pH chemistry reading of <strong>{inputs.ph.toFixed(1)}</strong> pH.</p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('climateRadarFitLabel')}</p>
                <h4 className="text-base font-bold mt-1 text-[#00f2fe] dark:text-[#00f2fe]">
                  {cropResult.crop_climate_match || cropResult.climate_compatibility || 'Excellent'}
                </h4>
              </div>
                <div className="text-[10px] text-muted-foreground mt-2 space-y-1">
                <div>• {t('climateMatchLabel')}: <strong>{getClimateMatch(cropResult.crop_climate_match || 'Unknown')}</strong></div>
                <div>• {t('weatherScoreLabel')}: <strong className="text-emerald-500 font-mono">{(cropResult.weather_score || 85)}/100</strong></div>
                <div>• {t('climateRiskLabel')}: <span className={(cropResult.climate_risk || 'Low') === 'High' ? 'text-rose-500 font-bold' : (cropResult.climate_risk || 'Low') === 'Moderate' ? 'text-amber-500 font-bold' : 'text-emerald-500 font-bold'}>{getRisk(cropResult.climate_risk || 'Low')} Risk</span></div>
              </div>
              <p className="text-[10.5px] text-muted-foreground mt-3">Based on {(inputs as any).temperature || 28}°C and {(inputs as any).humidity || 60}% humidity.</p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('soilMicronutrientsLabel')}</p>
                <h4 className={`text-base font-bold mt-1 ${
                  Object.values(displayFert.micronutrient_plan || {}).some((d: any) => d.status !== 'Adequate')
                    ? 'text-amber-500'
                    : 'text-emerald-500'
                }`}>
                  {Object.values(displayFert.micronutrient_plan || {}).some((d: any) => d.status !== 'Adequate')
                    ? t('deficiencyDetectedLabel')
                    : t('optimalLevelsLabel')
                  }
                </h4>
              </div>
              <p className="text-[11px] text-muted-foreground mt-4">
                {Object.entries(displayFert.micronutrient_plan || {})
                  .filter(([_, d]: any) => d.status !== 'Adequate')
                  .map(([name]) => name).join(', ') 
                  ? `Deficiencies: ${Object.entries(displayFert.micronutrient_plan || {})
                      .filter(([_, d]: any) => d.status !== 'Adequate')
                      .map(([name]) => name).join(', ')} alerts active.`
                  : 'All tested micro-nutrients are at healthy levels.'}
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('baseDeficit')}</p>
                <h4 className="text-base font-bold mt-1 text-foreground">
                  {Math.round((cropResult.top_3_crops[0]?.deficit || 0) / 2.47105)} kg/acre
                </h4>
              </div>
              <p className="text-[11px] text-muted-foreground mt-4">Total initial NPK deficits before split planning.</p>
            </div>
          </div>
        </motion.div>

        {/* ============================================================== */}
        {/* Phase 2: Weather Intelligence & Climate Risk Analysis            */}
        {/* ============================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 no-print"
        >
          <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-[10px] text-primary">{t('phase2')}</span>
            {t('weatherIntelTitle')}
          </h3>

          {weatherResult ? (
            <div className="space-y-4">

              {/* Weather Score Gauge + 6 Risk Indicator Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                {/* Agro-Climate Score Gauge */}
                <div className="p-6 rounded-xl border border-border bg-card flex flex-col items-center justify-center text-center space-y-3 card-hover">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground">Agro-Climate Score</p>
                  <div className="relative w-28 h-28">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" className="stroke-slate-100 dark:stroke-slate-800 fill-none" strokeWidth="10" />
                      <circle
                        cx="50" cy="50" r="40"
                        className={`fill-none ${
                          weatherResult.weather_score >= 75 ? 'stroke-emerald-500' :
                          weatherResult.weather_score >= 50 ? 'stroke-amber-500' : 'stroke-rose-500'
                        }`}
                        strokeWidth="10"
                        strokeDasharray="251"
                        strokeDashoffset={251 - (251 * weatherResult.weather_score) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={`text-2xl font-black font-mono ${
                        weatherResult.weather_score >= 75 ? 'text-emerald-600 dark:text-emerald-400' :
                        weatherResult.weather_score >= 50 ? 'text-amber-600 dark:text-amber-400' :
                        'text-rose-600 dark:text-rose-400'
                      }`}>
                        {weatherResult.weather_score}
                      </span>
                      <span className="text-[9px] font-bold text-muted-foreground">/100</span>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    weatherResult.weather_score >= 75
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                      : weatherResult.weather_score >= 50
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300'
                  }`}>
                    {getWeatherCond(weatherResult.weather_condition)}
                  </span>
                </div>

                {/* 6 Risk Indicator Cards */}
                <div className="sm:col-span-2 grid grid-cols-3 gap-3">
                  {[
                    { labelKey: 'droughtRiskLabel',      value: weatherResult.drought_risk,      icon: '🏜️' },
                    { labelKey: 'floodRiskLabel',         value: weatherResult.flood_risk,         icon: '🌊' },
                    { labelKey: 'heatStressLabel',        value: weatherResult.heat_stress,        icon: '🌡️' },
                    { labelKey: 'coldStressLabel',        value: weatherResult.cold_stress,        icon: '❄️' },
                    { labelKey: 'fungalRiskLabel',        value: weatherResult.fungal_risk,        icon: '🍄' },
                    { labelKey: 'pestProbabilityLabel',   value: weatherResult.pest_probability,   icon: '🐛' },
                  ].map(({ labelKey, value, icon }) => (
                    <div key={labelKey} className={`p-3.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 card-hover transition-all ${
                      value === 'High'
                        ? 'border-rose-500/40 bg-rose-50/60 dark:bg-rose-950/15'
                        : value === 'Moderate'
                          ? 'border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/15'
                          : 'border-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-950/10'
                    }`}>
                      <span className="text-xl">{icon}</span>
                      <span className={`text-[10px] font-black uppercase tracking-wider ${
                        value === 'High'     ? 'text-rose-700 dark:text-rose-400' :
                        value === 'Moderate' ? 'text-amber-700 dark:text-amber-400' :
                                              'text-emerald-700 dark:text-emerald-400'
                      }`}>{getRisk(value)}</span>
                      <span className="text-[8px] text-muted-foreground leading-tight text-center">{t(labelKey as any)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Overall Climate Risk Banner + Crop-Climate Match */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className={`p-4 rounded-xl border flex items-center gap-4 card-hover ${
                  weatherResult.climate_risk === 'High'
                    ? 'border-rose-500/30 bg-rose-50/60 dark:bg-rose-950/15'
                    : weatherResult.climate_risk === 'Moderate'
                      ? 'border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/15'
                      : 'border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/15'
                }`}>
                  <span className="text-3xl shrink-0">
                    {weatherResult.climate_risk === 'High' ? '⚠️' : weatherResult.climate_risk === 'Moderate' ? '⚡' : '✅'}
                  </span>
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('overallClimateRiskLabel')}</p>
                    <h5 className={`text-lg font-black uppercase mt-0.5 ${
                      weatherResult.climate_risk === 'High'     ? 'text-rose-700 dark:text-rose-400' :
                      weatherResult.climate_risk === 'Moderate' ? 'text-amber-700 dark:text-amber-400' :
                                                                  'text-emerald-700 dark:text-emerald-400'
                    }`}>{getRisk(weatherResult.climate_risk)} {t('riskLevelLabel')}</h5>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Composite of drought + flood + heat + humidity vectors.</p>
                  </div>
                </div>

                <div className={`p-4 rounded-xl border flex items-center gap-4 card-hover ${
                  weatherResult.crop_climate_match === 'Highly Suitable'
                    ? 'border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/15'
                    : weatherResult.crop_climate_match === 'Moderately Suitable'
                      ? 'border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/15'
                      : 'border-border bg-card'
                }`}>
                  <span className="text-3xl shrink-0">🌾</span>
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('cropClimateMatchLabel')}</p>
                    <h5 className={`text-lg font-black mt-0.5 ${
                      weatherResult.crop_climate_match === 'Highly Suitable'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : weatherResult.crop_climate_match === 'Moderately Suitable'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-foreground'
                    }`}>
                      {getClimateMatch(weatherResult.crop_climate_match)}
                    </h5>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      For {getLocalizedCropName(selectedCrop, language)} under current climate.
                    </p>
                  </div>
                </div>
              </div>

              {/* Weather Advisories + Field Action Protocol */}
              {(weatherResult.weather_advisory.length > 0 || weatherResult.recommended_actions.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {weatherResult.weather_advisory.length > 0 && (
                    <div className="p-4 rounded-xl border border-sky-500/25 bg-sky-50/40 dark:bg-sky-950/10 space-y-2.5">
                      <p className="text-[10px] font-black uppercase text-sky-700 dark:text-sky-400 tracking-wider">
                        {t('weatherDiagnosticsLabel')}
                      </p>
                      <ul className="space-y-2">
                        {weatherResult.weather_advisory.map((adv, i) => (
                          <li key={i} className="text-[11px] text-foreground leading-relaxed flex gap-2 items-start">
                            <span className="text-sky-500 font-bold shrink-0 mt-0.5">•</span>
                            <span>{adv}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {weatherResult.recommended_actions.length > 0 && (
                    <div className="p-4 rounded-xl border border-emerald-500/25 bg-emerald-50/40 dark:bg-emerald-950/10 space-y-2.5">
                      <p className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider">
                        {t('fieldActionProtocolLabel')}
                      </p>
                      <ul className="space-y-2">
                        {weatherResult.recommended_actions.map((act, i) => (
                          <li key={i} className="text-[11px] text-foreground leading-relaxed flex gap-2 items-start">
                            <span className="text-emerald-600 font-bold shrink-0 mt-0.5">→</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

            </div>
          ) : (
            <div className="p-6 rounded-xl border border-border bg-card text-center">
              <p className="text-xs text-muted-foreground">Weather analysis will appear here. Enter temperature and humidity in the form for full climate intelligence.</p>
            </div>
          )}
        </motion.div>

        {/* Phase 3: Precision Fertilizer Optimization */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4 no-print"
        >
          <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-[10px] text-primary">{t('phase3')}</span>
            {t('fertilizerOptTitle')}
          </h3>

          {/* UAS Dharwad Ground-Truth Summary Banner */}
          <div className="p-4 rounded-xl border border-emerald-600/30 bg-emerald-50/50 dark:bg-emerald-950/20 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-400">Selected Crop</p>
              <h4 className="text-lg font-black uppercase text-foreground mt-0.5">
                {getLocalizedCropName(selectedCrop, language)}
              </h4>
              <p className="text-[10px] text-muted-foreground mt-1">
                Source: {displayFert.source || 'UAS Dharwad PoP 2023'}
              </p>
            </div>

            <div className="border-t md:border-t-0 md:border-l border-emerald-800/10 dark:border-emerald-700/20 md:pl-4">
              <p className="text-[10px] uppercase font-bold text-muted-foreground">Official RDF (kg/acre)</p>
              <div className="flex gap-3 mt-1 text-xs font-bold text-foreground">
                <div>N: <span className="text-blue-600 dark:text-blue-400">{displayFert.rdf?.n_kg_acre ?? Math.round(displayFert.Urea * 0.46 / 2.47105)}</span></div>
                <div>P: <span className="text-emerald-600 dark:text-emerald-400">{displayFert.rdf?.p_kg_acre ?? Math.round(displayFert.DAP * 0.46 / 2.47105)}</span></div>
                <div>K: <span className="text-amber-600 dark:text-amber-400">{displayFert.rdf?.k_kg_acre ?? Math.round(displayFert.MOP * 0.60 / 2.47105)}</span></div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                Soil Status: N ({displayFert.soil_status?.n || 'MED'}), P ({displayFert.soil_status?.p || 'MED'}), K ({displayFert.soil_status?.k || 'MED'})
              </p>
            </div>

            <div className="border-t md:border-t-0 md:border-l border-emerald-800/10 dark:border-emerald-700/20 md:pl-4">
              <p className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-400">Recommended Fertilizer Bags ({inputs.acres} Acres)</p>
              <div className="grid grid-cols-3 gap-2 mt-1 text-center">
                <div className="bg-blue-50 dark:bg-blue-950/40 p-1.5 rounded border border-blue-200 dark:border-blue-900/50">
                  <div className="text-sm font-black text-blue-700 dark:text-blue-300">{displayFert.fertilizer_products?.urea_bags ?? ureaBags}</div>
                  <div className="text-[9px] font-semibold text-muted-foreground">Urea (45kg)</div>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-950/40 p-1.5 rounded border border-emerald-200 dark:border-emerald-900/50">
                  <div className="text-sm font-black text-emerald-700 dark:text-emerald-300">{displayFert.fertilizer_products?.dap_bags ?? dapBags}</div>
                  <div className="text-[9px] font-semibold text-muted-foreground">DAP (50kg)</div>
                </div>
                <div className="bg-amber-50 dark:bg-amber-950/40 p-1.5 rounded border border-amber-200 dark:border-amber-900/50">
                  <div className="text-sm font-black text-amber-700 dark:text-amber-300">{displayFert.fertilizer_products?.mop_bags ?? mopBags}</div>
                  <div className="text-[9px] font-semibold text-muted-foreground">MOP (50kg)</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Advisory breakdown */}
            <div className="p-6 rounded-xl border border-border bg-card space-y-4 flex flex-col justify-between card-hover">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase text-muted-foreground">{t('advisoryTitle')}</p>
                <h4 className="text-base font-extrabold text-foreground">{displayFert.Severity_Level}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{displayFert.Reason}</p>
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">{t('timingTitle')}</p>
                <p className="text-xs text-[#d4af37] dark:text-amber-500 font-bold">{displayFert.Timing_Advice}</p>
              </div>
            </div>

            {/* Recharts Bar Chart */}
            <div className="p-6 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <h4 className="text-xs font-bold uppercase text-muted-foreground mb-4">{t('dosageTitle')} (kg/acre)</h4>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Urea', amount: Math.round(displayFert.Urea / 2.47105), color: '#3b82f6' },
                    { name: 'DAP', amount: Math.round(displayFert.DAP / 2.47105), color: '#10b981' },
                    { name: 'MOP', amount: Math.round(displayFert.MOP / 2.47105), color: '#f59e0b' }
                  ]}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <RechartsTooltip cursor={false} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--foreground)' }} />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                      {
                        [
                          { color: '#3b82f6' },
                          { color: '#10b981' },
                          { color: '#f59e0b' }
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))
                      }
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* New Advanced Fertilizer Optimizations (Cheapest P-Source, Leaching Risks) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('pSourceOptLabel')}</p>
                <h5 className="text-sm font-black text-foreground mt-1">
                  Recommended Phosphorus: <span className="text-emerald-700 dark:text-emerald-400 font-bold">{displayFert.recommended_p_source}</span>
                </h5>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed text-[11px]">
                  Comparing unit costs for Phosphorus delivery: Single Super Phosphate (SSP) is selected where it delivers cheaper P per unit compared to DAP.
                </p>
              </div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-4">
                {displayFert.cost_saving_rs > 0 ? `✓ Optimized phosphorus selection saves ₹${Math.round(displayFert.cost_saving_rs / 2.47105)}/acre!` : 'P-Source is cost-optimized.'}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('nutrientEfficiencyLabel')}</p>
                <div className="grid grid-cols-2 gap-2 mt-2 text-xs font-bold text-foreground">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase block font-semibold">{t('expectedNUptakeLabel')}</span>
                    <span>{displayFert.efficiency?.nue_nitrogen || 50}% NUE</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase block font-semibold">{t('leachingRiskLabel')}</span>
                    <span className={displayFert.nutrient_loss_risk?.leaching_risk === 'High' ? 'text-red-500' : 'text-emerald-500'}>
                      {displayFert.nutrient_loss_risk?.leaching_risk || 'Low'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase block font-semibold">{t('volatilizationRiskLabel')}</span>
                    <span className={displayFert.nutrient_loss_risk?.volatilization_risk === 'High' ? 'text-red-500' : 'text-emerald-500'}>
                      {displayFert.nutrient_loss_risk?.volatilization_risk || 'Low'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase block font-semibold">{t('ureaSplitLabel')}</span>
                    <span className="text-emerald-700 dark:text-emerald-400">{t('recommendedLabel')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* 🧪 MICRONUTRIENT PRECISION PRESCRIPTIONS                        */}
          {/* ============================================================== */}
          {displayFert.micronutrient_plan && (
            <div className="space-y-4 pt-6">
              <h4 className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-400 tracking-wider flex items-center gap-1.5">
                {t('micronutrientTitle')}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {Object.entries(displayFert.micronutrient_plan).map(([nutrient, details]: [string, any], idx) => {
                  const isDeficient = details.status === 'Deficient' || details.status === 'Low';
                  return (
                    <div 
                      key={idx} 
                      className={`p-3.5 rounded-xl border transition-all ${
                        isDeficient 
                          ? 'border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/10 shadow-sm' 
                          : 'border-border bg-card'
                      } flex flex-col justify-between space-y-2 card-hover`}
                    >
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black uppercase text-foreground">{nutrient}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                            details.status === 'Deficient' 
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' 
                              : details.status === 'Low'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          }`}>
                            {getMicroStatus(details.status)}
                          </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          Level: <strong className="font-mono text-foreground">{details.soil_level} {details.unit}</strong>
                        </p>
                      </div>

                      <div className="pt-2 border-t border-border/50 text-[10px] space-y-0.5">
                        {isDeficient ? (
                          <>
                            <span className="font-bold text-amber-700 dark:text-amber-400 block">{details.fertilizer}</span>
                            <span className="font-mono text-[9px] block text-foreground">Dose: {Math.round(details.dose_kg_ha / 2.47105)} kg/acre</span>
                            <span className="text-[8px] text-muted-foreground block italic leading-tight mt-0.5">{details.timing}</span>
                          </>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold block">✓ Optimal Levels</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Precise Split Dosage Timeline */}
          {displayFert.precision_schedule && (
            <div className="space-y-4 pt-6">
              <h4 className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-400 tracking-wider flex items-center gap-1.5">
                {t('precisionScheduleTitle')}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(displayFert.precision_schedule).map(([stage, details], idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-emerald-800/10 dark:border-emerald-600/25 bg-[#1b4332]/5 dark:bg-emerald-950/10 flex flex-col justify-between space-y-3 relative overflow-hidden card-hover">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-600"></div>
                    <div>
                      <span className="px-2 py-0.5 rounded bg-emerald-700/10 dark:bg-emerald-400/10 text-[9px] font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                        {stage.replace(/_/g, ' ')}
                      </span>
                      <h5 className="font-extrabold text-sm text-foreground mt-2 leading-tight">
                        {details.timing}
                      </h5>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">• Urea:</span>
                        <span className="font-mono font-bold text-foreground">{Math.round(details.urea_kg_ha / 2.47105)} kg/acre</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">• DAP/SSP:</span>
                        <span className="font-mono font-bold text-foreground">{Math.round(details.dap_ssp_kg_ha / 2.47105)} kg/acre</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">• MOP:</span>
                        <span className="font-mono font-bold text-foreground">{Math.round(details.mop_kg_ha / 2.47105)} kg/acre</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-border/50 text-[10px] text-muted-foreground leading-normal">
                      <strong>Priority:</strong> {details.priority_nutrient}
                      <p className="mt-1 text-[9px] italic">{details.application_note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </motion.div>

        {/* ============================================================== */}
        {/* PREMIUM GOVERNMENT FERTILIZER SUBSIDY CALCULATOR & SAVINGS */}
        {/* ============================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-4 no-print"
        >
          <h3 className="text-xs font-bold text-[#d4af37] dark:text-amber-500 uppercase tracking-widest flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-[10px] text-[#d4af37] dark:text-amber-400">Subsidy Scheme</span>
            {t('savingsCalculatorTitle')}
          </h3>

          <div className="p-6 rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-card flex flex-col md:flex-row justify-between gap-6 card-hover">
            {/* Savings Callout */}
            <div className="flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('subsidySavings')}</p>
                <h4 className="text-4xl font-serif font-black text-emerald-800 dark:text-emerald-400 mt-2">
                  ₹{totalSubsidySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </h4>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                  Estimated savings for your farm size of <strong>{inputs.acres} acres</strong> under the Government of India Fertilizer Subsidy Scheme.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 text-xs font-bold">
                <div>
                  <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('subsidizedPrice')}</p>
                  <p className="text-base text-foreground font-mono mt-0.5">₹{totalGovCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('marketPriceLabel')}</p>
                  <p className="text-base text-muted-foreground font-mono mt-0.5 line-through">₹{totalMarketCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
              </div>
            </div>

            {/* Bag Breakdown */}
            <div className="w-full md:w-80 p-4 rounded-xl bg-background/50 border border-border flex flex-col justify-between space-y-4">
              <h4 className="text-[10px] font-bold uppercase text-muted-foreground border-b border-border pb-1.5">{t('bagsNeeded')}</h4>

              <div className="space-y-3.5 text-xs font-bold">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    <span>Urea (45kg bag)</span>
                  </div>
                  <span className="font-mono text-foreground">{ureaBags} Bags</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>DAP (50kg bag)</span>
                  </div>
                  <span className="font-mono text-foreground">{dapBags} Bags</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span>MOP (50kg bag)</span>
                  </div>
                  <span className="font-mono text-foreground">{mopBags} Bags</span>
                </div>
              </div>

              <div className="pt-2 border-t border-border text-[9px] text-muted-foreground leading-normal">
                Urea @ ₹266.50/bag, DAP @ ₹1350/bag, MOP @ ₹1700/bag under Central Fertilizers Subsidy directive.
              </div>
            </div>
          </div>
        </motion.div>

        {/* Phase 4: Profitability Projection */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4 no-print"
        >
          <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary/10 text-[10px] text-primary">{t('phase4')}</span>
            {t('profitabilityTitle')}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">

            {/* Net profit card */}
            <div className="md:col-span-3 p-6 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <div className="text-center py-6">
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">{t('expectedProfit')}</p>
                <h4 className="text-4xl font-serif font-black text-foreground mt-2">
                  ₹{displayProfit.revenue.net_profit.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </h4>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 border-t border-border pt-4 text-center">
                <div>
                  <p className="text-[9px] text-muted-foreground uppercase font-bold">{t('totalInvestment')}</p>
                  <p className="text-xs font-bold mt-1 text-foreground">₹{displayProfit.costs.total_cost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
                <div className="border-l sm:border-x border-border">
                  <p className="text-[9px] text-muted-foreground uppercase font-bold">{t('totalRevenue')}</p>
                  <p className="text-xs font-bold mt-1 text-foreground">₹{displayProfit.revenue.total_revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
                <div className="border-r border-border">
                  <p className="text-[9px] text-muted-foreground uppercase font-bold">{t('resolvedPriceLabel')}</p>
                  <p className="text-xs font-bold mt-1 text-foreground">
                    ₹{displayProfit.market_price.toLocaleString(undefined, { maximumFractionDigits: 0 })}/q
                  </p>
                  <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 font-extrabold block leading-none mt-1">
                    {displayProfit.msp_supported ? t('mspFloorActiveLabel') : t('marketPriceShortLabel')}
                  </span>
                </div>
                <div>
                  <p className="text-[9px] text-muted-foreground uppercase font-bold">{t('riskAdjustedRoiLabel')}</p>
                  <p className="text-xs font-bold mt-1 text-emerald-700 dark:text-emerald-400 font-mono">
                    {displayProfit.risk_adjusted_roi}%
                  </p>
                  <span className="text-[9.5px] text-rose-500 font-extrabold block leading-none mt-1">
                    -{displayProfit.roi_penalty}% Volatility
                  </span>
                </div>
              </div>
            </div>

            {/* Donut cost breakdown chart */}
            <div className="md:col-span-2 p-6 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
              <h4 className="text-xs font-bold uppercase text-muted-foreground text-center mb-2">{t('costBreakdownTitle')}</h4>
              <div className="h-40 relative flex items-center justify-center">
                <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[8px] font-bold text-muted-foreground uppercase">Cost Components</span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={costPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={60}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {costPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip formatter={(value: any) => `₹${Number(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Break-Even and Economic Indicators Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover border-l-4 border-l-sky-500">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('breakEvenTitle')}</p>
                <div className="text-xs text-foreground mt-2 space-y-1">
                  <div>• {t('yieldBreakEvenLabel')}: <strong className="font-mono">{displayProfit.break_even_yield} quintals</strong></div>
                  <div>• {t('priceBreakEvenLabel')}: <strong className="font-mono">₹{Math.round(displayProfit.break_even_price)}/q</strong></div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover border-l-4 border-l-emerald-600">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('profitStabilityTitle')}</p>
                <h4 className="text-2xl font-black mt-2 text-emerald-600 dark:text-emerald-400 font-mono">
                  {displayProfit.profit_stability}/100
                </h4>
                <p className="text-[10px] text-muted-foreground mt-1">Based on market demand & crop resilience.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover border-l-4 border-l-rose-500">
              <div>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{t('economicVolatilityTitle')}</p>
                <h4 className="text-2xl font-black mt-2 text-rose-500 font-mono uppercase tracking-wide">
                  {displayProfit.economic_risk}
                </h4>
                <p className="text-[10px] text-muted-foreground mt-1">Market & environment threat index.</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Phase 5: Farming Strategy & Dynamic Agri-Intelligence Engine */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="space-y-6 no-print"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-primary/10 text-[10px] text-primary">{t('phase5')}</span>
                🌍 {t('advisoryEngineTitle')}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Dynamic expert system advisories for <strong className="capitalize">{getLocalizedCropName(selectedCrop, language)}</strong> based on soil chemistry, climatology, and real-time economics.
              </p>
            </div>
          </div>

          {/* Tab Selection Row */}
          <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar no-print -mx-4 px-4 sm:mx-0 sm:px-0">
            {[
              { id: 'soil', key: 'soil_advisory', labelKey: 'soilIntelTab', icon: Sprout, color: 'text-emerald-600 dark:text-emerald-400' },
              { id: 'weather', key: 'weather_advisory', labelKey: 'weatherRadarTab', icon: CloudSun, color: 'text-sky-600 dark:text-sky-400' },
              { id: 'sowing', key: 'sowing_advisory', labelKey: 'sowingIntelTab', icon: Calendar, color: 'text-amber-500 dark:text-amber-400' },
              { id: 'market', key: 'market_advisory', labelKey: 'marketIntelTab', icon: TrendingUp, color: 'text-emerald-500 dark:text-emerald-400' },
              { id: 'climate', key: 'climate_advisory', labelKey: 'climateIntelTab', icon: CloudLightning, color: 'text-violet-600 dark:text-violet-400' },
              { id: 'crop', key: 'crop_advisory', labelKey: 'cropAdvisoryTab', icon: Target, color: 'text-indigo-600 dark:text-indigo-400' },
              { id: 'nutrient', key: 'nutrient_advisory', labelKey: 'nutrientBalanceTab', icon: FlaskConical, color: 'text-amber-600 dark:text-amber-400' },
              { id: 'irrigation', key: 'irrigation_advisory', labelKey: 'irrigationPlannerTab', icon: Droplet, color: 'text-blue-600 dark:text-blue-400' },
              { id: 'economic', key: 'economic_advisory', labelKey: 'economicRiskTab', icon: TrendingUp, color: 'text-teal-600 dark:text-teal-400' },
              { id: 'risk', key: 'risk_alerts', labelKey: 'hazardAlertsTab', icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400' },
              { id: 'sustainability', key: 'sustainability_advisory', labelKey: 'sustainabilityTab', icon: ShieldCheck, color: 'text-green-600 dark:text-green-400' }
            ].map((cat) => {
              const count = ((advisories as any)[cat.key] || []).length;
              const Icon = cat.icon;
              const isActive = activeTab === cat.id;
              
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer border shrink-0 whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-500/10 border-emerald-500/60 text-emerald-800 dark:text-emerald-400 shadow-sm'
                      : 'border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-border/80'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'scale-110' : ''} ${cat.color}`} />
                  <span>{t(cat.labelKey as any)}</span>
                  {count > 0 && (
                    <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                      isActive 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel Content */}
          <div className="p-6 md:p-8 rounded-2xl border border-border bg-card shadow-sm space-y-6 relative overflow-hidden">
            {/* Header info in panel */}
            {(() => {
              const activeCat = [
                { id: 'soil', key: 'soil_advisory', labelKey: 'soilIntelTab', icon: Sprout, color: 'text-emerald-600 dark:text-emerald-400' },
                { id: 'weather', key: 'weather_advisory', labelKey: 'weatherRadarTab', icon: CloudSun, color: 'text-sky-600 dark:text-sky-400' },
                { id: 'sowing', key: 'sowing_advisory', labelKey: 'sowingIntelTab', icon: Calendar, color: 'text-amber-500 dark:text-amber-400' },
                { id: 'market', key: 'market_advisory', labelKey: 'marketIntelTab', icon: TrendingUp, color: 'text-emerald-500 dark:text-emerald-400' },
                { id: 'climate', key: 'climate_advisory', labelKey: 'climateIntelTab', icon: CloudLightning, color: 'text-violet-600 dark:text-violet-400' },
                { id: 'crop', key: 'crop_advisory', labelKey: 'cropAdvisoryTab', icon: Target, color: 'text-indigo-600 dark:text-indigo-400' },
                { id: 'nutrient', key: 'nutrient_advisory', labelKey: 'nutrientBalanceTab', icon: FlaskConical, color: 'text-amber-600 dark:text-amber-400' },
                { id: 'irrigation', key: 'irrigation_advisory', labelKey: 'irrigationPlannerTab', icon: Droplet, color: 'text-blue-600 dark:text-blue-400' },
                { id: 'economic', key: 'economic_advisory', labelKey: 'economicRiskTab', icon: TrendingUp, color: 'text-teal-600 dark:text-teal-400' },
                { id: 'risk', key: 'risk_alerts', labelKey: 'hazardAlertsTab', icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400' },
                { id: 'sustainability', key: 'sustainability_advisory', labelKey: 'sustainabilityTab', icon: ShieldCheck, color: 'text-green-600 dark:text-green-400' }
              ].find(c => c.id === activeTab) || { id: 'soil', key: 'soil_advisory', labelKey: 'soilIntelTab', icon: Sprout, color: 'text-emerald-600 dark:text-emerald-400' };
              const activeAdvisoriesList = (advisories as any)[activeCat.key] || [];
              const ActiveIcon = activeCat.icon;

              return (
                <>
                  <div className="flex items-center gap-3 border-b border-border/50 pb-4">
                    <div className="p-2.5 rounded-xl bg-background/50 border border-border">
                      <ActiveIcon className={`w-6 h-6 ${activeCat.color}`} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black uppercase text-foreground leading-tight">{t(activeCat.labelKey as any)}</h4>
                      <p className="text-[10px] text-muted-foreground mt-0.5">Custom telemetry diagnostics for crop management</p>
                    </div>
                  </div>

                  {/* Compact Weather Risk Badges — shown only for the Weather Radar tab */}
                  {activeTab === 'weather' && weatherResult && (
                    <div className="mb-4 grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {[
                        { labelKey: 'droughtRiskLabel',  value: weatherResult.drought_risk,    icon: '🏜️' },
                        { labelKey: 'floodRiskLabel',    value: weatherResult.flood_risk,       icon: '🌊' },
                        { labelKey: 'heatStressLabel',     value: weatherResult.heat_stress,      icon: '🌡️' },
                        { labelKey: 'coldStressLabel',     value: weatherResult.cold_stress,      icon: '❄️' },
                        { labelKey: 'fungalRiskLabel',   value: weatherResult.fungal_risk,      icon: '🍄' },
                        { labelKey: 'pestProbabilityLabel',     value: weatherResult.pest_probability, icon: '🐛' },
                      ].map(({ labelKey, value, icon }) => (
                        <div key={labelKey} className={`p-2.5 rounded-lg border text-center ${
                          value === 'High'     ? 'border-rose-500/30 bg-rose-500/5' :
                          value === 'Moderate' ? 'border-amber-500/30 bg-amber-500/5' :
                                                'border-emerald-500/20 bg-emerald-500/5'
                        }`}>
                          <div className="text-base">{icon}</div>
                          <div className={`text-[9px] font-black uppercase mt-0.5 ${
                            value === 'High'     ? 'text-rose-600 dark:text-rose-400' :
                            value === 'Moderate' ? 'text-amber-600 dark:text-amber-400' :
                                                  'text-emerald-600 dark:text-emerald-400'
                          }`}>{getRisk(value)}</div>
                          <div className="text-[8px] text-muted-foreground">{t(labelKey as any)}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Sowing Intelligence Summary — shown only for Sowing Intel tab */}
                  {activeTab === 'sowing' && (
                    (() => {
                      const tempVal = (inputs as any).temperature || 28;
                      const humVal = (inputs as any).humidity || 60;
                      const sowingRes = analyzeSowingIntelligence(selectedCrop, inputs.season, inputs.rainfall, tempVal, humVal, (inputs as any).district || 'Gadag', language);

                      return (
                        <div className="mb-4 space-y-4">
                          
                          {/* District-Specific Hero Message Callout */}
                          <div className="p-4 rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 to-card flex items-center gap-3.5 shadow-sm">
                            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                              <span className="text-xl">📍</span>
                            </div>
                            <div>
                              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                                {language === 'kn' ? 'ಪ್ರಾದೇಶಿಕ ಬಿತ್ತನೆ ಸಲಹೆ' : language === 'hi' ? 'क्षेत्रीय बुआई सलाह' : 'Regional Sowing Advisory'}
                              </p>
                              <p className="text-xs md:text-sm font-extrabold text-foreground mt-1.5 leading-snug">
                                {sowingRes.district_message}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            
                            {/* Sowing Confidence Gauge */}
                            <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-50/50 dark:bg-amber-950/10 flex flex-col items-center justify-center text-center space-y-2 card-hover">
                              <span className="text-[10px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest">
                                {t('sowingConfidenceLabel')}
                              </span>
                              <div className="relative inline-flex items-center justify-center my-1">
                                <svg className="w-20 h-20 transform -rotate-90">
                                  <circle cx="40" cy="40" r="34" className="stroke-slate-100 dark:stroke-emerald-950/20 fill-none" strokeWidth="6" />
                                  <circle cx="40" cy="40" r="34" className="stroke-amber-500 fill-none" strokeWidth="6" strokeDasharray="213" strokeDashoffset={213 - (213 * sowingRes.sowing_confidence) / 100} strokeLinecap="round" />
                                </svg>
                                <span className="absolute text-base font-black text-foreground font-mono">{sowingRes.sowing_confidence}%</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                sowingRes.sowing_confidence >= 80 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' :
                                sowingRes.sowing_confidence >= 60 ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300' :
                                'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300'
                              }`}>
                                {sowingRes.climate_suitability_localized}
                              </span>
                            </div>

                            {/* Sowing Window Card */}
                            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
                              <div>
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('sowingWindowLabel')}</p>
                                <h4 className="text-lg font-black mt-2 text-foreground uppercase tracking-wide">
                                  {sowingRes.sowing_window}
                                </h4>
                              </div>
                              <p className="text-[10px] text-muted-foreground mt-1">Recommended window for {getLocalizedCropName(selectedCrop, language)}.</p>
                            </div>

                            {/* Monsoon Status Card */}
                            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
                              <div>
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('monsoonStatusLabel')}</p>
                                <h4 className={`text-lg font-black mt-2 uppercase tracking-wide ${
                                  sowingRes.monsoon_status === 'Good' ? 'text-emerald-600 dark:text-emerald-400' :
                                  sowingRes.monsoon_status === 'Moderate' ? 'text-amber-500 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
                                }`}>
                                  {sowingRes.monsoon_status_localized}
                                </h4>
                              </div>
                              <p className="text-[10px] text-muted-foreground mt-1">Monsoon precipitation adequacy status.</p>
                            </div>

                          </div>

                          {/* Sowing Risks Details Row */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                            {/* Early Sowing Risk Card */}
                            <div className={`p-4 rounded-xl border flex items-center justify-between card-hover ${
                              sowingRes.early_sowing_risk === 'High' ? 'border-rose-500/20 bg-rose-500/5' : 'border-emerald-500/20 bg-emerald-500/5'
                            }`}>
                              <div>
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('earlySowingRiskLabel')}</p>
                                <h5 className={`text-base font-black uppercase mt-1 ${
                                  sowingRes.early_sowing_risk === 'High' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                                }`}>
                                  {sowingRes.early_sowing_risk_localized}
                                </h5>
                              </div>
                              <span className="text-2xl">{sowingRes.early_sowing_risk === 'High' ? '⚠️' : '✅'}</span>
                            </div>

                            {/* Delayed Sowing Risk Card */}
                            <div className={`p-4 rounded-xl border flex items-center justify-between card-hover ${
                              sowingRes.delayed_sowing_risk === 'High' ? 'border-rose-500/20 bg-rose-500/5' : 'border-emerald-500/20 bg-emerald-500/5'
                            }`}>
                              <div>
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('delayedSowingRiskLabel')}</p>
                                <h5 className={`text-base font-black uppercase mt-1 ${
                                  sowingRes.delayed_sowing_risk === 'High' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                                }`}>
                                  {sowingRes.delayed_sowing_risk_localized}
                                </h5>
                              </div>
                              <span className="text-2xl">{sowingRes.delayed_sowing_risk === 'High' ? '⚠️' : '✅'}</span>
                            </div>

                            {/* Sowing Risk Score Card */}
                            <div className={`p-4 rounded-xl border flex items-center justify-between card-hover ${
                              sowingRes.sowing_risk_score >= 50 ? 'border-rose-500/20 bg-rose-500/5' :
                              sowingRes.sowing_risk_score >= 30 ? 'border-amber-500/20 bg-amber-500/5' :
                              'border-emerald-500/20 bg-emerald-500/5'
                            }`}>
                              <div>
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('sowingRiskScoreLabel')}</p>
                                <h5 className="text-base font-black uppercase mt-1 text-foreground">
                                  {sowingRes.sowing_risk_score} <span className="text-[10px] text-muted-foreground">/ 100</span>
                                </h5>
                              </div>
                              <span className="text-2xl">{sowingRes.sowing_risk_score >= 40 ? '⚠️' : '🛡️'}</span>
                            </div>
                          </div>

                          {/* Dynamic Action Lists */}
                          {sowingRes.recommended_actions.length > 0 && (
                            <div className="mt-4 p-4 rounded-xl border border-border bg-card space-y-2">
                              <h5 className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider flex items-center gap-1.5">
                                🚜 Recommended Action Protocol
                              </h5>
                              <ul className="space-y-1.5 pl-1.5">
                                {sowingRes.recommended_actions.map((act, idx) => (
                                  <li key={idx} className="text-xs font-semibold text-foreground flex items-start gap-2">
                                    <span className="text-amber-500 mt-0.5 shrink-0">•</span>
                                    <span>{act}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                        </div>
                      );
                    })()
                  )}

                  {/* Market Intelligence Summary — shown only for Market Intel tab */}
                  {activeTab === 'market' && (
                    (() => {
                      const tempVal = (inputs as any).temperature || 28;
                      const humVal = (inputs as any).humidity || 60;
                      const district = (inputs as any).district || 'Gadag';
                      
                      const marketRes = analyzeMarketIntelligence(
                        selectedCrop,
                        district,
                        displayProfit.market_price || 0,
                        displayProfit.revenue?.net_profit || 0,
                        displayProfit.costs?.total_cost || 0,
                        cropResult.risk_level || 'Moderate',
                        inputs.season,
                        language
                      );

                      // Resolve color based on market score
                      const scoreColor = marketRes.market_score >= 80 ? 'stroke-emerald-500' :
                        marketRes.market_score >= 50 ? 'stroke-amber-500' : 'stroke-rose-500';
                      
                      const scoreBg = marketRes.market_score >= 80 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' :
                        marketRes.market_score >= 50 ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' :
                        'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';

                      return (
                        <div className="mb-4 space-y-4">
                          
                          {/* Real-time Economic Advisory Callout */}
                          <div className="p-4 rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 to-card flex items-center gap-3.5 shadow-sm">
                            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                              <span className="text-xl">📈</span>
                            </div>
                            <div>
                              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                                {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಸಲಹೆ' : language === 'hi' ? 'बाजार सलाह' : 'Market Intelligence Advisory'}
                              </p>
                              <p className="text-xs md:text-sm font-extrabold text-foreground mt-1.5 leading-snug">
                                {marketRes.market_advisory[0] || 'Market conditions are stable for current crop selection.'}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            
                            {/* Market Score Gauge */}
                            <div className="p-4 rounded-xl border border-border bg-card/40 flex flex-col items-center justify-center text-center space-y-2 card-hover">
                              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                {t('marketScoreLabel')}
                              </span>
                              <div className="relative inline-flex items-center justify-center my-1">
                                <svg className="w-20 h-20 transform -rotate-90">
                                  <circle cx="40" cy="40" r="34" className="stroke-slate-100 dark:stroke-emerald-950/20 fill-none" strokeWidth="6" />
                                  <circle cx="40" cy="40" r="34" className={`fill-none ${scoreColor}`} strokeWidth="6" strokeDasharray="213" strokeDashoffset={213 - (213 * marketRes.market_score) / 100} strokeLinecap="round" />
                                </svg>
                                <span className="absolute text-base font-black text-foreground font-mono">{marketRes.market_score}</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${scoreBg}`}>
                                {marketRes.market_trend_localized}
                              </span>
                            </div>

                            {/* Economic Stability Card */}
                            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
                              <div>
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('economicStabilityLabel')}</p>
                                <h4 className={`text-lg font-black mt-2 uppercase tracking-wide ${
                                  marketRes.economic_stability === 'High' ? 'text-emerald-600 dark:text-emerald-400' :
                                  marketRes.economic_stability === 'Moderate' ? 'text-amber-500 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
                                }`}>
                                  {marketRes.economic_stability_localized}
                                </h4>
                              </div>
                              <p className="text-[10px] text-muted-foreground mt-1">Economic risk resilience based on government floor support.</p>
                            </div>

                            {/* Price Category & Market Risk Card */}
                            <div className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between card-hover">
                              <div>
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{t('priceCategoryLabel')} & {t('marketRiskLabel')}</p>
                                <div className="mt-2 space-y-1">
                                  <div className="flex justify-between items-center text-xs font-bold">
                                    <span className="text-muted-foreground">Price Tier:</span>
                                    <span className="text-foreground uppercase">{marketRes.price_category_localized}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-xs font-bold">
                                    <span className="text-muted-foreground">Risk Level:</span>
                                    <span className={`uppercase ${
                                      marketRes.market_risk === 'Low' ? 'text-emerald-600 dark:text-emerald-400' :
                                      marketRes.market_risk === 'Moderate' ? 'text-amber-500 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
                                    }`}>{marketRes.market_risk_localized}</span>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Government MSP Support Badge */}
                              <div className="mt-2.5 pt-2 border-t border-border/50 flex justify-between items-center text-[10px]">
                                <span className="font-bold text-muted-foreground">{t('mspSupportLabel')}:</span>
                                <span className={`px-2 py-0.5 rounded-full font-black text-[9px] ${
                                  marketRes.msp_support 
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300 border border-emerald-500/20' 
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-400 border border-border'
                                }`}>
                                  {marketRes.msp_support 
                                    ? (language === 'kn' ? 'ಮಂಜೂರಾಗಿದೆ' : language === 'hi' ? 'ಸಕ್ರಿಯ' : 'SUPPORTED') 
                                    : (language === 'kn' ? 'ಲಭ್ಯವಿಲ್ಲ' : language === 'hi' ? 'अनुपलब्ध' : 'NO COVERAGE')
                                  }
                                </span>
                              </div>
                            </div>

                          </div>

                          {/* Advisories & Risk Mitigation Protocol */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            
                            {/* Market Bulletins */}
                            <div className="p-4 rounded-xl border border-border bg-card space-y-3">
                              <h5 className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider flex items-center gap-1.5">
                                📢 {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಬುಲೆಟಿನ್ಗಳು' : language === 'hi' ? 'बाजार बुलेटिन' : 'Market Intelligence Bulletins'}
                              </h5>
                              <ul className="space-y-2.5">
                                {marketRes.market_advisory.map((adv, idx) => (
                                  <li key={idx} className="text-xs font-semibold text-foreground flex items-start gap-2 leading-relaxed">
                                    <span className="text-emerald-500 mt-0.5 shrink-0">•</span>
                                    <span>{adv}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Financial Risk Protocols */}
                            <div className="p-4 rounded-xl border border-border bg-card space-y-3">
                              <h5 className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400 tracking-wider flex items-center gap-1.5">
                                🚜 {language === 'kn' ? 'ಆರ್ಥಿಕ ಅಪಾಯ ತಗ್ಗಿಸುವಿಕೆ' : language === 'hi' ? 'आर्थिक जोखिम शमन' : 'Financial Risk Mitigation Protocols'}
                              </h5>
                              <ul className="space-y-2.5">
                                {marketRes.recommended_actions.map((act, idx) => (
                                  <li key={idx} className="text-xs font-semibold text-foreground flex items-start gap-2 leading-relaxed">
                                    <span className="text-amber-500 mt-0.5 shrink-0">•</span>
                                    <span>{act}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                          </div>

                        </div>
                      );
                    })()
                  )}

                  {/* Climate Intelligence Summary — shown only for Climate Intel tab */}
                  {activeTab === 'climate' && weatherResult && (
                    <div className="mb-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Crop-Climate Match */}
                        <div className={`p-4 rounded-xl border flex flex-col gap-2 ${
                          weatherResult.crop_climate_match === 'Highly Suitable'
                            ? 'border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/15'
                            : weatherResult.crop_climate_match === 'Moderately Suitable'
                              ? 'border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/15'
                              : weatherResult.crop_climate_match === 'Unknown'
                                ? 'border-border bg-card'
                                : 'border-rose-500/30 bg-rose-50/60 dark:bg-rose-950/15'
                        }`}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">🌾</span>
                            <p className="text-[9px] uppercase font-bold text-muted-foreground">Crop–Climate Match</p>
                          </div>
                          <h5 className={`text-sm font-black ${
                            weatherResult.crop_climate_match === 'Highly Suitable' ? 'text-emerald-700 dark:text-emerald-400' :
                            weatherResult.crop_climate_match === 'Moderately Suitable' ? 'text-amber-700 dark:text-amber-400' :
                            weatherResult.crop_climate_match === 'Unknown' ? 'text-muted-foreground' :
                            'text-rose-700 dark:text-rose-400'
                          }`}>
                            {weatherResult.crop_climate_match !== 'Unknown' ? weatherResult.crop_climate_match : 'Select a crop'}
                          </h5>
                          <p className="text-[10px] text-muted-foreground">For {getLocalizedCropName(selectedCrop, language)}</p>
                        </div>

                        {/* Weather Score */}
                        <div className={`p-4 rounded-xl border flex flex-col gap-2 ${
                          weatherResult.weather_score >= 75 ? 'border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/15' :
                          weatherResult.weather_score >= 50 ? 'border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/15' :
                          'border-rose-500/30 bg-rose-50/60 dark:bg-rose-950/15'
                        }`}>
                          <div className="flex items-center gap-2">
                            <Thermometer className="w-4 h-4 text-sky-500" />
                            <p className="text-[9px] uppercase font-bold text-muted-foreground">Agro-Climate Score</p>
                          </div>
                          <h5 className={`text-2xl font-black font-mono ${
                            weatherResult.weather_score >= 75 ? 'text-emerald-700 dark:text-emerald-400' :
                            weatherResult.weather_score >= 50 ? 'text-amber-700 dark:text-amber-400' :
                            'text-rose-700 dark:text-rose-400'
                          }`}>{weatherResult.weather_score}<span className="text-sm font-normal text-muted-foreground">/100</span></h5>
                          <p className="text-[10px] text-muted-foreground">{getWeatherCond(weatherResult.weather_condition)}</p>
                        </div>

                        {/* Climate Risk */}
                        <div className={`p-4 rounded-xl border flex flex-col gap-2 ${
                          weatherResult.climate_risk === 'High' ? 'border-rose-500/30 bg-rose-50/60 dark:bg-rose-950/15' :
                          weatherResult.climate_risk === 'Moderate' ? 'border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/15' :
                          'border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/15'
                        }`}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{weatherResult.climate_risk === 'High' ? '⚠️' : weatherResult.climate_risk === 'Moderate' ? '⚡' : '✅'}</span>
                            <p className="text-[9px] uppercase font-bold text-muted-foreground">Overall Climate Risk</p>
                          </div>
                          <h5 className={`text-sm font-black uppercase ${
                            weatherResult.climate_risk === 'High' ? 'text-rose-700 dark:text-rose-400' :
                            weatherResult.climate_risk === 'Moderate' ? 'text-amber-700 dark:text-amber-400' :
                            'text-emerald-700 dark:text-emerald-400'
                          }`}>{weatherResult.climate_risk} Risk</h5>
                          <p className="text-[10px] text-muted-foreground">Composite weather vector score</p>
                        </div>
                      </div>

                      {/* Climate Risk Indicator Row */}
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {[
                          { labelKey: 'droughtRiskLabel',  value: weatherResult.drought_risk,    icon: '🏜️' },
                          { labelKey: 'floodRiskLabel',    value: weatherResult.flood_risk,       icon: '🌊' },
                          { labelKey: 'heatStressLabel',     value: weatherResult.heat_stress,      icon: '🌡️' },
                          { labelKey: 'coldStressLabel',     value: weatherResult.cold_stress,      icon: '❄️' },
                          { labelKey: 'fungalRiskLabel',   value: weatherResult.fungal_risk,      icon: '🍄' },
                          { labelKey: 'pestProbabilityLabel',     value: weatherResult.pest_probability, icon: '🐛' },
                        ].map(({ labelKey, value, icon }) => (
                          <div key={labelKey} className={`p-2.5 rounded-lg border text-center ${
                            value === 'High'     ? 'border-rose-500/30 bg-rose-500/5' :
                            value === 'Moderate' ? 'border-amber-500/30 bg-amber-500/5' :
                                                  'border-emerald-500/20 bg-emerald-500/5'
                          }`}>
                            <div className="text-base">{icon}</div>
                            <div className={`text-[9px] font-black uppercase mt-0.5 ${
                              value === 'High'     ? 'text-rose-600 dark:text-rose-400' :
                              value === 'Moderate' ? 'text-amber-600 dark:text-amber-400' :
                                                    'text-emerald-600 dark:text-emerald-400'
                            }`}>{getRisk(value)}</div>
                            <div className="text-[8px] text-muted-foreground">{t(labelKey as any)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeAdvisoriesList.length > 0 ? (
                    <ul className="space-y-4">
                      {activeAdvisoriesList.map((msg: string, idx: number) => {
                        const isCritical = advisories.priority_actions.some(p => p.includes('[CRITICAL]') && p.includes(msg));
                        const isHigh = advisories.priority_actions.some(p => p.includes('[HIGH]') && p.includes(msg));

                        return (
                          <motion.li
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className={`p-4 rounded-xl border flex gap-3.5 items-start ${
                              isCritical 
                                ? 'border-rose-500/20 bg-rose-500/5 text-foreground'
                                : isHigh 
                                  ? 'border-amber-500/20 bg-amber-500/5 text-foreground'
                                  : 'border-border bg-background/50'
                            }`}
                          >
                            <div className="shrink-0 mt-0.5">
                              {isCritical ? (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500/20 text-[10px]">⚠️</span>
                              ) : isHigh ? (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/20 text-[10px]">⭐</span>
                              ) : (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                              )}
                            </div>

                            <div className="flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Advisory Rule #{idx + 1}</span>
                                {isCritical && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/40 text-[8px] font-black text-rose-700 dark:text-rose-400 uppercase tracking-widest leading-none">
                                    CRITICAL
                                  </span>
                                )}
                                {isHigh && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/40 text-[8px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest leading-none">
                                    HIGH PRIORITY
                                  </span>
                                )}
                                {!isCritical && !isHigh && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/40 text-[8px] font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest leading-none">
                                    OPTIMIZATION
                                  </span>
                                )}
                              </div>
                              <p className="text-xs md:text-sm font-medium text-foreground leading-relaxed">
                                {msg}
                              </p>
                            </div>
                          </motion.li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="p-8 text-center space-y-3">
                      <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto text-xl">
                        ✓
                      </div>
                      <div>
                        <h5 className="text-xs font-black uppercase text-foreground">{t('allParamsStableTitle')}</h5>
                        <p className="text-[10px] text-muted-foreground mt-1">No active recommendations or warnings in this category under current telemetry values.</p>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </motion.div>

        {/* Official KVK Soil Health Card Modal */}
        <KvkSoilHealthCardModal
          isOpen={showKvkModal}
          onClose={() => setShowKvkModal(false)}
          currentValues={{
            n: inputs.n_acre ?? Math.round(inputs.n / 2.47105),
            p: inputs.p_acre ?? Math.round(inputs.p / 2.47105),
            k: inputs.k_acre ?? Math.round(inputs.k / 2.47105),
            ph: inputs.ph
          }}
          language={language}
        />

      </div>
    </div>
  );
}
