import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sprout, Droplets, Calendar, ShieldAlert, BarChart3, TrendingUp, Search, SlidersHorizontal, Info, ArrowLeft,
  BookOpen, Heart, Activity, CheckCircle, Bug, Shield, HelpCircle, DollarSign, Globe, Award, Sparkles, Leaf
} from 'lucide-react';
import { CROP_DATABASE, type CropProfile, type ProblemItem } from '../data/cropDatabase';

const CROP_LIST = Object.values(CROP_DATABASE);

// Custom SVG disease & pest visualizer based on keyword
function ProblemVisualizer({ keyword }: { keyword: string }) {
  // Renders a stylized agronomic diagram with gradients
  switch (keyword) {
    case 'leaf_curl':
      return (
        <svg className="w-16 h-16 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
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
        <svg className="w-16 h-16 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      return (
        <svg className="w-16 h-16 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      return (
        <svg className="w-16 h-16 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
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
    case 'shoot_fly':
    case 'shoot_borer':
      return (
        <svg className="w-16 h-16 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 32C10 32 18 20 32 20C46 20 54 32 54 32C54 32 46 44 32 44C18 44 10 32 10 32Z" fill="#1e293b" stroke="#334155" strokeWidth="2"/>
          <circle cx="32" cy="32" r="8" fill="#e2e8f0" />
          <path d="M28 32H36" stroke="#b91c1c" strokeWidth="3"/>
          <path d="M32 28V36" stroke="#b91c1c" strokeWidth="3"/>
          <path d="M16 24L22 28" stroke="#dc2626" strokeWidth="1.5"/>
          <path d="M48 24L42 28" stroke="#dc2626" strokeWidth="1.5"/>
        </svg>
      );
    default:
      return <Bug className="w-10 h-10 text-rose-500 shrink-0" />;
  }
}

export default function CropLibrary() {
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [waterFilter, setWaterFilter] = useState('all');
  const [seasonFilter, setSeasonFilter] = useState('all');
  const [selectedCrop, setSelectedCrop] = useState<CropProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'fertilizer' | 'water' | 'pest' | 'yield' | 'market' | 'sustainability'>('overview');

  // Crop emoji lookup
  const cropEmoji: Record<string, string> = {
    jowar: '🌾', maize: '🌽', cotton: '🧵', groundnut: '🤜', bengal_gram: '🌿',
    sunflower: '🌻', bajra: '🌾', wheat: '🌾', toor_dal: '🌱', soybean: '🌳',
    rice: '🌾', sugarcane: '🍬'
  };
  const getCropEmoji = (name: string) => cropEmoji[name.toLowerCase()] || '🌱';

  const loc = <T extends any>(en: T, hi: T, kn: T): T => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const SEASON_MAP: Record<string, string> = {
    jowar: 'kharif', maize: 'kharif', cotton: 'kharif', groundnut: 'kharif',
    bajra: 'kharif', rice: 'kharif', sugarcane: 'annual', sunflower: 'rabi',
    bengal_gram: 'rabi', toor_dal: 'kharif', soybean: 'kharif', wheat: 'rabi'
  };

  const filteredCrops = CROP_LIST.filter(crop => {
    const nameStr = (crop.name + crop.nameHi + crop.nameKn).toLowerCase();
    const matchesSearch = nameStr.includes(searchQuery.toLowerCase());
    
    // Water level
    let waterLvl = 'moderate';
    if (crop.water.waterNeed.toLowerCase().includes('low')) waterLvl = 'low';
    if (crop.water.waterNeed.toLowerCase().includes('high') || crop.water.waterNeed.toLowerCase().includes('extreme')) waterLvl = 'high';
    const matchesWater = waterFilter === 'all' || waterLvl === waterFilter;

    // Season
    const cropSeason = SEASON_MAP[crop.id] || 'kharif';
    const matchesSeason = seasonFilter === 'all' || cropSeason === seasonFilter;

    return matchesSearch && matchesWater && matchesSeason;
  });

  return (
    <div className="flex-1 bg-background py-12 px-4 transition-colors duration-300">
      <div className="container mx-auto max-w-6xl space-y-10">
        
        <AnimatePresence mode="wait">
          {!selectedCrop ? (
            <motion.div
              key="list-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-10"
            >
              {/* Header Section */}
              <div className="text-center max-w-2xl mx-auto space-y-4">
                <span className="text-emerald-700 dark:text-emerald-400 font-extrabold tracking-widest text-xs uppercase block">
                  {loc("Encyclopedic Knowledge Hub", "कृषि ज्ञान विश्वकोश", "ಕೃಷಿ ಜ್ಞಾನ ವಿಶ್ವಕೋಶ")}
                </span>
                <h1 className="text-4xl md:text-5xl font-serif font-black text-foreground">
                  {loc("Crop Knowledge Hub", "फसल ज्ञान केंद्र", "ಬೆಳೆ ಜ್ಞಾನ ಕೇಂದ್ರ")}
                </h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {loc(
                    "Click on any regional crop profile to open a complete farming encyclopedia. Learn growth stages, detailed chemical schedules, water criticalities, disease prevention maps, and profit potentials.",
                    "एक संपूर्ण कृषि विश्वकोश खोलने के लिए किसी भी फसल प्रोफाइल पर क्लिक करें। विकास चरणों, सटीक रासायनिक उर्वरक कार्यक्रम, सिंचाई की आवश्यकता, रोग नियंत्रण विधियों और लाभ क्षमता को जानें।",
                    "ಸಂಪೂರ್ಣ ಕೃಷಿ ಮಾಹಿತಿಯನ್ನು ತಿಳಿಯಲು ಕೆಳಗೆ ನೀಡಲಾದ ಬೆಳೆಯ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ. ಹಂತಗಳು, ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣ, ನೀರಾವರಿ ಪದ್ಧತಿ, ರೋಗ ತಡೆಗಟ್ಟುವಿಕೆ ಮತ್ತು ಲಾಭದ ವಿವರ ಇಲ್ಲಿದೆ."
                  )}
                </p>
              </div>

              {/* Filter Controls */}
              <div className="p-4 rounded-2xl glass-panel flex flex-col md:flex-row gap-4 items-start justify-between shadow-sm">
                <div className="relative w-full md:max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder={loc("Search crop by name...", "फसल खोजें...", "ಬೆಳೆ ಹುಡುಕಿ...")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-border bg-background/50 focus:outline-none focus:border-emerald-600/50"
                  />
                </div>

                <div className="flex flex-wrap gap-3 w-full md:w-auto">
                  {/* Season filter */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">Season:</span>
                    {[{v:'all',l:'All'},{v:'kharif',l:'🌧️ Kharif'},{v:'rabi',l:'❄️ Rabi'},{v:'annual',l:'☀️ Annual'}].map(s => (
                      <button key={s.v} onClick={() => setSeasonFilter(s.v)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                          seasonFilter === s.v ? 'bg-emerald-700 text-white dark:bg-emerald-600' : 'bg-card border border-border text-muted-foreground hover:bg-emerald-500/5'
                        }`}>{s.l}</button>
                    ))}
                  </div>
                  {/* Water filter */}
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-[10px] font-black text-muted-foreground">💧</span>
                    {['all', 'low', 'moderate', 'high'].map((lvl) => (
                      <button key={lvl} onClick={() => setWaterFilter(lvl)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer capitalize ${
                          waterFilter === lvl ? 'bg-emerald-700 text-white dark:bg-emerald-600' : 'bg-card border border-border text-muted-foreground hover:bg-emerald-500/5'
                        }`}>{lvl === 'all' ? loc("All", "सभी", "ಎಲ್ಲವೂ") : lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Crops Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredCrops.map((crop) => {
                  const waterNeed = crop.water.waterNeed.toLowerCase();
                  const isHighWater = waterNeed.includes('high') || waterNeed.includes('extreme');
                  const isLowWater  = waterNeed.includes('low');
                  const waterDot    = isHighWater ? '🔴' : isLowWater ? '🟢' : '🟡';
                  const cropSeason  = SEASON_MAP[crop.id] || 'kharif';
                  const seasonLabel = cropSeason === 'kharif' ? '🌧️ Kharif' : cropSeason === 'rabi' ? '❄️ Rabi' : '☀️ Annual';
                  const demandHigh  = crop.market.demand.toLowerCase().includes('high') || crop.market.demand.toLowerCase().includes('very high');

                  return (
                    <motion.div
                      whileHover={{ y: -4 }}
                      key={crop.id}
                      onClick={() => { setSelectedCrop(crop); setActiveTab('overview'); }}
                      className="p-5 rounded-2xl border border-border bg-card cursor-pointer relative overflow-hidden flex flex-col justify-between h-[290px] hover:border-emerald-500/40 hover:shadow-lg transition-all group"
                    >
                      {/* Top row: emoji + season badge */}
                      <div className="flex justify-between items-start">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 dark:bg-emerald-400/10 flex items-center justify-center text-2xl">
                          {getCropEmoji(crop.id)}
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-slate-100 dark:bg-slate-800 text-muted-foreground border border-border">
                          {seasonLabel}
                        </span>
                      </div>

                      {/* Name + tagline */}
                      <div className="mt-3 space-y-1">
                        <h3 className="text-xl font-serif font-black text-foreground">
                          {loc(crop.name, crop.nameHi, crop.nameKn)}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {loc(crop.tagline, crop.taglineHi, crop.taglineKn)}
                        </p>
                      </div>

                      {/* Water risk + demand row */}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] font-bold text-muted-foreground">Water: {waterDot}</span>
                        {demandHigh && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                            {loc('High Demand', 'उच्च मांग', 'ಹೆಚ್ಚು ಬೇಡಿಕೆ')}
                          </span>
                        )}
                      </div>

                      {/* Bottom footer */}
                      <div className="pt-3 border-t border-border/40 grid grid-cols-2 gap-2 text-[10px]">
                        <div>
                          <span className="text-muted-foreground block font-bold">{loc("Duration", "अवधि", "ಬೆಳೆ ಅವಧಿ")}</span>
                          <span className="font-extrabold text-foreground">{loc(crop.duration, crop.durationHi, crop.durationKn)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block font-bold">{loc("Mandi", "मंडी", "ಮಾರ್ಕೆಟ್")}</span>
                          <span className={`font-extrabold ${demandHigh ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'}`}>
                            {loc(crop.market.demand.split(' ')[0], crop.market.demandHi.split(' ')[0], crop.market.demandKn.split(' ')[0])}
                          </span>
                        </div>
                      </div>

                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-emerald-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
                    </motion.div>
                  );
                })}

                {filteredCrops.length === 0 && (
                  <div className="col-span-full py-16 text-center text-muted-foreground text-sm font-semibold">
                    {loc("No crops match your search criteria.", "कोई भी फसल आपकी खोज से मेल नहीं खाती।", "ಯಾವುದೇ ಬೆಳೆ ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ.")}
                  </div>
                )}
              </div>

              {/* Bottom CTA */}
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="mt-6 p-6 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-500/8 to-teal-500/8 flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">{loc('Ready to farm?', 'खेती शुरू करें?', 'ಬೇಸಾಯ ಮಾಡಲು ಸಿದ್ಧ?')}</p>
                  <p className="text-lg font-serif font-black text-foreground mt-0.5">{loc('Analyze your farm soil & get AI crop plan', 'अपनी मृदा का विश्लेषण करें और AI फसल योजना प्राप्त करें', 'ಮಣ್ಣು ವಿಶ್ಲೇಷಣೆ ಮಾಡಿ ಮತ್ತು AI ಬೆಳೆ ಯೋಜನೆ ಪಡೆಯಿರಿ')}</p>
                </div>
                <a href="/setup"
                  className="shrink-0 px-8 py-3 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 text-white font-black rounded-2xl text-sm tracking-wider transition-all shadow-lg">
                  🧪 {loc('Analyze My Farm', 'मेरे खेत का विश्लेषण', 'ನನ್ನ ಹೊಲ ವಿಶ್ಲೇಷಿಸಿ')}
                </a>
              </motion.div>
            </motion.div>
          ) : (
            // Detailed FULL-PAGE Center
            <motion.div
              key="detail-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Back Button and Crop Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCrop(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors bg-transparent border-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{loc("Back to reference library", "पुस्तकालय में वापस जाएं", "ಗ್ರಂಥಾಲಯಕ್ಕೆ ಹಿಂತಿರುಗಿ")}</span>
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                      <Sprout className="w-7 h-7" />
                    </div>
                    <div>
                      <h1 className="text-3xl font-serif font-black text-foreground">
                        {loc(selectedCrop.name, selectedCrop.nameHi, selectedCrop.nameKn)}
                      </h1>
                      <p className="text-xs text-muted-foreground font-semibold">
                        {loc(selectedCrop.tagline, selectedCrop.taglineHi, selectedCrop.taglineKn)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <span className="px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-extrabold text-foreground">
                    📅 {loc(selectedCrop.duration, selectedCrop.durationHi, selectedCrop.durationKn)}
                  </span>
                  <span className="px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-extrabold text-foreground">
                    💧 {loc(selectedCrop.water.waterNeed, selectedCrop.water.waterNeed, selectedCrop.water.waterNeed).split(' ')[0]}
                  </span>
                </div>
              </div>

              {/* Tab Navigation Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Sidebar Tab Controller */}
                <div className="lg:col-span-3 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
                  {[
                    { id: 'overview', label: loc('🌾 Growth Stages', '🌾 विकास चरण', '🌾 ಬೆಳವಣಿಗೆಯ ಹಂತಗಳು'), icon: Calendar },
                    { id: 'fertilizer', label: loc('🧪 Nutrition split', '🧪 उर्वरक मात्रा', '🧪 ರಸಗೊಬ್ಬರ ಕಂತುಗಳು'), icon: BarChart3 },
                    { id: 'water', label: loc('💧 Water needs', '💧 सिंचाई योजना', '💧 ನೀರಾವರಿ ಪದ್ಧತಿ'), icon: Droplets },
                    { id: 'pest', label: loc('🐛 Diseases & Pests', '🐛 रोग और कीट', '🐛 ಕೀಟ ಮತ್ತು ರೋಗಗಳು'), icon: ShieldAlert },
                    { id: 'yield', label: loc('📈 Yield & harvest', '📈 उपज और कटाई', '📈 ಇಳುವರಿ ಮತ್ತು ಕಟಾವು'), icon: Award },
                    { id: 'market', label: loc('📊 APMC Mandi', '📊 एपीएमसी मंडी', '📊 ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ'), icon: Globe },
                    { id: 'sustainability', label: loc('🌱 Sustainability', '🌱 स्थिरता प्रोफाइल', '🌱 ಸುಸ್ಥಿರತೆ ವಿವರ'), icon: Leaf }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-left text-xs font-black tracking-wide uppercase transition-all shrink-0 cursor-pointer ${
                          activeTab === tab.id
                            ? 'bg-emerald-700 text-white dark:bg-emerald-600 shadow-md scale-[1.01]'
                            : 'bg-card border border-border text-muted-foreground hover:bg-emerald-500/5'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Content display */}
                <div className="lg:col-span-9 p-6 sm:p-8 rounded-3xl border border-border bg-card shadow-sm min-h-[450px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      
                      {/* TAB 1: OVERVIEW & STAGES */}
                      {activeTab === 'overview' && (
                        <div className="space-y-6">
                          <h2 className="text-2xl font-serif font-black text-foreground border-b border-border/40 pb-2">
                            {loc("Overview & Lifecycle stages", "अवलोकन और विकास चरण", "ಪರಿಚಯ ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಹಂತಗಳು")}
                          </h2>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="p-4 rounded-xl bg-emerald-500/[0.02] border border-border">
                              <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 block mb-1">🌤️ Ideal Climate</span>
                              <p className="text-xs font-extrabold text-foreground">{loc(selectedCrop.climate, selectedCrop.climateHi, selectedCrop.climateKn)}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-emerald-500/[0.02] border border-border">
                              <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 block mb-1">🌍 Soil Requirements</span>
                              <p className="text-xs font-extrabold text-foreground">{loc(selectedCrop.soil, selectedCrop.soilHi, selectedCrop.soilKn)}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-emerald-500/[0.02] border border-border">
                              <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 block mb-1">📈 Mandi Demand</span>
                              <p className="text-xs font-extrabold text-foreground">{loc(selectedCrop.market.demand, selectedCrop.market.demandHi, selectedCrop.market.demandKn)}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-emerald-500/[0.02] border border-border">
                              <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 block mb-1">📅 Growing Duration</span>
                              <p className="text-xs font-extrabold text-foreground">{loc(selectedCrop.duration, selectedCrop.durationHi, selectedCrop.durationKn)}</p>
                            </div>
                          </div>

                          {/* 6 Stages Vertical Timeline */}
                          <div className="space-y-4 pt-4">
                            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block">{loc("Stage-by-Stage Lifecycle Actions", "चरण-दर-चरण जीवन चक्र कार्य", "ಹಂತ-ಹಂತದ ಕೃಷಿ ಚಟುವಟಿಕೆಗಳು")}</span>
                            <div className="relative pl-6 border-l-2 border-emerald-500/20 space-y-6">
                              {selectedCrop.stages.map((stage, i) => (
                                <div key={i} className="relative">
                                  <div className="absolute left-[-31px] top-0.5 w-4.5 h-4.5 rounded-full bg-card border-2 border-emerald-600 flex items-center justify-center text-[9px] font-black text-emerald-700 dark:text-emerald-400">
                                    {i + 1}
                                  </div>
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <h4 className="text-sm font-extrabold text-foreground">{loc(stage.name, stage.nameHi, stage.nameKn)}</h4>
                                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-[9px] font-black text-emerald-700 dark:text-emerald-400">{stage.dayRange}</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground leading-relaxed">{loc(stage.actions, stage.actionsHi, stage.actionsKn)}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TAB 2: FERTILIZER REQUIREMENT */}
                      {activeTab === 'fertilizer' && (
                        <div className="space-y-6">
                          <h2 className="text-2xl font-serif font-black text-foreground border-b border-border/40 pb-2">
                            {loc("Subsidized NPK Split Application Guide", "उर्वरक मात्रा और समय योजना", "ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣ ಮತ್ತು ಹಂತಗಳು")}
                          </h2>

                          <div className="space-y-4">
                            <div className="p-5 rounded-2xl border border-border bg-emerald-500/[0.01] flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-400">
                                <Info className="w-5 h-5" />
                              </div>
                              <div className="text-xs space-y-1 leading-relaxed">
                                <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider block">🚜 Basal Application (Sowing)</span>
                                <p className="text-foreground font-semibold">{loc(selectedCrop.fertilizers.basal, selectedCrop.fertilizers.basalHi, selectedCrop.fertilizers.basalKn)}</p>
                              </div>
                            </div>

                            <div className="p-5 rounded-2xl border border-border bg-emerald-500/[0.01] flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 text-amber-700 dark:text-amber-400">
                                <Calendar className="w-5 h-5" />
                              </div>
                              <div className="text-xs space-y-1 leading-relaxed">
                                <span className="text-[10px] font-black uppercase text-amber-700 dark:text-amber-400 tracking-wider block">⏱️ Top Dressing splits (DAS)</span>
                                <p className="text-foreground font-semibold">{loc(selectedCrop.fertilizers.topDressing, selectedCrop.fertilizers.topDressingHi, selectedCrop.fertilizers.topDressingKn)}</p>
                              </div>
                            </div>

                            <div className="p-5 rounded-2xl border border-border bg-emerald-500/[0.01] flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center shrink-0 text-indigo-700 dark:text-indigo-400">
                                <Sparkles className="w-5 h-5" />
                              </div>
                              <div className="text-xs space-y-1 leading-relaxed">
                                <span className="text-[10px] font-black uppercase text-indigo-700 dark:text-indigo-400 tracking-wider block">🧪 Micronutrient spray protocol</span>
                                <p className="text-foreground font-semibold">{loc(selectedCrop.fertilizers.micronutrients, selectedCrop.fertilizers.micronutrientsHi, selectedCrop.fertilizers.micronutrientsKn)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TAB 3: WATER REQUIREMENT */}
                      {activeTab === 'water' && (
                        <div className="space-y-6">
                          <h2 className="text-2xl font-serif font-black text-foreground border-b border-border/40 pb-2">
                            {loc("Irrigation Scheduling & Water needs", "सिंचाई और पानी की आवश्यकता", "ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ ಮತ್ತು ನೀರಿನ ಬೇಡಿಕೆ")}
                          </h2>

                          <div className="p-5 rounded-2xl border border-blue-500/20 bg-blue-500/[0.02] flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 text-blue-700 dark:text-blue-400">
                              <Droplets className="w-5 h-5" />
                            </div>
                            <div className="text-xs space-y-1 leading-relaxed">
                              <span className="text-[10px] font-black uppercase text-blue-700 dark:text-blue-400 tracking-wider block">🚨 Critical Watering Stages (Water stress penalty: 30% yield loss)</span>
                              <p className="text-foreground font-extrabold">{loc(selectedCrop.water.criticalStage, selectedCrop.water.criticalStageHi, selectedCrop.water.criticalStageKn)}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                            <div className="p-5 rounded-2xl border border-border bg-card space-y-2 text-xs">
                              <span className="text-[9px] font-black uppercase text-muted-foreground block">Water Need</span>
                              <p className="text-base font-extrabold text-foreground">{selectedCrop.water.waterNeed}</p>
                            </div>

                            <div className="p-5 rounded-2xl border border-border bg-card space-y-3 text-xs">
                              <span className="text-[9px] font-black uppercase text-muted-foreground block">Irrigation Methods</span>
                              <div className="space-y-1.5 font-bold text-foreground">
                                {loc(
                                  selectedCrop.water.methods, 
                                  selectedCrop.water.methodsHi, 
                                  selectedCrop.water.methodsKn
                                ).map((m, i) => (
                                  <div key={i} className="flex gap-2 items-center">
                                    <span className="text-emerald-600">✓</span>
                                    <p>{m}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TAB 4: DISEASES & PESTS */}
                      {activeTab === 'pest' && (
                        <div className="space-y-8">
                          
                          {/* Diseases section */}
                          <div className="space-y-4">
                            <h3 className="text-xl font-serif font-black text-foreground border-b border-border/40 pb-1 flex items-center gap-2">
                              <ShieldAlert className="w-5 h-5 text-rose-600" />
                              <span>{loc("Common Plant Diseases", "सामान्य फसल रोग", "ಪ್ರಮುಖ ಬೆಳೆ ರೋಗಗಳು")}</span>
                            </h3>

                            <div className="space-y-6">
                              {selectedCrop.diseases.map((dis, idx) => (
                                <div key={idx} className="p-5 rounded-2xl border border-border bg-card flex flex-col sm:flex-row gap-5 items-start">
                                  <ProblemVisualizer keyword={dis.imageKeyword} />
                                  
                                  <div className="space-y-2 text-xs">
                                    <h4 className="text-base font-black text-foreground">{loc(dis.name, dis.nameHi, dis.nameKn)}</h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 leading-relaxed">
                                      <div className="md:col-span-4">
                                        <span className="text-[9px] font-black uppercase text-rose-700 dark:text-rose-400 block">Symptoms</span>
                                        <p className="text-foreground font-semibold">{loc(dis.symptoms, dis.symptomsHi, dis.symptomsKn)}</p>
                                      </div>
                                      <div className="md:col-span-4">
                                        <span className="text-[9px] font-black uppercase text-rose-700 dark:text-rose-400 block">Causes</span>
                                        <p className="text-muted-foreground">{loc(dis.causes, dis.causesHi, dis.causesKn)}</p>
                                      </div>
                                      <div className="md:col-span-4">
                                        <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 block">Treatment</span>
                                        <p className="text-foreground font-bold">{loc(dis.treatment, dis.treatmentHi, dis.treatmentKn)}</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Pests section */}
                          <div className="space-y-4 pt-4">
                            <h3 className="text-xl font-serif font-black text-foreground border-b border-border/40 pb-1 flex items-center gap-2">
                              <Bug className="w-5 h-5 text-amber-600" />
                              <span>{loc("Key Pest vector threats", "प्रमुख हानिकारक कीट", "ಪ್ರಮುಖ ಕೀಟ ಬಾಧೆಗಳು")}</span>
                            </h3>

                            <div className="space-y-6">
                              {selectedCrop.pests.map((pest, idx) => (
                                <div key={idx} className="p-5 rounded-2xl border border-border bg-card flex flex-col sm:flex-row gap-5 items-start">
                                  <ProblemVisualizer keyword={pest.imageKeyword} />

                                  <div className="space-y-2 text-xs">
                                    <h4 className="text-base font-black text-foreground">{loc(pest.name, pest.nameHi, pest.nameKn)}</h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 leading-relaxed">
                                      <div className="md:col-span-4">
                                        <span className="text-[9px] font-black uppercase text-amber-700 dark:text-amber-400 block">Symptoms</span>
                                        <p className="text-foreground font-semibold">{loc(pest.symptoms, pest.symptomsHi, pest.symptomsKn)}</p>
                                      </div>
                                      <div className="md:col-span-4">
                                        <span className="text-[9px] font-black uppercase text-amber-700 dark:text-amber-400 block">Damage</span>
                                        <p className="text-muted-foreground">{loc(pest.damage, pest.damageHi, pest.damageKn)}</p>
                                      </div>
                                      <div className="md:col-span-4">
                                        <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 block">Control Measures</span>
                                        <p className="text-foreground font-bold">{loc(pest.control, pest.controlHi, pest.controlKn)}</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      )}

                      {/* TAB 5: YIELD & HARVEST */}
                      {activeTab === 'yield' && (
                        <div className="space-y-6">
                          <h2 className="text-2xl font-serif font-black text-foreground border-b border-border/40 pb-2">
                            {loc("Yield projections & Harvesting guide", "अपेक्षित उपज और कटाई निर्देश", "ಇಳುವರಿ ಮತ್ತು ಕಟಾವು ಮಾರ್ಗದರ್ಶನ")}
                          </h2>

                          {/* Yield comparison cards */}
                          <div className="space-y-3">
                            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest block">{loc("Agronomic Yield Potential (per acre)", "कृषि उपज क्षमता विवरण (प्रति एकड़)", "ಇಳುವರಿ ಸಾಮರ್ಥ್ಯದ ವಿವರ (ಪ್ರತಿ ಎಕರೆಗೆ)")}</span>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/[0.01] space-y-1 text-xs">
                                <span className="font-extrabold text-rose-700 dark:text-rose-400 block">Traditional farming</span>
                                <p className="text-sm font-black text-foreground">{selectedCrop.yields.traditional.split('(')[0]}</p>
                                <p className="text-[10px] text-muted-foreground">{selectedCrop.yields.traditional.includes('(') ? `(${selectedCrop.yields.traditional.split('(')[1]}` : ''}</p>
                              </div>
                              <div className="p-4 rounded-xl border border-border bg-card space-y-1 text-xs">
                                <span className="font-extrabold text-muted-foreground block">Improved practices</span>
                                <p className="text-sm font-black text-foreground">{selectedCrop.yields.improved.split('(')[0]}</p>
                                <p className="text-[10px] text-muted-foreground">{selectedCrop.yields.improved.includes('(') ? `(${selectedCrop.yields.improved.split('(')[1]}` : ''}</p>
                              </div>
                              <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.02] space-y-1 text-xs">
                                <span className="font-extrabold text-emerald-700 dark:text-emerald-400 block">FertiOpt AI optimized</span>
                                <p className="text-sm font-black text-foreground">{selectedCrop.yields.optimized.split('(')[0]}</p>
                                <p className="text-[10px] text-muted-foreground">{selectedCrop.yields.optimized.includes('(') ? `(${selectedCrop.yields.optimized.split('(')[1]}` : ''}</p>
                              </div>
                            </div>
                          </div>

                          {/* Harvesting guides */}
                          <div className="space-y-4 pt-2">
                            <div className="p-5 rounded-2xl border border-border bg-card space-y-3 text-xs leading-relaxed">
                              <span className="text-[9px] font-black uppercase text-foreground tracking-wider block">⏱️ When to harvest</span>
                              <p className="text-foreground font-semibold">{loc(selectedCrop.harvest.when, selectedCrop.harvest.whenHi, selectedCrop.harvest.whenKn)}</p>
                              
                              <span className="text-[9px] font-black uppercase text-foreground tracking-wider block pt-2">🌾 Harvesting protocol</span>
                              <p>{loc(selectedCrop.harvest.how, selectedCrop.harvest.howHi, selectedCrop.harvest.howKn)}</p>

                              <span className="text-[9px] font-black uppercase text-foreground tracking-wider block pt-2">📦 Storage tips (Moisture safety bounds)</span>
                              <p className="font-bold">{loc(selectedCrop.harvest.storage, selectedCrop.harvest.storageHi, selectedCrop.harvest.storageKn)}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TAB 6: MARKET INFO */}
                      {activeTab === 'market' && (
                        <div className="space-y-6">
                          <h2 className="text-2xl font-serif font-black text-foreground border-b border-border/40 pb-2">
                            {loc("APMC Mandi & Government MSP support", "एपीएमसी मंडी और सरकारी न्यूनतम समर्थन मूल्य (MSP)", "ಎಪಿಎಂಸಿ ಮತ್ತು ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ ವಿವರ")}
                          </h2>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                            
                            <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
                              <div>
                                <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">Best selling months</span>
                                <p className="text-sm font-extrabold text-foreground">{loc(selectedCrop.market.months, selectedCrop.market.monthsHi, selectedCrop.market.monthsKn)}</p>
                              </div>
                              <div>
                                <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">Government MSP</span>
                                <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">{selectedCrop.market.msp}</p>
                              </div>
                            </div>

                            <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
                              <div>
                                <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">Mandi Demand Cluster</span>
                                <p className="text-sm font-extrabold text-foreground">{loc(selectedCrop.market.demand, selectedCrop.market.demandHi, selectedCrop.market.demandKn)}</p>
                              </div>
                              <div>
                                <span className="text-[9px] font-black uppercase text-muted-foreground block mb-0.5">Net Profit Potential</span>
                                <p className="text-sm font-extrabold text-foreground">{loc(selectedCrop.market.profit, selectedCrop.market.profitHi, selectedCrop.market.profitKn)}</p>
                              </div>
                            </div>

                          </div>
                        </div>
                      )}

                      {/* TAB 7: SUSTAINABILITY PROFILE */}
                      {activeTab === 'sustainability' && (() => {
                        const getSustainabilityProfile = (cropId: string) => {
                          const key = cropId.toLowerCase().trim();
                          if (['jowar', 'bajra', 'sunflower'].includes(key)) {
                            return {
                              score: 92,
                              water: loc('Low', 'कम', 'ಕಡಿಮೆ'),
                              chem: loc('Low', 'कम', 'ಕಡಿಮೆ'),
                              organic: loc('High', 'उच्च', 'ಹೆಚ್ಚು'),
                              climate: loc('High', 'उच्च', 'ಹೆಚ್ಚು'),
                              desc: loc(
                                'Highly climate-resilient crop with minimal chemical fertilizer dependency and low water requirements, making it ideal for sustainable dryland farming.',
                                'न्यूनतम रासायनिक उर्वरक निर्भरता और कम पानी की आवश्यकता वाली अत्यधिक जलवायु-अनुकूल फसल, जो इसे सतत शुष्क भूमि कृषि के लिए आदर्श बनाती है।',
                                'ಕಡಿಮೆ ರಾಸಾಯನಿಕ ಮತ್ತು ನೀರಿನ ಅಗತ್ಯತೆಯಿರುವ ಈ ಬೆಳೆಯು ಅತ್ಯಂತ ಹವಾಮಾನ ನಿರೋಧಕವಾಗಿದ್ದು, ಒಣಭೂಮಿ ಬೇಸಾಯಕ್ಕೆ ಸೂಕ್ತವಾಗಿದೆ.'
                              )
                            };
                          } else if (['groundnut', 'soybean', 'bengal_gram', 'toor_dal'].includes(key)) {
                            return {
                              score: 88,
                              water: loc('Low to Moderate', 'कम से मध्यम', 'ಕಡಿಮೆ ಅಥವಾ ಸಾಧಾರಣ'),
                              chem: loc('Low', 'कम', 'ಕಡಿಮೆ'),
                              organic: loc('High (Nitrogen Fixing)', 'उच्च (नाइट्रोजन स्थिरीकरण)', 'ಹೆಚ್ಚು (ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣ)'),
                              climate: loc('High', 'उच्च', 'ಹೆಚ್ಚು'),
                              desc: loc(
                                'Leguminous nitrogen-fixing crop that naturally enriches soil biology, requiring low chemical nitrogen additions and moderate watering.',
                                'फलीदार नाइट्रोजन-स्थिरीकरण करने वाली फसल जो स्वाभाविक रूप से मिट्टी के जीव विज्ञान को समृद्ध करती है, जिसके लिए कम रासायनिक नाइट्रोजन और मध्यम सिंचाई की आवश्यकता होती है।',
                                'ದ್ವಿದಳ ಧಾನ್ಯದ ಬೆಳೆಯಾಗಿದ್ದು ನೈಸರ್ಗಿಕವಾಗಿ ಮಣ್ಣಿನ ಸಾರಜನಕ ಹೆಚ್ಚಿಸುತ್ತದೆ. ಕಡಿಮೆ ರಾಸಾಯನಿಕ ಹಾಗೂ ಸಾಧಾರಣ ನೀರಿನ ಅಗತ್ಯವಿರುತ್ತದೆ.'
                              )
                            };
                          } else if (['cotton', 'rice', 'sugarcane'].includes(key)) {
                            return {
                              score: 65,
                              water: loc('High', 'उच्च', 'ಹೆಚ್ಚು'),
                              chem: loc('High', 'उच्च', 'ಹೆಚ್ಚು'),
                              organic: loc('Medium', 'मध्यम', 'ಮಧ್ಯಮ'),
                              climate: loc('Medium', 'मध्यम', 'ಮಧ್ಯಮ'),
                              desc: loc(
                                'Resource-intensive cash crop with significant chemical and water dependencies. Adopting the FertiOpt AI balanced organic plan is crucial to mitigate long-term soil degradation.',
                                'महत्वपूर्ण रासायनिक और जल निर्भरता वाली संसाधन-गहन नकदी फसल। दीर्घकालिक मिट्टी के क्षरण को कम करने के लिए FertiOpt AI संतुलित जैविक योजना को अपनाना महत्वपूर्ण है।',
                                'ಹೆಚ್ಚಿನ ರಾಸಾಯನಿಕ ಹಾಗೂ ನೀರಿನ ಅಗತ್ಯವಿರುವ ಬೆಳೆ. ದೀರ್ಘಕಾಲದ ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ಕಾಪಾಡಲು ಫರ್ಟಿಆಪ್ಟ್ ಎಐ ಸಾವಯವ-ರಾಸಾಯನಿಕ ಸಮತೋಲನ ಪದ್ಧತಿ ಅಗತ್ಯ.'
                              )
                            };
                          } else {
                            return {
                              score: 78,
                              water: loc('Moderate', 'मध्यम', 'ಸಾಧಾರಣ'),
                              chem: loc('Moderate', 'मध्यम', 'ಸಾಧಾರಣ'),
                              organic: loc('High', 'उच्च', 'ಹೆಚ್ಚು'),
                              climate: loc('High', 'उच्च', 'ಹೆಚ್ಚು'),
                              desc: loc(
                                'Moderately resource-demanding crop showing high compatibility with biofertilizers and organic composts, yielding stable profits under balanced management.',
                                'जैव उर्वरकों और जैविक खादों के साथ उच्च अनुकूलता दिखाने वाली मध्यम संसाधन-मांग वाली फसल, संतुलित प्रबंधन के तहत स्थिर लाभ देती है।',
                                'ಸಾಧಾರಣ ಸಂಪನ್ಮೂಲ ಬೇಡುವ ಬೆಳೆ. ಜೈವಿಕ ಹಾಗೂ ಸಾವಯವ ಗೊಬ್ಬರಗಳಿಗೆ ಉತ್ತಮವಾಗಿ ಸ್ಪಂದಿಸುತ್ತದೆ.'
                              )
                            };
                          }
                        };
                        const profile = getSustainabilityProfile(selectedCrop.id);
                        return (
                          <div className="space-y-6">
                            <h2 className="text-2xl font-serif font-black text-foreground border-b border-border/40 pb-2 flex items-center gap-2">
                              <Leaf className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                              {loc("🌱 Crop Sustainability Profile", "🌱 फसल स्थिरता प्रोफाइल", "🌱 ಬೆಳೆ ಸುಸ್ಥಿರತೆ ವಿವರ")}
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                              {/* Left circle score */}
                              <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.02] shadow-sm">
                                <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{loc('Sustainability Score', 'स्थिरता स्कोर', 'ಸುಸ್ಥಿರತೆ ಸ್ಕೋರ್')}</span>
                                <span className={`text-5xl font-black mt-3 ${profile.score >= 85 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
                                  {profile.score}
                                </span>
                                <span className="text-[11px] text-muted-foreground mt-1">/ 100</span>
                                <div className="mt-4 w-full bg-secondary h-2 rounded-full overflow-hidden">
                                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${profile.score}%` }} />
                                </div>
                              </div>

                              {/* Right detailed specifications */}
                              <div className="md:col-span-8 grid grid-cols-2 gap-4 text-xs font-bold">
                                <div className="p-4 rounded-xl border border-border bg-card space-y-1">
                                  <span className="text-[9px] uppercase font-black text-muted-foreground">{loc('Water Requirement', 'पानी की आवश्यकता', 'ನೀರಿನ ಅವಶ್ಯಕತೆ')}</span>
                                  <p className="text-sm font-black text-foreground">{profile.water}</p>
                                </div>
                                <div className="p-4 rounded-xl border border-border bg-card space-y-1">
                                  <span className="text-[9px] uppercase font-black text-muted-foreground">{loc('Chemical Dependency', 'रासायनिक निर्भरता', 'ರಾಸಾಯನಿಕ ಅವಲಂಬನೆ')}</span>
                                  <p className="text-sm font-black text-rose-600 dark:text-rose-400">{profile.chem}</p>
                                </div>
                                <div className="p-4 rounded-xl border border-border bg-card space-y-1 col-span-2">
                                  <span className="text-[9px] uppercase font-black text-muted-foreground">{loc('Organic Compatibility', 'जैविक अनुकूलता', 'ಸಾವಯವ ಹೊಂದಾಣಿಕೆ')}</span>
                                  <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">{profile.organic}</p>
                                </div>
                                <div className="p-4 rounded-xl border border-border bg-card space-y-1 col-span-2">
                                  <span className="text-[9px] uppercase font-black text-muted-foreground">{loc('Climate Resilience', 'जलवायु अनुकूलता', 'ಹವಾಮಾನ ಸ್ಥಿತಿಸ್ಥಾಪಕತ್ವ')}</span>
                                  <p className="text-sm font-black text-foreground">{profile.climate}</p>
                                </div>
                              </div>
                            </div>

                            {/* Description card */}
                            <div className="p-5 rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.01] text-xs leading-relaxed text-foreground font-semibold">
                              <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider block mb-1">{loc('Sustainability Summary', 'स्थिरता सारांश', 'ಸುಸ್ಥಿರತೆ ಸಾರಾಂಶ')}</span>
                              <p>{profile.desc}</p>
                            </div>
                          </div>
                        );
                      })()}

                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
