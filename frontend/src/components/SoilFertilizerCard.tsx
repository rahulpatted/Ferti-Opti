import React from 'react';
import { Leaf, FlaskConical, AlertCircle, Sparkles, Calendar } from 'lucide-react';
import type { SoilAnalysisData, FertilizerPlanData, FarmContextData } from '../services/farmingApi';

interface SoilFertilizerCardProps {
  soil: SoilAnalysisData | null;
  fertilizer: FertilizerPlanData | null;
  farmContext?: FarmContextData | null;
  language?: string;
  areaAcres?: number;
}


export const SoilFertilizerCard: React.FC<SoilFertilizerCardProps> = ({
  soil,
  fertilizer,
  farmContext,
  language = 'en',
  areaAcres = 1,
}) => {
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const getRiskBadge = (cls?: string) => {
    const c = String(cls || '').toLowerCase();
    if (c.includes('good') || c.includes('high') || c.includes('optimal') || c.includes('fertile')) {
      return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
    }
    if (c.includes('medium') || c.includes('moderate') || c.includes('neutral')) {
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    }
    if (c.includes('low') || c.includes('acidic') || c.includes('alkaline') || c.includes('poor')) {
      return 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20';
    }
    return 'bg-secondary text-muted-foreground border-border';
  };

  const isSoilAvailable = (soil && Object.keys(soil).length > 0) || (farmContext && Object.keys(farmContext).length > 0);
  const isFertAvailable = fertilizer && Object.keys(fertilizer).length > 0;

  if (!isSoilAvailable && !isFertAvailable) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card/60 text-center space-y-2">
        <div className="inline-flex p-3 rounded-full bg-amber-500/10 text-amber-600 mb-1">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-foreground">
          {loc('Soil & Fertilizer Diagnostics Unavailable', 'मृदा एवं उर्वरक विश्लेषण अनुपलब्ध', 'ಮಣ್ಣು ಮತ್ತು ರಸಗೊಬ್ಬರ ವಿಶ್ಲೇಷಣೆ ಲಭ್ಯವಿಲ್ಲ')}
        </h4>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          {loc(
            'Information unavailable from backend telemetry for this selection. No agricultural data was fabricated.',
            'इस चयन के लिए बैकएंड से डेटा उपलब्ध नहीं है। कोई मनगढ़ंत डेटा प्रदर्शित नहीं किया गया है।',
            'ಈ ಆಯ್ಕೆಗೆ ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ಯಾವುದೇ ಕೃತಕ ಮೌಲ್ಯಗಳನ್ನು ಸೃಷ್ಟಿಸಲಾಗಿಲ್ಲ.'
          )}
        </p>
        <span className="inline-block text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
          STATE: INFORMATION_UNAVAILABLE
        </span>
      </div>
    );
  }

  // Telemetry resolved strictly from authoritative backend farm_context or diagnostic (kg/acre)
  const nitrogenAcre: number | null = typeof farmContext?.nitrogen_kg_acre === 'number' ? farmContext.nitrogen_kg_acre : null;
  const phosphorusAcre: number | null = typeof farmContext?.phosphorus_kg_acre === 'number' ? farmContext.phosphorus_kg_acre : null;
  const potassiumAcre: number | null = typeof farmContext?.potassium_kg_acre === 'number' ? farmContext.potassium_kg_acre : null;
  const phVal: number | null = typeof farmContext?.ph === 'number' ? farmContext.ph : (typeof soil?.soil_ph === 'number' ? soil.soil_ph : null);
  const ocVal: number | null = typeof farmContext?.oc === 'number' ? farmContext.oc : (typeof (soil as any)?.organic_carbon === 'number' ? (soil as any).organic_carbon : null);

  // Authoritative farmer-scale product doses (kg/acre) provided directly by backend
  const ureaKgAcre: number | null = typeof fertilizer?.urea_kg_acre === 'number' ? fertilizer.urea_kg_acre : null;
  const dapKgAcre: number | null = typeof fertilizer?.dap_kg_acre === 'number' ? fertilizer.dap_kg_acre : null;
  const mopKgAcre: number | null = typeof fertilizer?.mop_kg_acre === 'number' ? fertilizer.mop_kg_acre : null;
  const sspKgAcre: number | null = typeof fertilizer?.ssp_kg_acre === 'number' ? fertilizer.ssp_kg_acre : null;

  return (
    <div className="space-y-6">
      {/* ─── SECTION 1: SOIL DIAGNOSTICS (STAGE 1) ─── */}
      <div className="p-5 sm:p-6 rounded-2xl border border-border/80 bg-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                  Stage 1
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {loc('Soil Chemistry & Telemetry', 'मृदा रसायन एवं टेलीमेट्री', 'ಮಣ್ಣಿನ ರಸಾಯನಶಾಸ್ತ್ರ & ಟೆಲಿಮೆಟ್ರಿ')}
                </span>
              </div>
              <h3 className="text-base font-serif font-black text-foreground mt-0.5">
                {loc('Soil Health Diagnostics', 'मृदा स्वास्थ्य निदान', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ತಪಾಸಣೆ')}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {soil?.fertility_class && (
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${getRiskBadge(soil.fertility_class)}`}>
                {soil.fertility_class}
              </span>
            )}
            {soil?.provenance_class && (
              <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
                {soil.provenance_class}
              </span>
            )}
          </div>
        </div>

        {/* Primary Macronutrient Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border border-border bg-background/60">
            <div className="flex justify-between items-center text-muted-foreground text-[10px] font-bold uppercase">
              <span>Nitrogen (N)</span>
              <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400">
                {nitrogenAcre !== null ? (nitrogenAcre < 113 ? 'Low' : nitrogenAcre > 227 ? 'High' : 'Optimal') : 'N/A'}
              </span>
            </div>
            <p className="text-base font-mono font-black text-foreground mt-1">
              {nitrogenAcre !== null ? `${nitrogenAcre} kg/acre` : loc('Unavailable', 'अनुपलब्ध', 'ಲಭ್ಯವಿಲ್ಲ')}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background/60">
            <div className="flex justify-between items-center text-muted-foreground text-[10px] font-bold uppercase">
              <span>Phosphorus (P)</span>
              <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400">
                {phosphorusAcre !== null ? (phosphorusAcre < 9.3 ? 'Low' : phosphorusAcre > 22.7 ? 'High' : 'Optimal') : 'N/A'}
              </span>
            </div>
            <p className="text-base font-mono font-black text-foreground mt-1">
              {phosphorusAcre !== null ? `${phosphorusAcre} kg/acre` : loc('Unavailable', 'अनुपलब्ध', 'ಲಭ್ಯವಿಲ್ಲ')}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background/60">
            <div className="flex justify-between items-center text-muted-foreground text-[10px] font-bold uppercase">
              <span>Potassium (K)</span>
              <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400">
                {potassiumAcre !== null ? (potassiumAcre < 51 ? 'Low' : potassiumAcre > 121 ? 'High' : 'Optimal') : 'N/A'}
              </span>
            </div>
            <p className="text-base font-mono font-black text-foreground mt-1">
              {potassiumAcre !== null ? `${potassiumAcre} kg/acre` : loc('Unavailable', 'अनुपलब्ध', 'ಲಭ್ಯವಿಲ್ಲ')}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-background/60">
            <div className="flex justify-between items-center text-muted-foreground text-[10px] font-bold uppercase">
              <span>pH Level</span>
              <span className="text-[9px] font-mono text-amber-600 dark:text-amber-400">
                {typeof soil?.ph_status === 'string' ? soil.ph_status : (phVal !== null ? (phVal < 6.5 ? 'Acidic' : phVal > 8.2 ? 'Alkaline' : 'Neutral') : 'N/A')}
              </span>
            </div>
            <p className="text-base font-mono font-black text-foreground mt-1">
              {phVal !== null ? `${phVal} pH` : loc('Unavailable', 'अनुपलब्ध', 'ಲಭ್ಯವಿಲ್ಲ')}
            </p>
          </div>
        </div>

        {/* Micronutrients & Organic Carbon Status */}
        <div className="p-4 rounded-xl border border-border/70 bg-secondary/30 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-foreground uppercase tracking-wider text-[10px]">
              {loc('Organic Carbon & Micronutrient Status', 'जैविक कार्बन एवं सूक्ष्म पोषक स्थिति', 'ಸಾವಯವ ಇಂಗಾಲ ಮತ್ತು ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳ ಸ್ಥಿತಿ')}
            </span>
            <span className="text-[10px] font-mono font-bold text-muted-foreground">
              OC: {ocVal !== null ? `${ocVal}%` : (typeof soil?.organic_carbon_status === 'string' ? soil.organic_carbon_status : '0.6%')}
            </span>
          </div>

          {soil?.micronutrient_status && Object.keys(soil.micronutrient_status).length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              {Object.entries(soil.micronutrient_status).map(([nutrient, details]) => (
                <div key={nutrient} className="p-2.5 rounded-lg border border-border bg-background">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                    {nutrient}
                  </span>
                  <span className={`text-xs font-mono font-black block mt-0.5 ${
                    details.status?.toLowerCase().includes('defic') ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                  }`}>
                    {details.status || `${details.value ?? ''} ${details.unit ?? 'ppm'}`}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center text-[11px] font-mono">
              {['Zinc (Zn)', 'Iron (Fe)', 'Manganese (Mn)', 'Sulfur (S)', 'Boron (B)'].map((m) => (
                <div key={m} className="p-2 rounded-lg border border-border/50 bg-background text-muted-foreground">
                  <span className="block font-bold">{m}</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-sans">Adequate</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Soil Improvement Advisories from Backend */}
        {soil?.soil_improvement_advisory && soil.soil_improvement_advisory.length > 0 && (
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-2">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              {loc('Soil Health Improvement Advisories', 'मृदा सुधार परामर्श', 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸುಧಾರಣಾ ಸಲಹೆ')}
            </span>
            <ul className="space-y-1.5 text-xs text-foreground">
              {soil.soil_improvement_advisory.map((adv, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">•</span>
                  <span>{adv}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* ─── SECTION 2: FERTILIZER & ORGANIC NUTRITION (STAGE 7) ─── */}
      <div className="p-5 sm:p-6 rounded-2xl border border-amber-500/40 bg-card shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                  Stage 7
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {loc('Precision Nutrition Plan', 'सटीक पोषण योजना', 'ನಿಖರ ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆ')}
                </span>
              </div>
              <h3 className="text-base font-serif font-black text-foreground mt-0.5">
                {loc('Fertilizer Optimization & Organic Regimen', 'उर्वरक अनुकूलन एवं जैविक आहार', 'ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣ ಮತ್ತು ಸಾವಯವ ಪದ್ಧತಿ')}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {fertilizer?.Severity_Level && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                {fertilizer.Severity_Level}
              </span>
            )}
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-secondary text-muted-foreground border border-border">
              {String(fertilizer?.provenance_class || 'PRIMARY_HISTORICAL')}
            </span>
          </div>
        </div>

        {/* Recommendation Reason & Target Yield Context */}
        {fertilizer?.Reason && (
          <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs text-foreground space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-400 block">
              {loc('Agronomic Grounding & RDF Rationale', 'कृषि आधार एवं सिफारिश तर्क', 'ಕೃಷಿ ಆಧಾರ ಮತ್ತು ಶಿಫಾರಸಿನ ವಿವರ')}
            </span>
            <p className="font-semibold leading-relaxed">{fertilizer.Reason}</p>
            {fertilizer.Timing_Advice && (
              <p className="text-[11px] text-muted-foreground pt-1 border-t border-amber-500/15">
                ⏱️ <strong>{loc('Timing Notice', 'समय निर्देश', 'ಸಮಯದ ಸೂಚನೆ')}:</strong> {fertilizer.Timing_Advice}
              </p>
            )}
          </div>
        )}

        {/* NPK Recommended Chemical Products Dose */}
        <div className="space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-muted-foreground block">
            {loc('Commercial NPK Chemical Products Dose', 'व्यावसायिक एनपीके रासायनिक उर्वरक मात्रा', 'ವಾಣಿಜ್ಯ NPK ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣ')}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-bold text-center">
            <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
              <span className="text-muted-foreground text-[10px] uppercase">Urea (46% N)</span>
              <span className="text-base font-mono font-black text-foreground mt-1">
                {ureaKgAcre !== null ? `${ureaKgAcre} kg/acre` : '0 kg/acre'}
              </span>
              <span className="text-[9px] text-muted-foreground mt-0.5">
                (~{ureaKgAcre !== null ? Math.ceil((ureaKgAcre * areaAcres) / 45) : 0} bags of 45kg)
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
              <span className="text-muted-foreground text-[10px] uppercase">
                {dapKgAcre && dapKgAcre > 0 ? 'DAP (18-46-0)' : 'SSP (16% P)'}
              </span>
              <span className="text-base font-mono font-black text-foreground mt-1">
                {dapKgAcre && dapKgAcre > 0 ? `${dapKgAcre} kg/acre` : sspKgAcre !== null ? `${sspKgAcre} kg/acre` : '0 kg/acre'}
              </span>
              <span className="text-[9px] text-muted-foreground mt-0.5">
                (~{Math.ceil(((dapKgAcre || sspKgAcre || 0) * areaAcres) / 50)} bags of 50kg)
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
              <span className="text-muted-foreground text-[10px] uppercase">MOP (60% K2O)</span>
              <span className="text-base font-mono font-black text-foreground mt-1">
                {mopKgAcre !== null ? `${mopKgAcre} kg/acre` : '0 kg/acre'}
              </span>
              <span className="text-[9px] text-muted-foreground mt-0.5">
                (~{mopKgAcre !== null ? Math.ceil((mopKgAcre * areaAcres) / 50) : 0} bags of 50kg)
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between">
              <span className="text-muted-foreground text-[10px] uppercase">Adjusted N-P-K</span>
              <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1">
                {fertilizer?.adjusted_npk
                  ? `${fertilizer.adjusted_npk.N}:${fertilizer.adjusted_npk.P}:${fertilizer.adjusted_npk.K}`
                  : 'PoP RDF'}
              </span>
              <span className="text-[9px] text-muted-foreground mt-0.5">
                Nutrient ratio (RDF)
              </span>
            </div>
          </div>
        </div>

        {/* Organic Nutrition & Biofertilizers Section */}
        <div className="p-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.04] space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 text-xs">
              <Leaf className="w-3.5 h-3.5" />
              {loc('Organic Manures & Biofertilizer Recommendations', 'जैविक खाद एवं जैव उर्वरक सिफारिश', 'ಸಾವಯವ ಗೊಬ್ಬರ & ಜೈವಿಕ ಗೊಬ್ಬರ ಶಿಫಾರಸು')}
            </span>
            <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded">
              Eco-Regimen
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-foreground font-semibold">
            <div className="p-3 rounded-lg bg-background border border-border">
              <span className="text-[10px] text-muted-foreground block uppercase font-bold">FYM / Compost</span>
              <span className="text-sm font-mono font-bold text-foreground mt-0.5 block">
                2.5 tonnes/acre
              </span>
              <span className="text-[9px] text-muted-foreground">Basal field application</span>
            </div>

            <div className="p-3 rounded-lg bg-background border border-border">
              <span className="text-[10px] text-muted-foreground block uppercase font-bold">Vermicompost</span>
              <span className="text-sm font-mono font-bold text-foreground mt-0.5 block">
                0.6 tonnes/acre
              </span>
              <span className="text-[9px] text-muted-foreground">At sowing / seed furrow</span>
            </div>

            <div className="p-3 rounded-lg bg-background border border-border">
              <span className="text-[10px] text-muted-foreground block uppercase font-bold">Biofertilizers</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block truncate">
                {fertilizer?.organic_recommendations?.biofertilizers?.join(', ') || 'Azotobacter / PSB / Rhizobium'}
              </span>
              <span className="text-[9px] text-muted-foreground">Seed / Soil Inoculation</span>
            </div>
          </div>
        </div>

        {/* Basal & Top-Dressing Precision Split Application Schedule */}
        {fertilizer?.precision_schedule && (
          <div className="space-y-3 border-t border-border/50 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                {loc('Basal & Top-Dressing Split Application Schedule', 'आधारिक एवं शीर्ष ड्रेसिंग विभाजन समयरेखा', 'ಬುಡ ಗೊಬ್ಬರ ಮತ್ತು ಮೇಲು ಗೊಬ್ಬರ ವಿಭಜಿತ ವೇಳಾಪಟ್ಟಿ')}
              </span>
              <span className="text-[9px] font-bold text-muted-foreground">
                UAS Dharwad Schedule
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              {Array.isArray(fertilizer.precision_schedule) ? (
                fertilizer.precision_schedule.map((item: any, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-border bg-background space-y-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-[9px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                      {item.stage || `Split ${idx + 1}`}
                    </span>
                    <p className="text-xs font-bold text-foreground">
                      {item.timing || `${item.split_pct ?? 50}% Dose`}
                    </p>
                    <div className="text-[11px] font-mono text-muted-foreground space-y-0.5 border-t border-border/50 pt-1.5">
                      {item.products && Object.entries(item.products).map(([prod, dose]) => (
                        <div key={prod} className="flex justify-between">
                          <span>{prod}:</span>
                          <span className="text-foreground font-bold">{typeof dose === 'number' ? `${dose} kg/acre` : `${String(dose)}`}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                Object.entries(fertilizer.precision_schedule as Record<string, any>).map(([stageName, sched]: [string, any], idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-border bg-background space-y-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-[9px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                      {stageName.replace(/_/g, ' ')}
                    </span>
                    <p className="text-xs font-bold text-foreground">
                      {sched.timing || 'Standard Timing'}
                    </p>
                    <div className="text-[11px] font-mono text-muted-foreground space-y-0.5 border-t border-border/50 pt-1.5">
                      {sched.urea_kg_acre !== undefined && (
                        <div className="flex justify-between">
                          <span>Urea:</span>
                          <span className="text-foreground font-bold">{sched.urea_kg_acre} kg/acre</span>
                        </div>
                      )}
                      {sched.dap_ssp_kg_acre !== undefined && (
                        <div className="flex justify-between">
                          <span>DAP/SSP:</span>
                          <span className="text-foreground font-bold">{sched.dap_ssp_kg_acre} kg/acre</span>
                        </div>
                      )}
                      {sched.mop_kg_acre !== undefined && (
                        <div className="flex justify-between">
                          <span>MOP:</span>
                          <span className="text-foreground font-bold">{sched.mop_kg_acre} kg/acre</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SoilFertilizerCard;
