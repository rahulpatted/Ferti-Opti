import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Sparkles, Sprout, Layers, ArrowRight, ShieldCheck, HelpCircle, GraduationCap, Compass, Landmark
} from 'lucide-react';

const ORGANIC_FERTILIZERS = [
  {
    id: "fym",
    name: "Farmyard Manure (FYM)",
    nameHi: "गोबर की खाद (FYM)",
    nameKn: "ಸಗಣಿ ಗೊಬ್ಬರ (FYM)",
    contribution: "N: 0.5%, P: 0.2%, K: 0.5%",
    benefits: "Adds bulk organic carbon, improves soil aeration, water retention, and microbial ecology.",
    benefitsHi: "मिट्टी में जैविक कार्बन जोड़ता है, हवा का संचार, जल धारण क्षमता और सूक्ष्मजीवों को बढ़ाता है।",
    benefitsKn: "ಸಾವಯವ ಇಂಗಾಲವನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ, ಗಾಳಿ ಸಂಚಾರ ಮತ್ತು ನೀರು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಸಾಮರ್ಥ್ಯ ಸುಧಾರಿಸುತ್ತದೆ.",
    impact: "Highly sustainable, improves soil structure, reduces soil temperature spikes.",
    impactHi: "अत्यंत टिकाऊ, मिट्टी की संरचना में सुधार करता है, मिट्टी के तापमान के झटके को कम करता है।",
    impactKn: "ದೀರ್ಘಕಾಲದ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸುಧಾರಿಸುತ್ತದೆ, ತಾಪಮಾನ ವ್ಯತ್ಯಾಸ ತಡೆಯುತ್ತದೆ.",
    usage: "Apply 4-6 tonnes/acre during land preparation."
  },
  {
    id: "vermicompost",
    name: "Vermicompost",
    nameHi: "केंचुआ खाद (वर्मीकंपोस्ट)",
    nameKn: "ಎರೆಹುಳು ಗೊಬ್ಬರ (ವರ್ಮಿಕಾಂಪೋಸ್ಟ್)",
    contribution: "N: 1.5%, P: 1.0%, K: 1.5% + Trace Elements",
    benefits: "Rich in beneficial soil microbes, humic acids, and crop growth hormones. Fast release of minerals.",
    benefitsHi: "लाभकारी रोगाणुओं, ह्यूमिक एसिड और फसल वृद्धि हार्मोन से भरपूर। खनिजों का तेजी से विमोचन।",
    benefitsKn: "ಸೂಕ್ಷ್ಮಜೀವಿಗಳು, ಹ್ಯೂಮಿಕ್ ಆಮ್ಲಗಳು ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಹಾರ್ಮೋನ್‌ಗಳಿಂದ ಸಮೃದ್ಧವಾಗಿದೆ. ಶೀಘ್ರವಾಗಿ ಪೋಷಕಾಂಶ ಬಿಡುಗಡೆ ಮಾಡುತ್ತದೆ.",
    impact: "Safe for all crops, enhances seed germination, repairs salt-degraded soils.",
    impactHi: "सभी फसलों के लिए सुरक्षित, बीज अंकुरण को बढ़ाता है, खारी मिट्टी को ठीक करता है।",
    impactKn: "ಎಲ್ಲಾ ಬೆಳೆಗಳಿಗೆ ಸುರಕ್ಷಿತ, ಬೀಜ ಮೊಳಕೆಯೊಡೆಯಲು ಸಹಕಾರಿ, ಸವಳು ಮಣ್ಣನ್ನು ಸುಧಾರಿಸುತ್ತದೆ.",
    usage: "Apply 2 tonnes/acre during sowing or mix around plant bases."
  },
  {
    id: "green_manure",
    name: "Green Manure",
    nameHi: "हरी खाद (Sunnhemp / Dhaincha)",
    nameKn: "ಹಸಿರು ಎಲೆ ಗೊಬ್ಬರ (ಸೆಣಬು / ಡಯಂಚ)",
    contribution: "Fixes 25-32 kg Nitrogen/acre from atmosphere.",
    benefits: "Builds high vegetative biomass, breaks compact clay soils, prevents soil erosion.",
    benefitsHi: "उच्च वानस्पतिक बायोमास का निर्माण करता है, सख्त चिकनी मिट्टी को तोड़ता है, मिट्टी के कटाव को रोकता है।",
    benefitsKn: "ಹೆಚ್ಚಿನ ಜೈವಿಕ ದ್ರವ್ಯರಾಶಿಯನ್ನು ನಿರ್ಮಿಸುತ್ತದೆ, ಜೇಡಿಮಣ್ಣನ್ನು ಸಡಿಲಗೊಳಿಸುತ್ತದೆ, ಮಣ್ಣಿನ ಸವೆತ ತಡೆಯುತ್ತದೆ.",
    impact: "Captures natural nitrogen, improves soil humus, zero chemical runoff.",
    impactHi: "प्राकृतिक नाइट्रोजन को अवशोषित करता है, ह्यूमस में सुधार करता है, शून्य रासायनिक अपवाह।",
    impactKn: "ನೈಸರ್ಗಿಕ ಸಾರಜನಕವನ್ನು ಮಣ್ಣಿನಲ್ಲಿ ಸ್ಥಿರೀಕರಿಸುತ್ತದೆ, ಹ್ಯೂಮಸ್ ಸುಧಾರಿಸುತ್ತದೆ, ರಸಗೊಬ್ಬರ ಕೊಚ್ಚಿಹೋಗುವುದಿಲ್ಲ.",
    usage: "Grow for 45-50 days, then plow directly back into soil before flowering."
  },
  {
    id: "biofertilizers",
    name: "Biofertilizers",
    nameHi: "जैव उर्वरक (Rhizobium / Azotobacter)",
    nameKn: "ಜೈವಿಕ ಗೊಬ್ಬರಗಳು (ರೈಜೋಬಿಯಂ / ಅಜೋಟೋಬ್ಯಾಕ್ಟರ್)",
    contribution: "Improves nitrogen fixation and phosphate solubility.",
    benefits: "Inoculates roots with nitrogen-fixing nodules. Solubilizes locked-up soil phosphorus.",
    benefitsHi: "जड़ों में Nitrogen फिक्स करने वाले गांठों का निर्माण करता है। मिट्टी में उपलब्ध अघुलनशील फास्फोरस को घोलता है।",
    benefitsKn: "ಬೇರುಗಳಲ್ಲಿ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಿಸುವ ಗಂಟುಗಳನ್ನು ಬೆಳೆಸುತ್ತದೆ. ಮಣ್ಣಿನಲ್ಲಿರುವ ರಂಜಕವನ್ನು ಕರಗಿಸುತ್ತದೆ.",
    impact: "Zero environmental toxicity. Promotes soil bio-density and root resilience.",
    impactHi: "शून्य पर्यावरणीय विषाक्तता। मिट्टी की जैव-घनत्व और जड़ों की मजबूती को बढ़ावा देता है।",
    impactKn: "ಪರಿಸರಕ್ಕೆ ಯಾವುದೇ ಹಾನಿಯಿಲ್ಲ. ಮಣ್ಣಿನ ಜೈವಿಕ ಸಾಂದ್ರತೆ ಮತ್ತು ಬೇರಿನ ಶಕ್ತಿಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ.",
    usage: "Treat seeds before planting or mix with damp compost during sowing."
  }
];

