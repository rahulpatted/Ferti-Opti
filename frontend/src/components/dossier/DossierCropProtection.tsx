import React from 'react';
import { ShieldAlert, Bug, Sparkles, CheckCircle2, AlertOctagon } from 'lucide-react';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';

interface Props {
  protection: AgronomicDossier['protectionPlan'];
  language?: string;
}

export const DossierCropProtection: React.FC<Props> = ({ protection, language = 'en' }) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const getRiskBadge = (risk: string) => {
    const r = risk.toLowerCase();
    if (r.includes('high') || r.includes('critical')) return 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20';
    if (r.includes('mod') || r.includes('medium')) return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
  };

  return (
    <div className="rounded-3xl border border-rose-500/30 bg-card p-6 md:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-400">
                7. {loc('CROP PROTECTION', 'फसल सुरक्षा', 'ಬೆಳೆ ರಕ್ಷಣೆ')}
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                {loc('Integrated Pest & Disease Bio-Shield', 'आईपीएम एवं रोग प्रबंधन', 'ಸಮಗ್ರ ಕೀಟ & ರೋಗ ನಿರ್ವಹಣೆ')}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {loc('Pest Alerts, Disease Prevention & Weed Management', 'कीट चेतावनी, रोग रोकथाम एवं खरपतवार प्रबंधन', 'ಕೀಟ ಎಚ್ಚರಿಕೆ, ರೋಗ ತಡೆಗಟ್ಟುವಿಕೆ & ಕಳೆ ನಿರ್ವಹಣೆ')}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${getRiskBadge(protection.diseaseRisk)}`}>
            {protection.diseaseRisk} {loc('Disease Risk', 'रोग जोखिम', 'ರೋಗ ಅಪಾಯ')}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${getRiskBadge(protection.pestRisk)}`}>
            {protection.pestRisk} {loc('Pest Risk', 'कीट जोखिम', 'ಕೀಟ ಅಪಾಯ')}
          </span>
        </div>
      </div>

      {/* Active Pest & Disease Threats */}
      <div className="space-y-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
          {loc('Identified Potential Threats & Interventions', 'पहचाने गए संभावित खतरे एवं उपचार', 'ಗುರುತಿಸಲಾದ ಸಂಭಾವ್ಯ ಬೆದರಿಕೆಗಳು')}
        </span>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {protection.activeThreats.map((threat, idx) => (
            <div key={idx} className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between space-y-3">
              <div>
                <div className="flex justify-between items-center">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${getRiskBadge(threat.riskLevel)}`}>
                    {threat.type.toUpperCase()} • {threat.riskLevel}
                  </span>
                  {threat.phiDays && (
                    <span className="text-[9px] font-mono text-muted-foreground">
                      PHI: {threat.phiDays} {loc('Days', 'दिन', 'ದಿನಗಳು')}
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-extrabold text-foreground mt-2">
                  {threat.name}
                </h4>

                {threat.symptoms && (
                  <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                    <strong className="text-foreground">{loc('Symptoms:', 'लक्षण:', 'ಲಕ್ಷಣಗಳು:')}</strong> {threat.symptoms}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-border/40 text-xs">
                {threat.organicTreatment && (
                  <div className="p-2 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                    <span className="font-bold block text-[10px] uppercase">🌿 {loc('Organic / Bio-control:', 'जैविक उपचार:', 'ಜೈವಿಕ ಚಿಕಿತ್ಸೆ:')}</span>
                    <span className="text-[11px] font-semibold">{threat.organicTreatment}</span>
                  </div>
                )}
                {threat.chemicalTreatment && (
                  <div className="p-2 rounded-xl bg-muted/60 border border-border/50 text-foreground">
                    <span className="font-bold block text-[10px] uppercase text-muted-foreground">🧪 {loc('Chemical Intervention:', 'रासायनिक उपचार:', 'ರಾಸಾಯನಿಕ ಚಿಕಿತ್ಸೆ:')}</span>
                    <span className="text-[11px] font-semibold">{threat.chemicalTreatment}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weed Management Protocol */}
      {protection.weedManagement && (
        <div className="p-4 rounded-2xl border border-border bg-secondary/20 space-y-2.5 text-xs">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
            {loc('Weed Management Protocol', 'खरपतवार प्रबंधन प्रोटोकॉल', 'ಕಳೆ ನಿರ್ವಹಣೆ ಪ್ರೋಟೋಕಾಲ್')}
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-border bg-background">
              <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400 block">
                {loc('Pre-Emergence (0–3 DAS)', 'उगने से पहले (0–3 दिन)', 'ಮೊಳೆಕೆಯ ಮುನ್ನ (0–3 ದಿನ)')}
              </span>
              <p className="text-xs font-semibold text-foreground mt-1">
                {protection.weedManagement.preEmergence}
              </p>
            </div>

            <div className="p-3 rounded-xl border border-border bg-background">
              <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 block">
                {loc('Post-Emergence (20–35 DAS)', 'उगने के बाद (20–35 दिन)', 'ಮೊಳೆಕೆಯ ನಂತರ (20–35 ದಿನ)')}
              </span>
              <p className="text-xs font-semibold text-foreground mt-1">
                {protection.weedManagement.postEmergence}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
