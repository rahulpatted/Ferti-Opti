import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';

interface TodaysLearningProps {
  currentDay: number;
  duration: number;
  language?: 'en' | 'hi' | 'kn';
}

function L(en: string, hi: string, kn: string, lang?: 'en' | 'hi' | 'kn') {
  return lang === 'hi' ? hi : lang === 'kn' ? kn : en;
}

type LessonKey = 'landprep' | 'sowing' | 'vegetative' | 'flowering' | 'grainfilling' | 'maturity' | 'harvest';

interface Lesson {
  title: { en: string; hi: string; kn: string };
  body: { en: string; hi: string; kn: string };
  symptoms: string[];
  tip: { en: string; hi: string; kn: string };
  color: string;
  bg: string;
  border: string;
  emoji: string;
}

const LESSONS: Record<LessonKey, Lesson> = {
  landprep: {
    emoji: '🚜',
    color: 'text-orange-700 dark:text-orange-400',
    bg: 'bg-orange-500/8',
    border: 'border-orange-500/25',
    title: { en: 'Why Soil Preparation Matters', hi: 'मिट्टी तैयारी क्यों जरूरी है', kn: 'ಮಣ್ಣು ತಯಾರಿ ಏಕೆ ಮುಖ್ಯ' },
    body: { en: 'Deep tillage breaks hardpan layers, improves aeration, and allows roots to penetrate deeper. Proper land preparation can boost germination rates by up to 15% and improve water retention by 20%.', hi: 'गहरी जुताई कठोर परतों को तोड़ती है, वायु संचार सुधारती है, और जड़ों को गहराई तक जाने देती है। उचित भूमि तैयारी अंकुरण दर 15% और जल धारण 20% बढ़ा सकती है।', kn: 'ಆಳ ಉಳುಮೆ ಗಟ್ಟಿಯಾದ ಪದರಗಳನ್ನು ಒಡೆಯುತ್ತದೆ, ಗಾಳಿ ಸಂಚಾರ ಸುಧಾರಿಸುತ್ತದೆ. ಸರಿಯಾದ ಭೂ ತಯಾರಿ ಮೊಳಕೆ 15% ಮತ್ತು ನೀರು ಹಿಡಿಕೆ 20% ಹೆಚ್ಚಿಸುತ್ತದೆ.' },
    symptoms: ['Hard, compacted topsoil', 'Poor water drainage', 'Weak germination'],
    tip: { en: 'Add 2 tonnes FYM/acre before final ploughing for best results.', hi: 'अंतिम जुताई से पहले 2 टन/एकड़ FYM मिलाएं।', kn: 'ಕೊನೆಯ ಉಳುಮೆ ಮೊದಲು ಎಕರೆಗೆ 2 ಟನ್ FYM ಸೇರಿಸಿ.' },
  },
  sowing: {
    emoji: '🌱',
    color: 'text-yellow-700 dark:text-yellow-400',
    bg: 'bg-yellow-500/8',
    border: 'border-yellow-500/25',
    title: { en: 'Why Seed Rate & Timing Matter', hi: 'बीज दर और समय क्यों मायने रखता है', kn: 'ಬೀಜ ಪ್ರಮಾಣ ಮತ್ತು ಸಮಯ ಏಕೆ ಮುಖ್ಯ' },
    body: { en: 'Correct seed rate prevents overcrowding which causes competition for light and nutrients. Seeds sown too early in low temperatures fail to germinate; too late misses the ideal growth window. Timing affects final yield by up to 20%.', hi: 'सही बीज दर अत्यधिक भीड़ को रोकती है जो प्रकाश और पोषण प्रतिस्पर्धा उत्पन्न करती है। बहुत जल्दी बोने पर ठंडे तापमान में अंकुरण विफल होता है।', kn: 'ಸರಿಯಾದ ಬೀಜ ಪ್ರಮಾಣ ಭೀಡು ತಡೆಯುತ್ತದೆ. ಬಹಳ ಬೇಗ ಬಿತ್ತಿದರೆ ಶೀತ ತಾಪಮಾನದಲ್ಲಿ ಮೊಳಕೆ ವಿಫಲ. ಸಮಯ ಅಂತಿಮ ಇಳುವರಿಯ 20% ಪ್ರಭಾವಿಸಬಹುದು.' },
    symptoms: ['Uneven plant stand', 'Poor emergence', 'Patchy fields'],
    tip: { en: 'Treat seeds with Rhizobium or Trichoderma bioinoculants before sowing.', hi: 'बुआई से पहले राइजोबियम या ट्राइकोडर्मा से बीज उपचार करें।', kn: 'ಬಿತ್ತನೆ ಮೊದಲು ರೈಜೋಬಿಯಮ್ ಅಥವಾ ಟ್ರೈಕೋಡರ್ಮಾದಿಂದ ಬೀಜ ಶುದ್ಧಿ ಮಾಡಿ.' },
  },
  vegetative: {
    emoji: '🌿',
    color: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-500/8',
    border: 'border-emerald-500/25',
    title: { en: 'Why Nitrogen Matters', hi: 'नाइट्रोजन क्यों जरूरी है', kn: 'ಸಾರಜನಕ ಏಕೆ ಮುಖ್ಯ' },
    body: { en: 'Nitrogen is the primary building block of chlorophyll and amino acids. During the vegetative stage, the plant rapidly expands its leaf area to capture sunlight. A nitrogen deficiency at this stage directly reduces photosynthesis and final yield.', hi: 'नाइट्रोजन क्लोरोफिल और अमीनो एसिड का प्राथमिक निर्माण खंड है। वानस्पतिक अवस्था में पौधा सूर्यप्रकाश पकड़ने के लिए पत्ती क्षेत्र बढ़ाता है।', kn: 'ಸಾರಜನಕ ಕ್ಲೋರೋಫಿಲ್ ಮತ್ತು ಅಮಿನೋ ಆಮ್ಲಗಳ ಮುಖ್ಯ ಘಟಕ. ಸಸ್ಯ ಹಂತದಲ್ಲಿ ಎಲೆ ವಿಸ್ತಾರ ಹೆಚ್ಚಿಸಿ ಬೆಳಕು ಹಿಡಿಯುತ್ತದೆ. ಕೊರತೆ ಇಳುವರಿ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.' },
    symptoms: ['Yellow/pale green leaves', 'Stunted plant growth', 'Thin stems'],
    tip: { en: 'Apply 50% of your Urea dose at vegetative stage for maximum leaf development.', hi: 'वानस्पतिक अवस्था में यूरिया की 50% खुराक डालें।', kn: 'ಸಸ್ಯ ಹಂತದಲ್ಲಿ 50% ಯೂರಿಯಾ ಕಂತು ನೀಡಿ.' },
  },
  flowering: {
    emoji: '🌸',
    color: 'text-pink-700 dark:text-pink-400',
    bg: 'bg-pink-500/8',
    border: 'border-pink-500/25',
    title: { en: 'The Role of Potassium in Flowering', hi: 'फूल आने में पोटेशियम की भूमिका', kn: 'ಹೂಬಿಡುವಿಕೆಯಲ್ಲಿ ಪೋಟ್ಯಾಸಿಯಮ್ ಪಾತ್ರ' },
    body: { en: 'Potassium regulates stomatal opening, strengthens cell walls, and helps transport sugars to flowers and developing grains. At flowering, potassium directly impacts the number of grains set per plant — the single biggest yield determinant.', hi: 'पोटेशियम रंध्र खुलने को नियंत्रित करता है, कोशिका भित्तियों को मजबूत करता है। फूल आने पर पोटेशियम प्रति पौधे अनाज संख्या को प्रभावित करता है।', kn: 'ಪೋಟ್ಯಾಸಿಯಮ್ ರಂಧ್ರ ತೆರೆಯುವಿಕೆ ನಿಯಂತ್ರಿಸಿ, ಕೋಶ ಗೋಡೆ ಬಲಪಡಿಸುತ್ತದೆ. ಹೂಬಿಡುವ ಹಂತದಲ್ಲಿ ಕಾಳು ಸಂಖ್ಯೆ ನಿರ್ಧಾರ ಮಾಡುತ್ತದೆ.' },
    symptoms: ['Poor flower retention', 'Early flower drop', 'Few grains per head'],
    tip: { en: 'Apply MOP at flowering + avoid irrigation 2 days before/after flowering for better pollination.', hi: 'फूल आने पर MOP डालें + परागण के 2 दिन पहले/बाद सिंचाई बंद रखें।', kn: 'ಹೂಬಿಡುವ ಹಂತದಲ್ಲಿ MOP ನೀಡಿ + ಪರಾಗ ಸ್ಪರ್ಶ 2 ದಿನ ಮೊದಲು/ನಂತರ ನೀರಾವರಿ ತಡೆಯಿರಿ.' },
  },
  grainfilling: {
    emoji: '🌾',
    color: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-500/8',
    border: 'border-amber-500/25',
    title: { en: 'Why Irrigation Timing Affects Grain Quality', hi: 'सिंचाई का समय दाने की गुणवत्ता को क्यों प्रभावित करता है', kn: 'ನೀರಾವರಿ ಸಮಯ ಕಾಳಿನ ಗುಣಮಟ್ಟ ಏಕೆ ಪ್ರಭಾವಿಸುತ್ತದೆ' },
    body: { en: 'During grain filling, water drives sucrose transport from leaves to the developing grain. Moisture stress at this stage causes "hollow grain" syndrome — husks form but grains do not fill. This is the most sensitive irrigation period.', hi: 'दाना भरते समय पानी पत्तियों से विकसित हो रहे दाने में शर्करा परिवहन करता है। इस अवस्था में नमी की कमी "खोखले दाने" उत्पन्न करती है।', kn: 'ಕಾಳು ತುಂಬುವ ಸಮಯ ನೀರು ಎಲೆಗಳಿಂದ ಕಾಳಿಗೆ ಸಕ್ಕರೆ ಸಾಗಿಸುತ್ತದೆ. ಒತ್ತಡ "ಟೊಳ್ಳು ಕಾಳು" ಉಂಟು ಮಾಡುತ್ತದೆ — ಅತ್ಯಂತ ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ಅವಧಿ.' },
    symptoms: ['Lightweight grain', 'Shrunken kernels', 'Poor milling quality'],
    tip: { en: 'Maintain consistent soil moisture at 70-80% field capacity during grain filling for maximum grain weight.', hi: 'दाना भरने के दौरान मिट्टी की नमी 70-80% रखें।', kn: 'ಕಾಳು ತುಂಬುವ ಸಮಯ ಮಣ್ಣಿನ ತೇವ 70-80% ಫೀಲ್ಡ್ ಕ್ಯಾಪಾಸಿಟಿ ಕಾಪಾಡಿ.' },
  },
  maturity: {
    emoji: '🟡',
    color: 'text-orange-700 dark:text-orange-400',
    bg: 'bg-orange-500/8',
    border: 'border-orange-500/25',
    title: { en: 'When to Stop Irrigating', hi: 'सिंचाई कब बंद करें', kn: 'ನೀರಾವರಿ ಯಾವಾಗ ನಿಲ್ಲಿಸಬೇಕು' },
    body: { en: 'Stopping irrigation 10-14 days before harvest allows the grain to dry down naturally to safe storage moisture levels (12-14%). Wet fields also make mechanical harvesting difficult and increase grain losses during cutting.', hi: 'कटाई से 10-14 दिन पहले सिंचाई बंद करने से दाना सुरक्षित भंडारण नमी (12-14%) तक सूख जाता है।', kn: 'ಕಟಾವಿಗೆ 10-14 ದಿನ ಮೊದಲು ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ ಕಾಳು ಸ್ವಾಭಾವಿಕವಾಗಿ ಒಣಗಲಿ (12-14% ತೇವ).' },
    symptoms: ['Delayed field drying', 'Grain mold risk', 'Harvester stuck in mud'],
    tip: { en: 'Check grain moisture with a moisture meter — harvest below 14% for safe storage.', hi: 'दाने की नमी मीटर से जाँचें — सुरक्षित भंडारण के लिए 14% से कम पर काटें।', kn: 'ಮಾಯ್ಸ್ಚರ್ ಮೀಟರ್‌ನಿಂದ ಕಾಳಿನ ತೇವ ಪರೀಕ್ಷಿಸಿ — 14% ಕೆಳಗಿದ್ದಾಗ ಕಟಾವು ಮಾಡಿ.' },
  },
  harvest: {
    emoji: '🚜',
    color: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-500/8',
    border: 'border-emerald-500/25',
    title: { en: 'Market Timing — When to Sell for Maximum Profit', hi: 'बाजार समय — अधिकतम लाभ के लिए कब बेचें', kn: 'ಮಾರುಕಟ್ಟೆ ಸಮಯ — ಗರಿಷ್ಠ ಲಾಭಕ್ಕೆ ಯಾವಾಗ ಮಾರಬೇಕು' },
    body: { en: 'Post-harvest is a critical business decision. Selling immediately at harvest (when all farmers sell) typically gives the lowest price. Storing for 30-60 days, when supply drops, often gives 8-15% higher prices — if you have proper storage.', hi: 'कटाई के बाद बेचना एक महत्वपूर्ण व्यावसायिक निर्णय है। कटाई पर तुरंत बेचने से अक्सर सबसे कम मूल्य मिलता है। 30-60 दिन भंडारण से 8-15% अधिक मूल्य संभव।', kn: 'ಕಟಾವಿನ ನಂತರ ಮಾರಾಟ ಮುಖ್ಯ ವ್ಯಾಪಾರ ನಿರ್ಧಾರ. ತಕ್ಷಣ ಮಾರಾಟ ಸಾಮಾನ್ಯವಾಗಿ ಅಮ ಬೆಲೆ ನೀಡುತ್ತದೆ. 30-60 ದಿನ ಸಂಗ್ರಹ 8-15% ಹೆಚ್ಚಿನ ಬೆಲೆ ಕೊಡಬಹುದು.' },
    symptoms: ['Price crash at harvest', 'Storage losses from moisture', 'Delayed payment from traders'],
    tip: { en: 'Register with APMC mandi and use e-NAM platform to compare prices across multiple markets.', hi: 'APMC मंडी में पंजीकरण करें और e-NAM प्लेटफॉर्म से कई बाजारों में मूल्य तुलना करें।', kn: 'APMC ಮಂಡಿಯಲ್ಲಿ ನೋಂದಣಿ ಮಾಡಿ ಮತ್ತು e-NAM ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಮೂಲಕ ಅನೇಕ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಹೋಲಿಸಿ.' },
  },
};

