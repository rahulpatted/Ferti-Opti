import React from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, Sprout, CloudSun, Calendar, Droplets, 
  ShieldAlert, FlaskConical, BarChart3, Clock, DollarSign,
  Info, ShieldCheck 
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface AiFarmingAssistantCardProps {
  assistantPoints?: string[];
  finalRecommendation?: string;
  statutoryDisclaimer?: string;
}

export const AiFarmingAssistantCard: React.FC<AiFarmingAssistantCardProps> = ({
  assistantPoints = [],
  finalRecommendation,
  statutoryDisclaimer,
}) => {
  const { language } = useLanguage();

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  // Helper icon selector based on index or point content
  const getPointIcon = (index: number, text: string) => {
    if (index === 0) return <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />;
    const lower = text.toLowerCase();
    if (lower.includes('soil') || lower.includes('मिट्टी') || lower.includes('ಮಣ್ಣ')) {
      return <Sprout className="w-4 h-4 text-amber-600 shrink-0" />;
    }
    if (lower.includes('climate') || lower.includes('weather') || lower.includes('मौसम') || lower.includes('ಹವಾಮಾನ')) {
      return <CloudSun className="w-4 h-4 text-sky-500 shrink-0" />;
    }
    if (lower.includes('sowing') || lower.includes('बुआई') || lower.includes('ಬಿತ್ತನೆ')) {
      return <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />;
    }
    if (lower.includes('irrigation') || lower.includes('water') || lower.includes('सिंचाई') || lower.includes('ನೀರಾವರಿ')) {
      return <Droplets className="w-4 h-4 text-blue-500 shrink-0" />;
    }
    if (lower.includes('disease') || lower.includes('pest') || lower.includes('रोग') || lower.includes('ರೋಗ')) {
      return <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />;
    }
    if (lower.includes('fertilizer') || lower.includes('npk') || lower.includes('उर्वरक') || lower.includes('ಗೊಬ್ಬರ')) {
      return <FlaskConical className="w-4 h-4 text-purple-500 shrink-0" />;
    }
    if (lower.includes('yield') || lower.includes('उपज') || lower.includes('ಇಳುವರಿ')) {
      return <BarChart3 className="w-4 h-4 text-emerald-600 shrink-0" />;
    }
    if (lower.includes('harvest') || lower.includes('कटाई') || lower.includes('ಕೊಯ್ಲು')) {
      return <Clock className="w-4 h-4 text-amber-500 shrink-0" />;
    }
    if (lower.includes('profit') || lower.includes('roi') || lower.includes('लाभ') || lower.includes('ಲಾಭ')) {
      return <DollarSign className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />;
    }
    return <Info className="w-4 h-4 text-muted-foreground shrink-0" />;
  };

  return (
    <div className="w-full bg-card border border-border rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 block">
              {loc("Deterministic Cross-Stage AI Synthesis", "नियतात्मक क्रॉस-स्टेज एआई संश्लेषण", "೧೫ ಹಂತಗಳ ಕೃಷಿ ನಿರ್ಧಾರ ವರದಿ")}
            </span>
            <h2 className="text-xl font-serif font-black text-foreground">
              {loc("10-Point AI Farming Assistant Briefing", "10-बिंदु एआई कृषि सहायक ब्रीफिंग", "೧೦-ಅಂಶಗಳ ಎಐ ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ")}
            </h2>
          </div>
        </div>

        {/* Final Recommendation Pill if available */}
        {finalRecommendation && (
          <div className="self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
            {finalRecommendation}
          </div>
        )}
      </div>

      {/* 10-Point List */}
      <div className="space-y-3">
        {assistantPoints && assistantPoints.length > 0 ? (
          assistantPoints.map((pointText, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`p-3.5 rounded-2xl border text-xs leading-relaxed flex items-start gap-3 transition-colors ${
                idx === 0 
                  ? 'bg-emerald-500/5 border-emerald-500/20 font-bold text-foreground' 
                  : 'bg-background/40 border-border hover:bg-background/80 text-muted-foreground'
              }`}
            >
              <div className="mt-0.5">{getPointIcon(idx, pointText)}</div>
              <p className="flex-1 font-medium text-foreground">{pointText.replace(/^•\s*/, '')}</p>
            </motion.div>
          ))
        ) : (
          <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-600 dark:text-amber-400">
            {loc("AI Assistant briefing is currently unavailable.", "एआई सहायक ब्रीफिंग वर्तमान में अनुपलब्ध है।", "ಎಐ ಕೃಷಿ ಸಹಾಯಕ ವರದಿ ಸದ್ಯಕ್ಕೆ ಲಭ್ಯವಿಲ್ಲ.")}
          </div>
        )}
      </div>

      {/* Statutory & Non-Prescriptive Model Disclaimer */}
      <div className="pt-2 border-t border-border/60">
        <div className="p-3.5 rounded-2xl bg-secondary/40 border border-border/80 text-[11px] text-muted-foreground flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-normal">
            <span className="font-bold text-foreground">
              {loc("Statutory Governance Grounding: ", "वैधानिक शासन आधार: ", "ವೈಜ್ಞಾನಿಕ ಆಧಾರ: ")}
            </span>
            {statutoryDisclaimer || loc(
              "UAS Dharwad PoP provides regional reference benchmarks. Stage 15 economic and yield projections are model outputs and do not guarantee financial returns.",
              "यूएएस धारवाड़ पीओपी क्षेत्रीय संदर्भ बेंचमार्क प्रदान करता है। चरण 15 आर्थिक और उपज अनुमान मॉडल आउटपुट हैं और वित्तीय रिटर्न की गारंटी नहीं देते हैं।",
              "ಯುಎಎಸ್ ಧಾರವಾಡ ಕೃಷಿ ಕೈಪಿಡಿಯು ಪ್ರಾದೇಶಿಕ ಮಾರ್ಗಸೂಚಿಯಾಗಿದೆ. ಇಳುವರಿ ಮತ್ತು ಆದಾಯದ ಅಂದಾಜುಗಳು ಕೃಷಿ ಮಾದರಿಯ ಫಲಿತಾಂಶಗಳಾಗಿದ್ದು ನಿಶ್ಚಿತ ಲಾಭದ ಖಾತರಿಯಲ್ಲ."
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AiFarmingAssistantCard;
