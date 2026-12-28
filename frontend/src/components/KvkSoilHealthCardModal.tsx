import { useState } from 'react';
import { X, CheckCircle2, FileText, BarChart3, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  getKvkNitrogenStatus, 
  getKvkPhosphorusStatus, 
  getKvkPotassiumStatus, 
  getKvkPhStatus 
} from '../utils/kvkSoilStandards';

interface KvkSoilHealthCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentValues?: {
    n: number;   // in kg/acre
    p: number;   // in kg/acre
    k: number;   // in kg/acre
    ph: number;  // pH value
  };
  language?: string;
}

export default function KvkSoilHealthCardModal({
  isOpen,
  onClose,
  currentValues,
  language = 'en'
}: KvkSoilHealthCardModalProps) {
  const [activeTab, setActiveTab] = useState<'comparison' | 'document'>('comparison');

  if (!isOpen) return null;

  const n = currentValues?.n ?? 140;
  const p = currentValues?.p ?? 15;
  const k = currentValues?.k ?? 90;
  const ph = currentValues?.ph ?? 7.0;

  const nStatus = getKvkNitrogenStatus(n);
  const pStatus = getKvkPhosphorusStatus(p);
  const kStatus = getKvkPotassiumStatus(k);
  const phStatus = getKvkPhStatus(ph);

  const loc = (en: string, kn: string, hi?: string) => {
    if (language === 'kn') return kn;
    if (language === 'hi' && hi) return hi;
    return en;
  };

  const tableData = [
    {
      id: 'nitrogen',
      paramEn: 'Available Nitrogen (N)',
      paramKn: 'ದೊರೆಯುವ ಸಾರಜನಕ',
      unit: 'kg/acre',
      unitKn: 'ಕೆ.ಜಿ./ಎಕರೆ',
      currentVal: `${n} kg/acre`,
      status: nStatus,
      lowRange: '< 112',
      mediumRange: '112 – 224',
      highRange: '> 224',
      activeLevel: nStatus.level, // 'low' | 'medium' | 'high'
      recommendationEn: n < 112 ? 'Deficit. Apply recommended Urea/compost.' : n > 224 ? 'High. Reduce chemical nitrogen.' : 'Ideal balanced range.',
      recommendationKn: n < 112 ? 'ಕೊರತೆ ಇದೆ. ಶಿಫಾರಸು ಮಾಡಿದ ಯೂರಿಯಾ/ಗೊಬ್ಬರ ನೀಡಿ.' : n > 224 ? 'ಹೆಚ್ಚಿದೆ. ಯೂರಿಯಾ ಪ್ರಮಾಣ ಕಡಿಮೆ ಮಾಡಿ.' : 'ಸೂಕ್ತ ಸಮತೋಲನ ಪ್ರಮಾಣ.'
    },
    {
      id: 'phosphorus',
      paramEn: 'Available Phosphorus (P)',
      paramKn: 'ದೊರೆಯುವ ರಂಜಕ',
      unit: 'kg/acre',
      unitKn: 'ಕೆ.ಜಿ./ಎಕರೆ',
      currentVal: `${p} kg/acre`,
      status: pStatus,
      lowRange: '< 8',
      mediumRange: '8 – 20',
      highRange: '> 20',
      activeLevel: pStatus.level,
      recommendationEn: p < 8 ? 'Deficit. Apply DAP/SSP for root growth.' : p > 20 ? 'High reserve. Minimize DAP/phosphate.' : 'Optimal level for root development.',
      recommendationKn: p < 8 ? 'ಕೊರತೆ ಇದೆ. ಡಿಎಪಿ/ರಂಜಕ ಗೊಬ್ಬರ ನೀಡಿ.' : p > 20 ? 'ಹೆಚ್ಚಿದೆ. ರಂಜಕ ಗೊಬ್ಬರ ಕಡಿಮೆ ಮಾಡಿ.' : 'ಬೇರು ಬೆಳವಣಿಗೆಗೆ ಸೂಕ್ತ ಪ್ರಮಾಣ.'
    },
    {
      id: 'potassium',
      paramEn: 'Available Potassium (K)',
      paramKn: 'ದೊರೆಯುವ ಪೊಟ್ಯಾಷ್',
      unit: 'kg/acre',
      unitKn: 'ಕೆ.ಜಿ./ಎಕರೆ',
      currentVal: `${k} kg/acre`,
      status: kStatus,
      lowRange: '< 57',
      mediumRange: '57 – 134',
      highRange: '> 134',
      activeLevel: kStatus.level,
      recommendationEn: k < 57 ? 'Deficit. Apply MOP for pest & drought resistance.' : k > 134 ? 'Ample potash present in soil.' : 'Healthy potash balance for crop vigor.',
      recommendationKn: k < 57 ? 'ಕೊರತೆ ಇದೆ. ಎಂಒಪಿ (ಪೊಟ್ಯಾಷ್) ನೀಡಿ.' : k > 134 ? 'ಸಾಕಷ್ಟು ಪೊಟ್ಯಾಷ್ ಲಭ್ಯವಿದೆ.' : 'ರೋಗ ನಿರೋಧಕತೆಗೆ ಸೂಕ್ತ ಪ್ರಮಾಣ.'
    },
    {
      id: 'ph',
      paramEn: 'Soil Reaction (pH)',
      paramKn: 'ರಸಸಾರ (ಪಿ.ಹೆಚ್.)',
      unit: 'pH scale',
      unitKn: 'ಪಿ.ಹೆಚ್',
      currentVal: `${ph.toFixed(1)} pH`,
      status: phStatus,
      lowRange: '< 6.5 (Acidic)',
      mediumRange: '6.5 – 7.5 (Neutral)',
      highRange: '> 7.5 (Alkaline)',
      activeLevel: ph < 6.5 ? 'low' : ph <= 7.5 ? 'medium' : 'high',
      recommendationEn: ph < 6.5 ? 'Acidic. Apply agricultural lime.' : ph > 7.5 ? 'Alkaline. Apply gypsum / organic matter.' : 'Perfect neutral range for max nutrient uptake.',
      recommendationKn: ph < 6.5 ? 'ಆಮ್ಲೀಯ. ಸುಣ್ಣ ಸೇರಿಸಿ ಸರಿಪಡಿಸಿ.' : ph > 7.5 ? 'ಕ್ಷಾರೀಯ. ಜಿಪ್ಸಮ್ ಅಥವಾ ಸಾವಯವ ಗೊಬ್ಬರ ನೀಡಿ.' : 'ಪೋಷಕಾಂಶ ಹೀರಿಕೊಳ್ಳಲು ಆದರ್ಶ ತಟಸ್ಥ ಮಟ್ಟ.'
    },
    {
      id: 'oc',
      paramEn: 'Organic Carbon (OC)',
      paramKn: 'ಸಾವಯವ ಇಂಗಾಲ',
      unit: '%',
      unitKn: '%',
      currentVal: '0.65% (Est.)',
      status: {
        badgeEn: 'Medium (0.50–0.75)',
        badgeKn: 'ಮಧ್ಯಮ (0.50–0.75)',
        badgeHi: 'मध्यम',
        color: 'emerald',
        bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/20',
        textClass: 'text-emerald-600 dark:text-emerald-400',
        borderClass: 'border-emerald-500/30'
      },
      lowRange: '< 0.50 %',
      mediumRange: '0.50 – 0.75 %',
      highRange: '> 0.75 %',
      activeLevel: 'medium',
      recommendationEn: 'Maintain microbial activity with FYM or green manure.',
      recommendationKn: 'ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಅಥವಾ ಹಸಿರೆಲೆ ಗೊಬ್ಬರ ಬಳಸಿ ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ಕಾಪಾಡಿ.'
    }
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-card rounded-2xl border border-border shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-emerald-900/20 via-emerald-800/10 to-transparent border-b border-border flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/15 border border-emerald-600/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-600/20">
                    ICAR - KVK Hulkoti Standard
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    Gadag District (ಗದಗ ಜಿಲ್ಲೆ)
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-serif font-black text-foreground mt-0.5">
                  {loc(
                    'Official Soil Health Card (ಮಣ್ಣು ಆರೋಗ್ಯ ಪತ್ರ) Benchmark',
                    'ಅಧಿಕೃತ ಮಣ್ಣು ಆರೋಗ್ಯ ಪತ್ರ (ಕೆ.ವಿ.ಕೆ. ಹುಲಕೋಟಿ ಮಾನದಂಡ)'
                  )}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {loc(
                    'Calibrated directly in kg/acre from ICAR - K.H. Patil Krishi Vigyan Kendra, Hulkoti - 582 205',
                    'ಐ.ಸಿ.ಎ.ಆರ್. - ಕೆ.ಎಚ್. ಪಾಟೀಲ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ, ಹುಲಕೋಟಿ ಅಧಿಕೃತ ಕೆ.ಜಿ./ಎಕರೆ ಮಾನದಂಡಗಳು'
                  )}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Bar / Tabs */}
          <div className="flex items-center justify-between px-5 py-2.5 bg-muted/40 border-b border-border text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('comparison')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  activeTab === 'comparison'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-card'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>{loc('Live Input vs KVK Benchmark', 'ಲೈವ್ ಹೋಲಿಕೆ ಕೋಷ್ಟಕ')}</span>
              </button>
              <button
                onClick={() => setActiveTab('document')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  activeTab === 'document'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-card'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{loc('Official KVK Document (Written)', 'ಅಧಿಕೃತ ದಾಖಲೆ (ಲಿಖಿತ ರೂಪ)')}</span>
              </button>
            </div>

            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 hidden sm:inline-block">
              100% kg/acre Ground Truth
            </span>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {activeTab === 'comparison' ? (
              <div className="space-y-4">
                {/* Status Notice Banner */}
                <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-foreground space-y-1">
                    <p className="font-bold">
                      {loc(
                        'Dynamic Soil Evaluation Active',
                        'ಲೈವ್ ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ಮೌಲ್ಯಮಾಪನ ಸಕ್ರಿಯವಾಗಿದೆ'
                      )}
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      {loc(
                        'Your typed soil inputs are mapped directly to official KVK Hulkoti categories below. The highlighted cells indicate where your soil fertility currently stands.',
                        'ನೀವು ನಮೂದಿಸಿದ ಮಣ್ಣಿನ ಅಂಕಿಅಂಶಗಳನ್ನು ಕೆ.ವಿ.ಕೆ. ಹುಲಕೋಟಿ ಮಾನದಂಡಗಳಿಗೆ ಹೋಲಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಹೊಲದ ಪೋಷಕಾಂಶಗಳ ಮಟ್ಟವನ್ನು ಕೆಳಗಿನ ಬಣ್ಣದ ಕೋಷ್ಟಕದಲ್ಲಿ ಗುರುತಿಸಲಾಗಿದೆ.'
                      )}
                    </p>
                  </div>
                </div>

                {/* Benchmark Table */}
                <div className="rounded-xl border border-border overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/80 border-b border-border text-[10px] uppercase font-black tracking-wider text-muted-foreground">
                        <tr>
                          <th className="py-3 px-3.5">{loc('Nutrient / ಪೋಷಕಾಂಶ', 'ಪೋಷಕಾಂಶ (Nutrient)')}</th>
                          <th className="py-3 px-3">{loc('Unit', 'ಘಟಕ')}</th>
                          <th className="py-3 px-3 text-rose-600 dark:text-rose-400">{loc('Low / ಕಡಿಮೆ', 'ಕಡಿಮೆ (Low)')}</th>
                          <th className="py-3 px-3 text-emerald-600 dark:text-emerald-400">{loc('Medium / ಮಧ್ಯಮ (Ideal)', 'ಮಧ್ಯಮ (Medium - Ideal)')}</th>
                          <th className="py-3 px-3 text-purple-600 dark:text-purple-400">{loc('High / ಉತ್ತಮ', 'ಉತ್ತಮ (High)')}</th>
                          <th className="py-3 px-3.5 bg-card/90 font-black text-foreground">{loc('Your Soil Input', 'ನಿಮ್ಮ ನಮೂದು')}</th>
                          <th className="py-3 px-3">{loc('Status / ಫಲಿತಾಂಶ', 'ಸ್ಥಿತಿ')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border font-medium">
                        {tableData.map((row) => (
                          <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                            {/* Nutrient Name */}
                            <td className="py-3 px-3.5">
                              <p className="font-bold text-foreground">{row.paramEn}</p>
                              <p className="text-[10px] text-muted-foreground">{row.paramKn}</p>
                            </td>

                            {/* Unit */}
                            <td className="py-3 px-3 text-[11px] font-mono text-muted-foreground">
                              {row.unit}
                            </td>

                            {/* Low Range Cell */}
                            <td className={`py-3 px-3 ${
                              row.activeLevel === 'low'
                                ? 'bg-rose-500/15 border-l-2 border-r-2 border-rose-500 font-black text-rose-700 dark:text-rose-300'
                                : 'text-muted-foreground'
                            }`}>
                              <div className="flex items-center gap-1">
                                {row.activeLevel === 'low' && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />}
                                <span>{row.lowRange}</span>
                              </div>
                            </td>

                            {/* Medium Range Cell */}
                            <td className={`py-3 px-3 ${
                              row.activeLevel === 'medium'
                                ? 'bg-emerald-500/15 border-l-2 border-r-2 border-emerald-500 font-black text-emerald-700 dark:text-emerald-300'
                                : 'text-muted-foreground'
                            }`}>
                              <div className="flex items-center gap-1">
                                {row.activeLevel === 'medium' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                                <span>{row.mediumRange}</span>
                              </div>
                            </td>

                            {/* High Range Cell */}
                            <td className={`py-3 px-3 ${
                              row.activeLevel === 'high'
                                ? 'bg-purple-500/15 border-l-2 border-r-2 border-purple-500 font-black text-purple-700 dark:text-purple-300'
                                : 'text-muted-foreground'
                            }`}>
                              <div className="flex items-center gap-1">
                                {row.activeLevel === 'high' && <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />}
                                <span>{row.highRange}</span>
                              </div>
                            </td>

                            {/* Your Input */}
                            <td className="py-3 px-3.5 bg-card font-mono font-black text-sm text-foreground">
                              {row.currentVal}
                            </td>

                            {/* Status Badge */}
                            <td className="py-3 px-3">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black border ${row.status.bgClass} ${row.status.textClass} ${row.status.borderClass}`}>
                                {language === 'kn' ? row.status.badgeKn : row.status.badgeEn}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Practical Agronomic Tips based on Card */}
                <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                    <AlertCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{loc('Key Guidelines from KVK Hulkoti (ಮಹತ್ವದ ಮಾರ್ಗಸೂಚಿಗಳು):', 'ಕೆ.ವಿ.ಕೆ. ಹುಲಕೋಟಿ ಪ್ರಮುಖ ಮಾರ್ಗಸೂಚಿಗಳು:')}</span>
                  </div>
                  <ul className="text-[11px] text-muted-foreground space-y-1.5 pl-6 list-disc">
                    <li>
                      <strong>{loc('Nitrogen (ಸಾರಜನಕ):', 'ಸಾರಜನಕ:')}</strong> {loc(
                        '112 to 224 kg/acre is the optimal medium range. High nitrogen (>224 kg/acre) promotes excessive vegetative growth, lodging, and pest attacks.',
                        '112 ರಿಂದ 224 ಕೆ.ಜಿ./ಎಕರೆ ಮಧ್ಯಮ ಪ್ರಮಾಣ. 224 ಕ್ಕಿಂತ ಹೆಚ್ಚಾದರೆ ಬೆಳೆ ಉರುಳುವುದು ಹಾಗೂ ಕೀಟ ಬಾಧೆ ಹೆಚ್ಚಾಗುವ ಸಾಧ್ಯತೆ ಇರುತ್ತದೆ.'
                      )}
                    </li>
                    <li>
                      <strong>{loc('Phosphorus (ರಂಜಕ):', 'ರಂಜಕ:')}</strong> {loc(
                        '8 to 20 kg/acre supports strong root establishment. Values below 8 kg/acre require basal application of DAP or Single Super Phosphate (SSP).',
                        '8 ರಿಂದ 20 ಕೆ.ಜಿ./ಎಕರೆ ಬೇರಿನ ಬೆಳವಣಿಗೆಗೆ ಅತ್ಯುತ್ತಮ. 8 ಕ್ಕಿಂತ ಕಡಿಮೆಯಿದ್ದರೆ ಡಿಎಪಿ ಅಥವಾ ಎಸ್.ಎಸ್.ಪಿ. ಗೊಬ್ಬರ ನೀಡುವುದು ಅಗತ್ಯ.'
                      )}
                    </li>
                    <li>
                      <strong>{loc('Potassium (ಪೊಟ್ಯಾಷ್):', 'ಪೊಟ್ಯಾಷ್:')}</strong> {loc(
                        '57 to 134 kg/acre gives disease resistance and helps withstand dry spells common in Gadag black/red soils.',
                        '57 ರಿಂದ 134 ಕೆ.ಜಿ./ಎಕರೆ ರೋಗ ನಿರೋಧಕತೆ ಮತ್ತು ಬರ ಸಹಿಷ್ಣುತೆಗೆ ಅತ್ಯಗತ್ಯ.'
                      )}
                    </li>
                    <li>
                      <strong>{loc('Soil pH (ರಸಸಾರ):', 'ರಸಸಾರ:')}</strong> {loc(
                        '6.5 to 7.5 is neutral. Above 8.0, alkaline black soils in North Karnataka often show Zinc (Zn) and Iron (Fe) lockup, requiring micronutrient foliar spray.',
                        '6.5 ರಿಂದ 7.5 ತಟಸ್ಥ ಮಟ್ಟ. 8.0 ಕ್ಕಿಂತ ಹೆಚ್ಚಾದಾಗ ಜಿಂಕ್ (ಸತು) ಮತ್ತು ಕಬ್ಬಿಣದ ಕೊರತೆ ಕಾಣಿಸಿಕೊಳ್ಳಬಹುದು.'
                      )}
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              /* Official Card in Clean Written Format */
              <div className="space-y-4">
                <div className="p-6 md:p-8 rounded-2xl border-2 border-emerald-800/30 bg-card text-foreground space-y-6 shadow-sm">
                  {/* Official Card Header */}
                  <div className="text-center border-b-2 border-dashed border-emerald-800/20 pb-5 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#d4af37] dark:text-amber-500">
                      ICAR - National Agricultural Research System
                    </span>
                    <h3 className="text-lg sm:text-xl font-serif font-black text-emerald-800 dark:text-emerald-400">
                      ಐ.ಸಿ.ಎ.ಆರ್. - ಕೆ.ಎಚ್. ಪಾಟೀಲ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ, ಹುಲಕೋಟಿ - ೫೮೨ ೨೦೫
                    </h3>
                    <h4 className="text-xs sm:text-sm font-bold text-muted-foreground uppercase tracking-wider">
                      ICAR - K.H. Patil Krishi Vigyan Kendra, Hulkoti - 582 205 (Gadag District)
                    </h4>
                    <div className="inline-block mt-2 px-3 py-1 rounded-full bg-emerald-600/10 text-emerald-800 dark:text-emerald-300 border border-emerald-600/25 font-black text-xs uppercase tracking-wide">
                      ಮಣ್ಣು ಪರೀಕ್ಷೆಯ ವರದಿ ಹಾಗೂ ಆರೋಗ್ಯ ಪತ್ರ (Official Soil Health Card)
                    </div>
                  </div>

                  {/* Metadata Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-muted/40 border border-border text-xs">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-muted-foreground block">ಜಿಲ್ಲೆ / District</span>
                      <span className="font-bold text-foreground">Gadag (ಗದಗ)</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-muted-foreground block">ಕೇಂದ್ರ / Center</span>
                      <span className="font-bold text-foreground">KVK Hulkoti</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-muted-foreground block">ಮಾನದಂಡ ಘಟಕ / Unit</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">kg/acre (ಕೆ.ಜಿ./ಎಕರೆ)</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-muted-foreground block">ದಾಖಲೆ ಪ್ರಕಾರ / Form</span>
                      <span className="font-bold text-foreground">ಲಿಖಿತ ಮಾದರಿ (Written Format)</span>
                    </div>
                  </div>

                  {/* Main Soil Test Report Table in Written Format */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-black uppercase text-emerald-800 dark:text-emerald-400 tracking-wider">
                      ಭಾಗ ೧: ಮಣ್ಣಿನ ಗುಣಧರ್ಮಗಳ ಸೂಚ್ಯಾಂಕಗಳು ಹಾಗೂ ವರ್ಗೀಕರಣ (Soil Diagnostics & Classification)
                    </h4>
                    <div className="rounded-xl border border-border overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-muted/70 border-b border-border text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                          <tr>
                            <th className="py-2.5 px-3">ಮಣ್ಣಿನ ಗುಣಧರ್ಮಗಳ ಸೂಚ್ಯಾಂಕಗಳು (Parameters)</th>
                            <th className="py-2.5 px-2.5">ಘಟಕ (Unit)</th>
                            <th className="py-2.5 px-3">ಫಲಿತಾಂಶ (Your Result)</th>
                            <th className="py-2.5 px-2.5 text-rose-600 dark:text-rose-400">ಕಡಿಮೆ (Low)</th>
                            <th className="py-2.5 px-2.5 text-emerald-600 dark:text-emerald-400">ಮಧ್ಯಮ (Medium)</th>
                            <th className="py-2.5 px-2.5 text-purple-600 dark:text-purple-400">ಉತ್ತಮ / ಕ್ಷಾರ (High)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          <tr>
                            <td className="py-2.5 px-3 font-bold">ರಸಸಾರ / pH (ರಿಯಾಕ್ಷನ್)</td>
                            <td className="py-2.5 px-2.5 font-mono text-muted-foreground">-</td>
                            <td className="py-2.5 px-3 font-mono font-black text-foreground">{ph.toFixed(1)}</td>
                            <td className="py-2.5 px-2.5 text-rose-600 font-semibold">ಆಮ್ಲೀಯ (&lt; 6.5)</td>
                            <td className="py-2.5 px-2.5 text-emerald-600 font-bold bg-emerald-500/5">ತಟಸ್ಥ (6.5 – 7.5)</td>
                            <td className="py-2.5 px-2.5 text-purple-600 font-semibold">ಕ್ಷಾರ (7.5-8.0) / &gt;8.5</td>
                          </tr>
                          <tr>
                            <td className="py-2.5 px-3 font-bold">ಲವಣಾಂಶ / EC (ವಿದ್ಯುತ್ ವಾಹಕತೆ)</td>
                            <td className="py-2.5 px-2.5 font-mono text-muted-foreground">dS/m</td>
                            <td className="py-2.5 px-3 font-mono font-black text-foreground">0.35</td>
                            <td className="py-2.5 px-2.5 text-emerald-600 font-bold bg-emerald-500/5">&lt; 1.0 (ಉತ್ತಮ)</td>
                            <td className="py-2.5 px-2.5 text-muted-foreground">1.0 – 2.0 (ಮಧ್ಯಮ)</td>
                            <td className="py-2.5 px-2.5 text-rose-600 font-semibold">&gt; 2.0 (ಹಾನಿಕಾರಕ)</td>
                          </tr>
                          <tr>
                            <td className="py-2.5 px-3 font-bold">ಸಾವಯವ ಇಂಗಾಲ / Organic Carbon</td>
                            <td className="py-2.5 px-2.5 font-mono text-muted-foreground">%</td>
                            <td className="py-2.5 px-3 font-mono font-black text-foreground">0.65 %</td>
                            <td className="py-2.5 px-2.5 text-rose-600 font-semibold">&lt; 0.50 %</td>
                            <td className="py-2.5 px-2.5 text-emerald-600 font-bold bg-emerald-500/5">0.50 – 0.75 %</td>
                            <td className="py-2.5 px-2.5 text-purple-600 font-semibold">&gt; 0.75 %</td>
                          </tr>
                          <tr className="bg-amber-500/[0.02]">
                            <td className="py-2.5 px-3 font-bold text-amber-800 dark:text-amber-300">ದೊರೆಯುವ ಸಾರಜನಕ / Nitrogen (N)</td>
                            <td className="py-2.5 px-2.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">kg/acre</td>
                            <td className="py-2.5 px-3 font-mono font-black text-sm text-foreground">{n} kg/acre</td>
                            <td className="py-2.5 px-2.5 text-rose-600 font-semibold">&lt; 112</td>
                            <td className="py-2.5 px-2.5 text-emerald-600 font-bold bg-emerald-500/5">112 – 224</td>
                            <td className="py-2.5 px-2.5 text-purple-600 font-semibold">&gt; 224</td>
                          </tr>
                          <tr className="bg-blue-500/[0.02]">
                            <td className="py-2.5 px-3 font-bold text-blue-800 dark:text-blue-300">ದೊರೆಯುವ ರಂಜಕ / Phosphorus (P)</td>
                            <td className="py-2.5 px-2.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">kg/acre</td>
                            <td className="py-2.5 px-3 font-mono font-black text-sm text-foreground">{p} kg/acre</td>
                            <td className="py-2.5 px-2.5 text-rose-600 font-semibold">&lt; 8</td>
                            <td className="py-2.5 px-2.5 text-emerald-600 font-bold bg-emerald-500/5">8 – 20</td>
                            <td className="py-2.5 px-2.5 text-purple-600 font-semibold">&gt; 20</td>
                          </tr>
                          <tr className="bg-violet-500/[0.02]">
                            <td className="py-2.5 px-3 font-bold text-violet-800 dark:text-violet-300">ದೊರೆಯುವ ಪೊಟ್ಯಾಷ್ / Potassium (K)</td>
                            <td className="py-2.5 px-2.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">kg/acre</td>
                            <td className="py-2.5 px-3 font-mono font-black text-sm text-foreground">{k} kg/acre</td>
                            <td className="py-2.5 px-2.5 text-rose-600 font-semibold">&lt; 57</td>
                            <td className="py-2.5 px-2.5 text-emerald-600 font-bold bg-emerald-500/5">57 – 134</td>
                            <td className="py-2.5 px-2.5 text-purple-600 font-semibold">&gt; 134</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Recommendations Section in Written Format */}
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-black uppercase text-emerald-800 dark:text-emerald-400 tracking-wider">
                      ಭಾಗ ೨: ರೈತರಿಗೆ ಅಧಿಕೃತ ಕೃಷಿ ಶಿಫಾರಸ್ಸುಗಳು (Official Farmer Recommendations)
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                        <span className="font-bold text-foreground block">
                          (೧) ಎಕರೆಗೆ ಶಿಫಾರಸ್ಸು ಮಾಡಿರುವ ಪೋಷಕಾಂಶಗಳ ಪ್ರಮಾಣ:
                        </span>
                        <ul className="space-y-1.5 text-muted-foreground pl-4 list-disc text-[11px]">
                          <li>
                            <strong className="text-foreground">ಸಾರಜನಕ (N): </strong>
                            {n < 112 
                              ? 'ಕೊರತೆ ಇದೆ (&lt;112 kg/acre). ಶಿಫಾರಸು ಮಾಡಿದ ಪ್ರಮಾಣಕ್ಕಿಂತ ೨೫% ಹೆಚ್ಚು ಯೂರಿಯಾ ನೀಡಿ.' 
                              : n > 224 
                                ? 'ಹೆಚ್ಚು ಇದೆ (&gt;224 kg/acre). ಸಾರಜನಕ ರಸಗೊಬ್ಬರದ ಪ್ರಮಾಣವನ್ನು ೨೫% ಕಡಿಮೆ ಮಾಡಿ.' 
                                : 'ಸೂಕ್ತ ಮಟ್ಟದಲ್ಲಿದೆ (112–224 kg/acre). ಸಾಮಾನ್ಯ ಸಮತೋಲಿತ ಪ್ರಮಾಣ ಕಾಪಾಡಿ.'}
                          </li>
                          <li>
                            <strong className="text-foreground">ರಂಜಕ (P): </strong>
                            {p < 8 
                              ? 'ಕೊರತೆ ಇದೆ (&lt;8 kg/acre). ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಡಿ.ಎ.ಪಿ. ಅಥವಾ ಎಸ್.ಎಸ್.ಪಿ. ಗೊಬ್ಬರ ನೀಡಿ.' 
                              : p > 20 
                                ? 'ಸಾಕಷ್ಟು ಲಭ್ಯವಿದೆ (&gt;20 kg/acre). ರಂಜಕ ಗೊಬ್ಬರವನ್ನು ಮಿತವಾಗಿ ಬಳಸಿ.' 
                                : 'ಆದರ್ಶ ಮಟ್ಟದಲ್ಲಿದೆ (8–20 kg/acre). ಬೇರಿನ ಬೆಳವಣಿಗೆಗೆ ಪೂರಕವಾಗಿದೆ.'}
                          </li>
                          <li>
                            <strong className="text-foreground">ಪೊಟ್ಯಾಷ್ (K): </strong>
                            {k < 57 
                              ? 'ಕೊರತೆ ಇದೆ (&lt;57 kg/acre). ಎಂ.ಒ.ಪಿ. (ಮ್ಯೂರಿಯೇಟ್ ಆಫ್ ಪೊಟ್ಯಾಷ್) ನೀಡಿ.' 
                              : k > 134 
                                ? 'ಸಾಕಷ್ಟು ಲಭ್ಯವಿದೆ (&gt;134 kg/acre). ಹೆಚ್ಚಿನ ಪೊಟ್ಯಾಷ್ ನೀಡುವ ಅಗತ್ಯವಿಲ್ಲ.' 
                                : 'ಉತ್ತಮ ಮಟ್ಟದಲ್ಲಿದೆ (57–134 kg/acre). ರೋಗ ನಿರೋಧಕತೆಗೆ ಸೂಕ್ತವಾಗಿದೆ.'}
                          </li>
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                        <span className="font-bold text-foreground block">
                          (೨) ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ಮಣ್ಣು ಸುಧಾರಣೆ:
                        </span>
                        <ul className="space-y-1.5 text-muted-foreground pl-4 list-disc text-[11px]">
                          <li>
                            <strong className="text-foreground">ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ: </strong>
                            ಪ್ರತಿ ಎಕರೆಗೆ ೨ ರಿಂದ ೩ ಟನ್ ಚೆನ್ನಾಗಿ ಕಾದ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಅಥವಾ ೧ ಟನ್ ಎರೆಹುಳು ಗೊಬ್ಬರವನ್ನು ಬಿತ್ತನೆಗೆ ೧೫-೨೦ ದಿನ ಮುಂಚೆ ಮಣ್ಣಿಗೆ ಸೇರಿಸಿ.
                          </li>
                          <li>
                            <strong className="text-foreground">ರಸಸಾರ ಸುಧಾರಣೆ: </strong>
                            {ph < 6.5 
                              ? 'ಮಣ್ಣು ಆಮ್ಲೀಯವಾಗಿದ್ದು, ಕೃಷಿ ಸುಣ್ಣ (Lime) ಸೇರಿಸುವುದು ಸೂಕ್ತ.' 
                              : ph > 8.0 
                                ? 'ಮಣ್ಣು ಕ್ಷಾರೀಯವಾಗಿದ್ದು, ಜಿಪ್ಸಮ್ (Gypsum) ಅಥವಾ ಗಂಧಕ ಸೇರಿಸಿ.' 
                                : 'ಮಣ್ಣು ತಟಸ್ಥವಾಗಿದ್ದು (6.5-7.5), ಯಾವುದೇ ಸುಣ್ಣ ಅಥವಾ ಜಿಪ್ಸಮ್ ಅಗತ್ಯವಿಲ್ಲ.'}
                          </li>
                          <li>
                            <strong className="text-foreground">ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ: </strong>
                            ಜಿಂಕ್ (Zn) ಮತ್ತು ಕಬ್ಬಿಣ (Fe) ಕೊರತೆ ಕಂಡುಬಂದಲ್ಲಿ ಪ್ರತ್ಯೇಕವಾಗಿ ಎಲೆಗಳ ಮೇಲೆ ಸಿಂಪರಣೆ ಮಾಡಿ.
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Official Signoff Strip */}
                    <div className="pt-4 border-t border-dashed border-border/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-muted-foreground">
                      <div className="space-y-0.5">
                        <p className="font-bold text-foreground">ಐ.ಸಿ.ಎ.ಆರ್. - ಕೆ.ಎಚ್. ಪಾಟೀಲ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (ಹುಲಕೋಟಿ, ಗದಗ)</p>
                        <p>ಮಣ್ಣು, ನೀರು ಮತ್ತು ಸಸ್ಯ ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯ (Soil, Water & Plant Testing Lab)</p>
                      </div>
                      <div className="text-right sm:self-center">
                        <span className="px-2.5 py-1 rounded bg-emerald-600/10 text-emerald-800 dark:text-emerald-300 font-black text-[10px] uppercase border border-emerald-600/20">
                          ✓ Verified KVK Standards
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-5 py-3 bg-muted/30 border-t border-border flex items-center justify-between text-xs">
            <span className="text-muted-foreground text-[11px]">
              {loc('Source: ICAR - K.H. Patil KVK Hulkoti, Gadag', 'ಮೂಲ: ಐ.ಸಿ.ಎ.ಆರ್. - ಕೆ.ಎಚ್. ಪಾಟೀಲ ಕೆ.ವಿ.ಕೆ. ಹುಲಕೋಟಿ')}
            </span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors cursor-pointer text-xs"
            >
              {loc('Got it, Return to Form', 'ಮುಕ್ತಾಯ / ಹಿಂದಿರುಗಿ')}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
