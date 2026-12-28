import React from 'react';
import { FlaskConical, DollarSign, Calendar, Sparkles, Layers, Package, ShieldCheck, Shuffle } from 'lucide-react';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';

interface Props {
  nutrient: AgronomicDossier['nutrientTimeline'];
  farmAcres: number;
  language?: string;
}

export const DossierNutrientTimeline: React.FC<Props> = ({ nutrient, farmAcres, language = 'en' }) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  return (
    <div className="rounded-3xl border border-amber-500/40 bg-card p-6 md:p-8 space-y-6 shadow-sm shadow-amber-500/5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[#d4af37] flex items-center justify-center shrink-0">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                5. {loc('NUTRIENT & FERTILIZER TIMELINE', 'पोषक तत्व एवं उर्वरक समयरेखा', 'ಪೋಷಕಾಂಶ & ರಸಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿ')}
              </span>
              <span className="text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-500 text-white dark:text-black">
                {loc('Commercial Products Only', 'केवल वाणिज्यिक उत्पाद', 'ವಾಣಿಜ್ಯ ರಸಗೊಬ್ಬರಗಳು ಮಾತ್ರ')}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {loc('Stage-Wise Commercial Fertilizer Doses (Urea, DAP/SSP, MOP)', 'चरण-वार सटीक उर्वरक मात्रा कार्यक्रम', 'ಹಂತ-ವಾರು ರಸಗೊಬ್ಬರ ವಿಭಜಿತ ವೇಳಾಪಟ್ಟಿ')}
            </h3>
          </div>
        </div>
      </div>

      {/* Farm Total Bag Requirement Strip */}
      <div className="p-4 rounded-2xl border border-border bg-secondary/30 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Package className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{loc('Total Farm Bag Procurement Requirement', 'पूरे खेत के लिए कुल आवश्यक बोरियां', 'ಜಮೀನಿಗೆ ಅಗತ್ಯವಿರುವ ಒಟ್ಟು ಚೀಲಗಳು')} ({farmAcres} {loc('Acres', 'एकड़', 'ಎಕರೆ')})</span>
          </span>
          <span className="text-[9px] font-mono text-muted-foreground">Standard Bag Sizes: Urea 45kg · DAP/MOP/SSP 50kg</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-xl border border-border bg-background">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Urea (45kg)</span>
            <span className="text-lg font-mono font-black text-foreground mt-1 block">
              {nutrient.totalBagsFarm.ureaBags !== null ? `${nutrient.totalBagsFarm.ureaBags} ${loc('Bags', 'बोरियां', 'ಚೀಲಗಳು')}` : '—'}
            </span>
            <span className="text-[9px] text-muted-foreground font-mono">({nutrient.totalProductsAcre.ureaKgAcre !== null ? `${nutrient.totalProductsAcre.ureaKgAcre} kg/acre` : '—'})</span>
          </div>

          <div className="p-3 rounded-xl border border-border bg-background">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">DAP (50kg)</span>
            <span className="text-lg font-mono font-black text-foreground mt-1 block">
              {nutrient.totalBagsFarm.dapBags !== null ? `${nutrient.totalBagsFarm.dapBags} ${loc('Bags', 'बोरियां', 'ಚೀಲಗಳು')}` : '—'}
            </span>
            <span className="text-[9px] text-muted-foreground font-mono">({nutrient.totalProductsAcre.dapKgAcre !== null ? `${nutrient.totalProductsAcre.dapKgAcre} kg/acre` : '—'})</span>
          </div>

          <div className="p-3 rounded-xl border border-border bg-background">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">SSP (50kg)</span>
            <span className="text-lg font-mono font-black text-foreground mt-1 block">
              {nutrient.totalBagsFarm.sspBags !== null ? `${nutrient.totalBagsFarm.sspBags} ${loc('Bags', 'बोरियां', 'ಚೀಲಗಳು')}` : '—'}
            </span>
            <span className="text-[9px] text-muted-foreground font-mono">({nutrient.totalProductsAcre.sspKgAcre !== null ? `${nutrient.totalProductsAcre.sspKgAcre} kg/acre` : '—'})</span>
          </div>

          <div className="p-3 rounded-xl border border-border bg-background">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">MOP (50kg)</span>
            <span className="text-lg font-mono font-black text-foreground mt-1 block">
              {nutrient.totalBagsFarm.mopBags !== null ? `${nutrient.totalBagsFarm.mopBags} ${loc('Bags', 'बोरियां', 'ಚೀಲಗಳು')}` : '—'}
            </span>
            <span className="text-[9px] text-muted-foreground font-mono">({nutrient.totalProductsAcre.mopKgAcre !== null ? `${nutrient.totalProductsAcre.mopKgAcre} kg/acre` : '—'})</span>
          </div>
        </div>
      </div>

      {/* Chronological Stage-Wise Split Schedule */}
      {nutrient.splits.length > 0 && (
        <div className="space-y-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
            {loc('Chronological Application Stages', 'कालानुक्रमिक अनुप्रयोग चरण', 'ಕಾಲಾನುಕ್ರಮದ ಅನ್ವಯ ಹಂತಗಳು')}
          </span>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {nutrient.splits.map((split, idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between space-y-3 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
                <div>
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase tracking-wider bg-amber-500/10 text-amber-700 dark:text-amber-400">
                    {split.dasStage}
                  </span>
                  <h5 className="font-extrabold text-sm text-foreground mt-2 leading-tight">
                    {split.timing}
                  </h5>

                  <div className="space-y-1.5 mt-3 pt-2 border-t border-border/40 text-xs font-semibold">
                    {split.products.map(p => (
                      <div key={p.name} className="flex justify-between items-center">
                        <span className="text-muted-foreground">{p.name}:</span>
                        <span className="font-mono font-extrabold text-foreground">
                          {p.doseStr || (typeof p.doseKgAcre === 'number' ? `${p.doseKgAcre} kg/acre` : '')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {split.applicationNote && (
                  <p className="text-[10px] italic text-muted-foreground pt-2 border-t border-border/40 leading-snug">
                    {split.applicationNote}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* UAS Chapter 9 Alternative Fertilizer Substitution Combinations */}
      {nutrient.alternativeCombinations && nutrient.alternativeCombinations.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Shuffle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{loc('Authoritative Fertilizer Substitutions (UAS Dharwad & KVK)', 'आधिकारिक उर्वरक प्रतिस्थापन विकल्प (UAS धारवाड़ एवं KVK)', 'ಆಧಿಕೃತ ರಸಗೊಬ್ಬರ ಪರ್ಯಾಯ ಆಯ್ಕೆಗಳು (UAS ಧಾರವಾಡ & KVK)')}</span>
              </span>
              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                {nutrient.alternativeCombinations.length} {loc('Validated Mixes', 'सत्यापित विकल्प', 'ಪರಿಶೀಲಿಸಿದ ಆಯ್ಕೆಗಳು')}
              </span>
            </div>
            <span className="text-[9px] font-mono text-muted-foreground">
              {loc('Whitelisted Chapter 9 Formulations: 17:17:17, 15:15:15, 10:26:26, 12:32:16, 19:19:19 & Straight Grades', 'सत्यापित अध्याय 9 फॉर्मूलेशन: 17:17:17, 15:15:15, 10:26:26, 12:32:16, 19:19:19 और सीधे ग्रेड', 'ಅಧಿಕೃತ ಸಂಯೋಜನೆಗಳು')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {nutrient.alternativeCombinations.map((alt) => (
              <div
                key={alt.optionId}
                className="p-4 rounded-2xl border border-border bg-background hover:border-amber-500/40 transition-colors flex flex-col justify-between space-y-3 relative overflow-hidden"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="font-extrabold text-xs text-foreground leading-tight">
                      {alt.name}
                    </h5>
                    <span
                      className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded font-bold shrink-0 ${
                        alt.fulfillmentStatus === 'MEETS_REQUIREMENT'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-blue-500/10 text-blue-700 dark:text-blue-400'
                      }`}
                    >
                      {alt.fulfillmentStatus === 'MEETS_REQUIREMENT' ? 'Balanced' : 'Surplus N/K'}
                    </span>
                  </div>

                  {/* Fertilizers required */}
                  <div className="space-y-1 pt-1.5 border-t border-border/40 text-xs">
                    {alt.fertilizers.map((f, fIdx) => (
                      <div key={fIdx} className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground font-medium">{f.name}:</span>
                        <div className="text-right">
                          <span className="font-mono font-bold text-foreground">
                            {f.bagsRequired !== null ? `${f.bagsRequired} ${loc('Bags', 'बोरियां', 'ಚೀಲಗಳು')}` : '—'}
                          </span>
                          {f.doseKgAcre !== null && (
                            <span className="text-[10px] text-muted-foreground font-mono ml-1.5">
                              ({f.doseKgAcre} kg/ac)
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Compatibility & Notices */}
                {alt.factualNotices.length > 0 && (
                  <p className="text-[9px] text-muted-foreground italic border-t border-border/30 pt-1.5 leading-snug">
                    {alt.factualNotices.join(' ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Cost & Economics Panel */}
      {(nutrient.totalCostRs !== null || nutrient.pSourceSavingNote) && (
        <div className="p-4 rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-card flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <span className="text-[9px] font-black uppercase text-amber-700 dark:text-amber-400 block tracking-widest">
              {loc('AUTHORITATIVE FERTILIZER COST', 'आधिकारिक उर्वरक लागत', 'ಆಧಿಕೃತ ರಸಗೊಬ್ಬರ ವೆಚ್ಚ')}
            </span>
            {nutrient.totalCostRs !== null && (
              <p className="text-xl font-serif font-black text-foreground mt-1">
                ₹{Math.round(nutrient.totalCostRs).toLocaleString('en-IN')}{' '}
                <span className="text-xs font-normal text-muted-foreground font-sans">
                  ({loc('Total Input Investment for', 'कुल इनपुट लागत', 'ಒಟ್ಟು ಹೂಡಿಕೆ')} {farmAcres} {loc('Acres', 'एकड़', 'ಎಕರೆ')})
                </span>
              </p>
            )}
          </div>

          {nutrient.pSourceSavingNote && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-extrabold border border-emerald-500/20 text-center shrink-0 text-xs">
              💰 {nutrient.pSourceSavingNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
