import React from 'react';
import { Shovel, AlertTriangle, ShieldCheck, CheckSquare, Clock, ShieldAlert } from 'lucide-react';
import type { AgronomicDossier, CompiledAgronomicAction } from '../../utils/agronomicDossierCompiler';

interface Props {
  actions: CompiledAgronomicAction[];
  language?: string;
}

export const DossierBeforeSowing: React.FC<Props> = ({ actions, language = 'en' }) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  return (
    <div className="rounded-3xl border border-amber-500/30 bg-card p-6 md:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Shovel className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                3. {loc('BEFORE SOWING', 'बुआई से पहले', 'ಬಿತ್ತನೆಗೆ ಮುನ್ನ')}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300">
                {loc('Mandatory Preparation', 'अनिवार्य तैयारी', 'ಕಡ್ಡಾಯ ಸಿದ್ಧತೆ')}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {loc('Soil Amendments, Basal Micronutrients & Seed Bio-Shield', 'मृदा सुधार, सूक्ष्म पोषक तत्व एवं बीज उपचार', 'ಮಣ್ಣು ತಿದ್ದುಪಡಿ, ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳು & ಬೀಜೋಪಚಾರ')}
            </h3>
          </div>
        </div>

        <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>{loc('Execute before seed goes into soil', 'बीज बोने से पहले पूरा करें', 'ಬೀಜ ಬಿತ್ತುವ ಮುನ್ನ ಪೂರ್ಣಗೊಳಿಸಿ')}</span>
        </div>
      </div>

      {/* Action Table / Cards */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {actions.map((act) => (
            <div 
              key={act.id} 
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                act.category === 'SOIL_AMENDMENT' 
                  ? 'border-rose-500/30 bg-rose-500/5' 
                  : act.category === 'MICRONUTRIENT'
                  ? 'border-amber-500/30 bg-amber-500/5'
                  : 'border-border bg-background/70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase tracking-wider bg-secondary text-muted-foreground">
                    {act.category.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[9px] font-mono text-muted-foreground">
                    {act.source_stage} • {act.timingLabel}
                  </span>
                </div>

                <h4 className="text-sm font-extrabold text-foreground mt-2 leading-snug">
                  {act.action}
                </h4>

                {act.rationale && (
                  <p className="text-[11px] text-muted-foreground mt-1 italic leading-relaxed">
                    {act.rationale}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-semibold">{loc('Quantity:', 'मात्रा:', 'ಪ್ರಮಾಣ:')}</span>
                <span className="font-mono font-black text-foreground px-2 py-0.5 rounded bg-muted">
                  {act.quantity}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Important Farmer Directives Note */}
      <div className="p-4 rounded-2xl border border-border bg-secondary/20 text-xs text-muted-foreground flex items-start gap-3">
        <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="text-foreground">{loc('Authoritative Chronological Rule:', 'आधिकारिक समय नियम:', 'ಆಧಿಕೃತ ಸಮಯ ನಿಯಮ:')}</strong>{' '}
          {loc(
            'The micronutrients and amendments listed above are scheduled for basal soil incorporation. They will not be repeated in your post-emergence fertilizer schedule.',
            'ऊपर सूचीबद्ध सूक्ष्म पोषक तत्व और सुधार बुआई से पहले मिट्टी में मिलाने के लिए निर्धारित हैं। वे आपकी बाद की उर्वरक अनुसूची में दोबारा नहीं दिखाए जाएंगे।',
            'ಮೇಲೆ ಪಟ್ಟಿ ಮಾಡಲಾದ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳು ಮತ್ತು ತಿದ್ದುಪಡಿಗಳು ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಮಣ್ಣಿಗೆ ಸೇರಿಸಲು ನಿಗದಿಪಡಿಸಲಾಗಿದೆ. ಇವುಗಳು ನಂತರದ ರಸಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿಯಲ್ಲಿ ಪುನರಾವರ್ತನೆಯಾಗುವುದಿಲ್ಲ.'
          )}
        </div>
      </div>
    </div>
  );
};
