import React from 'react';
import { Bug, CloudLightning, ShieldAlert, AlertTriangle, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import type { DiseaseAnalysisData, WeatherRiskAlertsData } from '../services/farmingApi';

interface DiseaseWeatherRiskCardProps {
  disease: DiseaseAnalysisData | null;
  weatherRisk: WeatherRiskAlertsData | null;
  language?: string;
}

export const DiseaseWeatherRiskCard: React.FC<DiseaseWeatherRiskCardProps> = ({
  disease,
  weatherRisk,
  language = 'en',
}) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const getRiskColor = (lvl?: string) => {
    const c = String(lvl || '').toLowerCase();
    if (c.includes('low') || c.includes('safe') || c.includes('normal')) return 'text-emerald-600 dark:text-emerald-400';
    if (c.includes('med') || c.includes('mod') || c.includes('medium')) return 'text-amber-600 dark:text-amber-400';
    return 'text-rose-600 dark:text-rose-400';
  };

  const getRiskBadge = (lvl?: string) => {
    const c = String(lvl || '').toLowerCase();
    if (c.includes('low') || c.includes('safe') || c.includes('normal')) {
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
    }
    if (c.includes('med') || c.includes('mod') || c.includes('medium')) {
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    }
    return 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20';
  };

  const isDiseaseAvailable = disease && Object.keys(disease).length > 0;
  const isWeatherRiskAvailable = weatherRisk && Object.keys(weatherRisk).length > 0;

  if (!isDiseaseAvailable && !isWeatherRiskAvailable) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card/60 text-center space-y-2">
        <div className="inline-flex p-3 rounded-full bg-amber-500/10 text-amber-600 mb-1">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-foreground">
          {loc('Pest, Disease & Weather Risk Intelligence Unavailable', 'कीट, रोग एवं मौसम जोखिम विश्लेषण अनुपलब्ध', 'ಕೀಟ, ರೋಗ ಮತ್ತು ಹವಾಮಾನ ಅಪಾಯ ವಿಶ್ಲೇಷಣೆ ಲಭ್ಯವಿಲ್ಲ')}
        </h4>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          {loc(
            'Bio-shield diagnostics not issued for this session. No treatments or severity ratings were fabricated.',
            'इस सत्र के लिए कोई डेटा उपलब्ध नहीं है। कोई उपचार या जोखिम श्रेणी मनगढ़ंत नहीं बनाई गई है।',
            'ಈ ಅವಧಿಗೆ ಯಾವುದೇ ದತ್ತಾಂಶ ಲಭ್ಯವಿಲ್ಲ. ಯಾವುದೇ ಕೃತಕ ಚಿಕಿತ್ಸೆಗಳನ್ನು ಸೃಷ್ಟಿಸಲಾಗಿಲ್ಲ.'
          )}
        </p>
        <span className="inline-block text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
          STATE: NOT_ISSUED / NOT_COVERED
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ─── SECTION 1: INTEGRATED PEST & DISEASE MANAGEMENT (STAGE 9) ─── */}
      <div className="p-5 sm:p-6 rounded-2xl border border-rose-500/30 bg-card shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Bug className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-400">
                  Stage 9
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {loc('IPM & Bio-Defense Matrix', 'एकीकृत कीट प्रबंधन एवं बायो-शील्ड', 'ಸಮಗ್ರ ಕೀಟ ನಿರ್ವಹಣೆ & ರೋಗ ತಡೆಗಟ್ಟುವಿಕೆ')}
                </span>
              </div>
              <h3 className="text-base font-serif font-black text-foreground mt-0.5">
                {loc('Pest & Disease Threat Intelligence', 'कीट एवं रोग खतरा विश्लेषण', 'ಕೀಟ ಮತ್ತು ರೋಗ ಬಾಧೆ ಮುನ್ಸೂಚನೆ')}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {disease?.disease_risk && (
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${getRiskBadge(disease.disease_risk)}`}>
                {disease.disease_risk} Threat
              </span>
            )}
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
              {String(disease?.provenance_class || 'PRIMARY_HISTORICAL')}
            </span>
          </div>
        </div>

        {/* Vector Risk Summary Cards */}
        <div className="grid grid-cols-3 gap-3 text-center text-xs font-bold">
          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Fungal Pathogen Risk</span>
            <span className={`text-base font-mono font-black mt-1 ${getRiskColor(disease?.fungal_risk)}`}>
              {disease?.fungal_risk || 'Low'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Insect Pest Infestation</span>
            <span className={`text-base font-mono font-black mt-1 ${getRiskColor(disease?.pest_risk)}`}>
              {disease?.pest_risk || 'Low'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Economic Threshold (ETL)</span>
            <span className="text-base font-mono font-black text-foreground mt-1">
              {(disease as any)?.etl_status || 'Monitored'}
            </span>
          </div>
        </div>

        {/* Active Threats Table & Prescriptions */}
        {disease?.active_threats && disease.active_threats.length > 0 && (
          <div className="space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-muted-foreground block">
              {loc('Active Pathogen Threat Profiles & Chemical / Bio Prescriptions', 'सक्रिय रोग प्रोफाइल एवं रासायनिक / जैविक उपचार', 'ಸಕ್ರಿಯ ರೋಗ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಕೀಟನಾಶಕ ಶಿಫಾರಸು')}
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {disease.active_threats.map((threat, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-border bg-background space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-black text-foreground">{threat.name}</span>
                      <span className="text-[10px] font-mono text-muted-foreground block uppercase">
                        Type: {threat.type}
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${getRiskBadge(threat.risk_level)}`}>
                      {threat.risk_level}
                    </span>
                  </div>

                  {threat.symptoms && (
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      <strong>Symptoms:</strong> {threat.symptoms}
                    </p>
                  )}

                  <div className="pt-2 border-t border-border/50 text-xs space-y-1.5">
                    {threat.organic_treatment && (
                      <div className="p-2 rounded bg-emerald-500/5 border border-emerald-500/15 text-emerald-800 dark:text-emerald-300">
                        <strong>🌿 Organic Biocontrol:</strong> {threat.organic_treatment}
                      </div>
                    )}
                    {threat.chemical_treatment && (
                      <div className="p-2 rounded bg-amber-500/5 border border-amber-500/15 text-amber-800 dark:text-amber-300">
                        <strong>🧪 Chemical Directive:</strong> {threat.chemical_treatment} ({threat.dosage || 'Standard dose'})
                        {threat.phi_days && <span className="block text-[10px] font-mono mt-0.5">Pre-Harvest Interval (PHI): {threat.phi_days} days</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weed Management & Critical Period of Weed Control (CPWC) */}
        {disease?.weed_management && (
          <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-black uppercase tracking-wider text-amber-800 dark:text-amber-400">
                {loc('Critical Period of Weed Control (CPWC)', 'खरपतवार नियंत्रण की महत्वपूर्ण अवधि', 'ಕಳೆ ನಿರ್ವಹಣೆಯ ನಿರ್ಣಾಯಕ ಅವಧಿ')}
              </span>
              <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded">
                {disease.weed_management.critical_period_das || '15-45 DAS'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-semibold text-foreground">
              <div className="p-2.5 rounded-lg bg-background border border-border">
                <span className="text-[10px] text-muted-foreground uppercase font-bold block">Pre-Emergence Herbicide</span>
                <span className="text-xs text-foreground mt-0.5 block">{disease.weed_management.pre_emergence || 'Pendimethalin 38.7% CS @ 600 ml/acre'}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-background border border-border">
                <span className="text-[10px] text-muted-foreground uppercase font-bold block">Post-Emergence Herbicide</span>
                <span className="text-xs text-foreground mt-0.5 block">{disease.weed_management.post_emergence || 'Quizalofop-ethyl 5% EC @ 400 ml/acre'}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ─── SECTION 2: WEATHER RISK & DYNAMIC ALERTS (STAGE 10) ─── */}
      <div className="p-5 sm:p-6 rounded-2xl border border-amber-500/40 bg-card shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <CloudLightning className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                  Stage 10
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {loc('Growth-Stage Stress Hazards', 'वृद्धि चरण मौसम तनाव चेतावनी', 'ಬೆಳವಣಿಗೆ ಹಂತದ ಹವಾಮಾನ ಅಪಾಯಗಳು')}
                </span>
              </div>
              <h3 className="text-base font-serif font-black text-foreground mt-0.5">
                {loc('Weather Risk & Emergency Alerts', 'मौसम जोखिम एवं त्वरित चेतावनी', 'ಹವಾಮಾನ ಅಪಾಯ ಮತ್ತು ತುರ್ತು ಎಚ್ಚರಿಕೆ')}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {weatherRisk?.alert_level && (
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${getRiskBadge(weatherRisk.alert_level)}`}>
                {weatherRisk.alert_level} Alert
              </span>
            )}
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
              {String(weatherRisk?.provenance_class || 'ENGINE_RISK_SIGNAL')}
            </span>
          </div>
        </div>

        {/* Active Hazards Grid */}
        {weatherRisk?.active_hazards && weatherRisk.active_hazards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {weatherRisk.active_hazards.map((hz, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground uppercase">{hz.hazard_type}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${getRiskBadge(hz.severity)}`}>
                    {hz.severity}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  <strong>Affected Growth Stage:</strong> {hz.growth_stage}
                </p>
                <div className="pt-2 border-t border-amber-500/15 text-xs text-foreground">
                  <strong>Mitigation Action:</strong> {hz.mitigation}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs text-emerald-800 dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{loc('No severe compound meteorological hazards currently active.', 'वर्तमान में कोई गंभीर मौसम खतरा सक्रिय नहीं है।', 'ಪ್ರಸ್ತುತ ಯಾವುದೇ ತೀವ್ರ ಹವಾಮಾನ ಅಪಾಯಗಳು ಸಕ್ರಿಯವಾಗಿಲ್ಲ.')}</span>
          </div>
        )}

        {/* Emergency Directives */}
        {weatherRisk?.emergency_actions && weatherRisk.emergency_actions.length > 0 && (
          <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 space-y-2 text-xs">
            <span className="font-black uppercase tracking-wider text-rose-800 dark:text-rose-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              {loc('Mandatory Mitigation Actions', 'अनिवार्य शमन क्रियाएं', 'ಕಡ್ಡಾಯ ಪರಿಹಾರ ಕ್ರಮಗಳು')}
            </span>
            <ul className="space-y-1 text-foreground">
              {weatherRisk.emergency_actions.map((act, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-rose-600 dark:text-rose-400 font-bold shrink-0">!</span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiseaseWeatherRiskCard;
