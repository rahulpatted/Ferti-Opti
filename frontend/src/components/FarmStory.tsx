import { motion } from 'framer-motion';
import { CheckCircle, Clock, ChevronRight } from 'lucide-react';

interface FarmStoryProps {
  intel: {
    soil_result: any;
    weather_result: any;
    crop_result: any;
    sowing_result: any;
    irrigation_result: any;
    disease_result: any;
    fertilizer_result: any;
    yield_result: any;
    economic_result: any;
    market_result: any;
  };
  selectedCrop: string;
  currentDay: number;
  duration: number;
  language?: 'en' | 'hi' | 'kn';
}

function L(en: string, hi: string, kn: string, lang?: 'en' | 'hi' | 'kn') {
  return lang === 'hi' ? hi : lang === 'kn' ? kn : en;
}

export default function FarmStory({ intel, selectedCrop, currentDay, duration, language = 'en' }: FarmStoryProps) {
  const loc = (en: string, hi: string, kn: string) => L(en, hi, kn, language);

  const cropName = selectedCrop.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  const soilN = intel.soil_result?.soil_health_score ?? 72;
  const weatherRisk = intel.weather_result?.climate_risk ?? 'Low';
  const rainfall = intel.weather_result?.rainfall ?? 650;
  const temperature = intel.weather_result?.temperature ?? 28;
  const humidity = intel.weather_result?.humidity ?? 60;
  const cropScore = intel.crop_result?.top_3_crops?.[0];
  const sowingWindow = intel.sowing_result?.sowing_window ?? 'Optimal';
  const diseaseRisk = intel.disease_result?.overall_risk ?? 'Moderate';
  const netProfit = intel.economic_result?.revenue?.net_profit ?? 45000;
  const marketPrice = intel.market_result?.market_price ?? 3000;
  const urea = intel.fertilizer_result?.fertilizer_plan?.Urea ?? 80;
  const pct = (currentDay / duration) * 100;

  // Determine current stage name
  const getStageName = () => {
    if (pct < 5)  return loc('Land Preparation', 'भूमि तैयारी', 'ಭೂ ತಯಾರಿ');
    if (pct < 15) return loc('Sowing', 'बुआई', 'ಬಿತ್ತನೆ');
    if (pct < 40) return loc('Vegetative Growth', 'वानस्पतिक वृद्धि', 'ಸಸ್ಯ ಬೆಳವಣಿಗೆ');
    if (pct < 60) return loc('Flowering', 'फूल आना', 'ಹೂಬಿಡುವಿಕೆ');
    if (pct < 80) return loc('Grain Filling', 'दाने भरना', 'ಕಾಳು ತುಂಬುವಿಕೆ');
    if (pct < 95) return loc('Maturity', 'परिपक्वता', 'ಪಕ್ವತೆ');
    return loc('Harvest Ready', 'कटाई तैयार', 'ಕೊಯ್ಲಿಗೆ ಸಿದ್ಧ');
  };

  const getNextStep = () => {
    if (pct < 5)  return loc('Plough and apply basal FYM', 'खेत जुताई और FYM डालें', 'ಉಳುಮೆ ಮತ್ತು FYM ಹಾಕಿ');
    if (pct < 15) return loc('Sow seeds with DAP basal dose', 'DAP के साथ बीज बोएं', 'DAP ಜೊತೆ ಬೀಜ ಬಿತ್ತಿ');
    if (pct < 40) return loc(`Apply Urea ${Math.round((urea * 0.5) / 2.47105)} kg/acre — 1st nitrogen dose`, `यूरिया ${Math.round((urea * 0.5) / 2.47105)} किग्रा/एकड़ — पहली नाइट्रोजन खुराक`, `ಯೂರಿಯಾ ${Math.round((urea * 0.5) / 2.47105)} ಕೆಜಿ/ಎಕರೆ — ಮೊದಲ ಸಾರಜನಕ ಕಂತು`);
    if (pct < 60) return loc('Top-dress Urea + MOP for flowering support', 'फूल आने के लिए यूरिया + MOP डालें', 'ಹೂಬಿಡಲು ಯೂರಿಯಾ + ಎಂಒಪಿ ನೀಡಿ');
    if (pct < 80) return loc('Final potash spray + reduce irrigation', 'अंतिम पोटाश स्प्रे + सिंचाई कम करें', 'ಕೊನೆಯ ಪೋಟ್ಯಾಶ್ + ನೀರಾವರಿ ಕಡಿಮೆ ಮಾಡಿ');
    if (pct < 95) return loc('Stop irrigation — prepare harvest equipment', 'सिंचाई बंद — कटाई उपकरण तैयार', 'ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ — ಕಟಾವು ಸಾಧನ ಸಿದ್ಧ');
    return loc('Harvest now — sell at APMC for best price', 'अभी कटाई — APMC पर बेचें सर्वोत्तम मूल्य पर', 'ಈಗ ಕಟಾವು — APMC ನಲ್ಲಿ ಉತ್ತಮ ಬೆಲೆಗೆ ಮಾರಿ');
  };

  type StoryEventStatus = 'done' | 'current' | 'upcoming';

  type StoryEvent = {
    day: string;
    emoji: string;
    title: string;
    detail: string;
    status: StoryEventStatus;
  };

  const STORY_EVENTS: StoryEvent[] = [
    {
      day: loc('Day 0', 'दिन 0', 'ದಿನ 0'),
      emoji: '🌍',
      title: loc('Soil Analysis Completed', 'मिट्टी विश्लेषण पूर्ण', 'ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣ'),
      detail: soilN < 60
        ? loc(`Nitrogen deficient soil detected (score ${soilN}/100). Corrective fertilizer plan triggered.`, `नाइट्रोजन की कमी वाली मिट्टी (स्कोर ${soilN}/100). सुधारात्मक उर्वरक योजना।`, `ಸಾರಜನಕ ಕೊರತೆ ಮಣ್ಣು (ಸ್ಕೋರ್ ${soilN}/100). ಸರಿದೂಗಿಸುವ ರಸಗೊಬ್ಬರ ಯೋಜನೆ.`)
        : loc(`Soil health score: ${soilN}/100. Nutrient levels adequate for ${cropName}.`, `मिट्टी स्वास्थ्य: ${soilN}/100. पोषक तत्व ${cropName} के लिए पर्याप्त।`, `ಮಣ್ಣಿನ ಆರೋಗ್ಯ: ${soilN}/100. ${cropName}ಗೆ ಪೋಷಕ ಸಾಕು.`),
      status: 'done',
    },
    {
      day: loc('Day 0', 'दिन 0', 'ದಿನ 0'),
      emoji: '⛅',
      title: loc('Weather Intelligence Activated', 'मौसम बुद्धिमत्ता सक्रिय', 'ಹವಾಮಾನ ಬುದ್ಧಿಮತ್ತೆ ಸಕ್ರಿಯ'),
      detail: loc(
        `${rainfall}mm rainfall · ${temperature}°C · ${humidity}% humidity · Weather risk: ${weatherRisk}`,
        `${rainfall}mm वर्षा · ${temperature}°C · ${humidity}% आर्द्रता · मौसम जोखिम: ${weatherRisk}`,
        `${rainfall}mm ಮಳೆ · ${temperature}°C · ${humidity}% ಆರ್ದ್ರತೆ · ಹವಾಮಾನ ಅಪಾಯ: ${weatherRisk}`
      ),
      status: 'done',
    },
    {
      day: loc('Day 1', 'दिन 1', 'ದಿನ 1'),
      emoji: '🌱',
      title: loc(`${cropName} Recommended & Selected`, `${cropName} सिफारिश और चयन`, `${cropName} ಶಿಫಾರಸು & ಆಯ್ಕೆ`),
      detail: cropScore
        ? loc(
            `Soil fit: ${Math.round(100 - (cropScore.deficit * 0.4 + cropScore.ph_penalty))}% · Climate: ${cropScore.climate_compatibility} · Market demand: High`,
            `मिट्टी: ${Math.round(100 - (cropScore.deficit * 0.4 + cropScore.ph_penalty))}% · जलवायु: ${cropScore.climate_compatibility} · बाजार: उच्च`,
            `ಮಣ್ಣು: ${Math.round(100 - (cropScore.deficit * 0.4 + cropScore.ph_penalty))}% · ಹವಾಮಾನ: ${cropScore.climate_compatibility} · ಮಾರುಕಟ್ಟೆ: ಹೆಚ್ಚು`
          )
        : loc(`Best match for your farm conditions. Profit potential: ₹${netProfit.toLocaleString('en-IN')}`, `आपके खेत के लिए सर्वोत्तम। लाभ: ₹${netProfit.toLocaleString('en-IN')}`, `ನಿಮ್ಮ ಕ್ಷೇತ್ರಕ್ಕೆ ಉತ್ತಮ ಹೊಂದಾಣಿಕೆ. ಲಾಭ: ₹${netProfit.toLocaleString('en-IN')}`),
      status: 'done',
    },
    {
      day: loc(`Day ${Math.round(duration * 0.08)}`, `दिन ${Math.round(duration * 0.08)}`, `ದಿನ ${Math.round(duration * 0.08)}`),
      emoji: '🌾',
      title: loc('Sowing Completed', 'बुआई पूर्ण', 'ಬಿತ್ತನೆ ಪೂರ್ಣ'),
      detail: loc(`Window: ${sowingWindow}. Optimal seed rate and depth configured.`, `खिड़की: ${sowingWindow}. बीज दर और गहराई कॉन्फ़िगर।`, `ಅವಧಿ: ${sowingWindow}. ಬೀಜ ಪ್ರಮಾಣ ಮತ್ತು ಆಳ ಸಿದ್ಧ.`),
      status: currentDay >= Math.round(duration * 0.08) ? 'done' : 'upcoming',
    },
    {
      day: loc(`Day ${currentDay} (Now)`, `दिन ${currentDay} (अभी)`, `ದಿನ ${currentDay} (ಈಗ)`),
      emoji: '📍',
      title: getStageName(),
      detail: loc(
        `Disease risk: ${diseaseRisk} · Market price: ₹${marketPrice.toLocaleString('en-IN')}/q`,
        `रोग जोखिम: ${diseaseRisk} · बाजार: ₹${marketPrice.toLocaleString('en-IN')}/क्विंटल`,
        `ರೋಗ ಅಪಾಯ: ${diseaseRisk} · ಮಾರುಕಟ್ಟೆ: ₹${marketPrice.toLocaleString('en-IN')}/ಕ್ವಿ`
      ),
      status: 'current',
    },
    {
      day: loc('Next Step →', 'अगला कदम →', 'ಮುಂದಿನ ಹೆಜ್ಜೆ →'),
      emoji: '🎯',
      title: loc('Immediate Action Required', 'तत्काल कार्रवाई आवश्यक', 'ತಕ್ಷಣ ಕ್ರಮ ಅಗತ್ಯ'),
      detail: getNextStep(),
      status: 'upcoming',
    },
  ];

  const statusStyle: Record<StoryEventStatus, string> = {
    done:     'border-emerald-500/30 bg-emerald-500/5',
    current:  'border-emerald-500/60 bg-emerald-500/10 shadow-md shadow-emerald-500/10',
    upcoming: 'border-border/40 bg-background',
  };
  const dotStyle: Record<StoryEventStatus, string> = {
    done:     'bg-emerald-600/20 text-emerald-700 dark:text-emerald-400',
    current:  'bg-emerald-500/30 ring-2 ring-emerald-500/60 text-emerald-700 dark:text-emerald-400 animate-pulse',
    upcoming: 'bg-secondary text-muted-foreground',
  };

  return (
    <div className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">📖</span>
        <span className="text-xs font-black uppercase tracking-wider text-foreground">
          {loc('Your Farm Story', 'आपकी कृषि कहानी', 'ನಿಮ್ಮ ಕೃಷಿ ಕಥೆ')}
        </span>
        <span className="px-2 py-0.5 rounded bg-blue-500/15 text-[9px] font-black text-blue-600 dark:text-blue-400">⭐ AUTO-GENERATED</span>
      </div>
      <p className="text-[11px] text-muted-foreground">
        {loc('The complete journey of your farm — from soil analysis to harvest — auto-generated from all intelligence modules.', 'आपके खेत की पूरी यात्रा — मिट्टी विश्लेषण से कटाई तक — सभी बुद्धिमत्ता मॉड्यूल से स्वचालित।', 'ಮಣ್ಣು ವಿಶ್ಲೇಷಣೆಯಿಂದ ಕಟಾವಿನವರೆಗೆ ನಿಮ್ಮ ಕೃಷಿಯ ಸಂಪೂರ್ಣ ಪ್ರಯಾಣ.')}
      </p>

      {/* Vertical timeline */}
      <div className="relative space-y-3">
        <div className="absolute left-5 top-4 bottom-4 w-0.5 bg-gradient-to-b from-emerald-400 to-border opacity-30" />

        {STORY_EVENTS.map((evt, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.09 }}
            className={`ml-12 relative p-3.5 rounded-xl border transition-all ${statusStyle[evt.status]}`}
          >
            {/* Dot on the line */}
            <div className={`absolute -left-8 top-3.5 w-6 h-6 rounded-full flex items-center justify-center text-sm ${dotStyle[evt.status]}`}>
              {evt.status === 'done' ? <CheckCircle className="w-3.5 h-3.5" /> : evt.status === 'current' ? <Clock className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </div>

            <div className="flex items-start gap-2.5">
              <span className="text-base shrink-0">{evt.emoji}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={`text-[10px] font-black uppercase ${evt.status === 'done' ? 'text-muted-foreground' : evt.status === 'current' ? 'text-emerald-700 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'}`}>{evt.day}</p>
                  {evt.status === 'current' && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[8px] font-black text-emerald-700 dark:text-emerald-400">YOU ARE HERE</span>
                  )}
                </div>
                <p className="text-xs font-black text-foreground mt-0.5">{evt.title}</p>
                <p className="text-[10px] text-muted-foreground leading-snug mt-0.5">{evt.detail}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
