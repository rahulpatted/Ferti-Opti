import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, ShieldCheck, Database, Code, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';
import { SoilFertilizerCard } from '../SoilFertilizerCard';
import { IrrigationIntelligenceCard } from '../IrrigationIntelligenceCard';
import { DiseaseWeatherRiskCard } from '../DiseaseWeatherRiskCard';
import { YieldHarvestCard } from '../YieldHarvestCard';
import { MarketEconomicsCard } from '../MarketEconomicsCard';
import ConflictResolutionBanner from '../ConflictResolutionBanner';

interface Props {
  technical: AgronomicDossier['technicalEvidence'];
  activeCrop: string;
  language?: string;
  farmAcres: number;
}

export const TechnicalDossierDrawer: React.FC<Props> = ({
  technical,
  activeCrop,
  language = 'en',
  farmAcres
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'evidence' | 'conflicts' | 'raw'>('evidence');

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const stages = technical.rawStages as any;

  return (
    <div className="rounded-3xl border border-border/80 bg-card/60 overflow-hidden shadow-sm">
      {/* Clickable Header Bar */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="p-5 md:p-6 flex items-center justify-between cursor-pointer select-none hover:bg-muted/40 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-secondary border border-border text-foreground flex items-center justify-center shrink-0">
            <Database className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground">
                10. {loc('TECHNICAL EVIDENCE', 'तकनीकी साक्ष्य', 'ತಾಂತ್ರಿಕ ಸಾಕ್ಷ್ಯ')}
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                {loc('S1–S15 Governance Drawer', 'एस1–एस15 शासन दराज', 'ಎಸ್1–ಎಸ್15 ಆಡಳಿತ ಪುರಾವೆ')}
              </span>
            </div>
            <h3 className="text-base md:text-lg font-serif font-black text-foreground mt-0.5">
              {loc('Complete 15-Stage Agronomic Audit & Provenance Dossier', 'पूर्ण 15-चरणीय कृषि ऑडिट एवं साक्ष्य डॉसियर', 'ಸಂಪೂರ್ಣ 15-ಹಂತದ ಕೃಷಿ ಪರಿಶೋಧನೆ ಮತ್ತು ಸಾಕ್ಷ್ಯ')}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold text-muted-foreground hidden sm:inline">
            Stage 15 FIS: {technical.stage15Fis !== null ? `${technical.stage15Fis}/100` : 'Complete'}
          </span>
          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
          )}
        </div>
      </div>

      {/* Expanded Content Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-border/60 bg-background/50 p-6 md:p-8 space-y-6"
          >
            {/* Sub-tabs */}
            <div className="flex items-center gap-2 border-b border-border pb-3 text-xs font-bold">
              <button
                onClick={() => setActiveTab('evidence')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'evidence' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {loc('Authoritative Stage Cards', 'प्राधिकृत चरण कार्ड', 'ಹಂತವಾರು ಕಾರ್ಡ್‌ಗಳು')}
              </button>
              <button
                onClick={() => setActiveTab('conflicts')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'conflicts' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{loc('Conflict Resolution Log', 'विवाद समाधान लॉग', 'ವಿವಾದ ಪರಿಹಾರ ಲಾಗ್')}</span>
                {technical.conflictsDetected.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-rose-500 text-white font-mono">
                    {technical.conflictsDetected.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('raw')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'raw' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {loc('Raw S1–S15 Telemetry JSON', 'कच्चा टेलीमेट्री JSON', 'ಕಚ್ಚಾ ಜೆಸನ್ ದತ್ತಾಂಶ')}
              </button>
            </div>

            {/* TAB 1: Authoritative Stage Cards */}
            {activeTab === 'evidence' && (
              <div className="space-y-6">
                <SoilFertilizerCard
                  soil={stages.soil_analysis || null}
                  fertilizer={stages.fertilizer_plan || null}
                  farmContext={technical.farmContext}
                  language={language}
                  areaAcres={farmAcres}
                />

                <IrrigationIntelligenceCard
                  irrigation={stages.irrigation_analysis || null}
                  language={language}
                  cropName={activeCrop}
                />

                <DiseaseWeatherRiskCard
                  disease={stages.disease_analysis || null}
                  weatherRisk={stages.weather_risk_alerts || null}
                  language={language}
                />

                <YieldHarvestCard
                  yieldData={stages.yield_analysis || null}
                  harvestData={stages.harvest_analysis || null}
                  language={language}
                  cropName={activeCrop}
                  areaAcres={farmAcres}
                />

                <MarketEconomicsCard
                  marketIntel={stages.market_selling_intel || null}
                  profitData={stages.profit_analysis || null}
                  language={language}
                  areaAcres={farmAcres}
                />
              </div>
            )}

            {/* TAB 2: Conflict Resolution Log */}
            {activeTab === 'conflicts' && (
              <div className="space-y-4">
                <ConflictResolutionBanner
                  conflicts={stages.ai_advisory?.conflicts_detected || []}
                />

                <div className="p-4 rounded-2xl border border-border bg-card space-y-3 text-xs">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                    {loc('Compiled Conflict Resolution Audits', 'संकलित विवाद समाधान रिकॉर्ड', 'ಪರಿಹರಿಸಲಾದ ವಿವಾದಗಳ ವಿವರ')}
                  </span>
                  {technical.conflictsDetected.length === 0 ? (
                    <p className="text-muted-foreground italic">
                      {loc('Zero conflicting directives detected across pipeline stages.', 'पाइपलाइन चरणों में कोई विरोधी निर्देश नहीं पाया गया।', 'ಯಾವುದೇ ವಿರೋಧಾತ್ಮಕ ನಿರ್ದೇಶನಗಳು ಕಂಡುಬಂದಿಲ್ಲ.')}
                    </p>
                  ) : (
                    technical.conflictsDetected.map((c, i) => (
                      <div key={i} className="p-3 rounded-xl border border-border/60 bg-background flex flex-col gap-1">
                        <span className="font-mono text-[10px] text-muted-foreground">{c.id}</span>
                        <p className="font-semibold text-foreground">{c.description}</p>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">Rule: {c.rule}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Raw JSON Viewer */}
            {activeTab === 'raw' && (
              <div className="p-4 rounded-2xl border border-border bg-black/40 text-xs font-mono overflow-x-auto max-h-96">
                <pre className="text-emerald-400">
                  {JSON.stringify(technical.rawStages, null, 2)}
                </pre>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
