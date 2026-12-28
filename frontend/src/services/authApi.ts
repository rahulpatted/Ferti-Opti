/**
 * FertiOpt-AI Authentication & Database API Client
 * Connects frontend to MongoDB Atlas endpoints for authentication, farmer records, and admin portal.
 */

export const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1';

export interface User {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  role: 'farmer' | 'admin';
  taluk?: string;
  district?: string;
  farm_size_acres?: number;
  created_at?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface CropRecord {
  id: string;
  farmer_id: string;
  farmer_name?: string;
  farmer_contact?: string;
  crop_name: string;
  crop_variety?: string;
  water_source?: string;
  fertilizer_adherence?: string;
  weather_stress?: string;
  pest_disease_reported?: string;
  season: string;
  area_acres: number;
  taluk: string;
  district?: string;
  soil_n?: number;
  soil_p?: number;
  soil_k?: number;
  soil_ph?: number;
  expected_yield_q_acre: number;
  expected_revenue_rs?: number;
  expected_profit_rs?: number;
  actual_yield_q_acre?: number | null;
  yield_gap_q_acre?: number | null;
  accuracy_percentage?: number | null;
  actual_price_per_q?: number | null;
  actual_revenue_rs?: number | null;
  actual_fertilizer_cost_rs?: number | null;
  issues_faced?: string;
  farmer_rating?: number | null;
  feedback_notes?: string;
  notes?: string;
  status: 'growing' | 'harvested';
  sown_date?: string;
  harvest_date?: string | null;
  created_at?: string;
}

export interface AdminOverview {
  kpis: {
    total_farmers: number;
    total_acres_tracked: number;
    total_crops_logged: number;
    total_growing: number;
    total_harvested: number;
    mean_yield_accuracy_pct: number;
    mean_yield_gap_q_acre: number;
  };
  taluk_breakdown: Array<{
    taluk: string;
    count: number;
    acres: number;
    harvested: number;
    avg_accuracy: number;
  }>;
  top_crops: Array<{
    crop: string;
    count: number;
  }>;
  admin_info: {
    email: string;
    name: string;
  };
}

// ─── Authentication Endpoints ────────────────────────────────────────────────

export async function loginApi(identifier: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Login failed. Please check credentials.' }));
    throw new Error(err.detail || 'Login failed');
  }
  return res.json();
}

export async function registerApi(data: {
  name: string;
  identifier: string;
  password: string;
  taluk?: string;
  district?: string;
  farm_size_acres?: number;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
    throw new Error(err.detail || 'Registration failed');
  }
  return res.json();
}

export async function getCurrentUserApi(token: string): Promise<User> {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Failed to fetch user profile');
  }
  return res.json();
}

// ─── Farmer Crop Tracking Endpoints ──────────────────────────────────────────

export async function saveCropApi(token: string, data: Partial<CropRecord>): Promise<CropRecord> {
  const res = await fetch(`${API_BASE}/farmer/crops/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to save crop' }));
    throw new Error(err.detail || 'Failed to save crop');
  }
  return res.json();
}

export async function getFarmerCropsApi(token: string): Promise<CropRecord[]> {
  const res = await fetch(`${API_BASE}/farmer/crops/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Failed to fetch crop history');
  }
  return res.json();
}

export async function logHarvestYieldApi(
  token: string,
  recordId: string,
  data: {
    actual_yield_q_acre: number;
    actual_price_per_q?: number;
    actual_revenue_rs?: number;
    actual_fertilizer_cost_rs?: number;
    crop_variety?: string;
    water_source?: string;
    fertilizer_adherence?: string;
    weather_stress?: string;
    pest_disease_reported?: string;
    issues_faced?: string;
    farmer_rating?: number;
    feedback_notes?: string;
  }
): Promise<CropRecord> {
  const res = await fetch(`${API_BASE}/farmer/crops/${recordId}/harvest`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to log harvest yield' }));
    throw new Error(err.detail || 'Failed to log harvest yield');
  }
  return res.json();
}

// ─── Admin Endpoints ─────────────────────────────────────────────────────────

export async function getAdminOverviewApi(token: string): Promise<AdminOverview> {
  const res = await fetch(`${API_BASE}/admin/overview`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to fetch admin overview' }));
    throw new Error(err.detail || 'Failed to fetch admin overview');
  }
  return res.json();
}

export async function getAdminFarmersApi(token: string, search?: string, taluk?: string): Promise<User[]> {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (taluk && taluk !== 'all') params.append('taluk', taluk);

  const res = await fetch(`${API_BASE}/admin/farmers?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Failed to fetch farmers list');
  }
  return res.json();
}

export async function getAdminHarvestRecordsApi(token: string, taluk?: string, status?: string, search?: string): Promise<CropRecord[]> {
  const params = new URLSearchParams();
  if (taluk && taluk !== 'all') params.append('taluk', taluk);
  if (status && status !== 'all') params.append('status', status);
  if (search) params.append('search', search);

  const res = await fetch(`${API_BASE}/admin/harvest-records?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Failed to fetch harvest records');
  }
  return res.json();
}

export interface CalibrationInsight {
  taluk: string;
  crop: string;
  sample_count: number;
  mean_expected_yield_q_acre: number;
  mean_actual_yield_q_acre: number;
  mean_yield_gap_q_acre: number;
  bias_percentage: number;
  calibration_status: 'under_predicting' | 'over_predicting' | 'optimal';
  recommendation: string;
  tested_varieties: string[];
}

export interface PestAlert {
  taluk: string;
  crop: string;
  threat: string;
  affected_farmers_count: number;
  farmer_names: string[];
  severity: string;
}

export async function getAdminCalibrationApi(token: string): Promise<CalibrationInsight[]> {
  const res = await fetch(`${API_BASE}/admin/model-calibration`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch model calibration insights');
  return res.json();
}

export async function getAdminPestAlertsApi(token: string): Promise<PestAlert[]> {
  const res = await fetch(`${API_BASE}/admin/pest-alerts`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch pest alert clusters');
  return res.json();
}

export async function downloadAdminCsv(token: string): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/export-csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to export CSV');
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fertiopt_harvest_data_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
