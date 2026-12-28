import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  ArrowLeft, Sparkles, Printer, AlertTriangle, RefreshCw
} from 'lucide-react';
import { runFarmAnalysis, type FarmAnalysisResponse } from '../services/farmingApi';
import { matchCropCandidate, isCropMatch } from '../utils/cropMatching.ts';
import { getLocalizedCropName } from '../smartFarmingEngine';
import { compileAgronomicDossier } from '../utils/agronomicDossierCompiler';
import { validatePipelineCache } from '../utils/pipelineCache';

// 10 Unified Chronological Dossier Section Components
import { DossierCropDecision } from '../components/dossier/DossierCropDecision';
import { DossierFarmReadiness } from '../components/dossier/DossierFarmReadiness';
import { DossierBeforeSowing } from '../components/dossier/DossierBeforeSowing';
import { DossierSowing } from '../components/dossier/DossierSowing';
import { DossierNutrientTimeline } from '../components/dossier/DossierNutrientTimeline';
import { DossierWaterPlan } from '../components/dossier/DossierWaterPlan';
import { DossierCropProtection } from '../components/dossier/DossierCropProtection';
import { DossierHarvestEconomics } from '../components/dossier/DossierHarvestEconomics';
import { DossierFinalChecklist } from '../components/dossier/DossierFinalChecklist';
import { TechnicalDossierDrawer } from '../components/dossier/TechnicalDossierDrawer';
import { FarmExecutiveHeader } from '../components/FarmExecutiveHeader';

