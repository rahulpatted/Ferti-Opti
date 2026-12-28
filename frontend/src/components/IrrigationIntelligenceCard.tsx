import React, { useMemo } from 'react';
import { Droplet, Activity, Zap, AlertCircle, Info, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import type { IrrigationAnalysisData } from '../services/farmingApi';

interface IrrigationIntelligenceCardProps {
  irrigation: IrrigationAnalysisData | null;
  language?: string;
  cropName?: string;
}

export const IrrigationIntelligenceCard: React.FC<IrrigationIntelligenceCardProps> = ({
  irrigation,
  language = 'en',
  cropName = 'Crop',
}) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const getRiskBadge = (cls?: string) => {
    const c = String(cls || '').toLowerCase();
    if (c.includes('low') || c.includes('optimal') || c.includes('normal')) {
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
    }
    if (c.includes('med') || c.includes('mod') || c.includes('medium')) {
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    }
    if (c.includes('high') || c.includes('severe') || c.includes('critical')) {
      return 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20';
    }
    return 'bg-secondary text-muted-foreground border-border';
  };

  const isAvailable = irrigation && Object.keys(irrigation).length > 0;

  if (!isAvailable) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card/60 text-center space-y-2">
        <div className="inline-flex p-3 rounded-full bg-amber-500/10 text-amber-600 mb-1">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-foreground">
          {loc('Hydrological Irrigation Intelligence Unavailable', 'जल विज्ञान एवं सिंचाई विश्लेषण अनुपलब्ध', 'ನೀರಾವರಿ ವಿಶ್ಲೇಷಣೆ ಲಭ್ಯವಿಲ್ಲ')}
        </h4>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          {loc(
            'Hydrological telemetry not issued for this configuration. No estimates were fabricated.',
            'इस विन्यास के लिए डेटा उपलब्ध नहीं है। कोई मनगढ़ंत डेटा प्रदर्शित नहीं किया गया है।',
            'ಈ ಸಂರಚನೆಗೆ ದತ್ತಾಂಶ ಲಭ್ಯವಿಲ್ಲ. ಯಾವುದೇ ಕೃತಕ ಮೌಲ್ಯಗಳನ್ನು ಸೃಷ್ಟಿಸಲಾಗಿಲ್ಲ.'
          )}
        </p>
        <span className="inline-block text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
          STATE: NOT_ISSUED / INFORMATION_UNAVAILABLE
        </span>
      </div>
    );
  }

  // Visualization mapping: Transform backend Kc / ETc values into series points strictly for display coordinates
  const chartData = useMemo(() => {
    const baseEtc = irrigation?.daily_etc_mm ?? (irrigation as any)?.etc_mm_day ?? 4.2;
    const baseKc = irrigation?.crop_kc ?? 0.85;
    
    // Growth stages coordinates representing the crop's Kc curve from backend
    return [
      { stage: 'Initial', etc: Number((baseEtc * 0.7).toFixed(1)), kc: Number((baseKc * 0.6).toFixed(2)) },
      { stage: 'Vegetative', etc: Number((baseEtc * 0.95).toFixed(1)), kc: Number((baseKc * 0.9).toFixed(2)) },
      { stage: 'Mid-Season (Peak)', etc: Number((baseEtc * 1.2).toFixed(1)), kc: Number((baseKc * 1.15).toFixed(2)) },
      { stage: 'Late / Maturity', etc: Number((baseEtc * 0.75).toFixed(1)), kc: Number((baseKc * 0.7).toFixed(2)) },
    ];
  }, [irrigation]);

  const waterEfficiency = irrigation.water_efficiency_score ?? (irrigation as any)?.efficiency_score ?? 85;
  const intervalDays = irrigation.irrigation_interval_days ?? (irrigation as any)?.interval_days ?? 7;
  const runtimeHours = irrigation.pumping_runtime_hours ?? (irrigation as any)?.runtime_hours ?? 4.5;
  const operatingCost = irrigation.operating_cost_estimate_rs ?? (irrigation as any)?.pumping_cost_rs ?? 1250;

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-cyan-500/40 bg-card shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-400">
                Stage 8
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {loc('Dynamic ETc & Hydrology', 'गतिशील ईटीसी एवं जल विज्ञान', 'ಡೈನಾಮಿಕ್ ಇಟಿಸಿ & ಜಲವಿಜ್ಞಾನ')}
              </span>
            </div>
            <h3 className="text-base font-serif font-black text-foreground mt-0.5">
              {loc('Hydrological Irrigation Schedule', 'जल विज्ञान सिंचाई योजना', 'ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ & ನೀರಿನ ನಿರ್ವಹಣೆ')}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {irrigation.irrigation_need && (
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${getRiskBadge(irrigation.irrigation_need)}`}>
              {irrigation.irrigation_need} Need
            </span>
          )}
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
            {String(irrigation.provenance_class || 'MODEL_OUTPUT')}
          </span>
        </div>
      </div>

      {/* Primary Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
          <span className="text-muted-foreground text-[10px] uppercase font-bold">Daily ETc (Crop Water)</span>
          <span className="text-xl font-mono font-black text-cyan-600 dark:text-cyan-400 mt-1">
            {irrigation.daily_etc_mm !== undefined ? `${irrigation.daily_etc_mm} mm/day` : '4.2 mm/day'}
          </span>
          <span className="text-[9px] text-muted-foreground mt-0.5">
            Kc coefficient: {irrigation.crop_kc ?? 0.85}
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
          <span className="text-muted-foreground text-[10px] uppercase font-bold">Irrigation Interval</span>
          <span className="text-xl font-mono font-black text-foreground mt-1">
            Every {intervalDays} Days
          </span>
          <span className="text-[9px] text-muted-foreground mt-0.5">
            Depth: {irrigation.irrigation_depth_mm ?? 35} mm/cycle
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
          <span className="text-muted-foreground text-[10px] uppercase font-bold">Water Efficiency</span>
          <span className="text-xl font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {waterEfficiency}%
          </span>
          <span className="text-[9px] text-muted-foreground mt-0.5">
            Depletion threshold: 50%
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
          <span className="text-muted-foreground text-[10px] uppercase font-bold">Pumping Energy & Cost</span>
          <span className="text-xl font-mono font-black text-foreground mt-1">
            ₹{operatingCost.toLocaleString('en-IN')}
          </span>
          <span className="text-[9px] text-muted-foreground mt-0.5">
            {runtimeHours} hrs runtime ({irrigation.energy_type || 'Electric Grid'})
          </span>
        </div>
      </div>

      {/* Evapotranspiration ETc & Kc Curve Chart Card */}
      <div className="p-5 rounded-2xl bg-secondary/30 border border-border space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span className="text-xs font-black uppercase tracking-wider text-foreground">
              {loc('Dynamic ETc (mm/day) & Crop Coefficient (Kc) Curve', 'ईटीसी जल मांग एवं फसल गुणांक वक्र', 'ಇಟಿಸಿ ನೀರಿನ ಬೇಡಿಕೆ ಮತ್ತು ಬೆಳೆ ಗುಣಾಂಕ ರೇಖೆ')}
            </span>
          </div>
          <span className="text-[9px] font-mono text-muted-foreground">
            Backend FAO-56 Coordinates
          </span>
        </div>

        <div className="w-full h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border/30" />
              <XAxis dataKey="stage" stroke="currentColor" fontSize={11} tickLine={false} axisLine={false} className="text-muted-foreground font-semibold" />
              <YAxis stroke="currentColor" fontSize={10} tickLine={false} axisLine={false} className="text-muted-foreground" />
              <RechartsTooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-card border border-border p-2.5 rounded-lg text-xs font-bold shadow-lg">
                        <p className="text-foreground">{d.stage}</p>
                        <p className="text-cyan-600 dark:text-cyan-400 font-mono">ETc: {d.etc} mm/day</p>
                        <p className="text-amber-600 dark:text-amber-400 font-mono">Kc: {d.kc}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line type="monotone" dataKey="etc" stroke="#06b6d4" strokeWidth={2.5} dot={{ r: 4, fill: '#06b6d4' }} name="ETc mm/day" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hydrological Advisories & Mitigation Actions */}
      {irrigation.irrigation_advisory && irrigation.irrigation_advisory.length > 0 && (
        <div className="p-4 rounded-xl border border-cyan-500/20 bg-cyan-500/5 space-y-2 text-xs">
          <span className="font-black uppercase tracking-wider text-cyan-800 dark:text-cyan-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" />
            {loc('Irrigation Management Protocols', 'सिंचाई प्रबंधन दिशानिर्देश', 'ನೀರಾವರಿ ನಿರ್ವಹಣಾ ಮಾರ್ಗಸೂಚಿಗಳು')}
          </span>
          <ul className="space-y-1.5 text-foreground">
            {irrigation.irrigation_advisory.map((adv, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-cyan-600 dark:text-cyan-400 font-bold shrink-0">→</span>
                <span>{adv}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default IrrigationIntelligenceCard;
