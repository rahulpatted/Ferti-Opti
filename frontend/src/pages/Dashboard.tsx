import { useState, useEffect } from 'react';
import {
  Droplets, Sprout, Sliders, MapPin, Wind, CloudRain, Sun, Cloud, Settings, Download, AlertTriangle, Thermometer,
  Shield, CheckCircle, HelpCircle, DollarSign, Calendar, TrendingUp, Sparkles, RefreshCw, Zap, ShieldAlert, Heart, Activity
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';
import { useLanguage } from '../contexts/LanguageContext';
import {
  recommendCrop,
  fertilizerOptimizer,
  estimateProfit,
  analyzeSoil,
  analyzeDiseaseIntelligence,
  analyzeIrrigationIntelligence,
  predictYield,
  predictHarvest,
  analyzeWeatherIntelligence,
  analyzeSowingIntelligence,
  analyzeMarketIntelligence,
  selectCrop,
  generateSmartAdvisory,
  CROP_REQUIREMENTS,
  DISTRICT_CROP_PRIORITY,
  DISTRICT_MARKET_PRICES,
  MSP_DATA,
  MARKET_VOLATILITY_DATA,
  getLocalizedCropName
} from '../smartFarmingEngine';

// Reusable glowing SVG radial progress gauge
interface CircularProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  colorClass?: string;
  label?: string;
  sublabel?: string;
}

