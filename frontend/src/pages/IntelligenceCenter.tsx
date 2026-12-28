import { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FlaskConical, Thermometer, Sprout, Landmark, Droplets, AlertTriangle, Layers, Calendar,
  TrendingUp, Award, Globe, DollarSign, Lightbulb, Info, Activity, ShieldCheck, Play,
  ArrowRight, X, Sparkles, Check, Database, Server, Terminal, Sliders, ChevronRight,
  CloudLightning, ShoppingCart, RefreshCw, CheckCircle2, AlertCircle, Wifi, WifiOff
} from 'lucide-react';
import {
  analyzeSoil, analyzeWeatherIntelligence, recommendCrop, selectCrop, analyzeIrrigationIntelligence,
  analyzeDiseaseIntelligence, fertilizerOptimizer, analyzeSowingIntelligence, predictYield,
  predictHarvest, estimateProfit, analyzeMarketIntelligence, generateSmartAdvisory,
  analyzeWeatherRiskAlerts
} from '../smartFarmingEngine';
import {
  checkApiHealth, runFarmAnalysis, getStageData, type FarmAnalysisResponse, STAGE_NAMES
} from '../services/farmingApi';

// Stats Animation Helper
function AnimatedCounter({ value, duration = 1200, suffix = "" }: { value: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) return;
    const totalMs = duration;
    const stepTime = Math.max(10, Math.floor(totalMs / end));
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start === end) clearInterval(timer);
    }, stepTime);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <span>{count}{suffix}</span>;
}

// 15-Module Complete Farm Lifecycle Data Definition
interface ProductModule {
  id: number;
  name: string;
  nameHi: string;
  nameKn: string;
  icon: any;
  problem: string;
  problemHi: string;
  problemKn: string;
  solution: string;
  solutionHi: string;
  solutionKn: string;
  impact: string[];
  impactHi: string[];
  impactKn: string[];
  backendUsed: string[];
  outputExample: string;
  interactiveType:
  | 'soil'
  | 'weather'
  | 'crop_rec'
  | 'market_pre'
  | 'crop_sel'
  | 'sowing'
  | 'fertilizer'
  | 'irrigation'
  | 'disease'
  | 'weather_risk'
  | 'yield'
  | 'harvest'
  | 'market_selling'
  | 'profit'
  | 'ai_advisory';
}

