import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, AlertTriangle, HelpCircle, MapPin, Layers, 
  Activity, Award, Sparkles, CheckCircle2, AlertCircle 
} from 'lucide-react';
import type { PipelineMeta, FarmContextData, FISMetadata } from '../services/farmingApi';
import { useLanguage } from '../contexts/LanguageContext';

interface FarmExecutiveHeaderProps {
  pipelineMeta?: PipelineMeta;
  farmContext?: FarmContextData;
  fisScore?: number | null;
  isFisComplete?: boolean;
  fisMetadata?: FISMetadata;
  overallStatus?: string;
  overallRisk?: string;
  overallRiskLocalized?: string;
  selectedCropName?: string;
}

export const FarmExecutiveHeader: React.FC<FarmExecutiveHeaderProps> = ({
  pipelineMeta,
  farmContext,
  fisScore,
  isFisComplete,
  fisMetadata,
  overallStatus,
  overallRisk,
  overallRiskLocalized,
  selectedCropName,
}) => {
  const { language } = useLanguage();

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  // Status color helpers
  const getStatusColor = (status?: string) => {
    if (!status || status === 'Information Unavailable') return 'bg-slate-500/10 border-slate-500/30 text-slate-400';
    if (status === 'Excellent' || status === 'उत्कृष्ट' || status === 'ಅತ್ಯುತ್ತಮ') return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400';
    if (status === 'Good' || status === 'अच्छा' || status === 'ಉತ್ತಮ') return 'bg-teal-500/10 border-teal-500/30 text-teal-600 dark:text-teal-400';
    if (status === 'Moderate' || status === 'मध्यम' || status === 'ಮಧ್ಯಮ') return 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400';
    return 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400';
  };

  const getRiskColor = (risk?: string) => {
    if (!risk || risk === 'Unavailable') return 'bg-slate-500/10 border-slate-500/30 text-slate-400';
    const r = risk.toLowerCase();
    if (r === 'low' || r === 'कम' || r === 'ಕಡಿಮೆ') return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400';
    if (r === 'moderate' || r === 'मध्यम' || r === 'ಮಧ್ಯಮ') return 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400';
    return 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400';
  };

  return (
    <div className="w-full bg-gradient-to-br from-card via-card to-secondary/30 border border-border rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
      {/* Top Bar: Title & Crop Name */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 block mb-1">
            {loc("🌾 Stage 15 Master Intelligence Synthesis", "🌾 चरण 15 मास्टर इंटेलिजेंस संश्लेषण", "🌾 ಹಂತ 15 ಮಾಸ್ಟರ್ ಕೃಷಿ ವರದಿ")}
          </span>
          <h1 className="text-2xl md:text-3xl font-serif font-black text-foreground flex items-center gap-3">
            <span>{selectedCropName ? selectedCropName.toUpperCase() : loc("FARM INTELLIGENCE REPORT", "कृषि इंटेलिजेंस रिपोर्ट", "ಕೃಷಿ ಮಾಹಿತಿ ವರದಿ")}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-sans font-bold">
              RC 2.0 Governed
            </span>
          </h1>
        </div>

        {/* Status & Risk Badges */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Badge */}
          <div className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${getStatusColor(overallStatus)}`}>
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{overallStatus || loc("Status Unavailable", "स्थिति अनुपलब्ध", "ಸ್ಥಿತಿ ಲಭ್ಯವಿಲ್ಲ")}</span>
          </div>

          {/* Risk Badge */}
          <div className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${getRiskColor(overallRisk)}`}>
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{loc("Risk:", "जोखिम:", "ಅಪಾಯ:")} {overallRiskLocalized || overallRisk || loc("Unavailable", "अनुपलब्ध", "ಲಭ್ಯವಿಲ್ಲ")}</span>
          </div>
        </div>
      </div>

      {/* Main Row: FIS Gauge + Farm Context Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Strict FIS Gauge Widget (4 Columns) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-background/60 border border-border flex items-center gap-5">
          {/* Circular Gauge / Incomplete Indicator */}
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            {fisScore !== null && fisScore !== undefined ? (
              <>
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-muted/30"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-emerald-500 transition-all duration-1000 ease-out"
                    strokeDasharray={`${fisScore}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-foreground leading-none">{fisScore}</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase">/ 100</span>
                </div>
              </>
            ) : (
              <div className="w-20 h-20 rounded-full border-2 border-dashed border-amber-500/40 bg-amber-500/5 flex flex-col items-center justify-center text-center p-2">
                <AlertTriangle className="w-5 h-5 text-amber-500 mb-0.5" />
                <span className="text-[9px] font-black uppercase text-amber-600 dark:text-amber-400 leading-tight">Partial</span>
              </div>
            )}
          </div>

          {/* FIS Details */}
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
              {loc("Farm Intelligence Score (FIS)", "फार्म इंटेलिजेंस स्कोर (FIS)", "ಕೃಷಿ ಸಾಮರ್ಥ್ಯ ಸ್ಕೋರ್ (FIS)")}
            </span>
            <div className="text-xs font-semibold text-foreground">
              {isFisComplete && fisScore !== null ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {loc("5-Component Complete Diagnostic", "5-घटक पूर्ण निदान", "೫ ಹಂತಗಳ ಪೂರ್ಣ ತಪಾಸಣೆ")}
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {loc("Incomplete Diagnostics", "अपूर्ण निदान", "ಅಪೂರ್ಣ ತಪಾಸಣೆ")}
                </span>
              )}
            </div>

            {/* Missing Component Notice if Partial */}
            {fisMetadata?.missing_components && fisMetadata.missing_components.length > 0 && (
              <div className="text-[10px] text-muted-foreground pt-1">
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {loc("Missing: ", "अनुपलब्ध: ", "ಲಭ್ಯವಿಲ್ಲ: ")}
                </span>
                {fisMetadata.missing_components.join(', ')}
              </div>
            )}
          </div>
        </div>

        {/* Farm Context Details (8 Columns) */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {/* District & Taluk */}
          <div className="p-3 rounded-xl bg-background/50 border border-border/80 space-y-0.5">
            <span className="text-[9px] font-bold uppercase text-muted-foreground flex items-center gap-1">
              <MapPin className="w-3 h-3 text-emerald-500" /> {loc("Location", "स्थान", "ಸ್ಥಳ")}
            </span>
            <p className="font-bold text-foreground truncate">
              {farmContext?.district ? farmContext.district.toUpperCase() : 'GADAG'}
              {farmContext?.taluk ? ` (${farmContext.taluk})` : ''}
            </p>
          </div>

          {/* Soil Type */}
          <div className="p-3 rounded-xl bg-background/50 border border-border/80 space-y-0.5">
            <span className="text-[9px] font-bold uppercase text-muted-foreground flex items-center gap-1">
              <Layers className="w-3 h-3 text-amber-500" /> {loc("Soil Type", "मिट्टी का प्रकार", "ಮಣ್ಣಿನ ವಿಧ")}
            </span>
            <p className="font-bold text-foreground capitalize truncate">
              {farmContext?.soil_type || 'Black Soil'}
            </p>
          </div>

          {/* Area */}
          <div className="p-3 rounded-xl bg-background/50 border border-border/80 space-y-0.5">
            <span className="text-[9px] font-bold uppercase text-muted-foreground flex items-center gap-1">
              <Activity className="w-3 h-3 text-blue-500" /> {loc("Farm Area", "खेत का आकार", "ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ")}
            </span>
            <p className="font-bold text-foreground">
              {farmContext?.farm_size_acres !== undefined ? `${farmContext.farm_size_acres} Acres` : (pipelineMeta as any)?.farm_size_acres !== undefined ? `${(pipelineMeta as any).farm_size_acres} Acres` : '-'}
            </p>
          </div>

          {/* Soil NPK & pH */}
          <div className="p-3 rounded-xl bg-background/50 border border-border/80 space-y-0.5">
            <span className="text-[9px] font-bold uppercase text-muted-foreground flex items-center gap-1">
              <Award className="w-3 h-3 text-purple-500" /> {loc("pH / NPK", "पीएच / एनपीके", "ಪಿಎಚ್ / ಎನ್‌ಪಿಕೆ")}
            </span>
            <p className="font-bold text-foreground font-mono text-[11px] truncate">
              pH {farmContext?.ph !== undefined ? farmContext.ph : '-'} | {farmContext?.nitrogen_kg_acre ?? farmContext?.nitrogen ?? '-'}:{farmContext?.phosphorus_kg_acre ?? farmContext?.phosphorus ?? '-'}:{farmContext?.potassium_kg_acre ?? farmContext?.potassium ?? '-'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmExecutiveHeader;
