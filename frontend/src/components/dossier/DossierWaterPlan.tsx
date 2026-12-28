import React from 'react';
import { Droplet, Activity, Clock, ShieldCheck, Waves } from 'lucide-react';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';

interface Props {
  water: AgronomicDossier['waterPlan'];
  language?: string;
}

export const DossierWaterPlan: React.FC<Props> = ({ water, language = 'en' }) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  return (
    <div className="rounded-3xl border border-cyan-500/30 bg-card p-6 md:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <Droplet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-400">
                6. {loc('WATER PLAN', 'जल योजना', 'ನೀರಿನ ನಿರ್ವಹಣೆ')}
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                {loc('Hydrology & Critical Stages', 'जल विज्ञान एवं महत्वपूर्ण चरण', 'ಜಲವಿಜ್ಞಾನ ಮತ್ತು ಹಂತಗಳು')}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {loc('Dynamic ETc Irrigation Schedule & Moisture Bio-Shield', 'ईटीसी सिंचाई अनुसूची एवं नमी संरक्षण', 'ಇಟಿಸಿ ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ & ತೇವಾಂಶ ನಿರ್ವಹಣೆ')}
            </h3>
          </div>
        </div>

        {water.efficiencyScore !== null && (
          <div className="px-3.5 py-1.5 rounded-xl border border-border bg-background flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-muted-foreground">{loc('Efficiency Score:', 'दक्षता स्कोर:', 'ದಕ್ಷತೆ ಸ್ಕೋರ್:')}</span>
            <span className="text-sm font-mono font-black text-cyan-600 dark:text-cyan-400">
              {water.efficiencyScore}/100
            </span>
          </div>
        )}
      </div>

      {/* Semantic Distinction Strip (Genetic Demand vs Field Deficit) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Genetic Demand */}
        <div className="p-4 rounded-2xl border border-border bg-background flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              {loc('Species Genetic Trait', 'फसल की प्राकृतिक विशेषता', 'ಬೆಳೆಯ ನೈಸರ್ಗಿಕ ಗುಣಲಕ್ಷಣ')}
            </span>
            <h5 className="text-sm font-extrabold text-foreground mt-0.5">
              {loc('Crop Water Demand:', 'फसल जल मांग:', 'ಬೆಳೆಯ ನೀರಿನ ಬೇಡಿಕೆ:')} {water.cropGeneticDemand}
            </h5>
            <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
              {loc(
                'Natural biological crop consumption profile under ideal moisture.',
                'आदर्श नमी में फसल की प्राकृतिक जैविक जल खपत।',
                'ಆದರ್ಶ ತೇವಾಂಶದಲ್ಲಿ ಬೆಳೆಯ ನೈಸರ್ಗಿಕ ಜೈವಿಕ ನೀರಿನ ಬಳಕೆ.'
              )}
            </p>
          </div>
        </div>

        {/* Current Field Hydrological Need */}
        <div className="p-4 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
            <Waves className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-cyan-700 dark:text-cyan-400 block">
              {loc('Current Field Reality', 'वर्तमान खेत की स्थिति', 'ಪ್ರಸ್ತುತ ಜಮೀನಿನ ಸ್ಥಿತಿ')}
            </span>
            <h5 className="text-sm font-extrabold text-foreground mt-0.5">
              {water.fieldHydrologicalNeed}
            </h5>
            <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
              {loc(
                'Calculated against current Gadag soil water balance and seasonal rainfall.',
                'वर्तमान गडग मिट्टी के जल संतुलन और मौसमी वर्षा के आधार पर गणना की गई।',
                'ಗದಗ ಮಣ್ಣಿನ ನೀರಿನ ಸಮತೋಲನ ಮತ್ತು ಮಳೆಯ ಆಧಾರದ ಮೇಲೆ ಲೆಕ್ಕಹಾಕಲಾಗಿದೆ.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Quantitative ETc & Interval Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl border border-border bg-background">
          <span className="text-[10px] text-muted-foreground uppercase font-bold block">{loc('Daily Crop Water (ETc)', 'दैनिक जल खपत (ETc)', 'ದೈನಂದಿನ ನೀರಿನ ಬಳಕೆ (ETc)')}</span>
          <p className="text-base font-mono font-black text-cyan-600 dark:text-cyan-400 mt-1">
            {water.dailyEtcMm !== null ? `${water.dailyEtcMm} mm/day` : '—'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-0.5 block">{loc('Evapotranspiration rate', 'वाष्पोत्सर्जन दर', 'ಬಾಷ್ಪೀಭವನ ದರ')}</span>
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-background">
          <span className="text-[10px] text-muted-foreground uppercase font-bold block">{loc('Irrigation Interval', 'सिंचाई अंतराल', 'ನೀರಾವರಿ ಮಧ್ಯಂತರ')}</span>
          <p className="text-base font-mono font-black text-foreground mt-1">
            {water.irrigationIntervalDays !== null ? `${loc('Every', 'प्रत्येक', 'ಪ್ರತಿ')} ${water.irrigationIntervalDays} ${loc('Days', 'दिन', 'ದಿನಗಳು')}` : '—'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-0.5 block">{loc('Interval under dry spell', 'सूखे के दौरान अंतराल', 'ಶುಷ್ಕ ಅವಧಿಯ ಅಂತರ')}</span>
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-background">
          <span className="text-[10px] text-muted-foreground uppercase font-bold block">{loc('Depth Per Cycle', 'प्रति चक्र गहराई', 'ಪ್ರತಿ ಆವರ್ತದ ಆಳ')}</span>
          <p className="text-base font-mono font-black text-foreground mt-1">
            {water.irrigationDepthMm !== null ? `${water.irrigationDepthMm} mm` : '—'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-0.5 block">{loc('Soil root zone wetting', 'जड़ क्षेत्र की गहराई', 'ಬೇರಿನ ತೇವಾಂಶ')}</span>
        </div>
      </div>

      {/* Critical Stages List */}
      <div className="p-4 rounded-2xl border border-border bg-background/50 space-y-2 text-xs">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
          {loc('Critical Crop Growth Stages for Irrigation (Do Not Miss)', 'सिंचाई के लिए महत्वपूर्ण फसल चरण', 'ನೀರಾವರಿಯ ಪ್ರಮುಖ ಬೆಳವಣಿಗೆಯ ಹಂತಗಳು')}
        </span>
        {water.criticalStages.length > 0 ? (
          <div className="space-y-1.5">
            {water.criticalStages.map((stage, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-card border border-border/50 text-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0" />
                <span className="font-semibold">{stage}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground italic p-2">
            {loc('Sourced from rainfed seasonal moisture regime.', 'वर्षा आधारित मौसमी नमी व्यवस्था से प्राप्त।', 'ಮಳೆಯಾಶ್ರಿತ ಕಾಲೋಚಿತ ತೇವಾಂಶ ವ್ಯವಸ್ಥೆಯಿಂದ ಪಡೆಯಲಾಗಿದೆ.')}
          </p>
        )}
      </div>
    </div>
  );
};
