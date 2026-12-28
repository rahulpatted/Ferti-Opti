import React from 'react';
import { DollarSign, TrendingUp, ShoppingCart, Landmark, Calendar, CheckCircle2 } from 'lucide-react';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';

interface Props {
  economics: AgronomicDossier['harvestEconomics'];
  farmAcres: number;
  language?: string;
}

export const DossierHarvestEconomics: React.FC<Props> = ({ economics, farmAcres, language = 'en' }) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6 md:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground">
                8. {loc('HARVEST & ECONOMICS', 'कटाई एवं अर्थशास्त्र', 'ಕೊಯ್ಲು & ಆರ್ಥಿಕತೆ')}
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                {loc('Financial Projections & Mandi Channels', 'वित्तीय अनुमान एवं मंडी चैनल', 'ಹಣಕಾಸು & ಮಾರುಕಟ್ಟೆ')}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {loc('Yield Forecast, Production Cost & APMC Mandi Ledger', 'उपज पूर्वानुमान, उत्पादन लागत एवं मंडी बहीखाता', 'ಇಳುವರಿ ಮುನ್ಸೂಚನೆ, ವೆಚ್ಚ & ಎಪಿಎಂಸಿ ಲೆಕ್ಕ')}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs font-mono font-black">{economics.roiPercentage} {loc('ROI', 'आरओआई', 'ಆರ್‌ಒಐ')}</span>
          </div>
        </div>
      </div>

      {/* Financial Comparison Grid (Per Acre vs Total Farm) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-4 rounded-2xl border border-border bg-background">
          <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider block">
            {loc('Expected Yield (q/acre)', 'अपेक्षित उपज (क्विंटल/एकड़)', 'ನಿರೀಕ್ಷಿತ ಇಳುವರಿ (ಕ್ವಿಂಟಾಲ್/ಎಕರೆ)')}
          </span>
          <p className="text-xl font-mono font-black text-foreground mt-1">
            {economics.expectedYieldAcre || '—'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-0.5 block">{loc('Standard farmer field unit', 'मानक किसान इकाई', 'ರೈತರ ಪ್ರಮಾಣಿತ ಘಟಕ')}</span>
        </div>

        <div className="p-4 rounded-2xl border border-border bg-background">
          <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider block">
            {loc('Total Cost / Acre', 'कुल लागत / एकड़', 'ಒಟ್ಟು ವೆಚ್ಚ / ಎಕರೆ')}
          </span>
          <p className="text-xl font-mono font-black text-foreground mt-1">
            {economics.totalCostPerAcre || '—'}
          </p>
          {economics.totalFarmCost && (
            <span className="text-[9px] text-muted-foreground mt-0.5 block font-semibold">
              {loc('Total Farm:', 'कुल खेत:', 'ಒಟ್ಟು ಜಮೀನು:')} {economics.totalFarmCost}
            </span>
          )}
        </div>

        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5">
          <span className="text-emerald-700 dark:text-emerald-400 text-[10px] uppercase font-bold tracking-wider block">
            {loc('Net Profit / Acre', 'शुद्ध लाभ / एकड़', 'ನಿವ್ವಳ ಲಾಭ / ಎಕರೆ')}
          </span>
          <p className="text-xl font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {economics.netProfitPerAcre || '—'}
          </p>
          {economics.totalFarmNetProfit && (
            <span className="text-[9px] text-emerald-700 dark:text-emerald-400 mt-0.5 block font-bold">
              {economics.totalFarmNetProfit}
            </span>
          )}
        </div>

        <div className="p-4 rounded-2xl border border-border bg-background">
          <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider block">
            {loc('Market Price (Est)', 'अनुमानित मंडी भाव', 'ಅಂದಾಜು ಮಾರುಕಟ್ಟೆ ಬೆಲೆ')}
          </span>
          <p className="text-xl font-mono font-black text-foreground mt-1">
            {economics.projectedMandiPriceQtl || '—'}
          </p>
          {economics.mspPriceQtl && (
            <span className="text-[9px] font-bold text-amber-700 dark:text-amber-400 mt-0.5 block">
              Govt MSP: {economics.mspPriceQtl}
            </span>
          )}
        </div>
      </div>

      {/* Harvest Timing & Maturity Signs */}
      <div className="p-4 rounded-2xl border border-border bg-secondary/20 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
            {loc('Maturity Timeline & Harvest Readiness', 'परिपक्वता समयरेखा एवं कटाई तत्परता', 'ಕೊಯ್ಲಿನ ಸಮಯ & ಲಕ್ಷಣಗಳು')}
          </span>
          <span className="text-[10px] font-mono text-muted-foreground">
            {loc('Maturity Duration:', 'अवधि:', 'ಅವಧಿ:')} {economics.expectedHarvestDays}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {economics.maturitySigns.map((sign, idx) => (
            <div key={idx} className="flex items-start gap-2 p-2.5 rounded-xl bg-card border border-border/50 text-foreground">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
              <span className="text-[11px] leading-snug">{sign}</span>
            </div>
          ))}
        </div>
      </div>

      {/* APMC Mandi Channels */}
      <div className="space-y-2 text-xs">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
          {loc('Authorized APMC Mandi Channels (Selling Outlets)', 'अधिकृत एपीएमसी मंडी चैनल', 'ಅಧಿಕೃತ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳು')}
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {economics.apmcMandiChannels.map((mandi) => (
            <div key={mandi.name} className="p-3.5 rounded-xl border border-border bg-background flex items-center justify-between">
              <div>
                <span className="font-extrabold text-foreground block">{mandi.name}</span>
                <span className="text-[10px] text-muted-foreground">Peak Arrivals: {mandi.peakMonths}</span>
              </div>
              {mandi.distanceKm && (
                <span className="text-[10px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-muted">
                  ~{mandi.distanceKm} km
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