function getLesson(day: number, duration: number): { lesson: Lesson; stage: string } {
  const pct = (day / duration) * 100;
  if (pct < 5)  return { lesson: LESSONS.landprep,    stage: 'Land Preparation' };
  if (pct < 15) return { lesson: LESSONS.sowing,      stage: 'Sowing' };
  if (pct < 40) return { lesson: LESSONS.vegetative,  stage: 'Vegetative' };
  if (pct < 60) return { lesson: LESSONS.flowering,   stage: 'Flowering' };
  if (pct < 80) return { lesson: LESSONS.grainfilling, stage: 'Grain Filling' };
  if (pct < 95) return { lesson: LESSONS.maturity,    stage: 'Maturity' };
  return { lesson: LESSONS.harvest, stage: 'Harvest' };
}

export default function TodaysLearning({ currentDay, duration, language = 'en' }: TodaysLearningProps) {
  const { lesson, stage } = getLesson(currentDay, duration);
  const loc = (en: string, hi: string, kn: string) => L(en, hi, kn, language);

  const title = language === 'hi' ? lesson.title.hi : language === 'kn' ? lesson.title.kn : lesson.title.en;
  const body  = language === 'hi' ? lesson.body.hi  : language === 'kn' ? lesson.body.kn  : lesson.body.en;
  const tip   = language === 'hi' ? lesson.tip.hi   : language === 'kn' ? lesson.tip.kn   : lesson.tip.en;

  return (
    <motion.div
      key={stage}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`p-5 rounded-2xl border ${lesson.border} ${lesson.bg} space-y-3`}
    >
      <div className="flex items-center gap-2">
        <span className="text-lg">{lesson.emoji}</span>
        <div>
          <p className={`text-[10px] uppercase font-black ${lesson.color} tracking-wider`}>
            📚 {loc("Today's Learning", "आज की शिक्षा", "ಇಂದಿನ ಕಲಿಕೆ")}
            <span className="ml-2 font-bold opacity-70">— {stage} Stage</span>
          </p>
          <p className="text-sm font-black text-foreground">{title}</p>
        </div>
      </div>

      <p className="text-[11px] font-semibold text-foreground leading-relaxed">{body}</p>

      {/* Deficiency symptoms */}
      <div className="space-y-1">
        <p className="text-[10px] uppercase font-black text-muted-foreground">{loc('Watch for:', 'इन लक्षणों पर ध्यान दें:', 'ಇವಕ್ಕೆ ಗಮನ ಕೊಡಿ:')}</p>
        <div className="flex flex-wrap gap-2">
          {lesson.symptoms.map((s, i) => (
            <span key={i} className="px-2.5 py-1 rounded-lg border border-rose-500/25 bg-rose-500/8 text-rose-600 dark:text-rose-400 text-[10px] font-bold">
              ⚠ {s}
            </span>
          ))}
        </div>
      </div>

      {/* Tip */}
      <div className={`p-3 rounded-xl border ${lesson.border} bg-background/60`}>
        <p className={`text-[10px] uppercase font-black ${lesson.color} mb-1`}>💡 {loc('Farmer Tip', 'किसान सुझाव', 'ರೈತ ಸಲಹೆ')}</p>
        <p className="text-[11px] font-bold text-foreground leading-snug">{tip}</p>
      </div>
    </motion.div>
  );
}
