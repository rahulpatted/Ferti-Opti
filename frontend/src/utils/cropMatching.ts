/**
 * Centralized Canonical Crop Identifier Matcher
 * Handles matching between frontend user selections ('jowar', 'bengal_gram', 'wheat')
 * and backend canonical IDs ('rabi_jowar', 'bengal_gram', 'wheat_rainfed', etc.)
 */

export function matchCropCandidate<T extends { crop_id?: string; crop_name?: string }>(
  candidates: T[] | undefined,
  targetCrop: string | null | undefined
): T | undefined {
  if (!candidates || candidates.length === 0 || !targetCrop) return undefined;

  const cleanTarget = targetCrop.toLowerCase().replace(/[^a-z0-9]/g, '');

  // 1. Exact match
  const exact = candidates.find(c => {
    const cid = (c.crop_id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const cname = (c.crop_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return cid === cleanTarget || cname === cleanTarget;
  });
  if (exact) return exact;

  // 2. Substring match
  const substr = candidates.find(c => {
    const cid = (c.crop_id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const cname = (c.crop_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return cid.includes(cleanTarget) || cleanTarget.includes(cid) ||
           cname.includes(cleanTarget) || cleanTarget.includes(cname);
  });
  if (substr) return substr;

  // 3. Synonym / Alias mapping
  const aliasGroups: string[][] = [
    ['jowar', 'rabijowar', 'sorghum', 'greatmillet', 'kharifjowar'],
    ['bengalgram', 'gram', 'chickpea', 'chana', 'kadale'],
    ['wheat', 'wheatrainfed', 'wheatirrigated', 'durumwheat', 'durum', 'godhi'],
    ['cotton', 'cottonbtirrigated', 'cottonrainfed', 'desicotton', 'kapas', 'hatti'],
    ['groundnut', 'peanut', 'shengdana', 'kadalekayi', 'groundnutrainfed', 'groundnutsummer'],
    ['maize', 'corn', 'makka', 'musukinajola', 'maizerainfed', 'maizeirrigated'],
    ['sunflower', 'sunflowerrabi', 'suryakanti'],
    ['toordal', 'redgram', 'pigeonpea', 'arhar', 'tur', 'togari'],
    ['bajra', 'pearlmillet', 'sajje', 'bajri'],
    ['soybean', 'soya', 'soyabean'],
    ['chilli', 'chillies', 'mirchi', 'menasinakayi', 'chillibyadgi']
  ];

  for (const group of aliasGroups) {
    const targetInGroup = group.some(alias => cleanTarget.includes(alias) || alias.includes(cleanTarget));
    if (targetInGroup) {
      const match = candidates.find(c => {
        const cid = (c.crop_id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const cname = (c.crop_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return group.some(alias => cid.includes(alias) || cname.includes(alias));
      });
      if (match) return match;
    }
  }

  // Canonical isolation invariant: NEVER silently return candidates[0] if no match!
  return undefined;
}

/**
 * Checks whether two crop identifiers refer to the same canonical crop entity.
 */
export function isCropMatch(cropA: string | null | undefined, cropB: string | null | undefined): boolean {
  if (!cropA || !cropB) return false;
  const a = cropA.toLowerCase().replace(/[^a-z0-9]/g, '');
  const b = cropB.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (a === b || a.includes(b) || b.includes(a)) return true;

  const aliasGroups: string[][] = [
    ['jowar', 'rabijowar', 'sorghum', 'greatmillet', 'kharifjowar'],
    ['bengalgram', 'gram', 'chickpea', 'chana', 'kadale'],
    ['wheat', 'wheatrainfed', 'wheatirrigated', 'durumwheat', 'durum', 'godhi'],
    ['cotton', 'cottonbtirrigated', 'cottonrainfed', 'desicotton', 'kapas', 'hatti'],
    ['groundnut', 'peanut', 'shengdana', 'kadalekayi', 'groundnutrainfed', 'groundnutsummer'],
    ['maize', 'corn', 'makka', 'musukinajola', 'maizerainfed', 'maizeirrigated'],
    ['sunflower', 'sunflowerrabi', 'suryakanti'],
    ['toordal', 'redgram', 'pigeonpea', 'arhar', 'tur', 'togari'],
    ['bajra', 'pearlmillet', 'sajje', 'bajri'],
    ['soybean', 'soya', 'soyabean'],
    ['chilli', 'chillies', 'mirchi', 'menasinakayi', 'chillibyadgi']
  ];

  return aliasGroups.some(group => 
    group.some(alias => a.includes(alias) || alias.includes(a)) &&
    group.some(alias => b.includes(alias) || alias.includes(b))
  );
}
