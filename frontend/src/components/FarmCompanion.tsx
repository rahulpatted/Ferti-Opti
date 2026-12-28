import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sprout, Droplets, AlertTriangle, FlaskConical, TrendingUp, Calendar,
  FileText, Heart, BookOpen, ChevronDown, ChevronUp, CheckCircle,
  Clock, Zap, Target, BarChart3, Activity, Thermometer, Shield,
  DollarSign, Leaf, Sun, Cloud, Bug, Layers, Award, ArrowRight,
  Play, Pause, RotateCcw, Printer, Download, Info, AlertCircle,
  TrendingDown, Eye, Wheat, CircleDot, Minus, Plus, MapPin, Globe,
  ChevronRight, Star, Flame, Droplet, Wind, Check, X, Brain, Receipt, Sliders
} from 'lucide-react';
import { getLocalizedCropName } from '../smartFarmingEngine';
import WhyCard from './WhyCard';
import FarmDigitalTwin from './FarmDigitalTwin';
import FarmStory from './FarmStory';
import TodaysLearning from './TodaysLearning';
import IntelligenceBehindDecisions from './IntelligenceBehindDecisions';
import ExpenseTracker from './ExpenseTracker';
import HarvestModal from './HarvestModal';
import { CROP_DATABASE } from '../data/cropDatabase';

