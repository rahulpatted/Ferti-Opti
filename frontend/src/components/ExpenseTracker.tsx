import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, TrendingDown, TrendingUp, DollarSign, ShoppingCart } from 'lucide-react';

interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
}

interface ExpenseTrackerProps {
  predictedCost: number;
  cropName: string;
  language?: 'en' | 'hi' | 'kn';
}

const CATEGORIES = [
  { label: 'Seeds',      emoji: '🌱', color: 'text-emerald-700 dark:text-emerald-400',  bg: 'bg-emerald-500/10 border-emerald-500/20' },
  { label: 'Fertilizer', emoji: '🧪', color: 'text-amber-700 dark:text-amber-400',     bg: 'bg-amber-500/10 border-amber-500/20'    },
  { label: 'Pesticide',  emoji: '🐛', color: 'text-rose-600 dark:text-rose-400',       bg: 'bg-rose-500/10 border-rose-500/20'      },
  { label: 'Labor',      emoji: '👷', color: 'text-blue-600 dark:text-blue-400',       bg: 'bg-blue-500/10 border-blue-500/20'      },
  { label: 'Irrigation', emoji: '💧', color: 'text-cyan-600 dark:text-cyan-400',       bg: 'bg-cyan-500/10 border-cyan-500/20'      },
  { label: 'Equipment',  emoji: '🚜', color: 'text-purple-600 dark:text-purple-400',   bg: 'bg-purple-500/10 border-purple-500/20'  },
  { label: 'Other',      emoji: '📦', color: 'text-muted-foreground',                  bg: 'bg-secondary border-border'             },
];

function L(en: string, hi: string, kn: string, lang?: 'en' | 'hi' | 'kn') {
  return lang === 'hi' ? hi : lang === 'kn' ? kn : en;
}

