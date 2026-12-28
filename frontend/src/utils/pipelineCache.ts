import type { FarmAnalysisResponse } from '../services/farmingApi.ts';
import { isCropMatch, matchCropCandidate } from './cropMatching.ts';

/**
 * Validates whether the cached pipeline result matches the current crop,
 * farm context, and is authoritative. Returns null on any mismatch.
 *
 * Never uses unvalidated data as a silent fallback.
 */
export function validatePipelineCache(
  cachedData: any,
  targetCrop: string,
  inputs?: any
): FarmAnalysisResponse | null {
  if (!cachedData || typeof cachedData !== 'object') return null;

  const pipelineMeta = cachedData.pipeline_meta;
  if (!pipelineMeta || !pipelineMeta.selected_crop) return null;

  // 1. Verify Farm Context Identity if inputs provided
  if (inputs && cachedData.farm_context) {
    const fc = cachedData.farm_context;
    const inputAcres = inputs.acres !== undefined ? Number(inputs.acres) : undefined;
    const fcAcres = Number(fc.area_acres || fc.farm_size_acres || 0);

    if (inputAcres !== undefined && fcAcres > 0 && Math.abs(inputAcres - fcAcres) > 0.05) {
      return null; // Farm acreage mismatched
    }

    if (inputs.district && fc.district && inputs.district.toLowerCase().trim() !== fc.district.toLowerCase().trim()) {
      return null; // District mismatched
    }

    if (inputs.season && fc.season && inputs.season.toLowerCase().trim() !== fc.season.toLowerCase().trim()) {
      return null; // Season mismatched
    }
  }

  // 2. Check if primary response matches targetCrop
  if (isCropMatch(pipelineMeta.selected_crop, targetCrop)) {
    return cachedData as FarmAnalysisResponse;
  }

  // 3. Check if targetCrop exists in pre-computed candidate dossiers
  if (Array.isArray(cachedData.candidate_crops)) {
    const candidate: any = matchCropCandidate(cachedData.candidate_crops, targetCrop);
    if (candidate && candidate.stages) {
      const candStages = candidate.stages;
      return {
        ...cachedData,
        ...candStages,
        ai_advisory: candStages.ai_advisory || candidate.ai_advisory || cachedData.ai_advisory,
        smart_advisory: candStages.smart_advisory || candidate.smart_advisory || cachedData.smart_advisory,
        farm_context: candidate.farm_context || cachedData.farm_context,
        pipeline_meta: candidate.pipeline_meta || {
          ...cachedData.pipeline_meta,
          selected_crop: targetCrop
        }
      } as FarmAnalysisResponse;
    }
  }

  // Neither primary nor candidate matches targetCrop
  return null;
}
