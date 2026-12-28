import React from 'react';
import { Award, CheckCircle2, TrendingUp, Droplets, Sprout, ArrowRight, DollarSign, ShieldCheck, Sparkles } from 'lucide-react';
import type { CandidateCropDossier } from '../services/farmingApi';

interface MultiCropComparisonDeckProps {
  candidates: CandidateCropDossier[];
  systemRecommendedCrop: string;
  activeInspectedCrop: string;
  onSelectInspectCrop: (cropId: string) => void;
  onActivateFarmCompanion: (cropId: string) => void;
  farmSizeAcres: number;
  localize: (en: string, hi: string, kn: string) => string;
}

export default function MultiCropComparisonDeck({
  candidates,
  systemRecommendedCrop,
  activeInspectedCrop,
  onSelectInspectCrop,
  onActivateFarmCompanion,
  farmSizeAcres,
  localize
}: MultiCropComparisonDeckProps) {
  if (!candidates || candidates.length === 0) return null;

  return (
    <div className="bg-card border border-border/80 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              Mode 1 · Multi-Crop Comparison
            </span>
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
              {candidates.length} Season-Eligible Options
            </span>
          </div>
          <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
            {localize('Farm Decision Dossier — Crop Comparison', 'कृषि निर्णय डोजियर — फसल तुलना', 'ಕೃಷಿ ನಿರ್ಧಾರ ಡಾಕ್ಯುಮೆಂಟ್ — ಬೆಳೆ ಹೋಲಿಕೆ')}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {localize(
              'Complete S1–S15 agronomic intelligence calculated independently for every season-eligible crop option.',
              'प्रत्येक सीजन-योग्य फसल विकल्प के लिए स्वतंत्र रूप से गणना की गई पूर्ण S1–S15 खुफिया जानकारी।',
              'ಪ್ರತಿಯೊಂದು ಋತುವಿಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆ ಆಯ್ಕೆಗಾಗಿ ಸ್ವತಂತ್ರವಾಗಿ ಲೆಕ್ಕಹಾಕಲಾದ ಸಂಪೂರ್ಣ S1–S15 ಬುದ್ಧಿಮತ್ತೆ.'
            )}
          </p>
        </div>

        {/* System Recommendation Callout */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-300 shrink-0">
          <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
          <div className="text-xs">
            <span className="font-semibold block">{localize('AI Recommended Baseline', 'एआई अनुशंसಿತ ಮೂಲ', 'AI ಶಿಫಾರಸು ಮಾಡಿದ ಬೇಸ್‌ಲೈನ್')}:</span>
            <span className="font-bold text-amber-700 dark:text-amber-400 capitalize">
              {candidates.find(c => c.crop_id === systemRecommendedCrop)?.crop_name || systemRecommendedCrop.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {candidates.map((cand) => {
          const isRecommended = cand.recommendation_status === 'AI_RECOMMENDED';
          const isInspected = cand.crop_id === activeInspectedCrop;
          const stages = cand.stages || {};
          const profit = stages.profit_analysis as Record<string, any> | undefined;
          const yieldData = stages.yield_analysis as Record<string, any> | undefined;
          const fert = stages.fertilizer_plan as Record<string, any> | undefined;
          const irr = stages.irrigation_analysis as Record<string, any> | undefined;
          const market = (stages.market_selling_intel || stages.market_analysis) as Record<string, any> | undefined;

          const netProfit = Number(profit?.net_profit ?? 0);
          const roi = Number(profit?.roi ?? 0);
          const yieldQHa = Number(yieldData?.predicted_yield_q_ha ?? yieldData?.predicted_yield ?? 0);
          const sspKg = Number(fert?.SSP ?? 0);
          const ureaKg = Number(fert?.Urea ?? 0);
          const waterNeed = String(irr?.irrigation_need || (cand.crop_id.includes('rainfed') ? 'Low (Rainfed)' : 'Moderate'));
          const marketPrice = Number(profit?.market_price || market?.modal_price_rs_q || 0);

          return (
            <div
              key={cand.crop_id}
              className={`rounded-2xl border-2 transition-all duration-200 overflow-hidden flex flex-col justify-between ${
                isInspected
                  ? 'border-emerald-500 shadow-md shadow-emerald-500/10 bg-emerald-500/[0.02]'
                  : isRecommended
                  ? 'border-amber-500/60 bg-amber-500/[0.02]'
                  : 'border-border bg-card hover:border-border/90'
              }`}
            >
              {/* Card Header */}
              <div className="p-5 border-b border-border/60">
                <div className="flex items-center justify-between gap-2 mb-2">
                  {isRecommended ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-white dark:text-black">
                      <Award className="w-3 h-3" />
                      AI Recommended
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-muted text-muted-foreground">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      Eligible Alternative
                    </span>
                  )}
                  {cand.decision_score && (
                    <span className="text-[11px] font-mono font-bold text-muted-foreground">
                      Score: {Math.round(cand.decision_score)}/100
                    </span>
                  )}
                </div>

                <h4 className="text-lg font-serif font-black text-foreground">
                  {cand.crop_name}
                </h4>
                {cand.kannada_name && (
                  <p className="text-xs text-muted-foreground font-medium mt-0.5">
                    {cand.kannada_name}
                  </p>
                )}
              </div>

              {/* Metric Matrix */}
              <div className="p-5 space-y-3 text-xs flex-1">
                {/* Net Profit & ROI */}
                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-muted/40 border border-border/50">
                  <div>
                    <span className="text-[10px] text-muted-foreground block uppercase font-mono tracking-wider">
                      {localize('Total Net Profit', 'कुल शुद्ध लाभ', 'ಒಟ್ಟು ನಿವ್ವಳ ಲಾಭ')}
                    </span>
                    <span className="text-sm font-mono font-black text-emerald-600 dark:text-emerald-400">
                      ₹{netProfit.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block uppercase font-mono tracking-wider">
                      {localize('Projected ROI', 'अनुमानित आरओआई', 'ನಿರೀಕ್ಷಿತ ROI')}
                    </span>
                    <span className="text-sm font-mono font-black text-blue-600 dark:text-blue-400">
                      {roi}%
                    </span>
                  </div>
                </div>

                {/* Key Agronomic Benchmarks */}
                <div className="space-y-2 pt-1 text-[11px]">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Sprout className="w-3.5 h-3.5 text-emerald-500" />
                      {localize('Expected Yield', 'अपेक्षित उपज', 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ')}:
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      {Number((yieldQHa / 2.47105).toFixed(1))} q/acre
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-sky-500" />
                      {localize('Irrigation Need', 'सिंचाई आवश्यकता', 'ನೀರಿನ ಅಗತ್ಯತೆ')}:
                    </span>
                    <span className="font-medium text-foreground capitalize">
                      {waterNeed}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                      {localize('Mandi / MSP Price', 'मंडी / एमएसपी मूल्य', 'ಮಾರುಕಟ್ಟೆ / ಎಂಎಸ್‌ಪಿ ಬೆಲೆ')}:
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      ₹{marketPrice}/q
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                      {localize('Fertilizer (SSP/Urea)', 'उर्वरक (एसएसपी/यूरिया)', 'ರಸಗೊಬ್ಬರ (SSP/Urea)')}:
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      {sspKg > 0 ? `${Number((sspKg / 2.47105).toFixed(1))} kg/acre SSP` : `${Number((ureaKg / 2.47105).toFixed(1))} kg/acre Urea`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-muted/30 border-t border-border/60 space-y-2">
                <button
                  type="button"
                  onClick={() => onSelectInspectCrop(cand.crop_id)}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all text-center ${
                    isInspected
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-card border border-border text-foreground hover:bg-muted/70'
                  }`}
                >
                  {isInspected
                    ? localize('✓ Inspecting Full Dossier (S1–S15)', '✓ पूर्ण डोजियर देख रहे हैं', '✓ ಸಂಪೂರ್ಣ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೀರಿ')
                    : localize('Inspect S1–S15 Dossier', 'S1–S15 डोजियर देखें', 'S1–S15 ವಿವರಗಳನ್ನು ವೀಕ್ಷಿಸಿ')}
                </button>

                <button
                  type="button"
                  onClick={() => onActivateFarmCompanion(cand.crop_id)}
                  className="w-full py-2.5 px-3 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:opacity-95 transition-all flex items-center justify-center gap-2 shadow-sm shadow-primary/20"
                >
                  <span>
                    {localize(
                      `Select ${cand.crop_name.split(' ')[0]} & Start Companion`,
                      `${cand.crop_name.split(' ')[0]} चुनें और साथी शुरू करें`,
                      `${cand.crop_name.split(' ')[0]} ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಒಡನಾಡಿ ಪ್ರಾರಂಭಿಸಿ`
                    )}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tab Navigation for Deep Dossier */}
      <div className="pt-2 flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-border/60">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider font-mono">
            {localize('Inspecting Pipeline Report For', 'पाइपलाइन रिपोर्ट निरीक्षण', 'ವರದಿ ವೀಕ್ಷಣೆ')}:
          </span>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-black capitalize">
            {candidates.find(c => c.crop_id === activeInspectedCrop)?.crop_name || activeInspectedCrop.replace('_', ' ')}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {candidates.map((cand) => (
            <button
              key={cand.crop_id}
              onClick={() => onSelectInspectCrop(cand.crop_id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                cand.crop_id === activeInspectedCrop
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
              }`}
            >
              {cand.crop_name.split(' ')[0]}
              {cand.crop_id === systemRecommendedCrop && ' ⭐'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
