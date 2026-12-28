import { useEffect, useState, useMemo, useRef } from 'react';
import FarmCompanion from '../components/FarmCompanion';
import { useLocation, useSearch } from 'wouter';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Sprout, Droplets, ArrowRight, Activity, TrendingUp, MapPin, 
  Users, FlaskConical, Landmark, AlertTriangle, Calendar, Lightbulb, Bell, Play, ShieldCheck, DollarSign,
  Layers, ChevronRight, Info, BookOpen, GraduationCap, BarChart3
} from 'lucide-react';
import { motion } from 'framer-motion';
import { matchCropCandidate } from '../utils/cropMatching';
import { 
  getLocalizedCropName, 
  analyzeSoil,
  analyzeWeatherIntelligence,
  recommendCrop,
  selectCrop,
  analyzeIrrigationIntelligence,
  analyzeDiseaseIntelligence,
  analyzeWeatherRiskAlerts,
  fertilizerOptimizer,
  analyzeSowingIntelligence,
  predictYield,
  predictHarvest,
  analyzeMarketIntelligence,
  estimateProfit,
  generateSmartAdvisory,
  type RecommendationResult,
  type DecisionReport,
  type FertilizerPlan,
  type ProfitReport
} from '../smartFarmingEngine';

// Animated counter that runs from 0 to `end` when visible
function AnimatedStatCounter({ end, suffix, color }: { end: number; suffix: string; color: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let current = 0;
        const step = Math.max(1, Math.floor(end / 60));
        const timer = setInterval(() => {
          current = Math.min(current + step, end);
          setCount(current);
          if (current >= end) clearInterval(timer);
        }, 20);
      }
    }, { threshold: 0.4 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);
  return (
    <div ref={ref} className={`text-4xl md:text-5xl font-black font-mono ${color} tabular-nums`}>
      {count}{suffix}
    </div>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const [runResults, setRunResults] = useState<any>(null);
  
  // Custom companion current day state
  const [currentDay, setCurrentDay] = useState<number>(() => {
    const saved = localStorage.getItem('companion_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (typeof parsed.currentDay === 'number') {
          return parsed.currentDay;
        }
      } catch (e) {}
    }
    return 27; // Default to Day 27
  });

  const [simDay, setSimDay] = useState<number>(35);

  // Load state on mount
  useEffect(() => {
    const activeCrop = localStorage.getItem('selected_crop');
    const resultsStr = localStorage.getItem('pipeline_15_results') || localStorage.getItem('last_run_results');

    if (activeCrop && resultsStr) {
      setSelectedCrop(activeCrop);
      try {
        setRunResults(JSON.parse(resultsStr));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const localize = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const handleResetJourney = () => {
    localStorage.removeItem('selected_crop');
    localStorage.removeItem('companion_state');
    localStorage.removeItem('last_run_results');
    localStorage.removeItem('pipeline_15_results');
    setSelectedCrop(null);
    setRunResults(null);
    setCurrentDay(1);
    setLocation('/setup');
  };

  const updateCurrentDay = (day: number) => {
    const newDay = Math.max(0, Math.min(150, day));
    setCurrentDay(newDay);
    const saved = localStorage.getItem('companion_state');
    let stateObj: any = { selectedCrop, startDate: new Date().toISOString(), currentDay: newDay };
    if (saved) {
      try {
        stateObj = { ...JSON.parse(saved), currentDay: newDay };
      } catch (e) {}
    }
    localStorage.setItem('companion_state', JSON.stringify(stateObj));
  };

  // Safe extractions for calculations with Farm Area Conservation
  const farmArea = runResults?.farm_context?.farm_size_acres || runResults?.inputs?.acres || 5.0;
  const inputs = runResults?.inputs || { 
    acres: farmArea, 
    district: runResults?.farm_context?.district || 'gadag', 
    temperature: 28, 
    humidity: 60, 
    rainfall: 400 
  };
  const areaHectares = farmArea / 2.47105;

  // 13-phase backend pipeline computations
  const report = useMemo(() => {
    if (!runResults || !selectedCrop) return null;
    const lang = language || 'en';

    // 1. Soil Intelligence
    const soil_result = analyzeSoil(
      inputs.n ?? 45,
      inputs.p ?? 25,
      inputs.k ?? 30,
      inputs.ph ?? 6.5,
      0.6, // Default Organic Carbon
      inputs.znDef ? 0.3 : 1.2,
      inputs.feDef ? 4.0 : 8.0,
      inputs.mnDef ? 1.5 : 4.0,
      inputs.soilType ?? 'clay',
      lang
    );

    // 2. Weather Intelligence
    const weather_result = analyzeWeatherIntelligence(
      inputs.rainfall ?? 400,
      inputs.temperature ?? 28,
      inputs.humidity ?? 60,
      selectedCrop,
      inputs.season ?? 'kharif',
      lang
    );

    // 3. Crop Recommendation
    const crop_result = recommendCrop(
      inputs.n ?? 45,
      inputs.p ?? 25,
      inputs.k ?? 30,
      inputs.ph ?? 6.5,
      inputs.rainfall ?? 400,
      inputs.season ?? 'kharif',
      inputs.soilType ?? 'clay',
      lang,
      inputs.district ?? 'gadag',
      inputs.temperature ?? 28,
      inputs.humidity ?? 60,
      weather_result
    ) as RecommendationResult;

    // 4. Pre-Crop Market Feasibility (Stage 4)
    const candidates = (crop_result.top_3_crops || []).map((item: any) => {
      const cn = item.crop;
      const stdPrice = cn === 'cotton' ? 6200 : cn === 'groundnut' ? 5800 : cn === 'jowar' ? 3180 : 3500;
      const mkt = analyzeMarketIntelligence(
        cn,
        inputs.district ?? 'gadag',
        stdPrice,
        28000,
        18000,
        item.risk_level ?? 'Moderate',
        inputs.season ?? 'kharif',
        lang
      );
      return {
        crop: item.crop,
        soil_score: Math.max(10, 100 - (item.deficit * 0.4 + item.ph_penalty)),
        climate_score: Math.max(10, 100 - (item.climate_penalty * 2.0)),
        profit_score: item.economic_score ? item.economic_score * 10 : 70,
        risk_score: Math.min(95, item.deficit * 0.3 + item.ph_penalty),
        market_score: mkt.market_score || 70,
        sustainability_score: item.sustainability_score || 60,
        district_priority: item.district_priority_bonus || 0,
        candidate_market: mkt
      };
    });

    // 5. Crop Selection Decision Engine (Stage 5)
    const decision_result = selectCrop(
      candidates,
      inputs.irrigationAvailable ?? true,
      inputs.district ?? 'gadag',
      null
    ) as DecisionReport;

    // 6. Smart Irrigation Intelligence (Stage 8)
    const irrigation_result = analyzeIrrigationIntelligence(
      inputs.rainfall ?? 400,
      inputs.temperature ?? 28,
      inputs.humidity ?? 60,
      inputs.soilType ?? 'clay',
      selectedCrop,
      inputs.season ?? 'kharif',
      weather_result,
      lang
    );

    // 7. Disease Intelligence (Stage 9)
    const disease_result = analyzeDiseaseIntelligence(
      inputs.temperature ?? 28,
      inputs.humidity ?? 60,
      inputs.rainfall ?? 400,
      selectedCrop,
      inputs.season ?? 'kharif',
      weather_result,
      irrigation_result,
      lang
    );

    // 8. Weather Risk & Alerts Engine (Stage 10)
    const weather_risk_result = analyzeWeatherRiskAlerts(
      selectedCrop,
      'vegetative',
      inputs.rainfall ?? 400,
      inputs.temperature ?? 28,
      inputs.humidity ?? 60,
      disease_result,
      irrigation_result,
      lang
    );

    // 7. Fertilizer Optimization (basal + split timeline)
    const stdYields: Record<string, number> = {
      jowar: 25, maize: 55, cotton: 20, groundnut: 20, bengal_gram: 12,
      sunflower: 18, bajra: 22, wheat: 45, toor_dal: 12, soybean: 20, rice: 60, sugarcane: 600
    };
    const stdYield = stdYields[selectedCrop.toLowerCase()] || 20;
    const targetYield = (inputs.targetYieldScale || 1.0) * stdYield;
    const fertilizer_result = fertilizerOptimizer(
      selectedCrop,
      inputs.n ?? 45,
      inputs.p ?? 25,
      inputs.k ?? 30,
      inputs.ph ?? 6.5,
      lang,
      targetYield,
      inputs.rainfall ?? 400,
      inputs.temperature ?? 28,
      inputs.znDef ? 0.3 : 1.2,
      inputs.feDef ? 4.0 : 8.0,
      inputs.mnDef ? 1.5 : 4.0,
      inputs.sDef ? 30.0 : 50.0,
      inputs.bDef ? 0.3 : 1.0
    ) as FertilizerPlan;

    // 8. Sowing Recommendation
    const sowing_result = analyzeSowingIntelligence(
      selectedCrop,
      inputs.season ?? 'kharif',
      inputs.rainfall ?? 400,
      inputs.temperature ?? 28,
      inputs.humidity ?? 60,
      inputs.district ?? 'gadag',
      lang
    );

    // 9. Yield Prediction
    const yield_result = predictYield(
      selectedCrop,
      soil_result,
      weather_result,
      sowing_result,
      irrigation_result,
      disease_result,
      fertilizer_result,
      areaHectares,
      lang
    );

    // 10. Harvest Intelligence
    const harvest_result = predictHarvest(
      selectedCrop,
      inputs.season ?? 'kharif',
      sowing_result,
      weather_result,
      yield_result,
      lang
    );

    // 11. Market Intelligence
    const baseProfit = estimateProfit(
      selectedCrop,
      fertilizer_result as any,
      areaHectares,
      lang,
      inputs.district ?? 'gadag',
      crop_result.climate_compatibility,
      weather_result.climate_risk,
      inputs.irrigationAvailable ?? true,
      inputs.irrigationType ?? 'drip',
      null
    ) as ProfitReport;

    const market_result = analyzeMarketIntelligence(
      selectedCrop,
      inputs.district ?? 'gadag',
      baseProfit.market_price || 0,
      baseProfit.revenue?.net_profit || 0,
      baseProfit.costs?.total_cost || 0,
      crop_result.risk_level || 'Moderate',
      inputs.season ?? 'kharif',
      lang
    );

    // 12. Economic Intelligence
    const economic_result = estimateProfit(
      selectedCrop,
      fertilizer_result as any,
      areaHectares,
      lang,
      inputs.district ?? 'gadag',
      crop_result.climate_compatibility,
      weather_result.climate_risk,
      inputs.irrigationAvailable ?? true,
      inputs.irrigationType ?? 'drip',
      market_result
    ) as ProfitReport;

    // 13. Unified AI Advisory
    const unified_advisory = generateSmartAdvisory(
      soil_result,
      weather_result,
      crop_result,
      market_result,
      irrigation_result,
      disease_result,
      fertilizer_result,
      yield_result,
      harvest_result,
      economic_result,
      sowing_result,
      lang
    );

    return {
      soil_result,
      weather_result,
      crop_result,
      candidates,
      decision_result,
      irrigation_result,
      disease_result,
      weather_risk_result,
      fertilizer_result,
      sowing_result,
      yield_result,
      harvest_result,
      market_result,
      economic_result,
      unified_advisory,
      areaHectares
    };
  }, [runResults, selectedCrop, language]);

  // Load Demo simulated configuration to showcase the companion
  const handleLoadDemo = () => {
    const demoResults = {
      inputs: {
        acres: 2.5,
        district: 'gadag',
        soilType: 'clay',
        season: 'kharif',
        temperature: 28,
        humidity: 62,
        rainfall: 450,
        n: 45,
        p: 25,
        k: 32,
        ph: 6.8,
        znDef: false,
        feDef: false,
        mnDef: false,
        sDef: false,
        bDef: false,
        irrigationAvailable: true,
        irrigationType: 'drip'
      },
      fertPlan: {
        Urea: 120,
        DAP: 80,
        MOP: 40,
        SSP: 0
      },
      profitResult: {
        costs: {
          total_cost: 15400
        }
      }
    };
    localStorage.setItem('selected_crop', 'jowar');
    localStorage.setItem('last_run_results', JSON.stringify(demoResults));
    setSelectedCrop('jowar');
    setRunResults(demoResults);
  };

  // Jowar in Gadag season simulator details provider (in per-acre metrics)
  const getDemoSimDetails = (day: number) => {
    if (day <= 10) {
      return {
        stage: localize("Sowing & Germination", "बुआई और अंकुरण", "ಬಿತ್ತನೆ ಮತ್ತು ಮೊಳಕೆ"),
        fert: localize("Basal Dose: DAP 32 kg/acre + Urea 12 kg/acre OR Organic alternative (Vermicompost 0.8 tons/acre + Biofertilizer)", "बेसल खुराक: डीएपी 32 किग्रा/एकड़ + यूरिया 12 किग्रा/एकड़ या जैविक विकल्प (वर्मीकंपोस्ट 0.8 टन/एकड़ + जैव उर्वरक)", "ಮೂಲ ರಸಗೊಬ್ಬರ: ಡಿಎಪಿ ೩೨ ಕೆಜಿ/ಎಕರೆ + ಯೂರಿಯಾ ೧೨ ಕೆಜಿ/ಎಕರೆ ಅಥವಾ ಸಾವಯವ ಗೊಬ್ಬರ (ಎರೆಹುಳು ಗೊಬ್ಬರ ೦.೮ ಟನ್/ಎಕರೆ)"),
        disease: localize("Low - Soil-borne pathogens protected by seed treatment", "कम - बीज उपचार से सुरक्षित", "ಕಡಿಮೆ - ಬೀಜೋಪಚಾರದಿಂದ ರಕ್ಷಿಸಲಾಗಿದೆ"),
        water: localize("High - Maintain shallow soil moisture for uniform sprouting", "उच्च - समान अंकुरण के लिए नमी बनाए रखें", "ಹೆಚ್ಚು - ಸಮನಾದ ಮೊಳಕೆಗಾಗಿ ತೇವಾಂಶ ಕಾಪಾಡಿ"),
        yield: "11.5 q/acre (AI Optimized)",
        profit: "₹18,700/acre (Projected Net)"
      };
    } else if (day <= 30) {
      return {
        stage: localize("Early Vegetative Growth", "प्रारंभिक वानस्पतिक विकास", "ಬೆಳವಣಿಗೆಯ ಆರಂಭಿಕ ಹಂತ"),
        fert: localize("Organic: Apply Farmyard Manure 0.4 ton/acre to boost soil biology", "जैविक: मृदा सूक्ष्मजीवों के लिए 0.4 टन/एकड़ गोबर की खाद", "ಸಾವಯವ: ಮಣ್ಣಿನ ಜೈವಿಕತೆಗೆ ೦.೪ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ/ಎಕರೆ"),
        disease: localize("Medium - Watch for Shoot Fly on early leaf canopy", "मध्यम - शुरुआती पत्तों पर शूट फ्लाई का खतरा", "ಸಾಧಾರಣ - ಸುಳಿ ನೊಣ ಬಾಧೆಯ ಮುನ್ನೆಚ್ಚರಿಕೆ"),
        water: localize("Medium - 2 hours drip irrigation cycle every 4 days", "मध्यम - हर 4 दिन में 2 घंटे ड्रिप सिंचाई", "ಸಾಧಾರಣ - ಪ್ರತಿ ೪ ದಿನಕ್ಕೊಮ್ಮೆ ೨ ಗಂಟೆ ಹನಿ ನೀರಾವರಿ"),
        yield: "11.5 q/acre (AI Optimized)",
        profit: "₹18,700/acre (Projected Net)"
      };
    } else if (day <= 55) {
      return {
        stage: localize("Active Vegetative & Booting", "सक्रिय वानस्पतिक और बूटिंग", "ಬೆಳವಣಿಗೆಯ ಸಕ್ರಿಯ ಹಂತ"),
        fert: localize("Top Dressing: Urea 20 kg/acre + MOP 8 kg/acre OR Organic alternative (Neem Cake 200 kg/acre + Wood Ash 40 kg/acre)", "शीर्ष ड्रेसिंग: यूरिया 20 किग्रा/एकड़ + एमओपी 8 किग्रा/एकड़ या जैविक विकल्प (नीम केक + राख)", "ಮೇಲುಗೊಬ್ಬರ: ಯೂರಿಯಾ ೨೦ ಕೆಜಿ/ಎಕರೆ + ಎಂಒಪಿ ೮ ಕೆಜಿ/ಎಕರೆ ಅಥವಾ ಸಾವಯವ (ಬೇವಿನ ಹಿಂಡಿ + ಬೂದಿ)"),
        disease: localize("High - Stem Borer & Leaf Spot alerts due to high humidity", "उच्च - उच्च आर्द्रता के कारण तना छेदक का खतरा", "ಹೆಚ್ಚು - ಹೆಚ್ಚಿನ ತೇವಾಂಶದಿಂದ ಕಾಂಡ ಕೊರಕದ ಭೀತಿ"),
        water: localize("High - Critical water window: Booting stage requires deep moisture root zone expansion", "उच्च - बूटिंग चरण में गहरी नमी की आवश्यकता होती है", "ಹೆಚ್ಚು - ಈ ಹಂತದಲ್ಲಿ ಮಣ್ಣಿನಲ್ಲಿ ಆಳವಾದ ತೇವ ಅಗತ್ಯ"),
        yield: "11.5 q/acre (AI Optimized)",
        profit: "₹18,700/acre (Projected Net)"
      };
    } else if (day <= 75) {
      return {
        stage: localize("Flowering Stage", "फूल आने की अवस्था", "ಹೂಬಿಡುವ ಹಂತ"),
        fert: localize("Foliar Spray: Zinc Sulfate 0.5% + Boron 0.2% for healthy grain setting", "पर्ण स्प्रे: पराग स्वास्थ्य के लिए जिंक सल्फेट + बोरॉन", "ಪತ್ರ ಸಿಂಪಡಣೆ: ಜಿಂಕ್ ಸಲ್ಫೇಟ್ + ಬೋರಾನ್"),
        disease: localize("Medium - Mildew fungal risk if late seasonal showers occur", "मध्यम - वर्षा होने पर फफूंद का खतरा", "ಸಾಧಾರಣ - ಮಳೆಯಾದರೆ ಬೂದಿ ರೋಗದ ಭೀತಿ"),
        water: localize("High - Critical water window: Peak water consumption during pollen tube formation", "उच्च - फूल आने के दौरान पानी की अत्यधिक आवश्यकता", "ಹೆಚ್ಚು - ಹೂಬಿಡುವ ಹಂತದಲ್ಲಿ ನೀರಾವರಿ ಅತ್ಯಂತ ಪ್ರಮುಖ"),
        yield: "11.5 q/acre (AI Optimized)",
        profit: "₹18,700/acre (Projected Net)"
      };
    } else if (day <= 95) {
      return {
        stage: localize("Grain Filling & Milk Stage", "दाना भरना और दूधिया अवस्था", "ಕಾಳು ಕಟ್ಟುವ ಹಂತ"),
        fert: localize("None - Soil nutrient absorption complete, crop translating energy to grain starch", "कोई नहीं - मिट्टी से पोषण अवशोषण पूरा", "ಯಾವುದೂ ಇಲ್ಲ - ಪೋಷಕಾಂಶ ಹೀರುವಿಕೆ ಪೂರ್ಣಗೊಂಡಿದೆ"),
        disease: localize("Low - Watch for head mold under continuous cloudy skies", "कम - लगातार बादलों के बीच हेड मोल्ड का ध्यान रखें", "ಕಡಿಮೆ - ಮೋಡ ಕವಿದ ವಾತಾವರಣವಿದ್ದರೆ ತೆನೆ ಕೊಳೆ ರೋಗದ ಮುನ್ನೆಚ್ಚರಿಕೆ"),
        water: localize("Medium - Maintain light moisture to support grain size weight", "मध्यम - दानों के आकार के लिए हल्की नमी बनाए रखें", "ಸಾಧಾರಣ - ಕಾಳಿನ ತೂಕಕ್ಕಾಗಿ ಹಗುರ ನೀರಾವರಿ"),
        yield: "11.5 q/acre (AI Optimized)",
        profit: "₹18,700/acre (Projected Net)"
      };
    } else {
      return {
        stage: localize("Physiological Maturity & Harvest", "शारीरिक परिपक्वता और कटाई", "ಕಟಾವು ಹಂತ"),
        fert: localize("None - Crop dry down protocol active", "कोई नहीं - फसल सुखाने की प्रक्रिया लागू", "ಯಾವುದೂ ಇಲ್ಲ - ಕಟಾವಿಗೆ ಬೆಳೆ ಒಣಗಿಸುವ ಸಮಯ"),
        disease: localize("Low - Zero active agronomic pest risk", "कम - कोई सक्रिय कीट जोखिम नहीं", "ಕಡಿಮೆ - ಯಾವುದೇ ಕೀಟ ಬಾಧೆ ಇರುವುದಿಲ್ಲ"),
        water: localize("None - Stop irrigation 10 days before harvest to dry grain", "कोई नहीं - कटाई से 10 दिन पहले सिंचाई रोकें", "ಯಾವುದೂ ಇಲ್ಲ - ಕಟಾವಿಗೆ ೧೦ ದಿನ ಮೊದಲೇ ನೀರು ನಿಲ್ಲಿಸಿ"),
        yield: "11.5 q/acre (Final Yield Achieved)",
        profit: "₹18,700/acre (Net Season Profit)"
      };
    }
  };

  const simDetails = getDemoSimDetails(simDay);

  // Read URL query param: ?home=1 forces landing page view (used by logo click)
  const search = useSearch();
  const forceHomeLanding = search.includes('home=1');

  const matchedCandidate = useMemo(() => {
    return matchCropCandidate(runResults?.candidate_crops, selectedCrop);
  }, [runResults, selectedCrop]);

  const candStages = (matchedCandidate as any)?.stages;

  if (!selectedCrop || !runResults || forceHomeLanding) {
    return (
      <div className="flex-1 bg-background text-foreground transition-colors duration-300">
        
        {/* IMD Alert Ticker */}
        <div className="w-full bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800/50 overflow-hidden">
          <div className="container mx-auto px-4 flex items-center gap-3 py-2">
            <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-0.5 bg-amber-500 text-white rounded text-[10px] font-bold uppercase tracking-wider">
              <AlertTriangle className="w-3 h-3" />
              <span>IMD Alert</span>
            </div>
            <div className="overflow-hidden flex-1 relative">
              <div
                className="whitespace-nowrap text-xs text-amber-800 dark:text-amber-300 font-medium"
                style={{ animation: 'ticker 40s linear infinite' }}
              >
                {t('bulletinTicker')}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{t('bulletinTicker')}
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes ticker {
            0%   { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }
        `}</style>

        {/* Section 1 — Hero */}
        <section className="relative w-full py-20 md:py-28 overflow-hidden border-b border-border bg-gradient-to-b from-emerald-500/[0.04] to-background">
          <div className="container mx-auto px-4 md:px-6 z-10 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-700/25 bg-emerald-50/50 dark:bg-emerald-950/20 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  <Sprout className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{localize("🌱 Sustainable Farm Operating System", "🌱 टिकाऊ कृषि संचालन प्रणाली", "🌱 ಸುಸ್ಥಿರ ಕೃಷಿ ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆ")}</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-serif font-black leading-[1.15] text-foreground">
                  FertiOpt AI<br/>
                  <span className="text-emerald-700 dark:text-emerald-400 font-serif font-black text-3xl md:text-5xl block mt-2">
                    {localize("Intelligent Farm Operating System", "बुद्धिमान फार्म ऑपरेटिंग सिस्टम", "ಬುದ್ಧಿವಂತ ಕೃಷಿ ಕಾರ್ಯಾಚರಣಾ ವ್ಯವಸ್ಥೆ")}
                  </span>
                </h1>

                <p className="text-base font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-widest">
                  {localize("Soil → Crop → Yield → Profit", "मिट्टी → फसल → उपज → लाभ", "ಮಣ್ಣು → ಬೆಳೆ → ಇಳುವರಿ → ಲಾಭ")}
                </p>

                <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-xl">
                  {localize(
                    "Calibrate soil nutrients, estimate seasonal weather compatibility, split NPK inputs to prevent environmental runoff, promote organic alternatives, and realize maximum APMC mandi profits.",
                    "मिट्टी के पोषक तत्वों को कैलिब्रेट करें, मौसम की अनुकूलता का अनुमान लगाएं, पर्यावरण के नुकसान को रोकने के लिए एनपीके को विभाजित करें, जैविक विकल्पों को बढ़ावा दें और अधिकतम लाभ प्राप्त करें।",
                    "ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳ ಸಮತೋಲನ ಕಾಯ್ದುಕೊಳ್ಳಿ, ಹವಾಮಾನ ಮಿತಿಗಳನ್ನು ಅಂದಾಜಿಸಿ, ರಸಗೊಬ್ಬರಗಳ ಪೋಲು ತಡೆಗಟ್ಟಿ, ಸಾವಯವ ಪದ್ಧತಿಯನ್ನು ಅಳವಡಿಸಿ ಮತ್ತು ಗರಿಷ್ಠ ಲಾಭ ಗಳಿಸಿ."
                  )}
                </p>

                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    onClick={() => setLocation('/setup')}
                    className="px-8 py-4 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
                  >
                    <span>{localize("Analyze My Farm", "खेत का विश्लेषण करें", "ನನ್ನ ಹೊಲ ವಿಶ್ಲೇಷಿಸಿ")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleLoadDemo}
                    className="px-8 py-4 bg-card hover:bg-emerald-500/5 text-foreground font-bold rounded-xl text-xs uppercase tracking-wider transition-all border border-border cursor-pointer flex items-center gap-2"
                  >
                    <span>{localize("View Demo Farm", "डेमो फार्म देखें", "ಡೆಮೊ ಫಾರ್ಮ್ ಪರಿಶೀಲಿಸಿ")}</span>
                    <Play className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 fill-current" />
                  </button>
                </div>
              </div>

              {/* Decorative Hero Emblem Card */}
              <div className="lg:col-span-5 p-8 rounded-3xl border border-border bg-card shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-500" />
                <h3 className="text-xs font-black uppercase text-emerald-700 dark:text-emerald-400 border-b border-border/40 pb-3 flex items-center justify-between">
                  <span>{localize("System Telemetry", "सिस्टम टेलीमेट्री", "ಸಿಸ್ಟಮ್ ಟೆಲಿಮೆಟ್ರಿ")}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </h3>
                
                <div className="space-y-4 pt-4 text-xs font-semibold">
                  <div className="flex justify-between items-center py-1 border-b border-border/20">
                    <span className="text-muted-foreground">{localize("Active District", "सक्रिय जिला", "ಸಕ್ರಿಯ ಜಿಲ್ಲೆ")}</span>
                    <span className="text-foreground font-black">Gadag, KA</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-border/20">
                    <span className="text-muted-foreground">{localize("Optimization Standard", "अनुकूलन मानक", "ಆಪ್ಟಿಮೈಸೇಶನ್ ಗುಣಮಟ್ಟ")}</span>
                    <span className="text-foreground font-black">Eco-NPK v4.2</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-border/20">
                    <span className="text-muted-foreground">{localize("Societal Impact Layer", "सामाजिक प्रभाव परत", "ಸಾಮಾಜಿಕ ಪ್ರಭಾವ")}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-black">{localize("Active (Low Chemicals)", "सक्रिय (कम रसायन)", "ಸಕ್ರಿಯ (ಕಡಿಮೆ ರಾಸಾಯನಿಕ)")}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Section 2 — Animated Live Stats Bar */}
        <section className="py-10 border-b border-border bg-[#0f1a12] dark:bg-[#070d09] text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/30 via-transparent to-transparent" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x md:divide-emerald-800/40">
              {[
                { end: 13, suffix: '', label: 'Intelligence Modules', sublabel: 'Soil → Profit pipeline', color: 'text-emerald-400' },
                { end: 40, suffix: '%', label: 'Fertilizer Waste Reduced', sublabel: 'Precision NPK optimization', color: 'text-amber-400' },
                { end: 30, suffix: '%', label: 'Water Savings Achieved', sublabel: 'Smart irrigation scheduling', color: 'text-blue-400' },
                { end: 100, suffix: '%', label: 'Crop Lifecycle Coverage', sublabel: 'Day 0 to Harvest', color: 'text-purple-400' },
              ].map(({ end, suffix, label, sublabel, color }) => (
                <div key={label} className="flex flex-col items-center text-center px-4 py-2 gap-1">
                  <AnimatedStatCounter end={end} suffix={suffix} color={color} />
                  <p className="text-sm font-bold text-white leading-tight">{label}</p>
                  <p className="text-[10px] text-slate-400">{sublabel}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3 — Real Problems Solved */}
        <section className="py-16 border-b border-border bg-card">
          <div className="container mx-auto px-4 space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-emerald-700 dark:text-emerald-400 font-extrabold tracking-widest text-xs uppercase block">Impact Metrics</span>
              <h2 className="text-3xl font-serif font-black text-foreground mt-1">Real Problems. Solved Visually.</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              <div className="p-6 rounded-2xl border border-border bg-background space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-500">Problem</span>
                  <p className="text-sm font-extrabold text-foreground">{localize("Excess Chemical Fertilizer Usage", "अत्यधिक रासायनिक उर्वरक का उपयोग", "ಅತಿಯಾದ ರಾಸಾಯನಿಕ ಗೊಬ್ಬರ ಬಳಕೆ")}</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/[0.03] border border-emerald-500/10 space-y-1.5">
                  <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400">Solution: Fertilizer Optimization</span>
                  <p className="text-base font-black text-emerald-600 dark:text-emerald-400">40% Lower Fertilizer Waste</p>
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-border bg-background space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-500">Problem</span>
                  <p className="text-sm font-extrabold text-foreground">{localize("Water Resource Wastage", "पानी के संसाधनों की बर्बादी", "ನೀರಿನ ಸಂಪನ್ಮೂಲಗಳ ಪೋಲು")}</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/[0.03] border border-emerald-500/10 space-y-1.5">
                  <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400">Solution: Irrigation Intelligence</span>
                  <p className="text-base font-black text-emerald-600 dark:text-emerald-400">30% Water Saving</p>
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-border bg-background space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-500">Problem</span>
                  <p className="text-sm font-extrabold text-foreground">{localize("Poor Crop Selection & Low ROI", "खराब फसल चयन और कम मुनाफा", "ತಪ್ಪಾದ ಬೆಳೆ ಆಯ್ಕೆ ಮತ್ತು ನಷ್ಟ")}</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/[0.03] border border-emerald-500/10 space-y-1.5">
                  <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400">Solution: Crop Recommendation</span>
                  <p className="text-base font-black text-emerald-600 dark:text-emerald-400">Higher ROI & Soil Stability</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Section 3 — Intelligence Highlights */}
        <section className="py-16 border-b border-border bg-background">
          <div className="container mx-auto px-4 space-y-12">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-emerald-700 dark:text-emerald-400 font-extrabold tracking-widest text-xs uppercase block">Decision Support</span>
              <h2 className="text-3xl font-serif font-black text-foreground mt-1">Platform Intelligence Highlights</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
              
              <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
                <span className="text-2xl">🧠</span>
                <h4 className="text-xs font-black uppercase text-foreground">{localize("13 Modules", "13 मॉड्यूल", "೧೩ ಮಾಡ್ಯೂಲ್‌ಗಳು")}</h4>
                <p className="text-[10px] text-muted-foreground">Unified agricultural intelligence pipeline</p>
              </div>

              <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
                <span className="text-2xl">⚡</span>
                <h4 className="text-xs font-black uppercase text-foreground">{localize("25+ Decisions", "25+ निर्णय", "೨೫+ ನಿರ್ಧಾರಗಳು")}</h4>
                <p className="text-[10px] text-muted-foreground">Automated from soil diagnostics to mandi sale</p>
              </div>

              <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
                <span className="text-2xl">🔄</span>
                <h4 className="text-xs font-black uppercase text-foreground">{localize("Soil to Profit", "मिट्टी से लाभ", "ಮಣ್ಣಿನಿಂದ ಲಾಭ")}</h4>
                <p className="text-[10px] text-muted-foreground">End-to-end full crop season companion</p>
              </div>

              <div className="p-5 rounded-2xl border border-border bg-card space-y-2">
                <span className="text-2xl">🌱</span>
                <h4 className="text-xs font-black uppercase text-foreground">{localize("Organic Balance", "जैविक संतुलन", "ಸಾವಯವ ಸಮತೋಲನ")}</h4>
                <p className="text-[10px] text-muted-foreground">Replacing excessive urea with biofertilizers</p>
              </div>

              <div className="p-5 rounded-2xl border border-border bg-card col-span-2 md:col-span-1 space-y-2">
                <span className="text-2xl">🌍</span>
                <h4 className="text-xs font-black uppercase text-foreground">{localize("Sustainability", "मृदा स्थिरता", "ಸುಸ್ಥಿರತೆ")}</h4>
                <p className="text-[10px] text-muted-foreground">Long-term soil structure recovery planning</p>
              </div>

            </div>
          </div>
        </section>

        {/* Section 4 — Interactive Pipeline Preview */}
        <section className="py-16 border-b border-border bg-card">
          <div className="container mx-auto px-4 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
              <div>
                <span className="text-emerald-700 dark:text-emerald-400 font-extrabold tracking-widest text-xs uppercase block">Neural Intelligence Flow</span>
                <h2 className="text-2xl font-serif font-black text-foreground mt-0.5">Interactive Pipeline Preview</h2>
              </div>
              <button
                onClick={() => setLocation('/intelligence')}
                className="px-4 py-2 border border-border bg-background hover:bg-emerald-500/5 text-xs font-bold text-emerald-700 dark:text-emerald-400 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>{localize("Open Intelligence Center", "इंटेलिजेंस केंद्र खोलें", "ಬುದ್ಧಿಮತ್ತೆ ಕೇಂದ್ರಕ್ಕೆ ಹೋಗಿ")}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 rounded-3xl bg-background border border-border flex gap-4 overflow-x-auto justify-between items-center hide-scrollbar shadow-inner">
              {[
                { id: 'soil', label: 'Soil' },
                { id: 'weather', label: 'Weather' },
                { id: 'crop', label: 'Crop' },
                { id: 'irrigation', label: 'Irrigation' },
                { id: 'disease', label: 'Disease' },
                { id: 'fertilizer', label: 'Fertilizer' },
                { id: 'yield', label: 'Yield' },
                { id: 'harvest', label: 'Harvest' },
                { id: 'economics', label: 'Economics' },
                { id: 'advisory', label: 'Advisory' }
              ].map((m, idx) => (
                <button
                  key={m.id}
                  onClick={() => setLocation('/intelligence')}
                  className="flex flex-col items-center gap-2 p-3.5 rounded-2xl hover:bg-emerald-500/5 transition-all shrink-0 cursor-pointer text-center min-w-[90px]"
                >
                  <span className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-xs font-black">{idx + 1}</span>
                  <span className="text-xs font-extrabold text-foreground">{m.label}</span>
                  <span className="text-[9px] text-muted-foreground uppercase font-black">View logic</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5 — Demo Farm Season Simulator ⭐ */}
        <section className="py-20 border-b border-border bg-background relative overflow-hidden">
          <div className="container mx-auto px-4 max-w-4xl space-y-10 relative z-10">
            <div className="text-center space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>{localize("Interactive Sandbox", "इंटरैक्टिव सैंडबॉक्स", "ಪರಸ್ಪರ ಸಂವಾದಾತ್ಮಕ")}</span>
              </span>
              <h2 className="text-3xl md:text-4xl font-serif font-black text-foreground">
                Demo Farm Season Simulator
              </h2>
              <p className="text-sm text-muted-foreground">
                District: <strong>Gadag</strong> · Crop: <strong>Jowar (Sorghum)</strong> · Target Yield: <strong>11.5 q/acre</strong>
              </p>
            </div>

            {/* Simulated Values Panel */}
            <div className="p-6 md:p-8 rounded-3xl border border-border bg-card shadow-xl space-y-6">
              
              {/* Day count & Stage display */}
              <div className="flex justify-between items-center border-b border-border/40 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase text-muted-foreground">{localize("Current Timeline Index", "समय सूचकांक", "ಕಾಲಮಿತಿ ಸೂಚ್ಯಂಕ")}</span>
                  <h3 className="text-3xl font-mono font-black text-emerald-700 dark:text-emerald-400 mt-0.5">Day {simDay}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black uppercase text-muted-foreground">{localize("Current Growth Stage", "विकास चरण", "ಬೆಳವಣಿಗೆಯ ಹಂತ")}</span>
                  <p className="text-base font-extrabold text-foreground mt-0.5">{simDetails.stage}</p>
                </div>
              </div>

              {/* Slider day control */}
              <div className="space-y-2">
                <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
                  <span>Day 0 (Sowing)</span>
                  <span>Day 35 (Vegetative)</span>
                  <span>Day 65 (Flowering)</span>
                  <span>Day 110 (Harvest)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="110"
                  value={simDay}
                  onChange={(e) => setSimDay(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-emerald-700 dark:accent-emerald-400 focus:outline-none"
                />
              </div>

              {/* Detail Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 text-xs font-semibold">
                
                <div className="p-4 rounded-xl border border-border bg-background space-y-1">
                  <span className="text-[9px] font-black uppercase text-amber-700 dark:text-amber-400 block">⚡ Nutrient Recommendation need</span>
                  <p className="text-foreground font-black">{simDetails.fert}</p>
                </div>

                <div className="p-4 rounded-xl border border-border bg-background space-y-1">
                  <span className="text-[9px] font-black uppercase text-rose-600 block">🚨 Disease & Pest Risk alert</span>
                  <p className="text-foreground font-black">{simDetails.disease}</p>
                </div>

                <div className="p-4 rounded-xl border border-border bg-background space-y-1">
                  <span className="text-[9px] font-black uppercase text-blue-700 dark:text-blue-400 block">💧 Irrigation & Water scheduling</span>
                  <p className="text-foreground font-black">{simDetails.water}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-border bg-background text-center space-y-1">
                    <span className="text-[9px] font-black uppercase text-muted-foreground block">Expected Yield</span>
                    <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">{simDetails.yield}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border bg-background text-center space-y-1">
                    <span className="text-[9px] font-black uppercase text-muted-foreground block">Expected Net Profit</span>
                    <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">{simDetails.profit}</p>
                  </div>
                </div>

              </div>

              {/* Informative alert bottom */}
              <div className="p-4 rounded-xl bg-emerald-500/[0.02] border border-emerald-500/10 text-center text-xs text-muted-foreground font-medium leading-relaxed">
                💡 This sandbox runs the actual backend neural outputs for Jowar crop in Gadag clay soil under kharif season rainfall telemetry (450mm).
              </div>

            </div>
          </div>
        </section>

        {/* Section 6 — Quick Navigation cards */}
        <section className="py-20 bg-card border-b border-border">
          <div className="container mx-auto px-4 space-y-12">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-emerald-700 dark:text-emerald-400 font-extrabold tracking-widest text-xs uppercase block">Decision Support Services</span>
              <h2 className="text-3xl font-serif font-black text-foreground mt-1">Farm Operating System Navigation</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              
              <div
                onClick={() => setLocation('/setup')}
                className="p-6 rounded-2xl border border-border bg-background card-hover cursor-pointer space-y-4"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-foreground">{localize("Analyze Farm", "खेत का विश्लेषण", "ಹೊಲ ವಿಶ್ಲೇಷಣೆ")}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Input N, P, K, pH, rainfall, and district telemetry parameters to run the diagnostic pipeline.</p>
              </div>

              <div
                onClick={() => setLocation('/library')}
                className="p-6 rounded-2xl border border-border bg-background card-hover cursor-pointer space-y-4"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-700 dark:text-purple-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-foreground">{localize("Crop Library", "फसल पुस्तकालय", "ಬೆಳೆ ಮಾಹಿತಿ ಗ್ರಂಥಾಲಯ")}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Examine duration, water requirements, and common diseases for 12 local varieties.</p>
              </div>

              <div
                onClick={() => setLocation('/academy')}
                className="p-6 rounded-2xl border border-border bg-background card-hover cursor-pointer space-y-4"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-700 dark:text-amber-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-foreground">{localize("Farmer Academy", "किसान अकादमी", "ರೈತ ಅಕಾಡೆಮಿ")}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Explore step-by-step soil sciences, compost recipes, and chemical dosage warning protocols.</p>
              </div>

              <div
                onClick={() => setLocation('/intelligence')}
                className="p-6 rounded-2xl border border-border bg-background card-hover cursor-pointer space-y-4"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-700 dark:text-cyan-400">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-foreground">{localize("Intelligence Center", "इंटेलिजेंस केंद्र", "ಬುದ್ಧಿಮತ್ತೆ ಕೇಂದ್ರ")}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Deconstruct the 13 integrated logic modules, algorithm workflows, and diagnostics.</p>
              </div>

              <div
                onClick={() => setLocation('/intelligence-report')}
                className="p-6 rounded-2xl border border-border bg-background card-hover cursor-pointer space-y-4"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-700 dark:text-indigo-400">
                  <Landmark className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-foreground">{localize("Reports", "आधिकारिक रिपोर्ट", "ವರದಿಗಳು")}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Generate printable diagnostic records, soil health cards, and sustainability statistics.</p>
              </div>

              <div
                onClick={() => {
                  const crop = localStorage.getItem('selected_crop');
                  const results = localStorage.getItem('last_run_results');
                  if (crop && results) {
                    setLocation('/?home=0');
                  } else {
                    handleLoadDemo();
                  }
                }}
                className="p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.02] card-hover cursor-pointer space-y-4"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                  <Sprout className="w-5 h-5 animate-pulse" />
                </div>
                <h3 className="text-base font-extrabold text-foreground">{localize("Farm Companion", "खेत साथी", "ಕೃಷಿ ಸಂಗಾತಿ")}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Access your active dashboard with stage tracker widgets (or launch demo Jowar farm companion).</p>
              </div>

            </div>
          </div>
        </section>

        {/* Core Project Message Bottom CTA */}
        <section className="py-20 bg-gradient-to-br from-emerald-800 to-emerald-950 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-30" />
          <div className="container mx-auto px-4 text-center z-10 relative space-y-6">
            <h2 className="text-3xl md:text-5xl font-serif font-black">{localize("Reduce Chemicals. Improve Soil Health.", "रासायनिक खाद कम करें। मिट्टी सुधारें।", "ರಾಸಾಯನಿಕ ಮುಕ್ತ ಮಣ್ಣು. ಸುಸ್ಥಿರ ಕೃಷಿ.")}</h2>
            <p className="text-xs md:text-sm text-emerald-100/80 max-w-xl mx-auto leading-relaxed">
              FertiOpt AI is dedicated to promoting crop rotation, increasing organic alternatives, protecting future soil fertility, and maximizing farmer margins.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setLocation('/setup')}
                className="px-10 py-5 bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold rounded-2xl text-xs uppercase tracking-wider transition-all shadow-2xl cursor-pointer inline-flex items-center gap-2"
              >
                <span>{localize("Start Soil Analysis Now", "खेत का विश्लेषण अभी शुरू करें", "ವಿಶ್ಲೇಷಣೆ ಈಗಲೇ ಪ್ರಾರಂಭಿಸಿ")}</span>
                <ArrowRight className="w-5 h-5 text-emerald-800" />
              </button>
            </div>
          </div>
        </section>

      </div>
    );
  }

  return (
    <FarmCompanion
      selectedCrop={selectedCrop!}
      runResults={runResults}
      language={language as 'en' | 'hi' | 'kn'}
      currentDay={currentDay}
      updateCurrentDay={updateCurrentDay}
      onReset={handleResetJourney}
      intel={{
        soil_result: candStages?.soil_analysis || report?.soil_result,
        weather_result: candStages?.weather_analysis || report?.weather_result,
        crop_result: candStages?.crop_suitability || report?.crop_result,
        decision_result: candStages?.crop_selection || report?.decision_result,
        irrigation_result: candStages?.irrigation_analysis || report?.irrigation_result,
        disease_result: candStages?.disease_analysis || report?.disease_result,
        fertilizer_result: candStages?.fertilizer_plan || report?.fertilizer_result,
        sowing_result: candStages?.sowing_analysis || report?.sowing_result,
        yield_result: candStages?.yield_analysis || report?.yield_result,
        harvest_result: candStages?.harvest_analysis || report?.harvest_result,
        market_result: candStages?.market_analysis || candStages?.market_selling_intel || report?.market_result,
        economic_result: candStages?.profit_analysis || report?.economic_result,
        unified_advisory: candStages?.ai_advisory || candStages?.smart_advisory || report?.unified_advisory,
        areaHectares: areaHectares,
      }}
    />
  );
}