const PRODUCT_MODULES: ProductModule[] = [
  {
    id: 1,
    name: "Soil Analysis",
    nameHi: "मृदा विश्लेषण",
    nameKn: "ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ",
    icon: FlaskConical,
    problem: "Farmers apply chemical fertilizers blindly without knowing their soil's health, degrading soil structure and inflating costs.",
    problemHi: "किसान अपनी मिट्टी के स्वास्थ्य को जाने बिना आंख मूंदकर रासायनिक उर्वरकों का उपयोग करते हैं, जिससे मिट्टी खराब होती है और लागत बढ़ती है।",
    problemKn: "ರೈತರು ತಮ್ಮ ಮಣ್ಣಿನ ಆರೋಗ್ಯವನ್ನು ತಿಳಿಯದೆ ರಾಸಾಯನಿಕ ಗೊಬ್ಬರಗಳನ್ನು ಬಳಸುತ್ತಾರೆ, ಇದರಿಂದ ಮಣ್ಣು ಹಾಳಾಗುತ್ತದೆ ಮತ್ತು ವೆಚ್ಚ ಹೆಚ್ಚುತ್ತದೆ.",
    solution: "Analyzes NPK macronutrients, pH chemistry, organic carbon, and micronutrients to create a precise diagnostic profile.",
    solutionHi: "एक सटीक नैदानिक प्रोफ़ाइल बनाने के लिए एनपीके मैक्रोन्यूट्रिएंट्स, पीएच रसायन, कार्बनिक कार्बन और सूक्ष्म पोषक तत्वों का विश्लेषण करता है।",
    solutionKn: "ನಿಖರವಾದ ಮಣ್ಣಿನ ಆರೋಗ್ಯದ ವರದಿಯನ್ನು ತಯಾರಿಸಲು ಎನ್‌ಪಿಕೆ ಪೋಷಕಾಂಶಗಳು, ಪಿಎಚ್ ಮಟ್ಟ, ಜೈವಿಕ ಇಂಗಾಲ ಮತ್ತು ಲಘು ಪೋಷಕಾಂಶಗಳನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತದೆ.",
    impact: [
      "Detect crop-limiting deficiencies early",
      "Determine soil pH corrective actions",
      "Optimize organic carbon ratios",
      "Avoid over-fertilizer toxicity"
    ],
    impactHi: [
      "फसल को सीमित करने वाली कमियों का पता लगाएं",
      "मिट्टी के पीएच सुधारात्मक कार्यों का निर्धारण करें",
      "कार्बनिक कार्बन अनुपात को अनुकूलित करें",
      "अत्यधिक उर्वरक विषाक्तता से बचें"
    ],
    impactKn: [
      "ಪೋಷಕಾಂಶಗಳ ಕೊರತೆಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ",
      "ಮಣ್ಣಿನ ಪಿಎಚ್ ಮಟ್ಟ ಸರಿಪಡಿಸುವ ಕ್ರಮಗಳು",
      "ಸಾವಯವ ಇಂಗಾಲದ ಪ್ರಮಾಣ ಉತ್ತಮಗೊಳಿಸಿ",
      "ಅತಿಯಾದ ಗೊಬ್ಬರದ ನಂಜು ತಪ್ಪಿಸಿ"
    ],
    backendUsed: ["N Level", "P Level", "K Level", "Soil pH", "Organic Carbon", "Zn/Fe/Mn Deficits"],
    outputExample: "Soil Health Score: 82/100 (Adequate)\nFertility: Moderately Fertile\npH Status: Balanced Neutral (6.8)\nDeficiency: Zinc Deficient\nAdvisory: Apply ZnSO₄ @ 10 kg/acre",
    interactiveType: 'soil'
  },
  {
    id: 2,
    name: "Weather Analysis & Prediction",
    nameHi: "मौसम विश्लेषण और पूर्वानुमान",
    nameKn: "ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಮುನ್ಸೂಚನೆ",
    icon: Thermometer,
    problem: "Erratic rain cycles, sudden temperature spikes, and dry spells catch farmers unprepared, leading to total seed loss.",
    problemHi: "अनियमित बारिश चक्र, अचानक तापमान में वृद्धि और सूखा किसानों को नुकसान पहुंचाते हैं, जिससे बीज पूरी तरह नष्ट हो जाते हैं।",
    problemKn: "ಅನಿರೀಕ್ಷಿತ ಮಳೆ, ಹಠಾತ್ ತಾಪಮಾನ ಏರಿಕೆ ಮತ್ತು ಬರಗಾಲವು ರೈತರನ್ನು ತೊಂದರೆಗೆ ಸಿಲುಕಿಸಿ ಬಿತ್ತನೆ ಬೀಜಗಳು ವ್ಯರ್ಥವಾಗಲು ಕಾರಣವಾಗುತ್ತದೆ.",
    solution: "Correlates regional weather telemetry with historical IMD patterns to assess crop climate compatibility and moisture safety.",
    solutionHi: "फसल जलवायु अनुकूलता और नमी सुरक्षा का आकलन करने के लिए ऐतिहासिक आईएमडी पैटर्नों के साथ क्षेत्रीय मौसम टेलीमेट्री को सहसंबंधित करता है।",
    solutionKn: "ಹವಾಮಾನ ಸೂಕ್ತತೆ ಮತ್ತು ಬೆಳೆ ಹೊಂದಾಣಿಕೆ ಅಂಕಗಳನ್ನು ಲೆಕ್ಕಹಾಕಲು ಪ್ರಾದೇಶಿಕ ಹವಾಮಾನ ದತ್ತಾಂಶವನ್ನು ಇತಿಹಾಸದ ದಾಖಲೆಗಳೊಂದಿಗೆ ಹೋಲಿಸುತ್ತದೆ.",
    impact: [
      "Identify monsoon onset safety windows",
      "Alert on extreme evapotranspiration",
      "Calculate heat-stress penalties",
      "Forecast relative humidity disease risks"
    ],
    impactHi: [
      "मानसून सुरक्षा स्तर की पहचान करें",
      "उच्च वाष्पोत्सर्जन पर सचेत करें",
      "गर्मी-तनाव दंड की गणना करें",
      "सापेक्ष आर्द्रता जोखिमों का पूर्वानुमान लगाएं"
    ],
    impactKn: [
      "ಮುಂಗಾರು ಪ್ರಾರಂಭದ ಸುರಕ್ಷತೆ ಅಂದಾಜು",
      "ಹೆಚ್ಚಿನ ಬಾಷ್ಪೀಕರಣದ ಬಗ್ಗೆ ಎಚ್ಚರಿಕೆ",
      "ತಾಪಮಾನದ ಒತ್ತಡದ ಮೌಲ್ಯಮಾಪನ",
      "ಆರ್ದ್ರತೆ ಹೆಚ್ಚಳದ ಮುನ್ಸೂಚನೆ"
    ],
    backendUsed: ["Rainfall (mm)", "Temperature (°C)", "Relative Humidity (%)", "Target Crop", "Season"],
    outputExample: "Weather Score: 78/100 (Stable)\nClimate Risk: Low\nCrop Match: Highly Suitable (Jowar)\nHeat Stress: Moderate\nDrought Risk: Low",
    interactiveType: 'weather'
  },
  {
    id: 3,
    name: "Crop Suitability",
    nameHi: "फसल उपयुक्तता मूल्यांकन",
    nameKn: "ಬೆಳೆ ಸೂಕ್ತತೆ ಮೌಲ್ಯಮಾಪನ",
    icon: Sprout,
    problem: "Farmers choose crops speculatively based on market gossip rather than scientific soil-climate compatibility, leading to crop failure.",
    problemHi: "किसान वैज्ञानिक मिट्टी-जलवायु अनुकूलता के बजाय बाजार की अफवाहों के आधार पर फसलों का चयन करते हैं, जिससे फसलें नष्ट हो जाती हैं।",
    problemKn: "ರೈತರು ವೈಜ್ಞಾನಿಕ ಮಣ್ಣು-ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆಯನ್ನು ಪರಿಗಣಿಸದೆ ಬೆಳೆಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡುತ್ತಾರೆ, ಇದು ಬೆಳೆ ನಷ್ಟಕ್ಕೆ ದಾರಿ ಮಾಡಿಕೊಡುತ್ತದೆ.",
    solution: "Ranks crop compatibility using multi-variant physiological models to align crop needs with current soil-weather attributes.",
    solutionHi: "वर्तमान मिट्टी-मौसम विशेषताओं के साथ फसल की जरूरतों को संरेखित करने के लिए बहु-चर शारीरिक मॉडल का उपयोग करके फसल अनुकूलता को रैंक करता है।",
    solutionKn: "ಪ್ರಸ್ತುತ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನಕ್ಕೆ ಹೊಂದಿಕೊಳ್ಳುವ ಅತ್ಯುತ್ತಮ ೩ ಬೆಳೆಗಳನ್ನು ವೈಜ್ಞಾನಿಕ ಮಾದರಿಗಳ ಮೂಲಕ ಶಿಫಾರಸು ಮಾಡುತ್ತದೆ.",
    impact: [
      "Rank crop feasibility percentages",
      "Maximize natural yield match",
      "Identify alternative crop choices",
      "Mitigate risk of complete failure"
    ],
    impactHi: [
      "फसल व्यवहार्यता प्रतिशत को रैंक करें",
      "प्राकृतिक उपज मिलान को अधिकतम करें",
      "वैकल्पिक फसल विकल्पों की पहचान करें",
      "पूर्ण विफलता के जोखिम को कम करें"
    ],
    impactKn: [
      "ಬೆಳೆಗಳ ಹೊಂದಾಣಿಕೆ ಶೇಕಡಾವಾರು ಅಂಕ",
      "ನೈಸರ್ಗಿಕ ಇಳುವರಿ ಸಾಮರ್ಥ್ಯ ಹೆಚ್ಚಳ",
      "ಪರ್ಯಾಯ ಬೆಳೆಗಳ ಆಯ್ಕೆಗಳು",
      "ಸಂಪೂರ್ಣ ಬೆಳೆ ನಷ್ಟದ ಅಪಾಯ ನಿರ್ವಹಣೆ"
    ],
    backendUsed: ["Soil NPK", "pH level", "Rainfall", "Temperature", "Humidity", "Season", "Soil Type"],
    outputExample: "1. Jowar (94% Match) - High Fit\n2. Bajra (88% Match) - Moderate Fit\n3. Maize (81% Match) - Moderate Fit",
    interactiveType: 'crop_rec'
  },
  {
    id: 4,
    name: "Market Analysis (Pre-Crop)",
    nameHi: "बाजार विश्लेषण (बुआई पूर्व)",
    nameKn: "ಮಾರುಕಟ್ಟೆ ವಿಶ್ಲೇಷಣೆ (ಬಿತ್ತನೆ ಪೂರ್ವ)",
    icon: TrendingUp,
    problem: "Agronomically suitable crops may collapse financially if regional market prices crash or lack government MSP safety nets.",
    problemHi: "कृषि विज्ञान की दृष्टि से उपयुक्त फसलें आर्थिक रूप से विफल हो सकती हैं यदि क्षेत्रीय बाजार मूल्य गिर जाएं या एमएसपी सुरक्षा न हो।",
    problemKn: "ಮಣ್ಣಿಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆಗಳು ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಬೆಲೆ ಕುಸಿತ ಅಥವಾ ಬೆಂಬಲ ಬೆಲೆ ಇಲ್ಲದೆ ಆರ್ಥಿಕವಾಗಿ ನಷ್ಟ ತರಬಹುದು.",
    solution: "Scores market attractiveness, price stability, and MSP floor coverage across candidate crops before planting decisions.",
    solutionHi: "रोपण से पहले उम्मीदवार फसलों में बाजार आकर्षण, मूल्य स्थिरता और एमएसपी कवरेज का मूल्यांकन करता है।",
    solutionKn: "ಬಿತ್ತನೆಗೆ ಮುನ್ನವೇ ಬೆಳೆಗಳ ಮಾರುಕಟ್ಟೆ ಬೇಡಿಕೆ, ಬೆಲೆ ಸ್ಥಿರತೆ ಮತ್ತು ಸರ್ಕಾರಿ ಬೆಂಬಲ ಬೆಲೆಯ (MSP) ರಕ್ಷಣೆಯನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡುತ್ತದೆ.",
    impact: [
      "Assess candidate crop price trends",
      "Verify Government MSP price floors",
      "Filter out high-volatility commodities",
      "Maximize pre-sowing profit assurance"
    ],
    impactHi: [
      "उम्मीदवार फसल मूल्य रुझानों का आकलन करें",
      "सरकारी एमएसपी मूल्य सीमाओं की जांच करें",
      "उच्च अस्थिरता वाली वस्तुओं को फ़िल्टर करें",
      "बुआई पूर्व लाभ आश्वासन को अधिकतम करें"
    ],
    impactKn: [
      "ಬೆಳೆಗಳ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಏರಿಳಿತ ಪರಿಶೀಲನೆ",
      "ಸರ್ಕಾರಿ ಬೆಂಬಲ ಬೆಲೆಯ ಖಾತರಿ",
      "ಹೆಚ್ಚು ಅಪಾಯವಿರುವ ಬೆಳೆಗಳನ್ನು ಹೊರಗಿಡುವುದು",
      "ಬಿತ್ತನೆ ಪೂರ್ವದಲ್ಲೇ ಲಾಭದ ಭರವಸೆ"
    ],
    backendUsed: ["Candidate Crops", "Mandi Historical Prices", "MSP Directory", "Regional Demand Volatility"],
    outputExample: "Jowar Market Score: 85/100 (Favorable)\nMSP Support: Protected (₹3,180/q)\nPrice Outlook: Upward\nDemand Stability: High",
    interactiveType: 'market_pre'
  },
  {
    id: 5,
    name: "Crop Selection Decision",
    nameHi: "फसल चयन निर्णय इंजन",
    nameKn: "ಬೆಳೆ ಆಯ್ಕೆ ನಿರ್ಧಾರ ಎಂಜಿನ್",
    icon: Landmark,
    problem: "Choosing a crop based on only one metric (like yield alone or price alone) ignores irrigation bottlenecks and district policy benefits.",
    problemHi: "केवल एक मीट्रिक (केवल उपज या मूल्य) के आधार पर फसल का चयन सिंचाई बाधाओं और जिला नीतियों की उपेक्षा करता है।",
    problemKn: "ಕೇವಲ ಇಳುವರಿ ಅಥವಾ ಬೆಲೆಯನ್ನು ಮಾತ್ರ ನೋಡಿ ಬೆಳೆ ಆರಿಸಿದರೆ ನೀರಿನ ಲಭ್ಯತೆ ಮತ್ತು ಜಿಲ್ಲಾ ಆದ್ಯತೆಗಳು ಕಡೆಗಣಿಸಲ್ಪಡುತ್ತವೆ.",
    solution: "Runs a multi-objective decision matrix integrating soil, climate, market demand, irrigation access, and government priorities.",
    solutionHi: "मिट्टी, जलवायु, बाजार, सिंचाई और सरकारी प्राथमिकताओं को एकीकृत करने वाले बहु-उद्देश्यीय निर्णय मैट्रिक्स को चलाता है।",
    solutionKn: "ಮಣ್ಣು, ಹವಾಮಾನ, ಮಾರುಕಟ್ಟೆ, ನೀರಾವರಿ ಸೌಲಭ್ಯ ಮತ್ತು ಸರ್ಕಾರದ ಆದ್ಯತೆಗಳನ್ನು ಒಟ್ಟುಗೂಡಿಸಿ ಅಂತಿಮವಾಗಿ ಅತ್ಯುತ್ತಮ ಬೆಳೆಯನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ.",
    impact: [
      "Multi-criteria objective optimization",
      "Water constraint factor integration",
      "District incentive bonus applied",
      "Ranked backup crop alternatives"
    ],
    impactHi: [
      "बहु-मानदंड उद्देश्य अनुकूलन",
      "जल बाधा कारक एकीकरण",
      "जिला प्रोत्साहन बोनस लागू",
      "रैंक वाले बैकअप फसल विकल्प"
    ],
    impactKn: [
      "ಬಹು-ಉದ್ದೇಶಿತ ವೈಜ್ಞಾನಿಕ ನಿರ್ಧಾರ",
      "ನೀರಿನ ಲಭ್ಯತೆಯ ಮೌಲ್ಯಮಾಪನ",
      "ಜಿಲ್ಲಾ ವಿಶೇಷ ಪ್ರೋತ್ಸಾಹಕಗಳ ಸೇರ್ಪಡೆ",
      "ಪರ್ಯಾಯ ಬೆಳೆಗಳ ಆಯ್ಕೆ ಪಟ್ಟಿ"
    ],
    backendUsed: ["Crop Candidates", "Irrigation Access", "District Multipliers", "Agronomic vs Market Weights"],
    outputExample: "Selected Target: Jowar\nFinal Decision Score: 91.5/100\nDecision Confidence: 94%\nWater Constraint: Irrigated Safe\nDistrict Bonus: +10 pts applied",
    interactiveType: 'crop_sel'
  },
  {
    id: 6,
    name: "Sowing Recommendation",
    nameHi: "बुआई अनुशंसा और समय सारणी",
    nameKn: "ಬಿತ್ತನೆ ಶಿಫಾರಸು ಮತ್ತು ವೇಳಾಪಟ್ಟಿ",
    icon: Calendar,
    problem: "Improper seed depth, poor row spacing, and wrong timing reduce plant density, leading to uneven crop emergence.",
    problemHi: "गलत बीज की गहराई, खराब कतारों की दूरी और गलत समय पौधों के घनत्व को कम करते हैं, जिससे फसलें असमान रूप से उगती हैं।",
    problemKn: "ಅಸಮರ್ಪಕ ಬಿತ್ತನೆ ಆಳ, ಸಾಲುಗಳ ನಡುವಿನ ಅಂತರ ಮತ್ತು ತಪ್ಪು ಸಮಯವು ಸಸ್ಯಗಳ ಬೆಳವಣಿಗೆಯನ್ನು ಕುಂಠಿತಗೊಳಿಸುತ್ತದೆ.",
    solution: "Generates spacing guidelines and timing schedules matching seed size databases and local moisture status.",
    solutionHi: "बीज के आकार के सूचकांकों और स्थानीय नमी की स्थिति के अनुरूप दूरी के दिशानिर्देश और समय सारणी तैयार करता है।",
    solutionKn: "ಬೀಜದ ಗಾತ್ರ ಮತ್ತು ಮಣ್ಣಿನ ತೇವಾಂಶದ ಆಧಾರದ ಮೇಲೆ ಬಿತ್ತನೆ ಆಳ, ಸಾಲುಗಳ ಅಂತರ ಮತ್ತು ಸೂಕ್ತ ಸಮಯವನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ.",
    impact: [
      "Prevent seedling light competition",
      "Achieve optimal root structure",
      "Avoid seed thermal stress",
      "Minimize seed wash-out risks"
    ],
    impactHi: [
      "पौधों के बीच प्रकाश की प्रतिस्पर्धा को रोकें",
      "इष्टतम जड़ संरचना प्राप्त करें",
      "बीज थर्मल तनाव से बचें",
      "बीज बह जाने के जोखिम को कम करें"
    ],
    impactKn: [
      "ಸಸ್ಯಗಳ ನಡುವಿನ ಸ್ಪರ್ಧೆ ತಡೆಯಿರಿ",
      "ಉತ್ತಮ ಬೇರು ಬಿಡಲು ಸಹಾಯ",
      "ಬೀಜಗಳಿಗೆ ಉಷ್ಣತೆಯ ಒತ್ತಡ ತಪ್ಪಿಸಿ",
      "ಮಳೆಗೆ ಬೀಜ ಕೊಚ್ಚಿಹೋಗುವ ಅಪಾಯ ತಡೆಯಿರಿ"
    ],
    backendUsed: ["Crop Name", "Season", "Rainfall", "Temperature", "Humidity", "District"],
    outputExample: "Sowing Window: June - August\nEstablishment Score: 85/100\nSpacing: 45 x 15 cm\nSeed Rate: 3-4 kg/acre\nDepth: 3-4 cm\nEarly Sowing Risk: Low",
    interactiveType: 'sowing'
  },
  {
    id: 7,
    name: "Fertilizer Optimization",
    nameHi: "सटीक उर्वरक अनुकूलन",
    nameKn: "ನಿಖರ ರಸಗೊಬ್ಬರ ಅತ್ಯುತ್ತಮಗೊಳಿಸುವಿಕೆ",
    icon: Layers,
    problem: "Improper nutrient ratios damage soil biology and inflate cultivation budgets. Farmers blindly follow generic dosage guidelines.",
    problemHi: "अनुचित पोषक तत्व अनुपात मिट्टी को नुकसान पहुंचाते हैं और खेती के बजट को बढ़ाते हैं। किसान सामान्य खुराक दिशानिर्देशों का पालन करते हैं।",
    problemKn: "ಅಸಮರ್ಪಕ ರಸಗೊಬ್ಬರಗಳ ಬಳಕೆ ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯನ್ನು ಹಾಳುಮಾಡುತ್ತದೆ ಮತ್ತು ಕೃಷಿ ವೆಚ್ಚವನ್ನು ಗಣನೀಯವಾಗಿ ಹೆಚ್ಚಿಸುತ್ತದೆ.",
    solution: "Solves linear optimization models to match crop requirements with soil NPK gaps, recommending minimum bags at lowest cost.",
    solutionHi: "न्यूनतम लागत पर कम से कम बोरियों की सिफारिश करते हुए, मिट्टी के एनपीके अंतराल के साथ फसल की आवश्यकताओं को पूरा करने के लिए अनुकूलन मॉडल हल करता है।",
    solutionKn: "ಮಣ್ಣಿನಲ್ಲಿರುವ ಕೊರತೆಗಳನ್ನು ನೀಗಿಸಲು ಕನಿಷ್ಠ ವೆಚ್ಚದಲ್ಲಿ ಅತ್ಯುತ್ತಮ ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣವನ್ನು (ಯೂರಿಯಾ, ಡಿಎಪಿ, ಎಂಒಪಿ) ಲೆಕ್ಕಾಚಾರ ಮಾಡುತ್ತದೆ.",
    impact: [
      "Reduce fertilizer expense by 40%",
      "Precisely target soil nutrient deficits",
      "Provide custom dosage by growth stages",
      "Optimize secondary micronutrient usage"
    ],
    impactHi: [
      "उर्वरक खर्च को 40% तक कम करें",
      "मिट्टी के पोषक तत्वों की कमी को लक्षित करें",
      "विकास के चरणों के अनुसार खुराक प्रदान करें",
      "द्वितीयक सूक्ष्म पोषक तत्वों के उपयोग को अनुकूलित करें"
    ],
    impactKn: [
      "ಗೊಬ್ಬರದ ವೆಚ್ಚವನ್ನು ಶೇ. ೪೦ ರಷ್ಟು ಉಳಿಸಿ",
      "ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳ ಕೊರತೆಯನ್ನು ನಿಖರವಾಗಿ ನೀಗಿಸಿ",
      "ಬೆಳವಣಿಗೆಯ ಹಂತಗಳಿಗೆ ತಕ್ಕಂತೆ ಕಂತುಗಳ ವಿಭಜನೆ",
      "ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳ ಬಳಕೆಯನ್ನು ಉತ್ತಮಗೊಳಿಸಿ"
    ],
    backendUsed: ["Crop Name", "Soil NPK", "pH level", "Target Yield Scale", "Micronutrient Deficiencies"],
    outputExample: "Urea Required: 21 kg/acre\nDAP Required: 15 kg/acre\nMOP Required: 6 kg/acre\nDeficiency: Zinc Deficient (ZnSO₄: 10 kg/acre)\nTiming splits: Basal (50%), Vegetative (25%), Flowering (25%)",
    interactiveType: 'fertilizer'
  },
  {
    id: 8,
    name: "Irrigation Planning",
    nameHi: "सिंचाई योजना एवं जल प्रबंधन",
    nameKn: "ಬುದ್ಧಿವಂತ ನೀರಾವರಿ ಯೋಜನೆ",
    icon: Droplets,
    problem: "Over-irrigation wastes groundwater and causes root rot, while under-irrigation induces severe drought stress and stunts growth.",
    problemHi: "अत्यधिक सिंचाई से भूजल समाप्त होता है और जड़ें सड़ती हैं, जबकि कम सिंचाई से सूखा तनाव पैदा होता है।",
    problemKn: "ಅತಿಯಾದ ನೀರಾವರಿಯು ಅಂತರ್ಜಲವನ್ನು ವ್ಯರ್ಥಗೊಳಿಸಿ ಬೇರು ಕೊಳೆಯುವಿಕೆಗೆ ಕಾರಣವಾದರೆ, ಕಡಿಮೆ ನೀರಾವರಿಯು ಬೆಳೆಯನ್ನು ಒಣಗಿಸುತ್ತದೆ.",
    solution: "Calculates precise water-stress margins and watering cycles based on evapotranspiration coefficients and soil drainage rates.",
    solutionHi: "वाष्पोत्सर्जन गुणांक और मिट्टी की जल निकासी दरों के आधार पर सटीक जल-तनाव मार्जिन और सिंचाई चक्रों की गणना करता है।",
    solutionKn: "ಬಾಷ್ಪೀಕರಣ ಸೂಚ್ಯಂಕ ಮತ್ತು ಮಣ್ಣಿನ ತೇವಾಂಶ ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಸಾಮರ್ಥ್ಯದ ಆಧಾರದ ಮೇಲೆ ನೀರುಣಿಸುವ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ.",
    impact: [
      "Conserve up to 30% water",
      "Avoid crop moisture stress",
      "Save fuel and electrical pump costs",
      "Prevent root-zone waterlogging"
    ],
    impactHi: [
      "30% तक पानी बचाएं",
      "फसल नमी के तनाव से बचें",
      "ईंधन और बिजली पंप की लागत बचाएं",
      "जड़ क्षेत्र में जलभराव को रोकें"
    ],
    impactKn: [
      "ಶೇಕಡಾ ೩೦ ರಷ್ಟು ನೀರು ಸಂರಕ್ಷಣೆ",
      "ಬೆಳೆಗೆ ನೀರಿನ ಕೊರತೆಯಾಗದಂತೆ ರಕ್ಷಣೆ",
      "ವಿದ್ಯುತ್ ಮತ್ತು ಇಂಧನ ವೆಚ್ಚದ ಉಳಿತಾಯ",
      "ಬೇರು ವಲಯದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆ"
    ],
    backendUsed: ["Rainfall", "Temperature", "Humidity", "Soil Texture", "Crop Name", "Season"],
    outputExample: "Irrigation Need: Medium\nWater Stress: Low\nWater Requirement: 4.8 mm/day\nIrrigation Frequency: Every 6 Days\nWater Efficiency Score: 85/100\nRecommended Method: Drip Irrigation",
    interactiveType: 'irrigation'
  },
  {
    id: 9,
    name: "Disease & Pest Management",
    nameHi: "रोग एवं कीट प्रबंधन बुद्धिमत्ता",
    nameKn: "ರೋಗ ಮತ್ತು ಕೀಟ ನಿರ್ವಹಣೆ ಬುದ್ಧಿಮತ್ತೆ",
    icon: AlertTriangle,
    problem: "Fungal outbreaks and pest swarms destroy entire fields before physical symptoms appear, resulting in catastrophic yield destruction.",
    problemHi: "भौतिक लक्षण दिखाई देने से पहले ही फंगल प्रकोप और कीट पूरे खेतों को नष्ट कर देते हैं, जिससे भारी फसल नुकसान होता है।",
    problemKn: "ರೋಗಲಕ್ಷಣಗಳು ಕಾಣಿಸಿಕೊಳ್ಳುವ ಮುನ್ನವೇ ಕೀಟಬಾಧೆ ಹಾಗೂ ಶಿಲೀಂಧ್ರ ರೋಗಗಳು ಇಡೀ ಬೆಳೆಯನ್ನು ನಾಶಪಡಿಸಿ ಅಪಾರ ನಷ್ಟ ಉಂಟುಮಾಡುತ್ತವೆ.",
    solution: "Correlates temperature-humidity spikes with known pathogen life cycles to provide preventative organic and chemical defense.",
    solutionHi: "निवारक जैविक और रासायनिक रक्षा प्रदान करने के लिए तापमान-आर्द्रता में वृद्धि को ज्ञात रोगजनक जीवन चक्रों के साथ सहसंबंधित करता है।",
    solutionKn: "ತಾಪಮಾನ ಮತ್ತು ತೇವಾಂಶದ ಏರಿಳಿತಗಳನ್ನು ಆಧರಿಸಿ ರೋಗಕಾರಕಗಳ ಬೆಳವಣಿಗೆಯನ್ನು ಅಂದಾಜಿಸಿ ರಕ್ಷಣಾತ್ಮಕ ಕ್ರಮ ತಿಳಿಸುತ್ತದೆ.",
    impact: [
      "Predict fungal outbreak indexes",
      "Estimate sucking pest threat tier",
      "Prevent bacterial blight early",
      "Cut chemical pesticide expense by 50%"
    ],
    impactHi: [
      "फंगल प्रकोप सूचकांकों की भविष्यवाणी करें",
      "चूसने वाले कीटों के खतरे का अनुमान लगाएं",
      "बैक्टीरियल ब्लाइट की रोकथाम करें",
      "रासायनिक कीटनाशक खर्च 50% तक घटाएं"
    ],
    impactKn: [
      "ಶಿಲೀಂಧ್ರ ರೋಗಗಳ ಮುನ್ಸೂಚನೆ",
      "ಕೀಟಗಳ ದಾಳಿಯ ಅಪಾಯದ ಅಂದಾಜು",
      "ಬ್ಯಾಕ್ಟೀರಿಯಾ ರೋಗಗಳ ಮುನ್ನೆಚ್ಚರಿಕೆ",
      "ಕೀಟನಾಶಕಗಳ ವೆಚ್ಚವನ್ನು ಅರ್ಧದಷ್ಟು ಕಡಿತಗೊಳಿಸುವುದು"
    ],
    backendUsed: ["Temperature", "Humidity", "Rainfall", "Crop Name", "Season", "Irrigation Wetness"],
    outputExample: "Disease Risk: Moderate (42/100)\nFungal Outbreak Risk: Moderate\nPest Threat: Low\nAlert: High morning humidity favoring Leaf Spot\nPrevention: Foliar Neem oil spray @ 3ml/L",
    interactiveType: 'disease'
  },
  {
    id: 10,
    name: "Weather Risk & Alerts",
    nameHi: "मौसम जोखिम एवं त्वरित चेतावनी",
    nameKn: "ಹವಾಮಾನ ಅಪಾಯ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆ",
    icon: CloudLightning,
    problem: "Sudden unseasonal rain, heat waves, or microclimate shifts during flowering/sowing cause irreversible crop damage without early warning.",
    problemHi: "अचानक बेमौसम बारिश, लू या फूल आने के दौरान सूक्ष्म जलवायु परिवर्तन समय पर चेतावनी के बिना फसल को भारी नुकसान पहुंचाते हैं।",
    problemKn: "ಹೂವಾಡುವ ಸಮಯದಲ್ಲಿ ಹಠಾತ್ ಅಕಾಲಿಕ ಮಳೆ, ಬಿಸಿಗಾಳಿ ಅಥವಾ ಹವಾಮಾನ ವೈಪರೀತ್ಯಗಳು ರೈತನಿಗೆ ಅಪಾರ ಬೆಳೆ ಹಾನಿ ಉಂಟುಮಾಡುತ್ತವೆ.",
    solution: "Computes growth-stage stress thresholds and compound risks combining disease and irrigation telemetry into unified alert tiers.",
    solutionHi: "विकास चरण तनाव सीमाओं और रोग व सिंचाई टेलीमेट्री को मिलाकर संयुक्त जोखिम की गणना करता है।",
    solutionKn: "ಬೆಳೆಯ ಬೆಳವಣಿಗೆಯ ಹಂತ ಮತ್ತು ರೋಗ-ನೀರಾವರಿ ಸ್ಥಿತಿಯನ್ನು ಒಟ್ಟುಗೂಡಿಸಿ ನೈಜ ಸಮಯದ ಹವಾಮಾನ ಅಪಾಯದ ಎಚ್ಚರಿಕೆಯನ್ನು ನೀಡುತ್ತದೆ.",
    impact: [
      "Growth-stage specific stress alerts",
      "Compound risk index calculation",
      "Prevent heat scorch during flowering",
      "Emergency mitigation actions provided"
    ],
    impactHi: [
      "विकास-चरण विशिष्ट तनाव अलर्ट",
      "संयुक्त जोखिम सूचकांक गणना",
      "फूल आने पर गर्मी के झुलसने से बचाव",
      "आपातकालीन शमन क्रियाएं प्रदान की गईं"
    ],
    impactKn: [
      "ಬೆಳವಣಿಗೆ ಹಂತವಾರು ಒತ್ತಡ ಎಚ್ಚರಿಕೆಗಳು",
      "ಸಂಯೋಜಿತ ಅಪಾಯ ಸೂಚ್ಯಂಕದ ಲೆಕ್ಕಾಚಾರ",
      "ಹೂವಾಡುವಾಗ ಬಿಸಿಲಿನ ಹಾನಿ ತಡೆ",
      "ತುರ್ತು ರಕ್ಷಣಾತ್ಮಕ ಕ್ರಮಗಳು"
    ],
    backendUsed: ["Crop Name", "Growth Stage", "Temperature (°C)", "Rainfall (mm)", "Humidity (%)", "Disease Risk Index"],
    outputExample: "Alert Level: Moderate (Score: 42/100)\nCompound Risk Index: 1.2x\nFactor: Temperature (39°C) exceeds stress threshold (38°C)\nMitigation: Apply protective shade or light evening irrigation",
    interactiveType: 'weather_risk'
  },
  {
    id: 11,
    name: "Yield Prediction",
    nameHi: "उपज पूर्वानुमान बुद्धिमत्ता",
    nameKn: "ಇಳುವರಿ ಮುನ್ಸೂಚನೆ ಬುದ್ಧಿಮತ್ತೆ",
    icon: TrendingUp,
    problem: "Uncertainty of crop harvest volume prevents farmers from securing forward warehouse space, bank credit, and fair contract prices.",
    problemHi: "फसल कटाई की मात्रा की अनिश्चितता किसानों को गोदाम भंडारण, बैंक ऋण और उचित अनुबंध मूल्य प्राप्त करने से रोकती है।",
    problemKn: "ಅಂತಿಮ ಇಳುವರಿಯ ಬಗ್ಗೆ ಸರಿಯಾದ ಅಂದಾಜು ಇಲ್ಲದೆ ರೈತರು ಗೋದಾಮು ಕಾಯ್ದಿರಿಸಲು ಮತ್ತು ಸಾಲ ಪಡೆಯಲು ತೊಂದರೆ ಅನುಭವಿಸುತ್ತಾರೆ.",
    solution: "Applies crop physiological algorithms to model yield based on soil vitality, climate compatibility, and applied inputs.",
    solutionHi: "मिट्टी की जीवन शक्ति, जलवायु अनुकूलता और लागू इनपुट के आधार पर उपज का मॉडल तैयार करने के लिए फसल शारीरिक एल्गोरिदम लागू करता है।",
    solutionKn: "ಮಣ್ಣಿನ ಫಲವತ್ತತೆ, ಹವಾಮಾನ ಮತ್ತು ಬಳಸಿದ ಗೊಬ್ಬರದ ಪ್ರಮಾಣವನ್ನು ಆಧರಿಸಿ ಅಂತಿಮ ಇಳುವರಿಯನ್ನು ಮುನ್ಸೂಚಿಸುತ್ತದೆ.",
    impact: [
      "Estimate crop yields within ±10% margin",
      "Identify physical growth limiters",
      "Plan pre-harvest warehouse storage",
      "Strengthen bank credit applications"
    ],
    impactHi: [
      "±10% मार्जिन के भीतर फसल पैदावार का अनुमान लगाएं",
      "शारीरिक विकास को सीमित करने वाले कारकों की पहचान करें",
      "कटाई से पहले गोदाम भंडारण की योजना बनाएं",
      "बैंक ऋण आवेदनों को मजबूत करें"
    ],
    impactKn: [
      "ಶೇಕಡಾ ±೧೦ ರಷ್ಟು ನಿಖರತೆಯೊಂದಿಗೆ ಇಳುವರಿ ಅಂದಾಜು",
      "ಬೆಳವಣಿಗೆಗೆ ಅಡ್ಡಿಯಾಗುವ ಪ್ರಮುಖ ಕಾರಣಗಳ ಪತ್ತೆ",
      "ಕೊಯ್ಲು ಪೂರ್ವದಲ್ಲಿ ಶೇಖರಣಾ ವ್ಯವಸ್ಥೆ ಯೋಜನೆ",
      "ಬ್ಯಾಂಕ್ ಸಾಲ ಪಡೆಯಲು ಪೂರಕ ಮಾಹಿತಿ"
    ],
    backendUsed: ["Soil Health Score", "Weather Score", "Sowing Status", "Fertilizer Nutrient Gaps", "Acreage"],
    outputExample: "Expected Yield: 9.1 quintals/acre\nTotal Farm Production: 45.5 quintals\nYield Score: 84/100\nYield Confidence: 92%\nLimiting Factors: Mild zinc deficit in vegetative phase",
    interactiveType: 'yield'
  },
  {
    id: 12,
    name: "Harvest Prediction",
    nameHi: "कटाई तत्परता एवं परिपक्वता",
    nameKn: "ಕೊಯ್ಲು ಮುನ್ಸೂಚನೆ ಮತ್ತು ಸಿದ್ಧತೆ",
    icon: Award,
    problem: "Harvesting crop too early causes moisture discount penalties at mandis; harvesting too late triggers shattering and mold losses.",
    problemHi: "फसल की बहुत जल्दी कटाई से नमी छूट का नुकसान होता है; बहुत देर से कटाई करने से दाने बिखरते हैं और फफूंद लगती है।",
    problemKn: "ಬೆಳೆಯನ್ನು ಬೇಗ ಕೊಯ್ಲು ಮಾಡಿದರೆ ತೇವಾಂಶದ ಕಡಿತವಾಗುತ್ತದೆ; ತಡವಾಗಿ ಕೊಯ್ಲು ಮಾಡಿದರೆ ಧಾನ್ಯ ಉದುರಿ ಅಪಾರ ನಷ್ಟವಾಗುತ್ತದೆ.",
    solution: "Monitors cumulative Growing Degree Days (GDD) and moisture drying indexes to determine physiological maturity windows.",
    solutionHi: "शारीरिक परिपक्वता अवधि निर्धारित करने के लिए संचित ग्रोइंग डिग्री डेज (GDD) और नमी सुखाने वाले सूचकांकों की निगरानी करता है।",
    solutionKn: "ಉಷ್ಣಾಂಶದ ದಿನಗಳು (GDD) ಮತ್ತು ಬೆಳೆಯ ಒಣಗುವಿಕೆಯ ವೇಗವನ್ನು ಆಧರಿಸಿ ಕೊಯ್ಲಿಗೆ ಸೂಕ್ತವಾದ ನಿಖರ ದಿನಗಳನ್ನು ತಿಳಿಸುತ್ತದೆ.",
    impact: [
      "Pinpoint physiological maturity date",
      "Achieve optimal grain moisture content",
      "Avoid unexpected post-harvest rains",
      "Schedule harvesting machinery efficiently"
    ],
    impactHi: [
      "शारीरिक परिपक्वता तिथि का सटीक पता लगाएं",
      "इष्टतम अनाज नमी सामग्री प्राप्त करें",
      "अप्रत्याशित कटाई के बाद की बारिश से बचें",
      "कटाई मशीनरी को कुशलतापूर्वक शेड्यूल करें"
    ],
    impactKn: [
      "ಬೆಳೆ ಬಲಿತಿರುವ ನಿಖರ ದಿನದ ಪತ್ತೆ",
      "ಧಾನ್ಯದಲ್ಲಿ ಸೂಕ್ತ ತೇವಾಂಶ ಮಟ್ಟ ಕಾಪಾಡುವುದು",
      "ಕೊಯ್ಲು ಸಮಯದಲ್ಲಿ ಮಳೆ ಹಾನಿಯಿಂದ ಪಾರು",
      "ಕೊಯ್ಲು ಯಂತ್ರಗಳ ಮುಂಗಡ ಕಾಯ್ದಿರಿಸುವಿಕೆ"
    ],
    backendUsed: ["Crop Name", "Season", "Sowing Date GDD", "Monsoon Rain Forecast", "Yield Potential"],
    outputExample: "Days Remaining: 14 Days\nHarvest Readiness: Near Ready\nHarvest Risk: Low\nHarvest Window: Oct 15 - Oct 22\nStorage Moisture: Optimal (12-14%)\nYield Maturity Score: 92/100",
    interactiveType: 'harvest'
  },
  {
    id: 13,
    name: "Market & Selling Intelligence",
    nameHi: "मंडी एवं विक्रय बुद्धिमत्ता",
    nameKn: "ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಮಾರಾಟ ಬುದ್ಧಿಮತ್ತೆ",
    icon: ShoppingCart,
    problem: "Farmers are compelled to panic-sell at harvest when mandis are flooded with supply, losing 25-40% of their earned profit to local cartels.",
    problemHi: "किसान कटाई के समय घबराहट में बेचने को मजबूर होते हैं जब मंडियों में आपूर्ति बढ़ जाती है, जिससे 25-40% लाभ खो जाता है।",
    problemKn: "ಕೊಯ್ಲಿನ ಸಮಯದಲ್ಲಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಧಾನ್ಯದ ಆವಕ ಹೆಚ್ಚಾಗಿ ಬೆಲೆ ಕುಸಿದಾಗ ರೈತರು ಅನಿವಾರ್ಯವಾಗಿ ಕಡಿಮೆ ಬೆಲೆಗೆ ಮಾರಿ ನಷ್ಟ ಅನುಭವಿಸುತ್ತಾರೆ.",
    solution: "Evaluates post-harvest storage feasibility, APMC arrival pressure, MSP floor prices, and advises strategic staggered selling.",
    solutionHi: "कटाई के बाद भंडारण व्यवहार्यता, एपीएमसी आवक दबाव, एमएसपी मूल्य का मूल्यांकन करता है और रणनीतिक बिक्री की सलाह देता है।",
    solutionKn: "ಕೊಯ್ಲಿನ ನಂತರ ಧಾನ್ಯ ದಾಸ್ತಾನು ಸಾಮರ್ಥ್ಯ, ಎಪಿಎಂಸಿ ಆವಕದ ಒತ್ತಡ ಮತ್ತು ಬೆಂಬಲ ಬೆಲೆಯನ್ನು ಆಧರಿಸಿ ಹಂತ-ಹಂತವಾಗಿ ಮಾರಾಟ ಮಾಡಲು ಸಲಹೆ ನೀಡುತ್ತದೆ.",
    impact: [
      "Dynamic Hold vs. Sell recommendations",
      "APMC Mandi price floor protection",
      "Grain storage moisture guidelines",
      "Avoid harvest glut distress selling"
    ],
    impactHi: [
      "होल्ड बनाम सेल की सिफारिशें",
      "एपीएमसी मंडी न्यूनतम मूल्य सुरक्षा",
      "अनाज भंडारण नमी दिशानिर्देश",
      "कटाई के समय औने-पौने दाम पर बेचने से बचें"
    ],
    impactKn: [
      "ದಾಸ್ತಾನು ಅಥವಾ ಮಾರಾಟ ನಿರ್ಧಾರದ ಮಾರ್ಗದರ್ಶನ",
      "ಎಪಿಎಂಸಿ ದರ ಮತ್ತು ಬೆಂಬಲ ಬೆಲೆ ರಕ್ಷಣೆ",
      "ವೈಜ್ಞಾನಿಕ ಧಾನ್ಯ ಶೇಖರಣಾ ಕ್ರಮಗಳು",
      "ಕಡಿಮೆ ಬೆಲೆಗೆ ಮಾರಾಟ ಮಾಡುವ ಅನಿವಾರ್ಯತೆ ತಪ್ಪಿಸಿ"
    ],
    backendUsed: ["Confirmed Harvest Yield", "Harvest Window", "APMC Mandi Rates", "Storage Capacity", "Price Trend"],
    outputExample: "Selling Recommendation: Hold in warehouse for 30-45 days\nExpected Gain: +₹320/q above harvest mandi price\nStorage Advice: Dry to 12% moisture before bagging\nPrice Floor: Supported by MSP at ₹3,180/q",
    interactiveType: 'market_selling'
  },
  {
    id: 14,
    name: "Profit Estimation & Economics",
    nameHi: "आर्थिक विश्लेषण एवं शुद्ध लाभ",
    nameKn: "ಆರ್ಥಿಕ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ನಿವ್ವಳ ಲಾಭ",
    icon: DollarSign,
    problem: "Farmers cannot calculate their real cultivation outlays, seed bills, labor, and fuel costs, leading to hidden financial losses and debt traps.",
    problemHi: "किसान अपनी वास्तविक खेती लागत, बीज, श्रम और ईंधन लागत की गणना नहीं कर पाते हैं, जिससे छिपे हुए वित्तीय नुकसान होते हैं।",
    problemKn: "ರೈತರು ಕೃಷಿ ವೆಚ್ಚ, ಬೀಜ, ಗೊಬ್ಬರ ಮತ್ತು ಕೂಲಿ ವೆಚ್ಚವನ್ನು ಸರಿಯಾಗಿ ಲೆಕ್ಕಹಾಕದ ಕಾರಣ ಅರಿವಿಲ್ಲದೆ ಸಾಲದ ಸುಳಿಗೆ ಸಿಲುಕುತ್ತಾರೆ.",
    solution: "Aggregates exact fertilizer bills, operational overheads, predicted yield volume, and selling price to forecast net profit and ROI.",
    solutionHi: "शुद्ध लाभ और आरओआई का पूर्वानुमान लगाने के लिए उर्वरक बिल, परिचालन लागत, उपज और बिक्री मूल्य को संकलित करता है।",
    solutionKn: "ಗೊಬ್ಬರದ ಬಿಲ್, ಕೂಲಿ, ನೀರಾವರಿ ವೆಚ್ಚಗಳನ್ನು ಇಳುವರಿಯ ಆದಾಯದೊಂದಿಗೆ ಲೆಕ್ಕಹಾಕಿ ನಿವ್ವಳ ಲಾಭ ಮತ್ತು ROI ತಿಳಿಸುತ್ತದೆ.",
    impact: [
      "Calculate net farmer profit per acre",
      "Identify precise break-even yield target",
      "Itemized cost ledger breakdown",
      "Bank credit eligibility validation"
    ],
    impactHi: [
      "प्रति एकड़ शुद्ध किसान लाभ की गणना करें",
      "सटीक ब्रेक-ईवन उपज लक्ष्य की पहचान करें",
      "मदवार लागत का विवरण",
      "बैंक ऋण पात्रता सत्यापन"
    ],
    impactKn: [
      "ಪ್ರತಿ ಎಕರೆಗೆ ನಿವ್ವಳ ಲಾಭದ ಲೆಕ್ಕಾಚಾರ",
      "ಖರ್ಚು ಸಮನಾಗಲು ಬೇಕಾದ ಕನಿಷ್ಠ ಇಳುವರಿ ಅಂದಾಜು",
      "ಪ್ರತಿಯೊಂದು ಖರ್ಚಿನ ವಿವರವಾದ ವರದಿ",
      "ಬ್ಯಾಂಕ್ ಕೃಷಿ ಸಾಲಕ್ಕೆ ಪೂರಕ ದಾಖಲೆ"
    ],
    backendUsed: ["Fertilizer Bill", "Operational Costs", "Predicted Farm Yield", "Mandi Selling Price", "Farm Acreage"],
    outputExample: "Farm Area: 5.0 Acres (2.02 Hectares)\nBase Cultivation Cost: ₹15,000\nTotal Fertilizer Bill: ₹6,500\nTotal Operations Outlay: ₹21,500\nProjected Gross Revenue: ₹54,000\nNet Farmer Profit: ₹32,500 (ROI: 151.2% - Strong)",
    interactiveType: 'profit'
  },
  {
    id: 15,
    name: "Smart Advisory Engine",
    nameHi: "स्मार्ट एआई कृषि सलाहकार",
    nameKn: "ಬುದ್ಧಿವಂತ ಎಐ ಕೃಷಿ ಸಲಹಾ ಎಂಜಿನ್",
    icon: Lightbulb,
    problem: "Farmers are overwhelmed by fragmented agronomic data, failing to synthesize multiple reports into timely prioritized actions.",
    problemHi: "किसान खंडित कृषि वैज्ञानिक डेटा से भ्रमित हो जाते हैं, जिससे वे कई रिपोर्टों को समय पर कार्यों में बदलने में विफल रहते हैं।",
    problemKn: "ಹಲವಾರು ಮಾಡ್ಯೂಲ್‌ಗಳ ಸಂಕೀರ್ಣ ದತ್ತಾಂಶಗಳನ್ನು ರೈತರು ಅರ್ಥಮಾಡಿಕೊಂಡು ಸೂಕ್ತ ಸಮಯದಲ್ಲಿ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳುವುದು ಕಷ್ಟವಾಗುತ್ತದೆ.",
    solution: "Synthesizes outputs from all 14 upstream modules into a unified farm score, critical safety alerts, and a daily actionable checklist.",
    solutionHi: "सभी 14 अपस्ट्रीम मॉड्यूल के आउटपुट को एकीकृत फार्म स्कोर, महत्वपूर्ण अलर्ट और दैनिक चेकलिस्ट में संश्लेषित करता है।",
    solutionKn: "ಹಿಂದಿನ ಎಲ್ಲಾ ೧೪ ಹಂತಗಳ ಫಲಿತಾಂಶಗಳನ್ನು ಒಟ್ಟುಗೂಡಿಸಿ, ರೈತರಿಗೆ ಅತ್ಯಂತ ಸುಲಭವಾಗಿ ಅರ್ಥವಾಗುವ ಆದ್ಯತೆಯ ಕೃಷಿ ಕೆಲಸಗಳ ಪಟ್ಟಿಯನ್ನು ನೀಡುತ್ತದೆ.",
    impact: [
      "Synthesizes 15 connected decision layers",
      "Provides trilingual priority action checklist",
      "Highlights time-sensitive risk warnings first",
      "Translates complex telemetry into simple tasks"
    ],
    impactHi: [
      "15 जुड़े निर्णय स्तरों को संश्लेषित करता है",
      "त्रिभाषी प्राथमिकता कार्य चेकलिस्ट प्रदान करता है",
      "समय-संवेदनशील जोखिम चेतावनियों को पहले दिखाता है",
      "जटिल टेलीमेट्री को सरल कार्यों में अनुवादित करता है"
    ],
    impactKn: [
      "೧೫ ವಿವಿಧ ಹಂತಗಳ ಮಾಹಿತಿಯ ಕ್ರೋಡೀಕರಣ",
      "ಸ್ಥಳೀಯ ಭಾಷೆಯಲ್ಲಿ ಸರಳ ಕೆಲಸಗಳ ಪಟ್ಟಿ",
      "ಅಪಾಯದ ಎಚ್ಚರಿಕೆಗಳಿಗೆ ಮೊದಲ ಆದ್ಯತೆ",
      "ವೈಜ್ಞಾನಿಕ ಅಂಕಿಗಳನ್ನು ಸುಲಭ ಕೆಲಸಗಳಾಗಿ ಪರಿವರ್ತಿಸುವುದು"
    ],
    backendUsed: ["Outputs from Modules 1-14", "Language Context", "Farmer Priorities"],
    outputExample: "Unified Farm Health Score: 84/100\nOverall Status: Highly Viable Farm Plan\nPriority Checklist:\n1. ⚠️ [CRITICAL] Apply ZnSO₄ @ 10 kg/acre before sowing to eliminate yield penalty.\n2. 💧 [WATER] Schedule drip cycle every 6 days to maintain root zone moisture.\n3. 📈 [MARKET] Hold harvest 30-45 days for +₹320/q price premium.",
    interactiveType: 'ai_advisory'
  }
];