export default function IntelligenceReport() {
  const [, setLocation] = useLocation();
  const { language } = useLanguage();

  // Helper to extract inputs synchronously from storage
  const initialInputs = useMemo(() => {
    try {
      const lastFormStr = localStorage.getItem('last_form_values');
      if (lastFormStr) return JSON.parse(lastFormStr);
      const runResultsStr = localStorage.getItem('last_run_results');
      if (runResultsStr) return JSON.parse(runResultsStr).inputs;
    } catch (_) {}
    return null;
  }, []);

  const [inputs, setInputs] = useState<any>(initialInputs);

  // Authoritative crop selection
  const initialSelectedCrop = useMemo(() => {
    try {
      const stored = localStorage.getItem('selected_crop');
      if (stored) return stored;
      const pipeline15Str = localStorage.getItem('pipeline_15_results');
      if (pipeline15Str) {
        const p15 = JSON.parse(pipeline15Str);
        if (p15?.pipeline_meta?.selected_crop) return p15.pipeline_meta.selected_crop;
      }
    } catch (_) {}
    return 'cotton_bt_irrigated';
  }, []);

  const [activeCrop, setActiveCrop] = useState<string>(initialSelectedCrop);

  // Synchronously validate any cached pipeline result
  const initialCachedResponse = useMemo(() => {
    try {
      const pipeline15Str = localStorage.getItem('pipeline_15_results');
      if (!pipeline15Str) return null;
      const parsed = JSON.parse(pipeline15Str);
      return validatePipelineCache(parsed, initialSelectedCrop, initialInputs);
    } catch (_) {}
    return null;
  }, [initialSelectedCrop, initialInputs]);

  const [backendResponse, setBackendResponse] = useState<FarmAnalysisResponse | null>(initialCachedResponse);
  const [isLoadingBackend, setIsLoadingBackend] = useState<boolean>(!initialCachedResponse);
  const [backendError, setBackendError] = useState<string | null>(() => {
    try {
      const errStr = localStorage.getItem('backend_analysis_error');
      if (errStr) {
        const errObj = JSON.parse(errStr);
        return errObj.message || 'Authoritative backend analysis failed.';
      }
    } catch (_) {}
    return null;
  });

  // Candidate crops switcher list
  const [topCropsList, setTopCropsList] = useState<string[]>(() => {
    try {
      const p15 = initialCachedResponse;
      if (p15?.candidate_crops && p15.candidate_crops.length > 0) {
        return p15.candidate_crops.map(c => c.crop_id || c.crop_name).filter(Boolean) as string[];
      }
      const runResultsStr = localStorage.getItem('last_run_results');
      if (runResultsStr) {
        const runResults = JSON.parse(runResultsStr);
        if (runResults.cropResult?.top_3_crops) {
          return runResults.cropResult.top_3_crops.map((c: any) => c.crop);
        }
      }
    } catch (_) {}
    return [initialSelectedCrop];
  });

  // Request Lifecycle & Race Elimination references
  const activeRequestIdRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Localize helper
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  // Safe authoritative crop fetching function with AbortController and Request ID checks
  const fetchAuthoritativeCrop = useCallback(async (targetCrop: string, force: boolean = false) => {
    if (!inputs || !targetCrop) return;

    // 1. Instant match: Check if already loaded in active backend response
    if (!force && backendResponse && isCropMatch(backendResponse.pipeline_meta?.selected_crop, targetCrop)) {
      setIsLoadingBackend(false);
      setBackendError(null);
      return;
    }

    // 2. Instant match: Check if available in pre-computed candidate dossiers (0 network latency)
    if (!force && backendResponse && Array.isArray(backendResponse.candidate_crops)) {
      const matchedCand = matchCropCandidate(backendResponse.candidate_crops, targetCrop);
      if (matchedCand && matchedCand.stages) {
        const candStages = matchedCand.stages as any;
        setBackendResponse(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            ...candStages,
            ai_advisory: candStages.ai_advisory || (matchedCand as any).ai_advisory || prev.ai_advisory,
            smart_advisory: candStages.smart_advisory || (matchedCand as any).smart_advisory || prev.smart_advisory,
            farm_context: matchedCand.farm_context || prev.farm_context,
            pipeline_meta: matchedCand.pipeline_meta || {
              ...prev.pipeline_meta,
              selected_crop: targetCrop
            }
          } as FarmAnalysisResponse;
        });
        setIsLoadingBackend(false);
        setBackendError(null);
        return;
      }
    }

    // 3. Check validated storage cache
    if (!force) {
      try {
        const p15Str = localStorage.getItem('pipeline_15_results');
        if (p15Str) {
          const cached = JSON.parse(p15Str);
          const validated = validatePipelineCache(cached, targetCrop, inputs);
          if (validated) {
            setBackendResponse(validated);
            setIsLoadingBackend(false);
            setBackendError(null);
            return;
          }
        }
      } catch (_) {}
    }

    // 4. Fresh backend fetch required: Cancel any in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort('New crop selected');
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const currentRequestId = ++activeRequestIdRef.current;
    setIsLoadingBackend(true);
    setBackendError(null);

    try {
      const res = await runFarmAnalysis({
        soil_n: inputs.n,
        soil_p: inputs.p,
        soil_k: inputs.k,
        soil_ph: inputs.ph,
        ec: inputs.ec,
        oc: inputs.oc,
        rainfall: inputs.rainfall,
        temperature: inputs.temperature,
        humidity: inputs.humidity,
        season: inputs.season,
        soil_type: inputs.soilType,
        area_acres: inputs.acres,
        district: inputs.district,
        taluk: inputs.taluk,
        zone: inputs.zone,
        irrigation_available: inputs.irrigationAvailable,
        irrigation_type: inputs.irrigationType,
        target_yield_scale: inputs.targetYieldScale,
        zn_deficient: inputs.znDef,
        fe_deficient: inputs.feDef,
        mn_deficient: inputs.mnDef,
        s_deficient: inputs.sDef,
        b_deficient: inputs.bDef,
        selected_crop: targetCrop,
        lang: language || 'en'
      }, undefined, controller.signal);

      // CRITICAL RACE CHECK: Only the active request ID may update state!
      if (activeRequestIdRef.current === currentRequestId) {
        setBackendResponse(res);
        setIsLoadingBackend(false);
        setBackendError(null);
        localStorage.setItem('pipeline_15_results', JSON.stringify(res));
        localStorage.removeItem('backend_analysis_error');
        if (res.pipeline_meta) {
          localStorage.setItem('pipeline_meta', JSON.stringify(res.pipeline_meta));
        }
        if (res.candidate_crops && res.candidate_crops.length > 0) {
          const backendCrops = res.candidate_crops.map(c => c.crop_id || c.crop_name).filter(Boolean) as string[];
          if (targetCrop && !backendCrops.some(c => isCropMatch(c, targetCrop))) {
            setTopCropsList([targetCrop, ...backendCrops]);
          } else {
            setTopCropsList(backendCrops);
          }
        }
      }
    } catch (err: any) {
      // If cancelled by newer user click, ignore silently
      if (err?.status === 499 || err?.detail === 'AbortError') {
        return;
      }
      if (activeRequestIdRef.current === currentRequestId) {
        setIsLoadingBackend(false);
        const msg = err?.message || 'Failed to connect to authoritative backend intelligence.';
        setBackendError(msg);
      }
    }
  }, [inputs, backendResponse, language]);

  // Synchronize on mount if inputs missing or redirection needed
  useEffect(() => {
    if (!inputs) {
      setLocation('/setup');
      return;
    }
  }, [inputs, setLocation]);

  // Trigger fetch only when activeCrop changes and no valid response exists
  useEffect(() => {
    if (!inputs || !activeCrop) return;

    // If backendResponse already matches, do nothing (prevents duplicate calls on mount)
    if (backendResponse && isCropMatch(backendResponse.pipeline_meta?.selected_crop, activeCrop)) {
      return;
    }

    fetchAuthoritativeCrop(activeCrop, false);

    return () => {
      // Abort in-flight requests on unmount
      if (abortControllerRef.current) {
        abortControllerRef.current.abort('Component unmounted');
      }
    };
  }, [activeCrop, inputs, fetchAuthoritativeCrop]);

  // Compile Unified 10-Section Agronomic Dossier
  const dossier = useMemo(() => {
    return compileAgronomicDossier(backendResponse, activeCrop, inputs, language);
  }, [backendResponse, activeCrop, inputs, language]);

  // Handle switching to alternative candidate crop
  const handleCropSelect = (newCrop: string) => {
    setActiveCrop(newCrop);
    localStorage.setItem('selected_crop', newCrop);
    fetchAuthoritativeCrop(newCrop, false);
  };

  // Show error banner if backend failed and no valid response is available
  if (backendError && !backendResponse) {
    return (
      <div className="flex-1 bg-background text-foreground flex flex-col items-center justify-center min-h-[60vh] py-12 px-4">
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center max-w-lg mx-auto space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-black text-foreground">
            {loc('Authoritative Analysis Engine Unavailable', 'आधिकारिक विश्लेषण इंजन अनुपलब्ध है', 'ಅಧಿಕೃತ ವಿಶ್ಲೇಷಣಾ ಎಂಜಿನ್ ಲಭ್ಯವಿಲ್ಲ')}
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {backendError}
          </p>
          <div className="flex items-center justify-center gap-3 pt-3">
            <button
              onClick={() => fetchAuthoritativeCrop(activeCrop, true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{loc('Retry Analysis', 'पुनः प्रयास करें', 'ಮರುಪ್ರಯತ್ನಿಸಿ')}</span>
            </button>
            <button
              onClick={() => setLocation('/setup')}
              className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              <span>{loc('Back to Setup', 'सेटअप पर वापस जाएं', 'ಸೆಟಪ್‌ಗೆ ಹಿಂತಿರುಗಿ')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show loading spinner while fetching backend authoritative pipeline
  if (isLoadingBackend && !backendResponse) {
    return (
      <div className="flex-1 bg-background text-foreground flex flex-col items-center justify-center min-h-[60vh] py-12 px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center animate-spin">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-black text-foreground">
            {loc('Synthesizing Master Agronomic Decision Dossier...', 'मास्टर कृषि निर्णय डॉसियर तैयार किया जा रहा है...', 'ಮಾಸ್ಟರ್ ಕೃಷಿ ನಿರ್ಧಾರ ವರದಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...')}
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm">
            {loc(
              'Compiling authoritative S1–S15 agronomic directives into chronological farmer timeline.',
              'आधिकारिक एस1–एस15 कृषि निर्देशों को कालानुक्रमिक समयरेखा में संकलित किया जा रहा है।',
              'ಎಸ್1-ಎಸ್15 ಆಡಳಿತ ನಿರ್ದೇಶನಗಳನ್ನು ಕಾಲಾನುಕ್ರಮದ ರೈತ ವೇಳಾಪಟ್ಟಿಯಲ್ಲಿ ಸಂಯೋಜಿಸಲಾಗುತ್ತಿದೆ.'
            )}
          </p>
        </div>
      </div>
    );
  }


  if (!inputs || !dossier) return null;

  return (
    <div className="flex-1 bg-background text-foreground transition-colors duration-300 py-10 px-4">
      <div className="container mx-auto max-w-5xl space-y-8">
        
        {/* Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button 
            onClick={() => setLocation('/explore')}
            className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{loc('Back to Crop Discovery', 'फसल खोज पर वापस जाएं', 'ಬೆಳೆ ಅನ್ವೇಷಣೆಗೆ ಹಿಂತಿರುಗಿ')}</span>
          </button>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{loc('Print / Save as PDF', 'प्रिंट / PDF के रूप में सहेजें', 'ಮುದ್ರಿಸಿ / PDF ಆಗಿ ಉಳಿಸಿ')}</span>
            </button>
          </div>
        </div>

        {/* Page Main Heading */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-700/25 bg-emerald-50/50 dark:bg-emerald-950/20 text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>{loc('Master Agronomic Decision Dossier', 'मास्टर कृषि निर्णय डॉसियर', 'ಮಾಸ್ಟರ್ ಕೃಷಿ ನಿರ್ಧಾರ ವರದಿ')}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-black text-foreground leading-tight">
            {loc('🌾 Farm Decision & Preparation Dossier', '🌾 फार्म निर्णय एवं तैयारी डॉसियर', '🌾 ಸಮಗ್ರ ಕೃಷಿ ನಿರ್ಧಾರ ಮತ್ತು ಸಿದ್ಧತೆ ವರದಿ')}
          </h1>
          <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
            {loc(
              'A complete, one-way chronological agronomic plan — from pre-sowing soil amendments through DAS fertilizer applications and APMC market harvest economics.',
              'एक पूर्ण, कालानुक्रमिक कृषि योजना — बुआई से पहले मृदा सुधार से लेकर चरणबद्ध उर्वरक अनुप्रयोग एवं मंडी अर्थशास्त्र तक।',
              'ಸಂಪೂರ್ಣ ಕಾಲಾನುಕ್ರಮದ ಕೃಷಿ ಯೋಜನೆ — ಬಿತ್ತನೆ ಮುನ್ನ ಮಣ್ಣು ತಿದ್ದುಪಡಿಯಿಂದ ಹಿಡಿದು ರಸಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಆದಾಯದವರೆಗೆ.'
            )}
          </p>
        </div>

        {/* Top Crop Candidate Quick-Switch Switcher */}
        {topCropsList.length > 1 && (
          <div className="p-2.5 rounded-2xl border border-border bg-card/60 flex items-center justify-between gap-3 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2">
              {loc('Compare Candidate Crops:', 'वैकल्पिक फसलें:', 'ಪರ್ಯಾಯ ಬೆಳೆಗಳು:')}
            </span>
            <div className="flex items-center gap-2 overflow-x-auto">
              {topCropsList.map((crop) => {
                const isSelected = isCropMatch(crop, activeCrop);
                const cropName = getLocalizedCropName(crop, (language as 'en' | 'hi' | 'kn') || 'en');
                return (
                  <button
                    key={crop}
                    onClick={() => handleCropSelect(crop)}
                    className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-700 dark:bg-emerald-600 text-white shadow-sm'
                        : 'border border-border bg-background text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {cropName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Non-fatal backend error banner */}
        {backendError && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center justify-between text-xs text-amber-800 dark:text-amber-300 shadow-sm">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{backendError}</span>
            </div>
            <button
              onClick={() => fetchAuthoritativeCrop(activeCrop, true)}
              className="px-2.5 py-1 rounded bg-amber-200/50 dark:bg-amber-800/50 hover:bg-amber-200 text-amber-900 dark:text-amber-100 font-bold ml-4 cursor-pointer transition-colors"
            >
              {loc('Retry', 'पुनः प्रयास करें', 'ಮರುಪ್ರಯತ್ನಿಸಿ')}
            </button>
          </div>
        )}

        {/* Farm Executive Header */}
        <FarmExecutiveHeader
          pipelineMeta={dossier.technicalEvidence.pipelineMeta || undefined}
          farmContext={dossier.technicalEvidence.farmContext || undefined}
          fisScore={dossier.technicalEvidence.stage15Fis}
          isFisComplete={true}
          overallStatus="Authoritative Verified"
          overallRisk={dossier.farmReadiness.climateRisk}
          selectedCropName={dossier.decision.cropDisplayName}
        />

        {/* ─── 10-SECTION CHRONOLOGICAL FARMER-FACING DOSSIER ─── */}
        <div className="space-y-8">
          {/* Section 1: Crop Decision */}
          <DossierCropDecision
            decision={dossier.decision}
            language={language}
          />

          {/* Section 2: Farm & Soil Readiness (Diagnostic info only) */}
          <DossierFarmReadiness
            readiness={dossier.farmReadiness}
            language={language}
          />

          {/* Section 3: Before Sowing (Action layer only) */}
          <DossierBeforeSowing
            actions={dossier.preSowingActions}
            language={language}
          />

          {/* Section 4: Sowing Specifications */}
          <DossierSowing
            sowing={dossier.sowingPlan}
            language={language}
          />

          {/* Section 5: Nutrient & Fertilizer Timeline (Commercial products only) */}
          <DossierNutrientTimeline
            nutrient={dossier.nutrientTimeline}
            farmAcres={dossier.farmReadiness.farmSizeAcres}
            language={language}
          />

          {/* Section 6: Water Plan (Genetic demand vs field hydrological deficit) */}
          <DossierWaterPlan
            water={dossier.waterPlan}
            language={language}
          />

          {/* Section 7: Crop Protection & Bio-Shield */}
          <DossierCropProtection
            protection={dossier.protectionPlan}
            language={language}
          />

          {/* Section 8: Harvest & Economics */}
          <DossierHarvestEconomics
            economics={dossier.harvestEconomics}
            farmAcres={dossier.farmReadiness.farmSizeAcres}
            language={language}
          />

          {/* Section 9: Final Executive Action Checklist (Projection of compiled actions) */}
          <DossierFinalChecklist
            actions={dossier.executiveActions}
            watchouts={dossier.executiveWatchouts}
            language={language}
          />

          {/* Section 10: Technical S1–S15 Governance Drawer */}
          <TechnicalDossierDrawer
            technical={dossier.technicalEvidence}
            activeCrop={activeCrop}
            language={language}
            farmAcres={dossier.farmReadiness.farmSizeAcres}
          />
        </div>

      </div>
    </div>
  );
}