// Custom SVG disease & pest visualizer based on keyword
function ProblemVisualizer({ keyword }: { keyword: string }) {
  switch (keyword) {
    case 'leaf_curl':
      return (
        <svg className="w-14 h-14 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fca5a5" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <path d="M32 10C24 18 20 28 20 38C20 48 26 54 32 54C38 54 44 48 44 38C44 28 40 18 32 10Z" fill="url(#leafGrad)" opacity="0.8"/>
          <path d="M32 10V54" stroke="#ffffff" strokeWidth="2" strokeDasharray="3 3"/>
          <path d="M22 30C26 34 32 34 32 34" stroke="#ffffff" strokeWidth="1.5"/>
          <path d="M42 36C38 40 32 40 32 40" stroke="#ffffff" strokeWidth="1.5"/>
          <circle cx="32" cy="24" r="3" fill="#ef4444" />
        </svg>
      );
    case 'wilt':
      return (
        <svg className="w-14 h-14 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="wiltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>
          <path d="M32 6V58" stroke="#78350f" strokeWidth="4" strokeLinecap="round"/>
          <path d="M32 24C24 28 16 26 12 36" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round"/>
          <path d="M32 36C40 40 48 38 52 48" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round"/>
          <path d="M12 36C10 32 8 36 6 36" stroke="#78350f" strokeWidth="2"/>
          <path d="M52 48C54 44 56 48 58 48" stroke="#78350f" strokeWidth="2"/>
        </svg>
      );
    case 'boll_rot':
    case 'rhizome_rot':
    case 'red_rot':
    case 'collar_rot':
    case 'grain_mold':
    case 'downy_mildew':
    case 'tikka_spot':
    case 'blast':
    case 'smut':
    case 'anthracnose':
    case 'rust':
      return (
        <svg className="w-14 h-14 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="rotGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="70%" stopColor="#450a0a" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="24" fill="url(#rotGrad)" stroke="#dc2626" strokeWidth="2"/>
          <path d="M22 22C18 26 18 32 22 36" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
          <path d="M42 22C46 26 46 32 42 36" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    case 'whitefly':
    case 'thrips':
    case 'aphids':
    case 'shoot_fly':
      return (
        <svg className="w-14 h-14 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="36" rx="8" ry="16" fill="#64748b" />
          <ellipse cx="22" cy="28" rx="12" ry="6" fill="url(#wingGrad)" transform="rotate(-30 22 28)" />
          <ellipse cx="42" cy="28" rx="12" ry="6" fill="url(#wingGrad)" transform="rotate(30 42 28)" />
          <line x1="26" y1="18" x2="18" y2="10" stroke="#475569" strokeWidth="2"/>
          <line x1="38" y1="18" x2="46" y2="10" stroke="#475569" strokeWidth="2"/>
        </svg>
      );
    case 'bollworm':
    case 'leaf_miner':
    case 'shoot_borer':
    case 'stem_borer':
    case 'shoot_folder':
    case 'borer':
      return (
        <svg className="w-14 h-14 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 32C10 32 18 20 32 20C46 20 54 32 54 32C54 32 46 44 32 44C18 44 10 32 10 32Z" fill="#1e293b" stroke="#334155" strokeWidth="2"/>
          <circle cx="32" cy="32" r="8" fill="#e2e8f0" />
          <path d="M28 32H36" stroke="#b91c1c" strokeWidth="3"/>
          <path d="M32 28V36" stroke="#b91c1c" strokeWidth="3"/>
          <path d="M16 24L22 28" stroke="#dc2626" strokeWidth="1.5"/>
          <path d="M48 24L42 28" stroke="#dc2626" strokeWidth="1.5"/>
        </svg>
      );
    default:
      return <Bug className="w-8 h-8 text-rose-500 shrink-0 animate-pulse" />;
  }
}


// ─────────────────────────────────────────────
// PROP TYPES
// ─────────────────────────────────────────────
interface FarmCompanionProps {
  selectedCrop: string;
  runResults: any;
  language: 'en' | 'hi' | 'kn';
  currentDay: number;
  updateCurrentDay: (day: number) => void;
  onReset: () => void;
  intel: {
    soil_result: any;
    weather_result: any;
    crop_result: any;
    decision_result: any;
    irrigation_result: any;
    disease_result: any;
    fertilizer_result: any;
    sowing_result: any;
    yield_result: any;
    harvest_result: any;
    market_result: any;
    economic_result: any;
    unified_advisory: any;
    areaHectares: number;
  };
}

type CompanionTab = 'overview' | 'lifecycle' | 'fertilizer' | 'irrigation' | 'disease' | 'learn' | 'calendar' | 'reports' | 'intelligence' | 'expenses' | 'sustainability';

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function L<T>(en: T, hi: T, kn: T, lang: 'en' | 'hi' | 'kn'): T {
  return lang === 'hi' ? hi : lang === 'kn' ? kn : en;
}

function getDuration(crop: string | null): number {
  const durations: Record<string, number> = {
    jowar: 110, maize: 100, cotton: 150, groundnut: 120, bengal_gram: 100,
    sunflower: 95, bajra: 80, wheat: 120, toor_dal: 150, soybean: 100,
    rice: 130, sugarcane: 360, turmeric: 270, onion: 120
  };
  return durations[(crop || '').toLowerCase()] || 110;
}

function getCropStage(day: number, duration: number): { name: string; nameHi: string; nameKn: string; color: string; pct: number } {
  const pct = (day / duration) * 100;
  if (pct < 5)  return { name: 'Land Prep', nameHi: 'भूमि तैयारी', nameKn: 'ಭೂ ತಯಾರಿ', color: 'amber', pct };
  if (pct < 15) return { name: 'Sowing', nameHi: 'बुआई', nameKn: 'ಬಿತ್ತನೆ', color: 'yellow', pct };
  if (pct < 40) return { name: 'Vegetative', nameHi: 'वानस्पतिक वृद्धि', nameKn: 'ಸಸ್ಯ ಬೆಳವಣಿಗೆ', color: 'green', pct };
  if (pct < 60) return { name: 'Flowering', nameHi: 'फूल आना', nameKn: 'ಹೂಬಿಡುವಿಕೆ', color: 'pink', pct };
  if (pct < 80) return { name: 'Grain Filling', nameHi: 'दाने भरना', nameKn: 'ಕಾಳು ತುಂಬುವಿಕೆ', color: 'orange', pct };
  if (pct < 95) return { name: 'Maturity', nameHi: 'परिपक्वता', nameKn: 'ಪಕ್ವತೆ', color: 'red', pct };
  return { name: 'Harvest', nameHi: 'कटाई', nameKn: 'ಕೊಯ್ಲು', color: 'emerald', pct };
}

function getPriorityTask(day: number, duration: number, fertPlan: any): { task: string; taskHi: string; taskKn: string; dueIn: number; benefit: string; risk: string } {
  const pct = (day / duration) * 100;
  if (pct < 5)  return { task: 'Prepare and plough land', taskHi: 'खेत तैयार करें और जुताई करें', taskKn: 'ಹೊಲ ಸಿದ್ಧಪಡಿಸಿ ಉಳುಮೆ ಮಾಡಿ', dueIn: 2, benefit: '+5% Germination Rate', risk: 'Low' };
  if (pct < 15) return { task: 'Apply basal phosphorus (DAP)', taskHi: 'मूल फास्फोरस (DAP) डालें', taskKn: 'ಮೂಲ ರಂಜಕ (DAP) ನೀಡಿ', dueIn: 3, benefit: '+10% Root Development', risk: 'Medium' };
  if (pct < 40) return { task: 'Apply first nitrogen dose (Urea)', taskHi: 'पहली नाइट्रोजन खुराक (यूरिया) दें', taskKn: 'ಮೊದಲ ಸಾರಜನಕ ಕಂತು (ಯೂರಿಯಾ) ನೀಡಿ', dueIn: 3, benefit: '+12% Yield Improvement', risk: 'Low' };
  if (pct < 60) return { task: 'Top-dress Urea + MOP for flowering', taskHi: 'फूल आने के लिए यूरिया + MOP डालें', taskKn: 'ಹೂಬಿಡುವ ಹಂತಕ್ಕೆ ಯೂರಿಯಾ + ಎಂಒಪಿ ನೀಡಿ', dueIn: 2, benefit: '+18% Grain Set', risk: 'High' };
  if (pct < 80) return { task: 'Final irrigation + potash spray', taskHi: 'अंतिम सिंचाई + पोटाश स्प्रे', taskKn: 'ಕೊನೆಯ ನೀರಾವರಿ + ಪೋಟಾಶ್ ಸಿಂಪಡಣೆ', dueIn: 5, benefit: '+8% Grain Weight', risk: 'Low' };
  if (pct < 95) return { task: 'Stop irrigation, prepare harvest tools', taskHi: 'सिंचाई बंद करें, कटाई उपकरण तैयार करें', taskKn: 'ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ, ಕಟಾವು ಸಾಧನ ಸಿದ್ಧಪಡಿಸಿ', dueIn: 7, benefit: '+5% Harvest Quality', risk: 'Low' };
  return { task: 'Harvest now — crop is ready!', taskHi: 'अभी कटाई करें — फसल तैयार है!', taskKn: 'ಈಗ ಕಟಾವು ಮಾಡಿ — ಬೆಳೆ ಸಿದ್ಧ!', dueIn: 0, benefit: 'Max Profit Window', risk: 'Medium' };
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function FarmCompanion({ selectedCrop, runResults, language, currentDay, updateCurrentDay, onReset, intel }: FarmCompanionProps) {
  const [activeTab, setActiveTab] = useState<CompanionTab>('overview');
  const [isHarvestModalOpen, setIsHarvestModalOpen] = useState(false);
  const [expandedStage, setExpandedStage] = useState<number | null>(null);
  const [simDay, setSimDay] = useState(currentDay);
  const [isSimulatorPlaying, setIsSimulatorPlaying] = useState(false);
  const [expandedLifecycleStage, setExpandedLifecycleStage] = useState<number | null>(null);
  const [sustainChemPct, setSustainChemPct] = useState(60);

  const loc = useCallback(<T extends any>(en: T, hi: T, kn: T): T => L(en, hi, kn, language), [language]);

  const cropDisplay = getLocalizedCropName(selectedCrop, language);
  const cropKey = selectedCrop.toLowerCase().trim();
  const cropProfile = CROP_DATABASE[cropKey] || CROP_DATABASE['cotton'];
  const isLegume = ['groundnut', 'soybean', 'bengal_gram', 'toor_dal'].includes(cropKey);
  const duration = getDuration(selectedCrop);
  const stage = getCropStage(currentDay, duration);
  const simStage = getCropStage(simDay, duration);
  const completionPct = Math.min(100, Math.round((currentDay / duration) * 100));
  const priorityTask = getPriorityTask(currentDay, duration, intel.fertilizer_result);

  // Dynamically computed sustainability score variables based on crop key
  const sustainabilityValues = useMemo(() => {
    let chemDep = 72;
    let orgCont = 28;
    let soilH = intel.soil_result?.soil_health_score ?? 84;
    let envImp = 'Moderate';
    let envImpHi = 'मध्यम';
    let envImpKn = 'ಮಧ್ಯಮ';
    let colorClass = 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/5';
    let colorBar = 'bg-amber-500';

    if (isLegume) {
      chemDep = 35;
      orgCont = 65;
      envImp = 'Low';
      envImpHi = 'कम';
      envImpKn = 'ಕಡಿಮೆ';
      colorClass = 'text-emerald-700 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
      colorBar = 'bg-emerald-500';
    } else if (['jowar', 'bajra', 'sunflower'].includes(cropKey)) {
      chemDep = 45;
      orgCont = 55;
      envImp = 'Low';
      envImpHi = 'कम';
      envImpKn = 'ಕಡಿಮೆ';
      colorClass = 'text-emerald-700 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
      colorBar = 'bg-emerald-500';
    } else if (['cotton', 'rice', 'sugarcane'].includes(cropKey)) {
      chemDep = 78;
      orgCont = 22;
      envImp = 'High';
      envImpHi = 'उच्च';
      envImpKn = 'ಹೆಚ್ಚು';
      colorClass = 'text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/5';
      colorBar = 'bg-rose-500';
    }

    const overallSust = Math.round((orgCont + soilH + (100 - chemDep)) / 3);

    return { chemDep, orgCont, soilH, envImp, envImpHi, envImpKn, overallSust, colorClass, colorBar };
  }, [cropKey, isLegume, intel.soil_result]);

  // Extract key numbers from intelligence
  const baseYield = intel.yield_result?.predicted_yield || 25;
  const baseProfit = intel.economic_result?.revenue?.net_profit || 45000;
  const totalCost = intel.economic_result?.costs?.total_cost || 20000;
  const areaHa = intel.areaHectares || 2.5;
  const revenue = intel.economic_result?.revenue?.total_revenue || 65000;
  const fertPlan = intel.fertilizer_result || {};
  const urea = fertPlan?.Urea || 0;
  const dap = fertPlan?.DAP || 0;
  const mop = fertPlan?.MOP || 0;

  // Extract user inputs for dynamic soil diagnostics
  const inputs = runResults?.inputs || {};
  const soilN = inputs.n ?? 45;
  const soilP = inputs.p ?? 25;
  const soilK = inputs.k ?? 32;
  const soilPh = inputs.ph ?? 6.5;

  // Extract crop suitability scores
  const activeTopCrop = useMemo(() => {
    return intel.crop_result?.top_3_crops?.find(
      (c: any) => c.crop.toLowerCase().trim() === cropKey
    );
  }, [intel.crop_result, cropKey]);

  const soilMatch = useMemo(() => {
    if (!activeTopCrop) return 85;
    return Math.round(Math.max(10, 100 - (activeTopCrop.deficit * 0.4 + activeTopCrop.ph_penalty)));
  }, [activeTopCrop]);

  const weatherMatch = useMemo(() => {
    if (!activeTopCrop) return 80;
    return Math.round(Math.max(10, 100 - (activeTopCrop.climate_penalty * 2.0)));
  }, [activeTopCrop]);

  // Extract active disease info
  const activeDisease = useMemo(() => {
    if (cropProfile.diseases && cropProfile.diseases.length > 0) {
      return cropProfile.diseases[0];
    }
    return {
      name: 'Leaf Spot',
      nameHi: 'पत्ती का धब्बा',
      nameKn: 'ಎಲೆ ಚುಕ್ಕೆ ರೋಗ',
      symptoms: 'Brown spots on lower leaves',
      symptomsHi: 'निचले पत्तों पर भूरे धब्बे',
      symptomsKn: 'ಕೆಳಗಿನ ಎಲೆಗಳ ಮೇಲೆ ಕಂದು ಕಲೆಗಳು',
      treatment: 'Apply Neem Oil (1500ppm)',
      treatmentHi: 'नीम का तेल (1500ppm) लगाएं',
      treatmentKn: 'ಬೇವಿನ ಎಣ್ಣೆ (1500ppm) ಬಳಸಿ'
    };
  }, [cropProfile]);

  const diseaseRisk = intel.disease_result?.overall_risk || 'Moderate';
  const diseaseList = intel.disease_result?.likely_diseases || [{ name: 'Leaf Spot', probability: 'Moderate' }];
  const advisoryPoints = intel.unified_advisory?.advisory_points || [];
  const weatherRisk = intel.weather_result?.climate_risk || 'Low';
  const irrigationFreq = intel.irrigation_result?.irrigation_frequency_days || 10;

  // Dynamic next irrigation days
  const daysToNextIrrigation = useMemo(() => {
    return Math.max(0, irrigationFreq - (currentDay % irrigationFreq));
  }, [irrigationFreq, currentDay]);

  // Simulated yields across the season
  function getSimYield(day: number) {
    const pct = day / duration;
    const penalty = day < currentDay ? 0 : 0;
    return Math.round(baseYield * Math.min(1, pct * 1.3) - penalty);
  }
  function getSimProfit(day: number) {
    const pct = day / duration;
    return Math.round(baseProfit * Math.min(1, pct * 1.25));
  }

  const TABS: { id: CompanionTab; label: string; labelHi: string; labelKn: string; icon: any; emoji: string }[] = [
    { id: 'overview',      label: 'Overview',         labelHi: 'विहंगम दृश्य',         labelKn: 'ಅವಲೋಕನ',             icon: Heart,        emoji: '🏡' },
    { id: 'lifecycle',     label: 'Crop Lifecycle',   labelHi: 'फसल जीवनचक्र',         labelKn: 'ಬೆಳೆ ಜೀವನಚಕ್ರ',       icon: Sprout,       emoji: '🌱' },
    { id: 'fertilizer',   label: 'Fertilizer ⭐',    labelHi: 'उर्वरक केंद्र ⭐',      labelKn: 'ರಸಗೊಬ್ಬರ ⭐',          icon: FlaskConical, emoji: '🧪' },
    { id: 'irrigation',   label: 'Irrigation',       labelHi: 'सिंचाई केंद्र',         labelKn: 'ನೀರಾವರಿ',            icon: Droplets,     emoji: '💧' },
    { id: 'disease',      label: 'Disease Watch',    labelHi: 'रोग निदान',              labelKn: 'ರೋಗ ನಿಗಾ',            icon: AlertTriangle, emoji: '🐛' },
    { id: 'intelligence', label: '🧠 Intelligence ⭐', labelHi: '🧠 बुद्धिमत्ता ⭐',    labelKn: '🧠 ಬುದ್ಧಿಮತ್ತೆ ⭐',    icon: Brain,        emoji: '🧠' },
    { id: 'expenses',     label: '💸 Expenses',       labelHi: '💸 खर्च ट्रैकर',        labelKn: '💸 ವೆಚ್ಚ ಟ್ರ್ಯಾಕರ್',   icon: Receipt,      emoji: '💸' },
    { id: 'learn',        label: `Learn ${cropDisplay}`, labelHi: `${cropDisplay} सीखें`,   labelKn: `${cropDisplay} ಮಾಹಿತಿ`, icon: BookOpen,     emoji: '📚' },
    { id: 'calendar',     label: 'Calendar',         labelHi: 'पंचांग कैलेंडर',        labelKn: 'ಕ್ಯಾಲೆಂಡರ್',           icon: Calendar,     emoji: '📅' },
    { id: 'reports',      label: 'Reports',          labelHi: 'विस्तृत रिपोर्ट',       labelKn: 'ವರದಿಗಳು',             icon: FileText,     emoji: '📊' },
    { id: 'sustainability', label: 'Soil Sustainability', labelHi: 'मृदा स्थिरता', labelKn: 'ಮಣ್ಣಿನ ಸುಸ್ಥಿರತೆ', icon: Leaf, emoji: '🌱' },
  ];

  const LIFECYCLE_STAGES = [
    { label: 'Soil Analysis', emoji: '🌍', day: 0, done: true },
    { label: 'Sowing',        emoji: '🌱', day: Math.round(duration * 0.1), done: currentDay > Math.round(duration * 0.1) },
    { label: 'Vegetative',    emoji: '🍃', day: Math.round(duration * 0.2), done: currentDay > Math.round(duration * 0.2) },
    { label: 'Flowering',     emoji: '🌸', day: Math.round(duration * 0.45), done: currentDay > Math.round(duration * 0.45) },
    { label: 'Grain Filling', emoji: '🌾', day: Math.round(duration * 0.65), done: currentDay > Math.round(duration * 0.65) },
    { label: 'Maturity',      emoji: '🟡', day: Math.round(duration * 0.85), done: currentDay > Math.round(duration * 0.85) },
    { label: 'Harvest',       emoji: '🚜', day: duration, done: currentDay >= duration },
  ];

  const currentStageIndex = LIFECYCLE_STAGES.findIndex(s => s.day > currentDay) - 1;
  const activeStageIdx = Math.max(0, currentStageIndex);

  // Calendar events
  const CALENDAR_EVENTS = useMemo(() => {
    const events: { day: number; type: string; label: string; color: string; emoji: string }[] = [];
    
    // Dynamically insert fertilizer doses from backend precision schedule
    Object.entries(intel.fertilizer_result?.precision_schedule || {}).forEach(([stageName, stageData]: [string, any]) => {
      const day = typeof stageData.days_after_sowing === 'number' ? stageData.days_after_sowing : 0;
      const doses = [];
      if (stageData.urea_kg_ha > 0) doses.push(`Urea: ${Math.round(stageData.urea_kg_ha / 2.47105)} kg/acre`);
      if (stageData.dap_ssp_kg_ha > 0) doses.push(`${intel.fertilizer_result?.recommended_p_source || 'DAP'}: ${Math.round(stageData.dap_ssp_kg_ha / 2.47105)} kg/acre`);
      if (stageData.mop_kg_ha > 0) doses.push(`MOP: ${Math.round(stageData.mop_kg_ha / 2.47105)} kg/acre`);
      if (doses.length > 0) {
        events.push({
          day,
          type: 'fertilizer',
          label: `${stageName.split(' (')[0]} — ${doses.join(', ')}`,
          color: 'bg-green-500/15 border-green-500/30 text-green-700 dark:text-green-400',
          emoji: '🧪'
        });
      }
    });

    events.push({ day: Math.round(duration * 0.15), type: 'irrigation', label: 'First irrigation', color: 'bg-blue-500/15 border-blue-500/30 text-blue-700 dark:text-blue-400', emoji: '💧' });
    events.push({ day: Math.round(duration * 0.35), type: 'irrigation', label: 'Pre-flowering irrigation', color: 'bg-blue-500/15 border-blue-500/30 text-blue-700 dark:text-blue-400', emoji: '💧' });
    events.push({ day: Math.round(duration * 0.55), type: 'disease', label: 'Disease scouting check', color: 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-400', emoji: '🐛' });
    events.push({ day: Math.round(duration * 0.42), type: 'stage', label: 'Flowering begins', color: 'bg-pink-500/15 border-pink-500/30 text-pink-700 dark:text-pink-400', emoji: '🌸' });
    events.push({ day: Math.round(duration * 0.65), type: 'stage', label: 'Grain filling starts', color: 'bg-purple-500/15 border-purple-500/30 text-purple-700 dark:text-purple-400', emoji: '🌾' });
    events.push({ day: duration, type: 'harvest', label: 'Harvest window opens', color: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400', emoji: '🚜' });
    events.push({ day: Math.round(duration * 0.9), type: 'market', label: 'APMC market monitoring', color: 'bg-slate-500/15 border-slate-500/30 text-slate-700 dark:text-slate-400', emoji: '📊' });
    return events.sort((a, b) => a.day - b.day);
  }, [duration, intel.fertilizer_result]);

  // Risk badge color
  const riskColor = (r: string) => r === 'High' ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30' : r === 'Medium' || r === 'Moderate' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';

  const getSimFertilizerNeed = (day: number) => {
    let closestStage: any = null;
    let minDiff = 999;
    Object.entries(intel.fertilizer_result?.precision_schedule || {}).forEach(([name, data]: [string, any]) => {
      const diff = Math.abs(data.days_after_sowing - day);
      if (diff < minDiff && diff <= 15) {
        minDiff = diff;
        closestStage = data;
      }
    });

    if (!closestStage) return loc('None', 'कोई नहीं', 'ಯಾವುದೂ ಇಲ್ಲ');
    const doses = [];
    if (closestStage.urea_kg_ha > 0) doses.push(`Urea`);
    if (closestStage.dap_ssp_kg_ha > 0) doses.push(intel.fertilizer_result?.recommended_p_source || 'DAP');
    if (closestStage.mop_kg_ha > 0) doses.push(`MOP`);

    if (doses.length === 0) return loc('None required', 'आवश्यकता नहीं', 'ಯಾವುದೂ ಇಲ್ಲ');
    return doses.join(' + ');
  };

  const getSimDiseaseRisk = (day: number) => {
    const pct = (day / duration) * 100;
    if (diseaseRisk === 'Low') {
      return pct > 40 && pct < 75 ? loc('Moderate', 'मध्यम', 'ಸಾಧಾರಣ') : loc('Low', 'कम', 'ಕಡಿಮೆ');
    } else if (diseaseRisk === 'High') {
      return pct > 35 && pct < 75 ? loc('High', 'उच्च', 'ಹೆಚ್ಚು') : loc('Moderate', 'मध्यम', 'ಸಾಧಾರಣ');
    } else {
      return pct > 45 && pct < 70 ? loc('Moderate', 'मध्यम', 'ಸಾಧಾರಣ') : loc('Low', 'कम', 'ಕಡಿಮೆ');
    }
  };

  const getSimIrrigation = (day: number) => {
    const pct = (day / duration) * 100;
    if (pct > 90) return loc('None (Dry down)', 'कोई नहीं (सुखाना)', 'ಯಾವುದೂ ಇಲ್ಲ');
    if (day % irrigationFreq === 0) {
      return loc('Irrigate (Due)', 'सिंचाई करें', 'ನೀರಾವರಿ ಮಾಡಿ');
    }
    return loc('Maintain moisture', 'नमी बनाए रखें', 'ತೇವಾಂಶ ಕಾಪಾಡಿ');
  };

  const getStageFertilizerAdvisory = (idx: number) => {
    if (idx === 0) return loc('Apply organic compost basal dose.', 'जैविक खाद की मूल खुराक डालें।', 'ಸಾವಯವ ಕಂಪೋಸ್ಟ್ ಮೂಲ डॉस नीडी.');
    const stageKeys = [
      '',
      'Basal Dose (Sowing)',
      'Vegetative Stage (30 DAS)',
      'Flowering Stage (50 DAS)',
      'Grain Filling Stage (70 DAS)'
    ];
    const scheduleKeys = Object.keys(intel.fertilizer_result?.precision_schedule || {});
    let stageKey = stageKeys[idx] || '';
    if (stageKey && !scheduleKeys.includes(stageKey)) {
      const found = scheduleKeys.find(k => {
        if (idx === 1 && k.toLowerCase().includes('basal')) return true;
        if (idx === 2 && (k.toLowerCase().includes('vegetative') || k.toLowerCase().includes('tillering') || k.toLowerCase().includes('growth'))) return true;
        if (idx === 3 && (k.toLowerCase().includes('flowering') || k.toLowerCase().includes('panicle') || k.toLowerCase().includes('square'))) return true;
        if (idx === 4 && (k.toLowerCase().includes('grain') || k.toLowerCase().includes('heading') || k.toLowerCase().includes('boll') || k.toLowerCase().includes('maturity'))) return true;
        return false;
      });
      if (found) stageKey = found;
    }
    const stageData = intel.fertilizer_result?.precision_schedule?.[stageKey];
    if (!stageData) return loc('No fertilizer scheduled for this stage.', 'इस चरण के लिए कोई उर्वरक निर्धारित नहीं है।', 'ಈ ಹಂತಕ್ಕೆ ಯಾವುದೇ ರಸಗೊಬ್ಬರ ನಿಗದಿಯಾಗಿಲ್ಲ.');
    const doses = [];
    if (stageData.urea_kg_ha > 0) doses.push(`Urea: ${Math.round(stageData.urea_kg_ha / 2.47105)} kg/acre`);
    if (stageData.dap_ssp_kg_ha > 0) doses.push(`${intel.fertilizer_result?.recommended_p_source || 'DAP'}: ${Math.round(stageData.dap_ssp_kg_ha / 2.47105)} kg/acre`);
    if (stageData.mop_kg_ha > 0) doses.push(`MOP: ${Math.round(stageData.mop_kg_ha / 2.47105)} kg/acre`);
    if (doses.length === 0) return loc('No chemical fertilizer scheduled for this stage.', 'इस चरण के लिए कोई रासायनिक उर्वरक निर्धारित नहीं है।', 'ಈ ಹಂತಕ್ಕೆ ಯಾವುದೇ ರಾಸಾಯನಿಕ ರಸಗೊಬ್ಬರ ನಿಗದಿಯಾಗಿಲ್ಲ.');
    return `${loc('Recommended:', 'सिफारिश:', 'ಶಿಫಾರಸು:')} ${doses.join(', ')}. ${stageData.application_note || ''}`;
  };

  // ── Overview — consequence engine data
  const ignoredYield = Math.round(baseYield * 0.88);
  const ignoredProfit = Math.round(baseProfit * 0.82);

  return (
    <div className="flex-1 bg-background text-foreground transition-colors duration-300 py-6 min-h-screen">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .printable-report, .printable-report * { visibility: visible; }
          .printable-report { position: absolute; left:0; top:0; width:100%; padding:20px!important; background:#fff!important; color:#000!important; }
          .no-print { display: none !important; }
        }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="container mx-auto px-4 md:px-6">

        {/* ── TOP HEADER BAR */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-6 no-print">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Sprout className="w-6 h-6 text-emerald-700 dark:text-emerald-400 animate-bounce" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">{loc('Farm Companion OS', 'कृषि साथी प्रणाली', 'ಕೃಷಿ ಸಂಗಾತಿ ವ್ಯವಸ್ಥೆ')}</p>
              <h2 className="text-2xl font-serif font-black text-foreground">{cropDisplay}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Day adjuster */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-card shadow-sm">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-bold text-muted-foreground">{loc('Day', 'दिन', 'ದಿನ')}</span>
              <button onClick={() => updateCurrentDay(currentDay - 1)} className="w-6 h-6 rounded bg-secondary hover:bg-muted text-foreground flex items-center justify-center cursor-pointer"><Minus className="w-3 h-3" /></button>
              <span className="w-8 text-center text-sm font-mono font-bold text-foreground">{currentDay}</span>
              <button onClick={() => updateCurrentDay(currentDay + 1)} className="w-6 h-6 rounded bg-secondary hover:bg-muted text-foreground flex items-center justify-center cursor-pointer"><Plus className="w-3 h-3" /></button>
              <span className="text-xs text-muted-foreground font-mono">/ {duration}</span>
            </div>

            {/* Stage badge */}
            <span className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5">
              <CircleDot className="w-3 h-3 animate-pulse" />
              {L(stage.name, '', '', language) || stage.name}
            </span>

            {/* Progress */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-card shadow-sm">
              <div className="w-20 h-2 rounded-full bg-secondary overflow-hidden">
                <motion.div className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full" animate={{ width: `${completionPct}%` }} transition={{ duration: 0.5 }} />
              </div>
              <span className="text-xs font-bold text-muted-foreground font-mono">{completionPct}%</span>
            </div>

            <button 
              onClick={() => setIsHarvestModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer transition-all no-print"
              title="Log actual harvest yield to MongoDB Atlas"
            >
              <Award className="w-3.5 h-3.5" />
              <span>{loc('Log Harvest Yield', 'फसल पैदावार दर्ज करें', 'ಇಳುವರಿ ನಮೂದಿಸಿ')}</span>
            </button>

            <button onClick={onReset} className="px-3 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 hover:bg-rose-500/20 transition-all cursor-pointer no-print">
              <RotateCcw className="w-3 h-3" />{loc('Reset', 'रीसेट', 'ರಿಸೆಟ್')}
            </button>
          </div>
        </div>

        {/* ── LAYOUT: SIDEBAR + CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT SIDEBAR NAV — sticky, stays fixed while content scrolls */}
          <div className="lg:col-span-3 no-print sticky top-20 self-start">
            <div className="p-3 rounded-2xl border border-border bg-card shadow-md flex flex-col gap-1 max-h-[calc(100vh-6rem)] overflow-y-auto hide-scrollbar">
              {TABS.map(tab => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${active ? 'bg-emerald-700 text-white shadow-md' : 'hover:bg-muted/40 text-muted-foreground hover:text-foreground'}`}>
                    <span className="text-base">{tab.emoji}</span>
                    <span>{L(tab.label, tab.labelHi, tab.labelKn, language)}</span>
                    {active && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-70" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT CONTENT AREA */}
          <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>

                {/* ═══════════════════════════════════════
                    TAB 1 — OVERVIEW / DAILY COMMAND CENTER
                ═══════════════════════════════════════ */}
                {/* ═══════════════════════════════════════
                    TAB INTELLIGENCE
                ═══════════════════════════════════════ */}
                {activeTab === 'intelligence' && (
                  <div className="space-y-5">
                    <IntelligenceBehindDecisions
                      intel={intel}
                      selectedCrop={selectedCrop}
                      language={language}
                    />
                  </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB EXPENSES
                ═══════════════════════════════════════ */}
                {activeTab === 'expenses' && (
                  <div className="space-y-5">
                    <ExpenseTracker
                      predictedCost={totalCost}
                      cropName={selectedCrop}
                      language={language}
                    />
                  </div>
                )}

                {activeTab === 'overview' && (
                  <div className="space-y-5">

                    {/* AI FARM COACH GREETING ── */}
                    {(() => {
                      const hour = new Date().getHours();
                      const greeting = hour < 12
                        ? loc('🌅 Good Morning, Farmer!', '🌅 शुभ प्रभात, किसान!', '🌅 ಶುಭ ಮುಂಜಾನೆ, ರೈತರೇ!')
                        : hour < 17
                        ? loc('☀️ Good Afternoon, Farmer!', '☀️ शुभ दोपहर, किसान!', '☀️ ಶುಭ ಮಧ್ಯಾಹ್ನ, ರೈತರೇ!')
                        : loc('🌙 Good Evening, Farmer!', '🌙 शुभ संध्या, किसान!', '🌙 ಶುಭ ಸಂಜೆ, ರೈತರೇ!');
                      const nextEvent = CALENDAR_EVENTS.find(e => e.day > currentDay);
                      const daysToNext = nextEvent ? nextEvent.day - currentDay : 0;
                      const coachMessages = [
                        { icon: '🌱', text: loc(`Today is Day ${currentDay} of ${duration}. Crop is at ${stage.name} stage.`, `आज ${duration} में से ${currentDay}वाँ दिन है। ${stage.name} चरण में है।`, `ಇಂದು ${duration}ರ ${currentDay}ನೇ ದಿನ. ${stage.name} ಹಂತದಲ್ಲಿದೆ.`), color: 'border-emerald-500/20 bg-emerald-500/[0.03]' },
                        ...(diseaseRisk === 'High' ? [{ icon: '🚨', text: loc('High disease risk today. Check Disease Watch tab.', 'आज रोग जोखिम अधिक है। रोग निगरानी टैब देखें।', 'ಇಂದು ರೋಗದ ಅಪಾಯ ಹೆಚ್ಚು. ರೋಗ ನಿಗಾ ಟ್ಯಾಬ್ ನೋಡಿ.'), color: 'border-rose-500/20 bg-rose-500/[0.03]' }] : []),
                        ...(weatherRisk === 'High' ? [{ icon: '⛈️', text: loc('High weather risk detected. Review irrigation schedule.', 'उच्च मौसम जोखिम। सिंचाई कार्यक्रम की समीक्षा करें।', 'ಹವಾಮಾನ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ. ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ ಪರಿಶೀಲಿಸಿ.'), color: 'border-amber-500/20 bg-amber-500/[0.03]' }] : []),
                        ...(nextEvent && daysToNext <= 5 ? [{ icon: '📅', text: loc(`Next: "${nextEvent.label}" in ${daysToNext} days.`, `अगला: "${nextEvent.label}" ${daysToNext} दिनों में।`, `ಮುಂದಿನ: "${nextEvent.label}" ${daysToNext} ದಿನಗಳಲ್ಲಿ.`), color: 'border-blue-500/20 bg-blue-500/[0.03]' }] : []),
                        { icon: '💰', text: loc(`Projected net profit: ₹${baseProfit.toLocaleString('en-IN')} for ${Math.round(areaHa)} ha.`, `अनुमानित शुद्ध लाभ: ₹${baseProfit.toLocaleString('en-IN')} (${Math.round(areaHa)} हेक्टेयर)।`, `ನಿರೀಕ್ಷಿತ ನಿವ್ವಳ ಲಾಭ: ₹${baseProfit.toLocaleString('en-IN')} (${Math.round(areaHa)} ಹೆ).`), color: 'border-purple-500/20 bg-purple-500/[0.03]' },
                      ];
                      return (
                        <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-500/25 bg-gradient-to-br from-[#0f1f14] to-[#0a140d] shadow-2xl p-6 text-white">
                          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />
                          <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
                          <div className="relative z-10 space-y-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-lg">🤖</div>
                              <div>
                                <p className="text-[10px] uppercase font-black tracking-widest text-emerald-400">{loc('AI Farm Coach', 'AI कृषि कोच', 'AI ಕೃಷಿ ತರಬೇತುಗಾರ')}</p>
                                <p className="text-xl font-serif font-black">{greeting}</p>
                              </div>
                              <div className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span className="text-[10px] font-bold text-emerald-300">{loc('Live', 'लाइव', 'ನೇರ')}</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {coachMessages.map((msg, i) => (
                                <div key={i} className={`flex items-start gap-2 p-3 rounded-xl border ${msg.color}`}>
                                  <span className="text-base shrink-0">{msg.icon}</span>
                                  <p className="text-xs text-slate-200 font-medium leading-relaxed">{msg.text}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* SECTION 1 — TODAY'S MISSION HERO CARD */}
                    <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-600/30 bg-gradient-to-br from-emerald-500/8 via-background to-background shadow-xl p-6">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />
                      <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl" />

                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-xl bg-emerald-600/20 flex items-center justify-center"><Target className="w-4 h-4 text-emerald-700 dark:text-emerald-400" /></div>
                          <span className="text-[11px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">{loc("🌾 Today's Mission", "🌾 आज का कार्य", "🌾 ಇಂದಿನ ಕೆಲಸ")}</span>
                          <span className={`ml-auto px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase ${riskColor(priorityTask.risk)}`}>{loc(`Risk: ${priorityTask.risk}`, `जोखिम: ${priorityTask.risk}`, `ಅಪಾಯ: ${priorityTask.risk}`)}</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-muted-foreground">{loc('Priority Task', 'प्राथमिकता कार्य', 'ಆದ್ಯತೆ ಕೆಲಸ')}</p>
                              <p className="text-lg font-serif font-black text-foreground leading-tight mt-1">{L(priorityTask.task, priorityTask.taskHi, priorityTask.taskKn, language)}</p>
                            </div>
                            <div className="flex flex-wrap gap-3 text-xs">
                              <div className="px-3 py-2 rounded-xl bg-background border border-border">
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{loc('Current Stage', 'वर्तमान चरण', 'ಪ್ರಸ್ತುತ ಹಂತ')}</p>
                                <p className="font-black text-foreground mt-0.5">{stage.name}</p>
                              </div>
                              <div className="px-3 py-2 rounded-xl bg-background border border-border">
                                <p className="text-[9px] uppercase font-bold text-muted-foreground">{loc('Crop Day', 'फसल दिन', 'ಬೆಳೆ ದಿನ')}</p>
                                <p className="font-black text-foreground mt-0.5 font-mono">{currentDay} / {duration}</p>
                              </div>
                              {priorityTask.dueIn > 0 && (
                                <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                  <p className="text-[9px] uppercase font-bold text-amber-700 dark:text-amber-400">{loc('Due In', 'समय सीमा', 'ಗಡುವು')}</p>
                                  <p className="font-black text-amber-700 dark:text-amber-400 mt-0.5">{priorityTask.dueIn} {loc('Days', 'दिन', 'ದಿನ')}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="p-4 rounded-2xl bg-emerald-500/8 border border-emerald-500/20">
                              <p className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">{loc('Expected Benefit', 'अपेक्षित लाभ', 'ನಿರೀಕ್ಷಿತ ಪ್ರಯೋಜನ')}</p>
                              <p className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1">{priorityTask.benefit}</p>
                              <p className="text-[10px] text-emerald-700/70 dark:text-emerald-400/70 mt-1">{loc('If completed on schedule', 'समय पर पूरा करने पर', 'ಸಮಯಕ್ಕೆ ಪೂರ್ಣಗೊಳಿಸಿದರೆ')}</p>
                            </div>
                            <button onClick={() => setActiveTab('fertilizer')} className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2">
                              <FlaskConical className="w-3.5 h-3.5" />{loc('Open Fertilizer Center', 'उर्वरक केंद्र खोलें', 'ರಸಗೊಬ್ಬರ ಕೇಂದ್ರ ತೆರೆಯಿರಿ')}<ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2 — CONSEQUENCE ENGINE */}
                    <div className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-5 space-y-3">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        <span className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-400">{loc('⚠ What Happens If I Ignore This?', '⚠ अगर नजरअंदाज करें तो?', '⚠ ನಿರ್ಲಕ್ಷಿಸಿದರೆ ಏನಾಗುತ್ತದೆ?')}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground font-semibold">{loc(`If "${priorityTask.task}" is delayed by 7+ days:`, `"${priorityTask.taskHi}" 7+ दिन देरी से होने पर:`, `"${priorityTask.taskKn}" 7+ ದಿನ ವಿಳಂಬವಾದರೆ:`)}</p>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-background border border-rose-500/20 space-y-1">
                          <div className="flex items-center gap-1.5 text-[9px] uppercase font-bold text-muted-foreground"><TrendingDown className="w-3 h-3" />{loc('Expected Yield', 'अपेक्षित उपज', 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ')}</div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{(Math.round((baseYield / 2.47105) * 10) / 10).toFixed(1)} q/acre</span>
                            <ArrowRight className="w-3 h-3 text-rose-500" />
                            <span className="text-sm font-black text-rose-600 dark:text-rose-400">{(Math.round((ignoredYield / 2.47105) * 10) / 10).toFixed(1)} q/acre</span>
                          </div>
                          <p className="text-[10px] text-rose-600/80 dark:text-rose-400/70 font-semibold">↓ {(Math.round(((baseYield - ignoredYield) / 2.47105) * 10) / 10).toFixed(1)} q/acre {loc('loss', 'नुकसान', 'ನಷ್ಟ')}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-background border border-rose-500/20 space-y-1">
                          <div className="flex items-center gap-1.5 text-[9px] uppercase font-bold text-muted-foreground"><DollarSign className="w-3 h-3" />{loc('Projected Profit', 'अनुमानित लाभ', 'ನಿರೀಕ್ಷಿತ ಲಾಭ')}</div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">₹{baseProfit.toLocaleString('en-IN')}</span>
                            <ArrowRight className="w-3 h-3 text-rose-500" />
                            <span className="text-sm font-black text-rose-600 dark:text-rose-400">₹{ignoredProfit.toLocaleString('en-IN')}</span>
                          </div>
                          <p className="text-[10px] text-rose-600/80 dark:text-rose-400/70 font-semibold">↓ ₹{(baseProfit - ignoredProfit).toLocaleString('en-IN')} {loc('less', 'कम', 'ಕಡಿಮೆ')}</p>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[11px] font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
                        <Flame className="w-3.5 h-3.5 shrink-0" />
                        {loc('Risk escalates to HIGH. Act within the recommended window.', 'जोखिम HIGH हो जाता है। अनुशंसित समय सीमा में कार्य करें।', 'ಅಪಾಯ HIGH ಮಟ್ಟಕ್ಕೆ ಏರುತ್ತದೆ. ಶಿಫಾರಸು ಅವಧಿಯಲ್ಲಿ ಕ್ರಮ ತೆಗೆಡಿ.')}
                      </div>
                    </div>

                    {/* SECTION 2.5 — SUSTAINABILITY SCORE CARD */}
                    <div className="rounded-2xl border border-border bg-card shadow-sm p-5 space-y-4">
                      <div className="flex items-center gap-2">
                        <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-xs font-black uppercase tracking-wider text-foreground">{loc('🌍 Sustainability Score', '🌍 स्थिरता स्कोर', '🌍 ಸುಸ್ಥಿರತೆ ಸ್ಕೋರ್')}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                        {/* Overall Sustainability Score Circular Display */}
                        <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 rounded-xl border border-border/60 bg-muted/20">
                          <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{loc('Overall Sustainability', 'कुल स्थिरता', 'ಒಟ್ಟು ಸುಸ್ಥಿರತೆ')}</span>
                          <span className={`text-4xl font-black mt-2 ${sustainabilityValues.overallSust >= 80 ? 'text-emerald-600 dark:text-emerald-400' : sustainabilityValues.overallSust >= 60 ? 'text-amber-500' : 'text-rose-500'}`}>
                            {sustainabilityValues.overallSust}
                          </span>
                          <span className="text-[10px] text-muted-foreground">/ 100</span>
                        </div>
                        {/* Breakdown Metrics */}
                        <div className="md:col-span-8 grid grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-lg border border-border/40 bg-background/50 space-y-1">
                            <span className="text-[9px] font-bold text-muted-foreground uppercase">{loc('Chemical Dependency', 'रासायनिक निर्भरता', 'ರಾಸಾಯನಿಕ अवलंबने')}</span>
                            <p className="text-sm font-black text-foreground">{sustainabilityValues.chemDep}%</p>
                          </div>
                          <div className="p-3 rounded-lg border border-border/40 bg-background/50 space-y-1">
                            <span className="text-[9px] font-bold text-muted-foreground uppercase">{loc('Organic Contribution', 'जैविक योगदान', 'ಸಾವಯವ ಕೊಡುಗೆ')}</span>
                            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">{sustainabilityValues.orgCont}%</p>
                          </div>
                          <div className="p-3 rounded-lg border border-border/40 bg-background/50 space-y-1">
                            <span className="text-[9px] font-bold text-muted-foreground uppercase">{loc('Soil Health Score', 'मृदा स्वास्थ्य स्कोर', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸ್ಕೋರ್')}</span>
                            <p className="text-sm font-black text-foreground">{sustainabilityValues.soilH} / 100</p>
                          </div>
                          <div className="p-3 rounded-lg border border-border/40 bg-background/50 space-y-1">
                            <span className="text-[9px] font-bold text-muted-foreground uppercase">{loc('Environmental Impact', 'पर्यावरण प्रभाव', 'ಪರಿಸರ ಪ್ರಭಾವ')}</span>
                            <p className={`text-sm font-black uppercase ${sustainabilityValues.envImp === 'High' ? 'text-rose-500' : sustainabilityValues.envImp === 'Low' ? 'text-emerald-500' : 'text-amber-500'}`}>
                              {loc(sustainabilityValues.envImp, sustainabilityValues.envImpHi, sustainabilityValues.envImpKn)}
                            </p>
                          </div>
                        </div>
                      </div>
                      {/* Sustainability Bar */}
                      <div className="space-y-2 pt-1">
                        <div className="flex justify-between text-[9px] font-bold text-muted-foreground">
                          <span>{loc('Chemical-heavy', 'अत्यधिक रसायन', 'ರಾಸಾಯನಿಕ ತೀವ್ರ')}</span>
                          <span>{loc('Balanced', 'संतुलित', 'ಸಮತೋಲನ')}</span>
                          <span>{loc('Sustainable', 'स्थिर / पर्यावरण अनुकूल', 'ಸುಸ್ಥಿರ')}</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 relative">
                          <div className="absolute top-[-3px] w-2.5 h-4 bg-white dark:bg-black border-2 border-foreground rounded-full shadow" style={{ left: `calc(${sustainabilityValues.overallSust}% - 5px)` }} />
                        </div>
                        <div className="flex justify-between text-[8px] text-muted-foreground pt-0.5">
                          <span>0% - 35%</span>
                          <span>36% - 65%</span>
                          <span>66% - 100%</span>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 3 — SEASON SIMULATOR ⭐⭐⭐ */}
                    <div className="rounded-2xl border border-border bg-card shadow-sm p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center"><Play className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /></div>
                          <span className="text-xs font-black uppercase tracking-wider text-foreground">{loc('⭐ Season Simulator', '⭐ ऋतु सिमुलेटर', '⭐ ಋತು ಸಿಮ್ಯುಲೇಟರ್')}</span>
                          <span className="px-2 py-0.5 rounded bg-purple-500/15 text-[9px] font-bold text-purple-700 dark:text-purple-400">{loc('INTERACTIVE', 'इंटरएक्टिव', 'ಸಂವಾದಾತ್ಮಕ')}</span>
                        </div>
                        <button onClick={() => setSimDay(0)} className="text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 cursor-pointer"><RotateCcw className="w-3 h-3" />Reset</button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{loc('Drag the slider to simulate how all 13 modules evolve throughout the crop season.', 'स्लाइडर खींचकर देखें कि सभी 13 मॉड्यूल पूरे मौसम में कैसे बदलते हैं।', 'ಸ್ಲೈಡರ್ ಎಳೆದು 13 ಮಾಡ್ಯೂಲ್‌ಗಳು ಹೇಗೆ ಬದಲಾಗುತ್ತವೆ ಎಂದು ನೋಡಿ.')}</p>

                      {/* Slider */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] text-muted-foreground font-bold">
                          <span>🌱 Day 0</span>
                          <span className="text-purple-600 dark:text-purple-400 font-black">Day {simDay} — {L(simStage.name, '', '', language) || simStage.name}</span>
                          <span>🚜 Day {duration}</span>
                        </div>
                        <input type="range" min={0} max={duration} value={simDay} onChange={e => setSimDay(Number(e.target.value))}
                          className="w-full h-3 rounded-full appearance-none cursor-pointer accent-purple-600"
                          style={{ background: `linear-gradient(to right, #7c3aed ${(simDay/duration)*100}%, #e5e7eb ${(simDay/duration)*100}%)` }}
                        />
                      </div>

                      {/* Live simulation grid */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { label: loc('Growth Stage', 'विकास चरण', 'ಬೆಳವಣಿಗೆ ಹಂತ'), value: L(simStage.name, '', '', language) || simStage.name, icon: Sprout, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-500/10' },
                          { label: loc('Fertilizer Need', 'उर्वरक आवश्यकता', 'ರಸಗೊಬ್ಬರ ಅಗತ್ಯ'), value: getSimFertilizerNeed(simDay), icon: FlaskConical, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10' },
                          { label: loc('Disease Risk', 'रोग जोखिम', 'ರೋಗ ಅಪಾಯ'), value: getSimDiseaseRisk(simDay), icon: AlertTriangle, color: getSimDiseaseRisk(simDay).includes('High') || getSimDiseaseRisk(simDay).includes('उच्च') || getSimDiseaseRisk(simDay).includes('ಹೆಚ್ಚು') ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400', bg: getSimDiseaseRisk(simDay).includes('High') || getSimDiseaseRisk(simDay).includes('उच्च') || getSimDiseaseRisk(simDay).includes('ಹೆಚ್ಚು') ? 'bg-rose-500/10' : 'bg-amber-500/10' },
                          { label: loc('Irrigation', 'सिंचाई', 'ನೀರಾವರಿ'), value: getSimIrrigation(simDay), icon: Droplets, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10' },
                        ].map((item, i) => {
                          const Icon = item.icon;
                          return (
                            <div key={i} className={`p-3 rounded-xl border border-border ${item.bg}`}>
                              <div className="flex items-center gap-1.5 mb-1.5"><Icon className={`w-3.5 h-3.5 ${item.color}`} /><span className="text-[9px] uppercase font-bold text-muted-foreground">{item.label}</span></div>
                              <p className={`text-sm font-black ${item.color}`}>{item.value}</p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                          <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">{loc('Simulated Yield', 'सिम्युलेटेड उपज', 'ಸಿಮ್ಯುಲೇಟೆಡ್ ಇಳುವರಿ')}</p>
                          <p className="text-xl font-black text-emerald-700 dark:text-emerald-400">{(Math.round((getSimYield(simDay) / 2.47105) * 10) / 10).toFixed(1)} q/acre</p>
                          <div className="mt-2 h-2 rounded-full bg-secondary overflow-hidden"><motion.div className="h-full bg-emerald-600 rounded-full" animate={{ width: `${Math.min(100, (simDay / duration) * 110)}%` }} /></div>
                        </div>
                        <div className="p-3.5 rounded-xl border border-purple-500/20 bg-purple-500/5">
                          <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">{loc('Projected Profit', 'अनुमानित लाभ', 'ನಿರೀಕ್ಷಿತ ಲಾಭ')}</p>
                          <p className="text-xl font-black text-purple-700 dark:text-purple-400">₹{getSimProfit(simDay).toLocaleString('en-IN')}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{loc('Market trend: Increasing', 'बाजार प्रवृत्ति: बढ़ रहा है', 'ಮಾರುಕಟ್ಟೆ ಪ್ರವೃತ್ತಿ: ಏರಿಕೆ')}</p>
                        </div>
                      </div>
                    </div>
                    {/* SECTION 3.5 — SUSTAINABILITY IMPACT SIMULATOR ⭐⭐⭐ */}
                    {(() => {
                      const simChemUse = sustainChemPct;
                      const simOrgUse = 100 - sustainChemPct;
                      
                      const simYieldVal = Math.round(baseYield * (0.8 + 0.22 * (simChemUse / 100) + 0.16 * (simOrgUse / 100) - (simChemUse === 100 ? 0.05 : 0)) * 10) / 10;
                      const simSoilHealthVal = Math.round(65 + 30 * (simOrgUse / 100));
                      const simCostVal = Math.round(totalCost * (0.65 + 0.35 * (simChemUse / 100)));
                      const cropPrice = baseYield > 0 ? (revenue / baseYield) : 2000;
                      const simProfitVal = Math.round((simYieldVal * cropPrice) - simCostVal);
                      
                      let simEnvLabel = 'Sustainable';
                      let simEnvLabelHi = 'पर्यावरण अनुकूल';
                      let simEnvLabelKn = 'ಸುಸ್ಥಿರ';
                      let simEnvColor = 'text-emerald-700 dark:text-emerald-400';
                      let simEnvBg = 'bg-emerald-500/10 border-emerald-500/20';

                      if (simChemUse > 70) {
                        simEnvLabel = 'High';
                        simEnvLabelHi = 'उच्च';
                        simEnvLabelKn = 'ಹೆಚ್ಚು';
                        simEnvColor = 'text-rose-600 dark:text-rose-400';
                        simEnvBg = 'bg-rose-500/10 border-rose-500/20';
                      } else if (simChemUse > 35) {
                        simEnvLabel = 'Moderate';
                        simEnvLabelHi = 'मध्यम';
                        simEnvLabelKn = 'ಮಧ್ಯಮ';
                        simEnvColor = 'text-amber-600 dark:text-amber-400';
                        simEnvBg = 'bg-amber-500/10 border-amber-500/20';
                      }

                      return (
                        <div className="rounded-2xl border border-border bg-card shadow-sm p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                                <Sliders className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              </div>
                              <span className="text-xs font-black uppercase tracking-wider text-foreground">{loc('🌍 Sustainability Impact Simulator', '🌍 स्थिरता प्रभाव सिमुलेटर', '🌍 ಸುಸ್ಥಿರತೆ ಪ್ರಭಾವ ಸಿಮ್ಯುಲೇಟರ್')}</span>
                              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-[9px] font-bold text-emerald-700 dark:text-emerald-400">{loc('INTERACTIVE', 'इंटरएक्टिव', 'ಸಂವಾದಾತ್ಮಕ')}</span>
                            </div>
                            <button onClick={() => setSustainChemPct(60)} className="text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 cursor-pointer">
                              <RotateCcw className="w-3 h-3" />Reset to Balanced
                            </button>
                          </div>
                          <p className="text-[11px] text-muted-foreground">{loc('Drag the slider to adjust chemical vs organic fertilizer ratios and see long-term impacts on yield, soil, and profitability.', 'रासायनिक बनाम जैविक उर्वरक अनुपात को समायोजित करने के लिए स्लाइडर को खींचें और उपज, मिट्टी और लाभप्रदता पर दीर्घकालिक प्रभाव देखें।', 'ರಾಸಾಯನಿಕ ಮತ್ತು ಸಾವಯವ ಗೊಬ್ಬರಗಳ ಪ್ರಮಾಣ ಬದಲಾಯಿಸಲು ಸ್ಲೈಡರ್ ಎಳೆದು ಇಳುವರಿ, ಮಣ್ಣು ಮತ್ತು ಲಾಭದ ಮೇಲಾಗುವ ಪ್ರಭಾವ ನೋಡಿ.')}</p>

                          {/* Slider Control */}
                          <div className="space-y-2">
                            <div className="flex justify-between text-[10px] text-muted-foreground font-bold">
                              <span className="text-rose-600 font-black">100% Chemical (Traditional)</span>
                              <span className="text-emerald-600 font-black">100% Organic (Sustainable)</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <input type="range" min={0} max={100} value={simOrgUse} onChange={e => setSustainChemPct(100 - Number(e.target.value))}
                                className="flex-1 h-3 rounded-full appearance-none cursor-pointer accent-emerald-600"
                                style={{ background: `linear-gradient(to right, #059669 ${simOrgUse}%, #e5e7eb ${simOrgUse}%)` }}
                              />
                            </div>
                            <div className="flex justify-between text-xs font-black text-foreground">
                              <span>Chemical Usage: {simChemUse}%</span>
                              <span>Organic Contribution: {simOrgUse}%</span>
                            </div>
                          </div>

                          {/* Simulation Outputs Grid */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div className="p-3.5 rounded-xl border border-border bg-background/50">
                              <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">{loc('Projected Yield', 'सिम्युलेटेड उपज', 'ಸಿಮ್ಯುಲೇಟೆಡ್ ಇಳುವರಿ')}</p>
                              <p className="text-base font-black text-foreground">{(Math.round((simYieldVal / 2.47105) * 10) / 10).toFixed(1)} q/acre</p>
                              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">
                                {simChemUse >= 40 && simChemUse <= 70 ? '✓ Yield Maintained' : simChemUse < 40 ? '↓ Slight Yield Drop' : 'Traditional Target'}
                              </p>
                            </div>
                            <div className="p-3.5 rounded-xl border border-border bg-background/50">
                              <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">{loc('Estimated Profit', 'अनुमानित लाभ', 'ನಿರೀಕ್ಷಿತ ಲಾಭ')}</p>
                              <p className="text-base font-black text-emerald-600 dark:text-emerald-400">₹{simProfitVal.toLocaleString('en-IN')}</p>
                              <p className="text-[10px] text-muted-foreground mt-0.5">
                                {simProfitVal > baseProfit ? `+₹${(simProfitVal - baseProfit).toLocaleString('en-IN')} Saved` : simProfitVal === baseProfit ? 'Standard' : 'Lower Revenue'}
                              </p>
</div>
                            <div className="p-3.5 rounded-xl border border-border bg-background/50">
                              <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">{loc('Soil Health Score', 'मृदा स्वास्थ्य स्कोर', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸ್ಕೋರ್')}</p>
                              <p className="text-base font-black text-foreground">{simSoilHealthVal}/100</p>
                              <p className="text-[10px] text-muted-foreground mt-0.5">
                                {simSoilHealthVal >= 85 ? '🌟 Healthy Soil' : simSoilHealthVal >= 75 ? 'Balanced Status' : '⚠️ Soil Degrades'}
                              </p>
                            </div>
                            <div className={`p-3.5 rounded-xl border ${simEnvBg}`}>
                              <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1">{loc('Environmental Impact', 'पर्यावरण प्रभाव', 'ಪರಿಸರ ಪ್ರಭಾವ')}</p>
                              <p className={`text-base font-black ${simEnvColor}`}>{loc(simEnvLabel, simEnvLabelHi, simEnvLabelKn)}</p>
                              <p className="text-[10px] text-muted-foreground mt-0.5">
                                {simChemUse > 70 ? 'Runoff & Runaway' : simChemUse > 35 ? 'Moderate Risk' : 'Eco-Friendly'}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* SECTION 4 — FARM HEALTH TIMELINE */}
                    <div className="rounded-2xl border border-border bg-card shadow-sm p-5 space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        <span className="text-xs font-black uppercase tracking-wider text-foreground">{loc('Farm Health Timeline', 'खेत स्वास्थ्य समयरेखा', 'ಹೊಲದ ಆರೋಗ್ಯ ಸಮಯರೇಖೆ')}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{loc('Click any stage to expand details.', 'किसी भी चरण पर क्लिक करके विवरण देखें।', 'ಯಾವುದೇ ಹಂತವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ ವಿವರ ನೋಡಿ.')}</p>

                      <div className="space-y-2">
                        {LIFECYCLE_STAGES.map((s, i) => {
                          const isCurrent = i === activeStageIdx;
                          const isExpanded = expandedStage === i;
                          const isDone = s.done;
                          return (
                            <div key={i} className={`rounded-xl border transition-all ${isCurrent ? 'border-emerald-500/40 bg-emerald-500/8' : isDone ? 'border-border/40 bg-muted/30' : 'border-border/30 bg-background'}`}>
                              <button onClick={() => setExpandedStage(isExpanded ? null : i)} className="w-full flex items-center gap-3 p-3.5 cursor-pointer text-left">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0 ${isCurrent ? 'bg-emerald-500/20 ring-2 ring-emerald-500/50' : isDone ? 'bg-emerald-500/10' : 'bg-secondary'}`}>{s.emoji}</div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-xs font-black text-foreground">{s.label}</p>
                                    {isDone && !isCurrent && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                                    {isCurrent && <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-[8px] font-black text-emerald-700 dark:text-emerald-400">{loc('ACTIVE', 'सक्रिय', 'ಸಕ್ರಿಯ')}</span>}
                                  </div>
                                  <p className="text-[9px] text-muted-foreground mt-0.5 font-medium">{loc('Stage Day', 'चरण दिन', 'ಹಂತ ದಿನ')}: {s.day}</p>
                                </div>
                                <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                              </button>
                              <AnimatePresence>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="overflow-hidden border-t border-border/40"
                                  >
                                    <div className="p-3 bg-secondary/30 grid grid-cols-2 md:grid-cols-3 gap-3 text-[10px]">
                                      {(() => {
                                        const details = [
                                          { icon: '⛅', title: loc('Weather Impact', 'मौसम प्रभाव', 'ಹವಾಮಾನ ಪ್ರಭಾವ'), body: i === 0 ? loc('Warm soil temps help mineralize nutrients.', 'गर्म मिट्टी का तापमान पोषक तत्वों को अवशोषित करने में मदद करता है।', 'ಬೆಚ್ಚಗಿನ ಮಣ್ಣಿನ ಉಷ್ಣತೆಯು ಪೋಷಕಾಂಶಗಳ ಲಭ್ಯತೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.') : loc('Monitor extreme heat or rainfall forecasts.', 'अत्यधिक गर्मी या बारिश के पूर्वानुमान की निगरानी करें।', 'ತೀವ್ರ ಶಾಖ ಅಥವಾ ಮಳೆಯ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಗಮನಿಸಿ.') },
                                          { icon: '🧪', title: loc('Fertilizer Today', 'उर्वरक विवरण', 'ರಸಗೊಬ್ಬರ ವಿವರ'), body: getStageFertilizerAdvisory(i) },
                                          { icon: '💧', title: loc('Water Level', 'जल स्तर', 'ನೀರಿನ ಮಟ್ಟ'), body: i >= 5 ? loc('Stop irrigation to dry field.', 'खेत सुखाने के लिए सिंचाई बंद करें।', 'ಹೊಲ ಒಣಗಿಸಲು ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ.') : `${loc('Irrigate every', 'प्रत्येक सिंचाई', 'ಪ್ರತಿ ನೀರಾವರಿ')} ${irrigationFreq} ${loc('days', 'दिन', 'ದಿನಗಳು')}` },
                                          { icon: '🐛', title: loc('Pathogen Risk', 'रोग जोखिम', 'ರೋಗದ ಅಪಾಯ'), body: `${loc('Risk is', 'जोखिम है', 'ಅಪಾಯವು')} ${diseaseRisk}. ${loc('Inspect lower leaves twice weekly.', 'सप्ताह में दो बार नीचे की पत्तियों की जाँच करें।', 'ವಾರಕ್ಕೆ ಎರಡು ಬಾರಿ ಕೆಳಗಿನ ಎಲೆಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ.')}` },
                                          { icon: '📈', title: loc('Yield Built', 'उपज निर्माण', 'ಇಳುವರಿ ವೃದ್ಧಿ'), body: `~${[5, 10, 25, 20, 25, 10, 5][i]}% ${loc('of target yield developed here.', 'कुल उपज का यहाँ विकास।', 'ಒಟ್ಟು ಇಳುವರಿ ಇಲ್ಲಿ ವೃದ್ಧಿಯಾಗುತ್ತದೆ.')}` },
                                          { icon: '💰', title: loc('Mandi Price', 'मंडी मूल्य', 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆ'), body: `₹${(intel.market_result?.market_price || 2000).toLocaleString('en-IN')}/q ${loc('floor support MSP.', 'न्यूनतम समर्थन मूल्य।', 'ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ ಲಭ್ಯವಿದೆ.')}` },
                                        ];
                                        return details.map((det, di) => (
                                          <div key={di} className="p-2.5 rounded-lg bg-background/50 border border-border/40 space-y-1">
                                            <div className="flex items-center gap-1"><span className="text-xs">{det.icon}</span><span className="font-bold text-muted-foreground uppercase text-[8px]">{det.title}</span></div>
                                            <p className="font-semibold text-foreground leading-snug">{det.body}</p>
                                          </div>
                                        ));
                                      })()}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* REDESIGNED: 5 CORE FARM INTELLIGENCE CARDS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">

                      {/* CARD 1: CROP SUITABILITY & DIAGNOSTICS */}
                      <div className="rounded-2xl border border-emerald-500/20 bg-card hover:shadow-lg transition-all p-4 space-y-3 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                            <Sprout className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider">{loc('Crop Suitability', 'फसल उपयुक्तता', 'ಬೆಳೆ ಸೂಕ್ತತೆ')}</span>
                          </div>
                          
                          <div>
                            <p className="text-[10px] uppercase font-bold text-muted-foreground">{loc('Recommended Crop', 'अनुशंसित फसल', 'ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆ')}</p>
                            <h4 className="text-lg font-serif font-black text-emerald-700 dark:text-emerald-400 leading-tight mt-0.5">
                              Why {cropDisplay}?
                            </h4>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[10px] leading-tight">
                            <div className="p-2 rounded-xl bg-background border border-border">
                              <span className="text-muted-foreground block">{loc('Soil Match', 'मृदा मिलान', 'ಮಣ್ಣಿನ ಹೊಂದಾಣಿಕೆ')}</span>
                              <span className="font-black text-foreground text-xs mt-0.5 block">{soilMatch}%</span>
                            </div>
                            <div className="p-2 rounded-xl bg-background border border-border">
                              <span className="text-muted-foreground block">{loc('Weather Match', 'मौसम मिलान', 'ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ')}</span>
                              <span className="font-black text-foreground text-xs mt-0.5 block">{weatherMatch}%</span>
                            </div>
                            <div className="p-2 rounded-xl bg-background border border-border">
                              <span className="text-muted-foreground block">{loc('Water Demand', 'पानी की आवश्यकता', 'ನೀರಿನ ಅವಶ್ಯಕತೆ')}</span>
                              <span className="font-black text-foreground text-xs mt-0.5 block">
                                {cropProfile.water.waterNeed.toLowerCase().includes('low') 
                                  ? loc('Low', 'कम', 'ಕಡಿಮೆ') 
                                  : cropProfile.water.waterNeed.toLowerCase().includes('high') 
                                  ? loc('High', 'उच्च', 'ಹೆಚ್ಚು') 
                                  : loc('Medium', 'मध्यम', 'ಮಧ್ಯಮ')}
                              </span>
                            </div>
                            <div className="p-2 rounded-xl bg-background border border-border">
                              <span className="text-muted-foreground block">{loc('Est. Profit', 'अनुमानित लाभ', 'ನಿರೀಕ್ಷಿತ ಲಾಭ')}</span>
                              <span className="font-black text-emerald-600 dark:text-emerald-400 text-xs mt-0.5 block">₹{baseProfit.toLocaleString('en-IN')}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-[10px] pt-1">
                            <div className="p-2.5 rounded-xl bg-[#0f2115] border border-emerald-500/20 text-emerald-200">
                              <p className="font-black uppercase tracking-widest text-[8px] text-emerald-400 mb-0.5">{loc('Why This Crop', 'यह फसल क्यों', 'ಈ ಬೆಳೆ ಏಕೆ')}</p>
                              <p className="leading-snug">
                                {loc('High NPK compatibility and pH suitability for regional soil.', 'क्षेत्रीय मिट्टी के लिए उच्च एनपीके अनुकूलता और पीएच उपयुक्तता।', 'ಪ್ರಾದೇಶಿಕ ಮಣ್ಣಿಗೆ ಹೆಚ್ಚಿನ ಸಾರಜನಕ, ರಂಜಕ, ಪೊಟ್ಯಾಶ್ ಮತ್ತು ಪಿಎಚ್ ಹೊಂದಾಣಿಕೆ.')}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-secondary/30 border border-border text-foreground">
                              <p className="font-black uppercase tracking-widest text-[8px] text-muted-foreground mb-0.5">{loc('Soil Impact', 'मृदा प्रभाव', 'ಮಣ್ಣಿನ ಪ್ರಭಾವ')}</p>
                              <p className="leading-snug">
                                {isLegume 
                                  ? loc('Naturally fixes nitrogen, boosting soil health by +15%.', 'प्राकृतिक रूप से नाइट्रोजन को स्थिर करता है, मिट्टी के स्वास्थ्य को +15% बढ़ाता है।', 'ನೈಸರ್ಗಿಕವಾಗಿ ಸಾರಜನಕವನ್ನು ಸ್ಥಿರಗೊಳಿಸುತ್ತದೆ, ಮಣ್ಣಿನ ಆರೋಗ್ಯವನ್ನು +15% ಹೆಚ್ಚಿಸುತ್ತದೆ.') 
                                  : loc('High crop residue biomass improves organic carbon.', 'उच्च फसल अवशेष बायोमास मिट्टी के कार्बन में सुधार करता है।', 'ಹೆಚ್ಚಿನ ಬೆಳೆ ತ್ಯಾಜ್ಯ ಜೈವಿಕ ಇಂಗಾಲವನ್ನು ಸುಧಾರಿಸುತ್ತದೆ.')}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-secondary/30 border border-border text-foreground">
                              <p className="font-black uppercase tracking-widest text-[8px] text-muted-foreground mb-0.5">{loc('Benefit', 'लाभ', 'ಪ್ರಯೋಜನ')}</p>
                              <p className="leading-snug">
                                {loc('Optimal yield efficiency and higher net margins.', 'इष्टतम उपज दक्षता और उच्च शुद्ध मार्जिन।', 'ಅತ್ಯುತ್ತಮ ಇಳುವರಿ ದಕ್ಷತೆ ಮತ್ತು ಹೆಚ್ಚಿನ ನಿವ್ವಳ ಲಾಭ.')}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/10 text-rose-700 dark:text-rose-400">
                              <p className="font-black uppercase tracking-widest text-[8px] text-rose-500 mb-0.5">{loc('Risk', 'जोखिम', 'ಅಪಾಯ')}</p>
                              <p className="leading-snug">
                                {loc('Requires irrigation support during extreme dry spells.', 'अत्यधिक शुष्क मौसम के दौरान सिंचाई सहायता की आवश्यकता होती है।', 'ತೀವ್ರ ಶುಷ್ಕ ಹವಾಮಾನದಲ್ಲಿ ನೀರಾವರಿ ಬೆಂಬಲದ ಅಗತ್ಯವಿದೆ.')}
                              </p>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => setActiveTab('learn')} className="w-full mt-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold hover:bg-emerald-500/20 transition-all cursor-pointer">{loc('Crop Details →', 'फसल विवरण →', 'ಬೆಳೆ ವಿವರ →')}</button>
                      </div>

                      {/* CARD 2: FERTILIZER RECOMMENDATION */}
                      <div className="rounded-2xl border border-amber-500/20 bg-card hover:shadow-lg transition-all p-4 space-y-3 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                            <FlaskConical className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider">{loc('Fertilizer Plan', 'उर्वरक योजना', 'ರಸಗೊಬ್ಬರ ಯೋಜನೆ')}</span>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase font-bold text-muted-foreground">{loc('Recommended Today', 'आज की खुराक', 'ಇಂದಿನ ಶಿಫಾರಸು')}</p>
                            {urea > 0 || dap > 0 || mop > 0 ? (
                              <div className="space-y-1.5 mt-1">
                                {urea > 0 && <div className="flex justify-between items-center text-xs"><span className="font-bold text-foreground">Urea</span><span className="font-mono font-black text-amber-700 dark:text-amber-400">{Math.round((urea * 0.5) / 2.47105)} kg/acre</span></div>}
                                {dap > 0 && currentDay <= Math.round(duration * 0.15) && <div className="flex justify-between items-center text-xs"><span className="font-bold text-foreground">DAP (Basal)</span><span className="font-mono font-black text-amber-700 dark:text-amber-400">{Math.round(dap / 2.47105)} kg/acre</span></div>}
                                {mop > 0 && currentDay >= Math.round(duration * 0.35) && <div className="flex justify-between items-center text-xs"><span className="font-bold text-foreground">MOP</span><span className="font-mono font-black text-amber-700 dark:text-amber-400">{Math.round(mop / 2.47105)} kg/acre</span></div>}
                              </div>
                            ) : (
                              <p className="text-xs font-bold text-muted-foreground mt-0.5">{loc('No chemical fertilizer due today', 'आज रासायनिक उर्वरक आवश्यक नहीं', 'ಇಂದು ರಸಗೊಬ್ಬರ ಅಗತ್ಯವಿಲ್ಲ')}</p>
                            )}
                          </div>

                          {/* Dynamic Soil Deficiency Reason */}
                          {(() => {
                            const deficiencies = [];
                            if (soilN < 40) deficiencies.push(loc('Nitrogen', 'नाइट्रोजन', 'ಸารಜನಕ'));
                            if (soilP < 30) deficiencies.push(loc('Phosphorus', 'फास्फोरस', 'ರಂಜಕ'));
                            if (soilK < 30) deficiencies.push(loc('Potassium', 'पोटेशियम', 'ಪೊಟ್ಯಾಸಿಯಮ್'));
                            const reasonText = deficiencies.length > 0 
                              ? deficiencies.join(' & ') + loc(' deficiency detected in soil test.', ' की कमी पाई गई।', ' ಕೊರತೆ ಮಣ್ಣಿನ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಕಂಡುಬಂದಿದೆ.')
                              : loc('Balanced soil nutrients detected.', 'संतुलित मिट्टी के पोषक तत्व।', 'ಸಮತೋಲಿತ ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳು.');
                            return (
                              <div className="space-y-1.5 text-[10px] pt-1">
                                <div className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-foreground">
                                  <p className="font-black uppercase tracking-widest text-[8px] text-amber-700 dark:text-amber-400 mb-0.5">{loc('Why (Soil Status)', 'कारण (मृदा स्थिति)', 'ಕಾರಣ (ಮಣ್ಣಿನ ಸ್ಥಿತಿ)')}</p>
                                  <p className="leading-snug">{reasonText}</p>
                                </div>
                                <div className="p-2.5 rounded-xl bg-[#0f2115] border border-emerald-500/20 text-emerald-200">
                                  <p className="font-black uppercase tracking-widest text-[8px] text-emerald-400 mb-0.5">{loc('Organic Alternative', 'जैविक विकल्प', 'ಸಾವಯವ ಪರ್ಯಾಯ')}</p>
                                  <p className="leading-snug">
                                    🌿 {isLegume 
                                      ? loc('Vermicompost 200 kg/acre + Rhizobium Seed Coat', 'वर्मीकम्पोस्ट 200 किग्रा/एकड़ + राइजोबियम', 'ವರ್ಮಿಕಂಪೋಸ್ಟ್ ೨೦೦ ಕೆಜಿ/ಎಕರೆ + ರೈಜೋಬಿಯಂ') 
                                      : loc('Vermicompost 0.8 tons/acre + Biofertilizers', 'वर्मीकम्पोस्ट 0.8 टन/एकड़ + जैव उर्वरक', 'ವರ್ಮಿಕಂಪೋಸ್ಟ್ ೦.೮ ಟನ್/ಎಕರೆ + ಜೈವಿಕ ಗೊಬ್ಬರ')}
                                  </p>
                                </div>
                                <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                                  <p className="font-black uppercase tracking-widest text-[8px] text-emerald-600 mb-0.5">{loc('Benefit', 'लाभ', 'ಪ್ರಯೋಜನ')}</p>
                                  <p className="leading-snug">{loc('Expected Yield Gain: +12% under FertiOpt plan.', 'अपेक्षित उपज लाभ: FertiOpt योजना के तहत +12%।', 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ ಹೆಚ್ಚಳ: ಫರ್ಟಿಆಪ್ಟ್ ಯೋಜನೆಯಡಿಯಲ್ಲಿ +೧೨%.')}</p>
                                </div>
                                <div className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/10 text-rose-700 dark:text-rose-400">
                                  <p className="font-black uppercase tracking-widest text-[8px] text-rose-500 mb-0.5">{loc('Risk if Ignored', 'नजरअंदाज करने पर जोखिम', 'ನಿರ್ಲಕ್ಷಿಸಿದರೆ ಆಗುವ ಅಪಾಯ')}</p>
                                  <p className="leading-snug">
                                    {loc('Volatilization/runoff risk under heavy rains; skip application if rain forecast > 15mm.', 'भारी बारिश के तहत बहाव का जोखिम; 15 मिमी से अधिक बारिश के पूर्वानुमान पर टालें।', 'ಭಾರೀ ಮಳೆಯ ಸಂದರ್ಭದಲ್ಲಿ ರಸಗೊಬ್ಬರ ಕೊಚ್ಚಿಹೋಗುವ ಅಪಾಯ; ಮಳೆಯ ಮುನ್ಸೂಚನೆ ೧೫ ಮಿಮೀ ಗಿಂತ ಹೆಚ್ಚಿದ್ದರೆ ಬಳಸಬೇಡಿ.')}
                                  </p>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                        <button onClick={() => setActiveTab('fertilizer')} className="w-full mt-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-bold hover:bg-amber-500/20 transition-all cursor-pointer">{loc('Full Schedule →', 'पूरा शेड्यूल →', 'ಪೂರ್ಣ ವೇಳಾಪಟ್ಟಿ →')}</button>
                      </div>

                      {/* CARD 3: PRECISION IRRIGATION */}
                      <div className="rounded-2xl border border-blue-500/20 bg-card hover:shadow-lg transition-all p-4 space-y-3 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                            <Droplets className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider">{loc('Precision Irrigation', 'सिंचाई प्रबंधन', 'ನೀರಾವರಿ ನಿರ್ವಹಣೆ')}</span>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase font-bold text-muted-foreground">{loc('Next Irrigation', 'अगली सिंचाई', 'ಮುಂದಿನ ನೀರಾವರಿ')}</p>
                            <div className="flex justify-between items-center mt-1">
                              <span className="text-xs font-bold text-foreground">{loc('Due in', 'शेष दिन', 'ಬಾಕಿ ದಿನಗಳು')}</span>
                              <span className="font-mono font-black text-blue-700 dark:text-blue-400 text-sm">{daysToNextIrrigation} {loc('Days', 'दिन', 'ದಿನಗಳು')}</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-0.5">
                              <span>{loc('Water Needed', 'आवश्यक जल', 'ನೀರಿನ ಅಗತ್ಯ')}</span>
                              <span className="font-mono font-bold text-foreground">{intel.irrigation_result?.water_per_irrigation_mm || 40} mm</span>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-[10px] pt-1">
                            <div className="p-2.5 rounded-xl bg-blue-500/5 border border-blue-500/20 text-foreground">
                              <p className="font-black uppercase tracking-widest text-[8px] text-blue-700 dark:text-blue-400 mb-0.5">{loc('Why (Soil Hydrology)', 'कारण (मृदा जलविज्ञान)', 'ಕಾರಣ (ಮಣ್ಣಿನ ಜಲವಿಜ್ಞಾನ)')}</p>
                              <p className="leading-snug">
                                {loc('Compensates daily evapotranspiration based on localized humidity and wind.', 'स्थानीय आर्द्रता और हवा के आधार पर दैनिक वाष्पीकरण की भरपाई करता है।', 'ಸ್ಥಳೀಯ ತೇವಾಂಶ ಮತ್ತು ಗಾಳಿಯ ಆಧಾರದ ಮೇಲೆ ದೈನಂದಿನ ಆವಿಯಾಗುವಿಕೆಯನ್ನು ಸರೂಗಿಸುತ್ತದೆ.')}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-[#0f2115] border border-emerald-500/20 text-emerald-200">
                              <p className="font-black uppercase tracking-widest text-[8px] text-emerald-400 mb-0.5">{loc('Water Optimization', 'जल अनुकूलन', 'ನೀರಿನ ಉಳಿತಾಯ')} </p>
                              <p className="leading-snug">
                                {loc('+30% Water Optimization via crop-stage targeted delivery.', 'फसल-चरण लक्षित वितरण के माध्यम से +30% जल अनुकूलन।', 'ಬೆಳೆ ಹಂತದ ಆಧಾರಿತ ನೀರು ಪೂರೈಕೆಯಿಂದ +೩೦% ನೀರಿನ ಉಳಿತಾಯ.')}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                              <p className="font-black uppercase tracking-widest text-[8px] text-emerald-600 mb-0.5">{loc('Benefit', 'लाभ', 'ಪ್ರಯೋಜನ')}</p>
                              <p className="leading-snug">{loc('Keeps crop out of moisture stress during flowering/booting.', 'फूल आने/बूटिंग चरण के दौरान फसल को नमी के तनाव से बचाता है।', 'ಹೂಬಿಡುವ ಅಥವಾ ತೆನೆ ಕಟ್ಟುವ ಹಂತದಲ್ಲಿ ಬೆಳೆಯು ನೀರಿನ ಕೊರತೆಯಿಂದ ಒಣಗದಂತೆ ನೋಡಿಕೊಳ್ಳುತ್ತದೆ.')}</p>
                            </div>
                            <div className={`p-2.5 rounded-xl border text-rose-700 dark:text-rose-400 ${riskColor(intel.irrigation_result?.water_stress_risk || 'Low')}`}>
                              <p className="font-black uppercase tracking-widest text-[8px] text-rose-500 mb-0.5">{loc('Risk if Delayed', 'निलंबन पर जोखिम', 'ವಿಳಂಬವಾದರೆ ಆಗುವ ಅಪಾಯ')}</p>
                              <p className="leading-snug">
                                {loc('High risk of flower drop, pollen death or moisture stress if delayed.', 'देरी होने पर फूल गिरने, पराग मृत्यु या नमी के तनाव का उच्च जोखिम।', 'ವಿಳಂಬವಾದರೆ ಹೂವು ಉದುರುವುದು, ಪರಾಗ ನಾಶ ಅಥವಾ ನೀರಿನ ಒತ್ತಡದ ಅಪಾಯ ಹೆಚ್ಚು.')}
                              </p>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => setActiveTab('irrigation')} className="w-full mt-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400 text-[10px] font-bold hover:bg-blue-500/20 transition-all cursor-pointer">{loc('Irrigation Center →', 'सिंचाई केंद्र →', 'ನೀರಾವರಿ ಕೇಂದ್ರ →')}</button>
                      </div>

                      {/* CARD 4: DISEASE WATCH */}
                      <div className="rounded-2xl border border-rose-500/20 bg-card hover:shadow-lg transition-all p-4 space-y-3 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                            <Bug className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider">{loc('Disease Watch', 'रोग निगरानी', 'ರೋಗ ನಿಗಾ')}</span>
                            <span className={`ml-auto px-2 py-0.5 rounded border text-[9px] font-black ${riskColor(diseaseRisk)}`}>{diseaseRisk}</span>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase font-bold text-muted-foreground">{loc('Likely Diseases', 'संभावित रोग', 'ಸಾಧ್ಯವಿರುವ ರೋಗಗಳು')}</p>
                            <h4 className="text-sm font-black text-rose-600 dark:text-rose-400 leading-tight mt-0.5">
                              {loc(activeDisease.name, activeDisease.nameHi, activeDisease.nameKn)}
                            </h4>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              <strong>{loc('Symptoms: ', 'लक्षण: ', 'ಲಕ್ಷಣಗಳು: ')}</strong>
                              {loc(activeDisease.symptoms, activeDisease.symptomsHi, activeDisease.symptomsKn)}
                            </p>
                          </div>

                          <div className="space-y-1.5 text-[10px] pt-1">
                            <div className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/20 text-foreground">
                              <p className="font-black uppercase tracking-widest text-[8px] text-rose-500 mb-0.5">{loc('Why (Climate Factor)', 'कारण (जलवायु कारक)', 'ಕಾರಣ (ಹವಾಮಾನದ ಅಂಶ)')}</p>
                              <p className="leading-snug">
                                {loc('Fungal pathogens thrive in current warmth (25-32°C) and elevated humidity.', 'कवक रोगजनक वर्तमान गर्मी (25-32°C) और बढ़ी हुई आर्द्रता में पनपते हैं।', 'ಶಿಲೀಂಧ್ರ ರೋಗಕಾರಕಗಳು ಪ್ರಸ್ತುತ ತಾಪಮಾನ (೨೫-೩೨°C) ಮತ್ತು ಹೆಚ್ಚಿನ ತೇವಾಂಶದಲ್ಲಿ ಹರಡುತ್ತವೆ.')}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-[#0f2115] border border-emerald-500/20 text-emerald-200">
                              <p className="font-black uppercase tracking-widest text-[8px] text-emerald-400 mb-0.5">{loc('Prevention Plan', 'रोकथाम योजना', 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಕ್ರಮಗಳು')}</p>
                              <p className="leading-snug">
                                🧴 {loc(activeDisease.treatment, activeDisease.treatmentHi, activeDisease.treatmentKn)}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400">
                              <p className="font-black uppercase tracking-widest text-[8px] text-emerald-600 mb-0.5">{loc('Benefit', 'लाभ', 'ಪ್ರಯೋಜನ')}</p>
                              <p className="leading-snug">{loc('Prevents up to 25% yield loss by blocking early pathogen colonization.', 'शुरुआती रोगजनक प्रसार को रोककर 25% तक उपज हानि को रोकता है।', 'ಆರಂಭಿಕ ಹಂತದಲ್ಲಿ ರೋಗ ಹರಡುವಿಕೆಯನ್ನು ತಡೆದು ೨೫% ರಷ್ಟು ಇಳುವರಿ ನಷ್ಟ ತಪ್ಪಿಸುತ್ತದೆ.')}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/10 text-rose-700 dark:text-rose-400">
                              <p className="font-black uppercase tracking-widest text-[8px] text-rose-500 mb-0.5">{loc('Spread Risk', 'प्रसार जोखिम', 'ಹರಡುವ ಅಪಾಯ')}</p>
                              <p className="leading-snug">{loc('High spore transmission if relative humidity remains above 75%.', 'यदि सापेक्ष आर्द्रता 75% से ऊपर बनी रहती है तो उच्च बीजाणु संचरण।', 'ಸಾಪೇಕ್ಷ ತೇವಾಂಶ ೭೫% ಕ್ಕಿಂತ ಹೆಚ್ಚಿದ್ದರೆ ರೋಗ ಹರಡುವಿಕೆ ತೀವ್ರವಾಗಿರುತ್ತದೆ.')}</p>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => setActiveTab('disease')} className="w-full mt-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400 text-[10px] font-bold hover:bg-rose-500/20 transition-all cursor-pointer">{loc('Disease Center →', 'रोग केंद्र →', 'ರೋಗ ಕೇಂದ್ರ →')}</button>
                      </div>

                      {/* CARD 5: FINANCIAL OUTLOOK & ROI */}
                      <div className="rounded-2xl border border-emerald-500/20 bg-card hover:shadow-lg transition-all p-4 space-y-3 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider">{loc('Economics & ROI', 'आर्थिक और आरओआई', 'ಆರ್ಥಿಕ ಮತ್ತು ಲಾಭ')}</span>
                          </div>

                          <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between"><span className="text-muted-foreground">{loc('Investment', 'लागत', 'ಹೂಡಿಕೆ')}</span><span className="font-mono font-black text-foreground">₹{totalCost.toLocaleString('en-IN')}</span></div>
                            <div className="flex justify-between"><span className="text-muted-foreground">{loc('Revenue', 'राजस्व', 'ಆದಾಯ')}</span><span className="font-mono font-black text-foreground">₹{revenue.toLocaleString('en-IN')}</span></div>
                            <div className="flex justify-between border-b border-border/20 pb-1"><span className="text-muted-foreground">{loc('Net Profit', 'शुद्ध लाभ', 'ನಿವ್ವಳ ಲಾಭ')}</span><span className="font-mono font-black text-emerald-700 dark:text-emerald-400">₹{baseProfit.toLocaleString('en-IN')}</span></div>
                            <div className="flex justify-between pt-0.5"><span className="font-black text-foreground uppercase text-[9px]">{loc('ROI', 'रिटर्न (ROI)', 'ಲಾಭದ ಶೇಕಡಾವಾರು (ROI)')}</span><span className="font-mono font-black text-emerald-700 dark:text-emerald-400 text-sm">{totalCost > 0 ? Math.round((revenue / totalCost) * 100) : 225}%</span></div>
                          </div>

                          <div className="space-y-1.5 text-[10px] pt-1">
                            <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-foreground">
                              <p className="font-black uppercase tracking-widest text-[8px] text-emerald-700 dark:text-emerald-400 mb-0.5">{loc('Why (Economics)', 'कारण (आर्थिक)', 'ಕಾರಣ (ಆರ್ಥಿಕತೆ)')}</p>
                              <p className="leading-snug">
                                {loc('Driven by regional market APMC demand price peaks and steady MSP support.', 'क्षेत्रीय बाजार एपीएमसी मांग मूल्य शिखर और स्थिर एमएसपी समर्थन द्वारा संचालित।', 'ಪ್ರಾದೇಶಿಕ ಮಾರುಕಟ್ಟೆ ಎಪಿಎಂಸಿ ಬೆಲೆ ಏರಿಕೆ ಮತ್ತು ಸ್ಥಿರ ಬೆಂಬಲ ಬೆಲೆ (MSP) ಇಂದ ಸಾಧ್ಯವಾಗಿದೆ.')}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-[#0f2115] border border-emerald-500/20 text-emerald-200">
                              <p className="font-black uppercase tracking-widest text-[8px] text-emerald-400 mb-0.5">{loc('Income Impact', 'आय प्रभाव', 'ಆದಾಯ ಪ್ರಭಾವ')} </p>
                              <p className="leading-snug">
                                {loc('Secures household farmer savings and profit margins.', 'किसान परिवारों की बचत और उनके लाभ मार्जिन को सुरक्षित करता है।', 'ರೈತ ಕುಟುಂಬಗಳ ಉಳಿತಾಯ ಮತ್ತು ಲಾಭದ ಪ್ರಮಾಣವನ್ನು ರಕ್ಷಿಸುತ್ತದೆ.')}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                              <p className="font-black uppercase tracking-widest text-[8px] text-emerald-600 mb-0.5">{loc('Benefit', 'लाभ', 'ಪ್ರಯೋಜನ')}</p>
                              <p className="leading-snug">{loc('Maximum financial ROI per rupee spent on precision inputs.', 'सटीक इनपुट पर खर्च किए गए प्रति रुपये पर अधिकतम वित्तीय आरओआई।', 'ನಿಖರ ಕೃಷಿ ಹೂಡಿಕೆಯ ಮೇಲೆ ಗರಿಷ್ಠ ಹಣಕಾಸು ಲಾಭ (ROI).')}</p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/10 text-rose-700 dark:text-rose-400">
                              <p className="font-black uppercase tracking-widest text-[8px] text-rose-500 mb-0.5">{loc('Market Risk', 'बाजार जोखिम', 'ಮಾರುಕಟ್ಟೆ ಅಪಾಯ')}</p>
                              <p className="leading-snug">{loc('Market dumping near harvest peaks can cause price dips of up to 15%.', 'कटाई के समय बाजार में अत्यधिक आवक से कीमतों में 15% तक की गिरावट आ सकती है।', 'ಕೊಯ್ಲಿನ ಸಮಯದಲ್ಲಿ ಮಾರುಕಟ್ಟೆಗೆ ಧಾನ್ಯದ ಹೆಚ್ಚಿನ ಪೂರೈಕೆಯಿಂದ ಬೆಲೆ ೧೫% ಕುಸಿಯಬಹುದು.')}</p>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => setActiveTab('expenses')} className="w-full mt-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold hover:bg-emerald-500/20 transition-all cursor-pointer">{loc('Expense Tracker →', 'खर्च ट्रैकर →', 'ವೆಚ್ಚ ಟ್ರ್ಯಾಕರ್ →')}</button>
                      </div>

                    </div>

                    {/* BOTTOM ROW: 3 SUMMARY CARDS */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                      {/* SECTION 5 — FERTILIZER SUMMARY */}
                      <div className="rounded-2xl border border-border bg-card shadow-sm p-4 space-y-3">
                        <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                          <FlaskConical className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          <span className="text-[10px] font-black uppercase tracking-wider">{loc('Fertilizer Today', 'आज का उर्वरक', 'ಇಂದಿನ ರಸಗೊಬ್ಬರ')}</span>
                        </div>
                        {urea > 0 ? (
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-black text-foreground">Urea</span>
                              <span className="text-xs font-black text-amber-700 dark:text-amber-400">{Math.round((urea * 0.5) / 2.47105)} kg/acre</span>
                            </div>
                            <p className="text-[10px] text-muted-foreground">{loc('Reason: Nitrogen deficiency detected', 'कारण: नाइट्रोजन की कमी', 'ಕಾರಣ: ಸಾರಜನಕ ಕೊರತೆ')}</p>
                            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                              🌿 {(() => {
                                const backendRecs = intel.fertilizer_result?.organic_recommendations || [];
                                const firstRec = backendRecs[0];
                                if (firstRec) {
                                  let name = firstRec.source;
                                  if (firstRec.source === 'Compost') name = loc('Compost / Vermicompost', 'कम्पोस्ट / वर्मीकम्पोस्ट', 'ಕಾಂಪೋಸ್ಟ್ / ವರ್ಮಿಕಾಂಪೋಸ್ಟ್');
                                  else if (firstRec.source === 'FYM') name = loc('Farmyard Manure (FYM)', 'गोबर की खाद (FYM)', 'ಸಗಣಿ ಗೊಬ್ಬರ');
                                  else if (firstRec.source.startsWith('Biofertilizer')) name = loc('Biofertilizer', 'जैव उर्वरक', 'ಜೈವಿಕ ಗೊಬ್ಬರ');
                                  
                                  const dose = firstRec.dose_t_ha < 0.01 ? '80 ml/acre' : `${(Math.round((firstRec.dose_t_ha / 2.47105) * 10) / 10).toFixed(1)} t/acre`;
                                  return `${loc('Organic Alt:', 'जैविक विकल्प:', 'ಸಾವಯವ ಪರ್ಯಾಯ:')} ${name} (${dose})`;
                                }
                                return loc('Organic Alt: Vermicompost 200 kg/acre', 'जैविक विकल्प: वर्मीकम्पोस्ट 200 किग्रा/एकड़', 'ಜೈವಿಕ: ವರ್ಮಿಕಂಪೋಸ್ಟ್ ೨೦೦ ಕೆಜಿ/ಎಕರೆ');
                              })()}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">{loc('No fertilizer due today', 'आज कोई उर्वरक नहीं', 'ಇಂದು ರಸಗೊಬ್ಬರ ಇಲ್ಲ')}</p>
                        )}
                        <button onClick={() => setActiveTab('fertilizer')} className="w-full py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-bold hover:bg-amber-500/20 transition-all cursor-pointer">{loc('Full Schedule →', 'पूरा शेड्यूल →', 'ಪೂರ್ಣ ವೇಳಾಪಟ್ಟಿ →')}</button>
                      </div>

                      {/* SECTION 6 — DISEASE WATCH SUMMARY */}
                      <div className="rounded-2xl border border-border bg-card shadow-sm p-4 space-y-3">
                        <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                          <Bug className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                          <span className="text-[10px] font-black uppercase tracking-wider">{loc('Disease Watch', 'रोग निदान', 'ರೋಗ ನಿಗಾ')}</span>
                          <span className={`ml-auto px-2 py-0.5 rounded border text-[9px] font-black ${riskColor(diseaseRisk)}`}>{diseaseRisk}</span>
                        </div>
                        <div className="space-y-1.5">
                          {diseaseList.slice(0, 2).map((d: any, i: number) => (
                            <div key={i} className="flex items-center gap-2">
                              <span className="text-xs">🍂</span>
                              <p className="text-[11px] font-bold text-foreground">{d.name}</p>
                              <span className="ml-auto text-[10px] text-muted-foreground">{d.probability}</span>
                            </div>
                          ))}
                        </div>
                        <div className="p-2 rounded-lg bg-background border border-border text-[10px] font-bold text-foreground">🧴 {loc('Apply Neem Oil (1500ppm) preventively', 'नीम ऑयल (1500ppm) का रोकथाम छिड़काव करें', 'ನೇಮ ಎಣ್ಣೆ (1500ppm) ತಡೆಯಾಗಿ ಸಿಂಪಡಿಸಿ')}</div>
                        <button onClick={() => setActiveTab('disease')} className="w-full py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400 text-[10px] font-bold hover:bg-rose-500/20 transition-all cursor-pointer">{loc('Disease Center →', 'रोग केंद्र →', 'ರೋಗ ಕೇಂದ್ರ →')}</button>
                      </div>

                      {/* SECTION 7 — CROP ECONOMICS */}
                      <div className="rounded-2xl border border-border bg-card shadow-sm p-4 space-y-3">
                        <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                          <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-[10px] font-black uppercase tracking-wider">{loc('Economics Forecast', 'आर्थिक पूर्वानुमान', 'ಆರ್ಥಿಕ ಮುನ್ಸೂಚನೆ')}</span>
                        </div>
                        <div className="space-y-2 text-[11px]">
                          <div className="flex justify-between"><span className="text-muted-foreground">{loc('Investment So Far', 'अब तक लागत', 'ಇದುವರೆಗೆ ಹೂಡಿಕೆ')}</span><span className="font-black text-foreground">₹{Math.round(totalCost * completionPct / 100).toLocaleString('en-IN')}</span></div>
                          <div className="flex justify-between"><span className="text-muted-foreground">{loc('Expected Total Cost', 'अनुमानित कुल लागत', 'ನಿರೀಕ್ಷಿತ ಒಟ್ಟು ವೆಚ್ಚ')}</span><span className="font-black text-foreground">₹{totalCost.toLocaleString('en-IN')}</span></div>
                          <div className="flex justify-between"><span className="text-muted-foreground">{loc('Projected Revenue', 'अनुमानित राजस्व', 'ನಿರೀಕ್ಷಿತ ಆದಾಯ')}</span><span className="font-black text-emerald-600 dark:text-emerald-400">₹{revenue.toLocaleString('en-IN')}</span></div>
                          <div className="flex justify-between border-t border-border/40 pt-1.5"><span className="font-black text-muted-foreground">{loc('Net Profit', 'शुद्ध लाभ', 'ನಿವ್ವಳ ಲಾಭ')}</span><span className="font-black text-emerald-700 dark:text-emerald-400 text-base">₹{baseProfit.toLocaleString('en-IN')}</span></div>
                        </div>
                        {/* Profit progress meter */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-bold text-muted-foreground"><span>{loc('Profit Progress', 'लाभ प्रगति', 'ಲಾಭ ಪ್ರಗತಿ')}</span><span>{completionPct}%</span></div>
                          <div className="h-3 rounded-full bg-secondary overflow-hidden relative">
                            <motion.div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full" animate={{ width: `${completionPct}%` }} transition={{ duration: 0.6 }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 8 — AI FARM COACH */}
                    <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-blue-500/15 flex items-center justify-center"><Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" /></div>
                        <div>
                          <p className="text-xs font-black text-blue-700 dark:text-blue-400">{loc('🤖 AI Farm Coach', '🤖 AI कृषि प्रशिक्षक', '🤖 AI ಕೃಷಿ ತರಬೇತಿದಾರ')}</p>
                          <p className="text-[10px] text-muted-foreground">{loc('Personalized daily guidance', 'व्यक्तिगत दैनिक मार्गदर्शन', 'ವೈಯಕ್ತಿಕ ದೈನಿಕ ಮಾರ್ಗದರ್ಶನ')}</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {[
                          { icon: '⛅', text: `${loc('Weather', 'मौसम', 'ಹವಾಮಾನ')}: ${intel.weather_result?.recommendation || loc('Conditions are favorable. Continue planned activities.', 'परिस्थितियाँ अनुकूल हैं। नियोजित गतिविधियाँ जारी रखें।', 'ಪರಿಸ್ಥಿತಿಗಳು ಅನುಕೂಲಕರ. ಯೋಜಿತ ಚಟುವಟಿಕೆ ಮುಂದುವರಿಸಿ.')}` },
                          { icon: '💧', text: `${loc('Irrigation', 'सिंचाई', 'ನೀರಾವರಿ')}: ${intel.irrigation_result?.recommendation || loc(`Irrigate every ${irrigationFreq} days at this stage.`, `इस चरण में हर ${irrigationFreq} दिन में सिंचाई करें।`, `ಈ ಹಂತದಲ್ಲಿ ಪ್ರತಿ ${irrigationFreq} ದಿನಗಳಿಗೊಮ್ಮೆ ನೀರು ನೀಡಿ.`)}` },
                          { icon: '🐛', text: `${loc('Disease', 'रोग', 'ರೋಗ')}: ${loc(`Disease risk is ${diseaseRisk}. Scout leaves twice a week.`, `रोग जोखिम ${diseaseRisk} है। सप्ताह में दो बार पत्तियों की जाँच करें।`, `ರೋಗ ಅಪಾಯ ${diseaseRisk}. ವಾರಕ್ಕೆ ಎರಡು ಬಾರಿ ಎಲೆ ಪರೀಕ್ಷಿಸಿ.`)}` },
                          { icon: '📊', text: `${loc('Market', 'बाजार', 'ಮಾರುಕಟ್ಟೆ')}: ${intel.market_result?.recommendation || loc(`Market demand for ${cropDisplay} is rising. Track APMC mandi rates.`, `${cropDisplay} की बाजार मांग बढ़ रही है। APMC मंडी दर ट्रैक करें।`, `${cropDisplay} ಮಾರುಕಟ್ಟೆ ಬೇಡಿಕೆ ಹೆಚ್ಚುತ್ತಿದೆ. APMC ದರ ಗಮನಿಸಿ.`)}` },
                        ].map((item, i) => (
                          <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-background/60 border border-border/40">
                            <span className="text-sm shrink-0">{item.icon}</span>
                            <p className="text-[11px] font-semibold text-foreground leading-snug">{item.text}</p>
                          </div>
                        ))}
                        {advisoryPoints.slice(0, 1).map((point: any, i: number) => (
                          <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/15">
                            <span className="text-sm shrink-0">🤖</span>
                            <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 leading-snug">{point?.recommendation || point?.text || String(point)}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SECTION 9 — FARM STORY ⭐ */}
                    <FarmStory
                      intel={intel}
                      selectedCrop={selectedCrop}
                      currentDay={currentDay}
                      duration={duration}
                      language={language}
                    />

                    {/* SECTION 10 — FARM DIGITAL TWIN ⭐ */}
                    <FarmDigitalTwin
                      intel={intel}
                      currentDay={currentDay}
                      duration={duration}
                      language={language}
                    />

                    {/* SECTION 11 — TODAY'S LEARNING ⭐ */}
                    <TodaysLearning
                      currentDay={currentDay}
                      duration={duration}
                      language={language}
                    />

                    {/* SECTION 12 — Intelligence shortcut */}
                    <button
                      onClick={() => setActiveTab('intelligence')}
                      className="w-full p-4 rounded-2xl border-2 border-indigo-500/30 bg-indigo-500/5 hover:bg-indigo-500/10 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🧠</span>
                        <div className="text-left">
                          <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{loc('Intelligence Behind Decisions ⭐', 'निर्णय के पीछे की बुद्धिमत्ता ⭐', 'ನಿರ್ಧಾರದ ಹಿಂದಿನ ಬುದ್ಧಿಮತ್ತೆ ⭐')}</p>
                          <p className="text-[10px] text-muted-foreground">{loc('Why this crop? Module health scores. Reasoning chain. Market strategy.', 'यह फसल क्यों? मॉड्यूल स्कोर। तर्क श्रृंखला। बाजार रणनीति।', 'ಈ ಬೆಳೆ ಏಕೆ? ಮಾಡ್ಯೂಲ್ ಸ್ಕೋರ್. ತರ್ಕ ಸರಪಣಿ. ಮಾರುಕಟ್ಟೆ ತಂತ್ರ.')}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB 2 — CROP LIFECYCLE
                ═══════════════════════════════════════ */}
                {activeTab === 'lifecycle' && (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm">
                      <h3 className="text-sm font-black text-foreground mb-1 flex items-center gap-2"><Sprout className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />{loc('Interactive Season Timeline', 'इंटरएक्टिव मौसम समयरेखा', 'ಸಂವಾದಾತ್ಮಕ ಋತು ಸಮಯರೇಖೆ')}</h3>
                      <p className="text-[11px] text-muted-foreground mb-4">{loc('Click any stage to expand full details — weather, fertilizer, irrigation, disease, yield, market.', 'किसी भी चरण पर क्लिक करें — मौसम, उर्वरक, सिंचाई, रोग, उपज, बाजार विवरण देखें।', 'ಯಾವುದೇ ಹಂತ ಕ್ಲಿಕ್ ಮಾಡಿ — ಹವಾಮಾನ, ರಸಗೊಬ್ಬರ, ನೀರಾವರಿ, ರೋಗ, ಇಳುವರಿ, ಮಾರುಕಟ್ಟೆ.')}</p>

                      <div className="space-y-3">
                        {LIFECYCLE_STAGES.map((s, i) => {
                          const isCurrent = i === activeStageIdx;
                          const isExpanded = expandedLifecycleStage === i;
                          const stageDetails = [
                            { icon: '⛅', title: loc('Weather Impact', 'मौसम प्रभाव', 'ಹವಾಮಾನ ಪ್ರಭಾವ'), body: i === 0 ? loc('Warm soil temps (20-28°C) help mineralize nutrients.', '20-28°C मिट्टी तापमान पोषक तत्व उपलब्धता बढ़ाता है।', '20-28°C ಮಣ್ಣಿನ ಉಷ್ಣತೆ ಪೋಷಕಾಂಶ ಸಿಗುವಿಕೆ ಹೆಚ್ಚಿಸುತ್ತದೆ.') : i === 3 ? loc('Heat stress >38°C damages pollen viability.', '38°C+ ताप पराग कणों को नुकसान पहुँचाता है।', '38°C+ ಶಾಖ ಪರಾಗವನ್ನು ನಾಶ ಮಾಡುತ್ತದೆ.') : intel.weather_result?.recommendation || loc('Monitor weather conditions regularly.', 'नियमित रूप से मौसम की निगरानी करें।', 'ನಿಯಮಿತವಾಗಿ ಹವಾಮಾನ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ.') },
                            { icon: '🧪', title: loc('Fertilizer Requirement', 'उर्वरक आवश्यकता', 'ರಸಗೊಬ್ಬರ ಅಗತ್ಯ'), body: i <= 4 ? getStageFertilizerAdvisory(i) : loc('No fertilizer at this stage.', 'इस चरण में कोई उर्वरक नहीं।', 'ಈ ಹಂತದಲ್ಲಿ ರಸಗೊಬ್ಬರ ಬೇಡ.') },
                            { icon: '💧', title: loc('Water Requirement', 'पानी की जरूरत', 'ನೀರಿನ ಅಗತ್ಯ'), body: i >= 5 ? loc('Stop irrigation. Dry field for harvest.', 'सिंचाई बंद करें। कटाई के लिए खेत सुखाएं।', 'ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ. ಕಟಾವಿಗೆ ಹೊಲ ಒಣಗಿಸಿ.') : `${loc('Every', 'प्रत्येक', 'ಪ್ರತಿ')} ${irrigationFreq} ${loc('days', 'दिन', 'ದಿನ')}` },
                            { icon: '🐛', title: loc('Disease Monitoring', 'रोग निगरानी', 'ರೋಗ ಮೇಲ್ವಿಚಾರಣೆ'), body: `${loc('Risk Level', 'जोखिम स्तर', 'ಅಪಾಯ ಮಟ್ಟ')}: ${i < 2 ? 'Low' : i < 5 ? 'Moderate' : 'Low'}. ${diseaseList[0]?.name || 'Leaf Spot'} — ${loc('scout twice weekly', 'सप्ताह में दो बार जाँच', 'ವಾರಕ್ಕೆ ಎರಡು ಬಾರಿ ಪರೀಕ್ಷಿಸಿ')}` },
                            { icon: '📈', title: loc('Yield Contribution', 'उपज योगदान', 'ಇಳುವರಿ ಕೊಡುಗೆ'), body: `~${[5,10,25,20,25,10,5][i]}% ${loc('of final yield built at this stage.', 'इस चरण में कुल उपज का निर्माण।', 'ಈ ಹಂತದಲ್ಲಿ ಒಟ್ಟು ಇಳುವರಿಯ ನಿರ್ಮಾಣ.')}` },
                            { icon: '📊', title: loc('Market Note', 'बाजार नोट', 'ಮಾರುಕಟ್ಟೆ ಟಿಪ್ಪಣಿ'), body: i === 6 ? `${loc('Target price', 'लक्ष्य मूल्य', 'ಗುರಿ ಬೆಲೆ')}: ₹${(intel.market_result?.market_price || 2000).toLocaleString('en-IN')}/q. ${loc('Check APMC before selling.', 'बेचने से पहले APMC जाँचें।', 'ಮಾರಾಟ ಮಾಡುವ ಮೊದಲು APMC ಪರಿಶೀಲಿಸಿ.')}` : intel.market_result?.recommendation || loc('Monitor APMC mandi rates.', 'APMC मंडी दर देखें।', 'APMC ದರ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ.') },
                          ];

                          return (
                            <div key={i} className={`rounded-2xl border transition-all ${isCurrent ? 'border-emerald-500/50 shadow-md' : 'border-border/50'}`}>
                              <button onClick={() => setExpandedLifecycleStage(isExpanded ? null : i)} className="w-full flex items-center gap-4 p-4 cursor-pointer text-left">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${isCurrent ? 'bg-emerald-500/20 ring-2 ring-emerald-500/50' : s.done ? 'bg-emerald-500/10' : 'bg-secondary'}`}>{s.emoji}</div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-black text-foreground">{s.label}</p>
                                    {s.done && !isCurrent && <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                                    {isCurrent && <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-[9px] font-black text-emerald-700 dark:text-emerald-400 font-serif font-black">{loc('ACTIVE STAGE', 'सक्रिय चरण', 'ಸಕ್ರಿಯ ಹಂತ')}</span>}
                                  </div>
                                  <p className="text-[10px] text-muted-foreground mt-0.5 font-medium">{loc('Stage Day', 'चरण दिन', 'ಹಂತ ದಿನ')}: {s.day}</p>
                                </div>
                                <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                              </button>

                              <AnimatePresence>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="overflow-hidden border-t border-border/40"
                                  >
                                    <div className="p-4 bg-secondary/30 grid grid-cols-2 md:grid-cols-3 gap-3.5">
                                      {stageDetails.map((det, di) => (
                                        <div key={di} className="p-3 rounded-xl bg-background/50 border border-border/40">
                                          <div className="flex items-center gap-1.5 mb-1.5">
                                            <span className="text-sm">{det.icon}</span>
                                            <p className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">{det.title}</p>
                                          </div>
                                          <p className="text-[11px] leading-relaxed font-bold text-foreground">{det.body}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB 3 — FERTILIZER CENTER
                ═══════════════════════════════════════ */}
                {activeTab === 'fertilizer' && (
                  <div className="space-y-5">
                    {/* REDESIGNED: Smart Nutrient Management */}
                    {(() => {
                      const costTrad = urea > 0 || dap > 0 || mop > 0 ? Math.round((urea * 8.5) + (dap * 32) + (mop * 22)) : 7500;
                      const costSust = urea > 0 || dap > 0 || mop > 0 ? Math.round((urea * 0.6 * 8.5) + (dap * 0.7 * 32) + (mop * 0.8 * 22) + (isLegume ? 1000 : 2500)) : 6300;
                      const costSaved = costTrad - costSust;
                      const reductionPercent = urea + dap + mop > 0 
                        ? Math.round(((urea + dap + mop) - (urea * 0.6 + dap * 0.7 + mop * 0.8)) / (urea + dap + mop) * 100) 
                        : 42;

                      return (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-sm font-black uppercase tracking-wider text-foreground">{loc('🌱 Smart Nutrient Management', '🌱 स्मार्ट पोषक तत्व प्रबंधन', '🌱 ಸ್ಮಾರ್ಟ್ ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆ')}</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            
                            {/* Option A — Traditional Chemical Plan */}
                            <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                              <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                <span className="text-xs font-black uppercase text-muted-foreground">{loc('Option A — Traditional Chemical Plan', 'विकल्प ए — पारंपरिक रासायनिक योजना', 'ಆಯ್ಕೆ ಎ — ಸಾಂಪ್ರದಾಯಿಕ ರಾಸಾಯನಿಕ ಯೋಜನೆ')}</span>
                                <span className="px-2 py-0.5 rounded bg-muted text-[9px] font-bold text-muted-foreground">{loc('HIGH CHEMICAL', 'उच्च रासायनिक', 'ಹೆಚ್ಚು ರಾಸಾಯನಿಕ')}</span>
                              </div>
                              <div className="space-y-2 text-xs font-bold text-foreground">
                                <div className="flex justify-between"><span>Urea (46-0-0)</span><span className="font-mono">{urea > 0 ? `${Math.round(urea / 2.47105)} kg/acre` : '—'}</span></div>
                                <div className="flex justify-between"><span>DAP (18-46-0)</span><span className="font-mono">{dap > 0 ? `${Math.round(dap / 2.47105)} kg/acre` : '—'}</span></div>
                                <div className="flex justify-between"><span>MOP (0-0-60)</span><span className="font-mono">{mop > 0 ? `${Math.round(mop / 2.47105)} kg/acre` : '—'}</span></div>
                                <div className="flex justify-between border-t border-border/40 pt-2 text-rose-600 dark:text-rose-400">
                                  <span>Estimated Cost</span>
                                  <span className="font-mono text-sm font-black">₹{costTrad.toLocaleString('en-IN')}</span>
                                </div>
                              </div>
                            </div>

                            {/* Option B — Sustainable Plan */}
                            <div className="p-5 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/[0.03] shadow-md space-y-4 relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl" />
                              <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2">
                                <span className="text-xs font-black uppercase text-emerald-700 dark:text-emerald-400">{loc('Option B — Sustainable Plan', 'विकल्प बी — सतत योजना', 'ಆಯ್ಕೆ ಬಿ — ಸುಸ್ಥಿರ ಯೋಜನೆ')}</span>
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-[9px] font-black text-emerald-700 dark:text-emerald-400">{loc('ECO-RECOMMENDED', 'पारिस्थितिक अनुशंसित', 'ಪರಿಸರ ಶಿಫಾರಸು')}</span>
                              </div>
                              <div className="space-y-2 text-xs font-bold text-foreground">
                                <div className="flex justify-between"><span>Urea (46-0-0)</span><span className="font-mono text-emerald-600">{urea > 0 ? `${Math.round((urea * 0.6) / 2.47105)} kg/acre` : '—'}</span></div>
                                <div className="flex justify-between"><span>DAP (18-46-0)</span><span className="font-mono text-emerald-600">{dap > 0 ? `${Math.round((dap * 0.7) / 2.47105)} kg/acre` : '—'}</span></div>
                                <div className="flex justify-between"><span>MOP (0-0-60)</span><span className="font-mono text-emerald-600">{mop > 0 ? `${Math.round((mop * 0.8) / 2.47105)} kg/acre` : '—'}</span></div>
                                <div className="flex justify-between"><span>Vermicompost</span><span className="font-mono text-emerald-600">{isLegume ? '200 kg/acre' : '0.8 tons/acre'}</span></div>
                                <div className="flex justify-between text-muted-foreground font-semibold text-[10px]">
                                  <span>Biofertilizer</span>
                                  <span>{isLegume ? 'Rhizobium coating' : 'Azotobacter & PSB'}</span>
                                </div>
                                <div className="flex justify-between border-t border-emerald-500/10 pt-2 text-emerald-700 dark:text-emerald-400">
                                  <span>Estimated Cost</span>
                                  <span className="font-mono text-sm font-black">₹{costSust.toLocaleString('en-IN')}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Sustainability Comparison Banner */}
                          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex flex-wrap justify-between items-center gap-3">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">🏆</span>
                              <div>
                                <p className="text-xs font-black text-emerald-800 dark:text-emerald-300">{loc('FertiOpt AI Plan Savings & Impact', 'FertiOpt AI योजना की बचत और प्रभाव', 'ಫರ್ಟಿಆಪ್ಟ್ ಎಐ ಯೋಜನೆ ಉಳಿತಾಯ ಮತ್ತು ಪ್ರಭಾವ')}</p>
                                <p className="text-[10px] text-emerald-700/80 dark:text-emerald-400/80">{loc('Balanced organic-chemical nutrient combination', 'संतुलित जैविक-रासायनिक पोषक तत्व संयोजन', 'ಸಮತೋಲಿತ ಸಾವಯವ-ರಾಸಾಯನಿಕ ಪೋಷಕಾಂಶಗಳ ಸಂಯೋಜನೆ')}</p>
                              </div>
                            </div>
                            <div className="flex gap-4 text-center">
                              <div className="px-3 py-1.5 rounded-lg bg-background border border-emerald-500/20">
                                <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Chem Reduction', 'रसायन कमी', 'ರಾಸಾಯನಿಕ ಕಡಿತ')}</span>
                                <span className="text-xs font-black text-rose-600 dark:text-rose-400 font-mono">↓ {reductionPercent}%</span>
                              </div>
                              <div className="px-3 py-1.5 rounded-lg bg-background border border-emerald-500/20">
                                <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Cost Saved', 'बचत', 'ವೆಚ್ಚ ಉಳಿತಾಯ')}</span>
                                <span className="text-xs font-black text-emerald-600 font-mono">₹{costSaved.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="px-3 py-1.5 rounded-lg bg-background border border-emerald-500/20">
                                <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Expected Yield', 'अपेक्षित उपज', 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ')}</span>
                                <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">Maintained ✓</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                      {urea > 0 && (
                        <WhyCard
                          title={loc('Nitrogen Fertilizer', 'नाइट्रोजन उर्वरक', 'ಸಾರಜನಕ ರಸಗೊಬ್ಬರ')}
                          recommendation={`Urea (46-0-0) — ${Math.round((urea * 0.5) / 2.47105)} kg/acre (Top dressing)`}
                          reasons={[
                            { icon: '🍃', text: loc('Nitrogen promotes leafy vegetative growth and shoot elongation', 'नाइट्रोजन पत्तेदार वानस्पतिक विकास को बढ़ावा देता है', 'ಸಾರಜನಕ ಸೊಂಪಾದ ಎಲೆಗಳ ಬೆಳವಣಿಗೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ') },
                            { icon: '🌤️', text: intel.weather_result?.recommendation || loc(`Weather is suitable — ${intel.weather_result?.temperature ?? 28}°C and adequate humidity`, `मौसम उचित — ${intel.weather_result?.temperature ?? 28}°C और पर्याप्त आर्द्रता`, `ಹವಾಮಾನ ಅಂಗೀಕರಿಸಲು ಸೂಕ್ತ — ${intel.weather_result?.temperature ?? 28}°C और ಸಾಕಷ್ಟು ಆರ್ದ್ರತೆ`) },
                          ]}
                          benefit={loc('+12% Yield Improvement', '+12% उपज सुधार', '+12% ಇಳುವರಿ ಸುಧಾರಣೆ')}
                          benefitDetail={loc('Nitrogen drives chlorophyll production → more photosynthesis → better yield', 'नाइट्रोजन क्लोरोफिल उत्पादन बढ़ाता है → अधिक प्रकाश संश्लेषण → बेहतर उपज', 'ಸಾರಜನಕ ಕ್ಲೋರೋಫಿಲ್ ಉತ್ಪಾದನೆ ಹೆಚ್ಚಿಸುತ್ತದೆ → ಹೆಚ್ಚಿನ ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ')}
                          riskIfIgnored={loc('Yield may decrease by 8-12%. Yellow leaves, stunted growth, thin stems likely within 10 days.', 'उपज 8-12% कम हो सकती है। 10 दिन में पीली पत्तियां, रुका हुआ विकास।', 'ಇಳುವರಿ 8-12% ಕಡಿಮೆಯಾಗಬಹುದು. 10 ದಿನದಲ್ಲಿ ಹಳದಿ ಎಲೆ, ಬೆಳವಣಿಗೆ ನಿಲ್ಲುತ್ತದೆ.')}
                          accentColor="amber"
                        />
                      )}
                      {dap > 0 && (
                        <WhyCard
                          title={loc('Phosphorus Fertilizer', 'फास्फोरस उर्वरक', 'ರಂಜಕ ರಸಗೊಬ್ಬರ')}
                          recommendation={`DAP (18-46-0) — ${Math.round(dap / 2.47105)} kg/acre (Basal dose)`}
                          reasons={[
                            { icon: '🌱', text: loc('Root system needs phosphorus to develop properly in early stages', 'प्रारंभिक अवस्था में जड़ प्रणाली को फास्फोरस चाहिए', 'ಆರಂಭದ ಹಂತದಲ್ಲಿ ಬೇರು ವ್ಯವಸ್ಥೆಗೆ ರಂಜಕ ಅಗತ್ಯ') },
                            { icon: '🔋', text: loc('Phosphorus is immobile in soil — must be applied before sowing', 'फास्फोरस मिट्टी में स्थिर — बुआई से पहले डालना जरूरी', 'ರಂಜಕ ಮಣ್ಣಿನಲ್ಲಿ ನಿಶ್ಚಲ — ಬಿತ್ತನೆ ಮೊದಲು ಕೊಡಬೇಕು') },
                          ]}
                          benefit={loc('+10% Root Development & Crop Stand', '+10% जड़ विकास और फसल प्रतिष्ठान', '+10% ಬೇರು ಬೆಳವಣಿಗೆ')}
                          riskIfIgnored={loc('Poor root system leads to drought sensitivity and reduced uptake of all nutrients.', 'कमजोर जड़ें सूखा संवेदनशीलता और पोषण अवशोषण कम करती हैं।', 'ದುರ್ಬಲ ಬೇರು ಬರ ಸಂವೇದನಶೀಲತೆ ಮತ್ತು ಎಲ್ಲ ಪೋಷಕ ಹೀರುವಿಕೆ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.')}
                          accentColor="emerald"
                        />
                      )}
                      {mop > 0 && (
                        <WhyCard
                          title={loc('Potassium Fertilizer', 'पोटेशियम उर्वरक', 'ಪೋಟ್ಯಾಸಿಯಮ್ ರಸಗೊಬ್ಬರ')}
                          recommendation={`MOP (0-0-60) — ${Math.round(mop / 2.47105)} kg/acre (Flowering stage)`}
                          reasons={[
                            { icon: '🌸', text: loc('Potassium regulates stomata and boosts pollination success at flowering', 'पोटेशियम रंध्र नियंत्रित करता है और फूल में परागण सफलता बढ़ाता है', 'ಪೋಟ್ಯಾಸಿಯಮ್ ರಂಧ್ರ ನಿಯಂತ್ರಿಸಿ ಹೂಬಿಡುವ ಸಮಯ ಪರಾಗ ಯಶಸ್ಸು ಹೆಚ್ಚಿಸುತ್ತದೆ') },
                            { icon: '🌾', text: loc('Directly impacts grain number per plant — most critical yield factor', 'प्रति पौधे अनाज संख्या पर सीधा प्रभाव — सबसे महत्वपूर्ण उपज कारक', 'ಪ್ರತಿ ಸಸ್ಯ ಕಾಳು ಸಂಖ್ಯೆ ನೇರ ಪ್ರಭಾವ — ಅತಿ ಮುಖ್ಯ ಇಳುವರಿ ಅಂಶ') },
                          ]}
                          benefit={loc('+6% Grain Grade & +8% Grain Set', '+6% दाना गुणवत्ता और +8% दाना स्थापना', '+6% ಕಾಳಿನ ಗ್ರೇಡ್ & +8% ಕಾಳು ಸ್ಥಾಪನೆ')}
                          riskIfIgnored={loc('Hollow grain syndrome — husks form but grain is empty. 15-20% yield loss likely.', 'खोखले दाने की समस्या — भूसी बनती है पर दाना खाली। 15-20% उपज नुकसान।', 'ಟೊಳ್ಳು ಕಾಳು ಸಮಸ್ಯೆ — ಹೊಟ್ಟು ಬರುತ್ತದೆ ಆದರೆ ಕಾಳು ಖಾಲಿ. 15-20% ಇಳುವರಿ ನಷ್ಟ.')}
                          accentColor="purple"
                        />
                      )}
                    

                    {/* Today's recommendation — flagship card */}
                    <div className="relative overflow-hidden rounded-3xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/8 via-background to-background shadow-xl p-6">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl" />
                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-2">
                          <FlaskConical className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                          <span className="text-sm font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">{loc('⭐ Full Dose Summary', '⭐ पूर्ण खुराक सारांश', '⭐ ಪೂರ್ಣ ಪ್ರಮಾಣ ಸಾರಾಂಶ')}</span>
                          <span className={`ml-auto px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase ${riskColor(priorityTask.risk)}`}>{loc(`Apply within ${priorityTask.dueIn} days`, `${priorityTask.dueIn} दिन में डालें`, `${priorityTask.dueIn} ದಿನದೊಳಗೆ ನೀಡಿ`)}</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[
                            { name: 'Urea (46-0-0)', dose: urea > 0 ? `${Math.round((urea * 0.5) / 2.47105)} kg/acre` : '—', reason: loc('Nitrogen for vegetative growth', 'वानस्पतिक वृद्धि के लिए नाइट्रोजन', 'ಸಸ್ಯ ಬೆಳವಣಿಗೆಗೆ ಸಾರಜನಕ'), benefit: '+8% Yield', cost: `₹${Math.round(((urea * 0.5) * 5.5) / 2.47105)}/acre` },
                            { name: 'DAP (18-46-0)', dose: dap > 0 ? `${Math.round(dap / 2.47105)} kg/acre` : '—', reason: loc('Phosphorus for root development', 'जड़ विकास के लिए फास्फोरस', 'ಬೇರು ಬೆಳವಣಿಗೆಗೆ ರಂಜಕ'), benefit: '+10% Roots', cost: `₹${Math.round((dap * 27) / 2.47105)}/acre` },
                            { name: 'MOP (0-0-60)', dose: mop > 0 ? `${Math.round(mop / 2.47105)} kg/acre` : '—', reason: loc('Potassium for grain quality', 'दाने की गुणवत्ता के लिए पोटेशियम', 'ಕಾಳಿನ ಗುಣಮಟ್ಟಕ್ಕೆ ಪೋಟ್ಯಾಸಿಯಮ್'), benefit: '+6% Grade', cost: `₹${Math.round((mop * 18) / 2.47105)}/acre` },
                          ].map((f, i) => (
                            <div key={i} className="p-4 rounded-2xl bg-background border border-amber-500/20 space-y-2">
                              <p className="text-xs font-black text-foreground">{f.name}</p>
                              <p className="text-2xl font-black text-amber-700 dark:text-amber-400">{f.dose}</p>
                              <p className="text-[10px] text-muted-foreground">{f.reason}</p>
                              <div className="flex justify-between text-[10px] font-bold">
                                <span className="text-emerald-600 dark:text-emerald-400">{f.benefit}</span>
                                <span className="text-muted-foreground">{f.cost}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* DAS Application Schedule */}
                    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-2"><Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />{loc('DAS Application Schedule', 'DAS आवेदन अनुसूची', 'DAS ಅನ್ವಯ ವೇಳಾಪಟ್ಟಿ')}</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px]">
                          <thead><tr className="border-b border-border">{['DAS', loc('Stage', 'चरण', 'ಹಂತ'), loc('Fertilizer', 'उर्वरक', 'ರಸಗೊಬ್ಬರ'), loc('Dose', 'खुराक', 'ಮೋತ್ರ'), loc('Method', 'विधि', 'ವಿಧಾನ'), loc('Status', 'स्थिति', 'ಸ್ಥಿತಿ')].map(h => <th key={h} className="text-left p-2.5 text-[9px] font-black uppercase text-muted-foreground">{h}</th>)}</tr></thead>
                          <tbody className="divide-y divide-border/40">
                            {(() => {
                              const schedule = intel.fertilizer_result?.precision_schedule || {};
                              const rows = Object.entries(schedule).map(([stageName, stageData]: [string, any]) => {
                                const das = typeof stageData.days_after_sowing === 'number' ? stageData.days_after_sowing : 0;
                                const ferts = [];
                                const doses = [];
                                if (stageData.urea_kg_ha > 0) {
                                  ferts.push('Urea');
                                  doses.push(`${Math.round(stageData.urea_kg_ha / 2.47105)} kg/acre`);
                                }
                                if (stageData.dap_ssp_kg_ha > 0) {
                                  ferts.push(intel.fertilizer_result?.recommended_p_source || 'DAP');
                                  doses.push(`${Math.round(stageData.dap_ssp_kg_ha / 2.47105)} kg/acre`);
                                }
                                if (stageData.mop_kg_ha > 0) {
                                  ferts.push('MOP');
                                  doses.push(`${Math.round(stageData.mop_kg_ha / 2.47105)} kg/acre`);
                                }
                                return {
                                  das,
                                  stage: stageName.split(' (')[0],
                                  fert: ferts.join(' + ') || loc('None', 'कोई नहीं', 'ಯಾವುದೂ ಇಲ್ಲ'),
                                  dose: doses.join(' + ') || '—',
                                  method: stageData.application_note || loc('Soil Placement', 'मिट्टी अनुप्रयोग', 'ಮಣ್ಣಿಗೆ ಹಾಕುವುದು'),
                                  done: currentDay > das
                                };
                              });
                              rows.sort((a, b) => a.das - b.das);
                              return rows.map((row, i) => (
                                <tr key={i} className={`${row.das <= currentDay ? 'bg-emerald-500/5' : ''}`}>
                                  <td className="p-2.5 font-mono font-black text-foreground">{row.das}</td>
                                  <td className="p-2.5 text-muted-foreground">{row.stage}</td>
                                  <td className="p-2.5 font-bold text-foreground">{row.fert}</td>
                                  <td className="p-2.5 font-mono text-amber-700 dark:text-amber-400">{row.dose}</td>
                                  <td className="p-2.5 text-muted-foreground text-[10px]">{row.method}</td>
                                  <td className="p-2.5">
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-black ${row.done ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : row.das <= currentDay + 7 ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400' : 'bg-secondary text-muted-foreground'}`}>
                                      {row.done ? '✓ Done' : row.das <= currentDay + 7 ? 'Due Soon' : 'Upcoming'}
                                    </span>
                                  </td>
                                </tr>
                              ));
                            })()}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Soil Health Monitor */}
                    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        {loc('🧪 Soil Health Monitor', '🧪 मृदा स्वास्थ्य मॉनिटर', '🧪 ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಮಾನಿಟರ್')}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="p-4 rounded-xl bg-background border border-border text-center">
                          <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Organic Carbon', 'कार्बनिक कार्बन', 'ಸಾವಯವ ಇಂಗಾಲ')}</span>
                          <span className="text-sm font-black text-foreground mt-1.5 block">
                            {intel.soil_result?.organic_carbon_pct ? `${intel.soil_result.organic_carbon_pct}%` : '0.6%'}
                          </span>
                        </div>
                        <div className="p-4 rounded-xl bg-background border border-border text-center">
                          <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Nutrient Balance', 'पोषक तत्व संतुलन', 'ಪೋಷಕಾಂಶಗಳ ಸಮತೋಲನ')}</span>
                          <span className="text-sm font-black text-emerald-600 mt-1.5 block">
                            {intel.fertilizer_result?.Severity_Level === 'Optimal' ? loc('Balanced', 'संतुलित', 'ಸಮತೋಲಿತ') : loc('Imbalanced', 'असंतुलित', 'ಅಸಮತೋಲನ')}
                          </span>
                        </div>
                        <div className="p-4 rounded-xl bg-background border border-border text-center">
                          <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Soil Fertility', 'मिट्टी की उर्वरता', 'ಮಣ್ಣಿನ ಫಲವತ್ತತೆ')}</span>
                          <span className="text-sm font-black text-emerald-600 mt-1.5 block">
                            {intel.soil_result?.fertility_status || loc('Good', 'अच्छी', 'ಉತ್ತಮ')}
                          </span>
                        </div>
                        <div className="p-4 rounded-xl bg-background border border-border text-center">
                          <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Current Soil Health', 'वर्तमान मृदा स्वास्थ्य', 'ಪ್ರಸ್ತುತ ಮಣ್ಣಿನ ಆರೋಗ್ಯ')}</span>
                          <span className="text-sm font-black text-emerald-700 mt-1.5 block font-mono">
                            {intel.soil_result?.soil_health_score || 84} / 100
                          </span>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-muted/40 border border-border text-xs font-semibold space-y-2">
                        <span className="text-[10px] font-black uppercase text-muted-foreground tracking-wider block">{loc('Long-Term Projections', 'दीर्घकालिक अनुमान', 'ದೀರ್ಘಕಾಲದ ಮುನ್ಸೂಚನೆ')}</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex justify-between items-center py-1 border-b border-border/40">
                            <span className="text-muted-foreground font-medium">{loc('Projected After 3 Seasons:', '3 सीजन के बाद अनुमानित:', '೩ ಕೃಷಿ ಹಂತಗಳ ನಂತರ:')}</span>
                            <span className="font-bold text-foreground font-mono">90 / 100</span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-border/40">
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">{loc('If Chemical Usage Reduced:', 'यदि रासायनिक उपयोग कम किया गया:', 'ರಾಸಾಯನಿಕಗಳ ಬಳಕೆ ಕಡಿತಗೊಳಿಸಿದರೆ:')}</span>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400 font-mono">95 / 100</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Organic Alternatives */}
                    <div className="p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2"><Leaf className="w-4 h-4" />{loc('🌿 Organic Alternatives', '🌿 जैविक विकल्प', '🌿 ಸಾವಯವ ಪರ್ಯಾಯ')}</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {(() => {
                          const backendRecs = intel.fertilizer_result?.organic_recommendations || [];
                          const list = backendRecs.map((rec: any) => {
                            let name = rec.source;
                            let dose = `${(Math.round((rec.dose_t_ha / 2.47105) * 10) / 10).toFixed(1)} t/acre`;
                            let nutrient = rec.benefit;
                            let cost = `₹${Math.round((rec.dose_t_ha * 500 + 200) / 2.47105)}/acre`;
                            
                            if (rec.source === 'Compost') {
                              name = loc('Compost / Vermicompost', 'कम्पोस्ट / वर्मीकम्पोस्ट', 'ಕಾಂಪೋಸ್ಟ್ / ವರ್ಮಿಕಾಂಪೋಸ್ಟ್');
                              dose = `${(Math.round((rec.dose_t_ha / 2.47105) * 10) / 10).toFixed(1)} t/acre`;
                              nutrient = loc('1.5-2.0% Nitrogen + organic matter', '1.5-2.0% नाइट्रोजन + कार्बनिक पदार्थ', '೧.೫-೨.೦% ಸಾರಜನಕ + ಸಾವಯವ');
                              cost = `₹${Math.round((rec.dose_t_ha * 1500) / 2.47105).toLocaleString('en-IN')}/acre`;
                            } else if (rec.source === 'FYM') {
                              name = loc('Farmyard Manure (FYM)', 'गोबर की खाद (FYM)', 'ಸಗಣಿ ಗೊಬ್ಬರ (FYM)');
                              dose = `${(Math.round((rec.dose_t_ha / 2.47105) * 10) / 10).toFixed(1)} t/acre`;
                              nutrient = loc('0.5% NPK + improves soil texture', '0.5% एनपीके + मिट्टी की बनावट में सुधार', '೦.೫% ಎನ್‌ಪಿಕೆ + ಮಣ್ಣಿನ ವಿನ್ಯಾಸ ಸುಧಾರಣೆ');
                              cost = `₹${Math.round((rec.dose_t_ha * 800) / 2.47105).toLocaleString('en-IN')}/acre`;
                            } else if (rec.source.startsWith('Biofertilizer')) {
                              const type = rec.source.split('_')[1] || 'Rhizobium';
                              name = `${loc('Biofertilizer', 'जैव उर्वरक', 'ಜೈವಿಕ ಗೊಬ್ಬರ')} (${type})`;
                              dose = `80 ml / acre`;
                              nutrient = rec.benefit;
                              cost = `₹100/acre`;
                            }
                            return { name, dose, nutrient, cost, eco: '★★★★★' };
                          });
                          
                          if (list.length === 0) {
                            return [
                              { name: 'Vermicompost', dose: '200 kg/acre', nutrient: '1.5-2% N', cost: '₹500/acre', eco: '★★★★★' },
                              { name: 'FYM', dose: '2 t/acre', nutrient: '0.5% NPK', cost: '₹400/acre', eco: '★★★★☆' },
                              { name: 'Green Manure', dose: 'Sunhemp 10kg/acre', nutrient: '25-35 kg N/acre', cost: '₹160/acre', eco: '★★★★★' },
                              { name: 'Biofertilizer', dose: '80 ml/acre', nutrient: 'N-fixation', cost: '₹60/acre', eco: '★★★★★' },
                            ].map(o => ({ ...o, name: loc(o.name, o.name, o.name) }));
                          }
                          return list;
                        })().map((org: any, i: number) => (
                          <div key={i} className="p-3.5 rounded-xl bg-background border border-emerald-500/20 space-y-1.5">
                            <p className="text-xs font-black text-foreground">🌿 {org.name}</p>
                            <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">{org.dose}</p>
                            <p className="text-[10px] text-muted-foreground">{org.nutrient}</p>
                            <div className="flex justify-between text-[9px] font-bold">
                              <span className="text-emerald-600 dark:text-emerald-400">{org.cost}</span>
                              <span className="text-amber-500">{org.eco}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB 4 — IRRIGATION CENTER
                ═══════════════════════════════════════ */}
                {activeTab === 'irrigation' && (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl border border-blue-500/20 bg-blue-500/5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2">
                        <Droplets className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <span className="text-sm font-black text-foreground">{loc('Irrigation Intelligence Center', 'सिंचाई बुद्धिमत्ता केंद्र', 'ನೀರಾವರಿ ಬುದ್ಧಿಮತ್ತೆ ಕೇಂದ್ರ')}</span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {[
                          { label: loc('Irrigation Method', 'सिंचाई विधि', 'ನೀರಾವರಿ ವಿಧಾನ'), value: intel.irrigation_result?.irrigation_type || 'Drip/Furrow', icon: Droplets, color: 'text-blue-600 dark:text-blue-400' },
                          { label: loc('Frequency', 'आवृत्ति', 'ಆವರ್ತನ'), value: `Every ${irrigationFreq} days`, icon: Clock, color: 'text-cyan-600 dark:text-cyan-400' },
                          { label: loc('Water Required', 'पानी आवश्यक', 'ನೀರಿನ ಅವಶ್ಯಕತೆ'), value: `${intel.irrigation_result?.water_per_irrigation_mm || 40}mm/session`, icon: Droplet, color: 'text-blue-600 dark:text-blue-400' },
                          { label: loc('Season Total', 'मौसम कुल', 'ಋತು ಒಟ್ಟು'), value: `${intel.irrigation_result?.seasonal_water_mm || 350}mm`, icon: BarChart3, color: 'text-indigo-600 dark:text-indigo-400' },
                          { label: loc('Rainfall Offset', 'वर्षा ऑफसेट', 'ಮಳೆ ಸರಿದೂಗಿಸುವಿಕೆ'), value: `${intel.irrigation_result?.rainfall_mm || 200}mm`, icon: Cloud, color: 'text-sky-600 dark:text-sky-400' },
                          { label: loc('Water Stress Risk', 'जल तनाव जोखिम', 'ನೀರಿನ ಒತ್ತಡ ಅಪಾಯ'), value: intel.irrigation_result?.water_stress_risk || 'Low', icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400' },
                        ].map((item, i) => {
                          const Icon = item.icon;
                          return (
                            <div key={i} className="p-4 rounded-xl bg-background border border-blue-500/15">
                              <div className="flex items-center gap-1.5 mb-2"><Icon className={`w-3.5 h-3.5 ${item.color}`} /><p className="text-[9px] uppercase font-bold text-muted-foreground">{item.label}</p></div>
                              <p className={`text-sm font-black ${item.color}`}>{item.value}</p>
                            </div>
                          );
                        })}
                      </div>
                      {intel.irrigation_result?.recommendation && (
                        <div className="p-3.5 rounded-xl bg-background border border-blue-500/20 text-xs font-semibold text-foreground leading-relaxed">
                          <p className="text-[9px] uppercase font-black text-blue-700 dark:text-blue-400 mb-1">{loc('AI Recommendation', 'AI सिफारिश', 'AI ಶಿಫಾರಸು')}</p>
                          {intel.irrigation_result.recommendation}
                        </div>
                      )}
                       <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[11px] font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {loc('If irrigation is skipped at flowering stage: expect 5-8% final yield reduction.', 'फूल आने के चरण में सिंचाई छोड़ने से: 5-8% अंतिम उपज में कमी।', 'ಹೂಬಿಡುವ ಹಂತದಲ್ಲಿ ನೀರಾವರಿ ತಪ್ಪಿಸಿದರೆ: ಅಂತಿಮ ಇಳುವರಿ 5-8% ಕಡಿಮೆಯಾಗುತ್ತದೆ.')}
                      </div>

                      {/* Crop Water Profile */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="p-4 rounded-xl bg-background border border-blue-500/15 space-y-2">
                          <p className="text-[10px] font-black uppercase text-blue-700 dark:text-blue-400">{loc('💧 Critical Physiological Watering Stages', '💧 महत्वपूर्ण सिंचाई चरण', '💧 ನೀರಾವರಿಯ ಪ್ರಮುಖ ಹಂತಗಳು')}</p>
                          <p className="text-xs text-foreground font-bold leading-relaxed">
                            {loc(cropProfile.water.criticalStage, cropProfile.water.criticalStageHi, cropProfile.water.criticalStageKn)}
                          </p>
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {loc('Water envelope needed: ', 'आवश्यक जल मात्रा: ', 'ಒಟ್ಟು ನೀರಿನ ಅಗತ್ಯತೆ: ')} <strong>{cropProfile.water.waterNeed}</strong>
                          </p>
                        </div>
                        <div className="p-4 rounded-xl bg-background border border-blue-500/15 space-y-2">
                          <p className="text-[10px] font-black uppercase text-blue-700 dark:text-blue-400">{loc('🚜 Recommended Irrigation Methods', '🚜 अनुशंसित सिंचाई विधियां', '🚜 ಶಿಫಾರಸು ಮಾಡಿದ ನೀರಾವರಿ ವಿಧಾನಗಳು')}</p>
                          <div className="space-y-1.5 text-xs">
                            {loc(cropProfile.water.methods, cropProfile.water.methodsHi, cropProfile.water.methodsKn).map((m: string, i: number) => (
                              <div key={i} className="flex gap-2 items-center text-foreground font-bold">
                                <span className="text-emerald-600">✓</span>
                                <p>{m}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB 5 — DISEASE WATCH
                ═══════════════════════════════════════ */}
                {activeTab === 'disease' && (
                  <div className="space-y-4">
                    {/* Risk meter */}
                    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Bug className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                          <span className="text-sm font-black text-foreground">{loc('Disease Intelligence Watch', 'रोग बुद्धिमत्ता निगरानी', 'ರೋಗ ಬುದ್ಧಿಮತ್ತೆ ನಿಗಾ')}</span>
                        </div>
                        <span className={`px-3 py-1.5 rounded-lg border text-xs font-black ${riskColor(diseaseRisk)}`}>{loc(`Overall Risk: ${diseaseRisk}`, `कुल जोखिम: ${diseaseRisk}`, `ಒಟ್ಟು ಅಪಾಯ: ${diseaseRisk}`)}</span>
                      </div>

                      {/* Animated risk meter bar */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[9px] font-black text-muted-foreground"><span>LOW</span><span>MEDIUM</span><span>HIGH</span></div>
                        <div className="h-4 rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 relative overflow-hidden border border-border/30">
                          <motion.div className="absolute top-0 h-full w-1.5 bg-white rounded-full shadow-lg" animate={{ left: diseaseRisk === 'High' ? '85%' : diseaseRisk === 'Moderate' ? '50%' : '15%' }} transition={{ duration: 0.8, type: 'spring' }} />
                        </div>
                      </div>

                      {/* Contextual factors */}
                      <div className="grid grid-cols-3 gap-3 text-[11px]">
                        {[
                          { label: loc('Temperature', 'तापमान', 'ತಾಪಮಾನ'), value: `${intel.weather_result?.temperature || 28}°C`, flag: (intel.weather_result?.temperature || 28) > 35 ? 'high' : 'ok' },
                          { label: loc('Humidity', 'आर्द्रता', 'ಆರ್ದ್ರತೆ'), value: `${intel.weather_result?.humidity || 65}%`, flag: (intel.weather_result?.humidity || 65) > 75 ? 'high' : 'ok' },
                          { label: loc('Rainfall', 'वर्षा', 'ಮಳೆ'), value: `${intel.weather_result?.rainfall || 80}mm`, flag: (intel.weather_result?.rainfall || 80) > 150 ? 'high' : 'ok' },
                        ].map((f, i) => (
                          <div key={i} className={`p-3 rounded-xl border ${f.flag === 'high' ? 'border-rose-500/30 bg-rose-500/8' : 'border-border bg-background'}`}>
                            <p className="text-[9px] uppercase font-bold text-muted-foreground">{f.label}</p>
                            <p className={`font-black text-sm ${f.flag === 'high' ? 'text-rose-600 dark:text-rose-400' : 'text-foreground'}`}>{f.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Pathogen & Disease Center */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        <h4 className="text-xs font-black uppercase tracking-wider text-foreground">{loc('🍂 Pathogen & Disease Center', '🍂 रोगज़नक़ और रोग केंद्र', '🍂 ರೋಗಕಾರಕ ಮತ್ತು ರೋಗ ಕೇಂದ್ರ')}</h4>
                      </div>
                      <div className="space-y-3">
                        {cropProfile.diseases.map((d: any, idx: number) => (
                          <div key={idx} className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                            <div className="flex items-start gap-4">
                              <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center overflow-hidden shrink-0">
                                <ProblemVisualizer keyword={d.imageKeyword} />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-sm font-black text-foreground">{loc(d.name, d.nameHi, d.nameKn)}</h4>
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${riskColor(diseaseRisk)}`}>
                                    {loc(`Risk: ${diseaseRisk}`, `जोखिम: ${diseaseRisk}`, `ಅಪಾಯ: ${diseaseRisk}`)}
                                  </span>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed">
                                  <strong>{loc('Causes: ', 'कारण: ', 'ಕಾರಣ: ')}</strong>
                                  {loc(d.causes || '', d.causesHi || '', d.causesKn || '')}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                              <div className="p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/20">
                                <p className="font-black text-amber-700 dark:text-amber-400 mb-1">🔎 {loc('Symptoms', 'लक्षण', 'ಲಕ್ಷಣ')}</p>
                                <p className="text-foreground leading-snug">{loc(d.symptoms, d.symptomsHi, d.symptomsKn)}</p>
                              </div>
                              <div className="p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
                                <p className="font-black text-emerald-700 dark:text-emerald-400 mb-1">🧪 {loc('Recommended Treatment', 'अनुशंसित उपचार', 'ಚಿಕಿತ್ಸೆ ವಿಧಾನ')}</p>
                                <p className="text-foreground leading-snug">{loc(d.treatment || '', d.treatmentHi || '', d.treatmentKn || '')}</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-[10px]">
                              <div className="p-2.5 rounded-lg bg-emerald-500/8 border border-emerald-500/20 text-center">
                                <p className="font-black text-emerald-700 dark:text-emerald-400">🌿 Organic</p>
                                <p className="text-foreground mt-0.5">{cropKey === 'cotton' ? 'Neem Oil 5%' : 'Trichoderma'}</p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-amber-500/8 border border-amber-500/20 text-center">
                                <p className="font-black text-amber-700 dark:text-amber-400">🍄 Bio Control</p>
                                <p className="text-foreground mt-0.5">Pseudomonas</p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-rose-500/8 border border-rose-500/20 text-center">
                                <p className="font-black text-rose-600 dark:text-rose-400">⚗ Chemical</p>
                                <p className="text-foreground mt-0.5">{cropKey === 'cotton' ? 'Carbendazim 1g/L' : 'Mancozeb 2g/L'}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Insect & Pest Center */}
                      {cropProfile.pests && cropProfile.pests.length > 0 && (
                        <div className="pt-4 space-y-3">
                          <div className="flex items-center gap-2">
                            <Bug className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                            <h4 className="text-xs font-black uppercase tracking-wider text-foreground">{loc('🐛 Insect & Pest Center', '🐛 कीट नियंत्रण केंद्र', '🐛 ಕೀಟ ನಿಯಂತ್ರಣ ಕೇಂದ್ರ')}</h4>
                          </div>
                          <div className="space-y-3">
                            {cropProfile.pests.map((p: any, idx: number) => (
                              <div key={idx} className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                                <div className="flex items-start gap-4">
                                  <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center overflow-hidden shrink-0">
                                    <ProblemVisualizer keyword={p.imageKeyword} />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                      <h4 className="text-sm font-black text-foreground">{loc(p.name, p.nameHi, p.nameKn)}</h4>
                                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${riskColor(weatherRisk === 'High' ? 'High' : 'Moderate')}`}>
                                        {loc('Scout Weekly', 'साप्ताहिक निगरानी', 'ಸಾಪ್ತಾಹಿಕ ನಿಗಾ')}
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed">
                                      <strong>{loc('Damage Mode: ', 'क्षति का प्रकार: ', 'ಹಾನಿಯ ವಿಧಾನ: ')}</strong>
                                      {loc(p.damage || '', p.damageHi || '', p.damageKn || '')}
                                    </p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                                  <div className="p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/20">
                                    <p className="font-black text-amber-700 dark:text-amber-400 mb-1">🔎 {loc('Symptoms', 'लक्षण', 'ಲಕ್ಷಣ')}</p>
                                    <p className="text-foreground leading-snug">{loc(p.symptoms, p.symptomsHi, p.symptomsKn)}</p>
                                  </div>
                                  <div className="p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
                                    <p className="font-black text-emerald-700 dark:text-emerald-400 mb-1">🧪 {loc('Control Strategy', 'नियंत्रण रणनीति', 'ನಿಯಂತ್ರಣ ವಿಧಾನ')}</p>
                                    <p className="text-foreground leading-snug">{loc(p.control || '', p.controlHi || '', p.controlKn || '')}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB 6 — LEARN CROP
                ═══════════════════════════════════════ */}
                {activeTab === 'learn' && (
                  <div className="space-y-6">
                    {/* Header Summary */}
                    <div className="p-5 rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/8 to-card shadow-sm space-y-2">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                        <span className="text-sm font-black text-foreground">{loc(`${cropDisplay} Farming Center`, `${cropDisplay} कृषि ज्ञान केंद्र`, `${cropDisplay} ಕೃಷಿ ಮಾಹಿತಿ ಕೇಂದ್ರ`)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground italic font-semibold leading-relaxed">
                        &ldquo;{loc(cropProfile.tagline, cropProfile.taglineHi, cropProfile.taglineKn)}&rdquo;
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      
                      {/* CARD 1: Soil & Climate Suitability */}
                      <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                        <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                          <Sun className="w-4 h-4" />
                          {loc('Soil & Climate Suitability', 'मिट्टी और जलवायु अनुकूलता', 'ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ಸೂಕ್ತತೆ')}
                        </h4>
                        <div className="space-y-3 text-xs leading-relaxed">
                          <div className="p-3 rounded-xl bg-background border border-border">
                            <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">{loc('Climate Demand', 'जलवायु मांग', 'ಹವಾಮಾನದ ಅಗತ್ಯ')}</span>
                            <p className="text-foreground font-bold">{loc(cropProfile.climate, cropProfile.climateHi, cropProfile.climateKn)}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-background border border-border">
                            <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">{loc('Soil Compatibility', 'मिट्टी संगतता', 'ಸೂಕ್ತವಾದ ಮಣ್ಣು')}</span>
                            <p className="text-foreground font-bold">{loc(cropProfile.soil, cropProfile.soilHi, cropProfile.soilKn)}</p>
                          </div>
                        </div>
                      </div>

                      {/* CARD 2: Sowing Spacing & Seed Inoculation */}
                      <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                        <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                          <Sprout className="w-4 h-4" />
                          {loc('Sowing Spacing & Seed Care', 'बुआई की दूरी और बीज उपचार', 'ಬಿತ್ತನೆ ಅಂತರ ಮತ್ತು ಬೀಜೋಪಚಾರ')}
                        </h4>
                        <div className="space-y-3 text-xs leading-relaxed">
                          <div className="p-3 rounded-xl bg-background border border-border">
                            <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">{loc('Spacing Geometry', 'बुआई की दूरी (फासला)', 'ಸಾಲು ಮತ್ತು ಗಿಡಗಳ ಅಂತರ')}</span>
                            <p className="text-foreground font-bold">
                              {cropKey === 'cotton' ? loc('Row: 90 cm | Plant: 60 cm', 'कतार: 90 सेमी | पौधा: 60 सेमी', 'ಸಾಲು: ೯೦ ಸೆಂ.ಮೀ | ಗಿಡ: ೬೦ ಸೆಂ.ಮೀ') :
                               cropKey === 'groundnut' ? loc('Row: 30 cm | Plant: 10 cm', 'कतार: 30 सेमी | पौधा: 10 सेमी', 'ಸಾಲು: ೩೦ ಸೆಂ.ಮೀ | ಗಿಡ: ೧೦ ಸೆಂ.ಮೀ') :
                               loc('Row: 45 cm | Plant: 15 cm', 'कतार: 45 सेमी | पौधा: 15 सेमी', 'ಸಾಲು: ೪೫ ಸೆಂ.ಮೀ | ಗಿಡ: ೧೫ ಸೆಂ.ಮೀ')}
                            </p>
                          </div>
                          <div className="p-3 rounded-xl bg-background border border-border">
                            <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 block mb-0.5">{loc('Biological Seed Care', 'जैविक बीज उपचार', 'ಜೈವಿಕ ಬೀಜೋಪಚಾರ')}</span>
                            <p className="text-foreground font-bold">
                              {cropKey === 'groundnut' ? loc('Seed treatment with Rhizobium inoculant & Trichoderma viride.', 'राइजोबियम और ट्राइकोडर्मा विरिडी से बीज उपचार।', 'ರೈಜೋಬಿಯಂ ಜೈವಿಕ ಗೊಬ್ಬರ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕದಿಂದ ಬೀಜೋಪಚಾರ.') :
                               cropKey === 'cotton' ? loc('Seed inoculation with Azotobacter & biological liquid growth promoters.', 'एजोटोबैक्टर और जैविक विकास वर्धकों से बीज उपचार।', 'ಅಜೋಟೋಬ್ಯಾಕ್ಟರ್ ಮತ್ತು ಬೆಳವಣಿಗೆ ಪ್ರಚೋದಕಗಳಿಂದ ಬೀಜೋಪಚಾರ.') :
                               loc('Seed coating with Azospirillum bio-fertilizer before sowing.', 'बुआई से पहले एज़ोस्पिरिलम जैव उर्वरक से बीज लेपन।', 'ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಅಜೋಸ್ಪಿರಿಲಮ್ ಜೈವಿಕ ಗೊಬ್ಬರದಿಂದ ಬೀಜೋಪಚಾರ.')}
                            </p>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* CARD 3: Agronomic Yield Projections */}
                    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        {loc('Agronomic Yield Comparison', 'कृषि उपज तुलनात्मक अनुमान', 'ಇಳುವರಿ ವಿವರ ಮತ್ತು ಹೋಲಿಕೆ')}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold">
                        <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 text-center space-y-1">
                          <span className="text-[9px] text-muted-foreground uppercase font-bold">{loc('Traditional Yield', 'पारंपरिक विधि उपज', 'ಸಾಂಪ್ರದಾಯಿಕ ಇಳುವರಿ')}</span>
                          <p className="text-base font-black text-rose-600 dark:text-rose-400">{cropProfile.yields.traditional}</p>
                          <p className="text-[10px] text-rose-500/70">{loc('Chemical guessing', 'रसायनों का अंधाधुंध प्रयोग', 'ರಸಗೊಬ್ಬರಗಳ ಅತಿಯಾದ ಬಳಕೆ')}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center space-y-1">
                          <span className="text-[9px] text-muted-foreground uppercase font-bold">{loc('Improved Hybrid', 'उन्नत संकर उपज', 'ಸುಧಾರಿತ ತಳಿಗಳ ಇಳುವರಿ')}</span>
                          <p className="text-base font-black text-amber-700 dark:text-amber-400">{cropProfile.yields.improved}</p>
                          <p className="text-[10px] text-amber-600/70">{loc('Certified hybrid seeds', 'प्रमाणित हाइब्रिड बीज', 'ಪ್ರಮಾಣೀಕೃತ ಹೈಬ್ರಿಡ್ ಬೀಜಗಳು')}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/25 text-center space-y-1">
                          <span className="text-[9px] text-emerald-700 dark:text-emerald-400 uppercase font-black">{loc('⭐ FertiOpt Optimized', '⭐ अनुकूलित इष्टतम उपज', '⭐ ಅತ್ಯುತ್ತಮ ಎಐ ಇಳುವರಿ')}</span>
                          <p className="text-base font-black text-emerald-700 dark:text-emerald-400">{cropProfile.yields.optimized}</p>
                          <p className="text-[10px] text-emerald-600">{loc('+25-35% efficiency gain', '+25-35% दक्षता लाभ', '+25-35% ಹೆಚ್ಚಿನ ಲಾಭ')}</p>
                        </div>
                      </div>
                    </div>

                    {/* CARD 4: Harvest & Moisture-Controlled Storage */}
                    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-2">
                          <Wheat className="w-4 h-4" />
                          {loc('Harvesting & Moisture-Controlled Storage', 'कटाई और नमी-नियंत्रित भंडारण', 'ಕೊಯ್ಲು ಮತ್ತು ತೇವಾಂಶ ನಿಯಂತ್ರಿತ ಸಂಗ್ರಹಣೆ')}
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-[9px] font-black text-rose-700 dark:text-rose-400 uppercase tracking-widest">{loc('Aflatoxin Warning', 'एफ्लाटॉक्सिन चेतावनी', 'ಅಫ್ಲಾಟಾಕ್ಸಿನ್ ಎಚ್ಚರಿಕೆ')}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
                        <div className="p-3.5 rounded-xl bg-background border border-border space-y-1">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block">{loc('When to Uproot/Harvest', 'कटाई का समय', 'ಕೊಯ್ಲಿಗೆ ಸೂಕ್ತ ಸಮಯ')}</span>
                          <p className="text-foreground font-bold">{loc(cropProfile.harvest.when, cropProfile.harvest.whenHi, cropProfile.harvest.whenKn)}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-background border border-border space-y-1">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block">{loc('How to Harvest', 'कटाई की विधि', 'ಕೊಯ್ಲು ಮಾಡುವ ವಿಧಾನ')}</span>
                          <p className="text-foreground font-bold">{loc(cropProfile.harvest.how, cropProfile.harvest.howHi, cropProfile.harvest.howKn)}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/20 space-y-1">
                          <span className="text-[9px] font-black uppercase text-rose-600 dark:text-rose-400 block">{loc('Safe Storage Moisture', 'सुरक्षित भंडारण नमी', 'ಸುರಕ್ಷಿತ ಸಂಗ್ರಹಣಾ ತೇವಾಂಶ')}</span>
                          <p className="text-foreground font-bold">{loc(cropProfile.harvest.storage, cropProfile.harvest.storageHi, cropProfile.harvest.storageKn)}</p>
                        </div>
                      </div>
                    </div>

                    {/* CARD 5: APMC Mandi price ceilings & ROI */}
                    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        {loc('APMC Mandi & ROI Projections', 'एपीएमसी मंडी और निवेश पर प्रतिफल (ROI)', 'ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಲಾಭದ ಅಂದಾಜು')}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-semibold leading-relaxed">
                        <div className="p-3.5 rounded-xl bg-background border border-border">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">{loc('Local Mandi Demand', 'स्थानीय मंडी मांग', 'ಮಾರುಕಟ್ಟೆಯ ಬೇಡಿಕೆ')}</span>
                          <p className="text-foreground font-bold">{loc(cropProfile.market.demand, cropProfile.market.demandHi, cropProfile.market.demandKn)}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-background border border-border">
                          <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">{loc('Best Marketing Months', 'बिक्री के लिए सर्वोत्तम महीने', 'ಮಾರಾಟ ಮಾಡಲು ಸೂಕ್ತ ತಿಂಗಳುಗಳು')}</span>
                          <p className="text-foreground font-bold">{loc(cropProfile.market.months, cropProfile.market.monthsHi, cropProfile.market.monthsKn)}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-background border border-border">
                          <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 block mb-0.5">{loc('Government Floor MSP', 'न्यूनतम समर्थन मूल्य (MSP)', 'ಬೆಂಬಲ ಬೆಲೆ (MSP)')}</span>
                          <p className="text-foreground font-bold">{cropProfile.market.msp}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                          <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 block mb-0.5">{loc('Estimated Return & Profit', 'अनुमानित लाभ और आरओआई', 'ನಿರೀಕ್ಷಿತ ನಿವ್ವಳ ಲಾಭ')}</span>
                          <p className="text-foreground font-bold">{loc(cropProfile.market.profit, cropProfile.market.profitHi, cropProfile.market.profitKn)}</p>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB 7 — CALENDAR
                ═══════════════════════════════════════ */}
                {activeTab === 'calendar' && (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
                      <div className="flex items-center gap-2"><Calendar className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /><span className="text-sm font-black text-foreground">{loc('Crop Season Calendar', 'फसल मौसम कैलेंडर', 'ಬೆಳೆ ಋತು ಕ್ಯಾಲೆಂಡರ್')}</span></div>

                      {/* Legend */}
                      <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                        {[{ color: 'bg-green-500/20 text-green-700 dark:text-green-400', label: loc('Fertilizer', 'उर्वरक', 'ರಸಗೊಬ್ಬರ'), emoji: '🧪' }, { color: 'bg-blue-500/20 text-blue-700 dark:text-blue-400', label: loc('Irrigation', 'सिंचाई', 'ನೀರಾವರಿ'), emoji: '💧' }, { color: 'bg-amber-500/20 text-amber-700 dark:text-amber-400', label: loc('Disease Check', 'रोग जाँच', 'ರೋಗ ಪರೀಕ್ಷೆ'), emoji: '🐛' }, { color: 'bg-pink-500/20 text-pink-700 dark:text-pink-400', label: loc('Stage', 'चरण', 'ಹಂತ'), emoji: '🌸' }, { color: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400', label: loc('Harvest', 'कटाई', 'ಕೊಯ್ಲು'), emoji: '🚜' }].map((l, i) => (
                          <span key={i} className={`px-2.5 py-1 rounded-full ${l.color}`}>{l.emoji} {l.label}</span>
                        ))}
                      </div>

                      {/* Events list */}
                      <div className="space-y-2">
                        {CALENDAR_EVENTS.map((evt, i) => {
                          const isPast = evt.day < currentDay;
                          const isSoon = evt.day >= currentDay && evt.day <= currentDay + 10;
                          return (
                            <div key={i} className={`flex items-center gap-3 p-3.5 rounded-xl border text-xs transition-all ${isSoon ? 'border-emerald-500/30 bg-emerald-500/5 shadow-sm' : isPast ? 'opacity-50 border-border/30 bg-muted/20' : 'border-border/40 bg-background'}`}>
                              <span className="text-lg shrink-0">{evt.emoji}</span>
                              <div className="flex-1 min-w-0">
                                <p className={`font-black ${isPast ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{evt.label}</p>
                                <p className="text-[10px] text-muted-foreground">{loc(`Day ${evt.day}`, `दिन ${evt.day}`, `ದಿನ ${evt.day}`)}</p>
                              </div>
                              <span className={`px-2.5 py-1 rounded-lg border text-[9px] font-black ${evt.color}`}>
                                {isPast ? loc('Done', 'पूर्ण', 'ಮುಗಿದಿದೆ') : isSoon ? loc('Due Soon', 'जल्द होगा', 'ಶೀಘ್ರದಲ್ಲಿ') : `${evt.day - currentDay}d ${loc('away', 'बाद', 'ಬಾಕಿ')}`}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB 8 — REPORTS
                ═══════════════════════════════════════ */}
                {activeTab === 'reports' && (
                  <div className="space-y-4">
                    {/* Print controls */}
                    <div className="flex gap-3 no-print">
                      <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs cursor-pointer transition-all">
                        <Printer className="w-3.5 h-3.5" />{loc('Print Report', 'रिपोर्ट प्रिंट करें', 'ವರದಿ ಮುದ್ರಿಸಿ')}
                      </button>
                      <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-muted font-bold text-xs cursor-pointer transition-all text-foreground">
                        <Download className="w-3.5 h-3.5" />{loc('Download PDF', 'PDF डाउनलोड करें', 'PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ')}
                      </button>
                    </div>

                    <div className="printable-report space-y-5">
                      <div className="text-center py-4 border-b border-border">
                        <h2 className="text-xl font-serif font-black text-foreground">FertiOpt AI — Complete Intelligence Report</h2>
                        <p className="text-xs text-muted-foreground mt-1">{cropDisplay} · {loc(`Day ${currentDay} of ${duration}`, `दिन ${currentDay} / ${duration}`, `ದಿನ ${currentDay} / ${duration}`)} · Gadag District</p>
                      </div>

                      {/* Sustainable Farming Report Section */}
                      <div className="p-5 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/[0.02] space-y-4">
                        <div className="flex items-center gap-2 border-b border-emerald-500/10 pb-2">
                          <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <h3 className="text-sm font-black text-foreground uppercase tracking-wider">{loc('🌍 Sustainable Farming Intelligence Report', '🌍 सतत कृषि खुफिया रिपोर्ट', '🌍 ಸುಸ್ಥಿರ ಕೃಷಿ ಮಾಹಿತಿ ವರದಿ')}</h3>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
                          <div className="p-3.5 rounded-xl bg-background border border-emerald-500/15">
                            <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Chem Fertilizer Reduced', 'रासायनिक उर्वरक कमी', 'ರಾಸಾಯನಿಕ ರಸಗೊಬ್ಬರ ಕಡಿತ')}</span>
                            <span className="text-sm font-black text-rose-600 dark:text-rose-400 mt-1 block font-mono">↓ {urea + dap + mop > 0 ? Math.round(((urea + dap + mop) - (urea * 0.6 + dap * 0.7 + mop * 0.8)) / (urea + dap + mop) * 100) : 38}%</span>
                          </div>
                          <div className="p-3.5 rounded-xl bg-background border border-emerald-500/15">
                            <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Organic Inputs Added', 'जैविक इनपुट जोड़े गए', 'ಸಾವಯವ ಸೇರ್ಪಡೆ')}</span>
                            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1 block font-mono">+{isLegume ? '65%' : '45%'}</span>
                          </div>
                          <div className="p-3.5 rounded-xl bg-background border border-emerald-500/15">
                            <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Cost Saved', 'बचत', 'ವೆಚ್ಚ ಉಳಿತಾಯ')}</span>
                            <span className="text-sm font-black text-emerald-600 mt-1 block font-mono">₹{urea > 0 || dap > 0 || mop > 0 ? Math.round((urea * 8.5 + dap * 32 + mop * 22) - (urea * 0.6 * 8.5 + dap * 0.7 * 32 + mop * 0.8 * 22 + (isLegume ? 1000 : 2500))).toLocaleString('en-IN') : '2,300'}</span>
                          </div>
                          <div className="p-3.5 rounded-xl bg-background border border-emerald-500/15">
                            <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Soil Health Improvement', 'मृदा स्वास्थ्य में सुधार', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸುಧಾರಣೆ')}</span>
                            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1 block font-mono">+{isLegume ? '15%' : '12%'}</span>
                          </div>
                          <div className="p-3.5 rounded-xl bg-background border border-emerald-500/15 col-span-2 md:col-span-1">
                            <span className="text-[9px] uppercase font-bold text-muted-foreground block">{loc('Sustainability Score', 'स्थिरता स्कोर', 'ಸುಸ್ಥಿರತೆ ಸ್ಕೋರ್')}</span>
                            <span className="text-sm font-black text-emerald-700 dark:text-emerald-300 mt-1 block font-mono">{sustainabilityValues.overallSust} / 100</span>
                          </div>
                        </div>
                        
                        <p className="text-[10px] text-emerald-700/80 dark:text-emerald-400/80 italic text-center font-medium">
                          {loc('FertiOpt AI Plan achieves NPK balance by replacing traditional high-chemical dependencies with vermicompost, FYM, and microbial inoculants while fully maintaining crop yield.', 'FertiOpt AI योजना फसल की उपज को पूरी तरह से बनाए रखते हुए पारंपरिक उच्च-रासायनिक निर्भरता को वर्मीकम्पोस्ट, एफवाईएम और माइक्रोबियल इनोक्युलेंट्स से बदलकर एनपीके संतुलन प्राप्त करती है।', 'ಫರ್ಟಿಆಪ್ಟ್ ಎಐ ಯೋಜನೆಯು ಇಳುವರಿಯನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳುವ ಮೂಲಕ ಹಳೆಯ ರಾಸಾಯನಿಕ ಪದ್ಧತಿಯನ್ನು ಬದಲಾಯಿಸಿ ವರ್ಮಿಕಂಪೋಸ್ಟ್, ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಮತ್ತು ಜೈವಿಕ ಗೊಬ್ಬರಗಳನ್ನು ಬಳಸಿ ಸಮತೋಲಿತ ಎನ್‌ಪಿಕೆ ಒದಗಿಸುತ್ತದೆ.')}
                        </p>
                      </div>

                      {/* All 13 modules */}
                      {[
                        { num: 1, emoji: '🌍', label: loc('Soil Intelligence', 'मृदा विश्लेषण', 'ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ'), data: intel.soil_result },
                        { num: 2, emoji: '⛅', label: loc('Weather Intelligence', 'मौसम विश्लेषण', 'ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆ'), data: intel.weather_result },
                        { num: 3, emoji: '🌱', label: loc('Crop Recommendation', 'फसल सिफारिश', 'ಬೆಳೆ ಶಿಫಾರಸು'), data: intel.crop_result },
                        { num: 4, emoji: '🎯', label: loc('Crop Selection', 'फसल चयन', 'ಬೆಳೆ ಆಯ್ಕೆ'), data: intel.decision_result },
                        { num: 5, emoji: '💧', label: loc('Irrigation Intelligence', 'सिंचाई विश्लेषण', 'ನೀರಾವರಿ ವಿಶ್ಲೇಷಣೆ'), data: intel.irrigation_result },
                        { num: 6, emoji: '🐛', label: loc('Disease Intelligence', 'रोग विश्लेषण', 'ರೋಗ ವಿಶ್ಲೇಷಣೆ'), data: intel.disease_result },
                        { num: 7, emoji: '🧪', label: loc('Fertilizer Optimizer', 'उर्वरक अनुकूलन', 'ರಸಗೊಬ್ಬರ ಅನುಕೂಲೀಕರಣ'), data: intel.fertilizer_result },
                        { num: 8, emoji: '🌾', label: loc('Sowing Intelligence', 'बुआई विश्लेषण', 'ಬಿತ್ತನೆ ವಿಶ್ಲೇಷಣೆ'), data: intel.sowing_result },
                        { num: 9, emoji: '📈', label: loc('Yield Prediction', 'उपज पूर्वानुमान', 'ಇಳುವರಿ ಮುನ್ಸೂಚನೆ'), data: intel.yield_result },
                        { num: 10, emoji: '🚜', label: loc('Harvest Intelligence', 'कटाई विश्लेषण', 'ಕೊಯ್ಲು ವಿಶ್ಲೇಷಣೆ'), data: intel.harvest_result },
                        { num: 11, emoji: '📊', label: loc('Market Intelligence', 'बाजार विश्लेषण', 'ಮಾರುಕಟ್ಟೆ ವಿಶ್ಲೇಷಣೆ'), data: intel.market_result },
                        { num: 12, emoji: '💰', label: loc('Economic Intelligence', 'आर्थिक विश्लेषण', 'ಆರ್ಥಿಕ ವಿಶ್ಲೇಷಣೆ'), data: intel.economic_result },
                        { num: 13, emoji: '🤖', label: loc('AI Advisory Engine', 'AI सलाह इंजन', 'AI ಸಲಹಾ ಇಂಜಿನ್'), data: intel.unified_advisory },
                      ].map((mod) => (
                        <div key={mod.num} className="p-4 rounded-xl border border-border bg-background space-y-2">
                          <div className="flex items-center gap-2 border-b border-border/30 pb-2">
                            <span className="w-6 h-6 rounded bg-emerald-500/15 text-[11px] font-black text-emerald-700 dark:text-emerald-400 flex items-center justify-center">{mod.num}</span>
                            <span className="text-sm">{mod.emoji}</span>
                            <p className="text-xs font-black text-foreground">{mod.label}</p>
                          </div>
                          {mod.data?.recommendation && <p className="text-[11px] text-muted-foreground leading-snug">{mod.data.recommendation}</p>}
                          {mod.data?.summary && <p className="text-[11px] text-muted-foreground leading-snug">{mod.data.summary}</p>}
                          {Array.isArray(mod.data?.advisory_points) && mod.data.advisory_points.slice(0, 2).map((pt: any, i: number) => (
                            <p key={i} className="text-[11px] text-muted-foreground">• {pt?.recommendation || pt?.text || String(pt)}</p>
                          ))}
                          {!mod.data?.recommendation && !mod.data?.summary && !Array.isArray(mod.data?.advisory_points) && (
                            <p className="text-[11px] text-muted-foreground italic">{loc('Analysis complete. See main dashboard for details.', 'विश्लेषण पूर्ण। विवरण के लिए मुख्य डैशबोर्ड देखें।', 'ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣ. ವಿವರಗಳಿಗೆ ಮುಖ್ಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ನೋಡಿ.')}</p>
                          )}
                        </div>
                      ))}

                      {/* Summary metrics */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                          { label: loc('Projected Yield', 'अनुमानित उपज', 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ'), value: `${Math.round(baseYield * areaHa)} q`, color: 'text-emerald-700 dark:text-emerald-400' },
                          { label: loc('Total Input Cost', 'कुल लागत', 'ಒಟ್ಟು ವೆಚ್ಚ'), value: `₹${totalCost.toLocaleString('en-IN')}`, color: 'text-rose-600 dark:text-rose-400' },
                          { label: loc('Projected Revenue', 'अनुमानित राजस्व', 'ನಿರೀಕ್ಷಿತ ಆದಾಯ'), value: `₹${revenue.toLocaleString('en-IN')}`, color: 'text-blue-600 dark:text-blue-400' },
                          { label: loc('Net Profit Forecast', 'शुद्ध लाभ', 'ನಿವ್ವಳ ಲಾಭ'), value: `₹${baseProfit.toLocaleString('en-IN')}`, color: 'text-purple-700 dark:text-purple-400' },
                        ].map((m, i) => (
                          <div key={i} className="p-4 rounded-xl border border-border bg-card text-center">
                            <p className="text-[9px] uppercase font-bold text-muted-foreground">{m.label}</p>
                            <p className={`text-lg font-black ${m.color} mt-1`}>{m.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'sustainability' && (
                  <div className="space-y-6">

                    {/* ── HEADER ── */}
                    <div className="relative overflow-hidden p-6 rounded-3xl border-2 border-emerald-500/25 bg-gradient-to-br from-[#0a1f10] to-[#07120a] text-white shadow-2xl">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />
                      <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
                      <div className="relative z-10 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                          <Leaf className="w-6 h-6 text-emerald-400 animate-pulse" />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-black tracking-widest text-emerald-400">
                            {loc('Soil Sustainability Intelligence', 'मृदा स्थिरता बुद्धिमत्ता', 'ಮಣ್ಣಿನ ಸುಸ್ಥಿರತೆ ಬುದ್ಧಿಮತ್ತೆ')}
                          </p>
                          <h2 className="text-xl font-serif font-black">
                            {loc('🌍 Healthy Soil → Healthy Crop → Healthy Food', '🌍 स्वस्थ मिट्टी → स्वस्थ फसल → स्वस्थ भोजन', '🌍 आरोग्य ಮಣ್ಣು → आरोग्य ಬೆಳೆ → आरोग्य ಆಹಾರ')}
                          </h2>
                          <p className="text-xs text-slate-300 mt-0.5">
                            {loc('Reducing chemical dependency · Building soil ecology · Improving food quality', 'रासायनिक निर्भरता कम करना · मृदा जीवविज्ञान सुधारना · खाद्य गुणवत्ता में सुधार', 'ರಾಸಾಯನಿಕ ಅವಲಂಬನೆ ಕಡಿಮೆಗೊಳಿಸಿ · ಮಣ್ಣಿನ ಜೀವಿಗಳ ಸಂರಕ್ಷಣೆ · ಆಹಾರ ಗುಣಮಟ್ಟ ಹೆಚ್ಚಿಸಿ')}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* ══ CARD 1: CORE PHILOSOPHY ══ */}
                    <div className="rounded-3xl border-2 border-rose-500/20 bg-card shadow-md overflow-hidden">
                      <div className="px-5 py-4 bg-gradient-to-r from-rose-500/10 to-transparent border-b border-border flex items-center gap-3">
                        <span className="text-xl">⚠️</span>
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">
                            {loc('Core Philosophy — Why This Platform Exists', 'मुख्य दर्शन — यह प्लेटफॉर्म क्यों बना', 'ತತ್ವ — ಈ ವೇದಿಕೆ ಏಕೆ ರಚಿಸಲಾಗಿದೆ')}
                          </p>
                          <p className="text-[10px] text-muted-foreground">The real problem: excess chemical fertilizers in Indian agriculture</p>
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                          {/* Column 1: Current Practice */}
                          <div className="p-4 rounded-2xl border-2 border-rose-500/25 bg-rose-500/[0.03] space-y-3">
                            <p className="text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-rose-500" /> {loc('Current Practice', 'वर्तमान प्रथा', 'ಪ್ರಸ್ತುತ ಪದ್ಧತಿ')}
                            </p>
                            <p className="text-sm font-black text-foreground">
                              {loc('Heavy Urea & DAP Usage', 'भारी यूरिया और डीएपी उपयोग', 'ಅತಿಯಾದ ಯೂರಿಯಾ ಮತ್ತು ಡಿಎಪಿ ಬಳಕೆ')}
                            </p>
                            <div className="space-y-1.5 text-xs text-rose-700 dark:text-rose-400">
                              {[
                                loc('Soil degradation over time', 'समय के साथ मृदा क्षरण', 'ಕಾಲ ಕ್ರಮೇಣ ಮಣ್ಣು ಹಾಳಾಗುತ್ತದೆ'),
                                loc('Nutrient imbalance', 'पोषक असंतुलन', 'ಪೋಷಕಾಂಶ ಅಸಮತೋಲನ'),
                                loc('Reduced microbial activity', 'सूक्ष्मजीव गतिविधि कम', 'ಸೂಕ್ಷ್ಮಜೀವಿ ಚಟುವಟಿಕೆ ಕಡಿಮೆ'),
                                loc('Lower food quality', 'खाद्य गुणवत्ता में गिरावट', 'ಆಹಾರ ಗುಣಮಟ್ಟ ಕಡಿಮೆ'),
                                loc('Higher farming costs', 'खेती की लागत अधिक', 'ಕೃಷಿ ವೆಚ್ಚ ಹೆಚ್ಚು'),
                              ].map((p, i) => (
                                <div key={i} className="flex items-start gap-1.5">
                                  <span className="text-rose-500 font-black mt-0.5">•</span>
                                  <span className="font-semibold">{p}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Column 2: Arrow + Our Approach */}
                          <div className="flex flex-col justify-center items-center gap-4">
                            <div className="flex flex-col items-center gap-2 text-muted-foreground text-xs font-bold">
                              <ArrowRight className="w-8 h-8 text-emerald-500 rotate-90 md:rotate-0" />
                              <span className="uppercase tracking-widest text-[9px]">{loc('Our Approach', 'हमारा तरीका', 'ನಮ್ಮ ವಿಧಾನ')}</span>
                            </div>
                            <div className="p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/[0.05] text-center space-y-2 w-full">
                              <span className="text-2xl">⚖️</span>
                              <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                                {loc('Balanced Nutrition', 'संतुलित पोषण', 'ಸಮತೋಲಿತ ಪೋಷಣೆ')}
                              </p>
                              <p className="text-[10px] text-muted-foreground font-semibold">
                                {loc('Organic + Inorganic', 'जैविक + अजैविक', 'ಸಾವಯವ + ರಾಸಾಯನಿಕ')}
                              </p>
                              <div className="flex justify-center gap-2 flex-wrap">
                                {['Precision NPK', 'Organic Matter', 'Biofertilizers'].map(t => (
                                  <span key={t} className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-[9px] text-emerald-700 dark:text-emerald-400 font-bold">{t}</span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Column 3: Result */}
                          <div className="p-4 rounded-2xl border-2 border-emerald-500/25 bg-emerald-500/[0.03] space-y-3">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> {loc('Result', 'परिणाम', 'ಫಲಿತಾಂಶ')}
                            </p>
                            <p className="text-sm font-black text-foreground">
                              {loc('Sustainable Farm Ecosystem', 'टिकाऊ कृषि पारिस्थितिकी तंत्र', 'ಸುಸ್ಥಿರ ಕೃಷಿ ಪರಿಸರ')}
                            </p>
                            <div className="space-y-1.5 text-xs">
                              {[
                                { label: loc('Healthy Soil', 'स्वस्थ मिट्टी', 'ಆರೋಗ್ಯ ಮಣ್ಣು'), icon: '🌍' },
                                { label: loc('Healthy Crop', 'स्वस्थ फसल', 'ಆರೋಗ್ಯ ಬೆಳೆ'), icon: '🌾' },
                                { label: loc('Healthy Food', 'स्वस्थ भोजन', 'ಆರೋಗ್ಯ ಆಹಾರ'), icon: '🍽️' },
                                { label: loc('Better Profit', 'बेहतर लाभ', 'ಉತ್ತಮ ಲಾಭ'), icon: '💰' },
                                { label: loc('Land for Future', 'भविष्य के लिए भूमि', 'ಭವಿಷ್ಯಕ್ಕಾಗಿ ಭೂಮಿ'), icon: '🏡' },
                              ].map((r, i) => (
                                <div key={i} className="flex items-center gap-2 px-2 py-1 rounded-lg bg-emerald-500/[0.06]">
                                  <span>{r.icon}</span>
                                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">{r.label}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                      {/* ══ CARD 2: SOIL RECOVERY GOAL TRACKER ══ */}
                      <div className="p-6 rounded-3xl border border-border bg-card shadow-md space-y-4">
                        <h3 className="text-sm font-black text-foreground uppercase tracking-wider border-b border-border/40 pb-2 flex items-center gap-2">
                          🏥 {loc('Soil Recovery Goal Tracker', 'मृदा सुधार लक्ष्य ट्रैकर', 'ಮಣ್ಣು ಸುಧಾರಣೆ ಗುರಿ ಟ್ರ್ಯಾಕರ್')}
                        </h3>
                        {(() => {
                          const current = sustainabilityValues.soilH;
                          const target = Math.min(98, current + 18);
                          const pct = Math.round((current / target) * 100);
                          const seasons = current < 60 ? 3 : current < 75 ? 2 : 1;
                          return (
                            <div className="space-y-5">
                              <div className="flex justify-between items-end">
                                <div>
                                  <p className="text-[9px] font-black uppercase text-rose-500">{loc('Current Soil Health', 'वर्तमान मृदा स्वास्थ्य', 'ಪ್ರಸ್ತುತ ಮಣ್ಣಿನ ಆರೋಗ್ಯ')}</p>
                                  <p className="text-4xl font-black font-mono text-rose-600 dark:text-rose-400">{current}</p>
                                </div>
                                <div className="flex flex-col items-center text-muted-foreground">
                                  <ArrowRight className="w-5 h-5" />
                                  <p className="text-[9px] font-bold">{seasons} {loc('Seasons', 'मौसम', 'ಋತು')}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400">{loc('Target', 'लक्ष्य', 'ಗುರಿ')}</p>
                                  <p className="text-4xl font-black font-mono text-emerald-600 dark:text-emerald-400">{target}</p>
                                </div>
                              </div>
                              {/* Progress bar */}
                              <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black text-muted-foreground">
                                  <span>{loc('Recovery Progress', 'सुधार प्रगति', 'ಸುಧಾರಣೆ ಪ್ರಗತಿ')}</span>
                                  <span>{pct}%</span>
                                </div>
                                <div className="w-full h-4 bg-secondary rounded-full overflow-hidden relative">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-500 to-emerald-600 transition-all duration-700"
                                    style={{ width: `${pct}%` }}
                                  />
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-[9px] font-black text-white drop-shadow">{'█'.repeat(Math.floor(pct / 10))}{'░'.repeat(10 - Math.floor(pct / 10))}</span>
                                  </div>
                                </div>
                                <p className="text-[10px] text-muted-foreground font-semibold">
                                  {loc(`Expected to reach ${target}/100 in ${seasons} season${seasons > 1 ? 's' : ''} with recommended practices.`,
                                    `${seasons} मौसम में अनुशंसित कृषि से ${target}/100 तक पहुंचेगा।`,
                                    `ಶಿಫಾರಸು ಮಾಡಿದ ಪದ್ಧತಿಗಳೊಂದಿಗೆ ${seasons} ಋತುವಿನಲ್ಲಿ ${target}/100 ತಲುಪುತ್ತದೆ.`)}
                                </p>
                              </div>
                              {/* What to do per season */}
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="p-3 rounded-xl border border-border bg-background space-y-1">
                                  <p className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400">{loc('Season 1', 'मौसम 1', 'ಋತು ೧')}</p>
                                  <p className="text-foreground font-semibold">{loc('10t FYM + Green Manure plowing', '10 टन गोबर खाद + हरी खाद', '೧೦ ಟ. ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ + ಹಸಿರೆಲೆ')}</p>
                                </div>
                                <div className="p-3 rounded-xl border border-border bg-background space-y-1">
                                  <p className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400">{loc('Season 2', 'मौसम 2', 'ಋತು ೨')}</p>
                                  <p className="text-foreground font-semibold">{loc('Biofertilizer + Pulse rotation', 'जैव उर्वरक + दलहन चक्र', 'ಜೈವಿಕ ಗೊಬ್ಬರ + ದ್ವಿದಳ ಧಾನ್ಯ')}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* ══ CARD 3: ORGANIC REPLACEMENT ENGINE ══ */}
                      <div className="p-6 rounded-3xl border border-emerald-500/20 bg-card shadow-md space-y-4">
                        <h3 className="text-sm font-black text-foreground uppercase tracking-wider border-b border-border/40 pb-2 flex items-center gap-2">
                          🔄 {loc('Organic Fertilizer Replacement Engine', 'जैविक उर्वरक प्रतिस्थापन', 'ಸಾವಯವ ಗೊಬ್ಬರ ಪರ್ಯಾಯ ಇಂಜಿನ್')}
                        </h3>
                        {(() => {
                          const ureaKg = Math.round(urea);
                          const dapKg  = Math.round(dap);
                          const mopKg  = Math.round(mop);
                          const ureaKgPerAcre = Math.round(ureaKg / 2.47105);
                          const dapKgPerAcre  = Math.round(dapKg / 2.47105);
                          const mopKgPerAcre  = Math.round(mopKg / 2.47105);
                          // Organic equivalents (approximate agronomy conversions per acre)
                          const vermiTons = Math.round((ureaKgPerAcre * 0.06) * 10) / 10;
                          const fymTons   = Math.round((dapKgPerAcre  * 0.08) * 10) / 10;
                          const woodAshKg = Math.round(mopKgPerAcre  * 2.5);
                          const chemReduction = Math.round(
                            ((vermiTons * 0.4 + fymTons * 0.3 + woodAshKg * 0.3) / (ureaKgPerAcre + dapKgPerAcre + mopKgPerAcre + 1)) * 100
                          );
                          const clampedReduction = Math.min(40, Math.max(20, chemReduction));
                          const rows = [
                            { chem: `Urea — ${ureaKgPerAcre} kg/acre`, organic: `Vermicompost — ${vermiTons} t/acre`, icon: '🌿', saving: '~30%' },
                            { chem: `DAP — ${dapKgPerAcre} kg/acre`,  organic: `FYM — ${fymTons} t/acre`, icon: '🌾', saving: '~25%' },
                            { chem: `MOP — ${mopKgPerAcre} kg/acre`,  organic: `Wood Ash — ${woodAshKg} kg/acre`, icon: '🔥', saving: '~20%' },
                          ];
                          return (
                            <div className="space-y-4">
                              <div className="space-y-2">
                                {rows.map((r, i) => (
                                  <div key={i} className="grid grid-cols-5 items-center gap-2 text-xs">
                                    <div className="col-span-2 p-2.5 rounded-xl border border-rose-500/20 bg-rose-500/[0.03] space-y-0.5">
                                      <p className="text-[9px] font-black uppercase text-rose-500">{loc('Chemical', 'रासायनिक', 'ರಾಸಾಯನಿಕ')}</p>
                                      <p className="font-black text-foreground text-[11px]">{r.chem}</p>
                                    </div>
                                    <div className="flex flex-col items-center gap-0.5">
                                      <ArrowRight className="w-4 h-4 text-emerald-500" />
                                      <span className="text-[8px] font-black text-emerald-600 dark:text-emerald-400">{r.icon}</span>
                                    </div>
                                    <div className="col-span-2 p-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.03] space-y-0.5">
                                      <p className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400">{loc('Organic Alt.', 'जैविक विकल्प', 'ಸಾವಯವ ಪರ್ಯಾಯ')}</p>
                                      <p className="font-black text-foreground text-[11px]">{r.organic}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {/* Summary banner */}
                              <div className="p-3.5 rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/20 flex items-center justify-between gap-4">
                                <div>
                                  <p className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400">{loc('Chemical Reduction Possible', 'रासायनिक कटौती संभव', 'ರಾಸಾಯನಿಕ ಕಡಿತ ಸಾಧ್ಯ')}</p>
                                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">~{clampedReduction}%</p>
                                </div>
                                <div className="text-right text-xs text-muted-foreground font-semibold max-w-[140px]">
                                  {loc('Full replacement saves soil health & reduces cost by ~15%', 'पूर्ण प्रतिस्थापन मिट्टी को बचाता है और लागत ~15% कम करता है', 'ಸಂಪೂರ್ಣ ಪರ್ಯಾಯದಿಂದ ಮಣ್ಣು ಉಳಿಯುತ್ತದೆ ಮತ್ತು ವೆಚ್ಚ ~15% ಕಡಿಮೆ')}
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                    </div>

                    {/* ══ CARD 4: FARM HISTORY TIMELINE ══ */}
                    <div className="p-6 rounded-3xl border border-border bg-card shadow-md space-y-4">
                      <h3 className="text-sm font-black text-foreground uppercase tracking-wider border-b border-border/40 pb-2 flex items-center gap-2">
                        📅 {loc('Farm History Timeline & Next Rotation', 'कृषि इतिहास और अगली सिफारिश', 'ಕೃಷಿ ಇತಿಹಾಸ ಮತ್ತು ಮುಂದಿನ ಬೆಳೆ')}
                      </h3>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-0 overflow-x-auto">
                        {[
                          { year: '2023', crop: 'Cotton', emoji: '🌿', note: loc('High Chem Use', 'अधिक रासायनिक', 'ಹೆಚ್ಚು ರಾಸಾಯನಿಕ'), color: 'border-rose-500/30 bg-rose-500/5 text-rose-600 dark:text-rose-400' },
                          { year: '2024', crop: 'Cotton', emoji: '🌿', note: loc('Soil Depleting', 'मृदा क्षरण', 'ಮಣ್ಣು ಕ್ಷೀಣ'), color: 'border-amber-500/30 bg-amber-500/5 text-amber-600 dark:text-amber-400' },
                          { year: '2025', crop: 'Jowar', emoji: '🌾', note: loc('Partial Recovery', 'आंशिक सुधार', 'ಭಾಗಶಃ ಸುಧಾರಣೆ'), color: 'border-yellow-500/30 bg-yellow-500/5 text-yellow-600 dark:text-yellow-400' },
                          { year: '2026', crop: cropDisplay, emoji: '🌱', note: loc('Current Season', 'वर्तमान मौसम', 'ಪ್ರಸ್ತುತ ಋತು'), color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400', active: true },
                          { year: '2027', crop: isLegume ? loc('Jowar', 'ज्वार', 'ಜೋಳ') : loc('Pigeon Pea', 'अरहर', 'ತೊಗರಿ'), emoji: isLegume ? '🌾' : '🫘', note: loc('AI Recommended ⭐', 'AI सिफारिश ⭐', 'AI ಶಿಫಾರಸು ⭐'), color: 'border-purple-500/30 bg-purple-500/5 text-purple-700 dark:text-purple-400', recommended: true },
                        ].map((item, idx, arr) => (
                          <div key={item.year} className="flex items-center shrink-0">
                            <div className={`flex flex-col items-center p-3 rounded-2xl border-2 ${item.color} ${item.active ? 'scale-110 shadow-lg ring-2 ring-emerald-500/20' : ''} ${item.recommended ? 'animate-pulse' : ''} min-w-[90px] text-center`}>
                              <span className="text-2xl">{item.emoji}</span>
                              <p className="text-[10px] font-black mt-1">{item.year}</p>
                              <p className="text-xs font-black">{item.crop}</p>
                              <p className="text-[9px] font-semibold opacity-80 mt-0.5">{item.note}</p>
                              {item.recommended && (
                                <span className="mt-1 px-1.5 py-0.5 rounded-full bg-purple-500/20 text-[8px] font-black text-purple-700 dark:text-purple-300">NEXT</span>
                              )}
                            </div>
                            {idx < arr.length - 1 && (
                              <ChevronRight className="w-5 h-5 text-muted-foreground mx-1 shrink-0" />
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="p-3.5 rounded-xl bg-purple-500/[0.04] border border-purple-500/15 text-xs space-y-1">
                        <p className="font-black text-foreground flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-purple-500" />
                          {loc('Why Pigeon Pea / Jowar next season?', 'अगले मौसम अरहर / ज्वार क्यों?', 'ಮುಂದಿನ ಋತು ತೊಗರಿ / ಜೋಳ ಏಕೆ?')}
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                          {isLegume
                            ? loc('Breaks weed cycles, adds fibrous root structure to heavy clay, and requires low fertilizer inputs.', 'खरपतवार चक्र तोड़ता है, मिट्टी संरचना सुधारता है, कम उर्वरक चाहिए।', 'ಕಳೆ ಚಕ್ರ ತಪ್ಪಿಸಿ ಮಣ್ಣಿನ ರಚನೆ ಸುಧಾರಿಸುತ್ತದೆ, ಕಡಿಮೆ ಗೊಬ್ಬರ ಅಗತ್ಯ.')
                            : loc('Natural nitrogen fixation enriches depleted soil, reduces Urea needs by 30%, and breaks pest-host cycles from current crop.', 'प्राकृतिक नाइट्रोजन स्थिरीकरण मिट्टी को समृद्ध करता है, यूरिया जरूरत 30% कम करता है, कीट चक्र तोड़ता है।', 'ನೈಸರ್ಗಿಕ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣ ಮಣ್ಣನ್ನು ಸಮೃದ್ಧಗೊಳಿಸುತ್ತದೆ, ಯೂರಿಯಾ ಬಳಕೆ 30% ಕಡಿಮೆ, ಕೀಟ ಚಕ್ರ ತಡೆಯುತ್ತದೆ.')
                          }
                        </p>
                      </div>
                    </div>

                    {/* ══ CARD 5: SUSTAINABLE CROP RANKING ══ */}
                    <div className="rounded-3xl border border-border bg-card shadow-md overflow-hidden">
                      <div className="px-5 py-4 bg-gradient-to-r from-emerald-500/10 to-transparent border-b border-border flex items-center gap-3">
                        <span className="text-xl">🏆</span>
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                            {loc('Sustainable Crop Ranking', 'सतत फसल रैंकिंग', 'ಸುಸ್ಥಿರ ಬೆಳೆ ಶ್ರೇಣಿ')}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {loc('Crops ranked by profitability AND soil sustainability together', 'लाभ और मृदा स्वास्थ्य दोनों के आधार पर फसल रैंकिंग', 'ಲಾಭ ಮತ್ತು ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಎರಡರ ಆಧಾರದ ಮೇಲೆ ಬೆಳೆ ಶ್ರೇಣಿ')}
                          </p>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-border bg-muted/30">
                              <th className="text-left px-4 py-3 font-black text-muted-foreground uppercase text-[10px]">Rank</th>
                              <th className="text-left px-4 py-3 font-black text-muted-foreground uppercase text-[10px]">{loc('Crop', 'फसल', 'ಬೆಳೆ')}</th>
                              <th className="text-center px-4 py-3 font-black text-muted-foreground uppercase text-[10px]">{loc('Profit', 'लाभ', 'ಲಾಭ')}</th>
                              <th className="text-center px-4 py-3 font-black text-muted-foreground uppercase text-[10px]">{loc('Sustainability', 'स्थिरता', 'ಸುಸ್ಥಿರತೆ')}</th>
                              <th className="text-center px-4 py-3 font-black text-muted-foreground uppercase text-[10px]">{loc('Soil Impact', 'मृदा प्रभाव', 'ಮಣ್ಣಿನ ಪ್ರಭಾವ')}</th>
                              <th className="text-center px-4 py-3 font-black text-muted-foreground uppercase text-[10px]">{loc('Recommended', 'अनुशंसित', 'ಶಿಫಾರಸು')}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/40">
                            {[
                              { rank: '🥇', crop: 'Groundnut', cropHi: 'मूंगफली', cropKn: 'ಶೇಂಗಾ', profit: loc('High', 'उच्च', 'ಹೆಚ್ಚು'), sustainability: '🟢 Excellent', soilImpact: '🟢 Excellent', rec: cropKey === 'groundnut' },
                              { rank: '🥈', crop: 'Jowar', cropHi: 'ज्वार', cropKn: 'ಜೋಳ', profit: loc('Medium', 'मध्यम', 'ಮಧ್ಯಮ'), sustainability: '🟢 Excellent', soilImpact: '🟢 Excellent', rec: cropKey === 'jowar' },
                              { rank: '🥉', crop: 'Wheat', cropHi: 'गेहूं', cropKn: 'ಗೋಧಿ', profit: loc('Medium', 'मध्यम', 'ಮಧ್ಯಮ'), sustainability: '🟡 Good', soilImpact: '🟡 Good', rec: cropKey === 'wheat' },
                              { rank: '4', crop: 'Maize', cropHi: 'मक्का', cropKn: 'ಮೆಕ್ಕೆಜೋಳ', profit: loc('Medium', 'मध्यम', 'ಮಧ್ಯಮ'), sustainability: '🟡 Good', soilImpact: '🟡 Moderate', rec: cropKey === 'maize' },
                              { rank: '5', crop: 'Cotton', cropHi: 'कपास', cropKn: 'ಹತ್ತಿ', profit: loc('High', 'उच्च', 'ಹೆಚ್ಚು'), sustainability: '🔴 Moderate', soilImpact: '🔴 Moderate', rec: cropKey === 'cotton' },
                            ].map((row) => (
                              <tr key={row.crop} className={`hover:bg-muted/20 transition-colors ${row.rec ? 'bg-emerald-500/[0.03]' : ''}`}>
                                <td className="px-4 py-3 font-black text-base">{row.rank}</td>
                                <td className="px-4 py-3 font-black text-foreground">
                                  {language === 'hi' ? row.cropHi : language === 'kn' ? row.cropKn : row.crop}
                                  {row.rec && <span className="ml-2 px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-[8px] font-black text-emerald-700 dark:text-emerald-400">⭐ Best</span>}
                                </td>
                                <td className="px-4 py-3 text-center font-bold text-foreground">{row.profit}</td>
                                <td className="px-4 py-3 text-center font-bold">{row.sustainability}</td>
                                <td className="px-4 py-3 text-center font-bold">{row.soilImpact}</td>
                                <td className="px-4 py-3 text-center">
                                  {row.rec ? <span className="text-emerald-600 dark:text-emerald-400 font-black">✓ {loc('Recommended', 'अनुशंसित', 'ಶಿಫಾರಸು')}</span> : <span className="text-muted-foreground">—</span>}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="px-5 py-3 border-t border-border/40 text-[10px] text-muted-foreground font-semibold bg-muted/10">
                        💡 {loc('Rankings based on Soil Impact Score + Sustainability Score + Market Profit potential combined.', 'रैंकिंग मृदा प्रभाव + स्थिरता + लाभ के आधार पर।', 'ಮಣ್ಣಿನ ಪ್ರಭಾವ + ಸ್ಥಿರತೆ + ಲಾಭ ಇವುಗಳ ಆಧಾರದ ಮೇಲೆ ಶ್ರೇಣಿ.')}
                      </div>
                    </div>

                    {/* ══ EXISTING: Degradation Warning ══ */}
                    <div className="p-5 rounded-2xl border border-rose-500/20 bg-rose-500/[0.01] flex items-start gap-4 text-xs">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0 text-rose-600">
                        <AlertTriangle className="w-5 h-5 animate-bounce" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-extrabold text-foreground">{loc('Soil Degradation Warning', 'मृदा क्षरण चेतावनी', 'ಮಣ್ಣಿನ ಕ್ಷೀಣಿಸುವಿಕೆ ಎಚ್ಚರಿಕೆ')}</h4>
                        <p className="text-muted-foreground leading-relaxed text-[11px]">
                          {cropKey === 'cotton' || cropKey === 'maize' || cropKey === 'rice'
                            ? loc('Continuous planting of heavy feeders combined with high chemical urea dosage acidifies soil microbial biology, causing salt crusts and nutrient lockups.', 'अधिक रासायनिक यूरिया के साथ भारी फसलों से मिट्टी में अम्लता आती है।', 'ಹೆಚ್ಚಿನ ರಾಸಾಯನಿಕ ಮತ್ತು ನಿರಂತರ ಬೆಳೆ ಮಣ್ಣಿನ ಆಮ್ಲೀಯತೆ ಹೆಚ್ಚಿಸುತ್ತದೆ.')
                            : loc('Maintain NPK balance to safeguard soil health score. Avoid excessive reliance on inorganic chemical fertilizers.', 'मिट्टी स्वास्थ्य की रक्षा के लिए एनपीके संतुलन बनाए रखें।', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ರಕ್ಷಿಸಲು ಎನ್‌ಪಿಕೆ ಸಮತೋಲನ ಕಾಯ್ದುಕೊಳ್ಳಿ.')
                          }
                        </p>
                      </div>
                    </div>

                  </div>
                )}</motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Actual Harvest Logging Modal */}
      {isHarvestModalOpen && (
        <HarvestModal
          crop={{
            id: localStorage.getItem('current_crop_record_id') || 'temp_record',
            farmer_id: 'current_farmer',
            crop_name: cropKey,
            season: runResults?.inputs?.season || 'kharif',
            area_acres: runResults?.farm_context?.farm_size_acres || runResults?.inputs?.acres || 5.0,
            taluk: runResults?.farm_context?.taluk || runResults?.inputs?.taluk || 'gadag',
            expected_yield_q_acre: baseYield,
            status: 'growing'
          }}
          isOpen={isHarvestModalOpen}
          onClose={() => setIsHarvestModalOpen(false)}
          onSuccess={() => {
            alert(loc('Harvest record successfully recorded in MongoDB Atlas!', 'फसल पैदावार रिकॉर्ड सफलतापूर्वक सहेजा गया!', 'ಇಳುವರಿ ದಾಖಲೆ ಯಶಸ್ವಿಯಾಗಿ ಎಟ್ಲಾಸ್‌ನಲ್ಲಿ ಸಂಗ್ರಹವಾಗಿದೆ!'));
          }}
        />
      )}
    </div>
  );
}