const CHEMICAL_FERTILIZERS = [
  {
    id: "urea",
    name: "Urea",
    nameHi: "यूरिया",
    nameKn: "ಯೂರಿಯಾ",
    npk: "46% Nitrogen (46-0-0)",
    purpose: "Promotes fast leaf expansion and vegetative growth.",
    timing: "Basal dressing (small dose) + splits at vegetative & booting stages.",
    precautions: "Do not apply on wet leaves or dry soil. Volatilization risks are high in high heat."
  },
  {
    id: "dap",
    name: "DAP (Di-Ammonium Phosphate)",
    nameHi: "डीएपी",
    nameKn: "ಡಿಎಪಿ",
    npk: "18% Nitrogen, 46% Phosphorus (18-46-0)",
    purpose: "Basal fertilizer for root development and crop establishment.",
    timing: "Apply full recommended dose during sowing/plowing.",
    precautions: "Avoid placing too close to seed nodes. Phosphorus can lock up in high pH clay soils."
  },
  {
    id: "mop",
    name: "MOP (Muriate of Potash)",
    nameHi: "एमओपी (पोटाश)",
    nameKn: "ಎಂಒಪಿ (ಪೊಟ್ಯಾಶ್)",
    npk: "60% Potassium (0-0-60)",
    purpose: "Improves drought tolerance, disease resistance, and grain starch weight.",
    timing: "Half as basal at sowing, remaining half top-dressed at flowering.",
    precautions: "High salt index. Avoid direct contact with plant crown."
  },
  {
    id: "ssp",
    name: "SSP (Single Super Phosphate)",
    nameHi: "एसएसपी",
    nameKn: "ಎಸ್ಎಸ್ಪಿ",
    npk: "16% Phosphorus, 11% Sulfur, 20% Calcium (0-16-0-11S)",
    purpose: "Excellent basal alternative supplying P, Calcium, and Sulfur.",
    timing: "Broadcast during seedbed preparation.",
    precautions: "Slow release. Requires soil moisture for initial solubility."
  },
  {
    id: "znso4",
    name: "Zinc Sulfate",
    nameHi: "जिंक सल्फेट",
    nameKn: "ಜಿಂಕ್ ಸಲ್ಫೇಟ್",
    npk: "21% Zinc, 10% Sulfur",
    purpose: "Corrects Zinc deficiency, leaf chlorosis, and stunted growth.",
    timing: "Soil application during plowing (basal).",
    precautions: "Do not mix with phosphate fertilizers in the same tank (causes chemical locking)."
  },
  {
    id: "boron",
    name: "Boron",
    nameHi: "बोरॉन",
    nameKn: "ಬೋರಾನ್",
    npk: "10-20% Boron",
    purpose: "Improves flower fertilization, pollen tube growth, and grain formation.",
    timing: "Foliar spray before pre-flowering stage.",
    precautions: "Apply strictly within recommended dosage. Excess Boron causes leaf burn."
  },
  {
    id: "sulfur",
    name: "Bentonite Sulfur",
    nameHi: "सल्फर",
    nameKn: "ಗಂಧಕ (ಸಲ್ಫರ್)",
    npk: "90% Elemental Sulfur",
    purpose: "Enhances oil content in oilseeds and builds crop proteins.",
    timing: "Basal application during plowing.",
    precautions: "Needs soil microbes to oxidize before uptake. Slow acting."
  }
];

const DEMO_JOURNEY_STAGES = [
  {
    name: "Soil Testing", nameHi: "मृदा परीक्षण", nameKn: "ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ",
    what: "Farmers input NPK values and soil characteristics into FertiOpt AI.",
    why: "Identifies existing nutrient deficits to calculate soil correction guidelines.",
    practices: "Take core soil samples at 15cm depth in a Z-shape pattern.",
    mistakes: "Do not collect sample near tree roots, water channels, or compost piles."
  },
  {
    name: "Crop Suitability", nameHi: "फसल उपयुक्तता", nameKn: "ಬೆಳೆ ಸೂಕ್ತತೆ",
    what: "Pipeline matches soil telemetry with regional climate risks.",
    why: "Prevents planting crops that will struggle under localized heat or dry spells.",
    practices: "Select crop options showing high agronomic confidence scores.",
    mistakes: "Planting a heavy water feeder in a district with limited irrigation resources."
  },
  {
    name: "Crop Selection", nameHi: "फसल का चुनाव", nameKn: "ಬೆಳೆ ಆಯ್ಕೆ",
    what: "Farmer selects an optimal crop, activating the digital companion tracker.",
    why: "Commits land acreage to the variety offering high regional APMC price returns.",
    practices: "Check government MSP eligibility and APMC price trends.",
    mistakes: "Diverting land to a crop variety without confirming local buyer channels."
  },
  {
    name: "Sowing Spacing", nameHi: "बुआई व दूरी", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಅಂತರ",
    what: "FertiOpt calibrates seedbed spacing (row-to-row & plant-to-plant).",
    why: "Prevents plants from competing with each other for light and soil minerals.",
    practices: "Maintain exact spacing (e.g. 45x15cm for Jowar) and 5cm depth.",
    mistakes: "Planting seeds too deep (> 6cm) which causes germination rot."
  },
  {
    name: "Smart Irrigation", nameHi: "स्मार्ट सिंचाई", nameKn: "ನೀರಾವರಿ",
    what: "Calculates precise water needs based on daily humidity and rain forecasts.",
    why: "Saves reservoir water while protecting crops from dry moisture stress.",
    practices: "Implement drip irrigation systems during dry vegetative intervals.",
    mistakes: "Over-watering during early germination causing seed necrosis."
  },
  {
    name: "Fertilizer splits", nameHi: "उर्वरक विभाजित खुराक", nameKn: "ರಸಗೊಬ್ಬರ ಕಂತುಗಳು",
    what: "Splits nitrogen application into timed splits (basal, vegetative, booting).",
    why: "Minimizes leaching loss and ensures nitrogen is available at peak uptake.",
    practices: "Broadcast Urea only in moist soils and cover with soil immediately.",
    mistakes: "Applying the entire fertilizer quantity as a single dose during sowing."
  },
  {
    name: "Disease Control", nameHi: "रोग निगरानी", nameKn: "ರೋಗ ನಿಯಂತ್ರಣ",
    what: "Evaluates daily humidity to flag fungal and pest attack risks.",
    why: "Allows pre-emptive spraying of organic neem formulations before damage.",
    practices: "Scout leaf undersides early in the morning for pest vectors.",
    mistakes: "Ignoring small leaf spots until the infestation spreads to the entire field."
  },
  {
    name: "Yield Forecast", nameHi: "उपज का अनुमान", nameKn: "ಇಳುವರಿ ಮುನ್ಸೂಚನೆ",
    what: "Real-time updates of projected harvest quintals based on field care.",
    why: "Allows farmer to pre-arrange harvesting machinery and transport.",
    practices: "Input accurate records of fertilizer dosage applications.",
    mistakes: "Overestimating yield potential when skipping critical irrigation inputs."
  },
  {
    name: "Harvesting", nameHi: "फसल की कटाई", nameKn: "ಬೆಳೆ ಕಟಾವು",
    what: "Monitors grain maturity to establish the harvesting window.",
    why: "Prevents seeds from shattering in dry soils or getting ruined by rain.",
    practices: "Harvest on clear, sunny days. Dry grains to below 12% moisture.",
    mistakes: "Storing damp grains in closed sacks (causes fatal Aflatoxin molds)."
  },
  {
    name: "Profit Realization", nameHi: "शुद्ध मुनाफा", nameKn: "ಲಾಭ ಗಳಿಕೆ",
    what: "Calculates seasonal return on investment and cost savings.",
    why: "Evaluates the financial performance of the optimized farming journey.",
    practices: "Compare local APMC Mandi rates with minimum support prices (MSP).",
    mistakes: "Selling immediately to brokers at low rates without checking mandi reports."
  }
];

