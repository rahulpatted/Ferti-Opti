import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sprout, Star, CheckCircle2, AlertCircle, ArrowRight, DollarSign, Scale, Droplet, Bug, CloudSun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { CropRecord } from '../services/authApi';
import { logHarvestYieldApi } from '../services/authApi';

interface HarvestModalProps {
  crop: CropRecord;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function HarvestModal({ crop, isOpen, onClose, onSuccess }: HarvestModalProps) {
  const { token } = useAuth();

  const [actualYield, setActualYield] = useState<number>(crop.expected_yield_q_acre || 15.0);
  const [actualPrice, setActualPrice] = useState<number>(5500);
  const [fertilizerCost, setFertilizerCost] = useState<number>(3500);
  const [cropVariety, setCropVariety] = useState<string>(crop.crop_variety || 'JG-11');
  const [waterSource, setWaterSource] = useState<string>(crop.water_source || 'borewell');
  const [fertilizerAdherence, setFertilizerAdherence] = useState<string>('fully_followed');
  const [weatherStress, setWeatherStress] = useState<string>('normal');
  const [pestDisease, setPestDisease] = useState<string>('none');
  const [issuesFaced, setIssuesFaced] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [feedback, setFeedback] = useState<string>('');
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSubmitting(true);

    try {
      const totalRevenue = Math.round(actualYield * actualPrice * (crop.area_acres || 1));

      await logHarvestYieldApi(token, crop.id, {
        actual_yield_q_acre: Number(actualYield),
        actual_price_per_q: Number(actualPrice) || undefined,
        actual_revenue_rs: totalRevenue,
        actual_fertilizer_cost_rs: Number(fertilizerCost) || undefined,
        crop_variety: cropVariety,
        water_source: waterSource,
        fertilizer_adherence: fertilizerAdherence,
        weather_stress: weatherStress,
        pest_disease_reported: pestDisease,
        issues_faced: issuesFaced.trim(),
        farmer_rating: rating,
        feedback_notes: feedback.trim(),
      });

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Failed to submit harvest record');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Sprout className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base capitalize">
                  Log Harvest: {crop.crop_name.replace('_', ' ')}
                </h3>
                <p className="text-xs text-slate-400">
                  {crop.taluk.toUpperCase()} · {crop.area_acres} Acres · Expected Yield: {crop.expected_yield_q_acre} Q/ac
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
            {error && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {success ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="font-bold text-lg text-white">Harvest Logged to MongoDB Atlas!</h4>
                <p className="text-xs text-slate-400">
                  Your ground-truth harvest yield has been recorded to calibrate future AI recommendations.
                </p>
              </div>
            ) : (
              <>
                {/* Yield and Price */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Actual Yield (Quintals / Acre)</span>
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      min="0.5"
                      max="100"
                      value={actualYield}
                      onChange={(e) => setActualYield(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500"
                    />
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Predicted: <strong>{crop.expected_yield_q_acre} Q/ac</strong>
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Selling Price (₹ / Quintal)</span>
                    </label>
                    <input
                      type="number"
                      step="50"
                      value={actualPrice}
                      onChange={(e) => setActualPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500"
                    />
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Market price obtained
                    </p>
                  </div>
                </div>

                {/* Seed Variety and Water Source */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Seed Variety Grown
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. JG-11, Annigeri-1, BGD-103"
                      value={cropVariety}
                      onChange={(e) => setCropVariety(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <Droplet className="w-3.5 h-3.5 text-blue-400" />
                      <span>Water Source</span>
                    </label>
                    <select
                      value={waterSource}
                      onChange={(e) => setWaterSource(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="borewell">Borewell Irrigation</option>
                      <option value="canal">Canal Irrigation</option>
                      <option value="rainfed">Rainfed (Dryland)</option>
                    </select>
                  </div>
                </div>

                {/* Fertilizer Adherence and Weather Stress */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Fertilizer Advisory Followed?
                    </label>
                    <select
                      value={fertilizerAdherence}
                      onChange={(e) => setFertilizerAdherence(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="fully_followed">100% Fully Followed</option>
                      <option value="partially_followed">Partially Followed (50-80%)</option>
                      <option value="custom_fertilizers">Used Custom / Own Fertilizer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <CloudSun className="w-3.5 h-3.5 text-amber-400" />
                      <span>Weather Conditions Faced</span>
                    </label>
                    <select
                      value={weatherStress}
                      onChange={(e) => setWeatherStress(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="normal">Normal Seasonal Weather</option>
                      <option value="drought">Dry Spell / Moisture Deficit</option>
                      <option value="unseasonal_rain">Heavy Unseasonal Rain</option>
                      <option value="extreme_heat">Heatwave / High Temperature</option>
                    </select>
                  </div>
                </div>

                {/* Pest & Disease Reported */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                    <Bug className="w-3.5 h-3.5 text-rose-400" />
                    <span>Any Pest or Disease Attack?</span>
                  </label>
                  <select
                    value={pestDisease}
                    onChange={(e) => setPestDisease(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="none">None / No Significant Pest</option>
                    <option value="pod_borer">Pod Borer (Helicoverpa)</option>
                    <option value="fusarium_wilt">Fusarium Wilt / Root Rot</option>
                    <option value="leaf_spot">Leaf Spot / Rust</option>
                    <option value="aphids_thrips">Aphids / Thrips / Sucking Pests</option>
                    <option value="other">Other Pests / Weeds</option>
                  </select>
                </div>

                {/* Farmer Rating */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Satisfaction with AI Advisory
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= rating ? 'text-[#d4af37] fill-current' : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs text-slate-400 ml-2 font-semibold">
                      {rating === 5 ? 'Excellent' : rating === 4 ? 'Good' : rating === 3 ? 'Average' : 'Needs Improvement'}
                    </span>
                  </div>
                </div>

                {/* Optional Feedback */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Farmer Notes & Improvement Comments
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Saved Rs 2000 on DAP; sowing date was accurate"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Submitting to Atlas...' : 'Save Harvest Record'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
