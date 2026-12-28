import { motion } from 'framer-motion';

interface FarmDigitalTwinProps {
  intel: {
    soil_result: any;
    weather_result: any;
    irrigation_result: any;
    disease_result: any;
    economic_result: any;
  };
  currentDay: number;
  duration: number;
  language?: 'en' | 'hi' | 'kn';
}

function L(en: string, hi: string, kn: string, lang?: 'en' | 'hi' | 'kn') {
  return lang === 'hi' ? hi : lang === 'kn' ? kn : en;
}

function getColor(pct: number) {
  if (pct >= 75) return { bar: 'from-emerald-500 to-emerald-400', text: 'text-emerald-700 dark:text-emerald-400', glow: 'shadow-emerald-500/20' };
  if (pct >= 50) return { bar: 'from-amber-500 to-yellow-400', text: 'text-amber-700 dark:text-amber-400', glow: 'shadow-amber-500/20' };
  return { bar: 'from-rose-500 to-red-400', text: 'text-rose-600 dark:text-rose-400', glow: 'shadow-rose-500/20' };
}

export default function FarmDigitalTwin({ intel, currentDay, duration, language = 'en' }: FarmDigitalTwinProps) {
  const loc = (en: string, hi: string, kn: string) => L(en, hi, kn, language);

  // Derive scores from intel
  const soilHealth = Math.min(100, Math.max(0, intel.soil_result?.soil_health_score ?? 70));
  const cropGrowth = Math.min(100, Math.round((currentDay / duration) * 100));

  // Water status: inverse of stress
  const waterStress = (intel.irrigation_result?.water_stress_risk ?? 'Low').toLowerCase();
  const waterStatus = waterStress === 'high' ? 35 : waterStress === 'moderate' ? 60 : 88;

  // Disease safety: inverse of risk
  const diseaseRisk = (intel.disease_result?.overall_risk ?? 'Low').toLowerCase();
  const diseaseSafety = diseaseRisk === 'high' ? 30 : diseaseRisk === 'moderate' ? 58 : 82;

  // Profit potential from ROI
  const roi = intel.economic_result?.revenue?.roi_percent ?? 80;
  const profitPotential = Math.min(100, Math.max(0, Math.round((roi / 120) * 100)));

  const METRICS = [
    {
      label: loc('Soil Health', 'मिट्टी का स्वास्थ्य', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ'),
      emoji: '🌍',
      value: soilHealth,
      detail: loc(`Score: ${soilHealth}/100`, `स्कोर: ${soilHealth}/100`, `ಸ್ಕೋರ್: ${soilHealth}/100`),
    },
    {
      label: loc('Crop Growth', 'फसल की वृद्धि', 'ಬೆಳೆ ಬೆಳವಣಿಗೆ'),
      emoji: '🌱',
      value: cropGrowth,
      detail: loc(`Day ${currentDay}/${duration}`, `दिन ${currentDay}/${duration}`, `ದಿನ ${currentDay}/${duration}`),
    },
    {
      label: loc('Water Status', 'जल स्थिति', 'ನೀರಿನ ಸ್ಥಿತಿ'),
      emoji: '💧',
      value: waterStatus,
      detail: loc(`Stress: ${waterStress}`, `तनाव: ${waterStress}`, `ಒತ್ತಡ: ${waterStress}`),
    },
    {
      label: loc('Disease Safety', 'रोग सुरक्षा', 'ರೋಗ ಸುರಕ್ಷತೆ'),
      emoji: '🛡️',
      value: diseaseSafety,
      detail: loc(`Risk: ${diseaseRisk}`, `जोखिम: ${diseaseRisk}`, `ಅಪಾಯ: ${diseaseRisk}`),
    },
    {
      label: loc('Profit Potential', 'लाभ संभावना', 'ಲಾಭ ಸಾಧ್ಯತೆ'),
      emoji: '💰',
      value: profitPotential,
      detail: loc(`ROI: ${roi.toFixed(0)}%`, `ROI: ${roi.toFixed(0)}%`, `ROI: ${roi.toFixed(0)}%`),
    },
  ];

  return (
    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">🌾</span>
        <span className="text-xs font-black uppercase tracking-wider text-foreground">
          {loc('Farm Digital Twin', 'कृषि डिजिटल ट्विन', 'ಕೃಷಿ ಡಿಜಿಟಲ್ ಟ್ವಿನ್')}
        </span>
        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-[9px] font-black text-emerald-700 dark:text-emerald-400">⭐ LIVE</span>
      </div>
      <p className="text-[11px] text-muted-foreground">
        {loc('Live status of all 5 farm systems — powered by your 13 intelligence modules.', 'सभी 5 कृषि प्रणालियों की लाइव स्थिति — 13 बुद्धिमत्ता मॉड्यूल द्वारा संचालित।', '5 ಕೃಷಿ ವ್ಯವಸ್ಥೆಗಳ ಲೈವ್ ಸ್ಥಿತಿ — 13 ಬುದ್ಧಿಮತ್ತೆ ಮಾಡ್ಯೂಲ್‌ಗಳಿಂದ ನಿಯಂತ್ರಿತ.')}
      </p>

      <div className="space-y-3">
        {METRICS.map((m, i) => {
          const C = getColor(m.value);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3"
            >
              {/* Emoji */}
              <span className="text-lg w-7 shrink-0 text-center">{m.emoji}</span>

              {/* Label */}
              <div className="w-28 shrink-0">
                <p className="text-[10px] font-black text-foreground leading-none">{m.label}</p>
                <p className="text-[9px] text-muted-foreground mt-0.5">{m.detail}</p>
              </div>

              {/* Fill bar */}
              <div className="flex-1 relative">
                <div className="h-5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full bg-gradient-to-r ${C.bar} shadow-md ${C.glow}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${m.value}%` }}
                    transition={{ delay: i * 0.08 + 0.2, duration: 0.7, ease: 'easeOut' }}
                  >
                    {/* Shimmer */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse opacity-50" />
                  </motion.div>
                </div>
              </div>

              {/* Score */}
              <span className={`text-sm font-black ${C.text} w-12 text-right shrink-0 font-mono`}>
                {m.value}%
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Overall health */}
      <div className="pt-3 border-t border-border/40">
        {(() => {
          const avg = Math.round(METRICS.reduce((s, m) => s + m.value, 0) / METRICS.length);
          const C = getColor(avg);
          return (
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                {loc('Overall Farm Health', 'कुल कृषि स्वास्थ्य', 'ಒಟ್ಟು ಕೃಷಿ ಆರೋಗ್ಯ')}
              </p>
              <p className={`text-xl font-black ${C.text}`}>{avg}%</p>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
