import React from 'react';
import { motion } from 'framer-motion';
import { 
  AlertCircle, AlertTriangle, CheckCircle2, ShieldAlert, 
  Layers, ArrowRight, Activity, Tag 
} from 'lucide-react';
import type { StructuredAdvisoryObject, ProvenanceClass } from '../services/farmingApi';
import { useLanguage } from '../contexts/LanguageContext';

interface PriorityActionMatrixProps {
  criticalAlerts?: string[];
  warnings?: string[];
  priorityActions?: string[];
  structuredObjects?: StructuredAdvisoryObject[];
}

export const PriorityActionMatrix: React.FC<PriorityActionMatrixProps> = ({
  criticalAlerts = [],
  warnings = [],
  priorityActions = [],
  structuredObjects = [],
}) => {
  const { language } = useLanguage();

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const getPriorityBadgeColor = (priority?: string) => {
    switch (priority) {
      case 'CRITICAL':
        return 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400';
      case 'HIGH':
        return 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400';
      case 'MEDIUM':
        return 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400';
      default:
        return 'bg-slate-500/10 border-slate-500/30 text-slate-400';
    }
  };

  const getProvenanceBadgeColor = (prov?: ProvenanceClass) => {
    switch (prov) {
      case 'PRIMARY_HISTORICAL':
      case 'PRIMARY_CURRENT':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400';
      case 'DERIVED':
        return 'bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400';
      case 'MODEL_OUTPUT':
        return 'bg-purple-500/10 border-purple-500/20 text-purple-600 dark:text-purple-400';
      case 'ENGINE_RISK_SIGNAL':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400';
      default:
        return 'bg-muted/40 border-border text-muted-foreground';
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* 1. Critical Alerts (Red) */}
      {criticalAlerts && criticalAlerts.length > 0 && (
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" /> {loc("Critical Field Hazard Alerts", "गंभीर कृषि जोखिम अलर्ट", "ತುರ್ತು ಎಚ್ಚರಿಕೆಗಳು")}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {criticalAlerts.map((alert, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-rose-500/5 border border-rose-500/25 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300 font-semibold"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <p>{alert}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. System Warnings (Amber) */}
      {warnings && warnings.length > 0 && (
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> {loc("Diagnostic Warnings", "नैदानिक चेतावनियां", "ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು")}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {warnings.map((warn, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/25 flex items-start gap-2.5 text-xs text-amber-700 dark:text-amber-300 font-medium"
              >
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p>{warn}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Actionable Priority Items & Structured Objects */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <span className="text-xs font-serif font-black text-foreground flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-600" />
            {loc("Actionable Priority Directives", "प्राथमिकता कार्य निर्देश", "ಆದ್ಯತೆಯ ಕೃಷಿ ಕೆಲಸಗಳು")}
          </span>
          <span className="text-[10px] text-muted-foreground font-mono">
            {structuredObjects.length || priorityActions.length} {loc("Directives", "निर्देश", "ಕೆಲಸಗಳು")}
          </span>
        </div>

        {/* Structured Advisory Objects if available */}
        {structuredObjects && structuredObjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {structuredObjects.map((obj, idx) => {
              const localizedMsg = 
                language === 'hi' ? (obj.content.hi || obj.content.en) :
                language === 'kn' ? (obj.content.kn || obj.content.en) :
                obj.content.en;

              return (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-card border border-border space-y-2.5 shadow-sm hover:border-emerald-500/30 transition-all"
                >
                  {/* Top: Priority Pill + Stage Source */}
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-md border text-[9px] font-black uppercase ${getPriorityBadgeColor(obj.priority)}`}>
                      {obj.priority}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md border text-[9px] font-mono font-bold ${getProvenanceBadgeColor(obj.final_provenance)}`}>
                      {obj.source_stage} • {obj.final_provenance}
                    </span>
                  </div>

                  {/* Message */}
                  <p className="text-xs font-semibold text-foreground leading-relaxed">
                    {localizedMsg}
                  </p>

                  {/* Evidence Reference */}
                  {obj.evidence_reference && (
                    <div className="text-[10px] text-muted-foreground pt-1 border-t border-border/40 flex items-center gap-1.5 truncate">
                      <Tag className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span className="truncate">{obj.evidence_reference}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Fallback to simple priority actions list if structured objects absent */
          <div className="space-y-2">
            {priorityActions.map((actionText, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-background/50 border border-border text-xs font-medium text-foreground flex items-center gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <p>{actionText}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PriorityActionMatrix;
