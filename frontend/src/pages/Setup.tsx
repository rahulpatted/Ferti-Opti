import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  BrainCircuit, ArrowLeft, ArrowRight, FlaskConical, Sun, MapPin, Leaf, 
  Droplets, Thermometer, Wind, ChevronRight, CheckCircle2, AlertCircle, FileText,
  CloudSun, Loader2, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import KvkSoilHealthCardModal from '../components/KvkSoilHealthCardModal';
import { 
  getKvkNitrogenStatus, 
  getKvkPhosphorusStatus, 
  getKvkPotassiumStatus, 
  getKvkPhStatus,
  getKvkEcStatus,
  getKvkOcStatus
} from '../utils/kvkSoilStandards';
import { getGadagTaluks, getSoilProfileByTaluk } from '../data/gadagSoilData';
import { fetchLiveWeather, type LiveWeatherData } from '../services/weatherService';

// ─── Soil Health Live Preview ──────────────────────────────────────────────
function SoilHealthPreview({ n, p, k, ph, ec = 0.39, oc = 0.46, language = 'en' }: { n: number; p: number; k: number; ph: number; ec?: number; oc?: number; language?: string }) {
  const nStat = getKvkNitrogenStatus(n);
  const pStat = getKvkPhosphorusStatus(p);
  const kStat = getKvkPotassiumStatus(k);
  const phStat = getKvkPhStatus(ph);
  const ecStat = getKvkEcStatus(ec);
  const ocStat = getKvkOcStatus(oc);

  // KVK Ground Truth Calibration: Medium range = 100
  const nScore = n >= 112 && n <= 224 
    ? 100 
    : n < 112 
      ? Math.max(15, Math.round((n / 112) * 85))
      : Math.max(25, Math.round(100 - Math.min(65, (n - 224) * 0.4)));

  const pScore = p >= 8 && p <= 20
    ? 100
    : p < 8
      ? Math.max(15, Math.round((p / 8) * 85))
      : Math.max(25, Math.round(100 - Math.min(60, (p - 20) * 1.5)));

  const kScore = k >= 57 && k <= 134
    ? 100
    : k < 57
      ? Math.max(15, Math.round((k / 57) * 85))
      : Math.max(25, Math.round(100 - Math.min(60, (k - 134) * 0.5)));

  const phScore = ph >= 6.5 && ph <= 7.5 
    ? 100 
    : (ph >= 6.0 && ph < 6.5) || (ph > 7.5 && ph <= 8.0) 
      ? 75 
      : (ph >= 5.5 && ph < 6.0) || (ph > 8.0 && ph <= 8.5)
        ? 55
        : 30;

  const total = Math.round((nScore * 0.3 + pScore * 0.25 + kScore * 0.25 + phScore * 0.2));

  const label = total >= 75 ? (language === 'kn' ? 'ಆರೋಗ್ಯಕರ' : 'Healthy') : total >= 50 ? (language === 'kn' ? 'ಮಧ್ಯಮ' : 'Moderate') : (language === 'kn' ? 'ಕೊರತೆ' : 'Poor');
  const color = total >= 75 ? 'emerald' : total >= 50 ? 'amber' : 'rose';
  const emoji = total >= 75 ? '🌱' : total >= 50 ? '🌾' : '⚠️';

  return (
    <motion.div 
      className={`p-4 rounded-xl border bg-${color}-500/[0.04] border-${color}-500/20 space-y-3`}
      key={total}
      initial={{ opacity: 0.7 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{emoji}</span>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">KVK Soil Rating</p>
            <p className={`text-sm font-black text-${color}-600 dark:text-${color}-400`}>{label} Soil</p>
          </div>
        </div>
        <div className={`text-2xl font-black font-mono text-${color}-600 dark:text-${color}-400`}>{total}</div>
      </div>

      {/* NPK bars with KVK Live Badges */}
      <div className="space-y-2">
        {[
          { label: 'N', value: nScore, valText: `${n} kg/acre`, badge: nStat, barColor: 'bg-amber-500' },
          { label: 'P', value: pScore, valText: `${p} kg/acre`, badge: pStat, barColor: 'bg-blue-500' },
          { label: 'K', value: kScore, valText: `${k} kg/acre`, badge: kStat, barColor: 'bg-violet-500' },
        ].map(bar => (
          <div key={bar.label} className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-black text-muted-foreground">{bar.label}</span>
              <div className="flex items-center gap-1.5">
                <span className={`px-1.5 py-0.2 rounded text-[8px] font-black border ${bar.badge.bgClass} ${bar.badge.textClass} ${bar.badge.borderClass}`}>
                  {language === 'kn' ? bar.badge.badgeKn : bar.badge.badgeEn}
                </span>
                <span className="font-mono text-muted-foreground font-bold">{bar.valText}</span>
              </div>
            </div>
            <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full rounded-full ${bar.barColor}`}
                initial={{ width: 0 }}
                animate={{ width: `${bar.value}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border/40 text-[10px]">
        <div>
          <span className="font-bold text-muted-foreground block">pH {ph.toFixed(1)}</span>
          <span className={`inline-block px-1.5 py-0.2 rounded text-[8px] font-black border ${phStat.bgClass} ${phStat.textClass} ${phStat.borderClass}`}>
            {language === 'kn' ? phStat.badgeKn : phStat.badgeEn}
          </span>
        </div>
        <div>
          <span className="font-bold text-muted-foreground block">EC {ec.toFixed(2)}</span>
          <span className={`inline-block px-1.5 py-0.2 rounded text-[8px] font-black border ${ecStat.bgClass} ${ecStat.textClass} ${ecStat.borderClass}`}>
            {language === 'kn' ? ecStat.badgeKn : ecStat.badgeEn}
          </span>
        </div>
        <div>
          <span className="font-bold text-muted-foreground block">OC {oc.toFixed(2)}%</span>
          <span className={`inline-block px-1.5 py-0.2 rounded text-[8px] font-black border ${ocStat.bgClass} ${ocStat.textClass} ${ocStat.borderClass}`}>
            {language === 'kn' ? ocStat.badgeKn : ocStat.badgeEn}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Season Selector ──────────────────────────────────────────────────────
const SEASONS = [
  { 
    value: 'kharif', 
    icon: '🌧️', 
    label: 'Kharif', labelHi: 'खरीफ', labelKn: 'ಖಾರಿಫ್',
    sub: 'Jun–Oct', subHi: 'जून–अक्तू', subKn: 'ಜೂ–ಅ',
    color: 'blue'
  },
  { 
    value: 'rabi', 
    icon: '❄️', 
    label: 'Rabi',   labelHi: 'रबी',   labelKn: 'ರಬಿ',
    sub: 'Nov–Mar', subHi: 'नव–मार्च', subKn: 'ನ–ಮಾ',
    color: 'indigo'
  },
  { 
    value: 'annual', 
    icon: '☀️', 
    label: 'Annual', labelHi: 'वार्षिक', labelKn: 'ವಾರ್ಷಿಕ',
    sub: 'Year-round', subHi: 'वर्षभर', subKn: 'ವರ್ಷಪೂರ್ತಿ',
    color: 'amber'
  },
];

// ─── Writable Input Field with Present Slider Line ──────────────────────────
function SliderField({ label, value, min, max, step = 1, unit, onChange, colorClass, hint, badge }: {
  label: string; value: number; min: number; max: number; step?: number;
  unit: string; onChange: (v: number) => void; colorClass: string; hint?: string;
  badge?: {
    text: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
  };
}) {
  const [textVal, setTextVal] = useState<string>(
    Number.isInteger(value) ? value.toString() : value.toFixed(step < 1 ? 1 : 0)
  );

  useEffect(() => {
    setTextVal(Number.isInteger(value) ? value.toString() : value.toFixed(step < 1 ? 1 : 0));
  }, [value, step]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setTextVal(raw);
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    let parsed = parseFloat(textVal);
    if (isNaN(parsed)) {
      parsed = min;
    } else {
      parsed = Math.max(min, Math.min(max, parsed));
      if (step >= 1) {
        parsed = Math.round(parsed);
      } else {
        parsed = Math.round(parsed * 10) / 10;
      }
    }
    setTextVal(parsed.toString());
    onChange(parsed);
  };

  const cleanUnit = unit.trim();

  return (
    <div className="space-y-3 p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/30 border border-border/40 hover:border-emerald-500/40 transition-all group">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-foreground select-none cursor-pointer">
            {label}
          </label>
          {badge && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border transition-all ${badge.bgClass} ${badge.textClass} ${badge.borderClass}`}>
              {badge.text}
            </span>
          )}
        </div>
        
        {/* Direct Writing / Typing Box */}
        <div className="flex items-center bg-card border border-border/80 group-hover:border-emerald-500/50 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-500/20 px-2.5 py-1 rounded-lg shadow-xs transition-all">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={textVal}
            onChange={handleTextChange}
            onBlur={handleBlur}
            className={`w-18 font-mono font-black text-sm text-right bg-transparent outline-none ${colorClass}`}
          />
          {cleanUnit && (
            <span className="text-[11px] font-bold text-muted-foreground ml-1.5 select-none whitespace-nowrap">
              {cleanUnit}
            </span>
          )}
        </div>
      </div>

      {/* Present Slider Line */}
      <div className="space-y-1 pt-0.5">
        <div className="relative flex items-center">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const val = Number(e.target.value);
              setTextVal(Number.isInteger(val) ? val.toString() : val.toFixed(step < 1 ? 1 : 0));
              onChange(val);
            }}
            className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-600 dark:accent-emerald-400"
          />
        </div>
        <div className="flex justify-between text-[9px] text-muted-foreground font-semibold px-0.5 select-none">
          <span>{min} {cleanUnit}</span>
          {hint && <span className="text-emerald-600 dark:text-emerald-500 italic font-medium">{hint}</span>}
          <span>{max} {cleanUnit}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Step Indicator ─────────────────────────────────────────────────────────
function StepIndicator({ step, total, labels }: { step: number; total: number; labels: string[] }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {labels.map((label, idx) => {
        const isActive    = idx === step;
        const isCompleted = idx < step;
        const isLast      = idx === total - 1;
        return (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center gap-1 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all duration-300 ${
                isCompleted 
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : isActive 
                    ? 'bg-card border-emerald-600 text-emerald-700 dark:text-emerald-400 shadow-lg shadow-emerald-500/20'
                    : 'bg-card border-border text-muted-foreground'
              }`}>
                {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
              <span className={`text-[9px] font-bold uppercase tracking-wider whitespace-nowrap ${
                isActive ? 'text-emerald-700 dark:text-emerald-400' : isCompleted ? 'text-emerald-600' : 'text-muted-foreground/50'
              }`}>{label}</span>
            </div>
            {!isLast && (
              <div className={`h-0.5 flex-1 mb-5 transition-all duration-500 ${isCompleted ? 'bg-emerald-600' : 'bg-border'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function Setup() {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();

  const defaultTaluk = 'shirahatti';
  const defaultProfile = getSoilProfileByTaluk(defaultTaluk);

  const [currentStep, setCurrentStep] = useState(0);
  const [showKvkModal, setShowKvkModal] = useState(false);
  const [district, setDistrict]     = useState('gadag');
  const [taluk, setTaluk]           = useState(defaultTaluk);
  const [zone, setZone]             = useState(defaultProfile?.zone ?? 8);
  const [soilN, setSoilN]           = useState(defaultProfile?.n_kg_acre ?? 80.63);
  const [soilP, setSoilP]           = useState(defaultProfile?.p_kg_acre ?? 7.07);
  const [soilK, setSoilK]           = useState(defaultProfile?.k_kg_acre ?? 116.72);
  const [soilPh, setSoilPh]         = useState(defaultProfile?.ph ?? 7.41);
  const [soilEc, setSoilEc]         = useState(defaultProfile?.ec ?? 0.39);
  const [soilOc, setSoilOc]         = useState(defaultProfile?.oc ?? 0.46);
  const [season, setSeason]         = useState('kharif');
  const [soilType, setSoilType]     = useState('deep_black');
  const [farmSizeAcres, setFarmSizeAcres] = useState(5.0);
  const [rainfall, setRainfall]     = useState(800);
  const [temperature, setTemperature] = useState(28);

  const nStatus = getKvkNitrogenStatus(soilN);
  const pStatus = getKvkPhosphorusStatus(soilP);
  const kStatus = getKvkPotassiumStatus(soilK);
  const phStatus = getKvkPhStatus(soilPh);
  const ecStatus = getKvkEcStatus(soilEc);
  const ocStatus = getKvkOcStatus(soilOc);
  const [humidity, setHumidity]     = useState(60);
  const [irrigationAvailable, setIrrigationAvailable] = useState(true);
  const [irrigationType, setIrrigationType] = useState('borewell');

  // Handle Taluk change: auto-populate soil parameters and backend zone from Gadag dataset
  const handleTalukChange = (newTaluk: string) => {
    setTaluk(newTaluk);
    const profile = getSoilProfileByTaluk(newTaluk);
    if (profile) {
      setSoilN(profile.n_kg_acre);
      setSoilP(profile.p_kg_acre);
      setSoilK(profile.k_kg_acre);
      setSoilPh(profile.ph);
      setSoilEc(profile.ec);
      setSoilOc(profile.oc);
      setZone(profile.zone);
    }
  };

  // ── Live Weather State ──────────────────────────────────────────────────
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherData, setWeatherData] = useState<LiveWeatherData | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const handleFetchWeather = async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const data = await fetchLiveWeather(district);
      setTemperature(data.temperature);
      setHumidity(data.humidity);
      setRainfall(Math.min(2500, Math.max(100, data.rainfall)));
      setWeatherData(data);
    } catch {
      setWeatherError('Failed to fetch. Check connection.');
    } finally {
      setWeatherLoading(false);
    }
  };
  const [znDef, setZnDef] = useState(true);
  const [feDef, setFeDef] = useState(false);
  const [mnDef, setMnDef] = useState(false);
  const [sDef,  setSDef]  = useState(false);
  const [bDef,  setBDef]  = useState(false);
  const [targetYieldScale, setTargetYieldScale] = useState(1.0);
  const [organicInterest, setOrganicInterest] = useState(false);
  const [cropRotation, setCropRotation]       = useState(false);

  useEffect(() => {
    try {
      const savedValues = localStorage.getItem('last_form_values');
      if (savedValues) {
        const parsed = JSON.parse(savedValues);
        if (parsed.taluk !== undefined) {
          setTaluk(parsed.taluk);
          const prof = getSoilProfileByTaluk(parsed.taluk);
          if (prof && parsed.zone === undefined) {
            setZone(prof.zone);
          }
        }
        if (parsed.zone !== undefined) setZone(parsed.zone);
        if (parsed.n_acre !== undefined) {
          setSoilN(parsed.n_acre);
        } else if (parsed.n !== undefined) {
          setSoilN(Math.round(parsed.n / 2.47105));
        }
        if (parsed.p_acre !== undefined) {
          setSoilP(parsed.p_acre);
        } else if (parsed.p !== undefined) {
          setSoilP(Math.round(parsed.p / 2.47105));
        }
        if (parsed.k_acre !== undefined) {
          setSoilK(parsed.k_acre);
        } else if (parsed.k !== undefined) {
          setSoilK(Math.round(parsed.k / 2.47105));
        }
        if (parsed.ph !== undefined) setSoilPh(parsed.ph);
        if (parsed.ec !== undefined) setSoilEc(parsed.ec);
        if (parsed.oc !== undefined) setSoilOc(parsed.oc);
        if (parsed.rainfall !== undefined) setRainfall(parsed.rainfall);
        if (parsed.season !== undefined) setSeason(parsed.season);
        if (parsed.soilType !== undefined) setSoilType(parsed.soilType);
        if (parsed.acres !== undefined) setFarmSizeAcres(parsed.acres);
        if (parsed.district !== undefined) setDistrict(parsed.district);
        if (parsed.temperature !== undefined) setTemperature(parsed.temperature);
        if (parsed.humidity !== undefined) setHumidity(parsed.humidity);
        if (parsed.irrigationAvailable !== undefined) setIrrigationAvailable(parsed.irrigationAvailable);
        if (parsed.irrigationType !== undefined) setIrrigationType(parsed.irrigationType);
        if (parsed.znDef !== undefined) setZnDef(parsed.znDef);
        if (parsed.feDef !== undefined) setFeDef(parsed.feDef);
        if (parsed.mnDef !== undefined) setMnDef(parsed.mnDef);
        if (parsed.sDef  !== undefined) setSDef(parsed.sDef);
        if (parsed.bDef  !== undefined) setBDef(parsed.bDef);
        if (parsed.targetYieldScale !== undefined) setTargetYieldScale(parsed.targetYieldScale);
        if (parsed.organicInterest !== undefined) setOrganicInterest(parsed.organicInterest);
        if (parsed.cropRotation !== undefined) setCropRotation(parsed.cropRotation);
      }
    } catch (e) { console.error(e); }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const round2 = (val: number) => Math.round(val * 100) / 100;
    const n_ha = round2(soilN * 2.47105);
    const p_ha = round2(soilP * 2.47105);
    const k_ha = round2(soilK * 2.47105);

    const inputs = {
      n: n_ha, p: p_ha, k: k_ha,
      n_acre: soilN, p_acre: soilP, k_acre: soilK,
      ph: soilPh,
      ec: soilEc,
      oc: soilOc,
      rainfall, season, soilType, acres: farmSizeAcres,
      district, taluk, zone,
      temperature, humidity,
      irrigationAvailable, irrigationType,
      znDef, feDef, mnDef, sDef, bDef, targetYieldScale,
      organicInterest, cropRotation
    };
    localStorage.setItem('last_form_values', JSON.stringify(inputs));
    setLocation('/analysis');
  };

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const STEP_LABELS = [
    loc('Soil & Farm', 'मृदा व खेत', 'ಮಣ್ಣು & ಹೊಲ'),
    loc('Climate', 'जलवायु', 'ಹವಾಮಾನ'),
    loc('Preferences', 'प्राथमिकताएं', 'ಆದ್ಯತೆಗಳು'),
  ];

  // District badge
  const districtLabels: Record<string, string> = {
    gadag: 'Gadag, Karnataka', dharwad: 'Dharwad, Karnataka', haveri: 'Haveri, Karnataka',
    belagavi: 'Belagavi, Karnataka', vijayapura: 'Vijayapura, Karnataka',
    kalaburagi: 'Kalaburagi, Karnataka', raichur: 'Raichur, Karnataka', mysuru: 'Mysuru, Karnataka',
  };

  const sustainabilityRating = organicInterest && cropRotation ? '🟢 High' : organicInterest || cropRotation ? '🟡 Medium' : '🔴 Low';

  return (
    <div className="flex-1 bg-background text-foreground transition-colors duration-300 py-10 px-4">
      <div className="container mx-auto max-w-3xl">

        {/* Back */}
        <button onClick={() => currentStep > 0 ? setCurrentStep(s => s - 1) : setLocation('/?home=1')}
          className="mb-6 flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer">
          <ArrowLeft className="w-4 h-4" />
          <span>{currentStep > 0 ? loc('Back', 'वापस', 'ಹಿಂದೆ') : loc('Back to Home', 'होम पर वापस', 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ')}</span>
        </button>

        {/* Header */}
        <div className="mb-6 space-y-1">
          <p className="text-[10px] uppercase font-black tracking-widest text-emerald-700 dark:text-emerald-400">
            {loc('Farm Intelligence Setup', 'कृषि बुद्धिमत्ता सेटअप', 'ಕೃಷಿ ಬುದ್ಧಿಮತ್ತೆ ಸೆಟಪ್')}
          </p>
          <h1 className="text-3xl md:text-4xl font-serif font-black text-foreground">
            {loc('🌾 Analyze My Farm', '🌾 मेरे खेत का विश्लेषण', '🌾 ನನ್ನ ಹೊಲದ ವಿಶ್ಲೇಷಣೆ')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {loc(
              'Fill 3 quick sections. Our 13-module AI engine analyzes soil, climate and economics in seconds.',
              '3 अनुभाग भरें। हमारा AI इंजन सेकंड में विश्लेषण करेगा।',
              '3 ವಿಭಾಗ ಭರ್ತಿ ಮಾಡಿ. ನಮ್ಮ AI ಕ್ಷಣಗಳಲ್ಲಿ ವಿಶ್ಲೇಷಿಸುತ್ತದೆ.'
            )}
          </p>
        </div>

        {/* Step Indicator */}
        <StepIndicator step={currentStep} total={3} labels={STEP_LABELS} />

        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">

            {/* ══ STEP 0: SOIL & FARM ══ */}
            {currentStep === 0 && (
              <motion.div key="step0"
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }} className="space-y-5"
              >
                {/* ICAR - KVK Hulkoti Official Reference Banner */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-card shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600/15 border border-emerald-600/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider">
                          ICAR - KVK Hulkoti Standard (Gadag)
                        </span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/25">
                          100% kg/acre
                        </span>
                      </div>
                      <p className="text-xs font-bold text-foreground mt-0.5">
                        {loc(
                          'Soil Nutrients calibrated to official KVK Soil Health Card (ಮಣ್ಣು ಆರೋಗ್ಯ ಪತ್ರ)',
                          'मृदा पोषक तत्व केवीके मृदा स्वास्थ्य कार्ड के अनुसार कैलिब्रेटेड हैं',
                          'ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳನ್ನು ಕೆ.ವಿ.ಕೆ. ಹುಲಕೋಟಿ ಅಧಿಕೃತ ಮಣ್ಣು ಆರೋಗ್ಯ ಪತ್ರದಂತೆ ಅಳವಡಿಸಲಾಗಿದೆ'
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowKvkModal(true)}
                    className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all shadow-sm cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{loc('View KVK Card & Benchmark', 'केवीके कार्ड देखें', 'ಕೆ.ವಿ.ಕೆ. ಕಾರ್ಡ್ ಮತ್ತು ಕೋಷ್ಟಕ ನೋಡಿ')}</span>
                  </button>
                </div>

                {/* ══ 1. FARM IDENTITY CARD ══ */}
                <div className="rounded-2xl border border-border bg-card shadow-md overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-emerald-500/10 to-transparent border-b border-border flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                      <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                        {loc('Farm Identity', 'खेत पहचान', 'ಹೊಲದ ಗುರುತು')}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{loc('District · Taluk · Soil Type · Farm Size', 'जिला · तालुका · मिट्टी प्रकार · खेत का आकार', 'ಜಿಲ್ಲೆ · ತಾಲೂಕು · ಮಣ್ಣಿನ ವಿಧ · ಹೊಲದ ಗಾತ್ರ')}</p>
                    </div>
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      {/* District */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-foreground">{loc('District', 'जिला', 'ಜಿಲ್ಲೆ')}</label>
                        <select 
                          value={district} 
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-emerald-500 outline-none cursor-pointer"
                        >
                          <option value="gadag">Gadag</option>
                        </select>
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/8 border border-emerald-500/15">
                          <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-500 shrink-0" />
                          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold truncate">Gadag, Karnataka</span>
                        </div>
                      </div>

                      {/* Taluk (Populated from Gadag Soil Dataset) */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-foreground">{loc('Taluk', 'तालुका', 'ತಾಲೂಕು')}</label>
                        <select 
                          value={taluk} 
                          onChange={(e) => handleTalukChange(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-emerald-500 outline-none cursor-pointer font-medium"
                        >
                          {getGadagTaluks().map((t) => (
                            <option key={t.id} value={t.id}>
                              {language === 'kn' ? t.nameKn : language === 'hi' ? t.nameHi : t.nameEn}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-500/8 border border-slate-500/15">
                          <span className="text-[10px] text-muted-foreground font-semibold truncate">
                            {loc('Dataset auto-calibrated', 'डेटासेट स्वतः कैलिब्रेट', 'ದತ್ತಾಂಶ ಸ್ವಯಂ ಮಾಪನ')}
                          </span>
                        </div>
                      </div>

                      {/* Soil Type (Deep Black / Red Soil) */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-foreground">{loc('Soil Type', 'मिट्टी प्रकार', 'ಮಣ್ಣಿನ ವಿಧ')}</label>
                        <select 
                          value={soilType} 
                          onChange={(e) => setSoilType(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-emerald-500 outline-none cursor-pointer font-medium"
                        >
                          <option value="deep_black">{loc('Deep Black', 'गहरी काली मिट्टी', 'ಆಳವಾದ ಕಪ್ಪು ಮಣ್ಣು')}</option>
                          <option value="red_soil">{loc('Red Soil', 'लाल मिट्टी', 'ಕೆಂಪು ಮಣ್ಣು')}</option>
                        </select>
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-500/8 border border-slate-500/15">
                          <span className="text-[10px] text-muted-foreground font-semibold truncate">
                            {soilType === 'deep_black' 
                              ? loc('Vertisols / Deep Black', 'गहरी काली मिट्टी', 'ಆಳವಾದ ಕಪ್ಪು ಮಣ್ಣು')
                              : loc('Red Soil / Alfisols', 'लाल मिट्टी', 'ಕೆಂಪು ಮಣ್ಣು')}
                          </span>
                        </div>
                      </div>

                      {/* Farm Size */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-foreground">{loc('Farm Size', 'खेत का आकार', 'ಹೊಲದ ಗಾತ್ರ')}</label>
                        <div className="relative">
                          <input 
                            type="number" 
                            value={farmSizeAcres}
                            onChange={(e) => setFarmSizeAcres(Number(e.target.value))}
                            min={0.5} 
                            max={1000} 
                            step={0.5}
                            className="w-full px-3 py-2.5 pr-14 rounded-xl border border-border bg-background text-sm text-foreground focus:border-emerald-500 outline-none" 
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-bold">acres</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">{farmSizeAcres} acres farm area</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ══ 2. SOIL NUTRIENTS CARD ══ */}
                <div className="rounded-2xl border border-border bg-card shadow-md overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-amber-500/10 to-transparent border-b border-border flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center">
                        <FlaskConical className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">
                          {loc('Soil Nutrients', 'मृदा पोषक तत्व', 'ಮಣ್ಣಿನ ಪೋಷಕಾಂಶ')}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{loc('NPK (kg/acre) · pH · EC · OC · Micronutrients', 'NPK (किग्रा/एकड़) · pH · EC · OC · सूक्ष्म पोषक', 'NPK (ಕೆಜಿ/ಎಕರೆ) · pH · EC · OC · ಲಘು ಪೋಷಕಾಂಶ')}</p>
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-bold">
                      <span>{loc('Taluk Baseline Loaded', 'तालुका बेसलाइन लोड हुई', 'ತಾಲೂಕು ದತ್ತಾಂಶ ಅಳವಡಿಸಲಾಗಿದೆ')}</span>
                    </div>
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left: 6 Soil Parameter Sliders */}
                      <div className="space-y-4">
                        <SliderField 
                          label={loc('Nitrogen (N)', 'नाइट्रोजन (N)', 'ಸಾರಜನಕ (N)')} 
                          value={soilN} 
                          min={0} 
                          max={350} 
                          step={1} 
                          unit=" kg/acre" 
                          onChange={setSoilN} 
                          colorClass="text-amber-700 dark:text-amber-400" 
                          hint={loc('KVK Ideal: 112–224 kg/acre', 'केवीके इष्टतम: 112–224 किग्रा/एकड़', 'ಕೆ.ವಿ.ಕೆ ಆದರ್ಶ: 112–224 ಕೆ.ಜಿ./ಎಕರೆ')} 
                          badge={{
                            text: language === 'kn' ? nStatus.badgeKn : language === 'hi' ? nStatus.badgeHi : nStatus.badgeEn,
                            bgClass: nStatus.bgClass,
                            textClass: nStatus.textClass,
                            borderClass: nStatus.borderClass
                          }}
                        />
                        <SliderField 
                          label={loc('Phosphorus (P)', 'फास्फोरस (P)', 'ರಂಜಕ (P)')} 
                          value={soilP} 
                          min={0} 
                          max={60} 
                          step={0.1} 
                          unit=" kg/acre" 
                          onChange={setSoilP} 
                          colorClass="text-amber-700 dark:text-amber-400" 
                          hint={loc('KVK Ideal: 8–20 kg/acre', 'केवीके इष्टतम: 8–20 किग्रा/एकड़', 'ಕೆ.ವಿ.ಕೆ ಆದರ್ಶ: 8–20 ಕೆ.ಜಿ./ಎಕರೆ')} 
                          badge={{
                            text: language === 'kn' ? pStatus.badgeKn : language === 'hi' ? pStatus.badgeHi : pStatus.badgeEn,
                            bgClass: pStatus.bgClass,
                            textClass: pStatus.textClass,
                            borderClass: pStatus.borderClass
                          }}
                        />
                        <SliderField 
                          label={loc('Potassium (K)', 'पोटेशियम (K)', 'ಪೊಟ್ಯಾಶ್ (K)')} 
                          value={soilK} 
                          min={0} 
                          max={300} 
                          step={1} 
                          unit=" kg/acre" 
                          onChange={setSoilK} 
                          colorClass="text-amber-700 dark:text-amber-400" 
                          hint={loc('KVK Ideal: 57–134 kg/acre', 'केवीके इष्टतम: 57–134 किग्रा/एकड़', 'ಕೆ.ವಿ.ಕೆ ಆದರ್ಶ: 57–134 ಕೆ.ಜಿ./ಎಕರೆ')} 
                          badge={{
                            text: language === 'kn' ? kStatus.badgeKn : language === 'hi' ? kStatus.badgeHi : kStatus.badgeEn,
                            bgClass: kStatus.bgClass,
                            textClass: kStatus.textClass,
                            borderClass: kStatus.borderClass
                          }}
                        />
                        <SliderField 
                          label={loc('Soil pH', 'मिट्टी पीएच', 'ಮಣ್ಣು ಪಿಎಚ್')} 
                          value={soilPh} 
                          min={3.5} 
                          max={9.5} 
                          step={0.05} 
                          unit="" 
                          onChange={setSoilPh} 
                          colorClass="text-amber-700 dark:text-amber-400" 
                          hint={loc('KVK Ideal: 6.5–7.5 (Neutral)', 'केवीके इष्टतम: 6.5–7.5 (तटस्थ)', 'ಕೆ.ವಿ.ಕೆ ಆದರ್ಶ: 6.5–7.5 (ತಟಸ್ಥ)')} 
                          badge={{
                            text: language === 'kn' ? phStatus.badgeKn : language === 'hi' ? phStatus.badgeHi : phStatus.badgeEn,
                            bgClass: phStatus.bgClass,
                            textClass: phStatus.textClass,
                            borderClass: phStatus.borderClass
                          }}
                        />
                        <SliderField 
                          label={loc('Electrical Conductivity (EC)', 'विद्युत चालकता (EC)', 'ವಿದ್ಯುತ್ ವಾಹಕತೆ (EC)')} 
                          value={soilEc} 
                          min={0.0} 
                          max={5.0} 
                          step={0.01} 
                          unit=" dS/m" 
                          onChange={setSoilEc} 
                          colorClass="text-amber-700 dark:text-amber-400" 
                          hint={loc('KVK Normal: < 1.0 dS/m (Non-saline)', 'केवीके सामान्य: < 1.0 dS/m (लवणरहित)', 'ಕೆ.ವಿ.ಕೆ ಸಾಮಾನ್ಯ: < 1.0 dS/m (ಲವಣರಹಿತ)')} 
                          badge={{
                            text: language === 'kn' ? ecStatus.badgeKn : language === 'hi' ? ecStatus.badgeHi : ecStatus.badgeEn,
                            bgClass: ecStatus.bgClass,
                            textClass: ecStatus.textClass,
                            borderClass: ecStatus.borderClass
                          }}
                        />
                        <SliderField 
                          label={loc('Organic Carbon (OC)', 'जैविक कार्बन (OC)', 'ಸಾವಯವ ಇಂಗಾಲ (OC)')} 
                          value={soilOc} 
                          min={0.0} 
                          max={3.0} 
                          step={0.01} 
                          unit=" %" 
                          onChange={setSoilOc} 
                          colorClass="text-amber-700 dark:text-amber-400" 
                          hint={loc('KVK Ideal: 0.50–0.75% (Medium)', 'केवीके इष्टतम: 0.50–0.75% (मध्यम)', 'ಕೆ.ವಿ.ಕೆ ಆದರ್ಶ: 0.50–0.75% (ಮಧ್ಯಮ)')} 
                          badge={{
                            text: language === 'kn' ? ocStatus.badgeKn : language === 'hi' ? ocStatus.badgeHi : ocStatus.badgeEn,
                            bgClass: ocStatus.bgClass,
                            textClass: ocStatus.textClass,
                            borderClass: ocStatus.borderClass
                          }}
                        />
                      </div>

                      {/* Right: Live preview + Micronutrients */}
                      <div className="flex flex-col gap-4">
                        <SoilHealthPreview n={soilN} p={soilP} k={soilK} ph={soilPh} ec={soilEc} oc={soilOc} language={language} />
                        {/* Micronutrients */}
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-2">
                            {loc('Micronutrient Deficiencies', 'सूक्ष्म पोषक कमियाँ', 'ಲಘು ಪೋಷಕ ಕೊರತೆ')}
                          </p>
                          <div className="grid grid-cols-5 gap-2">
                            {([
                              { label: 'Zn', state: znDef, set: setZnDef },
                              { label: 'Fe', state: feDef, set: setFeDef },
                              { label: 'Mn', state: mnDef, set: setMnDef },
                              { label: 'S',  state: sDef,  set: setSDef  },
                              { label: 'B',  state: bDef,  set: setBDef  },
                            ] as { label: string; state: boolean; set: (v: boolean) => void }[]).map(({ label, state, set }) => (
                              <label key={label} className={`flex flex-col items-center gap-1 p-2 rounded-lg border cursor-pointer text-center transition-all ${state ? 'border-amber-500/50 bg-amber-500/10' : 'border-border bg-background hover:border-amber-400/30'}`}>
                                <span className={`text-xs font-black ${state ? 'text-amber-700 dark:text-amber-400' : 'text-foreground'}`}>{label}</span>
                                <input type="checkbox" checked={state} onChange={e => set(e.target.checked)} className="accent-amber-500 w-3 h-3 cursor-pointer" />
                                <span className={`text-[8px] font-bold ${state ? 'text-amber-600' : 'text-emerald-600 dark:text-emerald-400'}`}>{state ? loc('Low', 'कम', 'ಕಡಿಮೆ') : 'OK'}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ══ STEP 1: CLIMATE & WATER ══ */}
            {currentStep === 1 && (
              <motion.div key="step1"
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }} className="space-y-5"
              >
                {/* Season Icon Cards */}
                <div className="rounded-2xl border border-border bg-card shadow-md overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-blue-500/10 to-transparent border-b border-border flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-500/15 flex items-center justify-center">
                      <Sun className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-blue-700 dark:text-blue-400">
                        {loc('Growing Season', 'उगाने का मौसम', 'ಬೆಳೆ ಋತು')}
                      </p>
                      <p className="text-[10px] text-muted-foreground">Select when you plan to sow</p>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="grid grid-cols-3 gap-3">
                      {SEASONS.map(s => (
                        <button key={s.value} type="button" onClick={() => setSeason(s.value)}
                          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center transition-all duration-200 cursor-pointer ${
                            season === s.value
                              ? `border-${s.color}-500 bg-${s.color}-500/10 shadow-lg shadow-${s.color}-500/10`
                              : 'border-border bg-background hover:border-border/80 hover:bg-slate-50/50 dark:hover:bg-slate-900/30'
                          }`}
                        >
                          <span className="text-3xl">{s.icon}</span>
                          <div>
                            <p className={`text-sm font-black ${season === s.value ? `text-${s.color}-700 dark:text-${s.color}-400` : 'text-foreground'}`}>
                              {loc(s.label, s.labelHi, s.labelKn)}
                            </p>
                            <p className="text-[10px] text-muted-foreground">{loc(s.sub, s.subHi, s.subKn)}</p>
                          </div>
                          {season === s.value && (
                            <CheckCircle2 className={`w-4 h-4 text-${s.color}-600 dark:text-${s.color}-400`} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Climate Sliders */}
                <div className="rounded-2xl border border-border bg-card shadow-md overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-sky-500/10 to-transparent border-b border-border flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-sky-500/15 flex items-center justify-center">
                        <Thermometer className="w-4 h-4 text-sky-700 dark:text-sky-400" />
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest text-sky-700 dark:text-sky-400">
                          {loc('Climate Inputs', 'जलवायु इनपुट', 'ಹವಾಮಾನ ಡೇಟಾ')}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap mt-0.5">
                          <p className="text-[10px] text-muted-foreground">Rainfall · Temperature · Humidity</p>
                          {weatherData && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[9px] font-black text-emerald-700 dark:text-emerald-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Live · Open-Meteo · {new Date(weatherData.fetchedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* Live Weather Fetch Button */}
                    <button
                      type="button"
                      id="fetch-live-weather-btn"
                      onClick={handleFetchWeather}
                      disabled={weatherLoading}
                      className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-[11px] font-black transition-all shadow-sm cursor-pointer"
                    >
                      {weatherLoading
                        ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        : <CloudSun className="w-3.5 h-3.5" />}
                      <span>{weatherLoading ? loc('Fetching...', 'लोड हो रहा...', 'ತರುತ್ತಿದೆ...') : loc('Live Weather', 'लाइव मौसम', 'ನೇರ ಹವಾಮಾನ')}</span>
                    </button>
                  </div>
                  {/* Error message */}
                  {weatherError && (
                    <div className="mx-5 mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400 text-[11px] font-bold">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {weatherError}
                    </div>
                  )}
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <SliderField label={loc('Rainfall', 'वर्षा', 'ಮಳೆ')} value={rainfall} min={100} max={2500} step={50} unit=" mm" onChange={setRainfall} colorClass="text-blue-700 dark:text-blue-400" 
                        hint={rainfall < 500 ? 'Dry zone' : rainfall < 1200 ? 'Semi-arid' : 'Humid'} />
                      <SliderField label={loc('Temperature', 'तापमान', 'ತಾಪಮಾನ')} value={temperature} min={10} max={45} unit="°C" onChange={setTemperature} colorClass="text-orange-600 dark:text-orange-400"
                        hint={temperature > 38 ? 'Heat stress!' : temperature < 15 ? 'Cold risk' : 'Good'} />
                      <SliderField label={loc('Humidity', 'आर्द्रता', 'ಆರ್ದ್ರತೆ')} value={humidity} min={15} max={100} unit="%" onChange={setHumidity} colorClass="text-sky-700 dark:text-sky-400"
                        hint={humidity > 85 ? 'Fungal risk' : humidity < 30 ? 'Dry air' : 'Normal'} />
                    </div>
                  </div>
                </div>

                {/* Irrigation */}
                <div className="rounded-2xl border border-border bg-card shadow-md overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-teal-500/10 to-transparent border-b border-border flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-teal-500/15 flex items-center justify-center">
                      <Droplets className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-teal-700 dark:text-teal-400">
                        {loc('Irrigation Setup', 'सिंचाई व्यवस्था', 'ನೀರಾವರಿ ವ್ಯವಸ್ಥೆ')}
                      </p>
                      <p className="text-[10px] text-muted-foreground">Access · Method</p>
                    </div>
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {[true, false].map(val => (
                        <button key={String(val)} type="button" onClick={() => setIrrigationAvailable(val)}
                          className={`py-4 rounded-xl border-2 text-sm font-black transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                            irrigationAvailable === val
                              ? val ? 'border-teal-500 bg-teal-500/10 text-teal-700 dark:text-teal-400' 
                                    : 'border-amber-500 bg-amber-500/10 text-amber-600'
                              : 'border-border bg-background text-muted-foreground hover:border-border/70'
                          }`}
                        >
                          <span className="text-2xl">{val ? '💧' : '🌧️'}</span>
                          <span>{val ? loc('Irrigated Farm', 'सिंचित खेत', 'ನೀರಾವರಿ ಹೊಲ') : loc('Rain-fed Only', 'केवल वर्षा', 'ಮಳೆಯಾಶ್ರಿತ')}</span>
                        </button>
                      ))}
                    </div>
                    {irrigationAvailable && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.2 }}>
                        <label className="block text-xs font-bold text-foreground mb-1.5">{loc('Irrigation Method / Source', 'सिंचाई स्रोत / पद्धति', 'ನೀರಾವರಿ ಮೂಲ / ವಿಧಾನ')}</label>
                        <select value={irrigationType} onChange={(e) => setIrrigationType(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-teal-500 outline-none cursor-pointer">
                          <option value="borewell">{loc('⚡ Borewell / Tube Well', 'बोरवेल / ट्यूबवेल', 'ಬೋರ್‌ವೆಲ್ (Borewell)')}</option>
                          <option value="farm_pond">{loc('🌊 Farm Pond (Krishi Honda)', 'खेत का तालाब (कृषि होंडा)', 'ಕೃಷಿ ಹೊಂಡ (Farm Pond)')}</option>
                          <option value="drip_irrigation">{loc('💧 Drip Irrigation', 'ड्रिप सिंचाई (टपकन)', 'ಹನಿ ನೀರಾವರಿ (Drip)')}</option>
                          <option value="sprinkler">{loc('🌀 Sprinkler', 'स्प्रिंकलर (फव्वारा)', 'ತುಂತುರು ನೀರಾವರಿ (Sprinkler)')}</option>
                          <option value="canal">{loc('🏞️ Canal', 'नहर (Canal)', 'ಕಾಲುವೆ ನೀರಾವರಿ (Canal)')}</option>
                        </select>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ══ STEP 2: PREFERENCES ══ */}
            {currentStep === 2 && (
              <motion.div key="step2"
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }} className="space-y-5"
              >
                {/* Yield Target */}
                <div className="rounded-2xl border border-border bg-card shadow-md overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-violet-500/10 to-transparent border-b border-border flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-violet-500/15 flex items-center justify-center">
                      <Wind className="w-4 h-4 text-violet-700 dark:text-violet-400" />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-violet-700 dark:text-violet-400">
                        {loc('Yield Ambition', 'उपज लक्ष्य', 'ಇಳುವರಿ ಗುರಿ')}
                      </p>
                      <p className="text-[10px] text-muted-foreground">How aggressive is your production target?</p>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {[
                        { val: 0.7, label: '0.7x', sub: loc('Conservative', 'रूढ़िवादी', 'ಸಂಪ್ರದಾಯ') },
                        { val: 1.0, label: '1.0x', sub: loc('Standard', 'मानक', 'ಮಾನಕ') },
                        { val: 1.3, label: '1.3x', sub: loc('Ambitious', 'महत्वाकांक्षी', 'ಉತ್ಸಾಹಿ') },
                        { val: 1.8, label: '1.8x', sub: loc('Maximum', 'अधिकतम', 'ಗರಿಷ್ಠ') },
                      ].map(opt => (
                        <button key={opt.val} type="button" onClick={() => setTargetYieldScale(opt.val)}
                          className={`py-3 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                            Math.abs(targetYieldScale - opt.val) < 0.05
                              ? 'border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-400'
                              : 'border-border bg-background text-muted-foreground hover:border-border/70'
                          }`}
                        >
                          <p className="font-black text-sm">{opt.label}</p>
                          <p className="text-[9px] mt-0.5">{opt.sub}</p>
                        </button>
                      ))}
                    </div>
                    <SliderField label={loc('Fine-tune', 'सटीक', 'ನಿಖರ')} value={targetYieldScale} min={0.5} max={2.0} step={0.1} unit="x" onChange={setTargetYieldScale} colorClass="text-violet-700 dark:text-violet-400" />
                  </div>
                </div>

                {/* Sustainability */}
                <div className="rounded-2xl border border-emerald-500/20 bg-card shadow-md overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-emerald-600/15 to-transparent border-b border-emerald-500/20 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-600/20 flex items-center justify-center">
                      <Leaf className="w-4 h-4 text-emerald-700 dark:text-emerald-400 animate-pulse" />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        {loc('Sustainability', 'स्थिरता', 'ಸುಸ್ಥಿರತೆ')} <span className="text-amber-400">⭐</span>
                      </p>
                      <p className="text-[10px] text-muted-foreground">Organic preference & crop rotation history</p>
                    </div>
                  </div>
                  <div className="p-5 space-y-5">
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-foreground">{loc('Organic Farming Interest?', 'जैविक खेती में रुचि?', 'ಸಾವಯವ ಕೃಷಿಯಲ್ಲಿ ಆಸಕ್ತಿ?')}</p>
                      <div className="grid grid-cols-2 gap-3">
                        {([true, false] as boolean[]).map((val) => (
                          <button key={String(val)} type="button" onClick={() => setOrganicInterest(val)}
                            className={`py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${organicInterest === val ? (val ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-rose-500 bg-rose-500/10 text-rose-600') : 'border-border bg-background text-muted-foreground'}`}>
                            {val
                              ? `✅ ${loc('Yes — Prefer Organic', 'हाँ — जैविक पसंद', 'ಹೌದು — ಸಾವಯವ')}`
                              : `❌ ${loc('No — Conventional', 'नहीं — पारंपरिक', 'ಇಲ್ಲ — ಸಾಂಪ್ರದಾಯಿಕ')}`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-foreground">{loc('Do you practice Crop Rotation?', 'क्या आप फसल चक्र अपनाते हैं?', 'ನೀವು ಬೆಳೆ ಪರ್ಯಾಯ ಅನುಸರಿಸುತ್ತೀರಾ?')}</p>
                      <div className="grid grid-cols-2 gap-3">
                        {([true, false] as boolean[]).map((val) => (
                          <button key={String(val)} type="button" onClick={() => setCropRotation(val)}
                            className={`py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${cropRotation === val ? (val ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-slate-400 bg-slate-500/10 text-slate-600 dark:text-slate-400') : 'border-border bg-background text-muted-foreground'}`}>
                            {val
                              ? `🔄 ${loc('Yes — I rotate crops', 'हाँ — फसल बदलता हूँ', 'ಹೌದು — ಬೆಳೆ ಬದಲಾಯಿಸುತ್ತೇನೆ')}`
                              : `➡️ ${loc('No — Single crop', 'नहीं — एक फसल', 'ಇಲ್ಲ — ಒಂದೇ ಬೆಳೆ')}`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-500/[0.03] border border-emerald-500/10 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400">{loc('Sustainability Rating', 'स्थिरता रेटिंग', 'ಸುಸ್ಥಿರತೆ ರೇಟಿಂಗ್')}</p>
                        <p className="text-lg font-black mt-0.5">{sustainabilityRating}</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-[10px] text-muted-foreground">Soil Score Boost: <span className="text-emerald-600 font-bold">{organicInterest ? '+18%' : '+0%'}</span></p>
                        <p className="text-[10px] text-muted-foreground">Chemical Reduction: <span className="text-blue-600 font-bold">{cropRotation ? '-25%' : '-0%'}</span></p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Final submit */}
                <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                  type="submit"
                  className="w-full py-5 bg-emerald-700 dark:bg-emerald-600 hover:bg-emerald-800 dark:hover:bg-emerald-500 text-white font-black rounded-2xl text-sm tracking-wider transition-all shadow-xl flex items-center justify-center gap-3 cursor-pointer">
                  <BrainCircuit className="w-6 h-6" />
                  <span>{loc('🚀 Run 13-Module Farm Intelligence Analysis', '🚀 13-मॉड्यूल कृषि विश्लेषण चलाएं', '🚀 13-ಮಾಡ್ಯೂಲ್ ಕೃಷಿ ವಿಶ್ಲೇಷಣೆ ಪ್ರಾರಂಭಿಸಿ')}</span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step navigation buttons */}
          {currentStep < 2 && (
            <motion.div className="mt-6 flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <motion.button
                type="button"
                onClick={() => setCurrentStep(s => s + 1)}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-8 py-4 bg-emerald-700 dark:bg-emerald-600 hover:bg-emerald-800 text-white font-black rounded-2xl text-sm tracking-wider transition-all shadow-lg cursor-pointer"
              >
                <span>{currentStep === 0 ? loc('Next: Climate', 'अगला: जलवायु', 'ಮುಂದೆ: ಹವಾಮಾನ') : loc('Next: Preferences', 'अगला: प्राथमिकताएं', 'ಮುಂದೆ: ಆದ್ಯತೆಗಳು')}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          )}
        </form>

        {/* KVK Hulkoti Soil Health Card Reference Modal */}
        <KvkSoilHealthCardModal
          isOpen={showKvkModal}
          onClose={() => setShowKvkModal(false)}
          currentValues={{
            n: soilN,
            p: soilP,
            k: soilK,
            ph: soilPh
          }}
          language={language}
        />

      </div>
    </div>
  );
}