const BEGINNER_PATH_STAGES = [
  {
    step: 1,
    title: "Understand Soil", titleHi: "मिट्टी को समझें", titleKn: "ಮಣ್ಣನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ",
    concept: "Soil is the foundation. Test N-P-K, pH, organic carbon, and texture before planting.",
    conceptHi: "मिट्टी आधार है। रोपण से पहले एन-पी-के, पीएच, कार्बनिक कार्बन और बनावट का परीक्षण करें।",
    conceptKn: "ಮಣ್ಣು ಕೃಷಿಯ ಆಧಾರ. ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಮಣ್ಣಿನ ಎನ್‌ಪಿಕೆ, pH ಮತ್ತು ಇಂಗಾಲವನ್ನು ಪರೀಕ್ಷಿಸಿ.",
    checklist: [
      "Collect core samples in a Z-pattern at 15cm depth.",
      "Check pH values (ideal neutral range: 6.0 to 7.5).",
      "Assess organic carbon levels to check biological health."
    ],
    tool: "🧪 Analyze Farm Module"
  },
  {
    step: 2,
    title: "Understand NPK", titleHi: "NPK को समझें", titleKn: "NPK ಅನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ",
    concept: "Nitrogen drives leaves, Phosphorus grows roots, and Potash builds disease resistance and yield weight.",
    conceptHi: "नाइट्रोजन पत्तियों को बढ़ाता है, फास्फोरस जड़ों को बढ़ाता है, और पोटाश रोग प्रतिरोधक क्षमता और उपज का वजन बनाता है।",
    conceptKn: "ಸಾರಜನಕ ಎಲೆಗಳಿಗೆ, ರಂಜಕ ಬೇರುಗಳಿಗೆ ಮತ್ತು ಪೊಟ್ಯಾಶ್ ರೋಗನಿರೋಧಕ ಶಕ್ತಿ ಹಾಗೂ ಕಾಳಿನ ತೂಕಕ್ಕೆ ಸಹಕಾರಿ.",
    checklist: [
      "Never apply 100% urea as a single basal dressing.",
      "Apply phosphorus (DAP/SSP) during sowing for roots.",
      "Use potash (MOP) splits for stalk strength and grain fill."
    ],
    tool: "⚡ Fertilizer Optimization Engine"
  },
  {
    step: 3,
    title: "Choose Crop", titleHi: "फसल चुनें", titleKn: "ಬೆಳೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    concept: "Match crop duration and water demand with your soil type and rainfall forecasts.",
    conceptHi: "अपनी मिट्टी के प्रकार और वर्षा के पूर्वानुमान के साथ फसल की अवधि और पानी की मांग का मिलान करें।",
    conceptKn: "ಮಣ್ಣಿನ ತೇವ ಮತ್ತು ಹವಾಮಾನಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುವ ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡಿ.",
    checklist: [
      "Verify crop season suitability (Kharif vs Rabi crop).",
      "Check regional climate risk and weather compatibility.",
      "Verify APMC mandi demand and historical profit margins."
    ],
    tool: "🔍 Crop Explorer Compare"
  },
  {
    step: 4,
    title: "Learn Irrigation", titleHi: "सिंचाई सीखें", titleKn: "ನೀರಾವರಿ ಕಲಿಯಿರಿ",
    concept: "Irrigate at critical watering windows (e.g. flowering) to prevent moisture stress yield loss.",
    conceptHi: "नमी के तनाव से होने वाले नुकसान को रोकने के लिए महत्वपूर्ण सिंचाई समय (जैसे फूल आने पर) पर पानी दें।",
    conceptKn: "ಹೂಬಿಡುವ ಮತ್ತು ಕಾಳು ಕಟ್ಟುವ ಹಂತಗಳಲ್ಲಿ ತಪ್ಪದೇ ನೀರು ಹಾಯಿಸಿ.",
    checklist: [
      "Use drip/sprinkler systems to reduce water wastage by 30%.",
      "Monitor daily humidity and soil moisture levels.",
      "Prevent early germination waterlogging to stop seed rot."
    ],
    tool: "💧 Irrigation Planning Engine"
  },
  {
    step: 5,
    title: "Learn Fertilizers", titleHi: "उर्वरक सीखें", titleKn: "ರಸಗೊಬ್ಬರಗಳನ್ನು ಕಲಿಯಿರಿ",
    concept: "Combine chemical NPK with organic composts to build soil carbon while achieving target yields.",
    conceptHi: "लक्षित उपज प्राप्त करते हुए मिट्टी के कार्बन के निर्माण के लिए रासायनिक एनपीके को जैविक खाद के साथ मिलाएं।",
    conceptKn: "ರಾಸಾಯನಿಕ ಗೊಬ್ಬರಗಳ ಜೊತೆಗೆ ಹಸಿರೆಲೆ ಮತ್ತು ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರಗಳನ್ನು ಬಳಸಿ.",
    checklist: [
      "Maintain a balanced 60% chemical + 40% organic fertilizer ratio.",
      "Incorporate green manure during initial field plowing.",
      "Spray trace micro-nutrients pre-flowering to avoid leaf chlorosis."
    ],
    tool: "🌱 Smart Nutrient Management"
  },
  {
    step: 6,
    title: "Manage Diseases", titleHi: "रोगों का प्रबंधन करें", titleKn: "ರೋಗಗಳನ್ನು ನಿರ್ವಹಿಸಿ",
    concept: "Scout fields daily. Fungal and insect infestations are easier to control in the early phases.",
    conceptHi: "खेतों का प्रतिदिन निरीक्षण करें। शुरुआती चरणों में फंगल और कीटों के संक्रमण को नियंत्रित करना आसान होता है।",
    conceptKn: "ಪ್ರತಿದಿನ ಬೆಳೆ ಪರಿಶೀಲಿಸಿ. ರೋಗದ ಆರಂಭಿಕ ಹಂತದಲ್ಲಿ ಸಾವಯವ ಕಷಾಯಗಳನ್ನು ಸಿಂಪಡಿಸಿ.",
    checklist: [
      "Check leaf undersides in the morning for whitefly vectors.",
      "Use preventive neem oil sprays before high pest thresholds.",
      "Isolate and burn infected crop residue immediately."
    ],
    tool: "🛡️ Disease & Pest Diagnostics"
  },
  {
    step: 7,
    title: "Harvest", titleHi: "कटाई", titleKn: "ಕಟಾವು",
    concept: "Harvest on clear, sunny days. Dry the grain to under 12% moisture to prevent fungal storage rot.",
    conceptHi: "साफ, धूप वाले दिनों में कटाई करें। भंडारण के सड़ने से बचाने के लिए अनाज को 12% से कम नमी तक सुखाएं।",
    conceptKn: "ಒಣ ಹವಾಮಾನದಲ್ಲಿ ಕಟಾವು ಮಾಡಿ. ಕಾಳಿನಲ್ಲಿ ತೇವಾಂಶ ೧೨% ಗಿಂತ ಕಡಿಮೆ ಇರುವಂತೆ ಒಣಗಿಸಿ.",
    checklist: [
      "Verify physiological grain maturity (yellowing stalks).",
      "Dry harvest on raised plastic tarps to prevent dirt contamination.",
      "Store bags in aerated, moisture-free storage structures."
    ],
    tool: "🌾 Harvest Intelligence Portal"
  },
  {
    step: 8,
    title: "Sell Produce", titleHi: "उपज बेचें", titleKn: "ಬೆಳೆಯನ್ನು ಮಾರಿ",
    concept: "Track regional mandi pricing fluctuations and use minimum support pricing (MSP) setups.",
    conceptHi: "क्षेत्रीय मंडी मूल्य के उतार-चढ़ाव को ट्रैक करें और सरकारी मूल्य सहायता (MSP) का उपयोग करें।",
    conceptKn: "ಸ್ಥಳೀಯ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ದರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆಗೆ ಮಾರಿ.",
    checklist: [
      "Compare local APMC mandi pricing indices.",
      "Verify grade-A grain quality parameters to claim premium prices.",
      "Sell directly to cooperative centers to bypass middle brokers."
    ],
    tool: "📊 Market & Economic Engine"
  }
];