function CircularProgress({
  value,
  max = 100,
  size = 130,
  strokeWidth = 10,
  colorClass = "text-emerald-500",
  label = "",
  sublabel = ""
}: CircularProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const radius = (size - strokeWidth) / 2;
  const strokeDasharray = 2 * Math.PI * radius;
  const strokeDashoffset = strokeDasharray - (percentage / 100) * strokeDasharray;

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-muted/20 fill-transparent"
          strokeWidth={strokeWidth}
        />
        {/* Glowing progress layer */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={`${colorClass} fill-transparent transition-all duration-700 ease-out`}
          strokeWidth={strokeWidth}
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 5px currentColor)" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center px-2">
        <span className="text-2xl font-black text-foreground leading-none">{label || `${Math.round(value)}`}</span>
        {sublabel && <span className="text-[8px] text-muted-foreground uppercase font-black tracking-widest mt-1.5 leading-none">{sublabel}</span>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { language, t } = useLanguage();

  // ==========================================
  // TELEMETRY & INPUT STATE VARIABLES
  // ==========================================
  const [district, setDistrict] = useState('gadag');
  const [season, setSeason] = useState('kharif');
  const [soilType, setSoilType] = useState('black');
  const [farmSize, setFarmSize] = useState(1.0); // in Hectares
  const [targetYieldEnabled, setTargetYieldEnabled] = useState(false);
  const [targetYieldValue, setTargetYieldValue] = useState(25); // q/ha

  // Macronutrients (N, P, K) & pH
  const [soilN, setSoilN] = useState(48);
  const [soilP, setSoilP] = useState(28);
  const [soilK, setSoilK] = useState(32);
  const [soilPh, setSoilPh] = useState(6.6);

  // Micronutrient deficiency checklist (checked = deficient)
  const [znDeficient, setZnDeficient] = useState(false);
  const [feDeficient, setFeDeficient] = useState(false);
  const [mnDeficient, setMnDeficient] = useState(false);
  const [sDeficient, setSDeficient] = useState(false);
  const [bDeficient, setBDeficient] = useState(false);

  // Organic Carbon (OC)
  const [organicCarbon, setOrganicCarbon] = useState(0.65);

  // Weather variables
  const [rainfall, setRainfall] = useState(780); // mm
  const [temperature, setTemperature] = useState(29); // °C
  const [humidity, setHumidity] = useState(65); // %

  // Irrigation controls
  const [irrigationAvailable, setIrrigationAvailable] = useState(true);
  const [irrigationType, setIrrigationType] = useState('electric_pump');

  // Crop stage (for irrigation scheduling)
  const [cropStage, setCropStage] = useState('flowering');

  // Selected crop detail card tab overlay (interactive)
  const [selectedAltCrop, setSelectedAltCrop] = useState<string | null>(null);

  // ==========================================
  // REAL-TIME MULTI-MODULE CALCULATIONS
  // ==========================================

  // Resolve micronutrient soil levels from toggles
  const soil_zn = znDeficient ? 0.35 : 1.45;
  const soil_fe = feDeficient ? 2.20 : 7.50;
  const soil_mn = mnDeficient ? 1.10 : 3.80;
  const soil_s = sDeficient ? 6.50 : 22.00;
  const soil_b = bDeficient ? 0.25 : 1.15;

  // 1. Weather intelligence first to feed crop recommendation
  const weatherResult = analyzeWeatherIntelligence(
    rainfall,
    temperature,
    humidity,
    '',
    season,
    language
  );

  // 2. Recommend crop and resolve best crop suitability
  const recommendation = recommendCrop(
    soilN,
    soilP,
    soilK,
    soilPh,
    rainfall,
    season,
    soilType,
    language,
    district,
    temperature,
    humidity,
    weatherResult
  );

  // Extract recommended crop key
  let bestCrop = 'cotton';
  if (recommendation && !('error' in recommendation)) {
    bestCrop = recommendation.recommended_crop;
  }
  
  // Crop selection override support
  const activeCrop = selectedAltCrop || bestCrop;

  // 3. Soil Health score & Diagnostics
  const soilResult = analyzeSoil(
    soilN,
    soilP,
    soilK,
    soilPh,
    organicCarbon,
    soil_zn,
    soil_fe,
    soil_mn,
    soilType,
    language
  );

  // 4. Precision Fertilizer split applications
  const activeTargetYield = targetYieldEnabled ? targetYieldValue : null;
  const fertilizerResult = fertilizerOptimizer(
    activeCrop,
    soilN,
    soilP,
    soilK,
    soilPh,
    language,
    activeTargetYield,
    rainfall,
    temperature,
    soil_zn,
    soil_fe,
    soil_mn,
    soil_s,
    soil_b
  );

  // 5. Smart Irrigation Advisory & stress math
  const irrigationResult = analyzeIrrigationIntelligence(
    rainfall,
    temperature,
    humidity,
    soilType,
    activeCrop,
    season,
    weatherResult,
    language,
    cropStage
  );

  // 6. Weather-driven Disease & Pest Outbreak risk
  const diseaseResult = analyzeDiseaseIntelligence(
    temperature,
    humidity,
    rainfall,
    activeCrop,
    season,
    weatherResult,
    irrigationResult,
    language
  );

  // 7. Sowing window & establishment success
  const sowingResult = analyzeSowingIntelligence(
    activeCrop,
    season,
    rainfall,
    temperature,
    humidity,
    district,
    language
  );

  // 8. Market volatility & APMC pricing
  const standardVol = MARKET_VOLATILITY_DATA[activeCrop] || { volatility_score: 45, demand_stability: 72 };
  const standardMSP = MSP_DATA[activeCrop] || 0;
  
  // Resolve regional market price
  let resolvedBasePrice = 3000;
  const d_prices = DISTRICT_MARKET_PRICES[district.toLowerCase()];
  if (d_prices && d_prices[activeCrop]) {
    resolvedBasePrice = d_prices[activeCrop];
  } else {
    // fallback price
    resolvedBasePrice = standardMSP || 3000;
  }
  const resolvedMarketPrice = Math.max(resolvedBasePrice, standardMSP);

  const marketResult = analyzeMarketIntelligence(
    activeCrop,
    district,
    resolvedMarketPrice,
    resolvedMarketPrice * 15 - 20000, // expected profit approximation
    20000, // base cost approximation
    standardVol.volatility_score > 60 ? 'High' : 'Moderate',
    season,
    language
  );

  // 9. Yield prediction & limiting factor analysis
  const yieldResult = predictYield(
    activeCrop,
    soilResult,
    weatherResult,
    sowingResult,
    irrigationResult,
    diseaseResult,
    fertilizerResult,
    farmSize,
    language
  );

  // 10. Expected harvest duration & timeline
  const harvestResult = predictHarvest(
    activeCrop,
    season,
    sowingResult,
    weatherResult,
    yieldResult,
    language
  );

  // 11. Complete farm financial profit forecast
  const profitResult = estimateProfit(
    activeCrop,
    'error' in fertilizerResult ? { Urea: 0, DAP: 0, MOP: 0, SSP: 0 } as any : fertilizerResult,
    farmSize,
    language,
    district,
    weatherResult.crop_climate_match,
    weatherResult.drought_risk,
    irrigationAvailable,
    irrigationType,
    marketResult
  );

  // 12. Crop Selection Multi-Objective Decision Engine
  let cropSelectionResult: any = null;
  if (recommendation && !('error' in recommendation) && recommendation.top_3_crops) {
    const candidates = recommendation.top_3_crops.map(c => ({
      crop: c.crop,
      soil_score: Math.max(0, Math.min(100, 100 - c.adjusted_score)),
      climate_score: Math.max(0, Math.min(100, 100 - (c.climate_penalty || 0) * 2)),
      profit_score: c.economic_score || 50,
      risk_score: c.risk_level.toLowerCase().startsWith('low') ? 20 : (c.risk_level.toLowerCase().startsWith('medium') ? 50 : 80),
      market_score: 0,
      sustainability_score: c.sustainability_score || 50,
      district_priority: c.district_priority_bonus || 0
    }));

    const selRes = selectCrop(candidates, irrigationAvailable, district, null);
    if (!('error' in selRes)) {
      cropSelectionResult = selRes;
    }
  }

  // 13. Unified AI Farming Assistant & Smart Advisory AI Engine
  const advisoryResult = generateSmartAdvisory(
    soilResult,
    weatherResult,
    recommendation && !('error' in recommendation) ? recommendation : null,
    marketResult,
    irrigationResult,
    diseaseResult,
    fertilizerResult,
    yieldResult,
    harvestResult,
    profitResult,
    sowingResult,
    language
  );

  // Auto-fill standard target yield slider when crop changes
  useEffect(() => {
    const stdYield = CROP_REQUIREMENTS[activeCrop.toLowerCase()]?.profitability_score || 25; // heuristic
    setTargetYieldValue(stdYield);
  }, [activeCrop]);

  // Combined Agri-Intelligence Priority Alert Bulletins from the AI Brain
  const allPriorityAlerts = advisoryResult.critical_alerts;

  // Cost data for Recharts Profit forecast visualization
  const profitReport = profitResult && !('error' in profitResult) ? profitResult : null;
  const costChartData = profitReport ? [
    { name: 'Base Cost', amount: profitReport.costs.base_cost },
    { name: 'Urea', amount: profitReport.costs.urea_cost },
    { name: 'DAP/SSP', amount: profitReport.costs.dap_cost },
    { name: 'MOP', amount: profitReport.costs.mop_cost },
    { name: 'Irrigation', amount: profitReport.costs.irrigation_cost },
  ] : [];

  return (
    <div className="flex-1 bg-background text-foreground transition-colors duration-300 py-6 min-h-screen">
      <div className="container mx-auto px-4 md:px-6 space-y-6">

        {/* ==========================================
            HEADER CONTROL HEADER
           ========================================== */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border/30 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h2 className="text-3xl font-black tracking-tight font-serif text-foreground bg-gradient-to-r from-emerald-600 to-cyan-500 bg-clip-text text-transparent">
                Agri-Decision Cockpit
              </h2>
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t('madeForDistrict')} · Interactive Precision Telemetry Panel</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="px-4 py-2 border border-border bg-card/65 dark:bg-card/30 hover:bg-muted text-foreground rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm">
              <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
              <span>Reset Defaults</span>
            </button>
            <button className="px-4 py-2 bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md">
              <Download className="w-3.5 h-3.5" />
              <span>Export Precision Card (PDF)</span>
            </button>
          </div>
        </div>

        {/* ==========================================
            IMD & PRIORITY INTELLIGENCE ALERTS
           ========================================== */}
        {allPriorityAlerts.length > 0 && (
          <div className="border border-orange-500/20 bg-orange-500/5 dark:bg-orange-950/20 p-4 rounded-xl flex items-start gap-3 backdrop-blur-md">
            <ShieldAlert className="w-5 h-5 text-orange-500 shrink-0 mt-0.5 animate-pulse" />
            <div className="space-y-1">
              <h4 className="text-xs font-black uppercase tracking-wider text-orange-500 leading-none">
                Agri-Intelligence Warning Bulletins
              </h4>
              <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1">
                {allPriorityAlerts.slice(0, 3).map((alert, idx) => (
                  <li key={idx} className="leading-relaxed">{alert}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ==========================================
            DUAL COLUMN LAYOUT COCKPIT
           ========================================== */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">

          {/* ==========================================
              LEFT SIDEBAR: PRECISION TELEMETRY INPUT PANEL
             ========================================== */}
          <div className="xl:col-span-1 space-y-6">
            <div className="p-5 rounded-2xl border border-border/80 bg-card/45 dark:bg-card/15 shadow-xl backdrop-blur-xl space-y-5">
              <div className="flex items-center gap-2 border-b border-border/40 pb-3">
                <Sliders className="w-5 h-5 text-emerald-500" />
                <h3 className="text-sm font-black uppercase tracking-wider text-foreground leading-none">
                  Telemetry Console
                </h3>
              </div>

              {/* 1. Agro-Meteorology Sector */}
              <div className="space-y-3.5">
                <h4 className="text-[10px] font-black uppercase text-emerald-500/85 tracking-widest flex items-center gap-1">
                  <CloudRain className="w-3.5 h-3.5" />
                  <span>Climate Variables</span>
                </h4>
                
                {/* District Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-muted-foreground uppercase">Target District</label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-background border border-border/70 rounded-lg text-foreground outline-none focus:border-emerald-500 transition-all cursor-pointer"
                  >
                    <option value="gadag">Gadag</option>
                    <option value="dharwad">Dharwad</option>
                    <option value="haveri">Haveri</option>
                    <option value="belagavi">Belagavi</option>
                    <option value="vijayapura">Vijayapura</option>
                    <option value="kalaburagi">Kalaburagi</option>
                    <option value="raichur">Raichur</option>
                    <option value="mysuru">Mysuru</option>
                  </select>
                </div>

                {/* Sowing Season */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-muted-foreground uppercase">Farming Season</label>
                  <select
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-background border border-border/70 rounded-lg text-foreground outline-none focus:border-emerald-500 transition-all cursor-pointer"
                  >
                    <option value="kharif">Kharif (Monsoon)</option>
                    <option value="rabi">Rabi (Winter)</option>
                    <option value="annual">Annual Crops</option>
                  </select>
                </div>

                {/* Rainfall */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Rainfall</span>
                    <span className="font-mono text-foreground">{rainfall} mm</span>
                  </div>
                  <input
                    type="range" min="200" max="2200" step="20"
                    value={rainfall}
                    onChange={(e) => setRainfall(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>

                {/* Temperature */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Temperature</span>
                    <span className="font-mono text-foreground">{temperature}°C</span>
                  </div>
                  <input
                    type="range" min="12" max="44" step="1"
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>

                {/* Humidity */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Humidity</span>
                    <span className="font-mono text-foreground">{humidity}%</span>
                  </div>
                  <input
                    type="range" min="15" max="98" step="1"
                    value={humidity}
                    onChange={(e) => setHumidity(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>
              </div>

              {/* 2. Soil Nutrients Calibration */}
              <div className="space-y-3.5 border-t border-border/40 pt-4">
                <h4 className="text-[10px] font-black uppercase text-emerald-500/85 tracking-widest flex items-center gap-1">
                  <Sprout className="w-3.5 h-3.5" />
                  <span>Soil NPK & pH Minerals</span>
                </h4>

                {/* Soil Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-muted-foreground uppercase">Soil Textures</label>
                  <select
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-background border border-border/70 rounded-lg text-foreground outline-none focus:border-emerald-500 transition-all cursor-pointer"
                  >
                    <option value="black">Black Soil (Vertisol)</option>
                    <option value="loamy">Loamy Soil</option>
                    <option value="red">Red Sandy Soil</option>
                    <option value="sandy">Sandy Soil</option>
                    <option value="clayey">Heavy Clayey Soil</option>
                  </select>
                </div>

                {/* Nitrogen */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Nitrogen (N)</span>
                    <span className="font-mono text-foreground">{soilN} kg/acre</span>
                  </div>
                  <input
                    type="range" min="5" max="220" step="5"
                    value={soilN}
                    onChange={(e) => setSoilN(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>

                {/* Phosphorus */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Phosphorus (P)</span>
                    <span className="font-mono text-foreground">{soilP} kg/acre</span>
                  </div>
                  <input
                    type="range" min="5" max="120" step="2"
                    value={soilP}
                    onChange={(e) => setSoilP(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>

                {/* Potassium */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Potassium (K)</span>
                    <span className="font-mono text-foreground">{soilK} kg/acre</span>
                  </div>
                  <input
                    type="range" min="5" max="140" step="2"
                    value={soilK}
                    onChange={(e) => setSoilK(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>

                {/* pH Level */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Soil Reaction (pH)</span>
                    <span className="font-mono text-foreground">{soilPh.toFixed(1)}</span>
                  </div>
                  <input
                    type="range" min="4.0" max="9.5" step="0.1"
                    value={soilPh}
                    onChange={(e) => setSoilPh(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>

                {/* Organic Carbon */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Organic Carbon (OC)</span>
                    <span className="font-mono text-foreground">{organicCarbon.toFixed(2)}%</span>
                  </div>
                  <input
                    type="range" min="0.1" max="1.5" step="0.05"
                    value={organicCarbon}
                    onChange={(e) => setOrganicCarbon(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>
              </div>

              {/* 3. Micronutrient Deficiencies Checklist */}
              <div className="space-y-2 border-t border-border/40 pt-4">
                <h4 className="text-[10px] font-black uppercase text-emerald-500/85 tracking-widest flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Micronutrient Deficiencies</span>
                </h4>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {[
                    { key: 'zn', label: 'Zinc (Zn)', val: znDeficient, set: setZnDeficient },
                    { key: 'fe', label: 'Iron (Fe)', val: feDeficient, set: setFeDeficient },
                    { key: 'mn', label: 'Manganese (Mn)', val: mnDeficient, set: setMnDeficient },
                    { key: 's', label: 'Sulfur (S)', val: sDeficient, set: setSDeficient },
                    { key: 'b', label: 'Boron (B)', val: bDeficient, set: setBDeficient },
                  ].map(({ key, label, val, set }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer p-1.5 rounded-lg hover:bg-muted/30 border border-border/20 transition-all">
                      <input
                        type="checkbox"
                        checked={val}
                        onChange={(e) => set(e.target.checked)}
                        className="rounded accent-emerald-500 cursor-pointer"
                      />
                      <span className="text-[10px] font-bold text-foreground">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 4. Hydrology & Field Architecture */}
              <div className="space-y-3.5 border-t border-border/40 pt-4">
                <h4 className="text-[10px] font-black uppercase text-emerald-500/85 tracking-widest flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5" />
                  <span>Farm Architecture</span>
                </h4>

                {/* Farm Size */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Farm Area</span>
                    <span className="font-mono text-foreground">
                      {(farmSize * 2.47105).toFixed(1)} Acres
                    </span>
                  </div>
                  <input
                    type="range" min="0.4" max="10.0" step="0.2"
                    value={farmSize}
                    onChange={(e) => setFarmSize(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                  />
                </div>

                {/* Irrigation Toggle */}
                <div className="flex justify-between items-center p-1.5 rounded-lg border border-border/30 hover:bg-muted/10 transition-all">
                  <span className="text-[10px] font-black uppercase text-muted-foreground">Irrigation Access</span>
                  <input
                    type="checkbox"
                    checked={irrigationAvailable}
                    onChange={(e) => setIrrigationAvailable(e.target.checked)}
                    className="rounded accent-emerald-500 cursor-pointer w-4 h-4"
                  />
                </div>

                {/* Irrigation Type */}
                {irrigationAvailable && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-muted-foreground uppercase">Water Source / System</label>
                    <select
                      value={irrigationType}
                      onChange={(e) => setIrrigationType(e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2 bg-background border border-border/70 rounded-lg text-foreground outline-none focus:border-emerald-500 transition-all cursor-pointer"
                    >
                      <option value="borewell">⚡ Borewell / Tube Well</option>
                      <option value="farm_pond">🌊 Farm Pond (Krishi Honda)</option>
                      <option value="drip_irrigation">💧 Drip Irrigation</option>
                      <option value="sprinkler">🌀 Sprinkler Irrigation</option>
                      <option value="canal">🏞️ Canal Gravity Flow</option>
                    </select>
                  </div>
                )}

                {/* Crop Stage */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-muted-foreground uppercase">Current Growth Stage</label>
                  <select
                    value={cropStage}
                    onChange={(e) => setCropStage(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-background border border-border/70 rounded-lg text-foreground outline-none focus:border-emerald-500 transition-all cursor-pointer"
                  >
                    <option value="basal">Sowing / Transplanting</option>
                    <option value="vegetative">Vegetative Growth</option>
                    <option value="flowering">Flowering Stage</option>
                    <option value="maturity">Physiological Maturity</option>
                  </select>
                </div>

                {/* Target Yield scale */}
                <div className="space-y-2 border-t border-border/20 pt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">Target Yield Scale</span>
                    <input
                      type="checkbox"
                      checked={targetYieldEnabled}
                      onChange={(e) => setTargetYieldEnabled(e.target.checked)}
                      className="rounded accent-emerald-500 cursor-pointer w-4 h-4"
                    />
                  </div>
                  {targetYieldEnabled && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold text-muted-foreground">
                        <span>Target Yield</span>
                        <span className="font-mono text-foreground">{targetYieldValue} quintal/acre</span>
                      </div>
                      <input
                        type="range" min="5" max="80" step="1"
                        value={targetYieldValue}
                        onChange={(e) => setTargetYieldValue(Number(e.target.value))}
                        className="w-full accent-emerald-500 h-1 rounded-lg bg-muted appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>

          {/* ==========================================
              RIGHT COLUMN: DYNAMIC GRID OF 9 CORE AGRI-INTELLIGENCE CARDS
             ========================================== */}
          <div className="xl:col-span-3 space-y-6">

            {/* Quick Active Crop Badge Summary & Override Selector */}
            <div className="p-4 rounded-xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 backdrop-blur-md">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground">Active Advisory Crop:</span>
                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                    <Sprout className="w-3.5 h-3.5 animate-bounce" />
                    <span>{getLocalizedCropName(activeCrop, language)}</span>
                  </span>
                  {selectedAltCrop && (
                    <button
                      onClick={() => setSelectedAltCrop(null)}
                      className="text-[10px] font-black uppercase tracking-wider text-rose-500 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      (Clear Override)
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Advisory computations are locked on this crop. Switch recommended crop by adjusting the sliders or selecting below.
                </p>
              </div>

              {/* Alternative crop direct override clicks */}
              {recommendation && !('error' in recommendation) && recommendation.top_3_crops && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">Advisory Crop Lock:</span>
                  <div className="flex gap-1.5">
                    {recommendation.top_3_crops.map(c => (
                      <button
                        key={c.crop}
                        onClick={() => setSelectedAltCrop(c.crop === bestCrop ? null : c.crop)}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                          activeCrop === c.crop
                            ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm'
                            : 'bg-background hover:bg-muted border-border text-foreground'
                        }`}
                      >
                        {getLocalizedCropName(c.crop, language)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Core Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {/* CARD 1: SOIL HEALTH CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Soil Health Score</h3>
                    <p className="text-[10px] text-muted-foreground">Diagnostics & chemical structure</p>
                  </div>
                  <span className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                    <Heart className="w-4 h-4" />
                  </span>
                </div>

                <div className="flex justify-center py-2">
                  <CircularProgress
                    value={soilResult.soil_health_score}
                    colorClass={soilResult.soil_health_score >= 80 ? "text-emerald-500" : soilResult.soil_health_score >= 60 ? "text-amber-500" : "text-rose-500"}
                    label={`${soilResult.soil_health_score}`}
                    sublabel="Health Score"
                  />
                </div>

                <div className="space-y-2.5 pt-2 border-t border-border/30">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Fertility Status:</span>
                    <span className="font-bold text-emerald-400">{soilResult.fertility_class}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">NPK Mineral Level:</span>
                    <span className="font-semibold text-foreground">{soilResult.npk_score}/100</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Organic Carbon:</span>
                    <span className="font-semibold text-foreground">{soilResult.organic_carbon_status}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Productivity Index:</span>
                    <span className="font-black text-emerald-500">{soilResult.soil_productivity_index}</span>
                  </div>
                </div>
              </div>

              {/* CARD 2: WEATHER ADVISORY CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Weather Intelligence</h3>
                    <p className="text-[10px] text-muted-foreground">Climatological stress indicators</p>
                  </div>
                  <span className="p-2 rounded bg-blue-500/10 border border-blue-500/20 text-blue-500">
                    <CloudRain className="w-4 h-4" />
                  </span>
                </div>

                <div className="flex justify-center py-2">
                  <CircularProgress
                    value={weatherResult.weather_score}
                    colorClass="text-blue-500"
                    label={`${weatherResult.weather_score}`}
                    sublabel="Weather Score"
                  />
                </div>

                <div className="space-y-2 pt-2 border-t border-border/30">
                  <div className="grid grid-cols-2 gap-1.5 text-[9px] font-bold">
                    <div className="p-1.5 rounded bg-muted/30 border border-border/30 flex justify-between">
                      <span className="text-muted-foreground">Drought:</span>
                      <span className={weatherResult.drought_risk === 'High' ? 'text-rose-500' : weatherResult.drought_risk === 'Moderate' ? 'text-amber-500' : 'text-emerald-500'}>{weatherResult.drought_risk}</span>
                    </div>
                    <div className="p-1.5 rounded bg-muted/30 border border-border/30 flex justify-between">
                      <span className="text-muted-foreground">Flood:</span>
                      <span className={weatherResult.flood_risk === 'High' ? 'text-rose-500' : weatherResult.flood_risk === 'Moderate' ? 'text-amber-500' : 'text-emerald-500'}>{weatherResult.flood_risk}</span>
                    </div>
                    <div className="p-1.5 rounded bg-muted/30 border border-border/30 flex justify-between">
                      <span className="text-muted-foreground">Heat:</span>
                      <span className={weatherResult.heat_stress === 'High' ? 'text-rose-500' : weatherResult.heat_stress === 'Moderate' ? 'text-amber-500' : 'text-emerald-500'}>{weatherResult.heat_stress}</span>
                    </div>
                    <div className="p-1.5 rounded bg-muted/30 border border-border/30 flex justify-between">
                      <span className="text-muted-foreground">Pests:</span>
                      <span className={weatherResult.pest_probability === 'High' ? 'text-rose-500' : weatherResult.pest_probability === 'Moderate' ? 'text-amber-500' : 'text-emerald-500'}>{weatherResult.pest_probability}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-xs pt-1">
                    <span className="font-medium text-muted-foreground">Climate Match Fit:</span>
                    <span className="font-black text-blue-400">{weatherResult.crop_climate_match}</span>
                  </div>
                </div>
              </div>

              {/* CARD 3: CROP RANKING CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Crop Ranking Engine</h3>
                    <p className="text-[10px] text-muted-foreground">Decision intelligence mapping</p>
                  </div>
                  <span className="p-2 rounded bg-purple-500/10 border border-purple-500/20 text-purple-500">
                    <Sprout className="w-4 h-4" />
                  </span>
                </div>

                {recommendation && !('error' in recommendation) ? (
                  <div className="space-y-3 flex-1 flex flex-col justify-between">
                    <div className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-xl space-y-1 text-center">
                      <p className="text-[10px] font-black uppercase text-purple-400 tracking-widest leading-none">Best Crop Match</p>
                      <h4 className="text-lg font-black text-foreground leading-snug">
                        {getLocalizedCropName(recommendation.recommended_crop, language)}
                      </h4>
                      <div className="flex justify-center gap-3 text-[10px] font-bold text-muted-foreground pt-0.5">
                        <span>Suitability: <strong className="text-foreground">{recommendation.suitability_score}/10</strong></span>
                        {cropSelectionResult && (
                          <>
                            <span>Decision: <strong className="text-purple-400">{cropSelectionResult.final_score} pts</strong></span>
                            <span>Conf: <strong className="text-foreground">{cropSelectionResult.decision_confidence}%</strong></span>
                          </>
                        )}
                      </div>
                      {cropSelectionResult && (
                        <p className="text-[8px] text-muted-foreground/85 mt-1 border-t border-purple-500/10 pt-1 italic text-left leading-normal">
                          {cropSelectionResult.selection_reason}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 border-t border-border/30 pt-3">
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-wider mb-1">Top Alternative Matches</p>
                      <div className="space-y-1.5 max-h-[85px] overflow-y-auto">
                        {recommendation.top_3_crops.map((c, idx) => (
                          <div
                            key={c.crop}
                            onClick={() => setSelectedAltCrop(c.crop === bestCrop ? null : c.crop)}
                            className="flex justify-between items-center text-xs p-1.5 hover:bg-muted/40 rounded border border-border/25 cursor-pointer transition-colors"
                          >
                            <span className="font-bold flex items-center gap-1.5">
                              <span className="text-[9px] text-muted-foreground">#{idx + 1}</span>
                              {getLocalizedCropName(c.crop, language)}
                            </span>
                            <span className="font-mono text-purple-400 font-bold">{c.confidence}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center p-6 text-xs text-rose-500">
                    Error compiling recommendation candidates. Adjust pH parameters.
                  </div>
                )}
              </div>

              {/* CARD 4: PRECISION IRRIGATION PLANNER CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Irrigation Scheduler</h3>
                    <p className="text-[10px] text-muted-foreground">Water stress & sustainability index</p>
                  </div>
                  <span className="p-2 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-500">
                    <Droplets className="w-4 h-4" />
                  </span>
                </div>

                <div className="p-3.5 bg-cyan-500/5 border border-cyan-500/10 rounded-xl space-y-1 text-center">
                  <p className="text-[10px] font-black uppercase text-cyan-400 tracking-widest leading-none">Advisory Frequency</p>
                  <h4 className="text-base font-black text-foreground">{irrigationResult.irrigation_frequency}</h4>
                  <p className="text-[9px] text-muted-foreground font-semibold mt-1">
                    Method: <strong className="text-foreground">{irrigationResult.irrigation_method}</strong>
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-border/30">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Hydrological Stress:</span>
                    <span className={`font-bold ${irrigationResult.water_stress === 'High' ? 'text-rose-500' : irrigationResult.water_stress === 'Medium' ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {irrigationResult.water_stress}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Overwatering Danger:</span>
                    <span className={`font-semibold ${irrigationResult.over_irrigation_risk === 'High' ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {irrigationResult.over_irrigation_risk}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Efficiency Index:</span>
                    <span className="font-bold text-foreground">{irrigationResult.water_efficiency_score}/100</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Drought Resilience:</span>
                    <span className="font-black text-cyan-400">{irrigationResult.drought_resilience} ({irrigationResult.drought_resilience_score} pts)</span>
                  </div>
                </div>
              </div>

              {/* CARD 5: DISEASE RISK CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Disease & Pest Risk</h3>
                    <p className="text-[10px] text-muted-foreground">Pathogen & vulnerability radar</p>
                  </div>
                  <span className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-rose-500">
                    <ShieldAlert className="w-4 h-4" />
                  </span>
                </div>

                <div className="flex justify-center py-2">
                  <CircularProgress
                    value={diseaseResult.risk_score}
                    colorClass={diseaseResult.disease_risk === 'High' ? 'text-rose-500' : 'text-emerald-500'}
                    label={`${diseaseResult.risk_score}`}
                    sublabel="Safety Margin"
                  />
                </div>

                <div className="space-y-2.5 pt-2 border-t border-border/30">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Overall Bio-Risk:</span>
                    <span className={`font-bold ${diseaseResult.disease_risk === 'High' ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {diseaseResult.disease_risk}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Fungal Vector Risk:</span>
                    <span className="font-semibold text-foreground">{diseaseResult.fungal_risk}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Pest Infestation:</span>
                    <span className="font-semibold text-foreground">{diseaseResult.pest_risk}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Crop Vulnerability:</span>
                    <span className="font-black text-rose-400">{diseaseResult.crop_vulnerability}</span>
                  </div>
                </div>
              </div>

              {/* CARD 6: PRECISION FERTILIZER PLAN CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Fertilizer Splits</h3>
                    <p className="text-[10px] text-muted-foreground">Precision dosage split schedules</p>
                  </div>
                  <span className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500">
                    <Sliders className="w-4 h-4" />
                  </span>
                </div>

                {fertilizerResult && !('error' in fertilizerResult) ? (
                  <div className="space-y-3 flex-1 flex flex-col justify-between">
                    <div className="grid grid-cols-2 gap-1.5 text-center">
                      <div className="p-2 bg-amber-500/5 rounded-lg border border-amber-500/10">
                        <span className="text-[9px] text-muted-foreground uppercase font-bold">Urea (N)</span>
                        <h4 className="text-sm font-black text-foreground">{Math.round(fertilizerResult.Urea / 2.47105)} kg/acre</h4>
                      </div>
                      <div className="p-2 bg-amber-500/5 rounded-lg border border-amber-500/10">
                        <span className="text-[9px] text-muted-foreground uppercase font-bold">DAP/SSP (P)</span>
                        <h4 className="text-sm font-black text-foreground">
                          {fertilizerResult.recommended_p_source === 'DAP' ? `${Math.round(fertilizerResult.DAP / 2.47105)} kg/ac (DAP)` : `${Math.round(fertilizerResult.SSP / 2.47105)} kg/ac (SSP)`}
                        </h4>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-border/30 pt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-muted-foreground">Stage splits schedule:</span>
                      </div>
                      <div className="space-y-1.5 max-h-[85px] overflow-y-auto text-[10px]">
                        {Object.entries(fertilizerResult.precision_schedule).map(([stage, item]) => (
                          <div key={stage} className="flex justify-between p-1 bg-muted/20 rounded border border-border/20">
                            <span className="font-bold text-foreground truncate max-w-[120px]">{stage.split('(')[0].trim()}</span>
                            <span className="font-mono font-bold text-amber-400">
                              U:{Math.round(item.urea_kg_ha / 2.47105)} kg · P:{Math.round(item.dap_ssp_kg_ha / 2.47105)} kg
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-emerald-400 font-bold mt-1 bg-emerald-500/5 p-1 rounded">
                        <span>P-Source savings:</span>
                        <span>₹{fertilizerResult.cost_saving_rs} saved via {fertilizerResult.recommended_p_source}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center p-6 text-xs text-rose-500">
                    Failed to run fertilizer splits. Recalibrate pH and mineral states.
                  </div>
                )}
              </div>

              {/* CARD 7: YIELD PREDICTION CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Yield Output Forecast</h3>
                    <p className="text-[10px] text-muted-foreground">Dynamic crop limiting diagnostics</p>
                  </div>
                  <span className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                    <TrendingUp className="w-4 h-4" />
                  </span>
                </div>

                <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-1 text-center">
                  <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest leading-none">Expected Crop Yield</p>
                  <h4 className="text-xl font-black text-foreground">
                    {(Math.round((yieldResult.predicted_yield / 2.47105) * 10) / 10).toFixed(1)} <span className="text-xs font-normal">q/acre</span>
                  </h4>
                  <p className="text-[9px] text-muted-foreground font-semibold mt-1">
                    Total farm harvest: <strong className="text-foreground">{(yieldResult.predicted_yield * farmSize).toFixed(1)} quintals</strong>
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-border/30">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Yield Efficiency Tier:</span>
                    <span className="font-bold text-emerald-400">{yieldResult.yield_potential}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Yield Prediction Risk:</span>
                    <span className={`font-semibold ${yieldResult.yield_risk === 'High' ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {yieldResult.yield_risk} Risk
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Confidence Metric:</span>
                    <span className="font-semibold text-foreground">{yieldResult.yield_confidence}%</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Stability Rating:</span>
                    <span className="font-black text-emerald-400">{yieldResult.yield_stability}</span>
                  </div>
                </div>
              </div>

              {/* CARD 8: HARVEST TIMELINE CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Harvest Projection</h3>
                    <p className="text-[10px] text-muted-foreground">Expected window & storage Grade</p>
                  </div>
                  <span className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500">
                    <Calendar className="w-4 h-4" />
                  </span>
                </div>

                <div className="p-3.5 bg-amber-500/5 border border-amber-500/10 rounded-xl space-y-1 text-center">
                  <p className="text-[10px] font-black uppercase text-amber-400 tracking-widest leading-none">Expected Sowing-Harvest Duration</p>
                  <h4 className="text-base font-black text-foreground">{harvestResult.expected_harvest_days} Days</h4>
                  <p className="text-[9px] text-muted-foreground font-semibold mt-1">
                    Timeline: <strong className="text-foreground">{harvestResult.expected_harvest_month} ({harvestResult.harvest_window})</strong>
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-border/30">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Harvest readiness status:</span>
                    <span className="font-bold text-amber-400">{harvestResult.harvest_readiness_localized}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Storage safety Grade:</span>
                    <span className="font-semibold text-foreground">{harvestResult.storage_readiness}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Maturity Quality Risk:</span>
                    <span className={`font-semibold ${harvestResult.quality_risk === 'High' ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {harvestResult.quality_risk} Risk
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground">Yield Maturity Score:</span>
                    <span className="font-black text-amber-500">{harvestResult.yield_maturity_score} pts</span>
                  </div>
                </div>
              </div>

              {/* CARD 9: PROFIT & FINANCIAL FORECAST CARD */}
              <div className="p-5 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-md flex flex-col justify-between space-y-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Profit & ROI Forecast</h3>
                    <p className="text-[10px] text-muted-foreground">Subsidies, mandi prices & margins</p>
                  </div>
                  <span className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                    <DollarSign className="w-4 h-4" />
                  </span>
                </div>

                {profitReport ? (
                  <div className="space-y-3 flex-1 flex flex-col justify-between">
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-1 text-center">
                      <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest leading-none">Net Farm Profit</p>
                      <h4 className="text-lg font-black text-foreground">
                        ₹{Math.round(profitReport.net_profit).toLocaleString('en-IN')}
                      </h4>
                      <div className="flex justify-center gap-3 text-[10px] font-bold text-muted-foreground pt-1">
                        <span>Per Acre: <strong className="text-foreground">₹{Math.round(profitReport.revenue.profit_per_acre).toLocaleString('en-IN')}</strong></span>
                        <span>ROI: <strong className="text-foreground">{Math.round(profitReport.roi)}%</strong></span>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-border/30 pt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-muted-foreground">Risk-Adjusted ROI:</span>
                        <span className="font-black text-emerald-500">{profitReport.risk_adjusted_roi}%</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-muted-foreground">Break-even Yield:</span>
                        <span className="font-semibold text-foreground">{(profitReport.break_even_yield).toFixed(1)} quintal</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-muted-foreground">Market Volatility Score:</span>
                        <span className={`font-semibold ${profitReport.market_volatility > 60 ? 'text-rose-500' : 'text-emerald-500'}`}>
                          {profitReport.market_volatility}/100 ({profitReport.volatility_label})
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-cyan-400 font-bold bg-cyan-500/5 p-1 rounded mt-1">
                        <span>Central Subsidy Saved:</span>
                        <span>₹{Math.round(profitReport.costs.total_cost * 0.42)} saved</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center p-6 text-xs text-rose-500">
                    Failed to resolve ROI projections. Recalibrate telemetry inputs.
                  </div>
                )}
              </div>

            </div>

            {/* Detailed Graphical Analytics and Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Profit Cost Breakdown Chart */}
              <div className="lg:col-span-2 p-6 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-sm space-y-4 backdrop-blur-md">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-foreground">Interactive Cost Allocation breakdown</h3>
                    <p className="text-xs text-muted-foreground">Total farm inputs cost: <strong>₹{profitReport ? Math.round(profitReport.costs.total_cost).toLocaleString('en-IN') : 0}</strong></p>
                  </div>
                  <span className="px-2 py-1 bg-background border border-border/30 rounded text-[9px] font-bold text-muted-foreground">Precision View</span>
                </div>
                <div className="h-56">
                  {costChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={costChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b' }} />
                        <RechartsTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--foreground)' }} />
                        <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={45} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                      No telemetry cost data available. Check sliders.
                    </div>
                  )}
                </div>
              </div>

              {/* AI Sowing, Schedulers and Sowing Suitability radar */}
              <div className="p-6 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-sm flex flex-col justify-between backdrop-blur-md">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-foreground mb-4 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-500" />
                    <span>Monsoon Sowing Window</span>
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-bold text-foreground mb-1">
                        <span>Establishment Score</span>
                        <span className="font-mono text-emerald-400">{sowingResult.establishment_score}%</span>
                      </div>
                      <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all duration-700" style={{ width: `${sowingResult.establishment_score}%` }} />
                      </div>
                    </div>
                    <div className="space-y-2.5 text-xs border-t border-border/30 pt-3">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-muted-foreground">Sowing window:</span>
                        <span className="font-bold text-foreground">{sowingResult.sowing_window}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-muted-foreground">Monsoon suitability:</span>
                        <span className="font-bold text-foreground">{sowingResult.monsoon_status_localized}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-muted-foreground">Sowing status tag:</span>
                        <span className="font-black text-emerald-400">{sowingResult.sowing_status_localized}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="border-t border-border/30 pt-3 mt-3 text-[10px] text-muted-foreground leading-relaxed italic">
                  * Dynamic recommendations computed using soil parameters NPK ({soilN}-{soilP}-{soilK}) and temperature ({temperature}°C).
                </div>
              </div>

            </div>

            {/* AI Farming Assistant & Unified Advisory Cockpit (13th Module) */}
            <div className="p-6 rounded-2xl border border-border bg-card/65 dark:bg-card/15 shadow-lg space-y-6 backdrop-blur-md">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border/30 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-500 animate-pulse" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-foreground leading-none">
                    Unified AI Farming Assistant & Unified Advisory
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground font-bold">Farm Status:</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    advisoryResult.overall_farm_status.includes('Excellent') || advisoryResult.overall_farm_status.includes('उत्कृष्ट') || advisoryResult.overall_farm_status.includes('ಅತ್ಯುತ್ತಮ')
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : advisoryResult.overall_farm_status.includes('Good') || advisoryResult.overall_farm_status.includes('अच्छा') || advisoryResult.overall_farm_status.includes('ಉತ್ತಮ')
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        : advisoryResult.overall_farm_status.includes('Moderate') || advisoryResult.overall_farm_status.includes('मध्यम') || advisoryResult.overall_farm_status.includes('ಮಧ್ಯಮ')
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}>
                    {advisoryResult.overall_farm_status}
                  </span>
                  <span className="text-muted-foreground font-bold ml-2">Intelligence Score:</span>
                  <span className="font-mono font-black text-emerald-400">{advisoryResult.farm_intelligence_score}/100</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* COLUMN 1: AI Farming Assistant Narrative Briefing */}
                <div className="p-4 rounded-xl border border-border bg-background/50 dark:bg-background/20 space-y-3">
                  <h4 className="text-[10px] font-black uppercase text-emerald-400 tracking-wider flex items-center gap-1.5">
                    <Sprout className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Conversational AI Assistant Summary</span>
                  </h4>
                  <div className="space-y-2 text-xs text-muted-foreground leading-relaxed">
                    {advisoryResult.ai_farming_assistant.map((line, idx) => {
                      if (line.includes('AI Farming Assistant') || line.includes('ಎಐ ಕೃಷಿ ಸಹಾಯಕ') || line.includes('एआई फार्मिंग असिस्टेंट')) {
                        return <p key={idx} className="font-bold text-foreground mb-1">{line}</p>;
                      }
                      return (
                        <div key={idx} className="pl-1 hover:text-foreground transition-colors py-0.5">
                          {line}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* COLUMN 2: Priority Actions, Alerts & Economic Outlook */}
                <div className="space-y-4">
                  {/* Critical alerts if any, or stable message */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase text-rose-500 tracking-wider">Critical Farm Alerts & Warnings</h4>
                    {advisoryResult.critical_alerts.length > 0 || advisoryResult.warnings.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {advisoryResult.critical_alerts.map((alert, idx) => (
                          <span key={idx} className="px-2 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-lg text-[9px] font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-rose-500" />
                            {alert}
                          </span>
                        ))}
                        {advisoryResult.warnings.map((warn, idx) => (
                          <span key={idx} className="px-2 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-[9px] font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500" />
                            {warn}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="p-2 bg-emerald-500/5 border border-emerald-500/10 rounded-lg text-[10px] text-emerald-400 font-bold flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>All farm indicators are within safe thresholds. No warning advisories active.</span>
                      </div>
                    )}
                  </div>

                  {/* Priority Actions list */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Priority Agronomic Actions</h4>
                    <ul className="space-y-1.5">
                      {advisoryResult.priority_actions.map((act, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5 animate-pulse" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Economic & Recommendations outlook */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-border/30">
                    <div className="space-y-1">
                      <h5 className="text-[9px] font-black uppercase text-emerald-500">Economic Projections</h5>
                      <ul className="space-y-1 text-[10px] text-muted-foreground">
                        {advisoryResult.economic_advisory.map((econ, idx) => (
                          <li key={idx} className="truncate">• {econ}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1">
                      <h5 className="text-[9px] font-black uppercase text-cyan-500">Strategic Recommendations</h5>
                      <ul className="space-y-1 text-[10px] text-muted-foreground">
                        {advisoryResult.recommendations.map((rec, idx) => (
                          <li key={idx} className="truncate">• {rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* ==========================================
            ACTIVITY INDICATOR INFO FOOTER
           ========================================== */}
        <div className="flex items-center justify-center gap-2 py-4 border-t border-border/20">
          <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          <p className="text-[10px] text-muted-foreground">
            Live telemetry simulation. All intelligence algorithms calculated instantaneously inside client-side engine.
          </p>
        </div>

      </div>
    </div>
  );
}
