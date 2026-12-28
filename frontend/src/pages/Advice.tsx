import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '../contexts/LanguageContext';
import { Sliders, BrainCircuit, ArrowLeft, FlaskConical, TrendingUp, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFarmAnalysis } from '../hooks/useFarmAnalysis';
import type { FarmAnalysisInputs } from '../hooks/useFarmAnalysis';
import { useToast } from '../components/ToastProvider';
import { getStorageItem, setStorageItem, STORAGE_KEYS, validators } from '../utils/storage';
import { validateFarmInputs, VALIDATION_RANGES } from '../utils/validation';

export default function Advice() {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const { showToast } = useToast();

  // Soil parameters
  const [soilN, setSoilN] = useState(120);
  const [soilP, setSoilP] = useState(60);
  const [soilK, setSoilK] = useState(40);
  const [soilPh, setSoilPh] = useState(6.5);
  const [rainfall, setRainfall] = useState(800);
  const [season, setSeason] = useState('kharif');
  const [soilType, setSoilType] = useState('loamy');
  const [farmSizeAcres, setFarmSizeAcres] = useState(5.0);

  // Advanced Parameters
  const [district, setDistrict] = useState('gadag');
  const [temperature, setTemperature] = useState(28);
  const [humidity, setHumidity] = useState(60);
  const [irrigationAvailable, setIrrigationAvailable] = useState(true);
  const [irrigationType, setIrrigationType] = useState('electric_pump');

  // Micronutrient Deficiencies
  const [znDef, setZnDef] = useState(true);
  const [feDef, setFeDef] = useState(false);
  const [mnDef, setMnDef] = useState(false);
  const [sDef, setSDef] = useState(false);
  const [bDef, setBDef] = useState(false);

  // Target Yield Scale
  const [targetYieldScale, setTargetYieldScale] = useState(1.0);

  // Validation and form submission
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showSubmit, setShowSubmit] = useState(false);

  // Load saved values on mount
  useEffect(() => {
    const savedValues = getStorageItem<any>(STORAGE_KEYS.FORM_VALUES, {
      validate: validators.formValues,
    });

    if (savedValues) {
      if (savedValues.n !== undefined) setSoilN(savedValues.n);
      if (savedValues.p !== undefined) setSoilP(savedValues.p);
      if (savedValues.k !== undefined) setSoilK(savedValues.k);
      if (savedValues.ph !== undefined) setSoilPh(savedValues.ph);
      if (savedValues.rainfall !== undefined) setRainfall(savedValues.rainfall);
      if (savedValues.season !== undefined) setSeason(savedValues.season);
      if (savedValues.soilType !== undefined) setSoilType(savedValues.soilType);
      if (savedValues.acres !== undefined) setFarmSizeAcres(savedValues.acres);
      if (savedValues.district !== undefined) setDistrict(savedValues.district);
      if (savedValues.temperature !== undefined) setTemperature(savedValues.temperature);
      if (savedValues.humidity !== undefined) setHumidity(savedValues.humidity);
      if (savedValues.irrigationAvailable !== undefined) setIrrigationAvailable(savedValues.irrigationAvailable);
      if (savedValues.irrigationType !== undefined) setIrrigationType(savedValues.irrigationType);
      if (savedValues.znDef !== undefined) setZnDef(savedValues.znDef);
      if (savedValues.feDef !== undefined) setFeDef(savedValues.feDef);
      if (savedValues.mnDef !== undefined) setMnDef(savedValues.mnDef);
      if (savedValues.sDef !== undefined) setSDef(savedValues.sDef);
      if (savedValues.bDef !== undefined) setBDef(savedValues.bDef);
      if (savedValues.targetYieldScale !== undefined) setTargetYieldScale(savedValues.targetYieldScale);
    }
  }, []);

  // Prepare analysis inputs
  const analysisInputs: FarmAnalysisInputs | null = showSubmit ? {
    n: soilN,
    p: soilP,
    k: soilK,
    ph: soilPh,
    rainfall,
    season,
    soilType,
    acres: farmSizeAcres,
    district,
    temperature,
    humidity,
    irrigationAvailable,
    irrigationType,
    znDef,
    feDef,
    mnDef,
    sDef,
    bDef,
    targetYieldScale,
  } : null;

  // Run analysis using hook
  const { results: analysisResults, error: analysisError, loading } = useFarmAnalysis(analysisInputs, language);

  // Handle analysis completion
  useEffect(() => {
    if (analysisResults) {
      // Save results
      const runResults = {
        cropResult: analysisResults.cropResult,
        fertPlan: analysisResults.fertilizeResult,
        profitResult: analysisResults.economicResult,
        decisionReport: analysisResults.decisionResult,
        advisoryReport: analysisResults.advisoryResult,
        inputs: analysisInputs,
      };

      setStorageItem(STORAGE_KEYS.RUN_RESULTS, runResults);
      setStorageItem(STORAGE_KEYS.FORM_VALUES, analysisInputs);

      // Save to recent queries
      const saved = getStorageItem<any[]>('farm_queries') || [];
      const newQuery = {
        id: Date.now().toString(),
        crop: analysisResults.cropResult.recommended_crop,
        n: soilN,
        p: soilP,
        k: soilK,
        ph: soilPh,
        season,
        timestamp: 'Just now',
      };

      const updated = [newQuery, ...saved.filter((q: any) => q.crop !== newQuery.crop)].slice(0, 6);
      setStorageItem('farm_queries', updated);

      showToast('success', 'Analysis Complete', 'Your farm recommendations are ready!');
      setLocation('/results');
    }
  }, [analysisResults]);

  // Handle errors
  useEffect(() => {
    if (analysisError) {
      showToast('error', 'Analysis Failed', analysisError.message);
      setShowSubmit(false);
    }
  }, [analysisError]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    const validation = validateFarmInputs({
      n: soilN,
      p: soilP,
      k: soilK,
      ph: soilPh,
      rainfall,
      season,
      soilType,
      acres: farmSizeAcres,
    });

    if (!validation.valid) {
      const errorMessages = validation.errors.map((err) => err.message);
      setValidationErrors(errorMessages);
      showToast('error', 'Validation Error', errorMessages[0]);
      return;
    }

    setValidationErrors([]);
    setShowSubmit(true);
  };

  return (
    <div className="flex-1 bg-background text-foreground transition-colors duration-300 py-16">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        
        {/* Back Link */}
        <button 
          onClick={() => setLocation('/')}
          className="mb-8 flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        {/* Title */}
        <div className="mb-10 space-y-2">
          <h2 className="text-3xl font-serif font-bold text-foreground">
            {t('formTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t('formSubtitle')}
          </p>
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-lg border border-red-500/30 bg-red-50 dark:bg-red-950/20"
          >
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">Input Validation Errors</p>
                <ul className="mt-2 space-y-1">
                  {validationErrors.map((err, i) => (
                    <li key={i} className="text-xs text-red-600 dark:text-red-400">• {err}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {/* Input Form Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-xl border border-border bg-card shadow-sm"
        >
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* NPK Parameters Sliders */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                Soil Nutrient Sensors (NPK)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Nitrogen */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>{t('N')} <span className="text-[10px] font-normal text-muted-foreground">(0-300 kg/acre)</span></span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono">{soilN} kg/acre</span>
                  </div>
                  <input 
                    type="range" min="0" max="300" value={soilN} 
                    onChange={(e) => setSoilN(Number(e.target.value))}
                    className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-slate-100 dark:bg-emerald-950/40 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Phosphorus */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>{t('P')} <span className="text-[10px] font-normal text-muted-foreground">(0-150 kg/acre)</span></span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono">{soilP} kg/acre</span>
                  </div>
                  <input 
                    type="range" min="0" max="150" value={soilP} 
                    onChange={(e) => setSoilP(Number(e.target.value))}
                    className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-slate-100 dark:bg-emerald-950/40 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Potassium */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>{t('K')} <span className="text-[10px] font-normal text-muted-foreground">(0-150 kg/acre)</span></span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono">{soilK} kg/acre</span>
                  </div>
                  <input 
                    type="range" min="0" max="150" value={soilK} 
                    onChange={(e) => setSoilK(Number(e.target.value))}
                    className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-slate-100 dark:bg-emerald-950/40 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Soil pH */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>{t('pH')} <span className="text-[10px] font-normal text-muted-foreground">({VALIDATION_RANGES.soil_ph.min}-{VALIDATION_RANGES.soil_ph.max})</span></span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono">{soilPh.toFixed(1)} pH</span>
                  </div>
                  <input 
                    type="range" min="0" max="14" step="0.1" value={soilPh} 
                    onChange={(e) => setSoilPh(Number(e.target.value))}
                    className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-slate-100 dark:bg-emerald-950/40 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2 flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-amber-500" />
                Micronutrient Deficiency Scanner
              </h3>
              <p className="text-xs text-muted-foreground">Check any nutrients that are deficient in your soil test report.</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { label: 'Zinc (Zn)', state: znDef, set: setZnDef, color: 'text-amber-500', badge: 'Apply ZnSO₄' },
                  { label: 'Iron (Fe)', state: feDef, set: setFeDef, color: 'text-red-400', badge: 'Apply FeSO₄' },
                  { label: 'Manganese (Mn)', state: mnDef, set: setMnDef, color: 'text-purple-400', badge: 'Apply MnSO₄' },
                  { label: 'Sulfur (S)', state: sDef, set: setSDef, color: 'text-yellow-400', badge: 'Apply Gypsum' },
                  { label: 'Boron (B)', state: bDef, set: setBDef, color: 'text-sky-400', badge: 'Apply Borax' },
                ].map(({ label, state, set, color, badge }) => (
                  <label key={label} className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${state ? 'border-amber-500/50 bg-amber-500/5 dark:bg-amber-500/10' : 'border-border bg-background hover:border-border/60'}`}>
                    <input type="checkbox" checked={state} onChange={e => set(e.target.checked)} className="accent-amber-500 w-3.5 h-3.5 flex-shrink-0" />
                    <div>
                      <div className={`text-xs font-bold ${state ? color : 'text-foreground'}`}>{label}</div>
                      {state && <div className="text-[10px] text-muted-foreground mt-0.5">{badge}</div>}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Target Yield Intelligence
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-foreground">
                  <span>Yield Scale Target</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono">{targetYieldScale.toFixed(1)}× standard yield</span>
                </div>
                <input type="range" min="0.5" max="2.0" step="0.1" value={targetYieldScale} onChange={e => setTargetYieldScale(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-slate-100 dark:bg-emerald-950/40 rounded-lg appearance-none cursor-pointer"/>
                <p className="text-[11px] text-muted-foreground mt-1">Scales fertilizer requirements and yield projections proportionally to your target.</p>
              </div>
            </div>

            <div className="space-y-6 pt-4 border-t border-border">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2">Environmental & Crop Context</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>{t('rainfall')} <span className="text-[10px] font-normal text-muted-foreground">(0-5000 mm)</span></span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono">{rainfall} mm</span>
                  </div>
                  <input 
                    type="range" min="100" max="3000" step="50" value={rainfall} 
                    onChange={(e) => setRainfall(Number(e.target.value))}
                    className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-slate-100 dark:bg-emerald-950/40 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Season Select */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-foreground">{t('season')}</label>
                  <select 
                    value={season} onChange={(e) => setSeason(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:border-emerald-700 dark:focus:border-emerald-400 focus:bg-card outline-none transition-colors"
                  >
                    <option value="kharif">Kharif (Summer Crop)</option>
                    <option value="rabi">Rabi (Winter Crop)</option>
                    <option value="annual">Annual</option>
                  </select>
                </div>

                {/* Soil Type Select */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-foreground">{t('soilType')}</label>
                  <select 
                    value={soilType} onChange={(e) => setSoilType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:border-emerald-700 dark:focus:border-emerald-400 focus:bg-card outline-none transition-colors"
                  >
                    <option value="black">Black Clayey</option>
                    <option value="loamy">Loamy / Alluvial</option>
                    <option value="red">Red Soil</option>
                    <option value="sandy">Sandy Soil</option>
                    <option value="clayey">Clayey Soil</option>
                  </select>
                </div>

                {/* District Select */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-foreground">District / ಜಿಲ್ಲೆ</label>
                  <select 
                    value={district} onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:border-emerald-700 dark:focus:border-emerald-400 focus:bg-card outline-none transition-colors"
                  >
                    <option value="gadag">Gadag (ಗದಗ)</option>
                    <option value="dharwad">Dharwad (ಧಾರವಾಡ)</option>
                    <option value="haveri">Haveri (ಹಾವೇರಿ)</option>
                    <option value="belagavi">Belagavi (ಬೆಳಗಾವಿ)</option>
                    <option value="vijayapura">Vijayapura (ವಿಜಯಪುರ)</option>
                    <option value="kalaburagi">Kalaburagi (ಕಲಬುರಗಿ)</option>
                    <option value="raichur">Raichur (ರಾಯಚೂರು)</option>
                    <option value="mysuru">Mysuru (ಮೈಸೂರು)</option>
                  </select>
                </div>

                {/* Temperature */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>Temperature / ತಾಪಮಾನ <span className="text-[10px] font-normal text-muted-foreground">(-10 to 60°C)</span></span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono">{temperature}°C</span>
                  </div>
                  <input 
                    type="range" min="10" max="45" value={temperature} 
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-slate-100 dark:bg-emerald-950/40 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Humidity */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>Humidity / ಆರ್ದ್ರತೆ <span className="text-[10px] font-normal text-muted-foreground">(0-100%)</span></span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono">{humidity}%</span>
                  </div>
                  <input 
                    type="range" min="10" max="100" value={humidity} 
                    onChange={(e) => setHumidity(Number(e.target.value))}
                    className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-slate-100 dark:bg-emerald-950/40 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Irrigation Access */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-foreground">Irrigation Access / ನೀರಾವರಿ ಸೌಲಭ್ಯ</label>
                  <select 
                    value={irrigationAvailable ? 'yes' : 'no'} 
                    onChange={(e) => setIrrigationAvailable(e.target.value === 'yes')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:border-emerald-700 dark:focus:border-emerald-400 focus:bg-card outline-none transition-colors"
                  >
                    <option value="yes">Irrigated (ನೀರಾವರಿ ಇದೆ)</option>
                    <option value="no">Rain-fed Only (ಮಳೆಯಾಶ್ರಿತ ಮಾತ್ರ)</option>
                  </select>
                </div>

                {/* Irrigation Method */}
                {irrigationAvailable && (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-foreground">Irrigation Method / ನೀರಾವರಿ ಪದ್ಧತಿ</label>
                    <select 
                      value={irrigationType} onChange={(e) => setIrrigationType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:border-emerald-700 dark:focus:border-emerald-400 focus:bg-card outline-none transition-colors"
                    >
                      <option value="borewell">⚡ Borewell / Tube Well (ಬೋರ್‌ವೆಲ್)</option>
                      <option value="farm_pond">🌊 Farm Pond (ಕೃಷಿ ಹೊಂಡ)</option>
                      <option value="drip_irrigation">💧 Drip Irrigation (ಹನಿ ನೀರಾವರಿ)</option>
                      <option value="sprinkler">🌀 Sprinkler (ತುಂತುರು ನೀರಾವರಿ)</option>
                      <option value="canal">🏞️ Canal (ಕಾಲುವೆ ನೀರು)</option>
                    </select>
                  </div>
                )}

                {/* Total Acres */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-foreground">{t('acreage')} <span className="text-[10px] font-normal text-muted-foreground">(0.1-1000 ha)</span></label>
                  <input 
                    type="number" value={farmSizeAcres} onChange={(e) => setFarmSizeAcres(Number(e.target.value))} min="0.5" max="1000" step="0.5"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:border-emerald-700 dark:focus:border-emerald-400 focus:bg-card outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Action button */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-emerald-700 dark:bg-emerald-600 hover:bg-emerald-800 dark:hover:bg-emerald-500 disabled:bg-emerald-900/55 text-white font-bold rounded-xl text-sm tracking-wider transition-all shadow-md active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Calibrating Soil Model...
                  </>
                ) : (
                  <>
                    <BrainCircuit className="w-5 h-5" />
                    {t('buttonAnalyze')}
                  </>
                )}
              </button>
            </div>

          </form>
        </motion.div>

      </div>
    </div>
  );
}

