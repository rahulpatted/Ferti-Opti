/**
 * Gadag District Soil Dataset & Centralized Zone Mapping
 * frontend/src/data/gadagSoilData.ts
 *
 * Source of truth for Page 1 Soil & Farm Foundation.
 * Data extracted from ICAR-KVK & Gadag District Soil Survey Dataset (1,480 samples).
 */

export interface TalukSoilProfile {
  taluk: string;
  talukKn: string;
  talukHi: string;
  zone: number;
  ph: number;
  ec: number; // dS/m
  oc: number; // %
  n_kg_acre: number;
  p_kg_acre: number;
  k_kg_acre: number;
  n_kg_ha: number;
  p_kg_ha: number;
  k_kg_ha: number;
}

export const GADAG_TALUK_SOIL_DATA: Record<string, TalukSoilProfile> = {
  gadag: {
    taluk: 'Gadag',
    talukKn: 'ಗದಗ',
    talukHi: 'गदग',
    zone: 3,
    ph: 7.60,
    ec: 0.49,
    oc: 1.18,
    n_kg_acre: 83.55,
    p_kg_acre: 7.54,
    k_kg_acre: 117.80,
    n_kg_ha: 206.46,
    p_kg_ha: 18.63,
    k_kg_ha: 291.09,
  },
  gajendragad: {
    taluk: 'Gajendragad',
    talukKn: 'ಗಜೇಂದ್ರಗಡ',
    talukHi: 'गजेंद्रगढ़',
    zone: 3,
    ph: 7.14,
    ec: 0.71,
    oc: 0.29,
    n_kg_acre: 100.29,
    p_kg_acre: 7.10,
    k_kg_acre: 172.70,
    n_kg_ha: 247.82,
    p_kg_ha: 17.54,
    k_kg_ha: 426.75,
  },
  lakshmeshwar: {
    taluk: 'Lakshmeshwar',
    talukKn: 'ಲಕ್ಷ್ಮೇಶ್ವರ',
    talukHi: 'लक्ष्मेश्वर',
    zone: 8,
    ph: 7.62,
    ec: 0.50,
    oc: 0.44,
    n_kg_acre: 71.29,
    p_kg_acre: 3.61,
    k_kg_acre: 104.13,
    n_kg_ha: 176.16,
    p_kg_ha: 8.92,
    k_kg_ha: 257.31,
  },
  mundargi: {
    taluk: 'Mundargi',
    talukKn: 'ಮುಂಡರಗಿ',
    talukHi: 'मुंडरगी',
    zone: 3,
    ph: 7.52,
    ec: 0.47,
    oc: 0.45,
    n_kg_acre: 75.25,
    p_kg_acre: 3.74,
    k_kg_acre: 102.37,
    n_kg_ha: 185.95,
    p_kg_ha: 9.24,
    k_kg_ha: 252.96,
  },
  nargund: {
    taluk: 'Nargund',
    talukKn: 'ನರಗುಂದ',
    talukHi: 'नरगुंड',
    zone: 3,
    ph: 7.83,
    ec: 0.62,
    oc: 0.39,
    n_kg_acre: 83.54,
    p_kg_acre: 6.29,
    k_kg_acre: 155.19,
    n_kg_ha: 206.43,
    p_kg_ha: 15.54,
    k_kg_ha: 383.48,
  },
  ron: {
    taluk: 'Ron',
    talukKn: 'ರೋಣ',
    talukHi: 'रोण',
    zone: 3,
    ph: 7.43,
    ec: 0.40,
    oc: 0.40,
    n_kg_acre: 46.09,
    p_kg_acre: 8.94,
    k_kg_acre: 167.46,
    n_kg_ha: 113.89,
    p_kg_ha: 22.09,
    k_kg_ha: 413.80,
  },
  shirahatti: {
    taluk: 'Shirahatti',
    talukKn: 'ಶಿರಹಟ್ಟಿ',
    talukHi: 'शिरहट्टी',
    zone: 8, // Explicitly Zone 8 (Northern Transition Zone)
    ph: 7.41,
    ec: 0.39,
    oc: 0.46,
    n_kg_acre: 80.63,
    p_kg_acre: 7.07,
    k_kg_acre: 116.72,
    n_kg_ha: 199.24,
    p_kg_ha: 17.47,
    k_kg_ha: 288.42,
  },
};

/**
 * Returns list of taluks for Gadag district.
 */
export function getGadagTaluks(): { id: string; nameEn: string; nameKn: string; nameHi: string; zone: number }[] {
  return Object.entries(GADAG_TALUK_SOIL_DATA).map(([id, profile]) => ({
    id,
    nameEn: profile.taluk,
    nameKn: profile.talukKn,
    nameHi: profile.talukHi,
    zone: profile.zone,
  }));
}

/**
 * Look up soil profile by taluk ID or name.
 */
export function getSoilProfileByTaluk(taluk: string): TalukSoilProfile | null {
  if (!taluk) return null;
  const key = taluk.trim().toLowerCase();
  return GADAG_TALUK_SOIL_DATA[key] || null;
}
