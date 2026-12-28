import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, ChevronRight, Award, TrendingUp, HelpCircle, Activity, ShieldCheck, ArrowRight, MapPin } from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip as RechartsTooltip
} from 'recharts';
import {
  getLocalizedCropName,
  fertilizerOptimizer,
  estimateProfit,
  analyzeWeatherIntelligence,
  analyzeMarketIntelligence,
  CROP_REQUIREMENTS,
  MARKET_VOLATILITY_DATA
} from '../smartFarmingEngine';

interface CropProfile {
  crop: string;
  confidence: number;
  suitabilityTag: string;
  riskLevel: string;
  soilSuitabilityScore: number;
  climateSuitabilityScore: number;
  irrigationReq: string;
  diseaseRisk: string;
  fertilizerReq: string;
  expectedYield: string;
  profitForecast: number;
  marketStability: string;
  investmentCost: number;
  expectedRevenue: number;
  whyPoints: string[];
  soilImpactScore: number;
  sustainabilityScore: number;
  organicSuitability: string;
  rotationBenefits: string;
}

export default function Explore() {
  const [, setLocation] = useLocation();
  const { language } = useLanguage();
  const [crops, setCrops] = useState<CropProfile[]>([]);
  const [selectedCropIndex, setSelectedCropIndex] = useState<number>(0);

  useEffect(() => {
    const runResultsStr = localStorage.getItem('last_run_results');
    if (!runResultsStr) {
      setLocation('/setup');
      return;
    }

    try {
      const runResults = JSON.parse(runResultsStr);
      const inputs = runResults.inputs;
      const cropResult = runResults.cropResult;

      const areaHectares = inputs.acres / 2.47105;
      const targetYieldScale = inputs.targetYieldScale || 1.0;
      
      const standardYields: Record<string, number> = {
        jowar: 25, maize: 55, cotton: 20, groundnut: 20, bengal_gram: 12,
        sunflower: 18, bajra: 22, wheat: 45, toor_dal: 12, soybean: 20, rice: 60, sugarcane: 600
      };

      const resolvedProfiles = cropResult.top_3_crops.map((c: any) => {
        const cropName = c.crop;

        // 1. Calculate fertilizer split for this crop
        const soilZn = inputs.znDef ? 0.3 : 1.2;
        const soilFe = inputs.feDef ? 4.0 : 8.0;
        const soilMn = inputs.mnDef ? 1.5 : 4.0;
        const soilS  = inputs.sDef  ? 30.0 : 50.0;
        const soilB  = inputs.bDef  ? 0.3 : 1.0;

        const tempVal = inputs.temperature || 28;
        const humVal = inputs.humidity || 60;

        const weatherRes = analyzeWeatherIntelligence(
          inputs.rainfall, tempVal, humVal, cropName, inputs.season, language
        );

        const stdYield = standardYields[cropName] || 20;
        const customTargetYield = targetYieldScale * stdYield;

        const plan = fertilizerOptimizer(
          cropName, inputs.n, inputs.p, inputs.k, inputs.ph, language,
          customTargetYield, inputs.rainfall, tempVal,
          soilZn, soilFe, soilMn, soilS, soilB
        ) as any;

        // 2. Estimate profit breakdown
        const baseProfit = estimateProfit(
          cropName, plan, areaHectares, language,
          inputs.district, c.climate_compatibility || 'Good',
          weatherRes.climate_risk,
          inputs.irrigationAvailable, inputs.irrigationType,
          null
        ) as any;

        const marketResult = analyzeMarketIntelligence(
          cropName, inputs.district,
          baseProfit.market_price || 0,
          baseProfit.revenue?.net_profit || 0,
          baseProfit.costs?.total_cost || 0,
          c.risk_level || 'Moderate',
          inputs.season, language
        ) as any;

        const profit = estimateProfit(
          cropName, plan, areaHectares, language,
          inputs.district, c.climate_compatibility || 'Good',
          weatherRes.climate_risk,
          inputs.irrigationAvailable, inputs.irrigationType,
          marketResult
        ) as any;

        // Calculate custom scores
        const soilScore = Math.round(Math.max(10, 100 - (c.deficit * 0.4 + c.ph_penalty)));
        const climateScore = Math.round(Math.max(10, 100 - (c.climate_penalty * 2.0)));

        const cropReq = CROP_REQUIREMENTS[cropName.toLowerCase()] || {
          water_requirement: 'medium',
          drought_tolerance: 'medium'
        };

        const volData = MARKET_VOLATILITY_DATA[cropName.toLowerCase()] || {
          demand_stability: 75
        };

        // Determine requirements
        const irrText = cropReq.water_requirement.toUpperCase().replace('_', ' ');
        const diseaseText = c.risk_level === 'High Risk' ? 'HIGH' : c.risk_level === 'Medium Risk' ? 'MEDIUM' : 'LOW';
        
        let fertText = 'MEDIUM';
        const totalFertKg = plan.Urea + plan.DAP + plan.MOP + plan.SSP;
        if (totalFertKg > 350) fertText = 'HIGH';
        else if (totalFertKg < 150) fertText = 'LOW';

        // "Why Crop" checklist items
        const whyList: string[] = [];
        if (soilScore > 80) whyList.push(language === 'hi' ? 'सर्वोत्तम मिट्टी अनुकूलता' : language === 'kn' ? 'ಉತ್ತಮ ಮಣ್ಣಿನ ಹೊಂದಾಣಿಕೆ' : 'Best soil compatibility');
        else whyList.push(language === 'hi' ? 'अनुकूल पीएच स्तर' : language === 'kn' ? 'ಸೂಕ್ತವಾದ ಪಿಎಚ್ ಮಟ್ಟ' : 'Suitable pH levels');

        if (climateScore > 80) whyList.push(language === 'hi' ? 'अनुकूल क्षेत्रीय मौसम' : language === 'kn' ? 'ಸೂಕ್ತ ಪ್ರಾದೇಶಿಕ ಹವಾಮಾನ' : 'Favorable regional weather');
        else whyList.push(language === 'hi' ? 'मध्यम जलवायु लचीलापन' : language === 'kn' ? 'ಮಧ್ಯಮ ಹವಾಮಾನ ಸಹಿಷ್ಣುತೆ' : 'Moderate climate resilience');

        if (volData.demand_stability > 75) whyList.push(language === 'hi' ? 'उच्च बाजार स्थिरता' : language === 'kn' ? 'ಹೆಚ್ಚಿನ ಮಾರುಕಟ್ಟೆ ಸ್ಥಿರತೆ' : 'High market demand & stability');
        else whyList.push(language === 'hi' ? 'स्थिर न्यूनतम समर्थन मूल्य (MSP)' : language === 'kn' ? 'ಸ್ಥಿರ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ (MSP)' : 'Stable MSP pricing floor');

        if (profit.revenue.net_profit > 80000) whyList.push(language === 'hi' ? 'उत्कृष्ट निवेश रिटर्न (ROI)' : language === 'kn' ? 'ಉತ್ತಮ ಹೂಡಿಕೆ ಲಾಭ (ROI)' : 'Excellent expected ROI & Net margins');
        else whyList.push(language === 'hi' ? 'स्थिर वित्तीय रिटर्न' : language === 'kn' ? 'ಸ್ಥಿರ ಹಣಕಾಸು ಆದಾಯ' : 'Steady financial returns');

        // Sustainability metrics based on crop types
        const cropKey = cropName.toLowerCase();
        let soilImpactScore = 70;
        let sustainabilityScore = 75;
        let organicSuitability = 'MEDIUM';
        let rotationBenefits = 'Nutrient Addition';

        if (cropKey === 'groundnut' || cropKey === 'bengal_gram' || cropKey === 'toor_dal' || cropKey === 'soybean') {
          soilImpactScore = 95; // Excellent nitrogen fixation
          sustainabilityScore = 94;
          organicSuitability = 'HIGH';
          rotationBenefits = language === 'hi' ? 'नाइट्रोजन स्थिरीकरण और मृदा वातन' : language === 'kn' ? 'ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣ ಮತ್ತು ಮಣ್ಣಿನ ಸುಧಾರಣೆ' : 'Nitrogen Fixation & Soil Aeration';
        } else if (cropKey === 'jowar' || cropKey === 'bajra' || cropKey === 'wheat') {
          soilImpactScore = 88; // Medium-high
          sustainabilityScore = 85;
          organicSuitability = 'HIGH';
          rotationBenefits = language === 'hi' ? 'बायोमास जोड़ना और खरपतवार दमन' : language === 'kn' ? 'ಜೈವಿಕ ದ್ರವ್ಯವರ್ಧನೆ ಮತ್ತು ಕಳೆ ನಿವಾರಣೆ' : 'Biomass Addition & Weed Suppression';
        } else if (cropKey === 'cotton') {
          soilImpactScore = 55; // High nutrient feeder
          sustainabilityScore = 60;
          organicSuitability = 'MEDIUM';
          rotationBenefits = language === 'hi' ? 'गहरी जड़ पैठ और वातन' : language === 'kn' ? 'ಬೇರಿನ ಆಳವಾದ ನುಗ್ಗುವಿಕೆ' : 'Deep Root Penetration & Aeration';
        } else if (cropKey === 'maize' || cropKey === 'rice' || cropKey === 'sugarcane') {
          soilImpactScore = 65;
          sustainabilityScore = 65;
          organicSuitability = 'MEDIUM';
          rotationBenefits = language === 'hi' ? 'उच्च फसल अवशेष जोड़' : language === 'kn' ? 'ಹೆಚ್ಚಿನ ಬೆಳೆ ತ್ಯಾಜ್ಯ ಸೇರ್ಪಡೆ' : 'High Crop Residue Addition';
        } else if (cropKey === 'sunflower') {
          soilImpactScore = 72;
          sustainabilityScore = 70;
          organicSuitability = 'MEDIUM';
          rotationBenefits = language === 'hi' ? 'गहरी जड़ पोषक तत्व पुनर्प्राप्ति' : language === 'kn' ? 'ಆಳವಾದ ಬೇರಿನ ಪೋಷಕಾಂಶ ಹಿಂಪಡೆಯುವಿಕೆ' : 'Deep Root Nutrient Retrieval';
        }

        return {
          crop: cropName,
          confidence: c.confidence,
          suitabilityTag: c.suitability_tag,
          riskLevel: c.risk_level,
          soilSuitabilityScore: soilScore,
          climateSuitabilityScore: climateScore,
          irrigationReq: irrText,
          diseaseRisk: diseaseText,
          fertilizerReq: fertText,
          expectedYield: `${Math.round(customTargetYield * areaHectares)} q (${(Math.round((customTargetYield / 2.47105) * 10) / 10).toFixed(1)} q/acre)`,
          profitForecast: Math.round(profit.revenue.net_profit),
          marketStability: volData.demand_stability > 80 ? 'HIGH' : volData.demand_stability > 60 ? 'MEDIUM' : 'LOW',
          investmentCost: Math.round(profit.costs.total_cost),
          expectedRevenue: Math.round(profit.revenue.gross_revenue),
          whyPoints: whyList.slice(0, 4),
          soilImpactScore,
          sustainabilityScore,
          organicSuitability,
          rotationBenefits
        };
      });

      setCrops(resolvedProfiles);
    } catch (e) {
      console.error(e);
      setLocation('/setup');
    }
  }, [setLocation, language]);

  const handleSelectCrop = (cropName: string) => {
    localStorage.setItem('selected_crop', cropName);
    
    // Set Day 0 start date in companion state
    const companionState = {
      selectedCrop: cropName,
      startDate: new Date().toISOString(),
      currentDay: 0
    };
    localStorage.setItem('companion_state', JSON.stringify(companionState));

    setLocation('/');
  };

  const localize = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  if (crops.length === 0) return null;

  const activeProfile = crops[selectedCropIndex];

  // ─── Radar chart data ────────────────────────────────────────────────────
  const radarData = [
    { axis: 'Soil Fit',       ...Object.fromEntries(crops.map((c, i) => [i === 0 ? 'gold' : i === 1 ? 'silver' : 'bronze', c.soilSuitabilityScore])) },
    { axis: 'Climate',        ...Object.fromEntries(crops.map((c, i) => [i === 0 ? 'gold' : i === 1 ? 'silver' : 'bronze', c.climateSuitabilityScore])) },
    { axis: 'Sustainability', ...Object.fromEntries(crops.map((c, i) => [i === 0 ? 'gold' : i === 1 ? 'silver' : 'bronze', c.sustainabilityScore])) },
    { axis: 'Market',         ...Object.fromEntries(crops.map((c, i) => [i === 0 ? 'gold' : i === 1 ? 'silver' : 'bronze', c.marketStability === 'HIGH' ? 90 : c.marketStability === 'MEDIUM' ? 65 : 40])) },
    { axis: 'Profit',         ...Object.fromEntries(crops.map((c, i) => [i === 0 ? 'gold' : i === 1 ? 'silver' : 'bronze', Math.min(95, Math.round(c.confidence))])) },
    { axis: 'Soil Impact',    ...Object.fromEntries(crops.map((c, i) => [i === 0 ? 'gold' : i === 1 ? 'silver' : 'bronze', c.soilImpactScore])) },
  ];
  const radarKeys = ['gold', 'silver', 'bronze'] as const;
  const radarColors = ['#10b981', '#f59e0b', '#94a3b8'];

  return (
    <div className="flex-1 bg-background text-foreground transition-colors duration-300 py-12 px-4">
      <div className="container mx-auto max-w-5xl space-y-8">
        
        {/* Back navigation */}
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setLocation('/setup')}
            className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{localize('Back to Setup', 'पीछे जाएं', 'ಸೆಟಪ್‌ಗೆ ಹಿಂತಿರುಗಿ')}</span>
          </button>
          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/55 uppercase tracking-wider">
            {localize('Comparison Center', 'तुलना केंद्र', 'ತುಲನಾ ಕೇಂದ್ರ')}
          </span>
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h2 className="text-3xl font-serif font-black text-foreground">
            {localize('🥇 Top Recommended Crops', '🥇 शीर्ष अनुशंसित फसलें', '🥇 ಉನ್ನತ ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳು')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {localize(
              'Select a crop below to compare details and start your digital farming journey.',
              'विवरणों की तुलना करने और अपनी डिजिटल कृषि यात्रा शुरू करने के लिए नीचे एक फसल चुनें।',
              'ವಿವರಗಳನ್ನು ಹೋಲಿಸಲು ಮತ್ತು ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಕೃಷಿ ಪ್ರಯಾಣವನ್ನು ಪ್ರಾರಂಭಿಸಲು ಕೆಳಗೆ ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡಿ.'
            )}
          </p>
        </div>

        {/* ══ RADAR CHART — Crop Spider Web Comparison ══ */}
        <div className="rounded-3xl border-2 border-emerald-500/20 bg-card shadow-xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-emerald-500/10 to-transparent border-b border-border flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                🕸️ {localize('Crop Intelligence Radar', 'फसल बुद्धिमत्ता रडार', 'ಬೆಳೆ ಬುದ್ಧಿಮತ್ತೆ ರೇಡಾರ್')}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {localize('6-axis comparison: Soil · Climate · Sustainability · Market · Profit · Impact', '6 आयामी तुलना', '6-ಆಯಾಮದ ತುಲನೆ')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {crops.map((c, i) => (
                <div key={c.crop} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ background: radarColors[i] }} />
                  <span className="text-[10px] font-bold text-foreground">{getLocalizedCropName(c.crop, language)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="rgba(0,0,0,0.08)" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fontWeight: 700, fill: 'currentColor' }} className="text-muted-foreground" />
                <RechartsTooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 12, fontSize: 11 }} />
                {radarKeys.map((key, i) => (
                  <Radar key={key} name={getLocalizedCropName(crops[i]?.crop || '', language)} dataKey={key}
                    stroke={radarColors[i]} fill={radarColors[i]} fillOpacity={0.12} strokeWidth={2} />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ══ CROP BATTLE TABLE ══ */}
        <div className="rounded-3xl border-2 border-emerald-500/20 bg-card shadow-xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-emerald-500/10 to-transparent border-b border-border flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                ⚔️ {localize('Crop Battle — Head-to-Head Comparison', 'फसल युद्ध — आमने-सामने तुलना', 'ಬೆಳೆ ಯುದ್ಧ — ತುಲನೆ')}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {localize('Compare key factors before deciding', 'निर्णय लेने से पहले मुख्य कारकों की तुलना करें', 'ನಿರ್ಧರಿಸುವ ಮೊದಲು ಪ್ರಮುಖ ಅಂಶಗಳನ್ನು ಹೋಲಿಸಿ')}
              </p>
            </div>
            <span className="text-2xl">⚔️</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-5 py-3 font-black text-muted-foreground uppercase tracking-wider text-[10px] w-36">Factor</th>
                  {crops.map((p, idx) => (
                    <th key={p.crop} className="px-4 py-3 text-center font-black text-foreground">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-lg">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</span>
                        <span className="text-sm font-black">{getLocalizedCropName(p.crop, language)}</span>
                        {idx === 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[9px] text-emerald-700 dark:text-emerald-400 font-black">⭐ AI Pick</span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {[
                  {
                    label: localize('Net Profit', 'शुद्ध लाभ', 'ನಿವ್ವಳ ಲಾಭ'),
                    icon: '💰',
                    values: crops.map(p => ({ text: `₹${p.profitForecast.toLocaleString('en-IN')}`, color: 'text-emerald-700 dark:text-emerald-400 font-black' }))
                  },
                  {
                    label: localize('Water Needs', 'पानी की जरूरत', 'ನೀರಿನ ಅಗತ್ಯ'),
                    icon: '💧',
                    values: crops.map(p => ({ text: p.irrigationReq, color: p.irrigationReq === 'HIGH' ? 'text-rose-600' : p.irrigationReq === 'MEDIUM' ? 'text-amber-600' : 'text-emerald-600 dark:text-emerald-400' }))
                  },
                  {
                    label: localize('Disease Risk', 'रोग जोखिम', 'ರೋಗದ ಅಪಾಯ'),
                    icon: '🐛',
                    values: crops.map(p => ({ text: p.diseaseRisk, color: p.diseaseRisk === 'HIGH' ? 'text-rose-600' : p.diseaseRisk === 'MEDIUM' ? 'text-amber-600' : 'text-emerald-600 dark:text-emerald-400' }))
                  },
                  {
                    label: localize('Soil Impact', 'मृदा प्रभाव', 'ಮಣ್ಣಿನ ಪ್ರಭಾವ'),
                    icon: '🌍',
                    values: crops.map(p => ({ text: `${p.soilImpactScore}/100`, color: p.soilImpactScore >= 85 ? 'text-emerald-600 dark:text-emerald-400 font-black' : p.soilImpactScore >= 65 ? 'text-amber-600' : 'text-rose-600' }))
                  },
                  {
                    label: localize('Sustainability', 'स्थिरता', 'ಸುಸ್ಥಿರತೆ'),
                    icon: '🌱',
                    values: crops.map(p => ({
                      text: p.sustainabilityScore >= 85 ? '🟢 Excellent' : p.sustainabilityScore >= 65 ? '🟡 Good' : '🔴 Moderate',
                      color: ''
                    }))
                  },
                  {
                    label: localize('Market Stability', 'बाजार स्थिरता', 'ಮಾರುಕಟ್ಟೆ ಸ್ಥಿರತೆ'),
                    icon: '📈',
                    values: crops.map(p => ({ text: p.marketStability, color: p.marketStability === 'HIGH' ? 'text-emerald-600 dark:text-emerald-400' : p.marketStability === 'MEDIUM' ? 'text-amber-600' : 'text-rose-600' }))
                  },
                  {
                    label: localize('Water Risk', 'जल जोखिम', 'ನೀರಿನ ಅಪಾಯ'),
                    icon: '🚦',
                    values: crops.map(p => ({ 
                      text: p.irrigationReq === 'HIGH' || p.irrigationReq === 'VERY HIGH' ? '🔴 High' : p.irrigationReq === 'MEDIUM' ? '🟡 Medium' : '🟢 Low',
                      color: ''
                    }))
                  },
                  {
                    label: localize('Organic Fit', 'जैविक उपयुक्तता', 'ಸಾವಯವ ಸೂಕ್ತತೆ'),
                    icon: '🌿',
                    values: crops.map(p => ({ text: p.organicSuitability, color: p.organicSuitability === 'HIGH' ? 'text-emerald-600 dark:text-emerald-400' : p.organicSuitability === 'MEDIUM' ? 'text-amber-600' : 'text-slate-500' }))
                  },
                ].map(row => (
                  <tr key={row.label} className="hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3 font-bold text-foreground whitespace-nowrap">
                      <span className="mr-1.5">{row.icon}</span>{row.label}
                    </td>
                    {row.values.map((v, i) => (
                      <td key={i} className={`px-4 py-3 text-center font-bold ${v.color} ${i === 0 ? 'bg-emerald-500/[0.03]' : ''}`}>
                        {v.text}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Crop Recommendation Cards (🥇, 🥈, 🥉) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {crops.map((profile, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
            const isActive = selectedCropIndex === idx;
            const districtBonus = (profile as any).districtPriorityBonus || 0;

            return (
              <motion.div
                whileHover={{ y: -4 }}
                key={profile.crop}
                onClick={() => setSelectedCropIndex(idx)}
                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                  isActive 
                    ? 'border-emerald-600 dark:border-emerald-400 bg-card shadow-xl scale-102 ring-2 ring-emerald-500/10' 
                    : 'border-border bg-card/65 dark:bg-card/20 hover:border-border/60 hover:shadow-md'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-2xl">{medal}</span>
                  <div className="text-right space-y-1">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-wider block">
                        {localize('Confidence', 'विश्वास', 'ವಿಶ್ವಾಸ')}
                      </span>
                      <span className="text-lg font-mono font-black text-emerald-700 dark:text-emerald-400">
                        {profile.confidence}%
                      </span>
                    </div>
                    {districtBonus > 5 && (
                      <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                        <MapPin className="w-2.5 h-2.5 text-amber-600" />
                        <span className="text-[9px] font-black text-amber-600">{localize('District Pick', 'जिला चयन', 'ಜಿಲ್ಲಾ ಆಯ್ಕೆ')}</span>
                      </div>
                    )}
                  </div>
                </div>

                <h4 className="text-2xl font-serif font-black uppercase text-foreground tracking-wide mb-1">
                  {getLocalizedCropName(profile.crop, language)}
                </h4>
                
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 dark:bg-emerald-950/40 text-muted-foreground uppercase border border-border/40 mb-3">
                  {localize(profile.suitabilityTag, profile.suitabilityTag, profile.suitabilityTag)}
                </span>

                {/* Market Volatility Gauge */}
                <div className="mb-3 space-y-1">
                  <div className="flex justify-between text-[9px] font-bold">
                    <span className="text-muted-foreground">{localize('Market Stability', 'बाजार', 'ಮಾರುಕಟ್ಟೆ')}</span>
                    <span className={profile.marketStability === 'HIGH' ? 'text-emerald-600' : profile.marketStability === 'MEDIUM' ? 'text-amber-600' : 'text-rose-500'}>
                      {profile.marketStability}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${profile.marketStability === 'HIGH' ? 'bg-emerald-500' : profile.marketStability === 'MEDIUM' ? 'bg-amber-500' : 'bg-rose-500'}`}
                      initial={{ width: 0 }}
                      animate={{ width: profile.marketStability === 'HIGH' ? '90%' : profile.marketStability === 'MEDIUM' ? '60%' : '30%' }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                    />
                  </div>
                </div>

                <div className="border-t border-border/40 pt-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{localize('Net Profit Forecast', 'अपेक्षित लाभ', 'ನಿರೀಕ್ಷಿತ ಲಾಭ')}:</span>
                    <span className="font-black text-emerald-700 dark:text-emerald-400">₹{profile.profitForecast.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{localize('Water Risk', 'जल जोखिम', 'ನೀರಿನ ಅಪಾಯ')}:</span>
                    <span className="font-bold">
                      {profile.irrigationReq === 'HIGH' || profile.irrigationReq === 'VERY HIGH' ? '🔴 High' : profile.irrigationReq === 'MEDIUM' ? '🟡 Med' : '🟢 Low'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{localize('Est. Duration', 'अनुमानित अवधि', 'ನಿರೀಕ್ಷಿತ ಅವಧಿ')}:</span>
                    <span className="font-bold text-foreground">
                      {profile.crop === 'cotton' ? '180' : profile.crop === 'groundnut' ? '130' : profile.crop === 'jowar' ? '110' : '120'} {localize('Days', 'दिन', 'ದಿನಗಳು')}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Detailed Comparison Profile of Active Crop Selection */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProfile.crop}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="p-6 md:p-8 rounded-2xl border border-border bg-card shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-8 relative overflow-hidden"
          >
            {/* Why Selection Checklist (Left column) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {localize('Deep Suitability Diagnostics', 'गहन उपयुक्तता विश्लेषण', 'ಆಳವಾದ ಸೂಕ್ತತೆಯ ರೋಗನಿರ್ಣಯ')}
                </p>
                <h3 className="text-2xl font-serif font-black text-foreground">
                  Why {getLocalizedCropName(activeProfile.crop, language)}?
                </h3>
              </div>

              <div className="space-y-3">
                {activeProfile.whyPoints.map((point, index) => (
                  <div key={index} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-emerald-500/5 dark:bg-emerald-400/5 border border-emerald-500/10">
                    <div className="w-5 h-5 rounded-full bg-emerald-600 dark:bg-emerald-400 flex items-center justify-center text-white text-[10px] shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold text-foreground">{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Requirement Metrics & Cost Matrix (Right column) */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              
              {/* Core Requirement Categories Table */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground border-b border-border/40 pb-2">
                  {localize('Agronomic Resource Requirements', 'कृषि संसाधन आवश्यकताएँ', 'ಕೃಷಿ ಸಂಪನ್ಮೂಲ ಅವಶ್ಯಕತೆಗಳು')}
                </h4>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {/* Water */}
                  <div className="p-3 rounded-xl border border-border bg-background/50 text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Water Requirement', 'पानी की आवश्यकता', 'ನೀರಿನ ಅವಶ್ಯಕತೆ')}</p>
                    <p className="text-sm font-black text-foreground mt-1">{activeProfile.irrigationReq}</p>
                  </div>
                  {/* Fertilizer */}
                  <div className="p-3 rounded-xl border border-border bg-background/50 text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Fertilizer Input', 'उर्वरक आवश्यकता', 'ರಸಗೊಬ್ಬರ ಅವಶ್ಯಕತೆ')}</p>
                    <p className="text-sm font-black text-foreground mt-1">{activeProfile.fertilizerReq}</p>
                  </div>
                  {/* Disease Risk */}
                  <div className="p-3 rounded-xl border border-border bg-background/50 text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Disease Outbreak Risk', 'रोग जोखिम', 'ರೋಗದ ಅಪಾಯ')}</p>
                    <p className="text-sm font-black text-foreground mt-1">{activeProfile.diseaseRisk}</p>
                  </div>
                  {/* Market demand */}
                  <div className="p-3 rounded-xl border border-border bg-background/50 text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Market Stability', 'बाजार स्थिरता', 'ಮಾರುಕಟ್ಟೆ ಸ್ಥಿರತೆ')}</p>
                    <p className="text-sm font-black text-foreground mt-1">{activeProfile.marketStability}</p>
                  </div>
                  {/* Expected Yield */}
                  <div className="p-3 rounded-xl border border-border bg-background/50 text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Expected Yield', 'अपेक्षित उपज', 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ')}</p>
                    <p className="text-sm font-black text-foreground mt-1">{activeProfile.expectedYield}</p>
                  </div>
                  {/* Soil Suitability Score */}
                  <div className="p-3 rounded-xl border border-border bg-background/50 text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Soil Compatibility', 'मिट्टी उपयुक्तता', 'ಮಣ್ಣಿನ ಹೊಂದಾಣಿಕೆ')}</p>
                    <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1">{activeProfile.soilSuitabilityScore}/100</p>
                  </div>
                </div>
              </div>

              {/* 🌱 Soil Sustainability Layer */}
              <div className="space-y-4 pt-4 border-t border-border/40">
                <h4 className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {localize('🌱 Soil Sustainability Intelligence', '🌱 मृदा स्थिरता इंटेलिजेंस', '🌱 ಮಣ್ಣಿನ ಸ್ಥಿರತೆ ಬುದ್ಧಿಮತ್ತೆ')}
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Soil Impact Score */}
                  <div className="p-3 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.02] text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Soil Health Impact', 'मृदा स्वास्थ्य प्रभाव', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಪ್ರಭಾವ')}</p>
                    <p className="text-sm font-black text-emerald-700 dark:text-emerald-400 mt-1">{activeProfile.soilImpactScore}/100</p>
                  </div>
                  {/* Sustainability Score */}
                  <div className="p-3 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.02] text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Sustainability Score', 'स्थिरता स्कोर', 'ಸ್ಥಿರತೆ ಸ್ಕೋರ್')}</p>
                    <p className="text-sm font-black text-emerald-700 dark:text-emerald-400 mt-1">{activeProfile.sustainabilityScore}/100</p>
                  </div>
                  {/* Organic Farming Suitability */}
                  <div className="p-3 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.02] text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Organic Suitability', 'जैविक उपयुक्तता', 'ಸಾವಯವ ಸೂಕ್ತತೆ')}</p>
                    <p className="text-sm font-black text-emerald-700 dark:text-emerald-400 mt-1">{activeProfile.organicSuitability}</p>
                  </div>
                  {/* Weather Match */}
                  <div className="p-3 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.02] text-center">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Weather Compatibility', 'मौसम अनुकूलता', 'ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ')}</p>
                    <p className="text-sm font-black text-emerald-700 dark:text-emerald-400 mt-1">{activeProfile.climateSuitabilityScore}/100</p>
                  </div>
                </div>
                {/* Crop Rotation Benefits */}
                <div className="p-3.5 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.03] text-xs">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">
                    🔄 {localize('Crop Rotation & Recovery Benefits', 'फसल चक्र और सुधार लाभ', 'ಬೆಳೆ ಸರದಿ ಮತ್ತು ಮಣ್ಣು ಸುಧಾರಣೆ ಲಾಭ')}:
                  </span>
                  <span className="text-muted-foreground font-medium">{activeProfile.rotationBenefits}</span>
                </div>
              </div>

              {/* Economic Returns Matrix */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-emerald-950/10 border border-border/40 grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Total Investment', 'कुल निवेश लागत', 'ಒಟ್ಟು ಹೂಡಿಕೆ ವೆಚ್ಚ')}</p>
                  <p className="text-base font-black text-rose-600 dark:text-rose-400 mt-1">₹{activeProfile.investmentCost.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Estimated Gross Revenue', 'अपेक्षित राजस्व', 'ಒಟ್ಟು ನಿರೀಕ್ಷಿತ ಆದಾಯ')}</p>
                  <p className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-1">₹{activeProfile.expectedRevenue.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-muted-foreground">{localize('Net Profit Forecast', 'शुद्ध अपेक्षित लाभ', 'ನಿವ್ವಳ ನಿರೀಕ್ಷಿತ ಲಾಭ')}</p>
                  <p className="text-lg font-black text-emerald-700 dark:text-emerald-400 mt-0.5">₹{activeProfile.profitForecast.toLocaleString('en-IN')}</p>
                </div>
              </div>

              {/* Crop Selection Button */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setLocation('/intelligence-report')}
                  className="flex-1 py-4 border-2 border-emerald-600/35 hover:border-emerald-600/60 dark:border-emerald-500/25 dark:hover:border-emerald-500/50 hover:bg-emerald-600/5 text-emerald-800 dark:text-emerald-400 font-bold rounded-xl text-sm tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Activity className="w-5 h-5" />
                  <span>
                    {localize(
                      'Explore Detailed Analysis',
                      'विस्तृत विश्लेषण देखें',
                      'ವಿವರವಾದ ವಿಶ್ಲೇಷಣೆ ಅನ್ವೇಷಿಸಿ'
                    )}
                  </span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleSelectCrop(activeProfile.crop)}
                  className="flex-1 py-4 bg-emerald-700 dark:bg-emerald-600 hover:bg-emerald-800 dark:hover:bg-emerald-500 text-white font-bold rounded-xl text-sm tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>
                    {localize(
                      `Select ${getLocalizedCropName(activeProfile.crop, language)} & Launch Companion Mode`,
                      `${getLocalizedCropName(activeProfile.crop, language)} का चयन करें और साथी मोड लॉन्च करें`,
                      `${getLocalizedCropName(activeProfile.crop, language)} ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಕೃಷಿ ಸಂಗಾತಿ ಮೋಡ್ ಪ್ರಾರಂಭಿಸಿ`
                    )}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>

            </div>

          </motion.div>
        </AnimatePresence>

      </div>

      {/* ══ NEXT STEP CTA ══ */}
      <div className="mt-4 mx-4 mb-8">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-500/8 via-emerald-600/5 to-teal-500/8 p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                {localize('What\'s Next?', 'आगे क्या?', 'ಮುಂದೇನು?')}
              </p>
              <p className="text-lg font-serif font-black text-foreground mt-0.5">
                {localize('Select a Crop & Start Farm Companion', 'फसल चुनें और साथी मोड शुरू करें', 'ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಸಂಗಾತಿ ಮೋಡ್ ಪ್ರಾರಂಭಿಸಿ')}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {localize('Track daily tasks, fertilizer schedule & economics in real-time', 'दैनिक कार्य, उर्वरक अनुसूची और अर्थशास्त्र ट्रैक करें', 'ದೈನಿಕ ಕಾರ್ಯ, ರಸಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿ ಮತ್ತು ಅರ್ಥಶಾಸ್ತ್ರ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ')}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => handleSelectCrop(activeProfile.crop)}
              className="shrink-0 flex items-center gap-2.5 px-8 py-4 bg-emerald-700 dark:bg-emerald-600 hover:bg-emerald-800 text-white font-black rounded-2xl text-sm tracking-wider transition-all shadow-xl cursor-pointer"
            >
              <span>🌾 {localize('Open Farm Companion', 'कृषि साथी खोलें', 'ಕೃಷಿ ಸಂಗಾತಿ ತೆರೆಯಿರಿ')}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
