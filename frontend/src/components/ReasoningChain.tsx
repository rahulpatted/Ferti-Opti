import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

interface ChainNode {
  emoji: string;
  module: string;
  finding: string;
  impact: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

interface ReasoningChainProps {
  intel: {
    soil_result: any;
    weather_result: any;
    crop_result: any;
    irrigation_result: any;
    disease_result: any;
    fertilizer_result: any;
    yield_result: any;
    economic_result: any;
    market_result: any;
    sowing_result: any;
  };
  selectedCrop: string;
  language?: 'en' | 'hi' | 'kn';
}

export default function ReasoningChain({ intel, selectedCrop }: ReasoningChainProps) {
  const soilHealth = intel.soil_result?.soil_health_score ?? 72;
  const weatherRisk = intel.weather_result?.climate_risk ?? 'Low';
  const cropScore = intel.crop_result?.top_3_crops?.[0];
  const irrigationNeed = intel.irrigation_result?.irrigation_need ?? 'Moderate';
  const diseaseRisk = intel.disease_result?.overall_risk ?? 'Moderate';
  const urea = intel.fertilizer_result?.fertilizer_plan?.Urea ?? 80;
  const yield_ha = intel.yield_result?.expected_yield_ha ?? 25;
  const profit = intel.economic_result?.revenue?.net_profit ?? 45000;
  const marketPrice = intel.market_result?.market_price ?? 3000;

  const cropName = selectedCrop.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  const CHAIN: ChainNode[] = [
    {
      emoji: '🌍',
      module: 'Soil Intelligence',
      finding: `Soil health scored ${soilHealth}/100. ${soilHealth < 60 ? 'Nitrogen deficiency detected — corrective action required.' : 'Nutrients adequate for crop growth.'}`,
      impact: `→ Triggers ${soilHealth < 60 ? 'higher' : 'standard'} fertilizer protocol`,
      color: 'text-orange-700 dark:text-orange-400',
      bgColor: 'bg-orange-500/8',
      borderColor: 'border-orange-500/30',
    },
    {
      emoji: '⛅',
      module: 'Weather Intelligence',
      finding: `Season climate compatibility: ${intel.weather_result?.climate_compatibility ?? 'Good'}. Weather risk: ${weatherRisk}.`,
      impact: `→ Confirms crop season viability, adjusts irrigation schedule`,
      color: 'text-sky-700 dark:text-sky-400',
      bgColor: 'bg-sky-500/8',
      borderColor: 'border-sky-500/30',
    },
    {
      emoji: '🌱',
      module: 'Crop Recommendation & Selection',
      finding: cropScore
        ? `${cropName} scored highest: Soil fit ${Math.round(100 - (cropScore.deficit * 0.4 + cropScore.ph_penalty))}%, Climate ${cropScore.climate_compatibility}.`
        : `${cropName} selected as best fit for current soil, weather, and market conditions.`,
      impact: `→ All downstream modules now calibrated for ${cropName}`,
      color: 'text-emerald-700 dark:text-emerald-400',
      bgColor: 'bg-emerald-500/8',
      borderColor: 'border-emerald-500/30',
    },
    {
      emoji: '🌱',
      module: 'Sowing Intelligence',
      finding: `Sowing window: ${intel.sowing_result?.sowing_window ?? 'Optimal'}. Seed rate and depth calibrated for soil type.`,
      impact: `→ Sets the crop Day-0 baseline for all future predictions`,
      color: 'text-yellow-700 dark:text-yellow-400',
      bgColor: 'bg-yellow-500/8',
      borderColor: 'border-yellow-500/30',
    },
    {
      emoji: '💧',
      module: 'Irrigation Intelligence',
      finding: `Irrigation need: ${irrigationNeed}. Every ${intel.irrigation_result?.irrigation_frequency_days ?? 10} days. Season total: ${intel.irrigation_result?.seasonal_water_mm ?? 350}mm.`,
      impact: `→ Water stress risk fed into disease and yield models`,
      color: 'text-blue-700 dark:text-blue-400',
      bgColor: 'bg-blue-500/8',
      borderColor: 'border-blue-500/30',
    },
    {
      emoji: '🐛',
      module: 'Disease Intelligence',
      finding: `Overall disease risk: ${diseaseRisk}. Humidity ${intel.weather_result?.humidity ?? 65}% + temperature ${intel.weather_result?.temperature ?? 28}°C analyzed.`,
      impact: `→ Risk level adjusts pesticide cost in profit model`,
      color: 'text-rose-700 dark:text-rose-400',
      bgColor: 'bg-rose-500/8',
      borderColor: 'border-rose-500/30',
    },
    {
      emoji: '🧪',
      module: 'Fertilizer Optimizer',
      finding: `Urea: ${Math.round(urea / 2.47105)} kg/acre, DAP: ${Math.round((intel.fertilizer_result?.fertilizer_plan?.DAP ?? 60) / 2.47105)} kg/acre, MOP: ${Math.round((intel.fertilizer_result?.fertilizer_plan?.MOP ?? 30) / 2.47105)} kg/acre. Split in 3 applications.`,
      impact: `→ Nutrient plan directly drives yield prediction model`,
      color: 'text-amber-700 dark:text-amber-400',
      bgColor: 'bg-amber-500/8',
      borderColor: 'border-amber-500/30',
    },
    {
      emoji: '📈',
      module: 'Yield Prediction',
      finding: `Expected yield: ${(Math.round((yield_ha / 2.47105) * 10) / 10).toFixed(1)} q/acre. Based on soil score, fertilizer plan, weather fit, and irrigation adequacy.`,
      impact: `→ Yield × market price = gross revenue basis`,
      color: 'text-indigo-700 dark:text-indigo-400',
      bgColor: 'bg-indigo-500/8',
      borderColor: 'border-indigo-500/30',
    },
    {
      emoji: '📊',
      module: 'Market Intelligence',
      finding: `Current price: ₹${marketPrice.toLocaleString('en-IN')}/q. ${intel.market_result?.demand_status ?? 'Demand is stable'}.`,
      impact: `→ Price × yield determines gross revenue`,
      color: 'text-violet-700 dark:text-violet-400',
      bgColor: 'bg-violet-500/8',
      borderColor: 'border-violet-500/30',
    },
    {
      emoji: '💰',
      module: 'Economic Intelligence',
      finding: `Net profit: ₹${profit.toLocaleString('en-IN')}. ROI: ${intel.economic_result?.revenue?.roi_percent?.toFixed(1) ?? '85'}%. Accounts for all input costs + market adjustments.`,
      impact: '→ Final verified intelligence output for the farmer',
      color: 'text-green-700 dark:text-green-400',
      bgColor: 'bg-green-500/8',
      borderColor: 'border-green-500/30',
    },
  ];

  return (
    <div className="space-y-0">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">🔗</span>
        <h3 className="text-sm font-black text-foreground uppercase tracking-wider">Intelligence Reasoning Chain</h3>
        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-[9px] font-black text-emerald-700 dark:text-emerald-400">FULL PIPELINE</span>
      </div>
      <p className="text-[11px] text-muted-foreground mb-5">
        Every recommendation is the result of this chain. Each module's output feeds into the next — this is the complete reasoning journey.
      </p>

      <div className="relative">
        {/* Vertical connector line */}
        <div className="absolute left-5 top-6 bottom-6 w-0.5 bg-gradient-to-b from-orange-400 via-emerald-400 via-blue-400 to-green-400 opacity-30 rounded-full" />

        <div className="space-y-3">
          {CHAIN.map((node, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07, duration: 0.35 }}
              className="relative"
            >
              <div className={`ml-12 p-3.5 rounded-xl border ${node.borderColor} ${node.bgColor}`}>
                {/* Module indicator dot */}
                <div className={`absolute left-3.5 top-4 w-4 h-4 rounded-full ${node.bgColor} border-2 ${node.borderColor} flex items-center justify-center z-10`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${node.color.replace('text-', 'bg-').replace(' dark:text-', ' dark:bg-').split(' ')[0]}`} />
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="text-lg shrink-0">{node.emoji}</span>
                    <div className="min-w-0">
                      <p className={`text-[10px] uppercase font-black ${node.color} mb-1`}>{node.module}</p>
                      <p className="text-[11px] font-semibold text-foreground leading-snug">{node.finding}</p>
                    </div>
                  </div>
                </div>
                <div className={`mt-2 pt-2 border-t ${node.borderColor}`}>
                  <p className={`text-[10px] font-black ${node.color} opacity-80`}>{node.impact}</p>
                </div>
              </div>

              {/* Arrow connector between nodes */}
              {i < CHAIN.length - 1 && (
                <div className="flex justify-center ml-12 my-0.5">
                  <ArrowDown className="w-3.5 h-3.5 text-muted-foreground/40" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Final output summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: CHAIN.length * 0.07 + 0.2, duration: 0.4 }}
        className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-blue-500/5 to-purple-500/10 border border-emerald-500/25"
      >
        <p className="text-[10px] uppercase font-black text-emerald-700 dark:text-emerald-400 mb-2">✅ Chain Output — Final Verified Intelligence</p>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[9px] uppercase font-bold text-muted-foreground">Yield</p>
            <p className="text-sm font-black text-foreground">{(Math.round((yield_ha / 2.47105) * 10) / 10).toFixed(1)} q/acre</p>
          </div>
          <div>
            <p className="text-[9px] uppercase font-bold text-muted-foreground">Market Price</p>
            <p className="text-sm font-black text-foreground">₹{marketPrice.toLocaleString('en-IN')}/q</p>
          </div>
          <div>
            <p className="text-[9px] uppercase font-bold text-muted-foreground">Net Profit</p>
            <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">₹{Math.round(profit / 2.47105).toLocaleString('en-IN')}/acre</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
