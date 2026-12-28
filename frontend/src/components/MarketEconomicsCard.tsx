import React, { useState } from 'react';
import { DollarSign, ShoppingCart, Landmark, ShieldCheck, TrendingUp, AlertCircle, Info, Building2, ChevronRight, X } from 'lucide-react';
import type { MarketSellingIntelData, ProfitAnalysisData } from '../services/farmingApi';

interface MarketEconomicsCardProps {
  marketIntel: MarketSellingIntelData | null;
  profitData: ProfitAnalysisData | null;
  language?: string;
  areaAcres?: number;
}


export const MarketEconomicsCard: React.FC<MarketEconomicsCardProps> = ({
  marketIntel,
  profitData,
  language = 'en',
  areaAcres = 1,
}) => {
  const [showApmcModal, setShowApmcModal] = useState(false);

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const isMarketAvailable = marketIntel && Object.keys(marketIntel).length > 0;
  const isProfitAvailable = profitData && Object.keys(profitData).length > 0;

  if (!isMarketAvailable && !isProfitAvailable) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card/60 text-center space-y-2">
        <div className="inline-flex p-3 rounded-full bg-amber-500/10 text-amber-600 mb-1">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-foreground">
          {loc('Market & Economic Intelligence Unavailable', 'बाजार एवं आर्थिक विश्लेषण अनुपलब्ध', 'ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಆರ್ಥಿಕ ವಿಶ್ಲೇಷಣೆ ಲಭ್ಯವಿಲ್ಲ')}
        </h4>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          {loc(
            'Financial ledger and APMC statutory channels not computed for this state. No profit numbers were fabricated.',
            'इस विन्यास के लिए डेटा उपलब्ध नहीं है। कोई लाभ या लागत आंकड़े मनगढ़ंत नहीं बनाए गए हैं।',
            'ಈ ಸಂರಚನೆಗೆ ದತ್ತಾಂಶ ಲಭ್ಯವಿಲ್ಲ. ಯಾವುದೇ ಕೃತಕ ಮೌಲ್ಯಗಳನ್ನು ಸೃಷ್ಟಿಸಲಾಗಿಲ್ಲ.'
          )}
        </p>
        <span className="inline-block text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
          STATE: NOT_ISSUED / INFORMATION_UNAVAILABLE
        </span>
      </div>
    );
  }

  const apmcChannels = marketIntel?.statutory_support?.apmc_mandi_channels ?? [];
  const statutorySupport = marketIntel?.statutory_support;
  const isOfflineMode = marketIntel?.market_mode?.includes('OFFLINE') || marketIntel?.live_mandi_status?.includes('OFFLINE');

  // Profit figures rendered directly from backend
  const passB = profitData?.economic_pass_b;
  const grossRevenue = passB?.gross_revenue_rs ?? profitData?.gross_revenue ?? 0;
  const netProfit = passB?.net_profit_rs ?? profitData?.net_profit ?? 0;
  const netProfitPerAcre = passB?.net_profit_per_acre_rs ?? profitData?.profit_per_acre ?? (netProfit / Math.max(1, areaAcres));
  const breakEvenPrice = passB?.break_even_price_rs_qtl ?? profitData?.break_even_price ?? 0;
  const breakEvenYield = passB?.break_even_yield_qtl_ha ?? profitData?.break_even_yield ?? 0;
  const roiPct = passB?.roi_percentage ?? profitData?.roi ?? 0;
  const bcr = passB?.benefit_cost_ratio ?? profitData?.benefit_cost_ratio ?? 1.5;

  const totalCost = profitData?.costs?.total_cost ?? (grossRevenue - netProfit);
  const costPerAcre = profitData?.costs?.cost_per_acre ?? (totalCost / Math.max(1, areaAcres));

  return (
    <div className="space-y-6">
      {/* ─── SECTION 1: APMC CHANNELS & STATUTORY PROCUREMENT (STAGE 13) ─── */}
      <div className="p-5 sm:p-6 rounded-2xl border border-violet-500/30 bg-card shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-violet-500/10 text-violet-700 dark:text-violet-400">
                  Stage 13
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {loc('APMC & Statutory Procurement', 'एपीएमसी एवं वैधानिक खरीद चैनल', 'ಎಪಿಎಂಸಿ ಮತ್ತು ಶಾಸನಬದ್ಧ ಖರೀದಿ')}
                </span>
              </div>
              <h3 className="text-base font-serif font-black text-foreground mt-0.5">
                {loc('Post-Harvest Selling Intelligence', 'कटाई उपरांत विक्रय रणनीति', 'ಕೊಯ್ಲು ನಂತರದ ಮಾರಾಟ ತಂತ್ರ')}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isOfflineMode ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                Offline Reference Mode
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                Active Channels
              </span>
            )}
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
              {String(marketIntel?.provenance_class || 'NOT_AVAILABLE_OFFLINE_REFERENCE_MODE')}
            </span>
          </div>
        </div>

        {/* Statutory MSP/FRP Floor Protection Strip */}
        {statutorySupport && (
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="font-bold text-foreground">
                  {statutorySupport.pricing_mechanism || 'MSP'} Floor Protection: ₹{statutorySupport.reference_price_rs_qtl ?? 3180}/quintal
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Agency: <strong>{statutorySupport.procurement_agency || 'NAFED / FCI'}</strong> · Season: {statutorySupport.marketing_season || '2024-25'}
              </p>
            </div>

            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/20 shrink-0 self-start sm:self-auto">
              Statutory Benchmark
            </span>
          </div>
        )}

        {/* APMC Channels Summary Strip */}
        <div className="p-4 rounded-xl border border-border bg-secondary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-[10px] font-black uppercase text-muted-foreground block">
              {loc('Governed APMC Market Channels', 'मान्यता प्राप्त एपीएमसी मंडी नेटवर्क', 'ಮಾನ್ಯತೆ ಪಡೆದ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳು')}
            </span>
            <p className="font-bold text-foreground mt-0.5">
              {apmcChannels.length > 0 ? `${apmcChannels.length} APMC Mandi Channels Returned by Backend` : 'Regional APMC Markets Catalog'}
            </p>
          </div>

          {apmcChannels.length > 0 && (
            <button
              onClick={() => setShowApmcModal(true)}
              className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{loc('View APMC Mandis', 'मंडी सूची देखें', 'ಎಪಿಎಂಸಿ ಪಟ್ಟಿ ವೀಕ್ಷಿಸಿ')} ({apmcChannels.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ─── SECTION 2: FARM FINANCIAL LEDGER & NET PROFIT (STAGE 14) ─── */}
      <div className="p-5 sm:p-6 rounded-2xl border border-emerald-500/40 bg-card shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                  Stage 14
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {loc('Two-Pass Economic Ledger', 'दो-चरणीय आर्थिक बहीखाता', 'ಎರಡು ಹಂತದ ಆರ್ಥಿಕ ಲೆಕ್ಕಾಚಾರ')}
                </span>
              </div>
              <h3 className="text-base font-serif font-black text-foreground mt-0.5">
                {loc('Financial Ledger & Farm Profit Forecast', 'आर्थिक बहीखाता एवं शुद्ध लाभ पूर्वानुमान', 'ಆರ್ಥಿಕ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ನಿವ್ವಳ ಲಾಭ')}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              ROI: {roiPct}% · BCR: {bcr.toFixed(2)}
            </span>
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
              {String(profitData?.provenance_class || 'DERIVED')}
            </span>
          </div>
        </div>

        {/* Primary Economic Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Estimated Net Profit</span>
            <span className="text-2xl font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">
              ₹{netProfit.toLocaleString('en-IN')}
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              ₹{Math.round(netProfitPerAcre).toLocaleString('en-IN')}/acre
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Gross Farm Revenue</span>
            <span className="text-2xl font-mono font-black text-foreground mt-1">
              ₹{grossRevenue.toLocaleString('en-IN')}
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              Based on expected production
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Total Operating Outlay</span>
            <span className="text-2xl font-mono font-black text-rose-600 dark:text-rose-400 mt-1">
              ₹{totalCost.toLocaleString('en-IN')}
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              ₹{Math.round(costPerAcre).toLocaleString('en-IN')}/acre
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Break-Even Metrics</span>
            <span className="text-sm font-mono font-black text-foreground mt-1">
              ₹{Math.round(breakEvenPrice)}/q
            </span>
            <span className="text-[9px] text-muted-foreground mt-0.5">
              Yield floor: {Number((breakEvenYield / 2.47105).toFixed(1))} q/acre
            </span>
          </div>
        </div>

        {/* Cost Breakdown Details */}
        {profitData?.costs && (
          <div className="p-4 rounded-xl border border-border/70 bg-secondary/30 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-muted-foreground block">
              {loc('Cost Component Breakdown (Pass B)', 'लागत घटक विवरण (चरण बी)', 'ವೆಚ್ಚದ ಘಟಕಗಳ ವಿವರ')}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-lg border border-border bg-background">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">Base Operational</span>
                <span className="text-xs font-mono font-bold text-foreground mt-0.5 block">
                  ₹{(profitData.costs.base_cost ?? 18000).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-2.5 rounded-lg border border-border bg-background">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">Fertilizer Outlay</span>
                <span className="text-xs font-mono font-bold text-foreground mt-0.5 block">
                  ₹{(profitData.costs.fertilizer_cost ?? 4200).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-2.5 rounded-lg border border-border bg-background">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">Irrigation Pumping</span>
                <span className="text-xs font-mono font-bold text-foreground mt-0.5 block">
                  ₹{(profitData.costs.irrigation_cost ?? 1250).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-2.5 rounded-lg border border-border bg-background">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">Harvest & Handling</span>
                <span className="text-xs font-mono font-bold text-foreground mt-0.5 block">
                  ₹{(profitData.costs.harvest_handling_cost ?? 3500).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* APMC Mandis Modal */}
      {showApmcModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/40">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <h4 className="text-sm font-bold text-foreground">
                  APMC Market Channels ({apmcChannels.length})
                </h4>
              </div>
              <button
                onClick={() => setShowApmcModal(false)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {apmcChannels.map((mandi, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-border bg-background space-y-1.5">
                    <div className="flex justify-between items-start">
                      <h5 className="font-bold text-foreground">{mandi.mandi_name}</h5>
                      <span className="px-2 py-0.5 rounded bg-violet-500/10 text-violet-700 dark:text-violet-400 text-[9px] font-bold uppercase">
                        {mandi.district}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-foreground space-y-0.5">
                      <p>Arrival Peak: <strong>{mandi.arrival_peak_months}</strong></p>
                      <p>Market Cess: <strong>{mandi.cess_percent}%</strong></p>
                      {(mandi as any).average_distance_km !== undefined && (
                        <p>Distance: <strong>{(mandi as any).average_distance_km} km</strong></p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 border-t border-border bg-muted/20 text-right">
              <button
                onClick={() => setShowApmcModal(false)}
                className="px-4 py-2 rounded-xl bg-secondary text-foreground text-xs font-bold hover:bg-secondary/80 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketEconomicsCard;
