import React from 'react';
import { Calendar, Sprout, Ruler, Layers, ShieldCheck, Compass } from 'lucide-react';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';

interface Props {
  sowing: AgronomicDossier['sowingPlan'];
  language?: string;
}

export const DossierSowing: React.FC<Props> = ({ sowing, language = 'en' }) => {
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
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground">
                4. {loc('SOWING', 'बुआई', 'ಬಿತ್ತನೆ')}
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                {loc('Field Planting Operation', 'खेत में बुआई कार्य', 'ಬಿತ್ತನೆ ಕಾರ್ಯಾಚರಣೆ')}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {loc('Sowing Window, Certified Variety & Planting Geometry', 'बुआई का समय, प्रमाणित किस्म एवं ज्यामिति', 'ಬಿತ್ತನೆ ಸಮಯ, ಪ್ರಮಾಣೀಕೃತ ತಳಿ ಮತ್ತು ಅಂತರ')}
            </h3>
          </div>
        </div>
      </div>

      {/* Sowing Parameters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
        {/* Sowing Window */}
        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[10px] uppercase font-bold">{loc('Optimal Sowing Window', 'इष्टतम बुआई का समय', 'ಸೂಕ್ತ ಬಿತ್ತನೆ ಸಮಯ')}</span>
          </div>
          <p className="text-sm font-extrabold text-foreground mt-2">
            {sowing.sowingWindow}
          </p>
          <span className="text-[10px] text-muted-foreground mt-1">{sowing.soilMoistureReadiness}</span>
        </div>

        {/* Certified Variety */}
        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="text-[10px] uppercase font-bold">{loc('Certified Regional Variety', 'प्रमाणित क्षेत्रीय किस्म', 'ಪ್ರಮಾಣೀಕೃತ ಪ್ರಾದೇಶಿಕ ತಳಿ')}</span>
          </div>
          <p className="text-sm font-extrabold text-foreground mt-2">
            {sowing.varietyName}
          </p>
          <span className="text-[10px] font-mono text-muted-foreground mt-1">{loc('UAS Dharwad PoP Authenticated', 'यूएएस धारवाड़ अधिकृत', 'ಯುಎಎಸ್ ಧಾರವಾಡ ಅಧಿಕೃತ')}</span>
        </div>

        {/* Seed Rate */}
        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-[10px] uppercase font-bold">{loc('Recommended Seed Rate', 'अनुशंसित बीज दर', 'ಶಿಫಾರಸು ಮಾಡಿದ ಬೀಜದ ಪ್ರಮಾಣ')}</span>
          </div>
          <p className="text-sm font-extrabold text-foreground mt-2">
            {sowing.seedRateKgAcre}
          </p>
          <span className="text-[10px] text-muted-foreground mt-1">{loc('Standard germination target', 'मानक अंकुरण लक्ष्य', 'ಸಾಮಾನ್ಯ ಮೊಳಕೆಯೊಡೆಯುವಿಕೆ')}</span>
        </div>

        {/* Spacing */}
        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Ruler className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span className="text-[10px] uppercase font-bold">{loc('Plant Spacing (Row × Plant)', 'दूरी (पंक्ति × पौधा)', 'ಸಾಲು ಮತ್ತು ಗಿಡಗಳ ಅಂತರ')}</span>
          </div>
          <p className="text-sm font-extrabold text-foreground mt-2">
            {sowing.spacingCm}
          </p>
          <span className="text-[10px] text-muted-foreground mt-1">{loc('Maintains optimum plant population', 'इष्टतम पौधे बनाए रखता है', 'ಗಿಡಗಳ ಸಾಂದ್ರತೆ ಕಾಯ್ದುಕೊಳ್ಳುತ್ತದೆ')}</span>
        </div>

        {/* Sowing Depth */}
        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Ruler className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span className="text-[10px] uppercase font-bold">{loc('Sowing Depth', 'बुआई की गहराई', 'ಬಿತ್ತನೆಯ ಆಳ')}</span>
          </div>
          <p className="text-sm font-extrabold text-foreground mt-2">
            {sowing.sowingDepthCm}
          </p>
          <span className="text-[10px] text-muted-foreground mt-1">{loc('Avoid deeper placement for quick emergence', 'शीघ्र अंकुरण के लिए अधिक गहरा न बोएं', 'ಹೆಚ್ಚು ಆಳವಾಗಿ ಬಿತ್ತಬೇಡಿ')}</span>
        </div>

        {/* Sowing Method */}
        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[10px] uppercase font-bold">{loc('Sowing Method', 'बुआई की विधि', 'ಬಿತ್ತನೆ ವಿಧಾನ')}</span>
          </div>
          <p className="text-sm font-extrabold text-foreground mt-2">
            {sowing.sowingMethod}
          </p>
          <span className="text-[10px] text-muted-foreground mt-1">{loc('Ensures uniform seed-soil contact', 'समान बीज-मिट्टी संपर्क सुनिश्चित करता है', 'ಏಕರೂಪದ ಮಣ್ಣು-ಬೀಜ ಸಂಪರ್ಕ')}</span>
        </div>
      </div>
    </div>
  );
};
