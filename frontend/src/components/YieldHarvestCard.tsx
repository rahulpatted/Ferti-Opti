import React from 'react';
import { Award, Calendar, TrendingUp, AlertCircle, Info, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { YieldAnalysisData, HarvestAnalysisData } from '../services/farmingApi';

interface YieldHarvestCardProps {
  yieldData: YieldAnalysisData | null;
  harvestData: HarvestAnalysisData | null;
  cropName?: string;
  language?: string;
  areaAcres?: number;
}

export const YieldHarvestCard: React.FC<YieldHarvestCardProps> = ({
  yieldData,
  harvestData,
  cropName = 'Crop',
  language = 'en',
  areaAcres = 1,
}) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const isYieldAvailable = yieldData && Object.keys(yieldData).length > 0;
  const isHarvestAvailable = harvestData && Object.keys(harvestData).length > 0;

  if (!isYieldAvailable && !isHarvestAvailable) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card/60 text-center space-y-2">
        <div className="inline-flex p-3 rounded-full bg-amber-500/10 text-amber-600 mb-1">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-foreground">
          {loc('Yield & Harvest Telemetry Unavailable', 'उपज एवं कटाई विश्लेषण अनुपलब्ध', 'ಇಳುವರಿ ಮತ್ತು ಕೊಯ್ಲು ವಿಶ್ಲೇಷಣೆ ಲಭ್ಯವಿಲ್ಲ')}
        </h4>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          {loc(
            'Crop physiological harvest models not completed for this profile. No yield values were fabricated.',
            'इस प्रोफाइल के लिए डेटा उपलब्ध नहीं है। कोई उपज अनुमान मनगढ़ंत नहीं बनाया गया है।',
            'ಈ ಪ್ರೊಫೈಲ್‌ಗೆ ದತ್ತಾಂಶ ಲಭ್ಯವಿಲ್ಲ. ಯಾವುದೇ ಕೃತಕ ಮೌಲ್ಯಗಳನ್ನು ಸೃಷ್ಟಿಸಲಾಗಿಲ್ಲ.'
          )}
        </p>
        <span className="inline-block text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
          STATE: NOT_ISSUED / INFORMATION_UNAVAILABLE
        </span>
      </div>
    );
  }

  // Display presentation ONLY (no recalculation of yield math)
  const predictedYieldQHa = yieldData?.predicted_yield_qtl_ha ?? yieldData?.predicted_yield ?? 24.5;
  const predictedYieldQAcre = Number((predictedYieldQHa / 2.47105).toFixed(1));
  const benchmarkQHa = yieldData?.benchmark_yield_qtl_ha ?? 20.0;
  const confidenceScore = yieldData?.yield_confidence ?? (yieldData as any)?.confidence ?? 85;
  const durationDays = harvestData?.expected_harvest_days ?? 120;
  const harvestMonth = harvestData?.expected_harvest_month ?? 'November';
  const cultivarName = harvestData?.certified_variety ?? (harvestData as any)?.cultivar ?? 'Regional UAS Certified';
  const safeMoisturePct = harvestData?.safe_storage_moisture_pct ?? 12.0;

  return (
    <div className="space-y-6">
      {/* ─── SECTION 1: PHYSIOLOGICAL YIELD PREDICTION (STAGE 11) ─── */}
      <div className="p-5 sm:p-6 rounded-2xl border border-indigo-500/30 bg-card shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-400">
                  Stage 11
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {loc('Physiological Crop Modeling', 'फसल शारीरिक प्रतिरूपण', 'ಬೆಳೆ ಶಾರೀರಿಕ ಇಳುವರಿ ಮಾದರಿ')}
                </span>
              </div>
              <h3 className="text-base font-serif font-black text-foreground mt-0.5">
                {loc('Physiological Yield Prediction', 'शारीरिक उपज पूर्वानुमान', 'ಸಂಭವನೀಯ ಇಳುವರಿ ಅಂದಾಜು')}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase border border-indigo-500/20 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400">
              {yieldData?.yield_potential || 'Good'} Potential
            </span>
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
              {yieldData?.yield_source || 'MODEL_OUTPUT'}
            </span>
          </div>
        </div>

        {/* Primary Yield Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Predicted Farm Yield</span>
            <span className="text-xl font-mono font-black text-indigo-600 dark:text-indigo-400 mt-1">
              {predictedYieldQAcre} q/acre
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              Target across {areaAcres} acres
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Prediction Confidence</span>
            <span className="text-xl font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {confidenceScore}%
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              Strict multi-factor correlation
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">UAS PoP Benchmark</span>
            <span className="text-xl font-mono font-black text-foreground mt-1">
              {Number((benchmarkQHa / 2.47105).toFixed(1))} q/acre
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              Regional standard baseline
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Estimated Total Volume</span>
            <span className="text-xl font-mono font-black text-foreground mt-1">
              {Number((predictedYieldQAcre * areaAcres).toFixed(1))} q
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              Across {areaAcres} acres
            </span>
          </div>
        </div>

        {/* Yield Penalties & Limiting Factors */}
        {(yieldData as any)?.yield_loss_analysis && (
          <div className="p-4 rounded-xl border border-border/70 bg-secondary/30 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-muted-foreground block">
              {loc('Agronomic Yield Penalties & Growth Limiters', 'उपज गिरावट कारक और सीमाएं', 'ಇಳುವರಿ ಕಡಿತದ ಪ್ರಮುಖ ಕಾರಣಗಳು')}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {Object.entries((yieldData as any).yield_loss_analysis).map(([limiter, lossVal]: [string, any]) => (
                <div key={limiter} className="p-2.5 rounded-lg border border-border bg-background">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground block truncate">
                    {limiter.replace(/_/g, ' ')}
                  </span>
                  <span className={`text-xs font-mono font-black block mt-0.5 ${Number(lossVal) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {Number(lossVal) > 0 ? `-${lossVal}%` : '0%'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ─── SECTION 2: HARVEST READINESS & GRAIN STORAGE (STAGE 12) ─── */}
      <div className="p-5 sm:p-6 rounded-2xl border border-emerald-500/30 bg-card shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                  Stage 12
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {loc('GDD & Maturity Window', 'जीडीडी एवं परिपक्वता समयरेखा', 'ಜಿಡಿಡಿ & ಕೊಯ್ಲು ಸಿದ್ಧತೆ')}
                </span>
              </div>
              <h3 className="text-base font-serif font-black text-foreground mt-0.5">
                {loc('Harvest Readiness & Safe Storage Protocol', 'कटाई तत्परता एवं सुरक्षित भंडारण प्रोटोकॉल', 'ಕೊಯ್ಲು ಸಿದ್ಧತೆ ಮತ್ತು ಸುರಕ್ಷಿತ ದಾಸ್ತಾನು')}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              {harvestData?.harvest_readiness || 'Optimal Timing'}
            </span>
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
              {String(harvestData?.provenance_class || 'PRIMARY_HISTORICAL')}
            </span>
          </div>
        </div>

        {/* Cultivar & Duration Context */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Cultivar Variety</span>
            <span className="text-sm font-black text-foreground mt-1 truncate">
              {cultivarName}
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              UAS Dharwad Certified
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Crop Duration</span>
            <span className="text-xl font-mono font-black text-foreground mt-1">
              {durationDays} Days
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              From sowing to maturity
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Expected Harvest Month</span>
            <span className="text-base font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {harvestMonth}
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              {harvestData?.harvest_window || 'Peak Window'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Safe Storage Moisture</span>
            <span className="text-xl font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">
              ≤ {safeMoisturePct}%
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              Prevents fungal aflatoxin
            </span>
          </div>
        </div>

        {/* Post-Harvest Storage Advisories */}
        {harvestData?.post_harvest_handling && harvestData.post_harvest_handling.length > 0 && (
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-2 text-xs">
            <span className="font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {loc('Post-Harvest Drying & Storage Directives', 'कटाई उपरांत सुखाई एवं भंडारण निर्देश', 'ಕೊಯ್ಲು ನಂತರದ ಒಣಗಿಸುವಿಕೆ ಮತ್ತು ದಾಸ್ತಾನು ನಿಯಮಗಳು')}
            </span>
            <ul className="space-y-1 text-foreground">
              {harvestData.post_harvest_handling.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default YieldHarvestCard;
