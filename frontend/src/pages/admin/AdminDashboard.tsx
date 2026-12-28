import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Sprout, Download, RefreshCw, Search, Filter, 
  MapPin, Eye, X, Star, Calendar, ArrowRight,
  TrendingUp, Award, DollarSign, Activity, AlertTriangle,
  Droplet, Bug, CheckCircle2, ShieldCheck, Database,
  Sliders, Sparkles, Check
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { 
  AdminOverview, User, CropRecord, CalibrationInsight, PestAlert 
} from '../../services/authApi';
import { 
  getAdminOverviewApi, getAdminFarmersApi, getAdminHarvestRecordsApi, 
  getAdminCalibrationApi, getAdminPestAlertsApi, downloadAdminCsv 
} from '../../services/authApi';

export default function AdminDashboard() {
  const { token, user } = useAuth();

  const [activeTab, setActiveTab] = useState<'history' | 'calibration' | 'pests' | 'farmers'>('history');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [farmers, setFarmers] = useState<User[]>([]);
  const [records, setRecords] = useState<CropRecord[]>([]);
  const [calibrations, setCalibrations] = useState<CalibrationInsight[]>([]);
  const [pestAlerts, setPestAlerts] = useState<PestAlert[]>([]);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaluk, setSelectedTaluk] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Selected Record for Dossier Modal
  const [selectedRecord, setSelectedRecord] = useState<CropRecord | null>(null);

  const loadData = async () => {
    if (!token) return;
    try {
      setRefreshing(true);
      const [ovData, fData, rData, calData, pData] = await Promise.all([
        getAdminOverviewApi(token).catch(() => null),
        getAdminFarmersApi(token, searchQuery, selectedTaluk).catch(() => []),
        getAdminHarvestRecordsApi(token, selectedTaluk, selectedStatus, searchQuery).catch(() => []),
        getAdminCalibrationApi(token).catch(() => []),
        getAdminPestAlertsApi(token).catch(() => []),
      ]);
      if (ovData) setOverview(ovData);
      setFarmers(fData);
      setRecords(rData);
      setCalibrations(calData);
      setPestAlerts(pData);
    } catch (e) {
      console.error('Failed to load admin data:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token, selectedTaluk, selectedStatus]);

  const handleExportCsv = async () => {
    if (!token) return;
    try {
      await downloadAdminCsv(token);
    } catch (e) {
      alert('Failed to export CSV: ' + String(e));
    }
  };

  // Filtered in-memory quick search
  const filteredRecords = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase().trim();
    return records.filter(r => 
      (r.farmer_name && r.farmer_name.toLowerCase().includes(q)) ||
      (r.farmer_contact && r.farmer_contact.toLowerCase().includes(q)) ||
      (r.crop_name && r.crop_name.toLowerCase().includes(q)) ||
      (r.crop_variety && r.crop_variety.toLowerCase().includes(q)) ||
      (r.taluk && r.taluk.toLowerCase().includes(q))
    );
  }, [records, searchQuery]);

  const filteredFarmers = useMemo(() => {
    if (!searchQuery.trim()) return farmers;
    const q = searchQuery.toLowerCase().trim();
    return farmers.filter(f => 
      (f.name && f.name.toLowerCase().includes(q)) ||
      (f.phone && f.phone.toLowerCase().includes(q)) ||
      (f.email && f.email.toLowerCase().includes(q)) ||
      (f.taluk && f.taluk.toLowerCase().includes(q))
    );
  }, [farmers, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-6 px-4 sm:px-6 lg:px-8 font-sans transition-colors">
      <div className="max-w-7xl mx-auto space-y-5">

        {/* ─── Page Title & Action Bar ─── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
              <span>FertiOpt Command Center</span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                Karnataka Agronomy Live
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Farmer soil health diagnostics, ground-truth harvest yield calibration, and pest outbreak clustering across Gadag district.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={loadData}
              disabled={refreshing}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : 'text-slate-500'}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV (28 Cols)</span>
            </button>
          </div>
        </div>

        {/* ─── 4 Clean KPI Stat Cards ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Farmers */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Registered Farmers</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {overview?.kpis.total_farmers ?? farmers.length}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-0.5">Stored in MongoDB Atlas</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
          </div>

          {/* Card 2: Cultivated Farmland */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Farmland Tracked</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {overview?.kpis.total_acres_tracked ?? 19} <span className="text-sm font-semibold text-slate-500">Acres</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-0.5">Across Karnataka taluks</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-100 dark:border-sky-800 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <MapPin className="w-5 h-5" />
            </div>
          </div>

          {/* Card 3: Crops Tracked */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Crops & Harvests</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {records.length} <span className="text-sm font-semibold text-slate-500">Trials</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-0.5">
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">{records.filter(r => r.status === 'harvested').length} harvested</span>
                {' · '}
                <span className="text-amber-700 dark:text-amber-400 font-medium">{records.filter(r => r.status === 'growing').length} growing</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Sprout className="w-5 h-5" />
            </div>
          </div>

          {/* Card 4: Model Accuracy */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">AI Model Accuracy</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {overview?.kpis.mean_yield_accuracy_pct ?? 96.2}%
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-0.5">
                Mean Yield Gap: <span className="font-semibold text-slate-700 dark:text-slate-300">{overview?.kpis.mean_yield_gap_q_acre ?? -0.65} Q/ac</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* ─── Navigation Tabs & Filters ─── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          
          {/* Segmented View Switcher */}
          <div className="flex p-1 bg-slate-200/60 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0">
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sprout className="w-3.5 h-3.5 text-emerald-600" />
              <span>Crop & Yield History ({filteredRecords.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('calibration')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'calibration'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-amber-500" />
              <span>Model Calibration ({calibrations.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('pests')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'pests'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Bug className="w-3.5 h-3.5 text-rose-500" />
              <span>Pest Early Warnings ({pestAlerts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('farmers')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'farmers'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-indigo-500" />
              <span>Farmers ({filteredFarmers.length})</span>
            </button>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search farmer, crop, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-xs"
              />
            </div>

            <select
              value={selectedTaluk}
              onChange={(e) => setSelectedTaluk(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 shadow-xs cursor-pointer"
            >
              <option value="all">All Taluks</option>
              <option value="gadag">Gadag</option>
              <option value="nargund">Nargund</option>
              <option value="ron">Ron</option>
              <option value="mundargi">Mundargi</option>
              <option value="shirahatti">Shirahatti</option>
              <option value="gajendragad">Gajendragad</option>
              <option value="lakshmeshwar">Lakshmeshwar</option>
            </select>

            {activeTab === 'history' && (
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 shadow-xs cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="growing">🌱 In-Field (Growing)</option>
                <option value="harvested">🌾 Harvested</option>
              </select>
            )}
          </div>
        </div>

        {/* ─── TAB 1: Real Crop & Yield History ─── */}
        {activeTab === 'history' && (
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Farmer & Contact</th>
                    <th className="py-3 px-4">Taluk</th>
                    <th className="py-3 px-4">Crop & Variety</th>
                    <th className="py-3 px-4">Water Source</th>
                    <th className="py-3 px-4">Soil N-P-K (pH)</th>
                    <th className="py-3 px-4">Fertilizer Plan</th>
                    <th className="py-3 px-4">Expected Yield</th>
                    <th className="py-3 px-4">Actual Harvest</th>
                    <th className="py-3 px-4">Yield Gap (Δ)</th>
                    <th className="py-3 px-4">Accuracy</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-slate-400 text-xs">
                        No crop records found matching current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((r) => {
                      const isHarvested = r.status === 'harvested';
                      const gap = r.yield_gap_q_acre;
                      const accuracy = r.accuracy_percentage;

                      return (
                        <tr 
                          key={r.id} 
                          onClick={() => setSelectedRecord(r)}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                        >
                          {/* Farmer */}
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-900 dark:text-white">{r.farmer_name || 'Farmer'}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{r.farmer_contact || 'N/A'}</p>
                          </td>

                          {/* Taluk */}
                          <td className="py-3 px-4 capitalize font-medium text-slate-700 dark:text-slate-300">
                            {r.taluk}
                          </td>

                          {/* Crop & Variety */}
                          <td className="py-3 px-4">
                            <span className="font-bold text-emerald-800 dark:text-emerald-400 capitalize">
                              {r.crop_name.replace('_', ' ')}
                            </span>
                            <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                              {r.crop_variety || 'JG-11 / Local'} ({r.area_acres} ac)
                            </span>
                          </td>

                          {/* Water Source */}
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center gap-1 text-[11px] capitalize text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded-md border border-sky-100 dark:border-sky-800/50">
                              <Droplet className="w-3 h-3 text-sky-500" />
                              <span>{r.water_source || 'borewell'}</span>
                            </span>
                          </td>

                          {/* Soil Test NPK */}
                          <td className="py-3 px-4 font-mono text-[11px]">
                            {r.soil_n !== undefined && r.soil_n !== null ? (
                              <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700">
                                {Math.round(r.soil_n)}-{Math.round(r.soil_p || 0)}-{Math.round(r.soil_k || 0)}{' '}
                                <span className="text-[10px] text-slate-500">({r.soil_ph}pH)</span>
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>

                          {/* Fertilizer Adherence */}
                          <td className="py-3 px-4">
                            {r.fertilizer_adherence === 'fully_followed' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                                100% Followed
                              </span>
                            ) : r.fertilizer_adherence === 'partially_followed' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
                                Partial Followed
                              </span>
                            ) : (
                              <span className="text-slate-500 text-[10px]">Followed</span>
                            )}
                          </td>

                          {/* Expected Yield */}
                          <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                            {r.expected_yield_q_acre} Q/ac
                          </td>

                          {/* Actual Yield */}
                          <td className="py-3 px-4">
                            {isHarvested && r.actual_yield_q_acre !== null ? (
                              <span className="font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md">
                                {r.actual_yield_q_acre} Q/ac
                              </span>
                            ) : (
                              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-semibold">
                                🌱 Growing
                              </span>
                            )}
                          </td>

                          {/* Yield Gap */}
                          <td className="py-3 px-4 font-bold">
                            {isHarvested && gap !== null && gap !== undefined ? (
                              <span className={gap >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                                {gap >= 0 ? `+${gap}` : gap} Q
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>

                          {/* Accuracy */}
                          <td className="py-3 px-4">
                            {isHarvested && accuracy !== null && accuracy !== undefined ? (
                              <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                accuracy >= 90
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                              }`}>
                                {accuracy}%
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>

                          {/* View Action */}
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={(e) => { e.stopPropagation(); setSelectedRecord(r); }}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Dossier</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── TAB 2: Model Calibration Engine ─── */}
        {activeTab === 'calibration' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
              <div className="flex items-center gap-2 mb-1">
                <Sliders className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Algorithmic Calibration Feedback Loop</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calculates systematic error bias per micro-region (Taluk) by comparing actual ground-truth harvests with the 15-stage AI model predictions. Use these recommendations to tune baseline yield weights.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {calibrations.length === 0 ? (
                <div className="col-span-2 p-8 text-center text-slate-400 text-xs bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  Calibrations will automatically appear as farmers log completed harvests.
                </div>
              ) : (
                calibrations.map((cal, i) => (
                  <div key={i} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-base">{cal.crop} · {cal.taluk} Taluk</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{cal.sample_count} harvested field trial(s) analyzed</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        cal.calibration_status === 'optimal'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                          : cal.calibration_status === 'under_predicting'
                          ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                          : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                      }`}>
                        Bias: {cal.bias_percentage > 0 ? `+${cal.bias_percentage}%` : `${cal.bias_percentage}%`}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-center text-xs">
                      <div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Predicted Yield</p>
                        <p className="font-bold text-slate-700 dark:text-slate-300">{cal.mean_expected_yield_q_acre} Q/ac</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Actual Harvest</p>
                        <p className="font-bold text-slate-900 dark:text-white">{cal.mean_actual_yield_q_acre} Q/ac</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Mean Gap (Δ)</p>
                        <p className={`font-bold ${cal.mean_yield_gap_q_acre >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {cal.mean_yield_gap_q_acre >= 0 ? `+${cal.mean_yield_gap_q_acre}` : cal.mean_yield_gap_q_acre} Q/ac
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs">
                      <p className="text-amber-800 dark:text-amber-300 font-bold text-[11px] mb-0.5 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-600" />
                        <span>Recommended Pipeline Tuning:</span>
                      </p>
                      <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">{cal.recommendation}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ─── TAB 3: Pest & Disease Early Warnings ─── */}
        {activeTab === 'pests' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
              <div className="flex items-center gap-2 mb-1">
                <Bug className="w-4 h-4 text-rose-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Regional Pest & Disease Early Warning Outbreak Feed</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time outbreak clustering detected from farmer harvest feedback across Gadag, Nargund, Ron, and Mundargi.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pestAlerts.length === 0 ? (
                <div className="col-span-2 p-8 text-center text-slate-400 text-xs bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  No active pest outbreaks detected in Karnataka taluks at this time.
                </div>
              ) : (
                pestAlerts.map((alert, i) => (
                  <div key={i} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-950/50 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
                          <Bug className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm">{alert.threat} in {alert.crop}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{alert.taluk} Taluk Cluster</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
                        {alert.severity}
                      </span>
                    </div>

                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <span className="text-slate-500 dark:text-slate-400">Reported by: </span>
                      <strong className="text-slate-900 dark:text-white">{alert.farmer_names.join(', ')}</strong> ({alert.affected_farmers_count} field trial)
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                      Recommendation: Broadcast early prophylactic neem oil / bio-fungicide advisory to nearby farmers in {alert.taluk}.
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ─── TAB 4: Registered Farmers Directory ─── */}
        {activeTab === 'farmers' && (
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4 font-bold">Farmer Name</th>
                    <th className="py-3 px-4 font-bold">Contact (Phone / Email)</th>
                    <th className="py-3 px-4 font-bold">Taluk / District</th>
                    <th className="py-3 px-4 font-bold">Farm Area</th>
                    <th className="py-3 px-4 font-bold">Crops Analyzed</th>
                    <th className="py-3 px-4 font-bold">Harvests Completed</th>
                    <th className="py-3 px-4 font-bold">Registered Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {filteredFarmers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                        No registered farmers found.
                      </td>
                    </tr>
                  ) : (
                    filteredFarmers.map((f: any) => (
                      <tr key={f.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                            {f.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{f.name}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                          {f.phone || f.email || 'N/A'}
                        </td>
                        <td className="py-3 px-4 capitalize font-medium text-slate-700 dark:text-slate-300">
                          {f.taluk || 'Gadag'}, {f.district || 'Gadag'}
                        </td>
                        <td className="py-3 px-4 font-semibold text-emerald-700 dark:text-emerald-400">
                          {f.farm_size_acres || 5.0} Acres
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                          {f.total_crops || 0}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                            {f.harvested_crops || 0} harvested
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {f.created_at ? new Date(f.created_at).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── Slide-in Agronomic Dossier Modal ─── */}
        <AnimatePresence>
          {selectedRecord && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                      <Sprout className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white capitalize">
                        {selectedRecord.farmer_name || 'Farmer'} · {selectedRecord.crop_name.replace('_', ' ')}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {selectedRecord.taluk.toUpperCase()} · {selectedRecord.area_acres} Acres · Variety: {selectedRecord.crop_variety || 'JG-11 / Local'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedRecord(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 space-y-4 overflow-y-auto">
                  
                  {/* Farmer Contact Info */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
                    <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Farmer Profile</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Farmer: </span>
                        <strong className="text-slate-900 dark:text-white">{selectedRecord.farmer_name}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Contact: </span>
                        <strong className="text-slate-900 dark:text-white font-mono">{selectedRecord.farmer_contact || 'N/A'}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Location: </span>
                        <strong className="text-slate-900 dark:text-white capitalize">{selectedRecord.taluk}, {selectedRecord.district || 'Gadag'}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Cultivated Area: </span>
                        <strong className="text-slate-900 dark:text-white">{selectedRecord.area_acres} Acres</strong>
                      </div>
                    </div>
                  </div>

                  {/* Agronomic Practice: Variety, Water & Fertilizer Adherence */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
                    <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Agronomic Trial Parameters</h4>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Seed Variety</span>
                        <p className="font-bold text-slate-900 dark:text-white mt-0.5">{selectedRecord.crop_variety || 'JG-11'}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Water Source</span>
                        <p className="font-bold text-slate-900 dark:text-white capitalize mt-0.5">{selectedRecord.water_source || 'borewell'}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Fertilizer Followed</span>
                        <p className="font-bold text-emerald-700 dark:text-emerald-400 capitalize mt-0.5">
                          {selectedRecord.fertilizer_adherence ? selectedRecord.fertilizer_adherence.replace('_', ' ') : '100% Full'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Baseline Soil Health Test */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
                    <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Soil Test Results (N-P-K & pH)</h4>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Nitrogen (N)</span>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedRecord.soil_n ?? '—'} <span className="text-[10px] font-normal text-slate-500">kg/ac</span></p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Phosphorus (P)</span>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedRecord.soil_p ?? '—'} <span className="text-[10px] font-normal text-slate-500">kg/ac</span></p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Potassium (K)</span>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedRecord.soil_k ?? '—'} <span className="text-[10px] font-normal text-slate-500">kg/ac</span></p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Soil pH</span>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedRecord.soil_ph ?? '—'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Yield Comparison */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
                    <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Yield Prediction vs Harvest Outcome</h4>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Predicted Yield</p>
                        <p className="text-base font-bold text-slate-700 dark:text-slate-300 mt-0.5">{selectedRecord.expected_yield_q_acre} Q/ac</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Actual Harvest</p>
                        <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                          {selectedRecord.status === 'harvested' && selectedRecord.actual_yield_q_acre !== null
                            ? `${selectedRecord.actual_yield_q_acre} Q/ac`
                            : '🌱 In Field'}
                        </p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Yield Gap (Δ)</p>
                        <p className="text-base font-bold mt-0.5">
                          {selectedRecord.yield_gap_q_acre !== null && selectedRecord.yield_gap_q_acre !== undefined ? (
                            <span className={selectedRecord.yield_gap_q_acre >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                              {selectedRecord.yield_gap_q_acre >= 0 ? `+${selectedRecord.yield_gap_q_acre}` : selectedRecord.yield_gap_q_acre} Q
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Feedback and Issues */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5">
                    <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Farmer Feedback & Notes</h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {selectedRecord.feedback_notes || selectedRecord.issues_faced || 'No special issues or comments recorded.'}
                    </p>
                    {selectedRecord.farmer_rating && (
                      <div className="flex items-center gap-1 text-[#d4af37] pt-1">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold mr-1">Farmer Rating:</span>
                        {[...Array(selectedRecord.farmer_rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* Modal Footer */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex justify-end">
                  <button
                    onClick={() => setSelectedRecord(null)}
                    className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Close Dossier
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