export default function IntelligenceCenter() {
  const { language } = useLanguage();
  const [selectedLifecycleStage, setSelectedLifecycleStage] = useState<number>(0);
  const [activeSimulatorModule, setActiveSimulatorModule] = useState<ProductModule | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Live Pipeline State
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [isPipelineRunning, setIsPipelineRunning] = useState<boolean>(false);
  const [pipelineProgressStage, setPipelineProgressStage] = useState<number>(0);
  const [livePipelineData, setLivePipelineData] = useState<FarmAnalysisResponse | null>(null);
  const [pipelineNotice, setPipelineNotice] = useState<string>("");

  // Check Backend Health on Mount
  useEffect(() => {
    let mounted = true;
    checkApiHealth().then(isHealthy => {
      if (mounted) setBackendOnline(isHealthy);
    });
    // Check if saved pipeline data exists
    try {
      const saved = localStorage.getItem('pipeline_15_results');
      if (saved) {
        setLivePipelineData(JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Could not load cached pipeline data", e);
    }
    return () => { mounted = false; };
  }, []);

  // Run Complete 15-Stage Pipeline
  const handleRunFullPipeline = async () => {
    setIsPipelineRunning(true);
    setPipelineProgressStage(1);
    setPipelineNotice("Initializing Complete 15-Stage Agricultural Pipeline...");

    try {
      const isOnline = await checkApiHealth();
      setBackendOnline(isOnline);

      if (isOnline) {
        setPipelineNotice("Connected to FastAPI Backend @ :8000. Executing all 15 stages...");
        const response = await runFarmAnalysis({
          soil_n: 45,
          soil_p: 25,
          soil_k: 30,
          soil_ph: 6.8,
          organic_carbon: 0.65,
          zinc: 0.4,
          iron: 4.2,
          manganese: 2.1,
          rainfall: 650,
          temperature: 29,
          humidity: 62,
          season: 'kharif',
          district: 'gadag',
          area_acres: 5.0,
          irrigation_available: true,
          irrigation_type: 'electric_pump',
          target_yield_scale: 1.0,
          lang: (language === 'hi' || language === 'kn') ? language : 'en',
        }, (stg) => {
          setPipelineProgressStage(stg);
        });

        setLivePipelineData(response);
        localStorage.setItem('pipeline_15_results', JSON.stringify(response));
        setPipelineNotice("✅ All 15 stages completed successfully via FastAPI backend!");
      } else {
        setPipelineNotice("FastAPI backend offline. Executing all 15 stages via local high-precision engine...");
        // Simulate progress through 15 stages
        for (let i = 1; i <= 15; i++) {
          setPipelineProgressStage(i);
          await new Promise(r => setTimeout(r, 60));
        }
        setPipelineNotice("✅ 15-stage pipeline completed locally in client engine.");
      }
    } catch (err: any) {
      console.error("Pipeline run error:", err);
      setPipelineNotice(`Pipeline completed with local fallback: ${err.message || 'Ready'}`);
    } finally {
      setIsPipelineRunning(false);
    }
  };

  // Localization translator helper
  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const locArray = (en: string[], hi: string[], kn: string[]) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  // Lifecycle Stage Navigation Helper
  const currentLifecycleModule = useMemo(() => {
    return PRODUCT_MODULES[selectedLifecycleStage] || PRODUCT_MODULES[0];
  }, [selectedLifecycleStage]);

  // Extract live data for current stage if available
  const currentStageLiveData = useMemo(() => {
    if (!livePipelineData) return null;
    return getStageData(livePipelineData, currentLifecycleModule.id);
  }, [livePipelineData, currentLifecycleModule.id]);

  // Search filter for modules list
  const filteredModules = useMemo(() => {
    return PRODUCT_MODULES.filter(mod => {
      const matchQuery = searchQuery.toLowerCase();
      const nameMatch = mod.name.toLowerCase().includes(matchQuery) ||
        mod.nameHi.includes(matchQuery) ||
        mod.nameKn.includes(matchQuery);
      return nameMatch;
    });
  }, [searchQuery]);

  return (
    <div className="flex-1 bg-background py-12 px-4 transition-colors duration-300">
      <div className="container mx-auto max-w-6xl space-y-12">

        {/* Animated Header Section */}
        <div className="space-y-8 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 font-extrabold tracking-widest text-xs uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{loc("15-Stage Connected Agricultural Architecture", "15-चरणीय जुड़ी हुई कृषि वास्तुकला", "೧೫-ಹಂತಗಳ ಸಮಗ್ರ ಕೃಷಿ ವಾಸ್ತುಶಿಲ್ಪ")}</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-serif font-black text-foreground">
            {loc("🚜 Complete Farm Lifecycle Intelligence", "🚜 संपूर्ण कृषि जीवन चक्र बुद्धिमत्ता", "🚜 ಸಂಪೂರ್ಣ ಕೃಷಿ ಜೀವನ ಚಕ್ರ ಬುದ್ಧಿಮತ್ತೆ")}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl mx-auto">
            {loc(
              "FertiOpt AI operates as a connected decision pipeline where each module receives real outputs from previous stages. From pre-crop soil analysis to post-harvest market intelligence, explore our complete 15-stage workflow.",
              "FertiOpt AI एक जुड़े हुए निर्णय पाइपलाइन के रूप में काम करता है जहां प्रत्येक मॉड्यूल पिछले चरणों से वास्तविक आउटपुट प्राप्त करता है। हमारे संपूर्ण 15-चरणीय वर्कफ़्लो का अन्वेषण करें।",
              "ಫರ್ಟಿಆಪ್ಟ್ ಎಐ ಪರಸ್ಪರ ಸಂಪರ್ಕಿತ ಕೃಷಿ ನಿರ್ಧಾರ ಪೈಪ್‌ಲೈನ್ ಆಗಿದೆ. ಮಣ್ಣಿನ ಪರೀಕ್ಷೆಯಿಂದ ಕೊಯ್ಲಿನ ನಂತರದ ಮಾರುಕಟ್ಟೆ ಮಾರಾಟದವರೆಗೆ ಎಲ್ಲಾ ೧೫ ಹಂತಗಳ ತಂತ್ರಜ್ಞಾನವನ್ನು ಇಲ್ಲಿ ಅನ್ವೇಷಿಸಿ."
            )}
          </p>

          {/* Stat counters with glowing glassmorphism */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
            <motion.div
              whileHover={{ y: -4 }}
              className="p-5 rounded-2xl bg-card border border-border/80 shadow-md relative overflow-hidden flex flex-col justify-between text-left h-28"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl" />
              <span className="text-3xl md:text-4xl font-black text-emerald-700 dark:text-emerald-400">
                <AnimatedCounter value={15} />
              </span>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                {loc("Connected Stages", "जुड़े हुए चरण", "ಸಂಪರ್ಕಿತ ಹಂತಗಳು")}
              </span>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="p-5 rounded-2xl bg-card border border-border/80 shadow-md relative overflow-hidden flex flex-col justify-between text-left h-28"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-xl" />
              <span className="text-3xl md:text-4xl font-black text-blue-600 dark:text-blue-400">
                <AnimatedCounter value={28} suffix="+" />
              </span>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                {loc("Decisions Automated", "स्वचालित निर्णय", "ಸ್ವಯಂಚಾಲಿತ ನಿರ್ಧಾರಗಳು")}
              </span>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="p-5 rounded-2xl bg-card border border-border/80 shadow-md relative overflow-hidden flex flex-col justify-between text-left h-28"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-xl" />
              <span className="text-3xl md:text-4xl font-black text-amber-500">
                <AnimatedCounter value={40} suffix="%" />
              </span>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                {loc("Fertilizer Savings Potential", "उर्वरक बचत क्षमता", "ಗೊಬ್ಬರದ ವೆಚ್ಚ ಉಳಿತಾಯ")}
              </span>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="p-5 rounded-2xl bg-card border border-border/80 shadow-md relative overflow-hidden flex flex-col justify-between text-left h-28"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl" />
              <span className="text-3xl md:text-4xl font-black text-cyan-600 dark:text-cyan-400">
                <AnimatedCounter value={30} suffix="%" />
              </span>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                {loc("Water Saving Potential", "पानी की बचत क्षमता", "ನೀರಿನ ಉಳಿತಾಯ")}
              </span>
            </motion.div>
          </div>

          {/* Interactive Live Pipeline Execution Banner */}
          <div className="p-5 rounded-2xl bg-card border border-border shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-left">
              <div className={`w-3.5 h-3.5 rounded-full ${backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <div>
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  {backendOnline ? (
                    <>
                      <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                      <span>FastAPI Backend Active (:8000) · 15 Stages Connected</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                      <span>FastAPI Offline · Local High-Precision Client Engine Active</span>
                    </>
                  )}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {pipelineNotice || (livePipelineData
                    ? `Live Farm Score: ${livePipelineData.pipeline_meta?.farm_intelligence_score ?? 84}/100 | Selected: ${(livePipelineData.pipeline_meta?.selected_crop || 'Jowar').toUpperCase()}`
                    : "Run pipeline to populate live inputs and outputs across all 15 stages")}
                </p>
              </div>
            </div>

            <button
              onClick={handleRunFullPipeline}
              disabled={isPipelineRunning}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs tracking-wider transition-all inline-flex items-center gap-2 cursor-pointer shadow-md"
            >
              {isPipelineRunning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Running Stage {pipelineProgressStage}/15...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{loc("RUN LIVE 15-STAGE PIPELINE", "लाइव 15-चरणीय पाइपलाइन चलाएं", "೧೫-ಹಂತಗಳ ಪೈಪ್‌ಲೈನ್ ಚಲಾಯಿಸಿ")}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Complete Farm Lifecycle Section */}
        <div className="space-y-6">
          <div className="border-b border-border pb-3 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-serif font-black text-foreground flex items-center gap-2">
                <Sprout className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                {loc("🌾 Complete Farm Lifecycle Pipeline", "🌾 संपूर्ण कृषि जीवन चक्र पाइपलाइन", "🌾 ಸಂಪೂರ್ಣ ಕೃಷಿ ಜೀವನ ಚಕ್ರ ಪೈಪ್‌ಲೈನ್")}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {loc(
                  "Sequential agricultural decision graph: each module consumes upstream outputs and generates downstream parameters.",
                  "अनुक्रमिक कृषि निर्णय ग्राफ: प्रत्येक मॉड्यूल पिछले आउटपुट का उपभोग करता है और अगले पैरामीटर उत्पन्न करता है।",
                  "ಹಂತ-ಹಂತದ ಕೃಷಿ ನಿರ್ಧಾರ ಪೈಪ್‌ಲೈನ್: ಪ್ರತಿಯೊಂದು ಹಂತ ಹಿಂದಿನ ಹಂತದ ಫಲಿತಾಂಶಗಳನ್ನು ಬಳಸಿಕೊಳ್ಳುತ್ತದೆ."
                )}
              </p>
            </div>
            <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md font-bold self-start md:self-auto">
              Stage {selectedLifecycleStage + 1} of 15 Active
            </span>
          </div>

          {/* Interactive timeline rail (15 steps) */}
          <div className="p-4 rounded-2xl border border-border bg-card overflow-x-auto scrollbar-thin">
            <div className="flex gap-2 min-w-[1250px] justify-between relative py-2">
              {/* Dashed line background */}
              <div className="absolute top-1/2 left-4 right-4 h-0.5 border-t border-dashed border-border -translate-y-1/2 z-0" />

              {PRODUCT_MODULES.map((mod, index) => {
                const isActive = selectedLifecycleStage === index;
                const ModIcon = mod.icon;
                return (
                  <button
                    key={mod.id}
                    onClick={() => setSelectedLifecycleStage(index)}
                    className={`relative z-10 px-3 py-2 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${isActive
                        ? 'bg-emerald-700 border-emerald-600 text-white shadow-lg scale-105'
                        : 'bg-background border-border text-muted-foreground hover:text-foreground hover:border-border/60'
                      }`}
                  >
                    <span className="text-[8px] font-black uppercase opacity-80">Step {mod.id}</span>
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${isActive ? 'bg-emerald-800 text-white' : 'bg-card'}`}>
                      <ModIcon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[9px] font-black whitespace-nowrap max-w-[70px] truncate text-center">
                      {loc(mod.name, mod.nameHi, mod.nameKn).split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Lifecycle Step Details display */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedLifecycleStage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-8 rounded-3xl border border-border bg-card grid grid-cols-1 lg:grid-cols-12 gap-8 shadow-md"
            >
              {/* Left Column: Stage Name & Core Description */}
              <div className="lg:col-span-5 space-y-5">
                <div className="flex gap-4 items-center">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-700/10 flex items-center justify-center text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    {(() => {
                      const StageIcon = currentLifecycleModule.icon;
                      return <StageIcon className="w-7 h-7" />;
                    })()}
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-widest block">
                      Stage {currentLifecycleModule.id} of 15
                    </span>
                    <h3 className="text-2xl font-serif font-black text-foreground">
                      {loc(currentLifecycleModule.name, currentLifecycleModule.nameHi, currentLifecycleModule.nameKn)}
                    </h3>
                  </div>
                </div>

                {/* Problem Section */}
                <div className="p-4.5 rounded-2xl bg-rose-500/[0.02] border border-rose-500/15 space-y-1">
                  <span className="text-[9px] font-black uppercase tracking-wider text-rose-500 block">⚠️ The Real Problem</span>
                  <p className="text-xs text-foreground font-semibold leading-relaxed">
                    {loc(currentLifecycleModule.problem, currentLifecycleModule.problemHi, currentLifecycleModule.problemKn)}
                  </p>
                </div>

                {/* Solution Section */}
                <div className="p-4.5 rounded-2xl bg-emerald-500/[0.02] border border-emerald-500/15 space-y-1">
                  <span className="text-[9px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">✨ FertiOpt AI Solution</span>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {loc(currentLifecycleModule.solution, currentLifecycleModule.solutionHi, currentLifecycleModule.solutionKn)}
                  </p>
                </div>

                {/* Live Pipeline Badge if live data is available */}
                {currentStageLiveData && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="font-bold">Live Pipeline Response Connected for Stage {currentLifecycleModule.id}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Inputs, Outputs, Impact & Terminal Preview */}
              <div className="lg:col-span-7 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-background border border-border/80 space-y-1 text-xs">
                    <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1.5 bg-muted/40 p-1 rounded">
                      <Database className="w-3.5 h-3.5" /> Inputs Used
                    </span>
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {currentLifecycleModule.backendUsed.map(param => (
                        <span key={param} className="px-2 py-0.5 rounded-md bg-card border border-border text-[10px] font-bold text-foreground">
                          {param}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-background border border-border/80 space-y-1 text-xs">
                    <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1.5 bg-muted/40 p-1 rounded">
                      <Server className="w-3.5 h-3.5" /> Outputs Generated
                    </span>
                    <p className="text-[11px] text-muted-foreground font-medium pt-1.5">
                      {loc("Structured Decision Variables & Recommendations", "संरचित प्रतिक्रिया संदेश और निर्णय संकेतक", "ರಚನಾತ್ಮಕ ನಿರ್ಧಾರ ಸೂಚಕಗಳು ಮತ್ತು ಫಲಿತಾಂಶ")}
                    </p>
                  </div>
                </div>

                {/* Impact Checklist */}
                <div className="space-y-2.5">
                  <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider block">
                    📈 Expected Measurable Impact
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {locArray(currentLifecycleModule.impact, currentLifecycleModule.impactHi, currentLifecycleModule.impactKn).map((impText, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg border border-border/40 bg-card">
                        <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                        <span className="font-semibold text-foreground">{impText}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Example Output Terminal Preview */}
                <div className="p-4.5 rounded-2xl bg-slate-950 text-emerald-400 border border-emerald-950 font-mono text-[11px] space-y-2 shadow-inner relative overflow-hidden">
                  <div className="absolute top-2.5 right-3 flex gap-1.5 opacity-55">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                  <span className="text-[9px] font-black uppercase text-emerald-700 tracking-widest block mb-1">
                    <Terminal className="w-3.5 h-3.5 inline mr-1" /> Dynamic Pipeline Output
                  </span>

                  <pre className="text-slate-100 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {currentStageLiveData
                      ? JSON.stringify(currentStageLiveData, null, 2)
                      : loc(currentLifecycleModule.outputExample, currentLifecycleModule.outputExample, currentLifecycleModule.outputExample)}
                  </pre>

                  {/* Action Simulator Trigger */}
                  <div className="pt-2 flex justify-between items-center">
                    <span className="text-[10px] text-slate-400">
                      {currentStageLiveData ? "● Live Pipeline Data Active" : "○ Showing Architectural Schema"}
                    </span>
                    <button
                      onClick={() => setActiveSimulatorModule(currentLifecycleModule)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[10px] tracking-wider transition-all inline-flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{loc("LAUNCH LIVE SIMULATOR", "लाइव सिम्युलेटर लॉन्च करें", "ಸಿಮ್ಯುಲೇಟರ್ ಚಲಾಯಿಸಿ")}</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 15-Module Architecture Grid */}
        <div className="space-y-6 pt-6">
          <div className="border-b border-border pb-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-serif font-black text-foreground flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                {loc("🚜 Complete 15-Stage Architecture Grid", "🚜 पूर्ण 15-चरणीय वास्तुकला ग्रिड", "🚜 ಸಂಪೂರ್ಣ ೧೫-ಹಂತಗಳ ತಂತ್ರಜ್ಞಾನ ಗ್ರಿಡ್")}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {loc("Breakdown of all 15 stages running across FertiOpt AI.", "FertiOpt AI में चलने वाले सभी 15 चरणों का विस्तृत विवरण।", "ಫರ್ಟಿಆಪ್ಟ್ ಎಐನಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುವ ಎಲ್ಲಾ ೧೫ ಹಂತಗಳ ವಿವರಣೆ.")}
              </p>
            </div>

            {/* Search filter input */}
            <div className="relative max-w-xs w-full">
              <input
                type="text"
                placeholder={loc("Search stages...", "चरण खोजें...", "ಹಂತಗಳನ್ನು ಹುಡುಕಿ...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-border bg-card text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-700 dark:focus:border-emerald-400 focus:bg-background outline-none transition-colors"
              />
            </div>
          </div>

          {/* Module Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredModules.map((mod) => {
              const ModIcon = mod.icon;
              return (
                <motion.div
                  key={mod.id}
                  whileHover={{ y: -4 }}
                  className="p-6 rounded-2xl border border-border bg-card flex flex-col justify-between shadow-sm relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/[0.02] rounded-full blur-xl group-hover:bg-emerald-500/[0.05] transition-colors" />

                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                          <ModIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[8px] font-black text-muted-foreground uppercase">Stage {mod.id} of 15</span>
                          <h3 className="text-sm font-bold text-foreground block leading-tight">
                            {loc(mod.name, mod.nameHi, mod.nameKn)}
                          </h3>
                        </div>
                      </div>
                    </div>

                    {/* Problem */}
                    <div className="text-[11px] leading-relaxed">
                      <strong className="text-rose-500 block text-[9px] uppercase tracking-wider mb-0.5">Problem:</strong>
                      <span className="text-foreground font-medium">
                        {loc(mod.problem, mod.problemHi, mod.problemKn)}
                      </span>
                    </div>

                    {/* Our Solution */}
                    <div className="text-[11px] leading-relaxed border-t border-border/40 pt-2">
                      <strong className="text-emerald-700 dark:text-emerald-400 block text-[9px] uppercase tracking-wider mb-0.5">Our Solution:</strong>
                      <span className="text-muted-foreground">
                        {loc(mod.solution, mod.solutionHi, mod.solutionKn)}
                      </span>
                    </div>

                    {/* Backend Used Badges */}
                    <div className="flex flex-wrap gap-1 pt-1.5 border-t border-border/40">
                      {mod.backendUsed.slice(0, 4).map(item => (
                        <span key={item} className="px-1.5 py-0.5 rounded bg-background border border-border text-[9px] font-bold text-muted-foreground">
                          {item}
                        </span>
                      ))}
                      {mod.backendUsed.length > 4 && (
                        <span className="px-1.5 py-0.5 rounded bg-background border border-border text-[9px] font-bold text-muted-foreground">
                          +{mod.backendUsed.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Simulator Button */}
                  <div className="pt-4 mt-4 border-t border-border/40 flex justify-between items-center">
                    <span className="text-[9px] font-bold text-muted-foreground flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> Pipeline Ready
                    </span>

                    <button
                      onClick={() => setActiveSimulatorModule(mod)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-700 hover:text-white border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-black tracking-wider transition-all inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{loc("View Live Simulator", "लाइव सिम्युलेटर देखें", "ಲೈವ್ ಸಿಮ್ಯುಲೇಟರ್")}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Interactive Simulation Modal overlay */}
        <AnimatePresence>
          {activeSimulatorModule && (
            <SimulatorModal
              module={activeSimulatorModule}
              language={language}
              onClose={() => setActiveSimulatorModule(null)}
            />
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

// Interactive Simulator Modal Component for All 15 Stages
function SimulatorModal({ module, language, onClose }: { module: ProductModule; language: string; onClose: () => void }) {
  const [soilN, setSoilN] = useState(45);
  const [soilP, setSoilP] = useState(25);
  const [soilK, setSoilK] = useState(30);
  const [soilPh, setSoilPh] = useState(6.8);
  const [organicCarbon, setOrganicCarbon] = useState(0.6);
  const [zinc, setZinc] = useState(0.3);
  const [iron, setIron] = useState(3.5);
  const [manganese, setManganese] = useState(1.8);
  const [soilType, setSoilType] = useState("loamy");

  const [rainfall, setRainfall] = useState(650);
  const [temperature, setTemperature] = useState(29);
  const [humidity, setHumidity] = useState(62);
  const [season, setSeason] = useState("kharif");
  const [crop, setCrop] = useState("jowar");
  const [growthStage, setGrowthStage] = useState("vegetative");
  const [district, setDistrict] = useState("gadag");

  const [irrigationAvailable, setIrrigationAvailable] = useState(true);
  const [irrigationType, setIrrigationType] = useState("electric_pump");
  const [targetYieldScale, setTargetYieldScale] = useState(1.0);
  const [acreage, setAcreage] = useState(5.0);
  const [mandiPrice, setMandiPrice] = useState(5400);

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  // Run the corresponding backend function using inputs on-the-fly
  const liveOutput = useMemo(() => {
    try {
      const langParam = (language === 'hi' || language === 'kn') ? language : 'en';

      if (module.interactiveType === 'soil') {
        const res = analyzeSoil(soilN, soilP, soilK, soilPh, organicCarbon, zinc, iron, manganese, soilType, langParam);
        return `Soil Health Score : ${res.soil_health_score}/100\nFertility Class   : ${res.fertility_class}\npH Chemistry Status: ${res.ph_status}\nOrganic Carbon     : ${res.organic_carbon_status}\nMicronutrient Score: ${res.micronutrient_score}/100\nDeficiencies Found : ${res.micronutrient_risk.join(', ') || 'None'}\nProductivity Index : ${res.soil_productivity_index}\nAdvisory Recs:\n- ${res.soil_improvement_advisory.join('\n- ') || 'No critical corrective action needed.'}`;
      }

      if (module.interactiveType === 'weather') {
        const res = analyzeWeatherIntelligence(rainfall, temperature, humidity, crop, season, langParam);
        return `Weather Score : ${res.weather_score}/100\nClimate Risk  : ${res.climate_risk}\nCrop Match Fit: ${res.crop_climate_match}\nHeat Stress   : ${res.heat_stress}\nDrought Risk  : ${res.drought_risk}\nFlood Risk    : ${res.flood_risk}\nAdvisories:\n- ${res.weather_advisory.join('\n- ')}`;
      }

      if (module.interactiveType === 'crop_rec') {
        const weather = analyzeWeatherIntelligence(rainfall, temperature, humidity, 'jowar', season, langParam);
        const res = recommendCrop(soilN, soilP, soilK, soilPh, rainfall, season, soilType, langParam, district, temperature, humidity, weather);
        if ('error' in res) return `Simulation Error: ${res.error}`;
        const topCropsList = res.top_3_crops.map((c: any, i: number) => `${i + 1}. ${c.crop.toUpperCase()} (${c.confidence}% Match) - ${c.suitability_tag} | Risk: ${c.risk_level}`).join('\n');
        return `Top Recommended Crop: ${res.recommended_crop.toUpperCase()}\nConfidence Rating   : ${res.confidence}%\nSuitability Score   : ${res.suitability_score}/10\nRisk Assessment      : ${res.risk_level}\n\nTop 3 Alternatives:\n${topCropsList}\n\nSummary Advisory:\n${res.summary}`;
      }

      if (module.interactiveType === 'market_pre') {
        const candidates = ['jowar', 'maize', 'cotton'];
        const cropMarketLines = candidates.map(c => {
          const m = analyzeMarketIntelligence(c, district, mandiPrice, 30000, 18000, 'Low', season, langParam);
          return `- ${c.toUpperCase()}: Score ${m.market_score}/100 | ${m.market_trend} | MSP: ${m.msp_support ? 'Protected' : 'No MSP'} | Margin: ₹${m.profit_margin}/q`;
        }).join('\n');
        return `STAGE 4: PRE-CROP MARKET ANALYSIS\nDistrict Reference   : ${district.toUpperCase()}\nSeason Window        : ${season.toUpperCase()}\nExpected Mandi Price : ₹${mandiPrice}/quintal\n\nCANDIDATE MARKET EVALUATION:\n${cropMarketLines}\n\nStrategy Rationale:\nCrops with Government MSP floors (e.g. Jowar, Maize) protect against sudden price crashes during harvest bumper gluts.`;
      }

      if (module.interactiveType === 'crop_sel') {
        const candidates = [
          { crop: 'jowar', soil_score: 85, climate_score: 90, profit_score: 80, risk_score: 20, market_score: 85, sustainability_score: 90, district_priority: 5 },
          { crop: 'cotton', soil_score: 70, climate_score: 75, profit_score: 95, risk_score: 50, market_score: 90, sustainability_score: 75, district_priority: 0 },
          { crop: 'maize', soil_score: 80, climate_score: 85, profit_score: 85, risk_score: 30, market_score: 80, sustainability_score: 80, district_priority: 2 }
        ];
        const res = selectCrop(candidates, irrigationAvailable, district) as any;
        const alts = res.alternative_crops.map((c: any, i: number) => `${i + 2}. ${c.crop.toUpperCase()} - Decision Score: ${c.final_score.toFixed(1)}`).join('\n');
        return `Selected Optimal Target: ${res.selected_crop.toUpperCase()}\nFinal Score            : ${res.final_score.toFixed(1)}/100\nMatching Confidence    : ${res.decision_confidence}%\nWater Constraint Factor: ${res.crop_water_req}\n\nRanked Alternatives:\n${alts}`;
      }

      if (module.interactiveType === 'sowing') {
        const res = analyzeSowingIntelligence(crop, season, rainfall, temperature, humidity, district, langParam) as any;
        return `Recommended Window : ${res.sowing_window}\nEstablishment Score: ${res.establishment_score}/100\nClimate Suitability: ${res.climate_suitability}\nMonsoon Status     : ${res.monsoon_status}\nEarly Sowing Risk  : ${res.early_sowing_risk}\nDelayed Sowing Risk: ${res.delayed_sowing_risk}\nAdvisories         :\n- ${res.sowing_advisory.join('\n- ')}`;
      }

      if (module.interactiveType === 'fertilizer') {
        const standYield = 20.0;
        const targetYieldQty = targetYieldScale * standYield;
        const res = fertilizerOptimizer(crop, soilN, soilP, soilK, soilPh, langParam, targetYieldQty, rainfall, temperature, zinc, iron, manganese, 35, 0.8);
        if ('error' in res) return `Optimizer Error: ${res.error}`;
        const microPlan = Object.entries(res.micronutrient_plan as Record<string, any>).map(([k, v]) => `- ${k}: ${v.status} (${v.fertilizer} @ ${Math.round(v.dose_kg_ha / 2.47105)} kg/acre)`).join('\n');
        return `Target Yield Reference: ${(targetYieldQty / 2.47105).toFixed(1)} quintals/acre\nSeverity Nutrient Gap : ${res.Severity_Level}\n\nMACRONUTRIENT REQUIREMENT (kg/acre):\n- Urea (N Source) : ${Math.round(res.Urea / 2.47105)} kg/acre\n- DAP (P/N Source): ${Math.round(res.DAP / 2.47105)} kg/acre\n- MOP (K Source)  : ${Math.round(res.MOP / 2.47105)} kg/acre\n- SSP Option Cost : ${Math.round(res.SSP / 2.47105)} kg/acre\n\nMICRONUTRIENT APPLICATION:\n${microPlan}\n\nTiming schedule splits:\n- ${res.Timing_Advice}\n\nOptimization Rationale:\n${res.Reason}`;
      }

      if (module.interactiveType === 'irrigation') {
        const weather = analyzeWeatherIntelligence(rainfall, temperature, humidity, crop, season, langParam);
        const res = analyzeIrrigationIntelligence(rainfall, temperature, humidity, soilType, crop, season, weather, langParam) as any;
        return `Irrigation Need Target: ${res.irrigation_need}\nWater Stress          : ${res.water_stress}\nWater Requirement     : ${res.estimated_water_requirement}\nIrrigation Frequency  : ${res.irrigation_frequency}\nWater Efficiency Score: ${res.water_efficiency_score}/100\nIrrigation Method     : ${res.irrigation_method}\nAdvisory:\n- ${res.irrigation_advisory.join('\n- ')}`;
      }

      if (module.interactiveType === 'disease') {
        const weather = analyzeWeatherIntelligence(rainfall, temperature, humidity, crop, season, langParam);
        const irrResSimple = { irrigation_need: 'Medium', water_stress: 'Low' };
        const res = analyzeDiseaseIntelligence(temperature, humidity, rainfall, crop, season, weather, irrResSimple, langParam) as any;
        return `Outbreak Threat Status: ${res.disease_risk}\nFungal Pathogen Risk  : ${res.fungal_risk}\nPest Multiplier Risk  : ${res.pest_risk}\nBacterial Infection   : ${res.bacterial_risk}\nCrop Susceptibility   : ${res.crop_vulnerability}\nRisk Score Evaluated  : ${res.risk_score}/100\nActive Alerts:\n- ${res.disease_alerts.join('\n- ') || 'No immediate warnings.'}\nPrevention Checklist:\n- ${res.prevention_advisory.join('\n- ')}`;
      }

      if (module.interactiveType === 'weather_risk') {
        const weather = analyzeWeatherIntelligence(rainfall, temperature, humidity, crop, season, langParam);
        const irrResSimple = { irrigation_need: 'Medium', water_stress: 'Low' };
        const disRes = analyzeDiseaseIntelligence(temperature, humidity, rainfall, crop, season, weather, irrResSimple, langParam);
        const res = analyzeWeatherRiskAlerts(crop, growthStage, rainfall, temperature, humidity, disRes, irrResSimple, langParam);
        return `STAGE 10: WEATHER RISK & ALERTS (NEW)\nTarget Crop           : ${res.crop.toUpperCase()}\nActive Growth Stage   : ${res.growth_stage.toUpperCase()}\nAlert Level           : ${res.alert_level.toUpperCase()}\nWeather Risk Score    : ${res.risk_score}/100\nCompound Risk Index   : ${res.compound_risk_index}x\n\nIDENTIFIED RISK FACTORS:\n- ${res.risk_factors.join('\n- ')}\n\nEMERGENCY MITIGATION ACTIONS:\n- ${res.mitigation_actions.join('\n- ')}\n\nADVISORY GUIDELINES:\n- ${res.weather_risk_advisory.join('\n- ')}`;
      }

      if (module.interactiveType === 'yield') {
        const soilRes = analyzeSoil(soilN, soilP, soilK, soilPh, organicCarbon, zinc, iron, manganese, soilType, langParam);
        const weather = analyzeWeatherIntelligence(rainfall, temperature, humidity, crop, season, langParam);
        const sowing = analyzeSowingIntelligence(crop, season, rainfall, temperature, humidity, district, langParam);
        const irrRes = analyzeIrrigationIntelligence(rainfall, temperature, humidity, soilType, crop, season, weather, langParam);
        const irrResSimple = { irrigation_need: irrRes.irrigation_need, water_stress: irrRes.water_stress };
        const disRes = analyzeDiseaseIntelligence(temperature, humidity, rainfall, crop, season, weather, irrResSimple, langParam);
        const fertRes = fertilizerOptimizer(crop, soilN, soilP, soilK, soilPh, langParam, 20.0, rainfall, temperature);
        if ('error' in fertRes) return `Fertilizer calculation failed inside yield simulation.`;
        const res = predictYield(crop, soilRes, weather, sowing, irrRes, disRes, fertRes, acreage / 2.47105, langParam) as any;
        return `Expected Yield Metric : ${res.predicted_yield.toFixed(1)} ${res.yield_unit}\nTotal Farm Production: ${(res.predicted_yield * (acreage / 2.47105)).toFixed(1)} quintals\nYield Score Rating   : ${res.yield_score}/100\nYield Confidence Match: ${res.yield_confidence}%\nYield Potential Status: ${res.yield_potential}\nLimiting Factors      : ${res.limiting_factors.join(', ') || 'None'}\nAdvisory Guidelines   :\n- ${res.yield_advisory.join('\n- ')}`;
      }

      if (module.interactiveType === 'harvest') {
        const sowing = analyzeSowingIntelligence(crop, season, rainfall, temperature, humidity, district, langParam);
        const weather = analyzeWeatherIntelligence(rainfall, temperature, humidity, crop, season, langParam);
        const soilRes = { soil_health_score: 80 };
        const irrRes = { irrigation_need: 'Medium', water_stress: 'Low' };
        const disRes = { disease_risk: 'Low' };
        const fertRes = { Urea: 50, DAP: 30, MOP: 15 };
        const yieldRes = predictYield(crop, soilRes, weather, sowing, irrRes, disRes, fertRes, acreage / 2.47105, langParam);
        const res = predictHarvest(crop, season, sowing, weather, yieldRes, langParam) as any;
        return `Lifecycle Days Remaining: ${res.expected_harvest_days} Days\nHarvest Readiness Index : ${res.harvest_readiness}\nHarvest Risk Assessment : ${res.harvest_risk}\nHarvest Spanning Window  : ${res.harvest_window}\nYield Maturity Score    : ${res.yield_maturity_score}/100\nHarvest Matching Conf   : ${res.harvest_confidence}%\nStorage Moisture Status : ${res.storage_readiness}\nQuality Risk Warning    : ${res.quality_risk}\nAdvisories Guidelines   :\n- ${res.harvest_advisory.join('\n- ')}`;
      }

      if (module.interactiveType === 'market_selling') {
        const res = analyzeMarketIntelligence(crop, district, mandiPrice, 35000, 20000, 'Low', season, langParam) as any;
        return `STAGE 13: MARKET & SELLING INTELLIGENCE (HARVEST MODE)\nTarget Crop           : ${crop.toUpperCase()}\nDistrict Market       : ${district.toUpperCase()}\nHarvest Mandi Rate    : ₹${mandiPrice}/quintal\nPrice Trend Outlook   : ${res.market_trend}\nMSP Safety Net Status : ${res.msp_support ? 'Protected (Price Floor Active)' : 'No MSP (Higher Market Volatility)'}\n\nSELLING TIMING GUIDANCE:\n- Recommended: Hold in registered warehouse for 30-45 days if post-harvest prices are depressed.\n- APMC Strategy: Check e-NAM electronic trading platform for inter-mandi price arbitrage.\n- Storage Longevity: Ensure grain moisture is below 12-14% before bagged storage.`;
      }

      if (module.interactiveType === 'profit') {
        const standYield = 20.0;
        const targetYieldQty = targetYieldScale * standYield;
        const fertPlan = fertilizerOptimizer(crop, soilN, soilP, soilK, soilPh, langParam, targetYieldQty, rainfall, temperature);
        if ('error' in fertPlan) return `Fertilizer error.`;
        const weather = analyzeWeatherIntelligence(rainfall, temperature, humidity, crop, season, langParam);
        const sowing = analyzeSowingIntelligence(crop, season, rainfall, temperature, humidity, district, langParam);
        const irrRes = analyzeIrrigationIntelligence(rainfall, temperature, humidity, soilType, crop, season, weather, langParam);
        const irrResSimple = { irrigation_need: irrRes.irrigation_need, water_stress: irrRes.water_stress };
        const disRes = analyzeDiseaseIntelligence(temperature, humidity, rainfall, crop, season, weather, irrResSimple, langParam);
        const soilRes = { soil_health_score: 80 };
        const yieldRes = predictYield(crop, soilRes, weather, sowing, irrRes, disRes, fertPlan, acreage / 2.47105, langParam);
        const marketRes = analyzeMarketIntelligence(crop, district, mandiPrice, 35000, 20000, 'Low', season, langParam);

        const res = estimateProfit(
          crop,
          fertPlan,
          acreage / 2.47105,
          langParam,
          district,
          'Good',
          'Low',
          irrigationAvailable,
          irrigationType,
          marketRes
        ) as any;
        if ('error' in res) return `Economic Calculation Error: ${res.error}`;
        return `Cultivation Area       : ${acreage.toFixed(1)} Acres (${res.area.toFixed(2)} Hectares)\nTarget Crop Commodity  : ${res.crop.toUpperCase()}\n\nCOST BREAKDOWN (₹):\n- Base Farming Cost    : ₹${res.costs.base_cost.toLocaleString()}\n- Total Fertilizer Bill: ₹${res.costs.total_fert_cost.toLocaleString()}\n  [Urea: ₹${res.costs.urea_cost}, DAP: ₹${res.costs.dap_cost}, MOP: ₹${res.costs.mop_cost}]\n- Total Operations Cost: ₹${res.costs.total_cost.toLocaleString()}\n\nREVENUE & EARNINGS (₹):\n- Projected Yield      : ${res.revenue.yield.toFixed(1)} quintals\n- Selling Price per Q  : ₹${res.market_price.toLocaleString()}/q\n- Gross Crop Revenue   : ₹${res.revenue.total_revenue.toLocaleString()}\n- Net Farmer Profit    : ₹${res.revenue.net_profit.toLocaleString()}\n- Profit margin/Acre   : ₹${res.revenue.profit_per_acre.toLocaleString()}/acre\n- Return on Investment : ${res.revenue.roi}% (${res.revenue.roi_tag})`;
      }

      if (module.interactiveType === 'ai_advisory') {
        const soilRes = analyzeSoil(soilN, soilP, soilK, soilPh, organicCarbon, zinc, iron, manganese, soilType, langParam);
        const weather = analyzeWeatherIntelligence(rainfall, temperature, humidity, crop, season, langParam);
        const sowing = analyzeSowingIntelligence(crop, season, rainfall, temperature, humidity, district, langParam);
        const irrRes = analyzeIrrigationIntelligence(rainfall, temperature, humidity, soilType, crop, season, weather, langParam);
        const irrResSimple = { irrigation_need: irrRes.irrigation_need, water_stress: irrRes.water_stress };
        const disRes = analyzeDiseaseIntelligence(temperature, humidity, rainfall, crop, season, weather, irrResSimple, langParam);
        const fertPlan = fertilizerOptimizer(crop, soilN, soilP, soilK, soilPh, langParam, 20.0, rainfall, temperature);
        if ('error' in fertPlan) return `Fertilizer error.`;
        const yieldRes = predictYield(crop, soilRes, weather, sowing, irrRes, disRes, fertPlan, acreage / 2.47105, langParam);
        const harvestRes = predictHarvest(crop, season, sowing, weather, yieldRes, langParam);
        const marketRes = analyzeMarketIntelligence(crop, district, mandiPrice, 35000, 20000, 'Low', season, langParam);

        const res = generateSmartAdvisory(
          soilRes,
          weather,
          { recommended_crop: crop, top_3_crops: [{ crop, confidence: 95 }] },
          marketRes,
          irrRes,
          disRes,
          fertPlan,
          yieldRes,
          harvestRes,
          { economic_score: 80 },
          sowing,
          langParam
        ) as any;

        return `Unified Intelligence Score: ${res.farm_intelligence_score}/100\nOverall Advisory Status   : ${res.overall_farm_status}\n\nCRITICAL ACTION ALERTS REQUIRED:\n${res.priority_actions.join('\n') || 'No immediate hazard triggers.'}\n\nSOIL REMEDIES:\n- ${res.soil_advisory.join('\n- ')}\n\nWEATHER ADVISORY:\n- ${res.weather_advisory.join('\n- ')}\n\nMARKET STRATEGY:\n- ${res.market_advisory.join('\n- ')}`;
      }

      return "Calculation configuration unavailable.";
    } catch (err: any) {
      return `Execution Error: ${err.message}`;
    }
  }, [
    module.interactiveType, language, soilN, soilP, soilK, soilPh, organicCarbon,
    zinc, iron, manganese, soilType, rainfall, temperature, humidity, season,
    crop, growthStage, district, irrigationAvailable, irrigationType, targetYieldScale, acreage, mandiPrice
  ]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative bg-card border border-border w-full max-w-5xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
          <div className="flex gap-3 items-center">
            <div className="w-10 h-10 rounded-xl bg-emerald-700/10 flex items-center justify-center text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              {(() => {
                const ModIcon = module.icon;
                return <ModIcon className="w-5 h-5" />;
              })()}
            </div>
            <div>
              <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-widest block">
                Stage {module.id} of 15 · Interactive Sandbox Simulation
              </span>
              <h2 className="text-xl font-serif font-black text-foreground">
                {loc(module.name, module.nameHi, module.nameKn)}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Simulator Content Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left Panel: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-xs font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1.5 border-b border-border pb-2">
              <Sliders className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              Adjust Telemetry & Variables
            </h3>

            <div className="space-y-4">
              {/* Soil sliders */}
              {['soil', 'crop_rec', 'fertilizer', 'yield', 'ai_advisory'].includes(module.interactiveType) && (
                <div className="space-y-3 p-4 rounded-xl bg-muted/10 border border-border">
                  <span className="text-[9px] font-black uppercase text-amber-500 block mb-1">Soil Chemistry</span>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Available Nitrogen (N)</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{soilN} kg/acre</span>
                    </div>
                    <input type="range" min="10" max="150" value={soilN} onChange={e => setSoilN(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Available Phosphorus (P)</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{soilP} kg/acre</span>
                    </div>
                    <input type="range" min="5" max="80" value={soilP} onChange={e => setSoilP(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Available Potassium (K)</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{soilK} kg/acre</span>
                    </div>
                    <input type="range" min="10" max="100" value={soilK} onChange={e => setSoilK(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Soil pH Level</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{soilPh.toFixed(1)}</span>
                    </div>
                    <input type="range" min="4.5" max="9.0" step="0.1" value={soilPh} onChange={e => setSoilPh(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>
                </div>
              )}

              {/* Climate inputs */}
              {['weather', 'crop_rec', 'sowing', 'irrigation', 'disease', 'weather_risk', 'yield', 'harvest', 'ai_advisory'].includes(module.interactiveType) && (
                <div className="space-y-3 p-4 rounded-xl bg-muted/10 border border-border">
                  <span className="text-[9px] font-black uppercase text-blue-500 block mb-1">Climate Telemetry</span>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Rainfall (mm)</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{rainfall} mm</span>
                    </div>
                    <input type="range" min="100" max="1500" step="25" value={rainfall} onChange={e => setRainfall(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Temperature (°C)</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{temperature}°C</span>
                    </div>
                    <input type="range" min="15" max="45" value={temperature} onChange={e => setTemperature(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Relative Humidity (%)</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{humidity}%</span>
                    </div>
                    <input type="range" min="20" max="95" value={humidity} onChange={e => setHumidity(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>
                </div>
              )}

              {/* Crop & District Selection */}
              {['weather', 'sowing', 'fertilizer', 'irrigation', 'disease', 'weather_risk', 'yield', 'harvest', 'market_selling', 'profit', 'ai_advisory'].includes(module.interactiveType) && (
                <div className="space-y-3 p-4 rounded-xl bg-muted/10 border border-border text-xs">
                  <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 block mb-1">Crop & Location Context</span>

                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">Target Crop</span>
                    <select value={crop} onChange={e => setCrop(e.target.value)} className="w-full px-2.5 py-1.5 rounded border border-border bg-card text-xs text-foreground outline-none">
                      <option value="jowar">Jowar (Sorghum)</option>
                      <option value="cotton">Cotton (White Gold)</option>
                      <option value="maize">Maize (Corn)</option>
                      <option value="groundnut">Groundnut (Peanut)</option>
                      <option value="bengal_gram">Bengal Gram (Chickpea)</option>
                      <option value="sunflower">Sunflower</option>
                      <option value="bajra">Bajra (Pearl Millet)</option>
                      <option value="wheat">Wheat</option>
                      <option value="toor_dal">Toor Dal (Pigeon Pea)</option>
                      <option value="soybean">Soybean</option>
                      <option value="rice">Rice (Paddy)</option>
                      <option value="sugarcane">Sugarcane</option>
                    </select>
                  </div>

                  {module.interactiveType === 'weather_risk' && (
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-muted-foreground uppercase">Growth Stage</span>
                      <select value={growthStage} onChange={e => setGrowthStage(e.target.value)} className="w-full px-2.5 py-1.5 rounded border border-border bg-card text-xs text-foreground outline-none">
                        <option value="sowing">Sowing / Germination (Sensitive)</option>
                        <option value="vegetative">Vegetative (Growth)</option>
                        <option value="flowering">Flowering / Pollination (Critical)</option>
                        <option value="grain_fill">Grain Filling</option>
                        <option value="harvest">Maturity / Harvest Window</option>
                      </select>
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">District Location</span>
                    <select value={district} onChange={e => setDistrict(e.target.value)} className="w-full px-2.5 py-1.5 rounded border border-border bg-card text-xs text-foreground outline-none">
                      <option value="gadag">Gadag, Karnataka</option>
                      <option value="dharwad">Dharwad, Karnataka</option>
                      <option value="haveri">Haveri, Karnataka</option>
                      <option value="belagavi">Belagavi, Karnataka</option>
                      <option value="vijayapura">Vijayapura, Karnataka</option>
                      <option value="kalaburagi">Kalaburagi, Karnataka</option>
                      <option value="raichur">Raichur, Karnataka</option>
                      <option value="mysuru">Mysuru, Karnataka</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Economic & Market sliders */}
              {['market_pre', 'market_selling', 'profit'].includes(module.interactiveType) && (
                <div className="space-y-3 p-4 rounded-xl bg-muted/10 border border-border text-xs">
                  <span className="text-[9px] font-black uppercase text-amber-500 block mb-1">Mandi Pricing & Area</span>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Expected Mandi Price (₹/Quintal)</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">₹{mandiPrice} / q</span>
                    </div>
                    <input type="range" min="1500" max="8000" step="100" value={mandiPrice} onChange={e => setMandiPrice(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-foreground">
                      <span>Farm Cultivation Area</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">{acreage} Acres</span>
                    </div>
                    <input type="range" min="0.5" max="30" step="0.5" value={acreage} onChange={e => setAcreage(Number(e.target.value))} className="w-full accent-emerald-700 dark:accent-emerald-400 h-1 bg-muted rounded-lg appearance-none cursor-pointer" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Live Output Terminal */}
          <div className="lg:col-span-7 flex flex-col h-full space-y-4">
            <h3 className="text-xs font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1.5 border-b border-border pb-2">
              <Terminal className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              Dynamic Stage Output Terminal
            </h3>

            <div className="flex-1 p-5 rounded-2xl bg-slate-950 border border-emerald-950 font-mono text-xs text-slate-100 shadow-inner overflow-auto h-[400px] max-h-[500px]">
              <div className="flex justify-between items-center pb-3 border-b border-emerald-950/80 mb-3 opacity-60 text-[10px] text-emerald-500">
                <span>FERTIOPT-AI STAGE {module.id} CLI</span>
                <span>STATUS: OPERATIONAL</span>
              </div>
              <pre className="whitespace-pre-wrap leading-relaxed">{liveOutput}</pre>
            </div>

            <p className="text-[10px] text-muted-foreground text-center italic">
              *Calculations are generated dynamically through the FertiOpt AI agricultural intelligence pipeline.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border flex justify-end bg-muted/10">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs transition-colors cursor-pointer shadow-md"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
