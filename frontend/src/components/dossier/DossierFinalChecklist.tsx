import React, { useState } from 'react';
import { CheckSquare, Square, AlertTriangle, ShieldCheck, ListChecks } from 'lucide-react';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';

interface Props {
  actions: AgronomicDossier['executiveActions'];
  watchouts: AgronomicDossier['executiveWatchouts'];
  language?: string;
}

export const DossierFinalChecklist: React.FC<Props> = ({ actions, watchouts, language = 'en' }) => {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const toggleCheck = (id: string) => {
    setCompleted(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="rounded-3xl border border-emerald-500/30 bg-card p-6 md:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ListChecks className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                9. {loc('ACTION CHECKLIST', 'कार्य चेकलिस्ट', 'ಕಾರ್ಯ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ')}
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                {loc('Projection of Compiled Directives', 'संकलित निर्देशों का संक्षेपण', 'ಸಿದ್ಧಪಡಿಸಿದ ನಿರ್ದೇಶನಗಳ ಪಟ್ಟಿ')}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {loc('Immediate Farm Operations & Critical Watchouts', 'तत्काल कृषि कार्य एवं मुख्य सावधानियां', 'ತಕ್ಷಣದ ಕೃಷಿ ಕಾರ್ಯಗಳು & ಎಚ್ಚರಿಕೆಗಳು')}
            </h3>
          </div>
        </div>
      </div>

      {/* Projection Checklist */}
      <div className="space-y-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
          {loc('Immediate Next Actions (Tap to mark completed)', 'तत्काल अगले कदम (पूरा होने पर टिक करें)', 'ತಕ್ಷಣದ ಮುಂದಿನ ಕ್ರಮಗಳು')}
        </span>

        <div className="space-y-2">
          {actions.map((item) => {
            const isDone = !!completed[item.id];
            return (
              <div 
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isDone 
                    ? 'border-emerald-500/30 bg-emerald-500/5 text-muted-foreground line-through opacity-70' 
                    : 'border-border bg-background hover:border-emerald-500/40 text-foreground'
                }`}
              >
                <div className="flex items-center gap-3">
                  {isDone ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 text-muted-foreground shrink-0" />
                  )}
                  <div>
                    <p className={`text-xs font-bold leading-snug ${isDone ? 'line-through' : ''}`}>
                      {item.task}
                    </p>
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {item.timing} • {item.source_stage}
                    </span>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase shrink-0 ${
                  item.priority === 'CRITICAL' ? 'bg-rose-500/10 text-rose-600' : 'bg-secondary text-muted-foreground'
                }`}>
                  {item.priority}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Critical Watchouts */}
      {watchouts.length > 0 && (
        <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2 text-xs">
          <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-400 tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{loc('Key Operational Watchouts for this Crop Cycle', 'इस फसल चक्र के लिए मुख्य सावधानियां', 'ಪ್ರಮುಖ ಎಚ್ಚರಿಕೆಗಳು')}</span>
          </span>
          <div className="space-y-1.5 text-foreground font-medium">
            {watchouts.map((w, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                <span className="leading-relaxed">{w}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
