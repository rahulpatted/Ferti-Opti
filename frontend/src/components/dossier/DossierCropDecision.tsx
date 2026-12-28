import React from 'react';
import { Target, TrendingUp, DollarSign, Droplet, Award, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';

interface Props {
  decision: AgronomicDossier['decision'];
  language?: string;
}

export const DossierCropDecision: React.FC<Props> = ({ decision, language = 'en' }) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6 md:p-8 space-y-6 shadow-sm">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                1. {loc('CROP DECISION', 'फसल निर्णय', 'ಬೆಳೆ ನಿರ್ಧಾರ')}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                {decision.suitabilityTag}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {decision.cropDisplayName}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {decision.confidencePercent !== null && (
            <div className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span className="text-xs font-mono font-black">{decision.confidencePercent}% {loc('Confidence', 'विश्वास', 'ವಿಶ್ವಾಸಾರ್ಹತೆ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* 4 Executive Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="p-4 rounded-2xl border border-border bg-background/60">
          <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider block">
            {loc('Expected Yield', 'अपेक्षित उपज', 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ')}
          </span>
          <p className="text-lg font-mono font-black text-foreground mt-1">
            {decision.keyMetrics.expectedYieldAcre || '—'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-0.5 block">{loc('Per acre average', 'प्रति एकड़ औसत', 'ಪ್ರತಿ ಎಕರೆ ಸರಾಸರಿ')}</span>
        </div>

        <div className="p-4 rounded-2xl border border-border bg-background/60">
          <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider block">
            {loc('Est. Cost / Acre', 'लागत / एकड़', 'ವೆಚ್ಚ / ಎಕರೆ')}
          </span>
          <p className="text-lg font-mono font-black text-foreground mt-1">
            {decision.keyMetrics.costPerAcre || '—'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-0.5 block">{loc('Cultivation + Inputs', 'खेती + इनपुट', 'ಕೃಷಿ + ರಸಗೊಬ್ಬರ')}</span>
        </div>

        <div className="p-4 rounded-2xl border border-border bg-background/60">
          <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider block">
            {loc('Net Profit / Acre', 'शुद्ध लाभ / एकड़', 'ನಿವ್ವಳ ಲಾಭ / ಎಕರೆ')}
          </span>
          <p className="text-lg font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {decision.keyMetrics.netProfitPerAcre || '—'}
          </p>
          {decision.keyMetrics.totalFarmNetProfit && (
            <span className="text-[9px] font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 block">
              {decision.keyMetrics.totalFarmNetProfit}
            </span>
          )}
        </div>

        <div className="p-4 rounded-2xl border border-border bg-background/60">
          <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider block">
            {loc('Species Water Demand', 'फसल जल मांग', 'ಬೆಳೆಯ ನೀರಿನ ಬೇಡಿಕೆ')}
          </span>
          <p className="text-lg font-mono font-black text-cyan-600 dark:text-cyan-400 mt-1">
            {decision.keyMetrics.waterDemandCategory || '—'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-0.5 block">{loc('Genetic crop trait', 'प्राकृतिक फसल गुण', 'ನೈಸರ್ಗಿಕ ಬೆಳೆ ಗುಣ')}</span>
        </div>
      </div>

      {/* Why This Crop? — 4 Core Executive Rationale Points */}
      <div className="p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 space-y-3">
        <h4 className="text-xs font-black uppercase text-emerald-800 dark:text-emerald-400 tracking-wider flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{loc('Why this crop is recommended for your farm:', 'आपकी भूमि के लिए यह फसल क्यों अनुशंसित है:', 'ನಿಮ್ಮ ಜಮೀನಿಗೆ ಈ ಬೆಳೆಯನ್ನು ಏಕೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ:')}</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-medium text-foreground">
          {decision.executiveWhyPoints.map((point, idx) => (
            <div key={idx} className="flex items-start gap-2 p-2 rounded-xl bg-background/60 border border-border/40">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span className="leading-relaxed">{point}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