export default function ExpenseTracker({ predictedCost, cropName, language = 'en' }: ExpenseTrackerProps) {
  const STORAGE_KEY = `expense_tracker_${cropName}`;

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [form, setForm] = useState({ category: 'Seeds', description: '', amount: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses, STORAGE_KEY]);

  const totalActual = expenses.reduce((s, e) => s + e.amount, 0);
  const diff = totalActual - predictedCost;
  const pct = predictedCost > 0 ? Math.min(100, (totalActual / predictedCost) * 100) : 0;

  const byCategory = CATEGORIES.map(cat => ({
    ...cat,
    total: expenses.filter(e => e.category === cat.label).reduce((s, e) => s + e.amount, 0),
  }));

  function addExpense() {
    const amount = parseFloat(form.amount);
    if (!form.description || isNaN(amount) || amount <= 0) return;
    setExpenses(prev => [{
      id: Date.now().toString(),
      category: form.category,
      description: form.description,
      amount,
      date: new Date().toLocaleDateString('en-IN'),
    }, ...prev]);
    setForm({ category: 'Seeds', description: '', amount: '' });
    setShowForm(false);
  }

  function removeExpense(id: string) {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }

  const loc = (en: string, hi: string, kn: string) => L(en, hi, kn, language);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-violet-500/30 bg-gradient-to-br from-violet-500/8 via-background to-background shadow-xl p-6">
        <div className="absolute top-0 right-0 w-40 h-40 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-violet-500/15 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black text-violet-700 dark:text-violet-400 tracking-wider">
                  {loc('💸 Expense Tracker', '💸 खर्च ट्रैकर', '💸 ವೆಚ್ಚ ಟ್ರ್ಯಾಕರ್')}
                </p>
                <p className="text-xs text-muted-foreground">{loc('Actual vs Predicted Cost', 'वास्तविक बनाम अनुमानित', 'ವಾಸ್ತವ ಮತ್ತು ಅಂದಾಜು ವೆಚ್ಚ')}</p>
              </div>
            </div>
            <button
              onClick={() => setShowForm(s => !s)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {loc('Add Expense', 'खर्च जोड़ें', 'ವೆಚ್ಚ ಸೇರಿಸಿ')}
            </button>
          </div>

          {/* Actual vs Predicted */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-4 rounded-2xl bg-background border border-rose-500/20 space-y-1">
              <p className="text-[9px] uppercase font-bold text-muted-foreground">{loc('Actual Spent', 'वास्तविक खर्च', 'ವಾಸ್ತವ ವೆಚ್ಚ')}</p>
              <p className="text-xl font-black text-rose-600 dark:text-rose-400">₹{totalActual.toLocaleString('en-IN')}</p>
              <p className="text-[10px] text-muted-foreground">{expenses.length} {loc('entries', 'एंट्री', 'ನಮೂದುಗಳು')}</p>
            </div>
            <div className="p-4 rounded-2xl bg-background border border-emerald-500/20 space-y-1">
              <p className="text-[9px] uppercase font-bold text-muted-foreground">{loc('Predicted Cost', 'अनुमानित लागत', 'ಅಂದಾಜು ಲಾಗಾಯಿತು')}</p>
              <p className="text-xl font-black text-emerald-700 dark:text-emerald-400">₹{predictedCost.toLocaleString('en-IN')}</p>
              <p className="text-[10px] text-muted-foreground">{loc('By AI model', 'AI मॉडल द्वारा', 'AI ಮಾದರಿ ಮೂಲಕ')}</p>
            </div>
          </div>

          {/* Budget bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-bold">
              <span className="text-muted-foreground">{loc('Budget Used', 'बजट उपयोग', 'ಬಜೆಟ್ ಬಳಕೆ')}</span>
              <span className={pct > 90 ? 'text-rose-600 dark:text-rose-400' : pct > 70 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}>
                {pct.toFixed(1)}%
              </span>
            </div>
            <div className="h-4 rounded-full bg-secondary overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${pct > 100 ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                animate={{ width: `${Math.min(100, pct)}%` }}
                transition={{ duration: 0.6 }}
              />
            </div>
            <p className={`text-[10px] font-bold flex items-center gap-1 ${diff < 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {diff < 0
                ? <><TrendingDown className="w-3 h-3" /> ₹{Math.abs(diff).toLocaleString('en-IN')} {loc('under budget', 'बजट से कम', 'ಬಜೆಟ್‌ಗಿಂತ ಕಡಿಮೆ')}</>
                : diff === 0
                ? <>{loc('Exactly on budget', 'बिल्कुल बजट पर', 'ಬಜೆಟ್ ಸರಿಯಾಗಿ')}</>
                : <><TrendingUp className="w-3 h-3" /> ₹{diff.toLocaleString('en-IN')} {loc('over budget', 'बजट से अधिक', 'ಬಜೆಟ್‌ಗಿಂತ ಹೆಚ್ಚು')}</>
              }
            </p>
          </div>
        </div>
      </div>

      {/* Add Expense Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-5 rounded-2xl border border-violet-500/25 bg-card shadow-sm space-y-4">
              <p className="text-xs font-black text-foreground uppercase tracking-wider">{loc('New Expense Entry', 'नई खर्च एंट्री', 'ಹೊಸ ವೆಚ್ಚ ನಮೂದು')}</p>

              {/* Category pills */}
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.label}
                    onClick={() => setForm(f => ({ ...f, category: cat.label }))}
                    className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${form.category === cat.label ? cat.bg + ' ' + cat.color : 'border-border bg-background text-muted-foreground hover:bg-muted'}`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder={loc('Description (e.g. Urea 50kg)', 'विवरण (उदा. यूरिया 50 किग्रा)', 'ವಿವರ (ಉದಾ. ಯೂರಿಯಾ 50 ಕೆಜಿ)')}
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="col-span-2 px-3 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                />
                <input
                  type="number"
                  placeholder={loc('Amount (₹)', 'राशि (₹)', 'ಮೊತ್ತ (₹)')}
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  className="px-3 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={addExpense}
                  className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs cursor-pointer transition-all"
                >
                  {loc('Save Expense', 'खर्च सहेजें', 'ವೆಚ್ಚ ಉಳಿಸಿ')}
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl border border-border bg-background text-foreground font-bold text-xs cursor-pointer hover:bg-muted transition-all"
                >
                  {loc('Cancel', 'रद्द करें', 'ರದ್ದುಗೊಳಿಸಿ')}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category breakdown */}
      <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3">
        <p className="text-xs font-black text-foreground uppercase tracking-wider flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          {loc('Spending by Category', 'श्रेणी के अनुसार खर्च', 'ವರ್ಗದ ಅನುಸಾರ ವೆಚ್ಚ')}
        </p>
        <div className="space-y-2">
          {byCategory.filter(c => c.total > 0).map((cat, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-base w-6 shrink-0">{cat.emoji}</span>
              <span className="text-[11px] font-bold text-foreground w-20 shrink-0">{cat.label}</span>
              <div className="flex-1 h-2.5 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${cat.bg.split(' ')[0].replace('bg-', 'bg-').replace('/10', '/60')}`}
                  animate={{ width: totalActual > 0 ? `${(cat.total / totalActual) * 100}%` : '0%' }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <span className={`text-[11px] font-black ${cat.color} w-20 text-right shrink-0`}>
                ₹{cat.total.toLocaleString('en-IN')}
              </span>
            </div>
          ))}
          {byCategory.every(c => c.total === 0) && (
            <p className="text-xs text-muted-foreground text-center py-4">
              {loc('No expenses recorded yet. Add your first expense above.', 'अभी कोई खर्च दर्ज नहीं। ऊपर से पहला खर्च जोड़ें।', 'ಇನ್ನೂ ವೆಚ್ಚ ದಾಖಲಿಸಿಲ್ಲ. ಮೇಲಿನಿಂದ ಮೊದಲ ವೆಚ್ಚ ಸೇರಿಸಿ.')}
            </p>
          )}
        </div>
      </div>

      {/* Expense list */}
      {expenses.length > 0 && (
        <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3">
          <p className="text-xs font-black text-foreground uppercase tracking-wider">{loc('All Entries', 'सभी एंट्री', 'ಎಲ್ಲಾ ನಮೂದುಗಳು')}</p>
          <div className="space-y-2">
            <AnimatePresence>
              {expenses.map((exp) => {
                const cat = CATEGORIES.find(c => c.label === exp.category) || CATEGORIES[6];
                return (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className={`flex items-center gap-3 p-3 rounded-xl border ${cat.bg}`}
                  >
                    <span className="text-base shrink-0">{cat.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-foreground truncate">{exp.description}</p>
                      <p className="text-[9px] text-muted-foreground">{exp.category} · {exp.date}</p>
                    </div>
                    <span className={`text-sm font-black ${cat.color} shrink-0`}>₹{exp.amount.toLocaleString('en-IN')}</span>
                    <button
                      onClick={() => removeExpense(exp.id)}
                      className="w-6 h-6 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 flex items-center justify-center transition-all cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3 h-3 text-rose-500" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          {/* Clear all */}
          <button
            onClick={() => { if (window.confirm('Clear all expenses?')) setExpenses([]); }}
            className="w-full py-2 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-600 dark:text-rose-400 text-[10px] font-bold hover:bg-rose-500/10 transition-all cursor-pointer"
          >
            {loc('Clear All Records', 'सभी रिकॉर्ड हटाएं', 'ಎಲ್ಲಾ ದಾಖಲೆ ತೆರವು')}
          </button>
        </div>
      )}
    </div>
  );
}