export default function FarmerAcademy() {
  const { language } = useLanguage();
  const [activeAcademyTab, setActiveAcademyTab] = useState<'soils' | 'organic' | 'chemical' | 'journey' | 'beginner'>('soils');
  const [selectedFertilizerId, setSelectedFertilizerId] = useState<string>('fym');
  const [selectedChemId, setSelectedChemId] = useState<string>('urea');
  const [selectedJourneyStage, setSelectedJourneyStage] = useState<number>(0);
  const [selectedBeginnerStage, setSelectedBeginnerStage] = useState<number>(0);
  const [completedBeginnerSteps, setCompletedBeginnerSteps] = useState<Set<number>>(new Set());

  const loc = (en: string, hi: string, kn: string) => {
    if (language === 'hi') return hi;
    if (language === 'kn') return kn;
    return en;
  };

  const activeOrganic = ORGANIC_FERTILIZERS.find(f => f.id === selectedFertilizerId) || ORGANIC_FERTILIZERS[0];
  const activeChem = CHEMICAL_FERTILIZERS.find(f => f.id === selectedChemId) || CHEMICAL_FERTILIZERS[0];
  const activeJourney = DEMO_JOURNEY_STAGES[selectedJourneyStage];

  return (
    <div className="flex-1 bg-background py-12 px-4 transition-colors duration-300">
      <div className="container mx-auto max-w-5xl space-y-10">
        
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <span className="text-emerald-700 dark:text-emerald-400 font-extrabold tracking-widest text-xs uppercase block">
            {loc("Agritech Education & Training", "कृषि शिक्षा और प्रशिक्षण", "ಕೃಷಿ ಶಿಕ್ಷಣ ಮತ್ತು ತರಬೇತಿ")}
          </span>
          <h1 className="text-4xl md:text-5xl font-serif font-black text-foreground">
            {loc("Farmer Academy", "किसान अकादमी", "ರೈತ ಅಕಾಡೆಮಿ")}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {loc(
              "Learn the core sciences of precision agriculture: Soil chemistry, organic manure composting, chemical NPK timing, and the structured farming lifecycle.",
              "सटीक कृषि के मुख्य विज्ञान को सीखें: मृदा रसायन विज्ञान, जैविक खाद खाद, रासायनिक एनपीके समय और संरचित कृषि जीवन चक्र।",
              "ನಿಖರ ಬೇಸಾಯ ಪದ್ಧತಿಯ ಮುಖ್ಯ ತತ್ವಗಳನ್ನು ಕಲಿಯಿರಿ: ಮಣ್ಣಿನ ವಿಜ್ಞಾನ, ಸಾವಯವ ಮತ್ತು ರಾಸಾಯನಿಕ ಗೊಬ್ಬರಗಳ ಬಳಕೆ ಹಾಗೂ ವ್ಯವಸ್ಥಿತ ಕೃಷಿ ಜೀವನ ಚಕ್ರ."
            )}
          </p>
        </div>

        {/* ── Category Navigation Grid (YouTube-style) ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {[
            { id: 'soils', emoji: '🌱', label: loc('Soil Science', 'मृदा विज्ञान', 'ಮಣ್ಣಿನ ವಿಜ್ಞಾನ'), count: '6 topics', color: 'from-amber-500/15 border-amber-500/25 text-amber-700 dark:text-amber-400', badge: 'bg-amber-500/15' },
            { id: 'organic', emoji: '🍃', label: loc('Organic Manures', 'जैविक खाद', 'ಸಾವಯವ ಗೊಬ್ಬರ'), count: '4 manures', color: 'from-emerald-500/15 border-emerald-500/25 text-emerald-700 dark:text-emerald-400', badge: 'bg-emerald-500/15' },
            { id: 'chemical', emoji: '🧪', label: loc('Chemical NPK', 'रासायनिक एनपीके', 'ರಾಸಾಯನಿಕ ಎನ್‌ಪಿಕೆ'), count: '6 compounds', color: 'from-blue-500/15 border-blue-500/25 text-blue-700 dark:text-blue-400', badge: 'bg-blue-500/15' },
            { id: 'journey', emoji: '🗺️', label: loc('Sowing Journey', 'बुआई यात्रा', 'ಬಿತ್ತನೆ ಪಯಣ'), count: '8 stages', color: 'from-purple-500/15 border-purple-500/25 text-purple-700 dark:text-purple-400', badge: 'bg-purple-500/15' },
            { id: 'beginner', emoji: '🎓', label: loc('Beginner Path', 'नौसिखिया मार्ग', 'ಬಿಗಿನರ್ ಪಥ್'), count: '8 lessons', color: 'from-rose-500/15 border-rose-500/25 text-rose-700 dark:text-rose-400', badge: 'bg-rose-500/15' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveAcademyTab(cat.id as any)}
              className={`flex flex-col items-center text-center gap-2 p-4 rounded-2xl border-2 bg-gradient-to-b ${cat.color} transition-all cursor-pointer hover:shadow-md hover:-translate-y-0.5 ${activeAcademyTab === cat.id ? 'shadow-lg ring-2 ring-current/20 scale-105' : 'opacity-80 hover:opacity-100'}`}
            >
              <span className="text-3xl">{cat.emoji}</span>
              <span className="text-xs font-black leading-tight">{cat.label}</span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${cat.badge}`}>{cat.count}</span>
            </button>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-border overflow-x-auto justify-start md:justify-center gap-1.5 pb-0.5">
          {[
            { id: 'soils', label: loc('🌱 Soil Science', '🌱 मृदा विज्ञान', '🌱 ಮಣ್ಣಿನ ವಿಜ್ಞಾನ') },
            { id: 'organic', label: loc('🍎 Organic Manures', '🍎 जैविक खाद', '🍎 ಸಾವಯವ ಗೊಬ್ಬರ') },
            { id: 'chemical', label: loc('🧪 Chemical Fertilizers', '🧪 रासायनिक उर्वरक', '🧪 ರಾಸಾಯನಿಕ ಗೊಬ್ಬರ') },
            { id: 'journey', label: loc('🗺️ Sowing Journey', '🗺️ बुआई यात्रा', '🗺️ ಕೃಷಿ ಪಯಣ') },
            { id: 'beginner', label: loc('🎓 Beginner Path', '🎓 नौसिखिया मार्ग', '🎓 ಬಿಗಿನರ್ ಪಥ್') }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveAcademyTab(tab.id as any)}
              className={`px-5 py-3.5 text-xs font-black tracking-wider uppercase border-b-2 cursor-pointer transition-all shrink-0 ${
                activeAcademyTab === tab.id
                  ? 'border-emerald-700 text-emerald-800 dark:border-emerald-500 dark:text-emerald-400 font-bold'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Tab Content */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeAcademyTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              
              {/* Tab 1: Soil Science */}
              {activeAcademyTab === 'soils' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-black uppercase tracking-wider">
                      <BookOpen className="w-4 h-4" />
                      <span>{loc("Fundamentals", "मूल बातें", "ಮೂಲಭೂತ ತತ್ವಗಳು")}</span>
                    </div>
                    <h2 className="text-3xl font-serif font-black text-foreground">
                      {loc("Understanding N-P-K Macro Minerals", "N-P-K मुख्य खनिजों को समझना", "ಮಣ್ಣಿನ ಪ್ರಮುಖ ಎನ್‌ಪಿಕೆ ಖನಿಜಗಳು")}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {loc(
                        "Soil health depends primarily on three macronutrients: Nitrogen (N), Phosphorus (P), and Potassium (K), alongside optimal pH chemistry and trace micro-nutrients.",
                        "मिट्टी का स्वास्थ्य मुख्य रूप से तीन मुख्य पोषक तत्वों पर निर्भर करता है: नाइट्रोजन (N), फास्फोरस (P), और पोटेशियम (K), साथ ही इष्टतम पीएच स्तर और सूक्ष्म पोषक तत्व।",
                        "ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯು ಮುಖ್ಯವಾಗಿ ಮೂರು ಪೋಷಕಾಂಶಗಳಾದ ಸಾರಜನಕ (N), ರಂಜಕ (P) ಮತ್ತು ಪೊಟ್ಯಾಸಿಯಮ್ (K) ಗಳ ಮೇಲೆ ಹಾಗೂ ಸೂಕ್ತ pH ಮಟ್ಟದ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿದೆ."
                      )}
                    </p>
                    
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl border border-border bg-card">
                        <h4 className="text-sm font-extrabold text-foreground mb-1">
                          🎈 {loc("Nitrogen (N) — Vegetative growth", "Nitrogen (N) — वानस्पतिक विकास", "ಸಾರಜನಕ (N) — ಸಸ್ಯ ಬೆಳವಣಿಗೆ")}
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {loc("Responsible for leafy vegetative biomass, chlorophyll synthesis, and rapid growth stages.", "पत्तियों के विकास, क्लोरोफिल निर्माण और पौधों के तेजी से बढ़ने के लिए जिम्मेदार है।", "ಎಲೆಗಳು ಮತ್ತು ಕೊಂಬೆಗಳ ಕ್ಷಿಪ್ರ ಬೆಳವಣಿಗೆಗೆ ಹಾಗೂ ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆಗೆ ಸಹಕಾರಿ.")}
                        </p>
                      </div>
                      
                      <div className="p-4 rounded-xl border border-border bg-card">
                        <h4 className="text-sm font-extrabold text-foreground mb-1">
                          🧬 {loc("Phosphorus (P) — Root & Seedbed", "Phosphorus (P) — जड़ और बीज शैया", "ರಂಜಕ (P) — ಬೇರುಗಳ ಅಭಿವೃದ್ಧಿ")}
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {loc("Essential for basal root expansion, energy transfer, flower creation, and seed cell structures.", "जड़ों के विकास, ऊर्जा हस्तांतरण, फूल आने और बीजों के निर्माण के लिए आवश्यक है।", "ಬೇರುಗಳ ಆಳವಾದ ಬೆಳವಣಿಗೆಗೆ ಹಾಗೂ ಹೂಬಿಡುವಿಕೆಗೆ ಪ್ರಮುಖ ಪಾತ್ರ ವಹಿಸುತ್ತದೆ.")}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-border bg-card">
                        <h4 className="text-sm font-extrabold text-foreground mb-1">
                          💪 {loc("Potassium (K) — Stress & Starch", "Potassium (K) — तनाव और स्टार्च", "ಪೊಟ್ಯಾಸಿಯಮ್ (K) — ರೋಗ ನಿರೋಧಕ ಶಕ್ತಿ")}
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {loc("Improves water regulation (stomata opening), drought resilience, grain starch density, and shell weight.", "पानी के नियमन (रंध्रों का खुलना), सूखा प्रतिरोधकता और दानों के वजन में सुधार करता है।", "ಗಿಡಕ್ಕೆ ಬರ ನಿರೋಧಕ ಶಕ್ತಿ ನೀಡುತ್ತದೆ ಹಾಗೂ ಕಾಳಿನ ತೂಕವನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ.")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 rounded-3xl border border-border bg-card space-y-6">
                    <h3 className="text-xl font-serif font-black text-foreground">{loc("The Importance of pH", "pH का महत्व", "ಮಣ್ಣಿನ pH ನ ಮಹತ್ವ")}</h3>
                    <div className="h-6 bg-gradient-to-r from-red-500 via-green-500 to-blue-500 rounded-lg relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-white font-black">Acidic</span>
                      <span className="absolute left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 text-[9px] text-white font-black">Neutral (7)</span>
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-white font-black">Alkaline</span>
                    </div>

                    <div className="space-y-4 text-xs leading-relaxed font-semibold text-muted-foreground">
                      <p>
                        {loc(
                          "Soil pH regulates nutrient availability. If the soil is too acidic (pH < 6.0) or too alkaline (pH > 8.0), chemical minerals lock up in the soil and roots cannot absorb them, regardless of how much fertilizer you apply.",
                          "मिट्टी का पीएच पोषक तत्वों की उपलब्धता को नियंत्रित करता है। यदि मिट्टी अत्यधिक अम्लीय (pH < 6.0) या अत्यधिक क्षारीय (pH > 8.0) है, तो पोषक तत्व मिट्टी में जम जाते हैं और जड़ें उन्हें अवशोषित नहीं कर पाती हैं।",
                          "ಮಣ್ಣಿನ pH ಮಟ್ಟವು ಪೋಷಕಾಂಶಗಳ ಲಭ್ಯತೆಯನ್ನು ನಿಯಂತ್ರಿಸುತ್ತದೆ. ಮಣ್ಣು ಅತಿಯಾಗಿ ಆಮ್ಲೀಯ (pH < ೬.೦) ಅಥವಾ ಕ್ಷಾರೀಯವಾಗಿದ್ದರೆ (pH > ೮.೦) ರಸಗೊಬ್ಬರಗಳು ಬೇರುಗಳಿಗೆ ದೊರೆಯುವುದಿಲ್ಲ."
                        )}
                      </p>
                      <div className="p-4 rounded-xl bg-emerald-500/[0.02] border border-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                        <strong>💡 {loc("Tip:", "सुझाव:", "ಸಲಹೆ:")}</strong> {loc("Soil organic carbon (compost) acts as a natural buffer, stabilizing pH fluctuations and unlocking phosphorus deposits.", "मिट्टी में जैविक कार्बन (खाद) एक प्राकृतिक बफर के रूप में कार्य करता है, जो पीएच के उतार-चढ़ाव को स्थिर करता है।", "ಸಾವಯವ ಇಂಗಾಲವು ಮಣ್ಣಿನ pH ಮಟ್ಟವನ್ನು ಸಮತೋಲನದಲ್ಲಿಡಲು ನೈಸರ್ಗಿಕ ಬಫರ್ ಆಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.")}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Organic Manures */}
              {activeAcademyTab === 'organic' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4 space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">{loc("Organic Source", "जैविक स्रोत", "ಸಾವಯವ ಸಂಪನ್ಮೂಲ")}</span>
                    {ORGANIC_FERTILIZERS.map((fert) => (
                      <button
                        key={fert.id}
                        onClick={() => setSelectedFertilizerId(fert.id)}
                        className={`w-full p-4 rounded-xl border text-left cursor-pointer transition-all ${
                          selectedFertilizerId === fert.id
                            ? 'border-emerald-700 bg-emerald-500/[0.04] dark:border-emerald-600'
                            : 'border-border bg-card hover:bg-emerald-500/[0.01]'
                        }`}
                      >
                        <h4 className="text-sm font-extrabold text-foreground">
                          {loc(fert.name, fert.nameHi, fert.nameKn)}
                        </h4>
                        <span className="text-[10px] text-muted-foreground font-semibold">{fert.contribution}</span>
                      </button>
                    ))}
                  </div>

                  <div className="lg:col-span-8 p-6 rounded-3xl border border-border bg-card space-y-6">
                    <div className="flex gap-3 items-center">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-extrabold text-lg">
                        🍎
                      </div>
                      <div>
                        <h3 className="text-2xl font-serif font-black text-foreground">
                          {loc(activeOrganic.name, activeOrganic.nameHi, activeOrganic.nameKn)}
                        </h3>
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">{activeOrganic.contribution}</span>
                      </div>
                    </div>

                    <div className="space-y-4 text-xs font-semibold leading-relaxed text-muted-foreground">
                      <div>
                        <span className="text-[9px] font-black uppercase text-foreground tracking-wider block mb-1">🌿 {loc("Key Benefits", "मुख्य लाभ", "ಮುಖ್ಯ ಲಾಭಗಳು")}</span>
                        <p className="text-foreground">{loc(activeOrganic.benefits, activeOrganic.benefitsHi, activeOrganic.benefitsKn)}</p>
                      </div>

                      <div>
                        <span className="text-[9px] font-black uppercase text-foreground tracking-wider block mb-1">🌍 {loc("Long-Term Soil Impact", "दीर्घकालिक मृदा प्रभाव", "ಮಣ್ಣಿನ ಮೇಲಾಗುವ ದೀರ್ಘಕಾಲದ ಪ್ರಭಾವ")}</span>
                        <p>{loc(activeOrganic.impact, activeOrganic.impactHi, activeOrganic.impactKn)}</p>
                      </div>

                      <div className="p-4 rounded-xl bg-emerald-500/[0.02] border border-emerald-500/20 text-foreground">
                        <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider block mb-1">🚜 {loc("Application Protocol", "उपयोग करने की विधि", "ಬಳಕೆ ವಿಧಾನ")}</span>
                        <p className="font-bold">{loc(activeOrganic.usage, activeOrganic.usage, activeOrganic.usage)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Chemical Fertilizers */}
              {activeAcademyTab === 'chemical' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4 space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">{loc("Chemical Fertilizer", "रासायनिक उर्वरक", "ರಾಸಾಯನಿಕ ಗೊಬ್ಬರ")}</span>
                    {CHEMICAL_FERTILIZERS.map((fert) => (
                      <button
                        key={fert.id}
                        onClick={() => setSelectedChemId(fert.id)}
                        className={`w-full p-4 rounded-xl border text-left cursor-pointer transition-all ${
                          selectedChemId === fert.id
                            ? 'border-emerald-700 bg-emerald-500/[0.04] dark:border-emerald-600'
                            : 'border-border bg-card hover:bg-emerald-500/[0.01]'
                        }`}
                      >
                        <h4 className="text-sm font-extrabold text-foreground text-ellipsis overflow-hidden whitespace-nowrap">
                          {loc(fert.name, fert.nameHi, fert.nameKn)}
                        </h4>
                        <span className="text-[10px] text-muted-foreground font-semibold">{fert.npk}</span>
                      </button>
                    ))}
                  </div>

                  <div className="lg:col-span-8 p-6 rounded-3xl border border-border bg-card space-y-6">
                    <div className="flex gap-3 items-center">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-extrabold text-lg">
                        🧪
                      </div>
                      <div>
                        <h3 className="text-2xl font-serif font-black text-foreground">
                          {loc(activeChem.name, activeChem.nameHi, activeChem.nameKn)}
                        </h3>
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">{activeChem.npk}</span>
                      </div>
                    </div>

                    <div className="space-y-4 text-xs font-semibold leading-relaxed text-muted-foreground">
                      <div>
                        <span className="text-[9px] font-black uppercase text-foreground tracking-wider block mb-1">🎯 {loc("Purpose", "उद्देश्य", "ಬಳಕೆಯ ಉದ್ದೇಶ")}</span>
                        <p className="text-foreground">{loc(activeChem.purpose, activeChem.purpose, activeChem.purpose)}</p>
                      </div>

                      <div>
                        <span className="text-[9px] font-black uppercase text-foreground tracking-wider block mb-1">📅 {loc("Timing & Stage", "समय और चरण", "ಬಳಸುವ ಹಂತ")}</span>
                        <p>{loc(activeChem.timing, activeChem.timing, activeChem.timing)}</p>
                      </div>

                      <div className="p-4 rounded-xl bg-rose-500/[0.02] border border-rose-500/20 text-rose-950 dark:text-rose-300">
                        <span className="text-[9px] font-black uppercase text-rose-700 dark:text-rose-400 tracking-wider block mb-1">⚠️ {loc("Precautions & Risks", "सावधानियां और जोखिम", "ಮುನ್ನೆಚ್ಚರಿಕೆ ಮತ್ತು ಅಪಾಯ")}</span>
                        <p className="font-bold">{loc(activeChem.precautions, activeChem.precautions, activeChem.precautions)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: Sowing Journey */}
              {activeAcademyTab === 'journey' && (
                <div className="space-y-6">
                  {/* Progress bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                      <span>{loc('Journey Progress', 'यात्रा प्रगति', 'ಪಯಣದ ಪ್ರಗತಿ')}</span>
                      <span>{selectedJourneyStage + 1}/{DEMO_JOURNEY_STAGES.length} stages</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <motion.div className="h-full bg-emerald-500 rounded-full"
                        animate={{ width: `${((selectedJourneyStage + 1) / DEMO_JOURNEY_STAGES.length) * 100}%` }}
                        transition={{ duration: 0.4 }} />
                    </div>
                  </div>

                  {/* Step scroll buttons */}
                  <div className="flex gap-2 items-center overflow-x-auto pb-2 border-b border-border/40">
                    {DEMO_JOURNEY_STAGES.map((stage, i) => (
                      <button key={i} onClick={() => setSelectedJourneyStage(i)}
                        className={`px-3 py-2 rounded-xl text-xs font-black shrink-0 cursor-pointer transition-all ${
                          selectedJourneyStage === i
                            ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                            : 'bg-card border border-border text-muted-foreground hover:bg-emerald-500/5'
                        }`}>
                        {i + 1}. {loc(stage.name, stage.nameHi, stage.nameKn)}
                      </button>
                    ))}
                  </div>

                  {/* Step Content */}
                  <AnimatePresence mode="wait">
                    <motion.div key={selectedJourneyStage}
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 rounded-3xl border border-border bg-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      <div className="lg:col-span-5 space-y-4">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[9px] font-black uppercase tracking-wider">
                          <Compass className="w-3.5 h-3.5" />
                          <span>Stage {selectedJourneyStage + 1} of {DEMO_JOURNEY_STAGES.length}</span>
                        </div>
                        <h3 className="text-2xl font-serif font-black text-foreground">
                          {loc(activeJourney.name, activeJourney.nameHi, activeJourney.nameKn)}
                        </h3>
                        <div className="text-xs space-y-2 leading-relaxed">
                          <p className="text-foreground font-semibold">💡 <strong>{loc("What happens:", "क्या होता है:", "ಏನಾಗುತ್ತದೆ:")}</strong> {activeJourney.what}</p>
                          <p className="text-muted-foreground">💡 <strong>{loc("Why important:", "क्यों महत्वपूर्ण है:", "ಏಕೆ ಮುಖ್ಯ:")}</strong> {activeJourney.why}</p>
                        </div>
                      </div>
                      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-emerald-500/[0.02] border border-emerald-500/20 text-xs space-y-1.5">
                          <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider block">✅ {loc("Best Practices", "सर्वोत्तम प्रथाएं", "ಉತ್ತಮ ವಿಧಾನಗಳು")}</span>
                          <p className="text-foreground leading-relaxed font-semibold">{activeJourney.practices}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-rose-500/[0.02] border border-rose-500/20 text-xs space-y-1.5">
                          <span className="text-[9px] font-black uppercase text-rose-700 dark:text-rose-400 tracking-wider block">⚠️ {loc("Common Mistakes", "सामान्य गलतियाँ", "ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳು")}</span>
                          <p className="text-foreground leading-relaxed font-semibold">{activeJourney.mistakes}</p>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Prev/Next nav */}
                  <div className="flex justify-between">
                    <button onClick={() => setSelectedJourneyStage(s => Math.max(0, s - 1))} disabled={selectedJourneyStage === 0}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black border border-border bg-card text-foreground hover:bg-muted/40 disabled:opacity-30 cursor-pointer transition-all">
                      ← {loc('Previous Stage', 'पिछला चरण', 'ಹಿಂದಿನ ಹಂತವಿನ')} </button>
                    <button onClick={() => setSelectedJourneyStage(s => Math.min(DEMO_JOURNEY_STAGES.length - 1, s + 1))} disabled={selectedJourneyStage === DEMO_JOURNEY_STAGES.length - 1}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black bg-emerald-700 dark:bg-emerald-600 text-white hover:bg-emerald-800 disabled:opacity-30 cursor-pointer transition-all">
                      {loc('Next Stage', 'अगला चरण', 'ಮುಂದಿನ ಹಂತವಿನ')} →</button>
                  </div>
                </div>
              )}

              {/* Tab 5: Beginner Path — Accordion Roadmap */}
              {activeAcademyTab === 'beginner' && (
                <div className="space-y-6">
                  {/* Progress strip */}
                  <div className="p-4 rounded-2xl border border-border bg-card space-y-3">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-foreground">{loc('Learning Progress', 'सीखने की प्रगति', 'ಕಲಿಕೆಯ ಪ್ರಗತಿ')}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{completedBeginnerSteps.size}/{BEGINNER_PATH_STAGES.length} {loc('completed', 'पूर्ण', 'ಪೂರ್ಣ')}</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <motion.div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                        animate={{ width: `${(completedBeginnerSteps.size / BEGINNER_PATH_STAGES.length) * 100}%` }}
                        transition={{ duration: 0.5 }} />
                    </div>
                    {/* Step dots */}
                    <div className="flex justify-between">
                      {BEGINNER_PATH_STAGES.map((_, i) => (
                        <button key={i} onClick={() => setSelectedBeginnerStage(i)}
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black cursor-pointer transition-all border ${
                            completedBeginnerSteps.has(i)
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : selectedBeginnerStage === i
                                ? 'bg-card border-emerald-600 text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/30'
                                : 'bg-card border-border text-muted-foreground hover:border-emerald-400'
                          }`}>
                          {completedBeginnerSteps.has(i) ? '✓' : i + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Active Step Content */}
                  <AnimatePresence mode="wait">
                    <motion.div key={selectedBeginnerStage}
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 md:p-8 rounded-3xl border border-emerald-500/15 bg-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
                    >
                      <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                        <div className="space-y-4">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[9px] font-black uppercase tracking-wider">
                            <Compass className="w-3.5 h-3.5" />
                            <span>Lesson {selectedBeginnerStage + 1} of {BEGINNER_PATH_STAGES.length}</span>
                          </div>
                          <h3 className="text-2xl font-serif font-black text-foreground">
                            {loc(BEGINNER_PATH_STAGES[selectedBeginnerStage].title, BEGINNER_PATH_STAGES[selectedBeginnerStage].titleHi, BEGINNER_PATH_STAGES[selectedBeginnerStage].titleKn)}
                          </h3>
                          <p className="text-sm text-foreground/90 font-medium leading-relaxed">
                            {loc(BEGINNER_PATH_STAGES[selectedBeginnerStage].concept, BEGINNER_PATH_STAGES[selectedBeginnerStage].conceptHi, BEGINNER_PATH_STAGES[selectedBeginnerStage].conceptKn)}
                          </p>
                        </div>
                        {/* Tool Callout */}
                        <div className="p-4 rounded-2xl bg-emerald-500/[0.03] border border-emerald-500/10">
                          <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider block mb-1">🔧 Platform Tool:</span>
                          <span className="text-xs font-extrabold text-foreground">{BEGINNER_PATH_STAGES[selectedBeginnerStage].tool}</span>
                        </div>
                      </div>

                      <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-50 dark:bg-emerald-950/10 border border-border flex flex-col justify-center space-y-4">
                        <h4 className="text-xs font-black uppercase text-muted-foreground tracking-widest">✅ Action Checklist</h4>
                        <div className="space-y-3 font-semibold text-xs">
                          {BEGINNER_PATH_STAGES[selectedBeginnerStage].checklist.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3 leading-relaxed text-foreground">
                              <span className="w-5 h-5 rounded-full bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 font-black text-[10px]">{idx + 1}</span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Navigation buttons */}
                  <div className="flex items-center justify-between gap-4">
                    <button onClick={() => setSelectedBeginnerStage(s => Math.max(0, s - 1))} disabled={selectedBeginnerStage === 0}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black border border-border bg-card text-foreground hover:bg-muted/40 disabled:opacity-30 cursor-pointer transition-all">
                      ← {loc('Previous', 'पिछला', 'ಹಿಂದಿನದು')}
                    </button>
                    <button
                      onClick={() => {
                        setCompletedBeginnerSteps(prev => {
                          const next = new Set(prev);
                          next.add(selectedBeginnerStage);
                          return next;
                        });
                        if (selectedBeginnerStage < BEGINNER_PATH_STAGES.length - 1) {
                          setSelectedBeginnerStage(s => s + 1);
                        }
                      }}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black bg-emerald-700 dark:bg-emerald-600 text-white hover:bg-emerald-800 cursor-pointer transition-all shadow-md">
                      {completedBeginnerSteps.has(selectedBeginnerStage) ? '✓ ' : ''}
                      {selectedBeginnerStage === BEGINNER_PATH_STAGES.length - 1
                        ? loc('Mark Complete ✓', 'पूर्ण करें ✓', 'ಪೂರ್ಣಗೊಳಿಸಿ ✓')
                        : loc('Mark Complete & Next →', 'पूर्ण करें और आगे →', 'ಮುಂದಿನದು →')}
                    </button>
                  </div>

                  {/* Final CTA when all complete */}
                  {completedBeginnerSteps.size === BEGINNER_PATH_STAGES.length && (
                    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                      className="p-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-center space-y-3">
                      <p className="text-3xl">🎉</p>
                      <p className="text-lg font-serif font-black text-foreground">{loc('All Lessons Complete! Ready to Farm.', 'सभी पाठ पूर्ण! खेती करने के लिए तैयार.', '೎ದೇ ಪಾಠ ಪೂರ್ಣ! ಬೇಸಾಯಕ್ಕೆ ಸಿದ್ಧ.')}</p>
                      <a href="/setup" className="inline-block px-8 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black rounded-xl text-sm tracking-wider transition-all shadow-lg">
                        🌾 {loc('Start My Farming Journey', 'कृषि यात्रा शुरू करें', 'ಕೃಷಿ ಪಯಣ ಪ್ರಾರಂಭಿಸಿ')}
                      </a>
                    </motion.div>
                  )}
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
