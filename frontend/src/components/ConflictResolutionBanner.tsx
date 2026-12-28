import React from 'react';
import { AlertTriangle, ShieldCheck, ArrowRight, Layers } from 'lucide-react';
import type { ConflictRecord } from '../services/farmingApi';
import { useLanguage } from '../contexts/LanguageContext';

interface ConflictResolutionBannerProps {
  conflicts?: ConflictRecord[];
}

export const ConflictResolutionBanner: React.FC<ConflictResolutionBannerProps> = ({
  conflicts = [],
}) => {
  const { language } = useLanguage();

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  if (!conflicts || conflicts.length === 0) {
    return null;
  }

  return (
    <div className="w-full space-y-3">
      {conflicts.map((conflict, idx) => (
        <div
          key={idx}
          className="p-4 md:p-5 rounded-2xl bg-amber-500/5 border border-amber-500/25 space-y-3 shadow-sm"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-2.5">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{loc("Auditable Cross-Stage Conflict Resolved", "क्रॉस-स्टेज टकराव का समाधान", "ಹಂತಗಳ ನಡುವಿನ ಹೊಂದಾಣಿಕೆ ಪರಿಹಾರ")}</span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 font-bold">
              Rule: {conflict.conflict_id}
            </span>
          </div>

          {/* Conflict Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* Competing Directives */}
            <div className="p-3 rounded-xl bg-background/50 border border-border/60 space-y-1">
              <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground block">
                {loc("Competing Stage Directives", "परस्पर विरोधी निर्देश", "ವಿರುದ್ಧ ನಿರ್ದೇಶನಗಳು")}
              </span>
              <ul className="space-y-1 text-muted-foreground">
                {conflict.competing_actions?.map((act, i) => (
                  <li key={i} className="flex items-center gap-1.5 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resolved Precedence Action */}
            <div className="p-3 rounded-xl bg-background/50 border border-border/60 space-y-1">
              <span className="text-[9px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                {loc("Governed Action Precedence", "प्राधिकृत अंतिम निर्णय", "ಅಂತಿಮ ಪರಿಹಾರ")}
              </span>
              <div className="text-foreground font-semibold flex items-start gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">{conflict.resolution_rule.replace(/_/g, ' ')}</p>
                  <span className="text-[10px] font-mono text-muted-foreground block mt-0.5">
                    Source: {conflict.selected_action_source} ({conflict.provenance_class})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ConflictResolutionBanner;
