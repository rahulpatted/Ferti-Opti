import { motion } from 'framer-motion';
import { Lightbulb, TrendingUp, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface WhyReason {
  icon: string;
  text: string;
}

interface WhyCardProps {
  title: string;
  recommendation: string;
  reasons: WhyReason[];
  benefit: string;
  benefitDetail?: string;
  riskIfIgnored: string;
  accentColor?: 'amber' | 'emerald' | 'rose' | 'blue' | 'purple';
  defaultOpen?: boolean;
}

const COLOR_MAP = {
  amber:   { border: 'border-amber-500/30',   bg: 'bg-amber-500/8',    text: 'text-amber-700 dark:text-amber-400',   badge: 'bg-amber-500/15 border-amber-500/30'   },
  emerald: { border: 'border-emerald-500/30', bg: 'bg-emerald-500/8',  text: 'text-emerald-700 dark:text-emerald-400', badge: 'bg-emerald-500/15 border-emerald-500/30' },
  rose:    { border: 'border-rose-500/30',    bg: 'bg-rose-500/8',     text: 'text-rose-600 dark:text-rose-400',     badge: 'bg-rose-500/15 border-rose-500/30'     },
  blue:    { border: 'border-blue-500/30',    bg: 'bg-blue-500/8',     text: 'text-blue-600 dark:text-blue-400',     badge: 'bg-blue-500/15 border-blue-500/30'     },
  purple:  { border: 'border-purple-500/30',  bg: 'bg-purple-500/8',   text: 'text-purple-600 dark:text-purple-400', badge: 'bg-purple-500/15 border-purple-500/30'  },
};

export default function WhyCard({
  title, recommendation, reasons, benefit, benefitDetail,
  riskIfIgnored, accentColor = 'amber', defaultOpen = false,
}: WhyCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const C = COLOR_MAP[accentColor];

  return (
    <div className={`rounded-2xl border ${C.border} bg-card shadow-sm overflow-hidden`}>
      {/* Header row — always visible */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-3 p-4 text-left cursor-pointer hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-8 h-8 rounded-xl ${C.bg} flex items-center justify-center shrink-0`}>
            <Lightbulb className={`w-4 h-4 ${C.text}`} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase font-black text-muted-foreground tracking-wider">{title}</p>
            <p className={`text-sm font-black ${C.text} truncate`}>{recommendation}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`px-2.5 py-1 rounded-lg border text-[9px] font-black ${C.badge} ${C.text} hidden sm:block`}>
            Why?
          </span>
          {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </button>

      {/* Expanded reasoning body */}
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="overflow-hidden"
      >
        <div className="px-4 pb-4 space-y-3">
          {/* Reasons */}
          <div className={`p-3.5 rounded-xl ${C.bg} border ${C.border} space-y-2`}>
            <p className={`text-[10px] uppercase font-black ${C.text} flex items-center gap-1.5`}>
              🔍 Why This Recommendation?
            </p>
            <div className="space-y-1.5">
              {reasons.map((r, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-sm shrink-0">{r.icon}</span>
                  <p className="text-[11px] font-semibold text-foreground leading-snug">{r.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Benefit */}
          <div className="p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-500/25 space-y-1">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <p className="text-[10px] uppercase font-black text-emerald-700 dark:text-emerald-400">Expected Benefit</p>
            </div>
            <p className="text-sm font-black text-emerald-700 dark:text-emerald-400">{benefit}</p>
            {benefitDetail && <p className="text-[10px] text-emerald-700/70 dark:text-emerald-400/70">{benefitDetail}</p>}
          </div>

          {/* Risk if ignored */}
          <div className="p-3.5 rounded-xl bg-rose-500/8 border border-rose-500/25 space-y-1">
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <p className="text-[10px] uppercase font-black text-rose-600 dark:text-rose-400">If Ignored</p>
            </div>
            <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 leading-snug">{riskIfIgnored}</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
