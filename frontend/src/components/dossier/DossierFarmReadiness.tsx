import React from 'react';
import { Leaf, Info, Droplet, CloudSun, Compass, ShieldCheck } from 'lucide-react';
import type { AgronomicDossier } from '../../utils/agronomicDossierCompiler';

interface Props {
  readiness: AgronomicDossier['farmReadiness'];
  language?: string;
}

export const DossierFarmReadiness: React.FC<Props> = ({ readiness, language = 'en' }) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('optimal') || s.includes('adequate') || s.includes('fertile') || s.includes('high')) {
      return 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    }
    if (s.includes('low') || s.includes('deficient') || s.includes('acidic') || s.includes('alkaline')) {
      return 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20';
    }
    return 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20';
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6 md:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
            <Leaf className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground">
                2. {loc('FARM & SOIL READINESS', 'फार्म एवं मृदा स्थिति', 'ಜಮೀನು ಮತ್ತು ಮಣ್ಣಿನ ಸ್ಥಿತಿ')}
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                {loc('Diagnostic Information Only', 'केवळ निदान माहिती', 'ಕೇವಲ ರೋಗನಿರ್ಣಯ ಮಾಹಿತಿ')}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-foreground mt-1">
              {loc('Field Chemical Baseline & Environment', 'मृदा रासायनिक स्तर एवं पर्यावरण', 'ಮಣ್ಣಿನ ರಾಸಾಯನಿಕ ಮಟ್ಟ ಮತ್ತು ಪರಿಸರ')}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {readiness.soilHealthScore !== null && (
            <div className="px-3.5 py-1.5 rounded-xl border border-border bg-background flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">{loc('Soil Health (S1):', 'मृदा स्वास्थ्य:', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ:')}</span>
              <span className="text-sm font-mono font-black text-emerald-600 dark:text-emerald-400">
                {readiness.soilHealthScore}/100
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Field Profile Strip */}
      <div className="p-4 rounded-2xl border border-border bg-secondary/30 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-muted-foreground text-[10px] uppercase font-bold">{loc('Location', 'स्थान', 'ಸ್ಥಳ')}</span>
          <p className="font-extrabold text-foreground mt-0.5 capitalize">
            {readiness.district}{readiness.taluk ? `, ${readiness.taluk}` : ''}
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">Zone {readiness.zone || 3}</span>
        </div>
        <div>
          <span className="text-muted-foreground text-[10px] uppercase font-bold">{loc('Soil Texture', 'मिट्टी का प्रकार', 'ಮಣ್ಣಿನ ವಿಧ')}</span>
          <p className="font-extrabold text-foreground mt-0.5 capitalize">
            {readiness.soilType.replace(/_/g, ' ')}
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">{readiness.fertilityClass}</span>
        </div>
        <div>
          <span className="text-muted-foreground text-[10px] uppercase font-bold">{loc('Farm Area', 'खेत का आकार', 'ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ')}</span>
          <p className="font-extrabold text-foreground mt-0.5">
            {readiness.farmSizeAcres} {loc('Acres', 'एकड़', 'ಎಕರೆ')}
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">({(readiness.farmSizeAcres / 2.47105).toFixed(2)} ha)</span>
        </div>
        <div>
          <span className="text-muted-foreground text-[10px] uppercase font-bold">{loc('Water Source', 'जल स्रोत', 'ನೀರಿನ ಮೂಲ')}</span>
          <p className="font-extrabold text-foreground mt-0.5">
            {readiness.waterSourceAvailability}
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">Rainfall: {readiness.rainfallMm ? `${readiness.rainfallMm} mm` : 'Monsoon'}</span>
        </div>
      </div>

      {/* Primary NPK & pH Diagnostic Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Nitrogen (N)</span>
            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${getStatusColor(readiness.nitrogenStatus)}`}>
              {readiness.nitrogenStatus}
            </span>
          </div>
          <p className="text-lg font-mono font-black text-foreground mt-2">
            {readiness.nitrogenKgAcre !== null ? `${readiness.nitrogenKgAcre} kg/acre` : 'Measured'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-1">Bench: 113 – 227 kg/acre</span>
        </div>

        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Phosphorus (P)</span>
            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${getStatusColor(readiness.phosphorusStatus)}`}>
              {readiness.phosphorusStatus}
            </span>
          </div>
          <p className="text-lg font-mono font-black text-foreground mt-2">
            {readiness.phosphorusKgAcre !== null ? `${readiness.phosphorusKgAcre} kg/acre` : 'Measured'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-1">Bench: 9.3 – 22.7 kg/acre</span>
        </div>

        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">Potassium (K)</span>
            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${getStatusColor(readiness.potassiumStatus)}`}>
              {readiness.potassiumStatus}
            </span>
          </div>
          <p className="text-lg font-mono font-black text-foreground mt-2">
            {readiness.potassiumKgAcre !== null ? `${readiness.potassiumKgAcre} kg/acre` : 'Measured'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-1">Bench: 51 – 121 kg/acre</span>
        </div>

        <div className="p-4 rounded-2xl border border-border bg-background flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-[10px] uppercase font-bold">pH Chemistry</span>
            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${getStatusColor(readiness.phStatus)}`}>
              {readiness.phStatus}
            </span>
          </div>
          <p className="text-lg font-mono font-black text-foreground mt-2">
            {readiness.ph !== null ? `${readiness.ph} pH` : 'Measured'}
          </p>
          <span className="text-[9px] text-muted-foreground mt-1">Optimal: 6.5 – 7.8</span>
        </div>
      </div>

      {/* Micronutrients & Carbon Status Strip */}
      <div className="p-4 rounded-2xl border border-border/80 bg-background/50 space-y-3">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
          {loc('Micronutrients & Carbon Telemetry (Measured Baselines)', 'सूक्ष्म पोषक तत्व एवं कार्बन टेलीमेट्री', 'ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳು & ಇಂಗಾಲ')}
        </span>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div className="p-2.5 rounded-xl border border-border bg-card">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">Organic Carbon</span>
            <span className="text-sm font-mono font-bold text-foreground mt-0.5 block">
              {readiness.oc !== null ? `${readiness.oc}%` : 'Medium'}
            </span>
            <span className="text-[9px] text-muted-foreground capitalize">{readiness.ocStatus}</span>
          </div>

          {readiness.micronutrients.map(micro => (
            <div key={micro.name} className="p-2.5 rounded-xl border border-border bg-card">
              <span className="text-[10px] text-muted-foreground uppercase font-semibold block">{micro.name}</span>
              <span className={`text-xs font-mono font-bold mt-1 inline-block px-1.5 py-0.2 rounded border ${getStatusColor(micro.status)}`}>
                {micro.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
