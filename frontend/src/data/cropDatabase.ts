/**
 * Presentation & UI Localized Metadata Layer ONLY.
 * 
 * GOVERNANCE BOUNDARY:
 * This database provides UI visual assets, display categories, trilingual naming (EN/HI/KN),
 * and educational reference summaries. 
 * 
 * ALL authoritative agricultural calculations (RDF, Kc, ETc, ETL, Predicted Yield,
 * MSP/FRP statutory prices, Two-Pass Cost Ledger, ROI, and Cross-Stage Conflict Resolution)
 * are computed dynamically and authoritatively by the RC 2.0 Backend Pipeline.
 */

export const BACKEND_CROP_MAPPING: Record<string, string> = {
  // Direct canonical matches
  cotton: 'cotton',
  groundnut: 'groundnut',
  jowar: 'jowar',
  rabi_jowar: 'rabi_jowar',
  sorghum: 'jowar',
  maize: 'maize',
  wheat: 'wheat',
  bengal_gram: 'bengal_gram',
  chickpea: 'bengal_gram',
  'bengal gram': 'bengal_gram',
  red_gram: 'red_gram',
  pigeonpea: 'red_gram',
  toor_dal: 'red_gram',
  'toor dal': 'red_gram',
  green_gram: 'green_gram',
  greengram: 'green_gram',
  'green gram': 'green_gram',
  black_gram: 'black_gram',
  blackgram: 'black_gram',
  'black gram': 'black_gram',
  greengram_blackgram: 'greengram_blackgram',
  soybean: 'soybean',
  sunflower: 'sunflower',
  safflower: 'safflower',
  onion: 'onion',
  chilli: 'chilli',
  sugarcane: 'sugarcane',
  turmeric: 'turmeric',
  bajra: 'bajra',
};

export function getBackendCropIdentifier(inputName: string): string {
  if (!inputName) return 'cotton';
  const clean = inputName.trim().toLowerCase().replace(/[\s-]+/g, '_');
  return BACKEND_CROP_MAPPING[clean] || BACKEND_CROP_MAPPING[inputName.toLowerCase()] || clean;
}

export interface StageDetails {
  name: string;
  nameHi: string;
  nameKn: string;
  dayRange: string;
  actions: string;
  actionsHi: string;
  actionsKn: string;
}

export interface FertilizerDetails {
  basal: string;
  basalHi: string;
  basalKn: string;
  topDressing: string;
  topDressingHi: string;
  topDressingKn: string;
  micronutrients: string;
  micronutrientsHi: string;
  micronutrientsKn: string;
}

export interface WaterDetails {
  criticalStage: string;
  criticalStageHi: string;
  criticalStageKn: string;
  waterNeed: string;
  methods: string[];
  methodsHi: string[];
  methodsKn: string[];
}

export interface ProblemItem {
  name: string;
  nameHi: string;
  nameKn: string;
  symptoms: string;
  symptomsHi: string;
  symptomsKn: string;
  causes?: string;
  causesHi?: string;
  causesKn?: string;
  treatment?: string;
  treatmentHi?: string;
  treatmentKn?: string;
  imageKeyword: string; // for rendering a visual icon / shape
  damage?: string;
  damageHi?: string;
  damageKn?: string;
  control?: string;
  controlHi?: string;
  controlKn?: string;
}

export interface YieldDetails {
  traditional: string;
  improved: string;
  optimized: string;
}

export interface HarvestDetails {
  when: string;
  whenHi: string;
  whenKn: string;
  how: string;
  howHi: string;
  howKn: string;
  storage: string;
  storageHi: string;
  storageKn: string;
}

export interface MarketDetails {
  demand: string;
  demandHi: string;
  demandKn: string;
  months: string;
  monthsHi: string;
  monthsKn: string;
  msp: string;
  profit: string;
  profitHi: string;
  profitKn: string;
}

export interface CropProfile {
  id: string;
  name: string;
  nameHi: string;
  nameKn: string;
  tagline: string;
  taglineHi: string;
  taglineKn: string;
  duration: string;
  durationHi: string;
  durationKn: string;
  climate: string;
  climateHi: string;
  climateKn: string;
  soil: string;
  soilHi: string;
  soilKn: string;
  demand: string;
  demandHi: string;
  demandKn: string;
  stages: StageDetails[];
  fertilizers: FertilizerDetails;
  water: WaterDetails;
  diseases: ProblemItem[];
  pests: ProblemItem[];
  yields: YieldDetails;
  harvest: HarvestDetails;
  market: MarketDetails;
}

export const CROP_DATABASE: Record<string, CropProfile> = {
  cotton: {
    id: "cotton",
    name: "Cotton", nameHi: "कपास", nameKn: "ಹತ್ತಿ",
    tagline: "The premier cash fiber crop requiring structural precision.",
    taglineHi: "संरचनात्मक सटीकता की आवश्यकता वाली प्रमुख नकदी फाइबर फसल।",
    taglineKn: "ವಿಧಾನಬದ್ಧ ಆರೈಕೆ ಬೇಡುವ ಪ್ರಮುಖ ವಾಣಿಜ್ಯ ನಾರಿನ ಬೆಳೆ.",
    duration: "160-180 Days", durationHi: "160-180 दिन", durationKn: "160-180 ದಿನಗಳು",
    climate: "Warm (21-35°C), sunny days during boll maturity",
    climateHi: "गर्म (21-35°C), गूलर परिपक्वता के दौरान धूप वाले दिन",
    climateKn: "ಬೆಚ್ಚಗಿನ ಹವಾಮಾನ (೨೧-೩೫°C), ಕಾಯಿ ಬಲಿಯುವಾಗ ಬಿಸಿಲ ವಾತಾವರಣ",
    soil: "Deep black cotton soils (regur), well-drained heavy clays",
    soilHi: "गहरी काली कपास मिट्टी (रेगुर), अच्छी जल निकासी वाली भारी दोमट",
    soilKn: "ಆಳವಾದ ಕಪ್ಪು ಜೇಡಿಮಣ್ಣು (pH ೬.೦ - ೮.೦)",
    demand: "Very High (textile mill consumption)",
    demandHi: "अत्यधिक उच्च (कपड़ा मिलों में निरंतर मांग)",
    demandKn: "ಬಹಳ ಹೆಚ್ಚು (ನೂಲಿನ ಗಿರಣಿಗಳ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Land Preparation", nameHi: "भूमि की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 15", actions: "Deep tillage up to 20cm, broadcast 4-5 tons/acre Farmyard Manure.", actionsHi: "20 सेमी तक गहरी जुताई करें, 4-5 टन/एकड़ गोबर की खाद डालें।", actionsKn: "೨೦ ಸೆಂ.ಮೀ ಆಳಕ್ಕೆ ಉಳುಮೆ ಮಾಡಿ, ಎಕರೆಗೆ ೪-೫ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹರಡಿ." },
      { name: "Sowing & Seedling", nameHi: "बुआई व अंकुरण", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಸಸಿ ಹಂತ", dayRange: "Day 15 - 35", actions: "Sow at 4-5cm depth. Space rows 90cm, plants 60cm. Seed inoculation with Azotobacter.", actionsHi: "4-5 सेमी गहराई पर बोएं। कतार की दूरी 90 सेमी, पौधे की 60 सेमी रखें। जैव टीका लगाएं।", actionsKn: "೪-೫ ಸೆಂ.ಮೀ ಆಳಕ್ಕೆ ಬಿತ್ತಿ. ಸಾಲುಗಳ ನಡುವೆ ೯೦ ಸೆಂ.ಮೀ, ಗಿಡಗಳ ನಡುವೆ ೬೦ ಸೆಂ.ಮೀ ಅಂತರವಿರಲಿ." },
      { name: "Vegetative Squaring", nameHi: "वानस्पतिक व स्क्वायरिंग", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ ಹಂತ", dayRange: "Day 35 - 70", actions: "First Urea split side-dressing. Weeding at 25 and 45 days. Monitor early thrips.", actionsHi: "यूरिया की पहली विभाजित खुराक डालें। 25 और 45 दिनों में निराई करें। थ्रिप्स पर नज़र रखें।", actionsKn: "ಯೂರಿಯಾ ಮೊದಲ ಕಂತು ನೀಡಿ. ಬಿತ್ತಿದ ೨೫ ಮತ್ತು ೪೫ ನೇ ದಿನ ಕಳೆ ತೆಗೆಯಿರಿ." },
      { name: "Peak Flowering", nameHi: "चरम फूल आना", nameKn: "ಹೂಬಿಡುವ ಹಂತ", dayRange: "Day 70 - 100", actions: "Boron foliar spray (0.1%). Second Urea split. Maintain moisture at root zones.", actionsHi: "बोरॉन फोलियर स्प्रे (0.1%) करें। यूरिया की दूसरी खुराक दें। नमी बनाए रखें।", actionsKn: "ಬೋರಾನ್ ದ್ರವ ಸಿಂಪಡಿಸಿ (೦.೧%). ಯೂರಿಯಾ ಎರಡನೇ ಕಂತು ನೀಡಿ. ತೇವಾಂಶ ಕಾಪಾಡಿ." },
      { name: "Boll Development", nameHi: "गूलर का विकास", nameKn: "ಕಾಯಿ ಅಭಿವೃದ್ಧಿ", dayRange: "Day 100 - 140", actions: "Spray soluble Potassium Nitrate (1%). Scout for pink bollworm damage.", actionsHi: "घुलनशील पोटेशियम नाइट्रेट (1%) स्प्रे करें। गुलाबी सूंडी के प्रकोप की जांच करें।", actionsKn: "ಕರಗುವ ಪೊಟ್ಯಾಸಿಯಮ್ ನೈಟ್ರೇಟ್ ಸಿಂಪಡಿಸಿ (೧%). ಕಾಯಿ ಕೊರಕದ ಬಾಧೆ ತಡೆಯಿರಿ." },
      { name: "Boll Burst & Harvesting", nameHi: "गूलर का फटना व कटाई", nameKn: "ಕಾಯಿ ಒಡೆಯುವಿಕೆ ಮತ್ತು ಕೊಯ್ಲು", dayRange: "Day 140 - 180", actions: "Stop irrigation. Handpick fully burst bolls during morning dry hours.", actionsHi: "सिंचाई रोक दें। सुबह के शुष्क घंटों में पूरी तरह से फटे गूलरों को हाथ से चुनें।", actionsKn: "ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ. ಸಂಪೂರ್ಣವಾಗಿ ಬಿರಿದ ಹತ್ತಿ ಕಾಯಿಗಳನ್ನು ಒಣ ಹಗಲಿನಲ್ಲಿ ಬಿಡಿಸಿ." }
    ],
    fertilizers: {
      basal: "DAP 40 kg/acre + MOP 20 kg/acre + Zinc Sulfate 10 kg/acre during final plowing.",
      basalHi: "अंतिम जुताई के दौरान डीएपी 40 किग्रा + एमओपी 20 किग्रा + जिंक सल्फेट 10 किग्रा/एकड़।",
      basalKn: "ಕೊನೆಯ ಉಳುಮೆ ಸಮಯದಲ್ಲಿ ಡಿಎಪಿ ೪೦ ಕೆಜಿ + ಎಂಒಪಿ ೨೦ ಕೆಜಿ + ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ೧೦ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 60 kg/acre split into three equal doses: at 30 DAS (vegetative), 60 DAS (squaring), and 90 DAS (flowering).",
      topDressingHi: "यूरिया 60 किग्रा/एकड़ तीन बराबर खुराकों में: 30 दिन (वानस्पतिक), 60 दिन (स्क्वायरिंग), और 90 दिन (फूल आना) पर।",
      topDressingKn: "ಯೂರಿಯಾ ೬೦ ಕೆಜಿ/ಎಕರೆ ಮೂರು ಕಂತುಗಳಲ್ಲಿ: ೩೦ನೇ ದಿನ, ೬೦ನೇ ದಿನ ಮತ್ತು ೯೦ನೇ ದಿನಗಳಲ್ಲಿ.",
      micronutrients: "Foliar application of Boron (0.1% concentration) at squaring stage to prevent flower drop. MgSO4 8 kg/acre if leaf reddening observed.",
      micronutrientsHi: "फूलों को झड़ने से रोकने के लिए स्क्वायरिंग चरण में बोरॉन (0.1% सांद्रता) का छिड़काव। पत्तियों के लाल होने पर MgSO4 8 किग्रा/एकड़।",
      micronutrientsKn: "ಹೂವು ಉದುರುವುದನ್ನು ತಡೆಯಲು ಬೋರಾನ್ ಸಿಂಪಡಿಸಿ (೦.೧%). ಎಲೆ ಕೆಂಪಾಗುವುದನ್ನು ತಡೆಯಲು ಮೆಗ್ನೀಸಿಯಮ್ ಸಲ್ಫೇಟ್ ಬಳಸಿ."
    },
    water: {
      criticalStage: "Square formation, flowering, and early boll development.",
      criticalStageHi: "स्क्वायर बनना, फूल आना, और गूलर का शुरुआती विकास।",
      criticalStageKn: "ಹೂ ಮೊಗ್ಗು ಬಿಡುವ, ಹೂಬಿಡುವ ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವ ಹಂತ.",
      waterNeed: "600-800 mm across lifecycle",
      methods: ["Drip Irrigation (Highly Recommended for water savings)", "Alternate Furrow Irrigation", "Flood Basin (Traditional, discouraged due to root logging)"],
      methodsHi: ["टपक सिंचाई (पानी की बचत के लिए अत्यधिक अनुशंसित)", "वैकल्पिक नाली सिंचाई", "बाढ़ विधि (पारंपरिक, जलभराव के जोखिम के कारण हतोत्साहित)"],
      methodsKn: ["ಹನಿ ನೀರಾವರಿ (ನೀರಿನ ಉಳಿತಾಯಕ್ಕೆ ಹೆಚ್ಚು ಸೂಕ್ತ)", "ಸಾಲು ನೀರಾವರಿ ವಿಧಾನ", "ನೆಲ ನೀರಾವರಿ ವಿಧಾನ (ಹೆಚ್ಚು ನೀರು ವ್ಯಯವಾಗುತ್ತದೆ)"]
    },
    diseases: [
      {
        name: "Leaf Curl Virus", nameHi: "लीफ कर्ल वायरस (पत्ता मरोड़)", nameKn: "ಎಲೆ ಮುದುಡು ರೋಗ",
        symptoms: "Upward and downward curling of leaves, thickening of veins on underside.",
        symptomsHi: "पत्तियों का ऊपर और नीचे की ओर मुड़ना, निचली सतह पर शिराओं का मोटा होना।",
        symptomsKn: "ಎಲೆಗಳು ಮೇಲಕ್ಕೆ ಮತ್ತು ಕೆಳಕ್ಕೆ ಮುದುಡುವುದು, ಎಲೆಯ ಹಿಂಭಾಗದ ನರಗಳು ದಪ್ಪಗಾಗುವುದು.",
        causes: "Cotton Leaf Curl Virus transmitted by Whitefly insect vectors under humid conditions.",
        causesHi: "नम परिस्थितियों में सफेद मक्खी कीट वाहक द्वारा प्रसारित कॉटन लीफ कर्ल वायरस।",
        causesKn: "ಆರ್ದ್ರ ವಾತಾವರಣದಲ್ಲಿ ಬಿಳಿ ನೊಣದಿಂದ ಹರಡುವ ವೈರಸ್ ಸೋಂಕು.",
        treatment: "Spray Neem Seed Kernel Extract (5%). Apply systemic insecticides like Imidacloprid (0.5 ml/L) to control vectors.",
        treatmentHi: "नीम के बीज के अर्क (5%) का छिड़काव करें। सफेद मक्खी को नियंत्रित करने के लिए इमिडाक्लोप्रिड (0.5 मिली/लीटर) डालें।",
        treatmentKn: "ಬೇವಿನ ಕಷಾಯ ಸಿಂಪಡಿಸಿ (೫%). ರೋಗ ಹರಡುವ ಬಿಳಿ ನೊಣ ನಿಯಂತ್ರಿಸಲು ಇಮಿಡಾಕ್ಲೋಪ್ರಿಡ್ (೦.೫ ಮಿ.ಲೀ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "leaf_curl"
      },
      {
        name: "Fusarium Wilt", nameHi: "फ्यूजेरियम विल्ट (उकठा रोग)", nameKn: "ಸೊರಗು ರೋಗ",
        symptoms: "Leaves turn dull yellow, lose turgidity, droop down, and dry. Discoloration of stem xylem.",
        symptomsHi: "पत्तियां पीली पड़ जाती हैं, मुरझाकर लटक जाती हैं और सूख जाती हैं। तने के आंतरिक भाग का भूरा होना।",
        symptomsKn: "ಎಲೆಗಳು ಹಳದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ, ಒಣಗಿ ಕೆಳಕ್ಕೆ ಬೀಳುತ್ತವೆ. ಕಾಂಡದ ಒಳಭಾಗ ಕಪ್ಪಾಗುತ್ತದೆ.",
        causes: "Soil-borne fungus (Fusarium oxysporum) multiplying under high soil moisture and warm temperatures.",
        causesHi: "मिट्टी जनित कवक (फ्यूजेरियम ऑक्सीस्पोरम) जो अत्यधिक नमी और गर्म मिट्टी में फैलता है।",
        causesKn: "ಮಣ್ಣಿನಲ್ಲಿ ಜನ್ಮತಾಳುವ ಶಿಲೀಂಧ್ರ ಸೋಂಕು (ಫ್ಯುಸೇರಿಯಂ).",
        treatment: "Seed treatment with Trichoderma viride (4g/kg). Drench root zones with Carbendazim (1g/L). Maintain field drainage.",
        treatmentHi: "ट्राइकोडर्मा विरिडी (4 ग्राम/किग्रा) से बीज का उपचार करें। कार्बेन्डाजिम (1 ग्राम/लीटर) से जड़ों का उपचार करें।",
        treatmentKn: "ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕದಿಂದ ಬೀಜೋಪಚಾರ ಮಾಡಿ. ಕಾರ್ಬನ್ಡಾಜಿಮ್ (೧ ಗ್ರಾಂ/ಲೀ) ದ್ರಾವಣವನ್ನು ಬೇರುಗಳಿಗೆ ನೀಡಿ.",
        imageKeyword: "wilt"
      },
      {
        name: "Boll Rot", nameHi: "बॉल रॉट (गूलर सड़न)", nameKn: "ಕಾಯಿ ಕೊಳೆ ರೋಗ",
        symptoms: "Dark, water-soaked circular spots on developing bolls, turning black; internal lint turns gummy.",
        symptomsHi: "विकसित हो रहे गूलरों पर गहरे, पानी से लथपथ गोल धब्बे, जो काले पड़ जाते हैं; आंतरिक रेशा चिपचिपा हो जाता है।",
        symptomsKn: "ಕಾಯಿಗಳ ಮೇಲೆ ಕಪ್ಪು ವೃತ್ತಾಕಾರದ ಕಲೆಗಳು ಕಂಡುಬರುತ್ತವೆ, ಒಳಗಿನ ಹತ್ತಿ ಕೊಳೆತು ಜಿಡ್ಡಿನಂತಾಗುತ್ತದೆ.",
        causes: "Multiple fungal pathogens infecting bolls injured by insects under persistent canopy humidity.",
        causesHi: "लगातार नमी के बीच कीटों द्वारा घायल गूलरों में विभिन्न कवक जनित संक्रमण।",
        causesKn: "ಕೀಟಗಳು ಕಚ್ಚಿದ ಗಾಯಗಳ ಮೂಲಕ ಶಿಲೀಂಧ್ರಗಳು ಕಾಯಿಯೊಳಗೆ ಸೇರಿ ಕೊಳೆಯುವಂತೆ ಮಾಡುವುದು.",
        treatment: "Maintain proper plant spacing for aeration. Spray Copper Oxychloride (2.5 g/L) + Streptocycline (1g/10L) at boll stage.",
        treatmentHi: "हवा के संचार के लिए पौधों के बीच उचित दूरी रखें। गूलर बनते समय कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) का छिड़काव करें।",
        treatmentKn: "ಗಿಡಗಳ ನಡುವೆ ಗಾಳಿ ಸಂಚಾರವಿರಲಿ. ಕರಗುವ ತಾಮ್ರದ ಶಿಲೀಂಧ್ರನಾಶಕ ಹಾಗೂ ಆಂಟಿಬಯೋಟಿಕ್ ಮಿಶ್ರಣವನ್ನು ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "boll_rot"
      }
    ],
    pests: [
      {
        name: "Whitefly", nameHi: "सफेद मक्खी", nameKn: "ಬಿಳಿ ನೊಣ",
        symptoms: "Chlorotic spots on leaves, sticky honeydew secretions, development of black sooty mold.",
        symptomsHi: "पत्तियों पर पीले धब्बे, चिपचिपा पदार्थ (हनीड्यू) का स्राव, काले कवक (सूट मोल्ड) का विकास।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಹಳದಿ ಕಲೆಗಳು, ಜಿಡ್ಡಿನಂತ ಸ್ರವಿಸುವಿಕೆ, ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪು ಬೂಷ್ಟು ಹರಡುವುದು.",
        damage: "Sucks plant sap causing silvering and drying of leaves. Acts as vector for Leaf Curl Virus.",
        damageHi: "पत्तियों से रस चूसती है जिससे पत्तियां पीली होकर सूख जाती हैं। लीफ कर्ल वायरस फैलाती है।",
        damageKn: "ಎಲೆಗಳಿಂದ ರಸವನ್ನು ಹೀರಿ ಗಿಡವನ್ನು ಒಣಗಿಸುತ್ತದೆ. ಎಲೆ ಮುದುಡು ರೋಗ ಹರಡಲು ಕಾರಣವಾಗುತ್ತದೆ.",
        control: "Install yellow sticky traps (10/acre). Spray Neem Oil (1500 ppm) or Diafenthiuron (250g/acre) for high infestations.",
        controlHi: "पीले चिपचिपे ट्रैप (10/एकड़) लगाएं। अधिक प्रकोप होने पर नीम का तेल या डायफेंटियूरॉन का छिड़काव करें।",
        controlKn: "ಹಳದಿ ಅಂಟಿನ ಕಾರ್ಡ್‌ಗಳನ್ನು ಅಳವಡಿಸಿ. ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ. ಕೀಟನಾಶಕ ಡಯಾಫೆಂಥಿಯುರಾನ್ ಬಳಸಿ ನಿಯಂತ್ರಿಸಿ.",
        imageKeyword: "whitefly"
      },
      {
        name: "Pink Bollworm", nameHi: "गुलाबी गूलर सूंडी", nameKn: "ಗುಲಾಬಿ ಕಾಯಿ ಕೊರಕ",
        symptoms: "Rosette flowers (petals twisted closed), bored holes on bolls plugged with excreta.",
        symptomsHi: "गुलाब जैसे फूल (पंखुड़ियाँ आपस में मुड़कर बंद हो जाती हैं), गूलर में मल से भरे छेद।",
        symptomsKn: "ಹೂವಿನ ದಳಗಳು ಮುದುಡುವುದು, ಕಾಯಿಗಳ ಮೇಲೆ ಸಣ್ಣ ರಂಧ್ರಗಳು ಮತ್ತು ಮಲ ವಿಸರ್ಜನೆ ಕಾಣಿಸುವುದು.",
        damage: "Larvae burrow directly into developing bolls, eating seeds and staining lint, destroying market value.",
        damageHi: "लार्वा सीधे विकसित हो रहे गूलर में छेद करता है, बीज खाता है और रेशे को दागदार कर देता है, जिससे बाजार मूल्य नष्ट हो जाता है।",
        damageKn: "ಲಾರ್ವಾ ಹುಳುಗಳು ಕಾಯಿಯೊಳಗೆ ನುಗ್ಗಿ ಬೀಜವನ್ನು ತಿನ್ನುತ್ತವೆ, ಹತ್ತಿಯ ಗುಣಮಟ್ಟವನ್ನು ಹಾಳುಮಾಡುತ್ತವೆ.",
        control: "Deploy pheromone traps (5/acre) for monitoring. Spray Emamectin Benzoate (80g/acre) or Indoxacarb at square onset.",
        controlHi: "निगरानी के लिए फेरोमोन ट्रैप (5/एकड़) लगाएं। इमामेक्टिन बेंजोएट (80 ग्राम/एकड़) का छिड़काव करें।",
        controlKn: "ಲಿಂಗಾಕರ್ಷಕ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ. ಎಮಾಮೆಕ್ಟಿನ್ ಬೆಂಜೊಯೇಟ್ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಿ ನಿಯಂತ್ರಿಸಿ.",
        imageKeyword: "bollworm"
      }
    ],
    yields: {
      traditional: "4 - 5 q/acre (reliant on chemical guesswork and seasonal rains)",
      improved: "7 - 8 q/acre (utilizing certified hybrid seeds and basic fertilizer splits)",
      optimized: "10 - 12 q/acre (FertiOpt precision NPK schedules, smart drip cycles, early pest scouts)"
    },
    harvest: {
      when: "Pick when 60-70% of bolls have fully opened and dried. Do not pick wet or green bolls.",
      whenHi: "जब 60-70% गूलर पूरी तरह से खुल जाएं और सूख जाएं। गीले या हरे गूलर न चुनें।",
      whenKn: "ಶೇ ೬೦-೭೦ ರಷ್ಟು ಕಾಯಿಗಳು ಪೂರ್ಣವಾಗಿ ಬಿರಿದು ಒಣಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ. ಹಸಿ ಅಥವಾ ಒದ್ದೆಯಾದ ಕಾಯಿ ಕೀಳಬೇಡಿ.",
      how: "Perform hand picking during morning dry hours after dew evaporates. Keep dry and clean cotton separate from stained/damaged locks.",
      howHi: "ओस सूखने के बाद सुबह के समय हाथ से जुताई करें। साफ कपास को दागदार या खराब कपास से अलग रखें।",
      howKn: "ಮಂಜು ಕರಗಿದ ನಂತರ ಒಣ ಹಗಲಿನಲ್ಲಿ ಹತ್ತಿ ಬಿಡಿಸಿ. ಉತ್ತಮ ಗುಣಮಟ್ಟದ ಹತ್ತಿಯನ್ನು ಕಲೆ ಹೊಂದಿರುವ ಹತ್ತಿಯಿಂದ ಬೇರ್ಪಡಿಸಿ.",
      storage: "Dry the harvested fiber to below 8-9% moisture. Store in dry, well-ventilated sheds on elevated wooden platforms away from damp walls.",
      storageHi: "कपास को 8-9% से कम नमी तक सुखाएं। इसे जमीन से ऊपर लकड़ी के प्लेटफार्मों पर सूखे और हवादार गोदामों में संग्रहित करें।",
      storageKn: "ಹತ್ತಿಯನ್ನು ಶೇ ೮-೯ ಕ್ಕಿಂತ ಕಡಿಮೆ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ. ನೆಲದ ತೇವಾಂಶ ತಗುಲದಂತೆ ಒಣಗಿದ ಗೋದಾಮಿನಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "Very High across textile spinning clusters in Gadag and neighbouring Hubli.",
      demandHi: "गदग और पड़ोसी हुबली में कपड़ा कताई मिलों में बहुत अधिक मांग।",
      demandKn: "ಗದಗ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಹತ್ತಿ ಗಿರಣಿಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ ಇದೆ.",
      months: "December to March (Peak mandi arrivals and stable buyer rates)",
      monthsHi: "दिसंबर से मार्च (चरम मंडी आवक और स्थिर खरीदार दरें)",
      monthsKn: "ಡಿಸೆಂಬರ್‌ನಿಂದ ಮಾರ್ಚ್ ವರೆಗೆ (ಮಾರುಕಟ್ಟೆಗೆ ಗರಿಷ್ಠ ಹತ್ತಿ ಬರುವ ಅವಧಿ)",
      msp: "₹7,020/quintal (Medium Staple) | ₹7,520/quintal (Long Staple) for 2025-26 season.",
      profit: "Net returns up to ₹26,000/acre under optimal management with 42% ROI efficiency.",
      profitHi: "42% आरओआई दक्षता के साथ इष्टतम प्रबंधन के तहत ₹26,000/एकड़ तक शुद्ध लाभ।",
      profitKn: "ಉತ್ತಮ ಕೃಷಿ ನಿರ್ವಹಣೆಯಿಂದ ಎಕರೆಗೆ ₹೨೬,೦೦೦ ರಷ್ಟು ನಿವ್ವಳ ಲಾಭ ಗಳಿಸಬಹುದು."
    }
  },
  groundnut: {
    id: "groundnut",
    name: "Groundnut", nameHi: "मूंगफली", nameKn: "ಶೇಂಗಾ",
    tagline: "An essential legume oilseed replenishing soil organic nitrogen.",
    taglineHi: "मिट्टी में नाइट्रोजन की पूर्ति करने वाली एक आवश्यक तिलहन फसल।",
    taglineKn: "ಮಣ್ಣಿನ ಸಾರಜನಕ ಹೆಚ್ಚಿಸುವ ಪ್ರಮುಖ ಎಣ್ಣೆಕಾಳು ದ್ವಿದಳ ಧಾನ್ಯ ಬೆಳೆ.",
    duration: "110-130 Days", durationHi: "110-130 दिन", durationKn: "110-130 ದಿನಗಳು",
    climate: "Warm climate, well-distributed rain during pegging (400-500 mm)",
    climateHi: "गर्म जलवायु, पेगिंग के दौरान अच्छी वर्षा (400-500 मिमी)",
    climateKn: "ಬೆಚ್ಚಗಿನ ಹವಾಮಾನ, ಕಾಯಿ ಬಿಡುವಾಗ ಹದವಾದ ಮಳೆ (೪೦೦-೫೦೦ ಮಿಮೀ)",
    soil: "Well-drained sandy loams, light red soils with high calcium content",
    soilHi: "अच्छी जल निकासी वाली रेतीली दोमट, उच्च कैल्शियम युक्त हल्की लाल मिट्टी",
    soilKn: "ಉತ್ತಮ ನೀರು ಬಸಿಯುವ ಮರಳು ಮಿಶ್ರಿತ ಕೆಂಪು ಮಣ್ಣು (pH ೬.೦ - ೭.೫)",
    demand: "High (oil extraction and export snacks kernels)",
    demandHi: "उच्च (तेल मिलों और निर्यात उद्योगों में निरंतर मांग)",
    demandKn: "ಹೆಚ್ಚು (ಖಾದ್ಯ ತೈಲ ಮತ್ತು ರಫ್ತು ಉದ್ದೇಶಗಳಿಗೆ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Field Preparation", nameHi: "खेत की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 10", actions: "Plough to loose friable state. Apply 3-4 tons/acre organic compost and Gypsum basal.", actionsHi: "मिट्टी को भुरभुरा बनाने के लिए जुताई करें। 3-4 टन जैविक खाद और जिप्सम डालें।", actionsKn: "ಮಣ್ಣನ್ನು ಸಡಿಲಗೊಳಿಸಲು ಉಳುಮೆ ಮಾಡಿ. ಎಕರೆಗೆ ೩-೪ ಟನ್ ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ಜಿಪ್ಸಮ್ ನೀಡಿ." },
      { name: "Seed Sowing", nameHi: "बीज बुआई", nameKn: "ಬಿತ್ತನೆ ಹಂತ", dayRange: "Day 10 - 25", actions: "Seed coating with Rhizobium. Spacing: 30cm x 10cm. Maintain 5cm seeding depth.", actionsHi: "राइजोबियम से बीज का उपचार करें। दूरी: 30 सेमी x 10 सेमी रखें। 5 सेमी गहराई पर बोएं।", actionsKn: "ರೈಜೋಬಿಯಂ ಜೈವಿಕ ಗೊಬ್ಬರದಿಂದ ಬೀಜೋಪಚಾರ ಮಾಡಿ. ಸಾಲುಗಳ ನಡುವೆ ೩೦ ಸೆಂ.ಮೀ ಅಂತರವಿರಲಿ." },
      { name: "Early Veg & Weeding", nameHi: "शुरुआती वानस्पतिक व निराई", nameKn: "ಸಸಿ ಬೆಳವಣಿಗೆ ಮತ್ತು ಕಳೆ ನಿಯಂತ್ರಣ", dayRange: "Day 25 - 45", actions: "Hand weeding. Keep soil loose around plant crowns. Do not disturb pegging roots.", actionsHi: "हाथ से निराई करें। पौधों के चारों ओर मिट्टी को ढीला रखें। पेग्स को परेशान न करें।", actionsKn: "ಕೈಯಿಂದ ಕಳೆ ತೆಗೆಯಿರಿ. ಗಿಡದ ಬುಡ ಸಡಿಲವಾಗಿರಲಿ. ಸೂಜಿ ಬಿಡುವಾಗ ಮಣ್ಣು ಕೆಣಕಬೇಡಿ." },
      { name: "Peak Pegging stage", nameHi: "चरम पेगिंग (सूई बनना)", nameKn: "ಸೂಜಿ ಬಿಡುವ ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವ ಹಂತ", dayRange: "Day 45 - 75", actions: "Apply 100 kg/acre Gypsum close to root zones. Light watering to assist soil penetration.", actionsHi: "जड़ क्षेत्र के पास 100 किग्रा जिप्सम डालें। पैग्स को मिट्टी में जाने के लिए हल्की सिंचाई दें।", actionsKn: "ಬೇರುಗಳ ಬಳಿ ೧೦೦ ಕೆಜಿ ಜಿಪ್ಸಮ್ ನೀಡಿ. ಸೂಜಿಗಳು ಮಣ್ಣು ಸೇರಲು ಲಘು ನೀರಾವರಿ ಒದಗಿಸಿ." },
      { name: "Pod Development", nameHi: "फली का विकास", nameKn: "ಕಾಯಿ ಅಭಿವೃದ್ಧಿ", dayRange: "Day 75 - 105", actions: "Ensure Calcium availability. Scout for Tikka Leaf Spot. Keep soils moist, not wet.", actionsHi: "कैल्शियम की उपलब्धता सुनिश्चित करें। टिक्का रोग की जांच करें। मिट्टी नम रखें।", actionsKn: "ಕ್ಯಾಲ್ಸಿಯಂ ಕೊರತೆಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ. ಟಿಕ್ಕಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ ತಡೆಯಿರಿ." },
      { name: "Harvest & Pod Lifting", nameHi: "खुदाई व कटाई", nameKn: "ಕೊಯ್ಲು ಮತ್ತು ಒಣಗಿಸುವಿಕೆ", dayRange: "Day 105 - 130", actions: "Uproot pods when shell interior turns blackish-brown. Sun-dry plants for 3 days.", actionsHi: "जब फली का अंदरूनी भाग काला-भूरा हो जाए, तब खुदाई करें। 3 दिन धूप में सुखाएं।", actionsKn: "ಕಾಯಿಯ ಒಳಭಾಗ ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದಾಗ ಗಿಡ ಕಿತ್ತು ೩ ದಿನ ಹೊಲದಲ್ಲೇ ಒಣಗಿಸಿ." }
    ],
    fertilizers: {
      basal: "DAP 32 kg/acre + MOP 16 kg/acre + Gypsum 80 kg/acre during field sowing.",
      basalHi: "बुआई के समय डीएपी 32 किग्रा + एमओपी 16 किग्रा + जिप्सम 80 किग्रा/एकड़।",
      basalKn: "ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಡಿಎಪಿ ೩೨ ಕೆಜಿ + ಎಂಒಪಿ ೧೬ ಕೆಜಿ + ಜಿಪ್ಸಮ್ ೮೦ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "No high Nitrogen top-dressing needed due to root nodule N-fixation. Apply Gypsum 100 kg/acre at pegging (45 DAS) for shell formation.",
      topDressingHi: "नाइट्रोजन टॉप-ड्रेसिंग की आवश्यकता नहीं है। फली के छिलके के निर्माण के लिए पेगिंग पर जिप्सम 100 किग्रा/एकड़ डालें।",
      topDressingKn: "ದ್ವಿದಳ ಧಾನ್ಯವಾಗಿರುವುದರಿಂದ ಹೆಚ್ಚಿನ ಸಾರಜನಕ ಬೇಡ. ಕಾಯಿ ಕಟ್ಟಲು ೪೫ನೇ ದಿನದಲ್ಲಿ ೧೦೦ ಕೆಜಿ/ಎಕರೆ ಜಿಪ್ಸಮ್ ನೀಡಿ.",
      micronutrients: "Zinc Sulfate 8 kg/acre. Spray Iron Sulfate (0.5%) if leaf yellowing (chlorosis) occurs in calcareous soils.",
      micronutrientsHi: "जिंक सल्फेट 8 किग्रा/एकड़। मिट्टी में लोहे की कमी से पीलापन आने पर आयरन सल्फेट (0.5%) का छिड़काव।",
      micronutrientsKn: "ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ೮ ಕೆಜಿ/ಎಕರೆ. ಎಲೆ ಹಳದಿಯಾಗುವುದನ್ನು ತಡೆಯಲು ಕಬ್ಬಿಣದ ಸಲ್ಫೇಟ್ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Flowering, pegging, and pod expansion stages.",
      criticalStageHi: "फूल आना, सूई बनना (पेगिंग), और फलियों का फैलाव।",
      criticalStageKn: "ಹೂಬಿಡುವ, ಸೂಜಿ ಬಿಡುವ ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವ ಹಂತಗಳು.",
      waterNeed: "400-500 mm across cycle",
      methods: ["Sprinkler Irrigation (Ideal for uniform coverage and pegging)", "Furrow Irrigation", "Drip Line system"],
      methodsHi: ["स्प्रिंकलर (पेगिंग और समान सिंचाई के लिए आदर्श)", "नाली विधि", "ड्रिप सिंचाई प्रणाली"],
      methodsKn: ["ತುಂತುರು ನೀರಾವರಿ (ಸೂಜಿ ಬಿಡಲು ಮತ್ತು ಕಾಯಿ ಕಟ್ಟಲು ಹೆಚ್ಚು ಸೂಕ್ತ)", "ಸಾಲು ನೀರಾವರಿ", "ಹನಿ ನೀರಾವರಿ"]
    },
    diseases: [
      {
        name: "Tikka Leaf Spot", nameHi: "टिक्का लीफ स्पॉट (पर्ण चित्ती)", nameKn: "ಟಿಕ್ಕಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
        symptoms: "Circular dark brown spots with yellow halos on older leaves, causing defoliation.",
        symptomsHi: "पुरानी पत्तियों पर पीले घेरे के साथ गोल गहरे भूरे धब्बे, जिससे पत्तियां झड़ने लगती हैं।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಹಳದಿ ವರ್ತುಲವಿರುವ ಕಂದು ಕಲೆಗಳು ಕಾಣಿಸಿಕೊಳ್ಳುವುದು, ಎಲೆಗಳು ಉದುರುವುದು.",
        causes: "Air-borne fungi (Cercospora arachidicola) spreading during warm, humid intervals.",
        causesHi: "गर्म और आर्द्र मौसम के दौरान हवा से फैलने वाला कवक (सर्कोस्पोरा एराकिडिकोला)।",
        causesKn: "ಆರ್ದ್ರ ವಾತಾವರಣದಲ್ಲಿ ಗಾಳಿಯ ಮೂಲಕ ಹರಡುವ ಶಿಲೀಂಧ್ರ ಸೋಂಕು (ಸೆರ್ಕೊಸ್ಪೊರಾ).",
        treatment: "Spray Carbendazim (1g/L) + Mancozeb (2g/L) or Chlorothalonil (2g/L) at first sign of spots.",
        treatmentHi: "धब्बे दिखने पर कार्बेन्डाजिम (1 ग्राम) + मैनकोजेब (2 ग्राम) या क्लोरोथालोनिल (2 ग्राम/लीटर) का छिड़काव करें।",
        treatmentKn: "ರೋಗದ ಲಕ್ಷಣ ಕಂಡ ತಕ್ಷಣ ಕಾರ್ಬನ್ಡಾಜಿಮ್ ಮತ್ತು ಮ್ಯಾಂಕೊಜೆಬ್ ಮಿಶ್ರಣವನ್ನು ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "tikka_spot"
      },
      {
        name: "Collar Rot", nameHi: "कॉलर रॉट (तना सड़न)", nameKn: "ಕಾಂಡ ಕೊಳೆ ರೋಗ",
        symptoms: "Rapid wilting of seedlings, black fungal growth near soil line on stem collar.",
        symptomsHi: "पौधों का तेजी से मुरझाना, मिट्टी की सतह के पास तने पर काले कवक का जमना।",
        symptomsKn: "ಎಳೆಯ ಸಸಿಗಳು ಒಣಗಿ ಸಾಯುವುದು, ಮಣ್ಣಿಗೆ ತಾಗಿರುವ ಕಾಂಡದ ಭಾಗದಲ್ಲಿ ಕಪ್ಪು ಶಿಲೀಂಧ್ರ ಕಾಣಿಸುವುದು.",
        causes: "Soil-borne pathogen (Aspergillus niger) invading seeds during sowing in dry soil.",
        causesHi: "मिट्टी जनित रोगजनक (एस्परजिलस नाइजर) जो सूखी मिट्टी में बुआई के समय बीजों पर हमला करता है।",
        causesKn: "ಮಣ್ಣಿನಲ್ಲಿರುವ ಆಸ್ಪರ್ಜಿಲಸ್ ಎಂಬ ಶಿಲೀಂಧ್ರದಿಂದ ಉಂಟಾಗುವ ಸೋಂಕು.",
        treatment: "Treat seeds with Mancozeb (3g/kg) before sowing. Avoid sowing in extremely dry hot soils.",
        treatmentHi: "बुआई से पहले बीजों का मैनकोजेब (3 ग्राम/किग्रा) से उपचार करें। अत्यंत शुष्क मिट्टी में बुआई से बचें।",
        treatmentKn: "ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಮ್ಯಾಂಕೊಜೆಬ್‌ನಿಂದ ಕಡ್ಡಾಯವಾಗಿ ಬೀಜೋಪಚಾರ ಮಾಡಿ. ಅತಿ ಒಣ ಮಣ್ಣಿನಲ್ಲಿ ಬಿತ್ತಬೇಡಿ.",
        imageKeyword: "collar_rot"
      }
    ],
    pests: [
      {
        name: "Leaf Miner", nameHi: "लीफ माइनर (पत्ता सुरंगक)", nameKn: "ಎಲೆ ಕೊರಕ ಹುಳು",
        symptoms: "Tiny blisters or white serpentine mines on leaves; leaves shrivel and dry up.",
        symptomsHi: "पत्तियों पर छोटे छाले या सफेद टेढ़ी-मेढ़ी सुरंगें; पत्तियां मुरझाकर सूख जाती हैं।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಬಿಳಿ ಬಣ್ಣದ ಅಂಕುಡೊಂಕಾದ ರೇಖೆಗಳು ಮೂಡುವುದು, ಎಲೆಗಳು ಒಣಗುವುದು.",
        damage: "Larvae mine inside leaf tissue, destroying chlorophyll and restricting photosynthesis.",
        damageHi: "लार्वा पत्ती के ऊतकों के अंदर सुरंग बनाता है, जिससे क्लोरोफिल नष्ट हो जाता है और विकास रुक जाता है।",
        damageKn: "ಹುಳುಗಳು ಎಲೆಯ ಒಳಗಿನ ಹಸಿರು ಭಾಗವನ್ನು ತಿಂದು ತೇಪೆಗಳನ್ನಾಗಿ ಮಾಡುತ್ತವೆ.",
        control: "Set up light traps. Spray Dimethoate (2 ml/L) or Quinalphos (2 ml/L) if infestation exceeds 5 mines per plant.",
        controlHi: "प्रकाश जाल लगाएं। प्रकोप अधिक होने पर डाइमेथोएट (2 मिली/लीटर) या क्विनालफॉस का छिड़काव करें।",
        controlKn: "ಬೆಳಕಿನ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ. ಕೀಟನಾಶಕ ಡೈಮಿಥೋಯೇಟ್ (೨ ಮಿ.ಲೀ/ಲೀ) ಸಿಂಪಡಿಸಿ ನಿಯಂತ್ರಿಸಿ.",
        imageKeyword: "leaf_miner"
      }
    ],
    yields: {
      traditional: "4 - 5 q/acre (no calcium inputs, poor pegging wetting cycles)",
      improved: "6 - 7 q/acre (adequate basal NPK and seed treatment)",
      optimized: "7 - 9 q/acre (FertiOpt pegging-aligned Gypsum, sprinkler waterings, Tikka spray)"
    },
    harvest: {
      when: "Harvest when leaves turn yellow and pods show dark markings on the inner shell. Uproot a few pods to check.",
      whenHi: "जब पत्तियां पीली हो जाएं और फली के अंदरूनी छिलके पर काले निशान दिखने लगें, तब खुदाई करें।",
      whenKn: "ಎಲೆಗಳು ಹಳದಿಯಾಗತೊಡಗಿದಾಗ ಮತ್ತು ಕಾಯಿಯ ಒಳ ಸಿಪ್ಪೆ ಕಪ್ಪಾದಾಗ ಕೊಯ್ಲು ಮಾಡಿ. ಪರಿಶೀಲಿಸಲು ಕೆಲವು ಕಾಯಿಗಳನ್ನು ಕಿತ್ತು ನೋಡಿ.",
      how: "Irrigate lightly 1 day before lifting pods to soften soil. Uproot plants, shake off soil, and dry vines in clusters for 2-3 days.",
      howHi: "खुदाई से 1 दिन पहले हल्की सिंचाई करें। पौधों को उखाड़ें, मिट्टी झाड़ें और लताओं को 2-3 दिन सुखाएं।",
      howKn: "ಕಾಯಿ ಬಿಡಿಸಲು ಅನುಕೂಲವಾಗಲು ಕೊಯ್ಲಿಗೆ ೧ ದಿನ ಮುಂಚಿತವಾಗಿ ಲಘು ನೀರಾವರಿ ನೀಡಿ. ಗಿಡ ಕಿತ್ತು ಮಣ್ಣು ಕೊಡವಿ ಹೊಲದಲ್ಲಿ ಒಣಗಿಸಿ.",
      storage: "Dry pods to below 8% moisture. Damp storage promotes Aspergillus growth which produces toxic Aflatoxins.",
      storageHi: "फलियों को 8% से कम नमी तक सुखाएं। गीला भंडारण टॉक्सिक एफ्लाटॉक्सिन पैदा करने वाले कवक को बढ़ावा देता है।",
      storageKn: "ಕಾಯಿಗಳನ್ನು ಶೇ ೮ ಕ್ಕಿಂತ ಕಡಿಮೆ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ ಶೇಖರಿಸಿ. ಒದ್ದೆಯಾಗಿದ್ದರೆ ಬೂಷ್ಟು ಬಂದು ವಿಷಕಾರಿ ಅಫ್ಲಾಟಾಕ್ಸಿನ್ ಉತ್ಪತ್ತಿಯಾಗುತ್ತದೆ."
    },
    market: {
      demand: "Very High across vegetable oil crushers and export traders in Gadag & Ranebennur.",
      demandHi: "गदग और राणेबेन्नूर में तेल मिलों और निर्यात व्यापारियों में अत्यधिक मांग।",
      demandKn: "ಸ್ಥಳೀಯ ಎಣ್ಣೆ ಗಿರಣಿಗಳಿಗೆ ಮತ್ತು ರಫ್ತು ಮಾರುಕಟ್ಟೆಗೆ ಭಾರಿ ಬೇಡಿಕೆ ಇದೆ.",
      months: "November to January (Post-kharif arrivals; stable mandi pricing)",
      monthsHi: "नवंबर से जनवरी (खरीफ के बाद की आवक; स्थिर मंडी मूल्य निर्धारण)",
      monthsKn: "ನವೆಂಬರ್‌ನಿಂದ ಜನವರಿ ವರೆಗೆ (ಖಾರಿಫ್ ನಂತರದ ಕೊಯ್ಲು ಅವಧಿ)",
      msp: "₹6,780/quintal for 2025-26 season.",
      profit: "Net returns up to ₹19,000/acre under optimized management with 35% ROI yield.",
      profitHi: "अनुकूलित प्रबंधन के तहत ₹19,000/एकड़ तक शुद्ध लाभ, 35% आरओआई दर।",
      profitKn: "ವ್ಯವಸ್ಥಿತ ಬೇಸಾಯದಿಂದ ಎಕರೆಗೆ ₹೧೯,೦೦೦ ರಷ್ಟು ನಿವ್ವಳ ಲಾಭ ಗಳಿಸಬಹುದು."
    }
  },
  jowar: {
    id: "jowar",
    name: "Jowar (Sorghum)", nameHi: "ज्वार", nameKn: "ಜೋಳ",
    tagline: "The staple nutri-cereal requiring minimal water footprint.",
    taglineHi: "न्यूनतम पानी की आवश्यकता वाली मुख्य पोषक अनाज फसल।",
    taglineKn: "ಕಡಿಮೆ ನೀರಿನಲ್ಲಿ ಬೆಳೆಯುವ ಅತ್ಯಂತ ಪೌಷ್ಟಿಕ ಆಹಾರ ಧಾನ್ಯ ಬೆಳೆ.",
    duration: "100-110 Days", durationHi: "100-110 दिन", durationKn: "100-110 ದಿನಗಳು",
    climate: "Dry weather, high tolerance to heat spikes (26-38°C)",
    climateHi: "शुष्क मौसम, अत्यधिक गर्मी (26-38°C) के प्रति सहनशील",
    climateKn: "ಒಣ ಹವಾಮಾನ, ಗರಿಷ್ಠ ತಾಪಮಾನವನ್ನು ತಡೆದುಕೊಳ್ಳುವ ಶಕ್ತಿ (೨೬-೩೮°C)",
    soil: "Medium to deep black soils, heavy loams with good drainage",
    soilHi: "मध्यम से गहरी काली मिट्टी, अच्छी जल निकासी वाली भारी दोमट",
    soilKn: "ಮಧ್ಯಮ ಅಥವಾ ಆಳವಾದ ಕಪ್ಪು ಮಣ್ಣು (pH ೫.೫ - ೮.೫)",
    demand: "Stable (Local food staple, fodder value, gluten-free demand)",
    demandHi: "स्थिर (स्थानीय भोजन, चारे के रूप में और ग्लूटेन-मुक्त मांग)",
    demandKn: "ಸ್ಥಿರ (ಸ್ಥಳೀಯ ಆಹಾರ, ಮೇವಿನ ಬೇಡಿಕೆ ಹಾಗೂ ಗ್ಲುಟನ್ ಮುಕ್ತ ಆಹಾರದ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Land Tillage", nameHi: "खेत की जुताई", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 10", actions: "Plough once, run rotavator to break clods. Incorporate 2 tons/acre organic manure.", actionsHi: "एक बार जुताई करें, ढेरों को तोड़ने के लिए रोटावेटर चलाएं। 2 टन जैविक खाद डालें।", actionsKn: "ಉಳುಮೆ ಮಾಡಿ ಹೆಂಟೆಗಳನ್ನು ಪುಡಿ ಮಾಡಿ. ಎಕರೆಗೆ ೨ ಟನ್ ಸಾವಯವ ಗೊಬ್ಬರ ಸೇರಿಸಿ." },
      { name: "Sowing", nameHi: "बुआई व स्थापना", nameKn: "ಬಿತ್ತನೆ ಹಂತ", dayRange: "Day 10 - 20", actions: "Calibrate spacing: 45cm row, 15cm plant. Sowing depth 3-4cm. Apply basal DAP.", actionsHi: "कतार 45 सेमी, पौधे की दूरी 15 सेमी रखें। 3-4 सेमी गहराई पर बोएं। डीएपी डालें।", actionsKn: "ಅಂತರ ಕಾಪಾಡಿ: ಸಾಲು ೪೫ ಸೆಂ.ಮೀ, ಗಿಡ ೧೫ ಸೆಂ.ಮೀ. ಬಿತ್ತನೆ ಆಳ ೩-೪ ಸೆಂ.ಮೀ. ಆರಂಭಿಕ ಡಿಎಪಿ ನೀಡಿ." },
      { name: "Weeding & Thinning", nameHi: "निराई और छंटाई", nameKn: "ಕಳೆ ನಿಯಂತ್ರಣ ಮತ್ತು ಸಸಿ ವಿರಳಗೊಳಿಸುವಿಕೆ", dayRange: "Day 20 - 35", actions: "Remove weeds at 25 DAS. Thin out excess seedlings to maintain plant density.", actionsHi: "25 दिन पर निराई करें। पौधों की संख्या बनाए रखने के लिए अतिरिक्त पौधों को हटा दें।", actionsKn: "ಬಿತ್ತಿದ ೨೫ನೇ ದಿನ ಕಳೆ ತೆಗೆಯಿರಿ. ಗಿಡಗಳು ಅತಿ ದಟ್ಟವಾಗಿದ್ದರೆ ಕೆಲವು ಸಸಿಗಳನ್ನು ತೆಗೆಯಿರಿ." },
      { name: "Boot Stage Split", nameHi: "बूटिंग (बाली निकलने का चरण)", nameKn: "ತೆನೆ ಕಟ್ಟುವ ಹಂತ", dayRange: "Day 35 - 55", actions: "Apply first top-dressed split of Urea. Keep soils moist to assist flowering growth.", actionsHi: "यूरिया की पहली विभाजित खुराक डालें। फूल आने के लिए मिट्टी को नम रखें।", actionsKn: "ಯೂರಿಯಾ ಮೊದಲ ಕಂತು ಬುಡಕ್ಕೆ ನೀಡಿ. ಮಣ್ಣಿನಲ್ಲಿ ತೇವಾಂಶ ಇರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ." },
      { name: "Grain Filling stage", nameHi: "दाने भरने का चरण", nameKn: "ಕಾಳು ತುಂಬುವ ಹಂತ", dayRange: "Day 55 - 80", actions: "Top-dress remaining Urea and full MOP dose. Monitor stem borer traces.", actionsHi: "शेष यूरिया और पोटाश डालें। तना छेदक कीट की निगरानी करें।", actionsKn: "ಕೊನೆಯ ಕಂತಿನ ಯೂರಿಯಾ ಮತ್ತು ಎಂಒಪಿ ಗೊಬ್ಬರ ನೀಡಿ. ಕಾಂಡ ಕೊರಕ ಹುಳು ನಿಯಂತ್ರಿಸಿ." },
      { name: "Harvest & Threshing", nameHi: "कटाई व मड़ाई", nameKn: "ಕೊಯ್ಲು ಮತ್ತು ಒಕ್ಕಣೆ", dayRange: "Day 80 - 110", actions: "Cut earheads when grains show black spot. Dry grains to below 12% moisture.", actionsHi: "दानों पर काला निशान दिखने पर बालियाँ काटें। दानों को 12% से कम नमी तक सुखाएं।", actionsKn: "ಕಾಳು ಬಲಿತು ಕಪ್ಪು ಕಲೆ ಮೂಡಿದಾಗ ತೆನೆಗಳನ್ನು ಕತ್ತರಿಸಿ. ಧಾನ್ಯವನ್ನು ಶೇ ೧೨ ಕ್ಕಿಂತ ಒಣಗಿಸಿ." }
    ],
    fertilizers: {
      basal: "DAP 32 kg/acre + MOP 12 kg/acre during field preparation.",
      basalHi: "खेत की तैयारी के समय डीएपी 32 किग्रा + एमओपी 12 किग्रा/एकड़।",
      basalKn: "ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಡಿಎಪಿ ೩೨ ಕೆಜಿ + ಎಂಒಪಿ ೧೨ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 40 kg/acre split into two equal parts: at 30 DAS (early vegetative) and 60 DAS (boot stage).",
      topDressingHi: "यूरिया 40 किग्रा/एकड़ दो बराबर भागों में: 30 दिन (वानस्पतिक) और 60 दिन (बूट चरण) पर।",
      topDressingKn: "ಯೂರಿಯಾ ೪೦ ಕೆಜಿ/ಎಕರೆ ಎರಡು ಕಂತುಗಳಲ್ಲಿ: ೩೦ನೇ ದಿನ ಮತ್ತು ೬೦ನೇ ದಿನಗಳಲ್ಲಿ.",
      micronutrients: "Zinc Sulfate 6 kg/acre if soil test shows Zinc deficiency to prevent leaf chlorosis.",
      micronutrientsHi: "जिंक की कमी होने पर जिंक सल्फेट 6 किग्रा/एकड़ ताकि पत्तियां पीली न पड़ें।",
      micronutrientsKn: "ಮಣ್ಣಿನಲ್ಲಿ ಸತು ಕೊರತೆಯಿದ್ದರೆ ಎಲೆ ಚುಕ್ಕೆ ನಿಯಂತ್ರಿಸಲು ೬ ಕೆಜಿ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ನೀಡಿ."
    },
    water: {
      criticalStage: "Boot leaf stage and flowering interval.",
      criticalStageHi: "बूट पत्ता बनने का चरण और फूल आने का समय।",
      criticalStageKn: "ತೆನೆ ಕಟ್ಟುವ ಮತ್ತು ಹೂಬಿಡುವ ಸಮಯ.",
      waterNeed: "350-450 mm across cycle",
      methods: ["Furrow Irrigation (highly efficient in deep black soils)", "Drip Line system", "Flood Irrigation (Traditional)"],
      methodsHi: ["नाली विधि (काली मिट्टी में अत्यधिक कुशल)", "ड्रिप प्रणाली", "बाढ़ विधि (पारंपरिक)"],
      methodsKn: ["ಸಾಲು ನೀರಾವರಿ (ಕಪ್ಪು ಮಣ್ಣಿಗೆ ಹೆಚ್ಚು ಸೂಕ್ತ)", "ಹನಿ ನೀರಾವರಿ", "ನೆಲ ನೀರಾವರಿ"]
    },
    diseases: [
      {
        name: "Grain Smut", nameHi: "ग्रेन स्मट (कंडुआ रोग)", nameKn: "ಕಾಡಿಗೆ ರೋಗ",
        symptoms: "Grains are replaced by white or gray fungal sacs containing black powdery spores.",
        symptomsHi: "दानों के स्थान पर सफेद या भूरे रंग के फंगल थैले बन जाते हैं जिनमें काले बीजाणु होते हैं।",
        symptomsKn: "ತೆನೆಯಲ್ಲಿ ಕಾಳುಗಳ ಬದಲಿಗೆ ಕಪ್ಪು ಪುಡಿಯಿಂದ ತುಂಬಿದ ಬೂದು ಬಣ್ಣದ ಚೀಲಗಳು ಕಾಣಿಸುವುದು.",
        causes: "Seed-borne fungus (Sporisorium sorghi) infecting seeds during germination.",
        causesHi: "बीज जनित कवक (स्पोरिसोरियम सोर्गी) जो अंकुरण के समय पौधों को संक्रमित करता है।",
        causesKn: "ಬೀಜದ ಮೂಲಕ ಹರಡುವ ಶಿಲೀಂಧ್ರ ಸೋಂಕು (ಸ್ಪೋರಿಸೋರಿಯಂ).",
        treatment: "Seed treatment with Sulphur (4g/kg) or Carboxin (2g/kg) before planting. Remove infected heads.",
        treatmentHi: "बुआई से पहले सल्फर (4 ग्राम) या कार्बोक्सिन (2 ग्राम/किग्रा) से बीजों का उपचार करें। संक्रमित बालियाँ हटा दें।",
        treatmentKn: "ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಗಂಧಕದ ಪುಡಿಯಿಂದ ಬೀಜೋಪಚಾರ ಮಾಡಿ. ರೋಗ ಪೀಡಿತ ತೆನೆಗಳನ್ನು ಕತ್ತರಿಸಿ ನಾಶಪಡಿಸಿ.",
        imageKeyword: "smut"
      }
    ],
    pests: [
      {
        name: "Sorghum Shoot Fly", nameHi: "ज्वार की तना मक्खी", nameKn: "ಸುಳಿ ನೊಣ",
        symptoms: "Dead hearts (central leaf dries and can be pulled out easily), rotting smell.",
        symptomsHi: "डेड हार्ट (केंद्रीय पत्ती सूख जाती है और आसानी से खिंच जाती है), सड़ने की गंध आना।",
        symptomsKn: "ಸುಳಿ ಒಣಗುವುದು (ಎಳೆದರೆ ಸುಲಭವಾಗಿ ಕೈಗೆ ಬರುತ್ತದೆ), ದುರ್ವಾಸನೆ ಬೀರುವುದು.",
        damage: "Larvae bore into stem of young seedlings (up to 30 days old), destroying growth node.",
        damageHi: "लार्वा छोटे पौधों (30 दिन तक) के तने में छेद करता है, जिससे पौधों का विकास रुक जाता है।",
        damageKn: "ಮರಿ ಹುಳುಗಳು ಎಳೆಯ ಸಸಿಗಳ ಸುಳಿಯನ್ನು ಕೊರೆದು ಗಿಡ ಒಣಗುವಂತೆ ಮಾಡುತ್ತವೆ.",
        control: "Sow early within 10 days of monsoon onset. Spray Methyl Demeton (2 ml/L) if threshold exceeded.",
        controlHi: "मानसून की शुरुआत के 10 दिनों के भीतर जल्दी बोएं। प्रकोप होने पर मिथाइल डेमेटन का छिड़काव करें।",
        controlKn: "ಮುಂಗಾರು ಮಳೆ ಬಂದ ೧೦ ದಿನದೊಳಗೆ ಬಿತ್ತನೆ ಮುಗಿಸಿ. ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಿ ನಿಯಂತ್ರಿಸಿ.",
        imageKeyword: "shoot_fly"
      }
    ],
    yields: {
      traditional: "4 - 5 q/acre (unbalanced nitrogen, rainfed drought setbacks)",
      improved: "7 - 8 q/acre (hybrid seeds with timely weeding)",
      optimized: "9 - 11 q/acre (FertiOpt split NPK, GDD-calibrated watering, smut seed guards)"
    },
    harvest: {
      when: "Harvest when grain moisture drops to 15-20%. Look for a black layer at the base of the grain.",
      whenHi: "जब दानों की नमी 15-20% तक गिर जाए। दानों के आधार पर एक काला निशान दिखाई देने पर कटाई करें।",
      whenKn: "ಕಾಳಿನ ತೇವಾಂಶ ಶೇ ೧೫-೨೦ ಕ್ಕೆ ಇಳಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ. ಧಾನ್ಯದ ಬುಡದಲ್ಲಿ ಕಪ್ಪು ಕಲೆ ಕಾಣಿಸಿದರೆ ಬಲಿತಿದೆ ಎಂದು ಅರ್ಥ.",
      how: "Cut the earheads manually using sickles, dry them on a clean concrete threshing floor for 3-4 days before threshing.",
      howHi: "दरांती से बालियों को हाथ से काटें, मड़ाई से पहले उन्हें 3-4 दिनों के लिए साफ खलिहान पर सुखाएं।",
      howKn: "ಕುಡುಗೋಲಿನಿಂದ ತೆನೆಗಳನ್ನು ಕತ್ತರಿಸಿ, ಒಕ್ಕಣೆ ಮಾಡುವ ಮುನ್ನ ೩-೪ ದಿನ ಒಣಗಿಸಿ.",
      storage: "Thresh and dry grains further to below 12% moisture. Store in gunny bags in dry, clean warehouses away from grain weevils.",
      storageHi: "मड़ाई करें और दानों को 12% से कम नमी तक सुखाएं। अनाज को सूखे और साफ गोदामों में जूट की बोरियों में रखें।",
      storageKn: "ಒಕ್ಕಣೆ ಮಾಡಿ ಧಾನ್ಯವನ್ನು ಶೇ ೧೨ ಕ್ಕಿಂತ ಕಡಿಮೆ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ. ಕೀಟಗಳು ಬರದಂತೆ ಶುಷ್ಕ ಚೀಲಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "Stable regional demand; high demand for Nutri-cereals in urban centers.",
      demandHi: "स्थिर क्षेत्रीय मांग; शहरी केंद्रों में पोषक अनाज के रूप में उच्च मांग।",
      demandKn: "ಸ್ಥಳೀಯವಾಗಿ ಉತ್ತಮ ಬೇಡಿಕೆ ಇದೆ, ಇತ್ತೀಚೆಗೆ ಪೌಷ್ಟಿಕ ಧಾನ್ಯವಾಗಿ ನಗರ ಪ್ರದೇಶಗಳಲ್ಲಿ ಬೇಡಿಕೆ ಹೆಚ್ಚುತ್ತಿದೆ.",
      months: "March to May (Rabi harvest arrivals; stable mandi prices)",
      monthsHi: "मार्च से मई (रबी की कटाई के बाद आवक; स्थिर मंडी भाव)",
      monthsKn: "ಮಾರ್ಚ್‌ನಿಂದ ಮೇ ತಿಂಗಳಲ್ಲಿ (ರಬಿ ಕೊಯ್ಲು ನಂತರದ ಅವಧಿ)",
      msp: "₹3,180/quintal for 2025-26 season.",
      profit: "Net returns up to ₹13,000/acre under optimized split dosage systems.",
      profitHi: "अनुकूलित विभाजित खुराक प्रणालियों के तहत ₹13,000/एकड़ तक शुद्ध लाभ।",
      profitKn: "ವೆಚ್ಚ ನಿಯಂತ್ರಣದಿಂದ ಎಕರೆಗೆ ₹೧೩,೦೦೦ ರಷ್ಟು ನಿವ್ವಳ ಲಾಭ ಗಳಿಸಬಹುದು."
    }
  },
  maize: {
    id: "maize",
    name: "Maize", nameHi: "मक्का", nameKn: "ಮೆಕ್ಕೆಜೋಳ",
    tagline: "The high-yield heavy feeder crop needing calibrated NPK delivery.",
    taglineHi: "कैलिब्रेटेड एनपीके वितरण की आवश्यकता वाली उच्च उपज वाली फसल।",
    taglineKn: "ಹೆಚ್ಚಿನ ಪೋಷಕಾಂಶ ಬೇಡುವ ಗರಿಷ್ಠ ಇಳುವರಿ ನೀಡುವ ಧಾನ್ಯ ಬೆಳೆ.",
    duration: "110-120 Days", durationHi: "110-120 दिन", durationKn: "110-120 ದಿನಗಳು",
    climate: "Warm climate, well-distributed rain during silking/tasseling (500-600 mm)",
    climateHi: "गर्म जलवायु, मक्के में सिल्क और भुट्टा बनते समय अच्छी वर्षा (500-600 मिमी)",
    climateKn: "ಬೆಚ್ಚಗಿನ ಹವಾಮಾನ, ತೆನೆ ಮತ್ತು ಜಲ್ಲೆ ಬರುವಾಗ ಹದವಾದ ಮಳೆ (೫೦೦-೬೦೦ ಮಿಮೀ)",
    soil: "Deep, fertile alluvial or red loams rich in organic matter",
    soilHi: "जैविक पदार्थों से भरपूर गहरी, उपजाऊ जलोढ़ या लाल दोमट मिट्टी",
    soilKn: "ಫಲವತ್ತಾದ ಕೆಂಪು ಮಿಶ್ರಿತ ಕಪ್ಪು ಮಣ್ಣು (pH ೫.೮ - ೭.೨)",
    demand: "Very High (poultry feed manufacturers, starch plants)",
    demandHi: "अत्यधिक उच्च (पोल्ट्री चारा निर्माता और स्टार्च कारखाने)",
    demandKn: "ಬಹಳ ಹೆಚ್ಚು (ಕೋಳಿ ಆಹಾರ ಮತ್ತು ಕೈಗಾರಿಕಾ ಉತ್ಪನ್ನಗಳ ತಯಾರಿಕೆಗೆ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Seedbed Tillage", nameHi: "खेत की जुताई", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 10", actions: "Deep plowing. Spread 4 tons/acre organic manure and full basal DAP.", actionsHi: "गहरी जुताई करें। 4 टन जैविक खाद और बुनियादी डीएपी डालें।", actionsKn: "ಆಳವಾಗಿ ಉಳುಮೆ ಮಾಡಿ. ಎಕರೆಗೆ ೪ ಟನ್ ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ಆರಂಭಿಕ ಡಿಎಪಿ ಹರಡಿ." },
      { name: "Sowing", nameHi: "बुआई व दूरी", nameKn: "ಬಿತ್ತನೆ ಹಂತ", dayRange: "Day 10 - 20", actions: "Sow at 5cm depth. Row-to-row spacing 60cm, plant-to-plant 20cm.", actionsHi: "5 सेमी गहराई पर बोएं। कतार की दूरी 60 सेमी, पौधे की 20 सेमी रखें।", actionsKn: "೫ ಸೆಂ.ಮೀ ಆಳಕ್ಕೆ ಬಿತ್ತಿ. ಸಾಲುಗಳ ನಡುವೆ ೬೦ ಸೆಂ.ಮೀ, ಗಿಡಗಳ ನಡುವೆ ೨೦ ಸೆಂ.ಮೀ ಅಂತರವಿರಲಿ." },
      { name: "Vegetative Side-dress", nameHi: "वानस्पतिक विकास व खाद", nameKn: "ಸಸಿ ಬೆಳವಣಿಗೆ ಮತ್ತು ಗೊಬ್ಬರ ಹಂತ", dayRange: "Day 20 - 40", actions: "First Urea split side-dressing. Weeding at 25 DAS. Scout for Fall Armyworm.", actionsHi: "यूरिया की पहली विभाजित खुराक डालें। 25 दिन पर निराई करें। आर्मीवर्म की जांच करें।", actionsKn: "ಯೂರಿಯಾ ಮೊದಲ ಕಂತು ನೀಡಿ. ಬಿತ್ತಿದ ೨೫ನೇ ದಿನ ಕಳೆ ತೆಗೆಯಿರಿ. ಲದ್ದಿಹುಳುವಿನ ಬಾಧೆ ತಡೆಯಿರಿ." },
      { name: "Tasseling & Silking", nameHi: "सिल्किंग व फूल आना", nameKn: "ಜಲ್ಲೆ ಮತ್ತು ತೆನೆ ಬರುವ ಹಂತ", dayRange: "Day 40 - 75", actions: "Second Urea split. Maintain optimum soil moisture; water stress reduces grain count.", actionsHi: "यूरिया की दूसरी खुराक दें। मिट्टी में पर्याप्त नमी रखें ताकि दानों की संख्या कम न हो।", actionsKn: "ಯೂರಿಯಾ ಎರಡನೇ ಕಂತು ನೀಡಿ. ನೀರಿನ ಅಭಾವವಾಗದಂತೆ ಹದವಾದ ತೇವಾಂಶ ಕಾಪಾಡಿ." },
      { name: "Cob Development", nameHi: "भुट्टे का विकास", nameKn: "ತೆನೆ ಹಾಲು ತುಂಬುವ ಹಂತ", dayRange: "Day 75 - 100", actions: "Spray soluble Zinc. Check cob maturity. Keep soil moist.", actionsHi: "घुलनशील जिंक का छिड़काव करें। भुट्टे के विकास की जांच करें। मिट्टी नम रखें।", actionsKn: "ದ್ರವ ಜಿಂಕ್ ಸಿಂಪಡಿಸಿ. ಕಾಯಿ ಬಲಿತಿರುವುದನ್ನು ಪರೀಕ್ಷಿಸಿ. ಮಣ್ಣು ತೇವವಾಗಿರಲಿ." },
      { name: "Harvesting", nameHi: "भुट्टे की कटाई", nameKn: "ಕೊಯ್ಲು ಹಂತ", dayRange: "Day 100 - 120", actions: "Harvest cobs when outer sheaths turn yellow and dry. Sun-dry cobs.", actionsHi: "जब बाहरी छिलका पीला और सूखा हो जाए तब भुट्टे की कटाई करें। भुट्टों को सुखाएं।", actionsKn: "ತೆನೆಯ ಮೇಲಿನ ಸಿಪ್ಪೆ ಹಳದಿಯಾಗಿ ಒಣಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಿ." }
    ],
    fertilizers: {
      basal: "DAP 48 kg/acre + MOP 16 kg/acre + Zinc Sulfate 10 kg/acre basal dose during sowing.",
      basalHi: "बुआई के समय डीएपी 48 किग्रा + एमओपी 16 किग्रा + जिंक सल्फेट 10 किग्रा/एकड़।",
      basalKn: "ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಡಿಎಪಿ ೪೮ ಕೆಜಿ + ಎಂಒಪಿ ೧೬ ಕೆಜಿ + ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ೧೦ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 80 kg/acre split into three applications: 30 DAS (knee-height), 60 DAS (tasseling), and 75 DAS (early grain filling).",
      topDressingHi: "यूरिया 80 किग्रा तीन भागों में: 30 दिन (घुटने की ऊंचाई), 60 दिन (टैसेलिंग) और 75 दिन (दाना भरना) पर।",
      topDressingKn: "ಯೂರಿಯಾ ೮೦ ಕೆಜಿ ಮೂರು ಕಂತುಗಳಲ್ಲಿ: ೩೦ನೇ ದಿನ, ೬೦ನೇ ದಿನ ಮತ್ತು ೭೫ನೇ ದಿನಗಳಲ್ಲಿ.",
      micronutrients: "Zinc Sulfate is critical. Apply Borax 4 kg/acre to avoid seedless tips in maize cobs.",
      micronutrientsHi: "जिंक सल्फेट महत्वपूर्ण है। भुट्टे में दानों के अच्छे विकास के लिए सुहागा (बोरेक्स) 4 किग्रा/एकड़ डालें।",
      micronutrientsKn: "ತೆನೆಗಳಲ್ಲಿ ಕಾಳು ಕಟ್ಟಲು ಬೋರಾಕ್ಸ್ ೪ ಕೆಜಿ/ಎಕರೆ ನೀಡುವುದು ಅತ್ಯಗತ್ಯ."
    },
    water: {
      criticalStage: "Tasseling (male flower) and silking (cob hair) intervals.",
      criticalStageHi: "टैसेलिंग (नर फूल आना) और सिल्किंग (भुट्टे पर बाल आना) के चरण।",
      criticalStageKn: "ಜಲ್ಲೆ (ಗಂಡು ಹೂವು) ಮತ್ತು ರೇಷ್ಮೆ ಸುಳಿ (ತೆನೆ ಕೂದಲು) ಬರುವ ಹಂತ.",
      waterNeed: "500-600 mm across cycle",
      methods: ["Furrow Irrigation", "Drip Line system (highly recommended for high yields)", "Flood Irrigation"],
      methodsHi: ["नाली सिंचाई विधि", "ड्रिप सिंचाई प्रणाली (उच्च उपज के लिए अत्यधिक अनुशंसित)", "बाढ़ विधि"],
      methodsKn: ["ಸಾಲು ನೀರಾವರಿ", "ಹನಿ ನೀರಾವರಿ (ಹೆಚ್ಚಿನ ಇಳುವರಿಗೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ)", "ನೆಲ ನೀರಾವರಿ"]
    },
    diseases: [
      {
        name: "Turcicum Leaf Blight", nameHi: "तुर्सीकम लीफ ब्लाइट", nameKn: "ಎಲೆ ಮುದುಡು ರೋಗ",
        symptoms: "Long, elliptical grayish-green or tan lesions on leaves, resembling cigar shapes.",
        symptomsHi: "पत्तियों पर लंबे, अंडाकार धूसर-हरे या भूरे रंग के धब्बे, जो सिगार के आकार के दिखते हैं।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಉದ್ದನೆಯ ಸಿಗಾರ್ ಆಕಾರದ ಕಂದು ಬಣ್ಣದ ಒಣ ಕಲೆಗಳು ಕಾಣಿಸುವುದು.",
        causes: "Fungal pathogen (Exserohilum turcicum) favored by moderate temperatures and dew.",
        causesHi: "मध्यम तापमान और ओस के कारण फैलने वाला कवक (एक्सरोहिलम तुर्सीकम)।",
        causesKn: "ಮಧ್ಯಮ ತಾಪಮಾನ ಮತ್ತು ಮಂಜಿನ ವಾತಾವರಣದಲ್ಲಿ ಹರಡುವ ಶಿಲೀಂಧ್ರ ಸೋಂಕು.",
        treatment: "Spray Mancozeb (2.5 g/L) or Zineb (2 g/L) at first symptom. Rotate crops with legumes.",
        treatmentHi: "पहला लक्षण दिखने पर मैनकोजेब (2.5 ग्राम/लीटर) का छिड़काव करें। फसल चक्र अपनाएं।",
        treatmentKn: "ರೋಗ ಕಂಡ ತಕ್ಷಣ ಮ್ಯಾಂಕೊಜೆಬ್ (೨.೫ ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ. ದ್ವಿದಳ ಧಾನ್ಯಗಳೊಂದಿಗೆ ಬೆಳೆ ಸರದಿ ಮಾಡಿ.",
        imageKeyword: "leaf_blight"
      }
    ],
    pests: [
      {
        name: "Fall Armyworm", nameHi: "फाल आर्मीवर्म (सैनिक कीट)", nameKn: "ಲದ್ದಿಹುಳು (ಫಾಲ್ ಆರ್ಮಿವರ್ಮ್)",
        symptoms: "Large, ragged holes in leaves, heavy sawdust-like fecal matter in the leaf whorl.",
        symptomsHi: "पत्तियों में बड़े, फटे हुए छेद, पत्ती के चक्र (व्होर्ल) में भूसे जैसे मल का जमा होना।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ದೊಡ್ಡ ರಂಧ್ರಗಳು, ಸುಳಿಯೊಳಗೆ ಗರಗಸದ ಪುಡಿಯಂತಹ ಹಿಕ್ಕೆಗಳು ಕಾಣಿಸುವುದು.",
        damage: "Larvae feed inside whorl, destroying vegetative nodes and boring directly into developing cobs.",
        damageHi: "लार्वा पत्ती के बीच में खाता है, जिससे भुट्टों को सीधा नुकसान पहुंचता है।",
        damageKn: "ಹುಳುಗಳು ಸುಳಿಯೊಳಗೆ ಕುಳಿತು ಎಲೆಗಳನ್ನು ತಿನ್ನುತ್ತವೆ ಮತ್ತು ನೇರವಾಗಿ ತೆನೆಯನ್ನು ಕೊರೆಯುತ್ತವೆ.",
        control: "Apply bio-pesticide Metarhizium anisopliae (5g/L). Spray Spinetoram (0.5 ml/L) in leaf whorls.",
        controlHi: "बायो-कीटनाशक मेटारहिज़ियम का प्रयोग करें। पत्ती के बीच में स्पिनेटोरम (0.5 मिली/लीटर) का छिड़काव करें।",
        controlKn: "ಮೆಟಾರೈಜಿಯಂ ಜೈವಿಕ ಕೀಟನಾಶಕ ಬಳಸಿ. ತೀವ್ರವಾಗಿದ್ದರೆ ಗಿಡದ ಸುಳಿಗೆ ಸ್ಪಿನೆಟೋರಾಮ್ (೦.೫ ಮಿ.ಲೀ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "armyworm"
      }
    ],
    yields: {
      traditional: "10 - 12 q/acre (unbalanced Urea dumping, severe Fall Armyworm losses)",
      improved: "16 - 18 q/acre (certified hybrid seeds, basic NPK splits)",
      optimized: "20 - 24 q/acre (FertiOpt cost-balanced NPK splits, whorl-directed pest control, cob-stage watering)"
    },
    harvest: {
      when: "Harvest when cob sheaths dry and turn papery, and grain moisture is below 20%. Grains show a black layer at the base.",
      whenHi: "जब भुट्टे का बाहरी छिलका सूखकर कागज जैसा हो जाए और दाने की नमी 20% से कम हो।",
      whenKn: "ತೆನೆಯ ಮೇಲಿನ ಸಿಪ್ಪೆ ಒಣಗಿ ಕಾಗದದಂತಾದಾಗ ಮತ್ತು ಧಾನ್ಯದ ತೇವಾಂಶ ಶೇ ೨೦ ಕ್ಕಿಂತ ಕಡಿಮೆಯಾದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "De-husk the cobs manually or using mechanical de-huskers. Sun-dry cobs on clean platforms to reduce kernel moisture.",
      howHi: "हाथ से या यांत्रिक डी-हस्कर का उपयोग करके भुट्टों को छीलें। नमी कम करने के लिए भुट्टों को धूप में सुखाएं।",
      howKn: "ತೆನೆಗಳನ್ನು ಕೈಯಿಂದ ಅಥವಾ ಯಂತ್ರದಿಂದ ಬಿಡಿಸಿ. ಧಾನ್ಯದ ತೇವಾಂಶ ತಗ್ಗಿಸಲು ಬಿಸಿಲಿನಲ್ಲಿ ಚೆನ್ನಾಗಿ ಒಣಗಿಸಿ.",
      storage: "Shell the dried cobs. Dry kernels to 12% moisture. Store in moisture-proof bags to prevent storage rot.",
      storageHi: "सूखे भुट्टों से दाने निकालें। दानों को 12% नमी तक सुखाएं। नमी-रोधी बोरियों में संग्रहित करें।",
      storageKn: "ಒಣಗಿದ ತೆನೆಗಳಿಂದ ಕಾಳುಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ. ಕಾಳುಗಳನ್ನು ಶೇ ೧೨ ರ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ ಜಲನಿರೋಧಕ ಚೀಲಗಳಲ್ಲಿ ಶೇಖರಿಸಿ."
    },
    market: {
      demand: "Very High across animal feed manufacturers and starch processing factories in Gadag.",
      demandHi: "गदग में पशु चारा निर्माताओं और स्टार्च प्रसंस्करण कारखानों में बहुत अधिक मांग।",
      demandKn: "ಕೋಳಿ ಸಾಕಾರ ಮತ್ತು ಸ್ಟಾರ್ಚ್ ತಯಾರಿಕಾ ಘಟಕಗಳಿಂದ ನಿರಂತರ ಭಾರಿ ಬೇಡಿಕೆ ಇದೆ.",
      months: "October to December (Peak arrivals; competitive trader pricing)",
      monthsHi: "अक्टूबर से दिसंबर (चरम आवक; प्रतिस्पर्धी व्यापारी मूल्य निर्धारण)",
      monthsKn: "ಅಕ್ಟೋಬರ್‌ನಿಂದ ಡಿಸೆಂಬರ್ ವರೆಗೆ (ಮಾರುಕಟ್ಟೆಗೆ ಗರಿಷ್ಠ ಮೆಕ್ಕೆಜೋಳ ಬರುವ ಅವಧಿ)",
      msp: "₹2,230/quintal for 2025-26 season.",
      profit: "Net profit up to ₹23,500/acre with optimal NPK usage and pest prevention.",
      profitHi: "इष्टतम एनपीके उपयोग और कीट नियंत्रण के साथ ₹23,500/एकड़ तक शुद्ध लाभ।",
      profitKn: "ಸರಿಯಾದ ಪೋಷಕಾಂಶ ಮತ್ತು ಕೀಟ ನಿರ್ವಹಣೆಯಿಂದ ಎಕರೆಗೆ ₹೨೩,೫೦೦ ರಷ್ಟು ನಿವ್ವಳ ಲಾಭ ಗಳಿಸಬಹುದು."
    }
  },
  wheat: {
    id: "wheat",
    name: "Wheat", nameHi: "गेहूं", nameKn: "ಗೋಧಿ",
    tagline: "The premier winter food staple requiring structured irrigation phases.",
    taglineHi: "संरचनात्मक सिंचाई चरणों की आवश्यकता वाली प्रमुख शीतकालीन खाद्य फसल।",
    taglineKn: "ಚಳಿಗಾಲದಲ್ಲಿ ಬೆಳೆಯುವ ಪ್ರಮುಖ ಆಹಾರ ಧಾನ್ಯ ಬೆಳೆ.",
    duration: "120-130 Days", durationHi: "120-130 दिन", durationKn: "120-130 ದಿನಗಳು",
    climate: "Cool weather during vegetative stages (15-22°C), warm dry harvesting",
    climateHi: "वानस्पतिक विकास के दौरान ठंडा मौसम (15-22°C), कटाई के समय गर्म और शुष्क",
    climateKn: "ಬೆಳೆಯುವಾಗ ತಂಪಾದ ಹವಾಮಾನ (೧೫-೨೨°C), ಕಟಾವಿನ ಹಂತದಲ್ಲಿ ಒಣ ಬಿಸಿಲು",
    soil: "Well-drained clay loams or deep silt loams",
    soilHi: "अच्छी जल निकासी वाली चिकनी दोमट या गहरी जलोढ़ मिट्टी",
    soilKn: "ಉತ್ತಮ ನೀರು ಬಸಿಯುವ ಕಪ್ಪು ಜೇಡಿಮಣ್ಣು (pH ೬.೦ - ೭.೫)",
    demand: "High (Food processing, flour mills, MSP guaranteed)",
    demandHi: "उच्च (खाद्य प्रसंस्करण, आटा मिलें, एमएसपी द्वारा समर्थित)",
    demandKn: "ಹೆಚ್ಚು (ಹಿಟ್ಟಿನ ಗಿರಣಿಗಳು ಮತ್ತು ಆಹಾರ ಉತ್ಪನ್ನಗಳ ತಯಾರಿಕೆಗೆ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Field Preparation", nameHi: "खेत की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 10", actions: "Plough to fine tilth. Spread 2.5 tonnes/acre compost. Soil moisture must be adequate.", actionsHi: "मिट्टी को बारीक बनाने के लिए जुताई करें। 2.5 टन जैविक खाद फैलाएं। पर्याप्त नमी रखें।", actionsKn: "ಮಣ್ಣು ಹದವಾಗುವವರೆಗೆ ಉಳುಮೆ ಮಾಡಿ. ಎಕರೆಗೆ ೨.೫ ಟನ್ ಸಾವಯವ ಗೊಬ್ಬರ ಹರಡಿ." },
      { name: "Sowing", nameHi: "बीज बुआई", nameKn: "ಬಿತ್ತನೆ ಹಂತ", dayRange: "Day 10 - 20", actions: "Sow at 4-5cm depth. Row spacing 22.5cm. Seed treatment with Carbendazim.", actionsHi: "4-5 सेमी गहराई पर बोएं। कतार की दूरी 22.5 सेमी रखें। बीज का कवकनाशी से उपचार करें।", actionsKn: "೪-೫ ಸೆಂ.ಮೀ ಆಳಕ್ಕೆ ಬಿತ್ತಿ. ಸಾಲುಗಳ ನಡುವಿನ ಅಂತರ ೨೨.೫ ಸೆಂ.ಮೀ ಇರಲಿ. ಬೀಜೋಪಚಾರ ಮಾಡಿ." },
      { name: "CRI Stage Watering", nameHi: "शुरुआती जड़ विकास (CRI)", nameKn: "ಬೇರು ಚಿಗುರುವ ಹಂತ (CRI)", dayRange: "Day 20 - 35", actions: "Crown Root Initiation (CRI) stage. Critical watering window. Apply first Urea split.", actionsHi: "क्राउन रूट इनिशिएशन (CRI) चरण। महत्वपूर्ण सिंचाई का समय। यूरिया की पहली खुराक दें।", actionsKn: "ಕಿಲಕಿಲ ಬೇರು ಬರುವ ಹಂತ (CRI). ಕಡ್ಡಾಯವಾಗಿ ನೀರು ನೀಡಿ. ಯೂರಿಯಾ ಮೊದಲ ಕಂತು ಒದಗಿಸಿ." },
      { name: "Jointing & Booting", nameHi: "तना विस्तार व बूटिंग", nameKn: "ಕಾಂಡ ಉದ್ದವಾಗುವ ಮತ್ತು ತೆನೆ ಬರುವ ಹಂತ", dayRange: "Day 35 - 70", actions: "Second Urea split side-dressing. Maintain soil moisture. Scout for Yellow Rust.", actionsHi: "यूरिया की दूसरी खुराक दें। मिट्टी की नमी बनाए रखें। पीला रस्ट रोग पर नज़र रखें।", actionsKn: "ಯೂರಿಯಾ ಕೊನೆಯ ಕಂತು ನೀಡಿ. ಮಣ್ಣಿನಲ್ಲಿ ತೇವಾಂಶವಿರಲಿ. ತುಕ್ಕು ರೋಗದ ಬಾಧೆ ತಡೆಯಿರಿ." },
      { name: "Flowering & Milk", nameHi: "फूल आना व दूधिया चरण", nameKn: "ಹೂಬಿಡುವ ಮತ್ತು ಹಾಲು ತುಂಬುವ ಹಂತ", dayRange: "Day 70 - 100", actions: "Ensure water availability. Soluble NPK foliar spray. Keep fields free from weeds.", actionsHi: "पानी की उपलब्धता सुनिश्चित करें। घुलनशील एनपीके का छिड़काव करें। खेत को खरपतवार मुक्त रखें।", actionsKn: "ನೀರಿನ ಕೊರತೆಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ. ದ್ರವ ರೂಪದ ಎನ್‌ಪಿಕೆ ಸಿಂಪಡಿಸಿ." },
      { name: "Dough & Maturity", nameHi: "दाना पकना व कटाई", nameKn: "ಕಾಳು ಗಟ್ಟಿಯಾಗುವ ಮತ್ತು ಕೊಯ್ಲು ಹಂತ", dayRange: "Day 100 - 130", actions: "Stop watering. Grains turn hard. Harvest using sickles or combine harvester.", actionsHi: "सिंचाई बंद कर दें। दाने सख्त हो जाते हैं। दरांती या कंबाइन हार्वेस्टर से कटाई करें।", actionsKn: "ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ. ಕಾಳುಗಳು ಗಟ್ಟಿಯಾದಾಗ ಕೈಯಿಂದ ಅಥವಾ ಕೊಯ್ಲು ಯಂತ್ರದಿಂದ ಕಟಾವು ಮಾಡಿ." }
    ],
    fertilizers: {
      basal: "DAP 40 kg/acre + MOP 16 kg/acre during sowing.",
      basalHi: "बुआई के समय डीएपी 40 किग्रा + एमओपी 16 किग्रा/एकड़।",
      basalKn: "ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಡಿಎಪಿ ೪೦ ಕೆಜಿ + ಎಂಒಪಿ ೧೬ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 48 kg/acre split into two equal applications: at 21 DAS (CRI stage) and 45 DAS (tillering/jointing stage).",
      topDressingHi: "यूरिया 48 किग्रा दो बराबर भागों में: 21 दिन (CRI चरण) और 45 दिन (कल्ला फूटने के समय) पर।",
      topDressingKn: "ಯೂರಿಯಾ ೪೮ ಕೆಜಿ ಎರಡು ಕಂತುಗಳಲ್ಲಿ: ೨೧ನೇ ದಿನ ಮತ್ತು ೪೫ನೇ ದಿನಗಳಲ್ಲಿ.",
      micronutrients: "Iron Sulfate (0.5% concentration) foliar spray if yellowing occurs in alkaline calcareous black soils.",
      micronutrientsHi: "क्षारीय काली मिट्टी में पीलापन होने पर आयरन सल्फेट (0.5% सांद्रता) का छिड़काव करें।",
      micronutrientsKn: "ಕಪ್ಪು ಸವಳು ಮಣ್ಣಿನಲ್ಲಿ ಎಲೆ ಕೆಂಪಾಗುವುದನ್ನು ತಡೆಯಲು ಕಬ್ಬಿಣದ ಸಲ್ಫೇಟ್ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Crown Root Initiation (CRI at 21 DAS), Flowering, and Milking stages.",
      criticalStageHi: "क्राउन रूट इनिशिएशन (21 दिन), फूल आना, और दाने में दूध पड़ने का समय।",
      criticalStageKn: "ಕಿಲಕಿಲ ಬೇರು ಬರುವ ಹಂತ (CRI - ೨೧ನೇ ದಿನ), ಹೂಬಿಡುವ ಮತ್ತು ಹಾಲು ತುಂಬುವ ಹಂತಗಳು.",
      waterNeed: "400-450 mm across cycle",
      methods: ["Check Basin Irrigation", "Sprinkler systems", "Flood Basin (Traditional)"],
      methodsHi: ["चेक बेसिन (क्यारी) सिंचाई विधि", "स्प्रिंकलर प्रणाली", "बाढ़ विधि (पारंपरिक)"],
      methodsKn: ["ಮಡಿ ನೀರಾವರಿ ವಿಧಾನ", "ತುಂತುರು ನೀರಾವರಿ", "ನೆಲ ನೀರಾವರಿ"]
    },
    diseases: [
      {
        name: "Yellow Rust", nameHi: "पीला रस्ट (पीली गेरुआ)", nameKn: "ಹಳದಿ ತುಕ್ಕು ರೋಗ",
        symptoms: "Stripes of bright yellow powdery pustules running parallel along the leaf blades.",
        symptomsHi: "पत्तियों की सतह पर समानांतर चलने वाले चमकीले पीले रंग के पाउडर जैसे धब्बे।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಹಳದಿ ಬಣ್ಣದ ಪುಡಿಯಂತಹ ಉದ್ದನೆಯ ಗೆರೆಗಳು ಕಾಣಿಸಿಕೊಳ್ಳುವುದು.",
        causes: "Air-borne fungal spores (Puccinia striiformis) active during cool, humid winter mornings.",
        causesHi: "ठंडी और नम सर्दियों की सुबह में सक्रिय रहने वाले हवा के माध्यम से फैलने वाले कवक बीजाणु।",
        causesKn: "ಚಳಿಗಾಲದ ತಂಪಾದ ವಾತಾವರಣದಲ್ಲಿ ಗಾಳಿಯ ಮೂಲಕ ಹರಡುವ ಶಿಲೀಂಧ್ರ ಸೋಂಕು (ಪುಕ್ಸಿನಿಯಾ).",
        treatment: "Spray Propiconazole (1 ml/L) or Tebuconazole (1 ml/L) immediately when yellow pustules are noticed.",
        treatmentHi: "पीले धब्बे दिखने पर तुरंत प्रोपिकोनाज़ोल (1 मिली/लीटर) या टेबुकोनाज़ोल का छिड़काव करें।",
        treatmentKn: "ರೋಗ ಕಂಡ ತಕ್ಷಣ ಪ್ರೊಪಿಕೊನಾಜೋಲ್ (೧ ಮಿ.ಲೀ/ಲೀ) ಶಿಲೀಂಧ್ರನಾಶಕ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "yellow_rust"
      }
    ],
    pests: [
      {
        name: "Wheat Aphids", nameHi: "गेहूं के चेपा (माहू)", nameKn: "ಗೋಧಿಯ ಜಿಗಿ ಹುಳು",
        symptoms: "Clusters of tiny green/brown insects sucking sap from tender leaves and developing ears.",
        symptomsHi: "कोमल पत्तियों और बालियों से रस चूसने वाले छोटे हरे/भूरे कीड़ों के झुंड।",
        symptomsKn: "ಎಳೆಯ ಎಲೆಗಳು ಮತ್ತು ತೆನೆಯ ಮೇಲೆ ಸಣ್ಣ ಹಸಿರು/ಕಂದು ಬಣ್ಣದ ಕೀಟಗಳು ಹಿಂಡಾಗಿ ಕುಳಿತು ರಸ ಹೀರುವುದು.",
        damage: "Reduces starch quality, secretes sticky honeydew causing leaf mold, dropping yield weight.",
        damageHi: "स्टार्च की गुणवत्ता को कम करता है, पत्तियों पर काला कवक बनाता है, जिससे उपज का वजन घट जाता है।",
        damageKn: "ಕಾಳಿನ ಗುಣಮಟ್ಟವನ್ನು ಕುಂಠಿತಗೊಳಿಸುತ್ತದೆ ಮತ್ತು ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪು ಜಿಡ್ಡು ಹರಡುತ್ತದೆ.",
        control: "Set up yellow sticky cards. Spray Dimethoate (2 ml/L) for severe infestations.",
        controlHi: "पीले चिपचिपे कार्ड लगाएं। अधिक प्रकोप होने पर डाइमेथोएट (2 मिली/लीटर) का छिड़काव करें।",
        controlKn: "ಹಳದಿ ಕಾರ್ಡ್ ಅಳವಡಿಸಿ. ಕೀಟನಾಶಕ ಡೈಮಿಥೋಯೇಟ್ ಸಿಂಪಡಿಸಿ ನಿಯಂತ್ರಿಸಿ.",
        imageKeyword: "aphids"
      }
    ],
    yields: {
      traditional: "8 - 10 q/acre (skipping critical CRI stage watering, rust outbreaks)",
      improved: "13 - 15 q/acre (timely sowing and basic nitrogen application)",
      optimized: "16 - 19 q/acre (FertiOpt CRI-anchored watering, Propiconazole rust guards, split Urea)"
    },
    harvest: {
      when: "Harvest when grains turn hard, straw becomes golden yellow and dry, and moisture is below 15%.",
      whenHi: "जब दाने सख्त हो जाएं, पुआल सुनहरा पीला और सूखा हो जाए, और नमी 15% से कम हो।",
      whenKn: "ಕಾಳುಗಳು ಗಟ್ಟಿಯಾಗಿ, ಗಿಡ ಚಿನ್ನದ ಹಳದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ಒಣಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Reap using sickles close to the ground, tie into bundles, and dry in field for 2-3 days before mechanical threshing.",
      howHi: "जमीन के करीब दरांती से काटें, बंडल बांधें, और थ्रेशर से मड़ाई करने से पहले 2-3 दिन खेत में सुखाएं।",
      howKn: "ನೆಲಕ್ಕೆ ಹತ್ತಿರವಾಗಿ ಕತ್ತರಿಸಿ, ಕಟ್ಟುಗಳನ್ನು ಕಟ್ಟಿ ೨-೩ ದಿನ ಒಣಗಿಸಿದ ನಂತರ ಒಕ್ಕಣೆ ಯಂತ್ರ ಬಳಸಿ ಕಾಳು ಬೇರ್ಪಡಿಸಿ.",
      storage: "Dry grains to below 12% moisture. Store in galvanized iron bins or clean gunny bags in insect-proof storage.",
      storageHi: "दानों को 12% से कम नमी तक सुखाएं। इसे लोहे के बक्से या साफ जूट की बोरियों में संग्रहित करें।",
      storageKn: "ಧಾನ್ಯವನ್ನು ಶೇ ೧೨ ಕ್ಕಿಂತ ಕಡಿಮೆ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ. ಕೀಟಗಳು ಬರದಂತೆ ಸ್ವಚ್ಛ ಜಿಂಕ್ ಬಿನ್‌ಗಳಲ್ಲಿ ಶೇಖರಿಸಿ."
    },
    market: {
      demand: "High local staple demand; guaranteed central government pool purchase via MSP channels.",
      demandHi: "उच्च स्थानीय मांग; एमएसपी चैनलों के माध्यम से केंद्र सरकार द्वारा खरीद की गारंटी।",
      demandKn: "ಖಾದ್ಯ ಧಾನ್ಯವಾಗಿ ದೇಶಾದ್ಯಂತ ಭಾರಿ ಬೇಡಿಕೆ ಇದೆ, ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆಯ ಖಾತರಿ ಇರುತ್ತದೆ.",
      months: "April to June (Peak rabi arrivals; government procurement centers active)",
      monthsHi: "अप्रैल से जून (चरम रबी आवक; सरकारी खरीद केंद्र सक्रिय रहते हैं)",
      monthsKn: "ಏಪ್ರಿಲ್‌ನಿಂದ ಜೂನ್ ವರೆಗೆ (ಸರ್ಕಾರಿ ಖರೀದಿ ಕೇಂದ್ರಗಳು ಸಕ್ರಿಯವಾಗಿರುವ ಅವಧಿ)",
      msp: "₹2,425/quintal for 2025-26 procurement season.",
      profit: "Net profit up to ₹18,500/acre with coordinated CRI watering and NPK splits.",
      profitHi: "समन्वित सिंचाई और एनपीके खुराक के साथ ₹18,500/एकड़ तक शुद्ध लाभ।",
      profitKn: "ಸರಿಯಾದ ನೀರಾವರಿ ಮತ್ತು ಪೋಷಕಾಂಶಗಳ ನಿರ್ವಹಣೆಯಿಂದ ಎಕರೆಗೆ ₹೧೮,೫೦೦ ರಷ್ಟು ಲಾಭ ಗಳಿಸಬಹುದು."
    }
  },
  turmeric: {
    id: "turmeric",
    name: "Turmeric", nameHi: "हल्दी", nameKn: "ಅರಿಶಿನ",
    tagline: "The high-value spice demanding loose soils and organic compost buffers.",
    taglineHi: "भुरभुरी मिट्टी और जैविक खाद बफर की मांग वाली उच्च मूल्य वाली मसाला फसल।",
    taglineKn: "ಹೆಚ್ಚಿನ ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ಮೃದುವಾದ ಮಣ್ಣು ಬೇಡುವ ಸಾಂಬಾರ ಬೆಳೆ.",
    duration: "240-270 Days", durationHi: "240-270 दिन", durationKn: "240-270 ದಿನಗಳು",
    climate: "Humid climate, temperature range 20-35°C, heavy rainfall/irrigation",
    climateHi: "आर्द्र जलवायु, तापमान सीमा 20-35°C, भारी वर्षा या निरंतर सिंचाई",
    climateKn: "ಆರ್ದ್ರ ಹವಾಮಾನ, ತಾಪಮಾನ ಶ್ರೇಣಿ ೨೦-೩೫°C, ಉತ್ತಮ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆ",
    soil: "Loose sandy loam or alluvial soils, rich in organic matter. Avoid soil compaction.",
    soilHi: "जैविक पदार्थों से भरपूर ढीली रेतीली दोमट या जलोढ़ मिट्टी। मिट्टी के कड़ेपन से बचें।",
    soilKn: "ಸಡಿಲವಾದ ಮರಳು ಮಿಶ್ರಿತ ಜೇಡಿಮಣ್ಣು, ಹ್ಯೂಮಸ್ ಸಮೃದ್ಧವಾಗಿರಬೇಕು (pH ೫.೦ - ೭.೫)",
    demand: "Very High (export markets, medicinal and pharmaceutical processing)",
    demandHi: "अत्यधिक उच्च (निर्यात बाजार, औषधीय और दवा प्रसंस्करण उद्योग)",
    demandKn: "ಬಹಳ ಹೆಚ್ಚು (ರಫ್ತು ಮಾರುಕಟ್ಟೆ, ಔಷಧೀಯ ಮತ್ತು ಮೌಲ್ಯವರ್ಧಿತ ಉತ್ಪನ್ನಗಳಿಗೆ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Land Bedding", nameHi: "बेड तैयार करना", nameKn: "ಭೂಮಿ ಮತ್ತು ಏರುಮಡಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 20", actions: "Create raised beds (120cm wide). Incorporate heavy organic compost (6t/acre) and basal Trichoderma.", actionsHi: "उठी हुई क्यारियां (120 सेमी चौड़ी) बनाएं। 6 टन जैविक खाद और ट्राइकोडर्मा डालें।", actionsKn: "೧೨೦ ಸೆಂ.ಮೀ ಅಗಲದ ಏರುಮಡಿಗಳನ್ನು ತಯಾರಿಸಿ. ಎಕರೆಗೆ ೬ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾ ಸೇರಿಸಿ." },
      { name: "Rhizome Planting", nameHi: "कंद की बुआई", nameKn: "ಗೆಡ್ಡೆ ನಾಟಿ ಹಂತ", dayRange: "Day 20 - 45", actions: "Plant healthy treated seed rhizomes at 5-6cm depth. Spacing 30cm x 15cm. Apply straw mulch.", actionsHi: "5-6 सेमी गहराई पर कंदों को रोपें। दूरी 30 सेमी x 15 सेमी रखें। पुआल से मल्चिंग करें।", actionsKn: "ಗೆಡ್ಡೆಗಳನ್ನು ೫-೬ ಸೆಂ.ಮೀ ಆಳಕ್ಕೆ ನಾಟಿ ಮಾಡಿ. ಸಾಲುಗಳ ನಡುವೆ ೩೦ ಸೆಂ.ಮೀ ಅಂತರವಿರಲಿ. ಕಳೆ ತಡೆಯಲು ಹಸಿರು ಹೊದಿಕೆ ಹಾಕಿ." },
      { name: "Early Vegetative", nameHi: "शुरुआती वानस्पतिक विकास", nameKn: "ಸಸಿ ಹಂತ ಮತ್ತು ಕಳೆ ನಿಯಂತ್ರಣ", dayRange: "Day 45 - 90", actions: "Hand weeding. Apply first Urea split and micro-nutrients foliar spray. Keep bed soil moist.", actionsHi: "हाथ से निराई करें। यूरिया की पहली विभाजित खुराक और सूक्ष्म पोषक तत्वों का छिड़काव करें।", actionsKn: "ಕೈಯಿಂದ ಕಳೆ ತೆಗೆಯಿರಿ. ಯೂರಿಯಾ ಮೊದಲ ಕಂತು ಮತ್ತು ದ್ರವ ಲಘು ಪೋಷಕಾಂಶ ಸಿಂಪಡಿಸಿ." },
      { name: "Rhizome Initiation", nameHi: "कंद बनने की शुरुआत", nameKn: "ಗೆಡ್ಡೆ ಬಿಡುವ ಹಂತ", dayRange: "Day 90 - 150", actions: "Apply second Urea split. Earth up beds to cover expanding rhizomes. Keep soil loose.", actionsHi: "यूरिया की दूसरी खुराक दें। बढ़ते कंदों को ढकने के लिए मिट्टी चढ़ाएं (अर्थिंग अप)।", actionsKn: "ಯೂರಿಯಾ ಎರಡನೇ ಕಂತು ನೀಡಿ. ಗೆಡ್ಡೆಗಳು ಮಣ್ಣಿನ ಹೊರಗೆ ಬರದಂತೆ ಏರುಮಡಿಗಳಿಗೆ ಮಣ್ಣು ಮುಚ್ಚಿ." },
      { name: "Rhizome Expansion", nameHi: "कंद का विकास व फैलाव", nameKn: "ಗೆಡ್ಡೆ ಬಲಿಯುವ ಹಂತ", dayRange: "Day 150 - 210", actions: "Apply heavy MOP split. Ensure soil moisture stability. Scout for Rhizome Rot symptoms.", actionsHi: "एमओपी की बड़ी खुराक डालें। मिट्टी में नमी की स्थिरता सुनिश्चित करें। कंद सड़न पर नज़र रखें।", actionsKn: "ಎಂಒಪಿ ಗೊಬ್ಬರ ನೀಡಿ. ಮಣ್ಣಿನ ತೇವಾಂಶ ಸಮತೋಲನದಲ್ಲಿರಲಿ. ಗೆಡ್ಡೆ ಕೊಳೆ ರೋಗದ ಲಕ್ಷಣ ಪರೀಕ್ಷಿಸಿ." },
      { name: "Maturity & Drying", nameHi: "परिपक्वता व सुखाना", nameKn: "ಪಕ್ವತೆ ಮತ್ತು ಒಣಗುವ ಹಂತ", dayRange: "Day 210 - 260", actions: "Stop watering. Foliage turns yellow and dries down. Uproot rhizomes carefully.", actionsHi: "सिंचाई बंद कर दें। पत्तियां पीली होकर सूख जाती हैं। कंदों को सावधानी से खोदें।", actionsKn: "ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ. ಎಲೆಗಳು ಹಳದಿಯಾಗಿ ಒಣಗಿದಾಗ ಗೆಡ್ಡೆಗಳನ್ನು ಹಾನಿಯಾಗದಂತೆ ಅಗೆದು ತೆಗೆಯಿರಿ." }
    ],
    fertilizers: {
      basal: "FYM 6 tons/acre + DAP 48 kg/acre + MOP 24 kg/acre + Neem Cake 80 kg/acre during raised bed preparation.",
      basalHi: "बेड तैयार करते समय 6 टन जैविक खाद + डीएपी 48 किग्रा + एमओपी 24 किग्रा + नीम खली 80 किग्रा/एकड़।",
      basalKn: "ಏರುಮಡಿ ತಯಾರಿಸುವಾಗ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ೬ ಟನ್ + ಡಿಎಪಿ ೪೮ ಕೆಜಿ + ಎಂಒಪಿ ೨೪ ಕೆಜಿ + ಬೇವಿನ ಹಿಂಡಿ ೮೦ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 60 kg/acre + MOP 40 kg/acre split into three applications: at 45 DAS (early veg), 90 DAS (rhizome initiation), and 130 DAS (peak expansion).",
      topDressingHi: "यूरिया 60 किग्रा + एमओपी 40 किग्रा तीन भागों में: 45 दिन, 90 दिन, और 130 दिन पर।",
      topDressingKn: "ಯೂರಿಯಾ ೬೦ ಕೆಜಿ + ಎಂಒಪಿ ೪೦ ಕೆಜಿ ಮೂರು ಕಂತುಗಳಲ್ಲಿ: ೪೫ನೇ ದಿನ, ೯೦ನೇ ದಿನ ಮತ್ತು ೧೩೦ನೇ ದಿನಗಳಲ್ಲಿ.",
      micronutrients: "Foliar spray of FeSO4 (0.5%) and ZnSO4 (0.5%) at 60 and 90 DAS to prevent nutrient deficiency yellowing.",
      micronutrientsHi: "पोषक तत्वों की कमी से पीलापन रोकने के लिए 60 और 90 दिनों में FeSO4 (0.5%) और ZnSO4 (0.5%) का छिड़काव।",
      micronutrientsKn: "ಎಲೆಗಳು ಹಳದಿಯಾಗುವುದನ್ನು ತಡೆಯಲು ಕಬ್ಬಿಣ ಮತ್ತು ಸತು ದ್ರಾವಣವನ್ನು ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Rhizome initiation (90 DAS) and rapid expansion (150-180 DAS) stages.",
      criticalStageHi: "कंद बनने की शुरुआत (90 दिन) और तेजी से विकास (150-180 दिन) के चरण।",
      criticalStageKn: "ಗೆಡ್ಡೆ ಬಿಡುವ (೯೦ನೇ ದಿನ) ಮತ್ತು ಗೆಡ್ಡೆ ಬೆಳೆಯುವ (೧೫೦-೧೮೦ನೇ ದಿನ) ಹಂತಗಳು.",
      waterNeed: "1200-1500 mm across cycle",
      methods: ["Drip Irrigation (Highly Recommended to prevent soil hardening)", "Furrow Irrigation", "Sprinkler systems"],
      methodsHi: ["टपक सिंचाई (मिट्टी को सख्त होने से रोकने के लिए अत्यधिक अनुशंसित)", "नाली विधि", "स्प्रिंकलर प्रणाली"],
      methodsKn: ["ಹನಿ ನೀರಾವರಿ (ಮಣ್ಣು ಗಟ್ಟಿಯಾಗುವುದನ್ನು ತಡೆಯಲು ಹೆಚ್ಚು ಸೂಕ್ತ)", "ಸಾಲು ನೀರಾವರಿ", "ತುಂತುರು ನೀರಾವರಿ"]
    },
    diseases: [
      {
        name: "Rhizome Rot", nameHi: "राइजोम रॉट (कंद सड़न)", nameKn: "ಗೆಡ್ಡೆ ಕೊಳೆ ರೋಗ",
        symptoms: "Yellowing of leaves starting from margins, collar region of pseudo-stem shows wet rot, rhizomes decay.",
        symptomsHi: "पत्तियों के किनारों से पीलापन शुरू होना, तने के निचले हिस्से में सड़न, कंदों का गलना।",
        symptomsKn: "ಎಲೆಗಳ ಅಂಚು ಹಳದಿಯಾಗುವುದು, ಬುಡದ ಭಾಗ ಕೊಳೆತು ಮೆತ್ತಗಾಗುವುದು, ಗೆಡ್ಡೆಗಳು ಕೊಳೆತು ದುರ್ವಾಸನೆ ಬೀರುವುದು.",
        causes: "Soil-borne oomycete (Pythium aphanidermatum) multiplying under waterlogged, poorly drained beds.",
        causesHi: "मिट्टी जनित रोगजनक (पायथियम) जो जलभराव और खराब जल निकासी वाले बेड में फैलता है।",
        causesKn: "ಮಣ್ಣಿನಲ್ಲಿ ಅತಿಯಾದ ನೀರು ನಿಂತು ಉಂಟಾಗುವ ಪಿಥಿಯಂ ಎಂಬ ಶಿಲೀಂಧ್ರ ಸೋಂಕು.",
        treatment: "Drench beds with Metalaxyl-Mancozeb (2 g/L) or Copper Oxychloride (3 g/L). Dip rhizomes in fungicide before planting.",
        treatmentHi: "बेड पर मेटलैक्सिल-मैनकोजेब (2 ग्राम/लीटर) का छिड़काव करें। बोने से पहले कंदों को कवकनाशी में डुबोएं।",
        treatmentKn: "ಗೆಡ್ಡೆಗಳನ್ನು ನಾಟಿ ಮಾಡುವ ಮುನ್ನ ಶಿಲೀಂಧ್ರನಾಶಕದಲ್ಲಿ ಅದ್ದಿ ನಾಟಿ ಮಾಡಿ. ರೋಗ ಪೀಡಿತ ಬೆಡ್‌ಗಳಿಗೆ ಮೆಟಾಲಾಕ್ಸಿಲ್-ಮ್ಯಾಂಕೊಜೆಬ್ ನೀಡಿ.",
        imageKeyword: "rhizome_rot"
      }
    ],
    pests: [
      {
        name: "Rhizome Scale", nameHi: "हल्दी की शल्क कीट (स्केल कीट)", nameKn: "ಗೆಡ್ಡೆ ಕೊರೆಯುವ ಹುಳು",
        symptoms: "Shriveling and drying of seed rhizomes in storage or field; white, scale-like incrustations on rhizomes.",
        symptomsHi: "भंडारण या खेत में कंदों का सिकुड़ना और सूखना; कंदों पर सफेद पपड़ीदार परत जमना।",
        symptomsKn: "ಗೆಡ್ಡೆಗಳು ಒಣಗಿ ಹೋಗುವುದು, ಗೆಡ್ಡೆಗಳ ಮೇಲೆ ಬಿಳಿ ಬಣ್ಣದ ಹುರುಪಿನಂತಹ ಕೀಟಗಳು ಹರಡುವುದು.",
        damage: "Sucks sap from rhizomes in soil and storage, causing them to dry up and lose germination capacity.",
        damageHi: "मिट्टी और भंडारण में कंदों से रस चूसता है, जिससे वे सूख जाते हैं और अंकुरण क्षमता खो देते है।",
        damageKn: "ಗೆಡ್ಡೆಯಿಂದ ರಸ ಹೀರಿ ಒಣಗುವಂತೆ ಮಾಡುತ್ತದೆ, ಇದರಿಂದ ಮುಂದಿನ ಬಿತ್ತನೆಗೆ ಗೆಡ್ಡೆಗಳು ಯೋಗ್ಯವಾಗಿರುವುದಿಲ್ಲ.",
        control: "Discard infested rhizomes. Dip seed rhizomes in Dimethoate (2 ml/L) before storage or sowing.",
        controlHi: "संक्रमित कंदों को हटा दें। भंडारण या बुआई से पहले कंदों को डाइमेथोएट (2 मिली/लीटर) में डुबोएं।",
        controlKn: "ರೋಗಪೀಡಿತ ಗೆಡ್ಡೆಗಳನ್ನು ನಾಶಪಡಿಸಿ. ಶೇಖರಣೆಗೆ ಮುನ್ನ ಗೆಡ್ಡೆಗಳಿಗೆ ಕೀಟನಾಶಕ ಲೇಪಿಸಿ.",
        imageKeyword: "scale_insect"
      }
    ],
    yields: {
      traditional: "60 - 72 q/acre (wet rhizomes; affected by rhizome rot, poor drainage)",
      improved: "80 - 89 q/acre (raised beds, adequate organic manures)",
      optimized: "100 - 120 q/acre (FertiOpt buffered pH, Metalaxyl root drench, drip watering, organic mulching)"
    },
    harvest: {
      when: "Harvest in 8-9 months when leaves turn completely yellow and dry down. Soil should be dry.",
      whenHi: "8-9 महीनों में कटाई करें जब पत्तियां पूरी तरह से पीली और सूखी हो जाएं। मिट्टी सूखी होनी चाहिए।",
      whenKn: "ನಾಟಿ ಮಾಡಿದ ೮-೯ ತಿಂಗಳುಗಳ ನಂತರ ಎಲೆಗಳು ಪೂರ್ಣವಾಗಿ ಹಳದಿಯಾಗಿ ಒಣಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Dig rhizomes manually using spades or fork diggers. Uproot carefully to avoid cutting rhizomes. Shake off soil thoroughly.",
      howHi: "फावड़े से कंदों को सावधानी से खोदें। कंदों को कटने से बचाने के लिए सावधानी बरतें। मिट्टी अच्छी तरह झाड़ें।",
      howKn: "ಅಗೆಯುವ ಉಪಕರಣ ಬಳಸಿ ಗೆಡ್ಡೆಗಳಿಗೆ ಗಾಯವಾಗದಂತೆ ಅಗೆದು ತೆಗೆಯಿರಿ. ಮಣ್ಣನ್ನು ಕೊಡವಿ ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
      storage: "Dry the lifted rhizomes in shade. Store in covered pits (zero moisture) on dry straw beds to prevent fungal decay.",
      storageHi: "खुदाई के बाद कंदों को छाया में सुखाएं। कवक सड़न को रोकने के लिए सूखी घास के बेड पर बंद गड्ढों में रखें।",
      storageKn: "ಗೆಡ್ಡೆಗಳನ್ನು ನೆರಳಿನಲ್ಲಿ ಒಣಗಿಸಿ. ಶಿಲೀಂಧ್ರ ಕೊಳೆತ ತಡೆಯಲು ಒಣ ಒಣಹುಲ್ಲಿನ ಹಾಸಿಗೆಯ ಮೇಲೆ ಮುಚ್ಚಿದ ಹೊಂಡಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "Very High international and national demand for curcumin-rich turmeric processing.",
      demandHi: "करक्यूमिन-समृद्ध हल्दी प्रसंस्करण के लिए बहुत अधिक राष्ट्रीय और अंतर्राष्ट्रीय मांग।",
      demandKn: "ಕರ್ಕ್ಯುಮಿನ್ ಅಂಶವಿರುವ ಅರಿಶಿನಕ್ಕೆ ರಫ್ತು ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ನಿರಂತರ ಭಾರಿ ಬೇಡಿಕೆ ಇದೆ.",
      months: "February to April (Peak arrivals; competitive export trader pricing)",
      monthsHi: "फरवरी से अप्रैल (चरम आवक; प्रतिस्पर्धी निर्यात व्यापारी मूल्य निर्धारण)",
      monthsKn: "ಫೆಬ್ರವರಿಯಿಂದ ಏಪ್ರಿಲ್ ವರೆಗೆ (ಮಾರುಕಟ್ಟೆಗೆ ಗರಿಷ್ಠ ಅರಿಶಿನ ಬರುವ ಅವಧಿ)",
      msp: "No guaranteed central MSP. Local market rates average ₹12,000 - ₹16,000/quintal.",
      profit: "Net profits up to ₹72,000/acre under optimal disease-free raised bed cultivation.",
      profitHi: "रोगमुक्त बेड खेती के तहत ₹72,000/एकड़ तक शुद्ध लाभ।",
      profitKn: "ರೋಗರಹಿತ ಸುಧಾರಿತ ಕೃಷಿಯಿಂದ ಎಕರೆಗೆ ₹೭೨,೦೦೦ ವರೆಗೆ ನಿವ್ವಳ ಲಾಭ ಗಳಿಸಬಹುದು."
    }
  },
  sugarcane: {
    id: "sugarcane",
    name: "Sugarcane", nameHi: "गन्ना", nameKn: "ಕಬ್ಬು",
    tagline: "The high-water cash crop demanding nitrogen split scheduling.",
    taglineHi: "नाइट्रोजन विभाजन अनुसूची की मांग वाली अत्यधिक पानी वाली नकदी फसल।",
    taglineKn: "ವರ್ಷವಿಡೀ ಬೆಳೆಯುವ ಅತ್ಯಂತ ಹೆಚ್ಚು ನೀರು ಮತ್ತು ಸಾರಜನಕ ಬೇಡುವ ಬೆಳೆ.",
    duration: "300-360 Days", durationHi: "300-360 दिन", durationKn: "300-360 ದಿನಗಳು",
    climate: "Hot and humid climate (20-42°C), high water availability",
    climateHi: "गर्म और आर्द्र जलवायु (20-42°C), प्रचुर मात्रा में पानी की उपलब्धता",
    climateKn: "ಬಿಸಿ ಮತ್ತು ಆರ್ದ್ರ ಹವಾಮಾನ (೨೦-೪೨°C), ನಿರಂತರ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆ",
    soil: "Deep heavy loams or black clay soils with high water holding capacity",
    soilHi: "उच्च जलधारण क्षमता वाली गहरी भारी दोमट या काली मिट्टी",
    soilKn: "ಹೆಚ್ಚು ನೀರು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಆಳವಾದ ಕಪ್ಪು ಜೇಡಿಮಣ್ಣು (pH ೬.೫ - ೭.೫)",
    demand: "High (Sugar factories contracts, jaggery crushers)",
    demandHi: "उच्च (चीनी मिल अनुबंध और गुड़ कारखानों में मांग)",
    demandKn: "ಹೆಚ್ಚು (ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆಗಳ ಕಬ್ಬು ಪೂರೈಕೆ ಒಪ್ಪಂದಗಳಿಗೆ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Trench Furrowing", nameHi: "खेत की तैयारी व नाली", nameKn: "ಸಾಲು ಮತ್ತು ಮಡಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 20", actions: "Open trenches 90-120cm apart. Apply heavy organic manure (8t/acre) and basal DAP.", actionsHi: "90-120 सेमी की दूरी पर नालियां बनाएं। 8 टन जैविक खाद और बुनियादी डीएपी डालें।", actionsKn: "೯೦-೧೨೦ ಸೆಂ.ಮೀ ಅಂತರದಲ್ಲಿ ಸಾಲುಗಳನ್ನು ತೆಗೆಯಿರಿ. ಎಕರೆಗೆ ೮ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹರಡಿ." },
      { name: "Sett Planting", nameHi: "गन्ने के टुकड़ों की बुआई", nameKn: "ಕಬ್ಬಿನ ಜಂಟಿ ನಾಟಿ ಹಂತ", dayRange: "Day 20 - 40", actions: "Use 3-budded setts treated with Trichoderma. Plant in trenches, cover with 5cm soil.", actionsHi: "ट्राइकोडर्मा से उपचारित 3-आंखों वाले सेटों का उपयोग करें। मिट्टी से ढकें।", actionsKn: "೩-ಕಣ್ಣಿನ ಕಬ್ಬಿನ ತುಂಡುಗಳನ್ನು ನಾಟಿ ಮಾಡಿ. ಮಣ್ಣಿನಿಂದ ಮುಚ್ಚಿ ಲಘು ನೀರು ನೀಡಿ." },
      { name: "Early Tillering", nameHi: "कल्ला फूटने का चरण", nameKn: "ಮರಿ ಕಬ್ಬು ಹೊಡೆಯುವ ಹಂತ", dayRange: "Day 40 - 100", actions: "Weeding at 30 and 60 DAS. Apply first Urea split. Light frequent irrigations.", actionsHi: "30 और 60 दिनों में निराई करें। यूरिया की पहली विभाजित खुराक डालें। हल्की सिंचाई दें।", actionsKn: "೩೦ ಮತ್ತು ೬೦ನೇ ದಿನ ಕಳೆ ತೆಗೆಯಿರಿ. ಯೂರಿಯಾ ಮೊದಲ ಕಂತು ಒದಗಿಸಿ." },
      { name: "Grand Growth Phase", nameHi: "तीव्र वानस्पतिक विकास", nameKn: "ಕ್ಷಿಪ್ರ ಬೆಳವಣಿಗೆ ಹಂತ", dayRange: "Day 100 - 250", actions: "Earthing up. Apply second and third Urea splits. Ensure steady drip irrigation.", actionsHi: "मिट्टी चढ़ाएं (अर्थिंग अप)। यूरिया की दूसरी और तीसरी खुराक दें। ड्रिप सिंचाई जारी रखें।", actionsKn: "ಬುಡಕ್ಕೆ ಮಣ್ಣು ಮುಚ್ಚಿ. ಯೂರಿಯಾ ಕೊನೆಯ ಕಂತುಗಳನ್ನು ನೀಡಿ. ಹನಿ ನೀರಾವರಿ ಒದಗಿಸಿ." },
      { name: "Sugar Maturation", nameHi: "शर्करा परिपक्वता (मैच्योरिटी)", nameKn: "ಸಕ್ಕರೆ ಪಕ್ವತೆ ಹಂತ", dayRange: "Day 250 - 300", actions: "Apply final Potassium dose. Wrap and tie canes to prevent lodging. Reduce watering.", actionsHi: "पोटेशियम की अंतिम खुराक दें। गन्ने को गिरने से बचाने के लिए बांधें। सिंचाई कम करें।", actionsKn: "ಕೊನೆಯ ಪೊಟ್ಯಾಶ್ ಗೊಬ್ಬರ ನೀಡಿ. ಕಬ್ಬು ನೆಲಕ್ಕೆ ಬೀಳದಂತೆ ಕಟ್ಟಿ ನಿಲ್ಲಿಸಿ. ನೀರು ಕಡಿಮೆ ಮಾಡಿ." },
      { name: "Harvesting", nameHi: "कटाई व आपूर्ति", nameKn: "ಕೊಯ್ಲು ಹಂತ", dayRange: "Day 300 - 360", actions: "Stop irrigation 15 days prior. Cut canes close to ground level for sugar content.", actionsHi: "15 दिन पहले सिंचाई बंद करें। अधिकतम रस के लिए गन्ने को जमीन के करीब से काटें।", actionsKn: "ಕೊಯ್ಲಿಗೆ ೧೫ ದಿನ ಮುಂಚಿತವಾಗಿ ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ. ಗರಿಷ್ಠ ತೂಕಕ್ಕೆ ನೆಲಮಟ್ಟಕ್ಕೆ ಕತ್ತರಿಸಿ." }
    ],
    fertilizers: {
      basal: "DAP 60 kg/acre + MOP 32 kg/acre + Neem Cake 100 kg/acre basal during setts placing.",
      basalHi: "सेट बोते समय डीएपी 60 किग्रा + एमओपी 32 किग्रा + नीम खली 100 किग्रा/एकड़।",
      basalKn: "ನಾಟಿ ಸಮಯದಲ್ಲಿ ಡಿಎಪಿ ೬೦ ಕೆಜಿ + ಎಂಒಪಿ ೩೨ ಕೆಜಿ + ಬೇವಿನ ಹಿಂಡಿ ೧೦೦ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 120 kg/acre split into four doses: 30 days (tillering), 60 days (active tillering), 90 days (grand growth), and 120 days (jointing).",
      topDressingHi: "यूरिया 120 किग्रा चार भागों में: 30 दिन, 60 दिन, 90 दिन और 120 दिन पर।",
      topDressingKn: "ಯೂರಿಯಾ ೧೨೦ ಕೆಜಿ/ಎಕರೆ ನಾಲ್ಕು ಕಂತುಗಳಲ್ಲಿ: ೩೦, ೬೦, ೯೦ ಮತ್ತು ೧೨೦ನೇ ದಿನಗಳಲ್ಲಿ.",
      micronutrients: "Ferrous Sulfate 10 kg/acre if chlorosis yellowing occurs in alkaline soils. Borax 4 kg/acre.",
      micronutrientsHi: "क्षारीय मिट्टी में पीलापन होने पर फेरस सल्फेट 10 किग्रा। बोरेक्स 4 किग्रा/एकड़।",
      micronutrientsKn: "ಸವಳು ಮಣ್ಣಿಗೆ ಫೆರಸ್ ಸಲ್ಫೇಟ್ ೧೦ ಕೆಜಿ ಮತ್ತು ಬೋರಾಕ್ಸ್ ೪ ಕೆಜಿ/ಎಕರೆ ನೀಡಿ."
    },
    water: {
      criticalStage: "Tillering stage (60-120 days) and active elongation stage (150-240 days).",
      criticalStageHi: "कल्ला फूटने का चरण (60-120 दिन) और तीव्र विकास चरण (150-240 दिन)।",
      criticalStageKn: "ಮರಿ ಕಬ್ಬು ಹೊಡೆಯುವ ಹಂತ ಮತ್ತು ಕಬ್ಬು ಬೆಳೆಯುವ ಮಧ್ಯಂತರ ಹಂತಗಳು.",
      waterNeed: "1500-2500 mm across cycle",
      methods: ["Drip Irrigation (Highly efficient, saves 50% water)", "Furrow Irrigation", "Flood Basin (Traditional, highly wasteful)"],
      methodsHi: ["टपक सिंचाई (अत्यधिक कुशल, 50% पानी की बचत)", "नाली विधि", "बाढ़ विधि (पारंपरिक, अत्यधिक नुकसानदायक)"],
      methodsKn: ["ಹನಿ ನೀರಾವರಿ (ಅತ್ಯಂತ ದಕ್ಷ, ಶೇ ೫೦ ರಷ್ಟು ನೀರನ್ನು ಉಳಿಸುತ್ತದೆ)", "ಸಾಲು ನೀರಾವರಿ", "ನೆಲ ನೀರಾವರಿ (ಹೆಚ್ಚು ನೀರು ವ್ಯಯವಾಗುತ್ತದೆ)"]
    },
    diseases: [
      {
        name: "Red Rot", nameHi: "रेड रॉट (लाल सड़न)", nameKn: "ಕೆಂಪು ಕೊಳೆ ರೋಗ",
        symptoms: "Third or fourth leaf turns yellow and dries; inner split stem shows red tissues with white cross patches.",
        symptomsHi: "तीसरी या चौथी पत्ती पीली होकर सूख जाती है; कटे हुए तने के अंदर सफेद धब्बों के साथ लाल ऊतक दिखते हैं।",
        symptomsKn: "ಮಧ್ಯದ ಎಲೆಗಳು ಒಣಗುತ್ತವೆ, ಕಬ್ಬನ್ನು ಸೀಳಿ ನೋಡಿದಾಗ ಒಳಗಿನ ಭಾಗ ಕೆಂಪಾಗಿ ಬಿಳಿ ಮಚ್ಚೆಗಳು ಕಾಣಿಸುತ್ತವೆ.",
        causes: "Fungal pathogen (Colletotrichum falcatum) carried through infected setts or waterlogged soil.",
        causesHi: "संक्रमित गन्ने के टुकड़ों या जलभराव वाली मिट्टी से फैलने वाला कवक (कोलेटोट्राइकम फाल्केटम)।",
        causesKn: "ರೋಗಪೀಡಿತ ಕಬ್ಬಿನ ತುಂಡುಗಳ ಬಳಕೆಯಿಂದ ಹರಡುವ ಶಿಲೀಂಧ್ರ ಸೋಂಕು.",
        treatment: "Plant healthy certified setts. Spray Carbendazim (1g/L) on cut ends. Avoid waterlogging.",
        treatmentHi: "स्वस्थ प्रमाणित गन्ने का उपयोग करें। कटे हुए सिरों पर कार्बेन्डाजिम का छिड़काव करें। जलभराव से बचें।",
        treatmentKn: "ಆರೋಗ್ಯಕರ ಕಬ್ಬಿನ ಬೀಜ ಬಳಸಿ. ಕಬ್ಬಿನ ತುಂಡುಗಳಿಗೆ ಶಿಲೀಂಧ್ರನಾಶಕ ಲೇಪಿಸಿ. ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.",
        imageKeyword: "red_rot"
      }
    ],
    pests: [
      {
        name: "Early Shoot Borer", nameHi: "अग्र तना छेदक कीट", nameKn: "ಸುಳಿ ಕೊರಕ ಹುಳು",
        symptoms: "Young shoots dry up (dead heart) at 1-3 months, emitting a foul odor when pulled.",
        symptomsHi: "1-3 महीने के पौधों में कोमल शाखाएं सूख जाती हैं (डेड हार्ट), खींचने पर दुर्गंध आती है।",
        symptomsKn: "ಎಳೆಯ ಸುಳಿಗಳು ಒಣಗುತ್ತವೆ, ಸುಳಿಯನ್ನು ಎಳೆದರೆ ಕೊಳೆತ ವಾಸನೆಯೊಂದಿಗೆ ಕೈಗೆ ಬರುತ್ತದೆ.",
        damage: "Larvae bore into stem below ground, killing the growing tip and reducing cane count.",
        damageHi: "लार्वा जमीन के नीचे तने में प्रवेश करता है, जिससे पौधों की संख्या और विकास घट जाता है।",
        damageKn: "ಹುಳುಗಳು ನೆಲದ ಮಟ್ಟಕ್ಕಿಂತ ಕೆಳಗೆ ಕಾಂಡ ಕೊರೆದು ಸುಳಿಯನ್ನು ಒಣಗುವಂತೆ ಮಾಡುತ್ತವೆ.",
        control: "Apply Cartap Hydrochloride (6 kg/acre) or deploy Trichogramma egg parasite cards (2/acre).",
        controlHi: "कार्टाप हाइड्रोक्लोराइड (6 किग्रा) का प्रयोग करें या ट्राइकोग्रामा कार्ड (2/एकड़) लगाएं।",
        controlKn: "ಟ್ರೈಕೋಗ್ರಾಮ ಜೈವಿಕ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ (೨/ಎಕರೆ). ಕೀಟನಾಶಕ ಕಾರ್ಟಾಪ್ ಹೈಡ್ರೋಕ್ಲೋರೈಡ್ (೬ ಕೆಜಿ/ಎಕರೆ) ಬಳಸಿ.",
        imageKeyword: "shoot_borer"
      }
    ],
    yields: {
      traditional: "180 - 220 q/acre (flood irrigation, late planting, red rot affected)",
      improved: "240 - 260 q/acre (adequate NPK splits and certified setts)",
      optimized: "280 - 325 q/acre (FertiOpt drip-aligned NPK schedule, shoot borer traps, metalaxyl setts guard)"
    },
    harvest: {
      when: "Harvest in 10-12 months when the cane breaks easily at nodes and juice Brix reading is 18-20%.",
      whenHi: "10-12 महीनों में कटाई करें जब गन्ना आसानी से टूट जाए और रस का ब्रिक्स रीडिंग 18-20% हो।",
      whenKn: "ನಾಟಿ ಮಾಡಿದ ೧೦-೧೨ ತಿಂಗಳುಗಳ ನಂತರ ಕಬ್ಬು ಹದವಾಗಿ ಬೆಳೆದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Cut canes manually using heavy machetes close to the ground level to extract sugar rich basal nodes. Remove dry leaves.",
      howHi: "अधिकतम शर्करा के लिए दरांती से गन्ने को जमीन के बिल्कुल पास से काटें। सूखी पत्तियां हटा दें।",
      howKn: "ನೆಲಮಟ್ಟಕ್ಕೆ ತಾಗುವಂತೆ ಕತ್ತರಿಸಿ. ಒಣ ಎಲೆಗಳನ್ನು ತೆಗೆದು ಕಾರ್ಖಾನೆಗೆ ಸಾಗಿಸಿ.",
      storage: "Supply cut canes to sugar factories within 24 hours of harvest to prevent post-harvest sugar inversion (loss of weight).",
      storageHi: "वजन और शर्करा की कमी को रोकने के लिए कटाई के 24 घंटे के भीतर गन्ने को चीनी मिलों में भेजें।",
      storageKn: "ಕಟಾವು ಮಾಡಿದ ೨೪ ಗಂಟೆಯೊಳಗೆ ಕಬ್ಬನ್ನು ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆಗೆ ಕಳುಹಿಸಿ, ಇಲ್ಲದಿದ್ದರೆ ತೂಕ ಕಡಿಮೆಯಾಗುತ್ತದೆ."
    },
    market: {
      demand: "High contracted demand from local sugar cooperatives and private factories in Gadag district.",
      demandHi: "गदग जिले में स्थानीय सहकारी और निजी चीनी मिलों से उच्च अनुबंधित मांग।",
      demandKn: "ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆಗಳಿಂದ ನಿರಂತರ ಕರಾರು ಒಪ್ಪಂದದ ಬೇಡಿಕೆ ಇರುತ್ತದೆ.",
      months: "November to March (Peak factory crushing season)",
      monthsHi: "नवंबर से मार्च (चीनी मिलों का मुख्य पेराई सीजन)",
      monthsKn: "ನವೆಂಬರ್‌ನಿಂದ ಮಾರ್ಚ್ ವರೆಗೆ (ಕಾರ್ಖಾನೆಗಳ ಅರೆಯುವ ಅವಧಿ)",
      msp: "FRP (Fair and Remunerative Price) set at ₹3,400/ton for 2025-26 crushing season.",
      profit: "Net returns up to ₹56,000/acre under optimal drip-fertilizer management.",
      profitHi: "इष्टतम ड्रिप-उर्वरक प्रबंधन के तहत ₹56,000/एकड़ तक शुद्ध लाभ।",
      profitKn: "ಹನಿ ನೀರಾವರಿ ಬೇಸಾಯದಿಂದ ಎಕರೆಗೆ ₹೫೬,೦೦೦ ವರೆಗೆ ನಿವ್ವಳ ಲಾಭ ಗಳಿಸಬಹುದು."
    }
  },
  onion: {
    id: "onion",
    name: "Onion", nameHi: "प्याज", nameKn: "ಈರುಳ್ಳಿ",
    tagline: "The short-duration cash bulb crop requiring potassium support.",
    taglineHi: "पोटेशियम सहायता की मांग वाली कम अवधि की कंद वाली फसल।",
    taglineKn: "ಕಡಿಮೆ ಅವಧಿಯಲ್ಲಿ ಗರಿಷ್ಠ ಲಾಭ ನೀಡುವ ಪೊಟ್ಯಾಶ್ ಬೇಡುವ ಬೆಳೆ.",
    duration: "110-120 Days", durationHi: "110-120 दिन", durationKn: "110-120 ದಿನಗಳು",
    climate: "Mild weather during bulb growth, warm dry conditions at maturity",
    climateHi: "कंद विकास के दौरान मध्यम मौसम, परिपक्वता पर गर्म और शुष्क परिस्थितियां",
    climateKn: "ಗೆಡ್ಡೆ ಬೆಳೆಯುವಾಗ ಹದವಾದ ತಾಪಮಾನ, ಕಟಾವಿನ ಹಂತದಲ್ಲಿ ಒಣ ಹವಾಮಾನ",
    soil: "Well-drained sandy loam or loose alluvial soils rich in organic carbon",
    soilHi: "अच्छी जल निकासी वाली रेतीली दोमट या जैविक कार्बन से भरपूर ढीली जलोढ़ मिट्टी",
    soilKn: "ಉತ್ತಮ ನೀರು ಬಸಿಯುವ ಮರಳು ಮಿಶ್ರಿತ ಕೆಂಪು ಮಣ್ಣು (pH ೬.೦ - ೭.೦)",
    demand: "Highly Volatile (driven by national supply gaps)",
    demandHi: "अत्यधिक अस्थिर (राष्ट्रीय आपूर्ति के आधार पर कीमतों में उतार-चढ़ाव)",
    demandKn: "ಅತಿ ಹೆಚ್ಚು ಏರಿಳಿತ ಕಾಣುವ ಬೇಡಿಕೆ (ದೇಶೀಯ ಮಾರುಕಟ್ಟೆ ಕೊರತೆ ಆಧಾರಿತ)",
    stages: [
      { name: "Field Bedding", nameHi: "खेत की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 15", actions: "Plough to loose, fine tilth. Create flat or raised beds. Apply 3.2 tonnes/acre organic compost.", actionsHi: "मिट्टी को भुरभुरा बनाने के लिए जुताई करें। सपाट या उठी क्यारियां बनाएं। जैविक खाद डालें।", actionsKn: "ಮಣ್ಣು ಹದವಾಗುವವರೆಗೆ ಉಳುಮೆ ಮಾಡಿ. ಎಕರೆಗೆ 3.2 ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹರಡಿ." },
      { name: "Transplanting", nameHi: "पौध रोपाई", nameKn: "ನಾಟಿ ಹಂತ", dayRange: "Day 15 - 30", actions: "Transplant 45-day-old seedlings. Spacing: 15cm x 10cm. Apply basal NPK.", actionsHi: "45 दिन पुरानी पौध की रोपाई करें। दूरी 15 सेमी x 10 सेमी रखें। बुनियादी एनपीके डालें।", actionsKn: "೪೫ ದಿನ ಪ್ರಾಯದ ಸಸಿಗಳನ್ನು ನಾಟಿ ಮಾಡಿ. ಸಾಲು ೧೫ ಸೆಂ.ಮೀ, ಗಿಡ ೧೦ ಸೆಂ.ಮೀ ಅಂತರವಿರಲಿ." },
      { name: "Early Vegetative", nameHi: "शुरुआती विकास", nameKn: "ಸಸಿ ಬೆಳವಣಿಗೆ ಹಂತ", dayRange: "Day 30 - 50", actions: "Weeding at 25 DAS. Apply first Urea split side-dressing. Control early thrips vectors.", actionsHi: "25 दिन पर निराई करें। यूरिया की पहली विभाजित खुराक डालें। थ्रिप्स पर नियंत्रण रखें।", actionsKn: "ನಾಟಿ ಮಾಡಿದ ೨೫ನೇ ದಿನ ಕಳೆ ತೆಗೆಯಿರಿ. ಯೂರಿಯಾ ಮೊದಲ ಕಂತು ನೀಡಿ." },
      { name: "Bulb Initiation", nameHi: "कंद बनने की शुरुआत", nameKn: "ಗೆಡ್ಡೆ ಬಿಡುವ ಹಂತ", dayRange: "Day 50 - 75", actions: "Apply second Urea split + high Potassium split. Maintain steady moisture.", actionsHi: "यूरिया की दूसरी खुराक + उच्च पोटेशियम डालें। मिट्टी में समान नमी बनाए रखें।", actionsKn: "ಯೂರಿಯಾ ಮತ್ತು ಪೊಟ್ಯಾಸಿಯಮ್ ಎರಡನೇ ಕಂತು ನೀಡಿ. ತೇವಾಂಶ ಸಮತೋಲನದಲ್ಲಿರಲಿ." },
      { name: "Bulb Development", nameHi: "कंद का विकास", nameKn: "ಗೆಡ್ಡೆ ಬೆಳೆಯುವ ಹಂತ", dayRange: "Day 75 - 100", actions: "Ensure regular light watering. Monitor for Purple Blotch spots. Keep soil soft.", actionsHi: "नियमित हल्की सिंचाई करें। पर्पल ब्लॉच रोग की निगरानी करें। मिट्टी को नरम रखें।", actionsKn: "ನಿಯಮಿತ ಲಘು ನೀರಾವರಿ ಒದಗಿಸಿ. ನೇರಳೆ ಕಲೆ ರೋಗ ತಡೆಯಿರಿ." },
      { name: "Maturity & Harvesting", nameHi: "परिपक्वता व खुदाई", nameKn: "ಪಕ್ವತೆ ಮತ್ತು ಕೊಯ್ಲು", dayRange: "Day 100 - 120", actions: "Stop watering. When 50% of tops fall over (neck break), harvest bulbs.", actionsHi: "सिंचाई बंद कर दें। जब 50% पत्तियां नीचे गिर जाएं (नेक ब्रेक), तो प्याज निकाल लें।", actionsKn: "ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ. ಶೇ ೫೦ ರಷ್ಟು ಗಿಡಗಳ ಕುತ್ತಿಗೆ ಮುರಿದು ಬಿದ್ದಾಗ ಈರುಳ್ಳಿಯನ್ನು ಅಗೆದು ತೆಗೆಯಿರಿ." }
    ],
    fertilizers: {
      basal: "DAP 40 kg/acre + MOP 24 kg/acre + Sulfur 8 kg/acre during transplanting.",
      basalHi: "रोपाई के समय डीएपी 40 किग्रा + एमओपी 24 किग्रा + सल्फर 8 किग्रा/एकड़।",
      basalKn: "ನಾಟಿ ಸಮಯದಲ್ಲಿ ಡಿಎಪಿ 40 ಕೆಜಿ + ಎಂಒಪಿ 24 ಕೆಜಿ + ಸಲ್ಫರ್ 8 ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 40 kg/acre split into two doses: 30 days after transplanting and 60 days after transplanting (bulb initiation stage).",
      topDressingHi: "यूरिया 40 किग्रा/एकड़ दो भागों में: रोपाई के 30 दिन और 60 दिन (कंद बनते समय) पर।",
      topDressingKn: "ಯೂರಿಯಾ 40 ಕೆಜಿ/ಎಕರೆ ಎರಡು ಕಂತುಗಳಲ್ಲಿ: ನಾಟಿ ಮಾಡಿದ 30 ಮತ್ತು 60ನೇ ದಿನಗಳಲ್ಲಿ.",
      micronutrients: "Foliar application of Zinc Sulfate (0.5%) and Borax (0.2%) at 45 DAS to enhance bulb scale weight.",
      micronutrientsHi: "कंद का वजन बढ़ाने के लिए 45 दिन पर जिंक सल्फेट (0.5%) और बोरेक्स (0.2%) का छिड़काव।",
      micronutrientsKn: "ಗೆಡ್ಡೆಯ ತೂಕ ಮತ್ತು ಗುಣಮಟ್ಟ ಹೆಚ್ಚಿಸಲು ಸತು ಮತ್ತು ಬೋರಾಕ್ಸ್ ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Transplanting establishment and bulb development (60-90 days).",
      criticalStageHi: "पौध रोपाई और कंद विकास (60-90 दिन) का चरण।",
      criticalStageKn: "ನಾಟಿ ಮಾಡಿದ ಸಸಿ ಬೇರೂರುವ ಮತ್ತು ಗೆಡ್ಡೆ ಬೆಳೆಯುವ ಹಂತಗಳು.",
      waterNeed: "400-500 mm across cycle",
      methods: ["Drip Irrigation (Recommended to avoid bulb rot)", "Micro-Sprinklers", "Furrow Irrigation"],
      methodsHi: ["टपक सिंचाई (कंद सड़न से बचने के लिए अनुशंसित)", "माइक्रो-स्प्रिंकलर", "नाली विधि"],
      methodsKn: ["ಹನಿ ನೀರಾವರಿ (ಗೆಡ್ಡೆ ಕೊಳೆತ ತಡೆಯಲು ಉತ್ತಮ)", "ತುಂತುರು ನೀರಾವರಿ", "ಸಾಲು ನೀರಾವರಿ"]
    },
    diseases: [
      {
        name: "Purple Blotch", nameHi: "पर्पल ब्लॉच (बैंगनी धब्बा रोग)", nameKn: "ನೇರಳೆ ಮಚ್ಚೆ ರೋಗ",
        symptoms: "Small, white sunken spots on leaves that turn purple with pale yellow borders; leaves break.",
        symptomsHi: "पत्तियों पर छोटे, सफेद धंसे हुए धब्बे जो पीले किनारों के साथ बैंगनी हो जाते हैं; पत्तियां टूट जाती हैं।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಸಣ್ಣ ಬಿಳಿ ಕಲೆಗಳು ಕಾಣಿಸಿಕೊಂಡು ಕ್ರಮೇಣ ನೇರಳೆ ಬಣ್ಣಕ್ಕೆ ತಿರುಗುತ್ತವೆ, ಎಲೆಗಳು ಮುರಿದು ಬೀಳುತ್ತವೆ.",
        causes: "Fungal pathogen (Alternaria porri) multiplying under high humidity (>80%) and rain showers.",
        causesHi: "अत्यधिक आर्द्रता (>80%) और बारिश के दौरान फैलने वाला कवक (अल्टरनेरिया पोरी)।",
        causesKn: "ಹೆಚ್ಚಿನ ತೇವಾಂಶ ಮತ್ತು ಹಠಾತ್ ಮಳೆಯಿಂದ ಹರಡುವ ಶಿಲೀಂಧ್ರ ಸೋಂಕು (ಆಲ್ಟರ್ನೇರಿಯಾ).",
        treatment: "Spray Mancozeb (2.5 g/L) or Tricyclazole (1 g/L) immediately at first spot appearance.",
        treatmentHi: "पहला धब्बा दिखने पर तुरंत मैनकोजेब (2.5 ग्राम/लीटर) या ट्राइसाइक्लाजोल का छिड़काव करें।",
        treatmentKn: "ರೋಗದ ಲಕ್ಷಣ ಕಂಡ ತಕ್ಷಣ ಮ್ಯಾಂಕೊಜೆಬ್ ಅಥವಾ ಪ್ರೊಪಿಕೊನಾಜೋಲ್ ಸಿಂಪಡಿಸಿ ನಿಯಂತ್ರಿಸಿ.",
        imageKeyword: "purple_blotch"
      }
    ],
    pests: [
      {
        name: "Onion Thrips", nameHi: "प्याज के थ्रिप्स", nameKn: "ಈರುಳ್ಳಿ ನುಸಿ ಹುಳು",
        symptoms: "Silvery patches or white streaks on leaves, curling of leaf tips, stunted bulb growth.",
        symptomsHi: "पत्तियों पर चांदी जैसे सफेद धब्बे या लकीरें, पत्तियों के अग्रभाग का मुड़ना, कंद का छोटा रहना।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಬೆಳ್ಳಿ ಬಣ್ಣದ ಮಚ್ಚೆಗಳು ಮತ್ತು ಬಿಳಿ ಗೆರೆಗಳು ಕಾಣಿಸುವುದು, ಎಲೆಗಳ ತುದಿ ಮುದುಡುವುದು.",
        damage: "Tiny insects scrape leaf tissue and suck sap, leading to dry leaves and 20% loss of bulb size.",
        damageHi: "छोटे कीट पत्तियों को खुरच कर रस चूसते हैं, जिससे पत्तियां सूख जाती हैं और कंद का आकार घट जाता है।",
        damageKn: "ಸಣ್ಣ ನುಸಿ ಹುಳುಗಳು ಎಲೆಯನ್ನು ಕೆರೆದು ರಸ ಹೀರುವುದರಿಂದ ಎಲೆಗಳು ಒಣಗಿ ಗೆಡ್ಡೆ ಕಿರಿದಾಗುತ್ತದೆ.",
        control: "Plant barrier crops (maize around fields). Spray Fipronil (1.5 ml/L) or Lambda Cyhalothrin.",
        controlHi: "सुरक्षात्मक फसलें (खेत के चारों ओर मक्का) लगाएं। फिप्रोनिल (1.5 मिली/लीटर) का छिड़काव करें।",
        controlKn: "ಹೊಲದ ಸುತ್ತ ಸಾಲು ಮೆಕ್ಕೆಜೋಳ ಬೆಳೆಯಿರಿ. ಕೀಟನಾಶಕ ಫಿಪ್ರೋನಿಲ್ ಸಿಂಪಡಿಸಿ ನಿಯಂತ್ರಿಸಿ.",
        imageKeyword: "thrips"
      }
    ],
    yields: {
      traditional: "150 - 180 q/ha (traditional flood watering, severe Thrips, bulb rot)",
      improved: "200 - 240 q/ha (raised beds, certified seedlings, adequate NPK)",
      optimized: "250 - 300 q/ha (FertiOpt precision Potassium splits, drip scheduling, thrips spray barriers)"
    },
    harvest: {
      when: "Harvest when 50-70% of plants show neck fall (tops collapse). Harvest during warm, dry weather.",
      whenHi: "जब 50-70% पौधों की गर्दन झुक जाए (पत्तियां गिर जाएं)। गर्म और शुष्क मौसम में खुदाई करें।",
      whenKn: "ಶೇ ೫೦-೭೦ ರಷ್ಟು ಗಿಡಗಳು ನೆಲಕ್ಕೆ ಬಾಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ. ಒಣ ಹವಾಮಾನದಲ್ಲಿ ಈರುಳ್ಳಿಯನ್ನು ಅಗೆಯಿರಿ.",
      how: "Pull bulbs manually. Leave the harvested onions in the field for 3-5 days for curing (windrowing) to dry outer scales.",
      howHi: "हाथ से प्याज निकालें। बाहरी छिलके को सुखाने के लिए प्याज को 3-5 दिन खेत में ही छोड़ दें (क्योरिंग)।",
      howKn: "ಗೆಡ್ಡೆಗಳನ್ನು ಕಿತ್ತು, ಮೇಲಿನ ಸಿಪ್ಪೆ ಒಣಗಲು ಹೊಲದಲ್ಲೇ ೩-೫ ದಿನಗಳ ಕಾಲ ಸಾಲಾಗಿ ಹಾಕಿ ಒಣಗಿಸಿ.",
      storage: "Cut tops leaving 2cm neck. Store cured onions in well-ventilated bamboo racks (chawls) in dry shade. Avoid moisture.",
      storageHi: "पत्तियों को 2 सेमी गर्दन छोड़कर काटें। प्याज को सूखी छाया में हवादार बांस के रैक (चाल) में रखें।",
      storageKn: "ಮೇಲಿನ ಸೊಪ್ಪನ್ನು ೨ ಸೆಂ.ಮೀ ಕುತ್ತಿಗೆ ಬಿಟ್ಟು ಕತ್ತರಿಸಿ. ಒಣಗಿದ ಈರುಳ್ಳಿಯನ್ನು ಗಾಳಿ ಆಡುವ ಗೋದಾಮಿನಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "Highly Volatile national demand; supply deficits trigger high profit spikes.",
      demandHi: "अत्यधिक अस्थिर राष्ट्रीय मांग; आपूर्ति की कमी से कीमतों में भारी तेजी आती है।",
      demandKn: "ಅತಿ ಹೆಚ್ಚು ಏರಿಳಿತ ಕಾಣುವ ಬೇಡಿಕೆ, ದರ ಇದ್ದಾಗ ಭಾರಿ ಲಾಭ ತಂದುಕೊಡುತ್ತದೆ.",
      months: "November to January (Kharif harvest) and April to June (Rabi harvest arrivals)",
      monthsHi: "नवंबर से जनवरी (खरीफ फसल) और अप्रैल से जून (रबी फसल की आवक)",
      monthsKn: "ನವೆಂಬರ್‌ನಿಂದ ಜನವರಿ ಹಾಗೂ ಏಪ್ರಿಲ್‌ನಿಂದ ಜೂನ್ ಅವಧಿಯಲ್ಲಿ (ಕೊಯ್ಲು ಅವಧಿ)",
      msp: "No guaranteed central MSP pool. MANDI prices vary between ₹1,500 - ₹4,500/quintal.",
      profit: "Net profits up to ₹1,20,000/ha under optimal storage and precision NPK schedules.",
      profitHi: "इष्टतम भंडारण और सटीक एनपीके खादों के साथ ₹1,20,000/हेक्टेयर तक शुद्ध लाभ।",
      profitKn: "ಸರಿಯಾದ ಪೋಷಕಾಂಶ ಮತ್ತು ಸಂಗ್ರಹಣೆ ನಿರ್ವಹಣೆಯಿಂದ ಹೆಕ್ಟೇರಿಗೆ ₹೧,೨೦,೦００ ರಷ್ಟು ಲಾಭ ಗಳಿಸಬಹುದು."
    }
  },

  bengal_gram: {
    id: "bengal_gram",
    name: "Bengal Gram / Chickpea", nameHi: "चना (बंगाल चना)", nameKn: "ಕಡಲೆ",
    tagline: "Premier Rabi pulse crop fixing nitrogen and thriving on residual moisture.",
    taglineHi: "नाइट्रोजन फिक्सिंग और अवशिष्ट नमी पर पनपने वाली प्रमुख रबी दलहन फसल।",
    taglineKn: "ಮಣ್ಣಿಗೆ ಸಾರಜನಕ ಒದಗಿಸುವ ಮತ್ತು ತೇವಾಂಶದಲ್ಲಿ ಬೆಳೆಯುವ ಪ್ರಮುಖ ಹಿಂಗಾರು ಬೆಳೆ.",
    duration: "95-110 Days", durationHi: "95-110 दिन", durationKn: "೯೫-೧೧೦ ದಿನಗಳು",
    climate: "Cool and dry season (15-25°C), frost sensitive during flowering",
    climateHi: "ठंडा और शुष्क मौसम (15-25°C), फूल आने के समय पाले के प्रति संवेदनशील",
    climateKn: "ತಂಪಾದ ಒಣ ಹವೆ (೧೫-೨೫°C), ಹೂಬಿಡುವಾಗ ಮಂಜು ಬೀಳಬಾರದು",
    soil: "Deep black soils with good moisture retention capacity (pH 6.5 - 7.5)",
    soilHi: "अच्छी जल धारण क्षमता वाली गहरी काली मिट्टी",
    soilKn: "ಉತ್ತಮ ತೇವಾಂಶ ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಕಪ್ಪು ಎರೆಮಣ್ಣು",
    demand: "High (staple dal and besan processing industries)",
    demandHi: "उच्च (दाल और बेसन प्रसंस्करण उद्योग)",
    demandKn: "ಹೆಚ್ಚು (ಬೇಳೆ ಮತ್ತು ಹಿಟ್ಟಿನ ಗಿರಣಿಗಳಿಗೆ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Land Preparation", nameHi: "भूमि की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 10", actions: "One deep ploughing after Kharif harvest, 2 harrowings. Apply 3 t/acre FYM.", actionsHi: "खरीफ के बाद गहरी जुताई, 2 बार हैरो करें। 3 टन/एकड़ गोबर खाद डालें।", actionsKn: "ಮುಂಗಾರು ಕೊಯ್ಲಿನ ನಂತರ ಆಳ ಉಳುಮೆ, ೩ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ." },
      { name: "Sowing & Inoculation", nameHi: "बुआई व टीका", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಬೀಜೋಪಚಾರ", dayRange: "Day 10 - 25", actions: "Sow Oct 15-Nov 10. Seed rate 25-30 kg/acre. Treat with Rhizobium + Trichoderma.", actionsHi: "15 अक्टूबर-10 नवंबर तक बोएं। बीज दर 25-30 किग्रा/एकड़। राइजोबियम से उपचार करें।", actionsKn: "ಅಕ್ಟೋಬರ್ ೧೫-ನವೆಂಬರ್ ೧೦ ರೊಳಗೆ ಬಿತ್ತಿ. ರೈಜೋಬಿಯಂ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾದಿಂದ ಬೀಜೋಪಚಾರ ಮಾಡಿ." },
      { name: "Vegetative & Nipping", nameHi: "वानस्पतिक व निप्पिंग", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ ಮತ್ತು ತುದಿಕಿಳ್ಳುವುದು", dayRange: "Day 25 - 50", actions: "Nip top branches at 35-40 DAS to induce lateral branching. Hand weeding.", actionsHi: "शाखाएं बढ़ाने के लिए 35-40 दिनों पर ऊपरी सिरा काटें (निप्पिंग)। निराई करें।", actionsKn: "ಕವಲುಗಳು ಹೆಚ್ಚಲು ೩೫-೪೦ ದಿನಗಳಲ್ಲಿ ಗಿಡದ ತುದಿ ಚಿವುಟಿ. ಕಳೆ ತೆಗೆಯಿರಿ." },
      { name: "Pod Formation & Fill", nameHi: "फली बनना व दाना भरना", nameKn: "ಕಾಯಿ ಕಟ್ಟುವುದು ಮತ್ತು ಕಾಳು ತುಂಬುವುದು", dayRange: "Day 50 - 80", actions: "Spray 2% Urea or 19:19:19 foliar spray. Scout for Helicoverpa pod borer.", actionsHi: "2% यूरिया या 19:19:19 का छिड़काव। फली छेदक कीट पर नज़र रखें।", actionsKn: "ಶೇ ೨ ರ ಯೂರಿಯಾ ಸಿಂಪಡಿಸಿ. ಕಾಯಿ ಕೊರಕ ಹುಳು ನಿಯಂತ್ರಿಸಿ." },
      { name: "Maturity & Harvest", nameHi: "परिपक्वता व कटाई", nameKn: "ಪಕ್ವತೆ ಮತ್ತು ಕೊಯ್ಲು", dayRange: "Day 80 - 105", actions: "Harvest when leaves turn straw-yellow and pods rattle. Sun dry.", actionsHi: "पत्तियां पीली पड़ने और फली में आवाज आने पर कटाई करें। धूप में सुखाएं।", actionsKn: "ಎಲೆಗಳು ಹಳದಿಯಾಗಿ ಕಾಯಿಯಲ್ಲಿ ಕಾಳು ಸದ್ದು ಮಾಡುವಾಗ ಕೊಯ್ಲು ಮಾಡಿ ಒಣಗಿಸಿ." }
    ],
    fertilizers: {
      basal: "DAP 35 kg/acre + MOP 15 kg/acre + Zinc Sulfate 5 kg/acre as basal dose.",
      basalHi: "डीएपी 35 किग्रा + एमओपी 15 किग्रा + जिंक सल्फेट 5 किग्रा/एकड़ आधार खुराक।",
      basalKn: "ಡಿಎಪಿ ೩೫ ಕೆಜಿ + ಎಂಒಪಿ ೧೫ ಕೆಜಿ + ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ೫ ಕೆಜಿ/ಎಕರೆ ಬಿತ್ತನೆ ಗೊಬ್ಬರವಾಗಿ ನೀಡಿ.",
      topDressing: "Pulses fix their own nitrogen; foliar 2% Urea at flowering enhances pod fill.",
      topDressingHi: "दलहन नाइट्रोजन स्वयं बनाता है; फूल आने पर 2% यूरिया का छिड़काव करें।",
      topDressingKn: "ಕಡಲೆ ತಾನೇ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಿಸುತ್ತದೆ; ಹೂಬಿಡುವಾಗ ಶೇ ೨ ರ ಯೂರಿಯಾ ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ.",
      micronutrients: "Rhizobium (500g/acre seed) + PSB (500g/acre). Spray 0.5% FeSO4 if chlorosis appears.",
      micronutrientsHi: "राइजोबियम + पीएसबी जैव उर्वरक। पीलापन होने पर 0.5% FeSO4 स्प्रे करें।",
      micronutrientsKn: "ರೈಜೋಬಿಯಂ ಮತ್ತು ಪಿಎಸ್‌ಬಿ ಜೈವಿಕ ಗೊಬ್ಬರ. ಎಲೆ ಹಳದಿಯಾದರೆ ೦.೫% ಫೆರಸ್ ಸಲ್ಫೇಟ್ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Pre-flowering (35-45 DAS) and pod development (65-75 DAS).",
      criticalStageHi: "फूल आने से पहले (35-45 दिन) और फली विकास (65-75 दिन)।",
      criticalStageKn: "ಹೂ ಬಿಡುವ ಮುನ್ನ (೩೫-೪೫ ದಿನ) ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವ ಹಂತ (೬೫-೭೫ ದಿನ).",
      waterNeed: "250-350 mm (Extremely drought hardy)",
      methods: ["Protective Sprinkler Irrigation (1-2 irrigations)", "Furrow Irrigation", "Rainfed Residual Moisture"],
      methodsHi: ["सुरक्षात्मक स्प्रिंकलर सिंचाई (1-2 बार)", "नाली सिंचाई", "बारानी अवशिष्ट नमी"],
      methodsKn: ["ತುಂತುರು ನೀರಾವರಿ (೧-೨ ಸಲ)", "ಸಾಲು ನೀರಾವರಿ", "ಹಿಂಗಾರು ಮಣ್ಣಿನ ತೇವಾಂಶ"]
    },
    diseases: [
      {
        name: "Fusarium Wilt", nameHi: "विल्ट (उकठा रोग)", nameKn: "ಕಡಲೆ ಸೊರಗು ರೋಗ",
        symptoms: "Drooping and sudden drying of plants, dark brown xylem vessels.",
        symptomsHi: "पौधों का अचानक मुरझाना और सूखना।",
        symptomsKn: "ಗಿಡಗಳು ಹಠಾತ್ ಒಣಗುವುದು, ಕಾಂಡದ ನರಗಳು ಕಪ್ಪಾಗುವುದು.",
        causes: "Fusarium oxysporum ciceris fungus in soil.",
        causesHi: "मिट्टी में फ्यूजेरियम कवक।",
        causesKn: "ಮಣ್ಣಿನಲ್ಲಿರುವ ಫ್ಯುಸೇರಿಯಂ ಶಿಲೀಂಧ್ರ.",
        treatment: "Seed treatment with Trichoderma viride (4g/kg) + Carboxin (2g/kg). Use resistant varieties JG-11.",
        treatmentHi: "ट्राइकोडर्मा विरिडी से बीजोपचार। प्रतिरोधी किस्म जेजी-11 चुनें।",
        treatmentKn: "ಟ್ರೈಕೋಡರ್ಮಾ ದಿಂದ ಬೀಜೋಪಚಾರ. ಜೆಜಿ-೧೧ ರೋಗ ನಿರೋಧಕ ತಳಿ ಬಳಸಿ.",
        imageKeyword: "wilt"
      },
      {
        name: "Dry Root Rot", nameHi: "सूखी जड़ सड़न", nameKn: "ಬೇರು ಕೊಳೆ ರೋಗ",
        symptoms: "Roots become black, brittle, and shred easily under high temperature.",
        symptomsHi: "जड़ें काली और भंगुर हो जाती हैं।",
        symptomsKn: "ಹೆಚ್ಚು ಉಷ್ಣಾಂಶದಲ್ಲಿ ಬೇರುಗಳು ಕಪ್ಪಾಗಿ ಸುಲಭವಾಗಿ ಪುಡಿಯಾಗುತ್ತವೆ.",
        causes: "Rhizoctonia bataticola under moisture stress.",
        causesHi: "नमी की कमी और उच्च तापमान।",
        causesKn: "ನೀರಿನ ಕೊರತೆ ಮತ್ತು ಬಿಸಿಲ ಧಗೆಯಿಂದ ಬರುವ ಶಿಲೀಂಧ್ರ.",
        treatment: "Avoid water stress during pod filling. Soil application of Trichoderma in FYM.",
        treatmentKn: "ಕಾಯಿ ಕಟ್ಟುವಾಗ ನೀರಿನ ಕೊರತೆಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.",
        treatmentHi: "गोबर खाद के साथ ट्राइकोडर्मा मिलाएं।",
        imageKeyword: "rhizome_rot"
      }
    ],
    pests: [
      {
        name: "Gram Pod Borer", nameHi: "चना फली छेदक (हेलिकोवर्पा)", nameKn: "ಕಡಲೆ ಕಾಯಿ ಕೊರಕ ಹುಳು",
        symptoms: "Circular holes on pods with inner seeds eaten away.",
        symptomsHi: "फलियों में गोल छेद और खाए हुए दाने।",
        symptomsKn: "ಕಾಯಿಗಳಲ್ಲಿ ದುಂಡಗಿನ ರಂಧ್ರಗಳು ಮತ್ತು ಕಾಳು ತಿಂದಿರುವುದು.",
        damage: "Can destroy 30-50% crop yield if left unmonitored.",
        damageHi: "30-50% तक फसल को नुकसान पहुंचा सकता है।",
        damageKn: "ಶೇ ೩೦-೫೦ ರಷ್ಟು ಇಳುವರಿ ನಷ್ಟ ಉಂಟುಮಾಡುತ್ತದೆ.",
        control: "Bird perches (20/acre), Pheromone traps (5/acre), Spray Emamectin Benzoate 5% SG (80g/acre) or Chlorantraniliprole 18.5 SC (60 ml/acre).",
        controlHi: "पक्षी बैठने के खूंटे (20/एकड़), फेरोमोन ट्रैप, इमामेक्टिन बेंजोएट का छिड़काव।",
        controlKn: "ಪಕ್ಷಿ ಕೂರುವ ಕವಲು ಕೋಲುಗಳು (೨೦/ಎಕರೆ), ಲಿಂಗಾಕರ್ಷಕ ಬಲೆಗಳು, ಎಮಾಮೆಕ್ಟಿನ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "bollworm"
      }
    ],
    yields: {
      traditional: "4 - 5 q/acre (rainfed local seeds)",
      improved: "7 - 8 q/acre (JG-11, Annigeri-1 certified seeds)",
      optimized: "10 - 12 q/acre (FertiOpt protective sprinkler + IPM schedules)"
    },
    harvest: {
      when: "Harvest when 85% pods turn brownish-yellow and dry.",
      whenHi: "जब 85% फलियां भूरी-पीली और सूखी हो जाएं।",
      whenKn: "ಶೇ ೮೫ ರಷ್ಟು ಕಾಯಿಗಳು ಹಳದಿ-ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ಒಣಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Cut plants at ground level or pull out in early morning. Thresh after drying.",
      howHi: "सुबह के समय पौधों को काटें या उखाड़ें। सुखाकर थ्रेशिंग करें।",
      howKn: "ಬೆಳಗಿನ ಜಾವ ಗಿಡಗಳನ್ನು ಬುಡ ಸಮೇತ ಕತ್ತರಿಸಿ ಅಥವಾ ಕೀಳಿ. ಕಣದಲ್ಲಿ ಒಣಗಿಸಿ ಒಕ್ಕಣೆ ಮಾಡಿ.",
      storage: "Sun dry grains to 10% moisture. Mix with neem leaf powder or edible oil in airtight containers.",
      storageHi: "10% नमी तक सुखाएं। नीम के पत्तों के साथ सुरक्षित रखें।",
      storageKn: "ಶೇ ೧೦ ರ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ. ಬೇವಿನ ಸೊಪ್ಪಿನ ಪುಡಿ ಬೆರೆಸಿ ಶೇಖರಿಸಿ."
    },
    market: {
      demand: "Extremely High in Gadag, Annigeri, and Hubballi APMC mandis.",
      demandHi: "गदग, अन्निगेरी और हुबली मंडियों में अत्यधिक मांग।",
      demandKn: "ಗದಗ, ಅಣ್ಣಿಗೇರಿ ಮತ್ತು ಹುಬ್ಬಳ್ಳಿ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ.",
      months: "February to April (Peak Rabi arrivals)",
      monthsHi: "फरवरी से अप्रैल (रबी आवक)",
      monthsKn: "ಫೆಬ್ರವರಿ ಯಿಂದ ಏಪ್ರಿಲ್ (ಹಿಂಗಾರು ಆವಕ)",
      msp: "MSP (RMS 2024-25): ₹5,440 / quintal",
      profit: "Net ₹16,000 - ₹28,000 per acre with low input cost.",
      profitHi: "कम लागत के साथ ₹16,000 - ₹28,000 प्रति एकड़ शुद्ध लाभ।",
      profitKn: "ಕಡಿಮೆ ವೆಚ್ಚದಲ್ಲಿ ಎಕರೆಗೆ ₹೧೬,೦೦೦ - ₹೨೮,೦೦೦ ನಿವ್ವಳ ಲಾಭ."
    }
  },

  red_gram: {
    id: "red_gram",
    name: "Red Gram / Pigeonpea", nameHi: "अरहर / तुअर", nameKn: "ತೊಗರಿ",
    tagline: "High-protein pulse crop and excellent intercrop with deep taproots.",
    taglineHi: "उच्च प्रोटीन युक्त दलहन फसल और गहरी जड़ों वाली उत्कृष्ट अंतरफसल।",
    taglineKn: "ಹೆಚ್ಚಿನ ಪ್ರೋಟೀನ್ ನೀಡುವ ಮತ್ತು ಆಳವಾದ ಬೇರು ಬಿಡುವ ಪ್ರಮುಖ ದ್ವಿದಳ ಧಾನ್ಯ ಬೆಳೆ.",
    duration: "150-180 Days", durationHi: "150-180 दिन", durationKn: "೧೫೦-೧೮೦ ದಿನಗಳು",
    climate: "Warm and semi-arid climate (25-35°C), tolerant to drought",
    climateHi: "गर्म और अर्ध-शुष्क जलवायु (25-35°C), सूखे के प्रति सहनशील",
    climateKn: "ಬೆಚ್ಚಗಿನ ಅರೆ-ಶುಷ್ಕ ಹವಾಮಾನ (೨೫-೩೫°C), ಬರ ಸಹಿಷ್ಣು",
    soil: "Well-drained red loams and medium black soils (pH 6.0 - 7.5)",
    soilHi: "अच्छी जल निकासी वाली लाल दोमट और मध्यम काली मिट्टी",
    soilKn: "ಉತ್ತಮ ಬಸಿದುಹೋಗುವ ಕೆಂಪು ಮರಳು ಮಿಶ್ರಿತ ಮತ್ತು ಕಪ್ಪು ಮಣ್ಣು",
    demand: "Very High across dal mills in North Karnataka (Kalaburagi / Gadag)",
    demandHi: "दाल मिलों में अत्यधिक मांग (कलबुर्गी / गदग)",
    demandKn: "ಉತ್ತರ ಕರ್ನಾಟಕದ ಬೇಳೆ ಗಿರಣಿಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ (ಕಲಬುರಗಿ / ಗದಗ)",
    stages: [
      { name: "Field Preparation", nameHi: "खेत की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 15", actions: "Deep ploughing to 25cm. Apply 3 tons FYM/acre + 200 kg gypsum.", actionsHi: "25 सेमी गहरी जुताई। 3 टन गोबर खाद + 200 किग्रा जिप्सम डालें।", actionsKn: "೨೫ ಸೆಂ.ಮೀ ಆಳ ಉಳುಮೆ. ೩ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ + ೨೦೦ ಕೆಜಿ ಜಿಪ್ಸಮ್ ಹಾಕಿ." },
      { name: "Sowing & Spacing", nameHi: "बुआई व दूरी", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಅಂತರ", dayRange: "Day 15 - 30", actions: "Sow June-July. Seed rate 5-6 kg/acre. Spacing 90x30 cm or 120x30 cm. Inoculate Rhizobium.", actionsHi: "जून-जुलाई में बोएं। बीज दर 5-6 किग्रा/एकड़। 90x30 सेमी दूरी। राइजोबियम टीका लगाएं।", actionsKn: "ಜೂನ್-ಜುಲೈ ತಿಂಗಳಲ್ಲಿ ಬಿತ್ತಿ. ಎಕರೆಗೆ ೫-೬ ಕೆಜಿ ಬೀಜ. ೯೦x೩೦ ಸೆಂ.ಮೀ ಅಂತರ. ರೈಜೋಬಿಯಂ ಉಪಚಾರ." },
      { name: "Vegetative Branching", nameHi: "वानस्पतिक शाखाएं", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ ಹಂತ", dayRange: "Day 30 - 75", actions: "Intercultivation at 25 and 45 DAS. Foliar pulse wonder spray.", actionsHi: "25 और 45 दिनों पर निराई-गुड़ाई करें। पल्स वंडर का छिड़काव।", actionsKn: "೨೫ ಮತ್ತು ೪೫ ನೇ ದಿನ ಎಡೆಕುಂಟೆ ಹೊಡೆಯಿರಿ. ಪಲ್ಸ್ ವಂಡರ್ ಸಿಂಪಡಿಸಿ." },
      { name: "Flowering & Podding", nameHi: "फूल व फलियां", nameKn: "ಹೂ ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವಿಕೆ", dayRange: "Day 75 - 130", actions: "Spray 1% KNO3 during peak flowering. Scout for blister beetle & pod borers.", actionsHi: "फूल आते समय 1% KNO3 का छिड़काव। फली छेदक पर नजर रखें।", actionsKn: "ಹೂಬಿಡುವಾಗ ೧% ಪೊಟ್ಯಾಸಿಯಮ್ ನೈಟ್ರೇಟ್ ಸಿಂಪಡಿಸಿ. ಕಾಯಿ ಕೊರಕ ಹುಳು ನಿಯಂತ್ರಿಸಿ." },
      { name: "Harvesting & Threshing", nameHi: "कटाई व गहाई", nameKn: "ಕೊಯ್ಲು ಮತ್ತು ಒಕ್ಕಣೆ", dayRange: "Day 130 - 170", actions: "Harvest when 80-85% pods turn dark brown. Sun dry and thresh.", actionsHi: "जब 80-85% फलियां भूरी हो जाएं तो कटाई करें। सुखाकर थ्रेशिंग करें।", actionsKn: "ಶೇ ೮೦-೮೫ ರಷ್ಟು ಕಾಯಿಗಳು ಬಲಿತು ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ." }
    ],
    fertilizers: {
      basal: "DAP 40 kg/acre + MOP 15 kg/acre + Zinc Sulfate 5 kg/acre as basal dose.",
      basalHi: "डीएपी 40 किग्रा + एमओपी 15 किग्रा + जिंक सल्फेट 5 किग्रा/एकड़।",
      basalKn: "ಡಿಎಪಿ ೪೦ ಕೆಜಿ + ಎಂಒಪಿ ೧೫ ಕೆಜಿ + ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ೫ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Pulse crop fixes nitrogen; apply 2% DAP or pulse wonder foliar spray at flowering.",
      topDressingHi: "फूल आने के समय 2% डीएपी का फोलियर स्प्रे करें।",
      topDressingKn: "ಹೂಬಿಡುವ ಹಂತದಲ್ಲಿ ಶೇ ೨ ರ ಡಿಎಪಿ ಸಿಂಪಡಿಸಿ.",
      micronutrients: "Rhizobium + PSB seed inoculant. Spray 0.2% Borax at flowering to improve pod set.",
      micronutrientsHi: "राइजोबियम + पीएसबी टीका। फूल आने पर 0.2% बोರೆक्स का छिड़काव।",
      micronutrientsKn: "ಬೀಜೋಪಚಾರಕ್ಕೆ ರೈಜೋಬಿಯಂ + ಪಿಎಸ್‌ಬಿ. ಹೂ ಕಚ್ಚಲು ೦.೨% ಬೋರಾಕ್ಸ್ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Flower bud initiation (70-80 DAS) and pod filling (110-125 DAS).",
      criticalStageHi: "फूल की कली बनना (70-80 दिन) और फली भरना (110-125 दिन)।",
      criticalStageKn: "ಹೂ ಮೊಗ್ಗು ಒಡೆಯುವ ಹಂತ (೭೦-೮೦ ದಿನ) ಮತ್ತು ಕಾಳು ತುಂಬುವ ಹಂತ (೧೧೦-೧೨೫ ದಿನ).",
      waterNeed: "350-450 mm (Deep root system extracts moisture from deep subsoil)",
      methods: ["Protective Furrow Irrigation", "Drip Irrigation", "Rainfed"],
      methodsHi: ["सुरक्षात्मक नाली सिंचाई", "टपक सिंचाई", "बारानी"],
      methodsKn: ["ಸಾಲು ನೀರಾವರಿ", "ಹನಿ ನೀರಾವರಿ", "ಮಳೆ ಆಶ್ರಿತ"]
    },
    diseases: [
      {
        name: "Sterility Mosaic Disease", nameHi: "बांझपन मोज़ेक रोग", nameKn: "ಬಂಜೆ ರೋಗ (ಸ್ಟೆರಿಲಿಟಿ ಮೊಸಾಯಿಕ್)",
        symptoms: "Bushy green appearance, severe reduction in leaf size, complete absence of flowers.",
        symptomsHi: "झाड़ीदार रूप, पत्तियों का छोटा होना, फूल न आना।",
        symptomsKn: "ಗಿಡಗಳು ಪೊದೆಯಂತೆ ಬೆಳೆಯುವುದು, ಎಲೆಗಳು ಸಣ್ಣದಾಗುವುದು, ಹೂವು ಬಿಡುವುದಿಲ್ಲ.",
        causes: "Pigeonpea sterility mosaic virus transmitted by eriophyid mites.",
        causesHi: "माइट कीट द्वारा प्रसारित वायरस।",
        causesKn: "ನುಸಿ ಹುಳುಗಳಿಂದ ಹರಡುವ ವೈರಸ್ ರೋಗ.",
        treatment: "Use resistant varieties (TS-3R, BSMR-736). Spray Fenazaquin (1 ml/L) or Wettable Sulfur (3g/L) for mite control.",
        treatmentHi: "प्रतिरोधी किस्में टीएस-3आर चुनें। माइट के लिए सल्फर स्प्रे करें।",
        treatmentKn: "ರೋಗ ನಿರೋಧಕ ತಳಿ ಟಿಎಸ್-೩ಆರ್ ಬಳಸಿ. ನುಸಿ ನಿಯಂತ್ರಣಕ್ಕೆ ಗಂಧಕ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "leaf_curl"
      },
      {
        name: "Fusarium Wilt", nameHi: "तुअर विल्ट", nameKn: "ತೊಗರಿ ಸೊರಗು ರೋಗ",
        symptoms: "Partial or whole plant wilting, purple bands on stems, xylem vessel blackening.",
        symptomsHi: "पौधे का मुरझाना, तने पर बैंगनी धारियां।",
        symptomsKn: "ಗಿಡಗಳು ಒಣಗುವುದು, ಕಾಂಡದ ಮೇಲೆ ನೇರಳೆ ಗೆರೆಗಳು ಕಾಣಿಸುವುದು.",
        causes: "Fusarium udum fungus residing in soil.",
        causesHi: "मिट्टी जनित फ्यूजेरियम उडम कवक।",
        causesKn: "ಮಣ್ಣಿನಲ್ಲಿರುವ ಫ್ಯುಸೇರಿಯಂ ಶಿಲೀಂಧ್ರ.",
        treatment: "Trichoderma seed treatment (4g/kg). Crop rotation with Sorghum/Maize. Use wilt resistant varieties (BSMR-736, GRG-811).",
        treatmentHi: "ट्राइकोडर्मा से बीजोपचार। ज्वार के साथ फसल चक्र।",
        treatmentKn: "ಟ್ರೈಕೋಡರ್ಮಾ ಬೀಜೋಪಚಾರ. ಜೋಳ ಅಥವಾ ಮೆಕ್ಕೆಜೋಳದೊಂದಿಗೆ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ.",
        imageKeyword: "wilt"
      }
    ],
    pests: [
      {
        name: "Pod Borer & Blister Beetle", nameHi: "फली छेदक व ब्लिस्टर बीटल", nameKn: "ಕಾಯಿ ಕೊರಕ ಮತ್ತು ಹೂ ತಿನ್ನುವ ದುಂಬಿ",
        symptoms: "Flowers eaten by black/red beetles; pods with entrance holes and chewed seeds.",
        symptomsHi: "फूलों को कीड़ों द्वारा खाना; फलियों में छेद।",
        symptomsKn: "ಹೂವುಗಳನ್ನು ಕೀಟಗಳು ತಿನ್ನುವುದು; ಕಾಯಿಗಳಲ್ಲಿ ರಂಧ್ರಗಳು.",
        damage: "Severe flower drop and hollow pods.",
        damageHi: "भारी फूल गिरना और खोखली फलियां।",
        damageKn: "ಹೂವು ಉದುರುವುದು ಮತ್ತು ಕಾಯಿಯ ಕಾಳು ನಷ್ಟವಾಗುವುದು.",
        control: "Manual collection of beetles in morning. Spray Chlorantraniliprole 18.5 SC (60 ml/acre) or Flubendiamide (50 ml/acre).",
        controlHi: "सुबह कीटों को इकट्ठा करें। क्लोरेंट्रानिलीप्रोल का छिड़काव।",
        controlKn: "ಬೆಳಿಗ್ಗೆ ದುಂಬಿಗಳನ್ನು ಆರಿಸಿ ನಾಶಪಡಿಸಿ. ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "bollworm"
      }
    ],
    yields: {
      traditional: "4 - 5 q/acre (local rainfed varieties)",
      improved: "7 - 8 q/acre (TS-3R, BSMR-736 improved varieties)",
      optimized: "10 - 12 q/acre (FertiOpt precision spacing + drip fertigation)"
    },
    harvest: {
      when: "Harvest when 80-85% of pods turn golden brown and dry.",
      whenHi: "जब 80-85% फलियां सुनहरी भूरी और सूखी हो जाएं।",
      whenKn: "ಶೇ ೮೦-೮೫ ರಷ್ಟು ಕಾಯಿಗಳು ಬಂಗಾರದ ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ಒಣಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Cut whole plants at ground level with sickles. Dry in field for 2-3 days before threshing.",
      howHi: "हंसिया से पौधों को जमीन से काटें। 2-3 दिन सुखाकर थ्रेशिंग करें।",
      howKn: "ಕುಡುಗೋಲಿನಿಂದ ನೆಲಮಟ್ಟಕ್ಕೆ ಗಿಡ ಕತ್ತರಿಸಿ. ೨-೩ ದಿನ ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಿ ಬಡಿದು ಕಾಳು ಬೇರ್ಪಡಿಸಿ.",
      storage: "Sun dry to 9-10% moisture. Store in dry gunny bags with neem leaves.",
      storageHi: "9-10% नमी तक सुखाएं। नीम के पत्तों के साथ बोरियों में रखें।",
      storageKn: "ಶೇ ೯-೧೦ ರ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ. ಬೇವಿನ ಸೊಪ್ಪು ಬೆರೆಸಿ ಗೋಣಿಚೀಲಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "Very High in Kalaburagi, Gadag, and Bagalkote dal hubs.",
      demandHi: "कलबुर्गी और गदग दाल केंद्रों में बहुत अधिक मांग।",
      demandKn: "ಕಲಬುರಗಿ ಮತ್ತು ಗದಗ ಬೇಳೆ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ನಿರಂತರ ಭಾರಿ ಬೇಡಿಕೆ.",
      months: "December to February (Kharif pulse peak arrivals)",
      monthsHi: "दिसंबर से फरवरी (पीक आवक)",
      monthsKn: "ಡಿಸೆಂಬರ್ ನಿಂದ ಫೆಬ್ರವರಿ (ಗರಿಷ್ಠ ಆವಕ)",
      msp: "MSP (KMS 2023-24): ₹7,000 / quintal",
      profit: "Net ₹22,000 - ₹38,000 per acre with pulse optimization.",
      profitHi: "दाल अनुकूलन से ₹22,000 - ₹38,000 प्रति एकड़ शुद्ध लाभ।",
      profitKn: "ಉತ್ತಮ ನಿರ್ವಹಣೆಯಿಂದ ಎಕರೆಗೆ ₹೨೨,೦೦೦ - ₹೩೮,೦೦೦ ನಿವ್ವಳ ಲಾಭ."
    }
  },

  green_gram: {
    id: "green_gram",
    name: "Green Gram / Moong", nameHi: "मूंग (हरा चना)", nameKn: "ಹೆಸರು",
    tagline: "Short-duration pulse crop ideal for early Kharif catch cropping.",
    taglineHi: "कम अवधि की दलहन फसल, शुरुआती खरीफ के लिए आदर्श।",
    taglineKn: "ಅಲ್ಪಾವಧಿಯ ಪ್ರಮುಖ ದ್ವಿದಳ ಧಾನ್ಯ ಬೆಳೆ, ಮುಂಗಾರಿನ ಆರಂಭಕ್ಕೆ ಅತ್ಯಂತ ಸೂಕ್ತ.",
    duration: "65-75 Days", durationHi: "65-75 दिन", durationKn: "೬೫-೭೫ ದಿನಗಳು",
    climate: "Warm climate (25-35°C), requires clear sunshine during pod maturity",
    climateHi: "गर्म जलवायु (25-35°C), फली पकने के समय खिली धूप",
    climateKn: "ಬೆಚ್ಚನೆಯ ಹವಾಮಾನ (೨೫-೩೫°C), ಕಾಯಿ ಬಲಿಯುವಾಗ ಬಿಸಿಲಿನ ವಾತಾವರಣ",
    soil: "Well-drained fertile loamy to medium black soils (pH 6.5 - 7.5)",
    soilHi: "अच्छी जल निकासी वाली उपजाऊ दोमट से मध्यम काली मिट्टी",
    soilKn: "ಉತ್ತಮ ಬಸಿದುಹೋಗುವ ಫಲವತ್ತಾದ ಕಪ್ಪು ಮತ್ತು ಮರಳು ಮಿಶ್ರಿತ ಎರೆಮಣ್ಣು",
    demand: "High (high daily consumption and sprout market demand)",
    demandHi: "उच्च (दैनिक खपत और अंकुरित अनाज की मांग)",
    demandKn: "ಹೆಚ್ಚು (ದೈನಂದಿನ ಬಳಕೆ ಮತ್ತು ಮೊಳಕೆ ಕಾಳುಗಳಿಗೆ ನಿರಂತರ ಬೇಡಿಕೆ)",
    stages: [
      { name: "Land Preparation", nameHi: "भूमि की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 10", actions: "Plough once, harrow twice. Apply 2-3 tons/acre FYM.", actionsHi: "एक बार जुताई, दो बार हैरो करें। 2-3 टन गोबर खाद डालें।", actionsKn: "ಒಂದು ಆಳ ಉಳುಮೆ, ೨ ಕುಂಟೆ ಹೊಡೆದು ಹದಗೊಳಿಸಿ. ೨-೩ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ." },
      { name: "Sowing & Seed Treatment", nameHi: "बुआई व बीजोपचार", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಬೀಜೋಪಚಾರ", dayRange: "Day 10 - 20", actions: "Sow June 1st week. Seed rate 6-8 kg/acre. Treat with Rhizobium + Trichoderma.", actionsHi: "जून पहले हफ्ते में बोएं। 6-8 किग्रा/एकड़ बीज। राइजोबियम से उपचार करें।", actionsKn: "ಜೂನ್ ಮೊದಲ ವಾರ ಬಿತ್ತಿ. ಎಕರೆಗೆ ೬-೮ ಕೆಜಿ ಬೀಜ. ರೈಜೋಬಿಯಂ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾ ಬೀಜೋಪಚಾರ." },
      { name: "Vegetative Growth", nameHi: "वानस्पतिक वृद्धि", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ", dayRange: "Day 20 - 40", actions: "One weeding at 20 DAS. Spray 2% DAP or pulse wonder at 30 DAS.", actionsHi: "20 दिन पर निराई। 30 दिन पर 2% डीएपी का छिड़काव करें।", actionsKn: "೨೦ನೇ ದಿನ ಕಳೆ ತೆಗೆಯಿರಿ. ೩೦ನೇ ದಿನ ಶೇ ೨ ರ ಡಿಎಪಿ ಸಿಂಪಡಿಸಿ." },
      { name: "Pod Fill & Maturity", nameHi: "फली भरना व परिपक्वता", nameKn: "ಕಾಯಿ ಬಲಿಯುವುದು ಮತ್ತು ಪಕ್ವತೆ", dayRange: "Day 40 - 65", actions: "Scout for yellow mosaic virus vectors (whitefly). Maintain soil moisture.", actionsHi: "पीला मोज़ेक वायरस की सफेद मक्खी पर नज़र रखें। नमी बनाए रखें।", actionsKn: "ಹಳದಿ ನಂಜು ರೋಗ ಹರಡುವ ಬಿಳಿ ನೊಣ ನಿಯಂತ್ರಿಸಿ. ತೇವಾಂಶ ಕಾಪಾಡಿ." },
      { name: "Harvesting", nameHi: "कटाई", nameKn: "ಕೊಯ್ಲು", dayRange: "Day 65 - 75", actions: "Pick mature black/brown pods in 2-3 pickings or cut whole plants.", actionsHi: "पकी हुई काली/भूरी फलियों को 2-3 बार में तोड़ें या पूरा पौधा काटें।", actionsKn: "ಬಲಿತ ಕಪ್ಪು ಕಾಯಿಗಳನ್ನು ೨-೩ ಬಾರಿ ಬಿಡಿಸಿ ಅಥವಾ ಗಿಡ ಸಮೇತ ಕಟಾವು ಮಾಡಿ." }
    ],
    fertilizers: {
      basal: "DAP 30 kg/acre + MOP 10 kg/acre + Zinc Sulfate 5 kg/acre at sowing.",
      basalHi: "डीएपी 30 किग्रा + एमओपी 10 किग्रा + जिंक सल्फेट 5 किग्रा/एकड़।",
      basalKn: "ಡಿಎಪಿ ೩೦ ಕೆಜಿ + ಎಂಒಪಿ ೧೦ ಕೆಜಿ + ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ೫ ಕೆಜಿ/ಎಕರೆ ಬಿತ್ತನೆ ಗೊಬ್ಬರವಾಗಿ ನೀಡಿ.",
      topDressing: "Foliar spray of 2% DAP or 19:19:19 at flowering (35 DAS).",
      topDressingHi: "फूल आने पर 2% डीएपी या 19:19:19 का फोलियर स्प्रे।",
      topDressingKn: "ಹೂಬಿಡುವಾಗ (೩೫ ದಿನ) ಶೇ ೨ ರ ಡಿಎಪಿ ಸಿಂಪಡಿಸಿ.",
      micronutrients: "Rhizobium + PSB seed inoculant. Spray 0.5% FeSO4 if leaf yellowing occurs.",
      micronutrientsHi: "राइजोबियम टीका। पीलापन होने पर FeSO4 का छिड़काव।",
      micronutrientsKn: "ರೈಜೋಬಿಯಂ ಜೈವಿಕ ಗೊಬ್ಬರ. ಎಲೆ ಹಳದಿಯಾದರೆ ಫೆರಸ್ ಸಲ್ಫೇಟ್ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Flowering (30-35 DAS) and pod filling (45-55 DAS).",
      criticalStageHi: "फूल आना (30-35 दिन) और फली भरना (45-55 दिन)।",
      criticalStageKn: "ಹೂಬಿಡುವ ಹಂತ (೩೦-೩೫ ದಿನ) ಮತ್ತು ಕಾಯಿ ತುಂಬುವ ಹಂತ (೪೫-೫೫ ದಿನ).",
      waterNeed: "250-300 mm (Short duration catch crop)",
      methods: ["Sprinkler Irrigation", "Furrow Irrigation", "Rainfed"],
      methodsHi: ["स्प्रिंकलर सिंचाई", "नाली सिंचाई", "बारानी"],
      methodsKn: ["ತುಂತುರು ನೀರಾವರಿ", "ಸಾಲು ನೀರಾವರಿ", "ಮಳೆ ಆಶ್ರಿತ"]
    },
    diseases: [
      {
        name: "Yellow Mosaic Virus", nameHi: "पीला मोज़ेक वायरस", nameKn: "ಹಳದಿ ನಂಜು ರೋಗ",
        symptoms: "Irregular bright yellow and green patches on leaves; infected plants produce few seeds.",
        symptomsHi: "पत्तियों पर पीले और हरे धब्बे, बहुत कम दाने बनना।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಹಳದಿ ಮತ್ತು ಹಸಿರು ಚುಕ್ಕೆಗಳು, ಕಾಯಿಗಳಲ್ಲಿ ಕಾಳು ಕಟ್ಟದಿರುವುದು.",
        causes: "Mungbean Yellow Mosaic Virus transmitted by Whitefly.",
        causesHi: "सफेद मक्खी द्वारा प्रसारित वायरस।",
        causesKn: "ಬಿಳಿ ನೊಣಗಳಿಂದ ಹರಡುವ ವೈರಸ್ ರೋಗ.",
        treatment: "Grow resistant varieties (DGGV-2, IPM 02-3). Spray Imidacloprid (0.5 ml/L) or Dimethoate (1.7 ml/L) for vector control.",
        treatmentHi: "प्रतिरोधी किस्म डीजीजीवी-2 उगाएं। सफेद मक्खी के लिए इमिडाक्लोप्रिड स्प्रे करें।",
        treatmentKn: "ರೋಗ ನಿರೋಧಕ ತಳಿ ಡಿಜಿಜಿವಿ-೨ ಬೆಳೆಯಿರಿ. ಬಿಳಿ ನೊಣ ನಿಯಂತ್ರಣಕ್ಕೆ ಇಮಿಡಾಕ್ಲೋಪ್ರಿಡ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "leaf_curl"
      },
      {
        name: "Powdery Mildew", nameHi: "चूर्णिल आसिता (पाउडरी मिल्ड्यू)", nameKn: "ಬೂದಿ ರೋಗ",
        symptoms: "White powdery patches on both leaf surfaces, petioles, and pods, turning grayish.",
        symptomsHi: "पत्तियों और फलियों पर सफेद चूर्ण जैसे धब्बे।",
        symptomsKn: "ಎಲೆಗಳು ಮತ್ತು ಕಾಯಿಗಳ ಮೇಲೆ ಬಿಳಿ ಬೂದಿಯಂತಹ ಪುಡಿ ಆವರಿಸುವುದು.",
        causes: "Erysiphe polygoni fungus favored by dry days and cool nights.",
        causesHi: "एरीसिफे पॉलीगोनी कवक।",
        causesKn: "ಒಣ ಹವೆ ಮತ್ತು ತಂಪಾದ ರಾತ್ರಿಗಳಲ್ಲಿ ಹರಡುವ ಶಿಲೀಂಧ್ರ.",
        treatment: "Spray Wettable Sulfur (3g/L) or Hexaconazole (1 ml/L) upon first symptom appearance.",
        treatmentHi: "घुलनशील सल्फर (3 ग्राम/लीटर) या हेक्साकोनाज़ोल का छिड़काव करें।",
        treatmentKn: "ಕರಗುವ ಗಂಧಕ (೩ ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಹೆಕ್ಸಾಕೊನಾಜೋಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "wilt"
      }
    ],
    pests: [
      {
        name: "Pod Borer (Maruca)", nameHi: "चित्तीदार फली छेदक (मारुका)", nameKn: "ಚುಕ್ಕೆ ಕಾಯಿ ಕೊರಕ",
        symptoms: "Webbed flowers and leaves with frass; entry holes on pods.",
        symptomsHi: "फूलों और पत्तियों में जाले, फलियों में छेद।",
        symptomsKn: "ಹೂವು ಮತ್ತು ಎಲೆಗಳನ್ನು ಒಟ್ಟಿಗೆ ಸೇರಿಸಿ ಬಲೆ ಕಟ್ಟುವುದು, ಕಾಯಿಯಲ್ಲಿ ರಂಧ್ರ.",
        damage: "Larvae feed inside flower buds and pods, causing flower drop.",
        damageHi: "लार्वा फूलों और फलियों को खाकर नष्ट करता है।",
        damageKn: "ಮೊಗ್ಗು ಮತ್ತು ಕಾಯಿಯೊಳಗಿನ ಕಾಳು ತಿಂದು ನಷ್ಟ ಮಾಡುತ್ತದೆ.",
        control: "Spray Chlorantraniliprole 18.5 SC (60 ml/acre) or Novaluron (150 ml/acre) at flower bud onset.",
        controlHi: "फूल आने पर क्लोरेंट्रानिलीप्रोल का छिड़काव करें।",
        controlKn: "ಮೊಗ್ಗು ಬರುವಾಗ ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "bollworm"
      }
    ],
    yields: {
      traditional: "3 - 4 q/acre (traditional local seeds)",
      improved: "5 - 6 q/acre (DGGV-2, Shiny Moong certified seeds)",
      optimized: "7 - 9 q/acre (FertiOpt precision management & yellow mosaic control)"
    },
    harvest: {
      when: "Harvest when 85% of pods turn black and dry.",
      whenHi: "जब 85% फलियां काली और सूखी हो जाएं।",
      whenKn: "ಶೇ ೮೫ ರಷ್ಟು ಕಾಯಿಗಳು ಕಪ್ಪಾಗಿ ಒಣಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Hand pick pods or cut whole plants at base in morning. Dry under sun and thresh.",
      howHi: "सुबह फलियां तोड़ें या पौधा काटें। धूप में सुखाकर दाना निकालें।",
      howKn: "ಬೆಳಿಗ್ಗೆ ಕಾಯಿ ಬಿಡಿಸಿ ಅಥವಾ ಗಿಡ ಕತ್ತರಿಸಿ ಒಣಗಿಸಿ ಒಕ್ಕಣೆ ಮಾಡಿ.",
      storage: "Dry grains to 9% moisture. Store in sealed drums with dried neem leaves.",
      storageHi: "9% नमी तक सुखाएं। नीम के पत्तों के साथ रखें।",
      storageKn: "ಶೇ ೯ ರ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ ಬೇವಿನ ಸೊಪ್ಪಿನೊಂದಿಗೆ ಶೇಖರಿಸಿ."
    },
    market: {
      demand: "High in Gadag, Annigeri, and Hubballi markets.",
      demandHi: "गदग, अन्निगेरी और हुबली बाजारों में उच्च मांग।",
      demandKn: "ಗದಗ, ಅಣ್ಣಿಗೇರಿ ಮತ್ತು ಹುಬ್ಬಳ್ಳಿ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ.",
      months: "August to September (Early Kharif arrivals)",
      monthsHi: "अगस्त से सितंबर (शुरुआती खरीफ आवक)",
      monthsKn: "ಆಗಸ್ಟ್ ನಿಂದ ಸೆಪ್ಟೆಂಬರ್ (ಮುಂಗಾರು ಆರಂಭಿಕ ಆವಕ)",
      msp: "MSP (KMS 2023-24): ₹8,558 / quintal",
      profit: "Net ₹15,000 - ₹25,000 per acre within 70 days.",
      profitHi: "70 दिनों में ₹15,000 - ₹25,000 प्रति एकड़ शुद्ध लाभ।",
      profitKn: "೭೦ ದಿನಗಳ ಅಲ್ಪಾವಧಿಯಲ್ಲಿ ಎಕರೆಗೆ ₹೧೫,೦೦೦ - ₹೨೫,೦೦೦ ನಿವ್ವಳ ಲಾಭ."
    }
  },

  black_gram: {
    id: "black_gram",
    name: "Black Gram / Urad", nameHi: "उड़द (काला चना)", nameKn: "ಉದ್ದು",
    tagline: "High-value Kharif pulse rich in phosphoric acid and protein.",
    taglineHi: "फॉस्फोरिक एसिड और प्रोटीन से भरपूर उच्च मूल्य वाली खरीफ दलहन।",
    taglineKn: "ಹೆಚ್ಚಿನ ಪೋಷಕಾಂಶ ಮತ್ತು ಪ್ರೋಟೀನ್ ಹೊಂದಿರುವ ಪ್ರಮುಖ ಮುಂಗಾರು ದ್ವಿದಳ ಧಾನ್ಯ ಬೆಳೆ.",
    duration: "70-80 Days", durationHi: "70-80 दिन", durationKn: "೭೦-೮೦ ದಿನಗಳು",
    climate: "Warm humid climate (25-35°C), sensitive to heavy downpours at maturity",
    climateHi: "गर्म नम जलवायु (25-35°C), पकने के समय भारी बारिश के प्रति संवेदनशील",
    climateKn: "ಆರ್ದ್ರ ಬೆಚ್ಚನೆಯ ಹವಾಮಾನ (೨೫-೩೫°C), ಕೊಯ್ಲಿನ ಸಮಯದಲ್ಲಿ ಮಳೆ ಇರಬಾರದು",
    soil: "Deep, well-drained loamy to black clay soils (pH 6.5 - 7.5)",
    soilHi: "गहरी, अच्छी जल निकासी वाली दोमट से काली मिट्टी",
    soilKn: "ಉತ್ತಮ ಬಸಿದುಹೋಗುವ ಕಪ್ಪು ಎರೆಮಣ್ಣು ಮತ್ತು ಮರಳು ಮಿಶ್ರಿತ ಗೋಡು ಮಣ್ಣು",
    demand: "Very High across South Indian breakfast and papad manufacturing clusters",
    demandHi: "दक्षिण भारतीय नाश्ता और पापड़ उद्योग में बहुत अधिक मांग",
    demandKn: "ದಕ್ಷಿಣ ಭಾರತದ ಉಪಾಹಾರ ಮತ್ತು ಹಪ್ಪಳ ತಯಾರಿಕೆಗೆ ಭಾರಿ ಬೇಡಿಕೆ",
    stages: [
      { name: "Land Preparation", nameHi: "भूमि की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 10", actions: "Fine tilth preparation, broadcast 3 tons/acre FYM.", actionsHi: "महीन जुताई करें, 3 टन/एकड़ गोबर खाद डालें।", actionsKn: "ಉತ್ತಮ ಹದಕ್ಕೆ ಉಳುಮೆ ಮಾಡಿ, ಎಕರೆಗೆ ೩ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ." },
      { name: "Sowing & Inoculation", nameHi: "बुआई व टीका", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಬೀಜೋಪಚಾರ", dayRange: "Day 10 - 20", actions: "Sow June-July. Seed rate 6-8 kg/acre. Treat with Rhizobium + Trichoderma.", actionsHi: "जून-जुलाई में बोएं। 6-8 किग्रा बीज दर। राइजोबियम टीका लगाएं।", actionsKn: "ಜೂನ್-ಜುಲೈ ತಿಂಗಳಲ್ಲಿ ಬಿತ್ತಿ. ಎಕರೆಗೆ ೬-೮ ಕೆಜಿ ಬೀಜ. ರೈಜೋಬಿಯಂ ಉಪಚಾರ." },
      { name: "Vegetative Growth", nameHi: "वानस्पतिक वृद्धि", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ", dayRange: "Day 20 - 45", actions: "Hand weeding at 20 DAS. Spray 2% DAP at 30 DAS.", actionsHi: "20 दिन पर निराई करें। 30 दिन पर 2% डीएपी स्प्रे करें।", actionsKn: "೨೦ನೇ ದಿನ ಕಳೆ ತೆಗೆಯಿರಿ. ೩೦ನೇ ದಿನ ಶೇ ೨ ರ ಡಿಎಪಿ ಸಿಂಪಡಿಸಿ." },
      { name: "Pod Formation", nameHi: "फली बनना", nameKn: "ಕಾಯಿ ಕಟ್ಟುವುದು", dayRange: "Day 45 - 65", actions: "Monitor for sucking pests and powdery mildew. Spray 19:19:19.", actionsHi: "चूसक कीटों और पाउडरी मिल्ड्यू पर नजर रखें। 19:19:19 स्प्रे करें।", actionsKn: "ರಸ ಹೀರುವ ಕೀಟಗಳು ಮತ್ತು ಬೂದಿ ರೋಗ ನಿಯಂತ್ರಿಸಿ." },
      { name: "Harvesting", nameHi: "कटाई", nameKn: "ಕೊಯ್ಲು", dayRange: "Day 65 - 80", actions: "Harvest when pods turn dark brown/black. Sun dry and thresh.", actionsHi: "फलियां काली होने पर कटाई करें। सुखाकर थ्रेशिंग करें।", actionsKn: "ಕಾಯಿಗಳು ಕಪ್ಪಾದಾಗ ಗಿಡ ಸಮೇತ ಕಟಾವು ಮಾಡಿ ಒಣಗಿಸಿ ಒಕ್ಕಣೆ ಮಾಡಿ." }
    ],
    fertilizers: {
      basal: "DAP 30 kg/acre + MOP 10 kg/acre + Zinc Sulfate 5 kg/acre.",
      basalHi: "डीएपी 30 किग्रा + एमओपी 10 किग्रा + जिंक सल्फेट 5 किग्रा/एकड़।",
      basalKn: "ಡಿಎಪಿ ೩೦ ಕೆಜಿ + ಎಂಒಪಿ ೧೦ ಕೆಜಿ + ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ೫ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Foliar spray of 2% Urea or Pulse Wonder at flowering stage.",
      topDressingHi: "फूल आने के समय 2% यूरिया या पल्स वंडर का छिड़काव।",
      topDressingKn: "ಹೂಬಿಡುವಾಗ ಶೇ ೨ ರ ಯೂರಿಯಾ ಸಿಂಪಡಿಸಿ.",
      micronutrients: "Rhizobium + PSB inoculant (500g/acre seed). Spray 0.5% FeSO4 if pale yellow.",
      micronutrientsHi: "राइजोबियम + पीएसबी। पीलापन दिखने पर FeSO4 स्प्रे करें।",
      micronutrientsKn: "ರೈಜೋಬಿಯಂ + ಪಿಎಸ್‌ಬಿ ಜೈವಿಕ ಗೊಬ್ಬರ. ಹಳದಿಯಾದರೆ ಫೆರಸ್ ಸಲ್ಫೇಟ್ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Flowering (35-40 DAS) and pod setting (50-60 DAS).",
      criticalStageHi: "फूल आना (35-40 दिन) और फली बनना (50-60 दिन)।",
      criticalStageKn: "ಹೂಬಿಡುವ ಹಂತ (೩೫-೪೦ ದಿನ) ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವ ಹಂತ (೫೦-೬೦ ದಿನ).",
      waterNeed: "250-320 mm across lifecycle",
      methods: ["Sprinkler Irrigation", "Furrow Irrigation", "Rainfed"],
      methodsHi: ["स्प्रिंकलर सिंचाई", "नाली सिंचाई", "बारानी"],
      methodsKn: ["ತುಂತುರು ನೀರಾವರಿ", "ಸಾಲು ನೀರಾವರಿ", "ಮಳೆ ಆಶ್ರಿತ"]
    },
    diseases: [
      {
        name: "Yellow Mosaic Disease", nameHi: "पीला मोज़ेक रोग", nameKn: "ಹಳದಿ ನಂಜು ರೋಗ",
        symptoms: "Mottled yellow and green leaves, stunted growth, few deformed pods.",
        symptomsHi: "पत्तियों पर पीले-हरे धब्बे, पौधों का बौनापन।",
        symptomsKn: "ಎಲೆಗಳು ಹಳದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ಗಿಡ ಕುಬ್ಜವಾಗುವುದು.",
        causes: "Whitefly transmitted geminivirus.",
        causesHi: "सफेद मक्खी द्वारा फैलाया जाने वाला वायरस।",
        causesKn: "ಬಿಳಿ ನೊಣಗಳಿಂದ ಹರಡುವ ವೈರಸ್.",
        treatment: "Grow resistant varieties (DU-1, LBG-752). Spray Imidacloprid (0.5 ml/L).",
        treatmentHi: "प्रतिरोधी किस्म डीयू-1 चुनें। इमिडाक्लोप्रिड स्प्रे करें।",
        treatmentKn: "ರೋಗ ನಿರೋಧಕ ತಳಿ ಡಿಯು-೧ ಬೆಳೆಯಿರಿ. ಇಮಿಡಾಕ್ಲೋಪ್ರಿಡ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "leaf_curl"
      },
      {
        name: "Cercospora Leaf Spot", nameHi: "सर्कोस्पोरा पत्ती धब्बा", nameKn: "ಸರ್ಕೋಸ್ಪೋರಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
        symptoms: "Circular brown spots with reddish borders on leaves, premature defoliation.",
        symptomsHi: "पत्तियों पर भूरे गोल धब्बे, पत्तियां गिरना।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಕಂದು ಬಣ್ಣದ ದುಂಡನೆಯ ಚುಕ್ಕೆಗಳು, ಎಲೆ ಉದುರುವುದು.",
        causes: "Cercospora canescens fungus favored by high humidity.",
        causesHi: "सर्कोस्पोरा कवक।",
        causesKn: "ಆರ್ದ್ರ ವಾತಾವರಣದಲ್ಲಿ ಹರಡುವ ಶಿಲೀಂಧ್ರ.",
        treatment: "Spray Mancozeb (2.5 g/L) or Carbendazim (1g/L).",
        treatmentHi: "मैनकोजेब (2.5 ग्राम/लीटर) का छिड़काव करें।",
        treatmentKn: "ಮ್ಯಾಂಕೋಜೆಬ್ (೨.೫ ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "boll_rot"
      }
    ],
    pests: [
      {
        name: "Spotted Pod Borer", nameHi: "चित्तीदार फली छेदक", nameKn: "ಚುಕ್ಕೆ ಕಾಯಿ ಕೊರಕ",
        symptoms: "Webbed flower clusters and bored pods with black excreta.",
        symptomsHi: "फूलों के गुच्छों में जाले और फलियों में छेद।",
        symptomsKn: "ಹೂವಿನ ಗೊಂಚಲುಗಳಲ್ಲಿ ಬಲೆ ಮತ್ತು ಕಾಯಿಗಳಲ್ಲಿ ರಂಧ್ರ.",
        damage: "Severe pod damage and grain feeding.",
        damageHi: "फलियों और दानों का भारी नुकसान।",
        damageKn: "ಕಾಯಿ ಮತ್ತು ಕಾಳುಗಳನ್ನು ತಿಂದು ಹಾಳುಮಾಡುತ್ತದೆ.",
        control: "Spray Chlorantraniliprole 18.5 SC (60 ml/acre) or Emamectin Benzoate (80g/acre).",
        controlHi: "क्लोरेंट्रानिलीप्रोल या इमामेक्टिन का छिड़काव करें।",
        controlKn: "ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ ಅಥವಾ ಎಮಾಮೆಕ್ಟಿನ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "bollworm"
      }
    ],
    yields: {
      traditional: "3 - 4 q/acre (local rainfed seeds)",
      improved: "5 - 6 q/acre (DU-1, LBG-752 certified seeds)",
      optimized: "7 - 9 q/acre (FertiOpt precision package)"
    },
    harvest: {
      when: "Harvest when 85% of pods turn dark brown or black.",
      whenHi: "जब 85% फलियां काली हो जाएं।",
      whenKn: "ಶೇ ೮೫ ರಷ್ಟು ಕಾಯಿಗಳು ಕಪ್ಪಾದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Cut whole plants at base in morning. Dry in sun for 2-3 days and thresh.",
      howHi: "सुबह के समय पौधा काटें। सुखाकर थ्रेशिंग करें।",
      howKn: "ಬೆಳಿಗ್ಗೆ ಗಿಡ ಕತ್ತರಿಸಿ ಒಣಗಿಸಿ ಬಡಿದು ಒಕ್ಕಣೆ ಮಾಡಿ.",
      storage: "Sun dry to 9% moisture. Store in dry airtight containers.",
      storageHi: "9% नमी तक सुखाकर सुरक्षित रखें।",
      storageKn: "ಶೇ ೯ ರ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "High across Karnataka and Maharashtra pulse markets.",
      demandHi: "कर्नाटक और महाराष्ट्र की मंडियों में उच्च मांग।",
      demandKn: "ಕರ್ನಾಟಕ ಮತ್ತು ನೆರೆಯ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ನಿರಂತರ ಬೇಡಿಕೆ.",
      months: "September to October (Kharif arrivals)",
      monthsHi: "सितंबर से अक्टूबर (खरीफ आवक)",
      monthsKn: "ಸೆಪ್ಟೆಂಬರ್ ನಿಂದ ಅಕ್ಟೋಬರ್ (ಮುಂಗಾರು ಆವಕ)",
      msp: "MSP (KMS 2023-24): ₹6,950 / quintal",
      profit: "Net ₹16,000 - ₹26,000 per acre in 75 days.",
      profitHi: "75 दिनों में ₹16,000 - ₹26,000 प्रति एकड़ शुद्ध लाभ।",
      profitKn: "೭೫ ದಿನಗಳಲ್ಲಿ ಎಕರೆಗೆ ₹೧೬,೦೦೦ - ₹೨೬,೦೦೦ ನಿವ್ವಳ ಲಾಭ."
    }
  },

  soybean: {
    id: "soybean",
    name: "Soybean", nameHi: "सोयाबीन", nameKn: "ಸೋಯಾಬೀನ್",
    tagline: "High-oil, high-protein dual purpose commercial Kharif legume.",
    taglineHi: "उच्च तेल और उच्च प्रोटीन वाली दोहरे उद्देश्य की वाणिज्यिक खरीफ फसल।",
    taglineKn: "ಹೆಚ್ಚಿನ ಎಣ್ಣೆ ಮತ್ತು ಪ್ರೋಟೀನ್ ನೀಡುವ ಪ್ರಮುಖ ವಾಣಿಜ್ಯ ಮುಂಗಾರು ದ್ವಿದಳ ಬೆಳೆ.",
    duration: "90-105 Days", durationHi: "90-105 दिन", durationKn: "೯೦-೧೦೫ ದಿನಗಳು",
    climate: "Warm and moist climate (25-32°C), sensitive to waterlogging",
    climateHi: "गर्म और नम जलवायु (25-32°C), जलभराव के प्रति संवेदनशील",
    climateKn: "ಬೆಚ್ಚಗಿನ ತೇವಾಂಶಯುಕ್ತ ಹವೆ (೨೫-೩೨°C), ನೀರು ನಿಲ್ಲುವುದನ್ನು ಸಹಿಸುವುದಿಲ್ಲ",
    soil: "Well-drained fertile black soils and deep clay loams (pH 6.5 - 7.5)",
    soilHi: "अच्छी जल निकासी वाली उपजाऊ काली मिट्टी और गहरी दोमट",
    soilKn: "ಉತ್ತಮ ಬಸಿದುಹೋಗುವ ಫಲವತ್ತಾದ ಕಪ್ಪು ಮತ್ತು ಜೇಡಿ ಮಣ್ಣು",
    demand: "Very High across oil mills and solvent extraction plants",
    demandHi: "तेल मिलों और सॉल्वेंट निष्कर्षण संयंत्रों में अत्यधिक मांग",
    demandKn: "ಎಣ್ಣೆ ಗಿರಣಿಗಳು ಮತ್ತು ಸೋಯಾ ಸಂಸ್ಕರಣಾ ಘಟಕಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ",
    stages: [
      { name: "Field Preparation", nameHi: "खेत की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 15", actions: "Deep ploughing, 2 harrowings. Apply 3-4 tons/acre FYM.", actionsHi: "गहरी जुताई, 2 हैरो। 3-4 टन/एकड़ गोबर खाद डालें।", actionsKn: "ಆಳ ಉಳುಮೆ, ೨ ಕುಂಟೆ ಹೊಡೆದು ಹದಗೊಳಿಸಿ. ೩-೪ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ." },
      { name: "Sowing & Seed Inoculation", nameHi: "बुआई व टीका", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಬೀಜೋಪಚಾರ", dayRange: "Day 15 - 25", actions: "Sow June 20-July 10. Seed rate 25-30 kg/acre. Inoculate Bradyrhizobium.", actionsHi: "20 जून-10 जुलाई तक बोएं। 25-30 किग्रा/एकड़ बीज। ब्रैडीराइजोबियम टीका।", actionsKn: "ಜೂನ್ ೨೦-ಜುಲೈ ೧೦ ರೊಳಗೆ ಬಿತ್ತಿ. ಎಕರೆಗೆ ೨೫-೩೦ ಕೆಜಿ ಬೀಜ. ಬ್ರಾಡಿರೈಜೋಬಿಯಂ ಉಪಚಾರ." },
      { name: "Vegetative Growth & Weeding", nameHi: "वानस्पतिक वृद्धि व निराई", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ ಮತ್ತು ಕಳೆ ನಿರ್ವಹಣೆ", dayRange: "Day 25 - 50", actions: "Maintain weed-free for first 40 days. Apply Imazethapyr at 15-20 DAS if weeds emerge.", actionsHi: "शुरुआती 40 दिन खरपतवार मुक्त रखें। 15-20 दिन पर इमाजेथापायर डालें।", actionsKn: "ಮೊದಲ ೪೦ ದಿನ ಕಳೆ ಇಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ. ಇಮಾಜೆಥಾಪೈರ್ ಕಳೆನಾಶಕ ಬಳಸಿ." },
      { name: "Flowering & Pod Fill", nameHi: "फूल व दाना भरना", nameKn: "ಹೂಬಿಡುವಿಕೆ ಮತ್ತು ಕಾಯಿ ತುಂಬುವಿಕೆ", dayRange: "Day 50 - 80", actions: "Spray 0.5% Boron + 1% 13:0:45 during flowering. Scout for stem fly & girdler beetle.", actionsHi: "फूल आने पर 0.5% बोरॉन स्प्रे करें। तना मक्खी पर नज़र रखें।", actionsKn: "ಹೂಬಿಡುವಾಗ ಬೋರಾನ್ ಸಿಂಪಡಿಸಿ. ಕಾಂಡದ ನೊಣ ನಿಯಂತ್ರಿಸಿ." },
      { name: "Maturity & Harvesting", nameHi: "परिपक्वता व कटाई", nameKn: "ಪಕ್ವತೆ ಮತ್ತು ಕೊಯ್ಲು", dayRange: "Day 80 - 105", actions: "Harvest when leaves drop and pods turn golden-yellow. Avoid delayed harvest to stop shattering.", actionsHi: "पत्तियां गिरने और फलियां सुनहरी होने पर कटाई करें। फलियां चटकने से पहले काटें।", actionsKn: "ಎಲೆಗಳು ಉದುರಿ ಕಾಯಿಗಳು ಬಂಗಾರದ ಬಣ್ಣಕ್ಕೆ ಬಂದಾಗ ಕೊಯ್ಲು ಮಾಡಿ." }
    ],
    fertilizers: {
      basal: "DAP 45 kg/acre + MOP 15 kg/acre + Zinc Sulfate 8 kg/acre + Sulfur 10 kg/acre.",
      basalHi: "डीएपी 45 किग्रा + एमओपी 15 किग्रा + जिंक सल्फेट 8 किग्रा + सल्फर 10 किग्रा/एकड़।",
      basalKn: "ಡಿಎಪಿ ೪೫ ಕೆಜಿ + ಎಂಒಪಿ ೧೫ ಕೆಜಿ + ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ೮ ಕೆಜಿ + ಗಂಧಕ ೧೦ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Legume fixes nitrogen; spray 19:19:19 (1%) at pre-flowering and pod filling.",
      topDressingHi: "फूल आने और फली भरने के समय 19:19:19 (1%) का छिड़काव।",
      topDressingKn: "ಹೂಬಿಡುವ ಮತ್ತು ಕಾಯಿ ತುಂಬುವ ಹಂತದಲ್ಲಿ ೧೯:೧೯:೧೯ ಸಿಂಪಡಿಸಿ.",
      micronutrients: "Bradyrhizobium japonicum (500g/acre seed). Spray Solubor (0.1%) at flowering.",
      micronutrientsHi: "ब्रैडीराइजोबियम टीका। फूल आने पर बोरॉन का छिड़काव।",
      micronutrientsKn: "ಬ್ರಾಡಿರೈಜೋಬಿಯಂ ಜೈವಿಕ ಗೊಬ್ಬರ. ಹೂ ಕಚ್ಚಲು ಬೋರಾನ್ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Flowering (35-45 DAS) and pod elongation/filling (60-75 DAS).",
      criticalStageHi: "फूल आना (35-45 दिन) और फली भरना (60-75 दिन)।",
      criticalStageKn: "ಹೂಬಿಡುವ ಹಂತ (೩೫-೪೫ ದಿನ) ಮತ್ತು ಕಾಯಿ ತುಂಬುವ ಹಂತ (೬೦-೭೫ ದಿನ).",
      waterNeed: "450-550 mm across lifecycle",
      methods: ["Broadbed Furrow (BBF) Irrigation", "Sprinkler Irrigation", "Rainfed"],
      methodsHi: ["ब्रॉडबेड फरो (BBF) सिंचाई", "स्प्रिंकलर सिंचाई", "बारानी"],
      methodsKn: ["ಏರು ಮಡಿ ಸಾಲು ನೀರಾವರಿ", "ತುಂತುರು ನೀರಾವರಿ", "ಮಳೆ ಆಶ್ರಿತ"]
    },
    diseases: [
      {
        name: "Rust & Anthracnose", nameHi: "गेरूई व एन्थ्रेक्ನोज़", nameKn: "ತುಕ್ಕು ರೋಗ ಮತ್ತು ಕಪ್ಪು ಚುಕ್ಕೆ ರೋಗ",
        symptoms: "Brownish-red pustules on leaf underside, dark sunken lesions on pods and stems.",
        symptomsHi: "पत्तियों के नीचे भूरे-लाल दाने, फलियों पर गहरे धब्बे।",
        symptomsKn: "ಎಲೆಗಳ ಕೆಳಭಾಗದಲ್ಲಿ ಕೆಂಪು-ಕಂದು ಬಣ್ಣದ ಗುಳ್ಳೆಗಳು, ಕಾಯಿಗಳ ಮೇಲೆ ಕಪ್ಪು ಕಲೆಗಳು.",
        causes: "Phakopsora pachyrhizi fungus during humid overcast weather.",
        causesHi: "उच्च आर्द्रता में फकोस्पोरा कवक।",
        causesKn: "ಮೋಡ ಕವಿದ ತೇವಾಂಶಯುಕ್ತ ವಾತಾವರಣದಲ್ಲಿ ಹರಡುವ ಶಿಲೀಂಧ್ರ.",
        treatment: "Grow resistant varieties (DSb-21, JS-335). Spray Hexaconazole (1 ml/L) or Azoxystrobin (1 ml/L).",
        treatmentHi: "प्रतिरोधी किस्म डीएसबी-21 चुनें। हेक्साकोनाज़ोल का छिड़काव करें।",
        treatmentKn: "ರೋಗ ನಿರೋಧಕ ತಳಿ ಡಿಎಸ್‌ಬಿ-೨೧ ಬೆಳೆಯಿರಿ. ಹೆಕ್ಸಾಕೊನಾಜೋಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "boll_rot"
      },
      {
        name: "Charcoal Rot", nameHi: "चारकोल सड़न", nameKn: "ಇದ್ದಿಲು ಕೊಳೆ ರೋಗ",
        symptoms: "Stems turn ashy-gray with jet-black microsclerotia inside split stems under moisture stress.",
        symptomsHi: "तना राख जैसा धूसर हो जाता है, अंदर काले दाने।",
        symptomsKn: "ಕಾಂಡವು ಬೂದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ಒಳಗಡೆ ಕಪ್ಪು ಪುಡಿ ಕಾಣಿಸುವುದು.",
        causes: "Macrophomina phaseolina under high temperature and drought.",
        causesHi: "उच्च तापमान और सूखे में मैक्रोफोमिना कवक।",
        causesKn: "ಹೆಚ್ಚು ಉಷ್ಣಾಂಶ ಮತ್ತು ನೀರಿನ ಕೊರತೆಯಾದಾಗ ಬರುವ ಶಿಲೀಂಧ್ರ.",
        treatment: "Seed treatment with Trichoderma (4g/kg). Avoid prolonged moisture stress at podding.",
        treatmentHi: "ट्राइकोडर्मा से बीजोपचार। नमी बनाए रखें।",
        treatmentKn: "ಟ್ರೈಕೋಡರ್ಮಾ ಬೀಜೋಪಚಾರ. ಕಾಯಿ ಕಟ್ಟುವಾಗ ನೀರಿನ ಕೊರತೆಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.",
        imageKeyword: "wilt"
      }
    ],
    pests: [
      {
        name: "Stem Fly & Girdle Beetle", nameHi: "तना मक्खी व गर्डल बीटल", nameKn: "ಕಾಂಡದ ನೊಣ ಮತ್ತು ಗರ್ಡಲ್ ದುಂಬಿ",
        symptoms: "Ring-like girdling marks on stem/petioles; wilting and drying of plant tops.",
        symptomsHi: "तने पर छल्लेदार निशान, पौधों के ऊपरी भाग का सूखना।",
        symptomsKn: "ಕಾಂಡದ ಸುತ್ತಲೂ ಉಂಗುರದಂತಹ ಕಡಿತದ ಗುರುತು, ಗಿಡದ ತುದಿ ಒಣಗುವುದು.",
        damage: "Girdled branches dry up completely, reducing pod count.",
        damageHi: "शाखाएं सूख जाती हैं, फलियां कम बनती हैं।",
        damageKn: "ರೆಂಬೆಗಳು ಒಣಗಿ ಕಾಯಿಗಳ ಸಂಖ್ಯೆ ತೀವ್ರವಾಗಿ ಕಡಿಮೆಯಾಗುತ್ತದೆ.",
        control: "Seed treatment with Thiamethoxam 30 FS (10 ml/kg). Spray Chlorantraniliprole 18.5 SC (60 ml/acre).",
        controlHi: "थियामेथोक्सम से बीजोपचार। क्लोरेंट्रानिलीप्रोल का छिड़काव।",
        controlKn: "ಥಿಯಾಮೆಥಾಕ್ಸಮ್ ಬೀಜೋಪಚಾರ. ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "bollworm"
      }
    ],
    yields: {
      traditional: "5 - 6 q/acre (traditional sowing)",
      improved: "8 - 10 q/acre (DSb-21, JS-335 certified seeds)",
      optimized: "12 - 15 q/acre (FertiOpt precision BBF & nutrient management)"
    },
    harvest: {
      when: "Harvest when 90% leaves drop and pods turn golden brown (moisture ~14-15%).",
      whenHi: "जब 90% पत्तियां गिर जाएं और फलियां सुनहरी हो जाएं।",
      whenKn: "ಶೇ ೯೦ ರಷ್ಟು ಎಲೆಗಳು ಉದುರಿ ಕಾಯಿಗಳು ಬಂಗಾರದ ಕಂದು ಬಣ್ಣಕ್ಕೆ ಬಂದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Harvest during early morning to avoid pod shattering. Thresh at low cylinder speed.",
      howHi: "फलियां चटकने से बचाने के लिए सुबह कटाई करें।",
      howKn: "ಕಾಯಿ ಒಡೆದು ಕಾಳು ನಷ್ಟವಾಗುವುದನ್ನು ತಪ್ಪಿಸಲು ಮುಂಜಾನೆ ಕೊಯ್ಲು ಮಾಡಿ.",
      storage: "Sun dry grains to 10% moisture. Store in moisture-proof bags on wooden pallets.",
      storageHi: "10% नमी तक सुखाएं। सूखे स्थान पर रखें।",
      storageKn: "ಶೇ ೧೦ ರ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ ತೇವಾಂಶ ರಹಿತ ಚೀಲಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "High in Dharwad, Belagavi, and Hubballi oil processing mandis.",
      demandHi: "धारवाड़, बेलगावी और हुबली तेल प्रसंस्करण मंडियों में उच्च मांग।",
      demandKn: "ಧಾರವಾಡ, ಬೆಳಗಾವಿ ಮತ್ತು ಹುಬ್ಬಳ್ಳಿ ಎಣ್ಣೆ ಗಿರಣಿಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ.",
      months: "October to November (Peak Kharif harvest arrivals)",
      monthsHi: "अक्टूबर से नवंबर (पीक खरीफ आवक)",
      monthsKn: "ಅಕ್ಟೋಬರ್ ನಿಂದ ನವೆಂಬರ್ (ಗರಿಷ್ಠ ಮುಂಗಾರು ಆವಕ)",
      msp: "MSP (KMS 2023-24): ₹4,600 / quintal",
      profit: "Net ₹20,000 - ₹35,000 per acre with precision inputs.",
      profitHi: "सटीक इनपुट से ₹20,000 - ₹35,000 प्रति एकड़ शुद्ध लाभ।",
      profitKn: "ಉತ್ತಮ ನಿರ್ವಹಣೆಯಿಂದ ಎಕರೆಗೆ ₹೨೦,೦೦೦ - ₹೩೫,೦೦೦ ನಿವ್ವಳ ಲಾಭ."
    }
  },

  sunflower: {
    id: "sunflower",
    name: "Sunflower", nameHi: "सूरजमुखी", nameKn: "ಸೂರ್ಯಕಾಂತಿ",
    tagline: "Premier oilseed crop with photo-insensitivity and wide season adaptability.",
    taglineHi: "प्रकाश-असंवेदनशीलता और विस्तृत मौसम अनुकूलता वाली प्रमुख तिलहन फसल।",
    taglineKn: "ವರ್ಷದ ಎಲ್ಲಾ ಋತುಗಳಲ್ಲೂ ಬೆಳೆಯಬಹುದಾದ ಪ್ರಮುಖ ವಾಣಿಜ್ಯ ಎಣ್ಣೆಕಾಳು ಬೆಳೆ.",
    duration: "85-95 Days", durationHi: "85-95 दिन", durationKn: "೮೫-೯೫ ದಿನಗಳು",
    climate: "Warm sunny climate (20-30°C), clear sunshine required during head development",
    climateHi: "गर्म धूप वाली जलवायु (20-30°C), फूल खिलने के समय धूप आवश्यक",
    climateKn: "ಬಿಸಿಲಿನ ಹವಾಮಾನ (೨೦-೩೦°C), ಹೂ ಬಿಡುವಾಗ ಉತ್ತಮ ಬಿಸಿಲು ಅಗತ್ಯ",
    soil: "Deep, well-drained fertile black soils and loams (pH 6.5 - 8.0)",
    soilHi: "गहरी, अच्छी जल निकासी वाली उपजाऊ काली और दोमट मिट्टी",
    soilKn: "ಉತ್ತಮ ಬಸಿದುಹೋಗುವ ಫಲವತ್ತಾದ ಕಪ್ಪು ಮತ್ತು ಗೋಡು ಮಣ್ಣು",
    demand: "High across edible oil extraction refineries and solvent plants",
    demandHi: "खाद्य तेल रिफाइनरियों और सॉल्वेंट संयंत्रों में उच्च मांग",
    demandKn: "ಖಾದ್ಯ ತೈಲ ಶುದ್ಧೀಕರಣ ಘಟಕಗಳಲ್ಲಿ ನಿರಂತರ ಭಾರಿ ಬೇಡಿಕೆ",
    stages: [
      { name: "Land Preparation", nameHi: "भूमि की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 10", actions: "Deep ploughing, 2 harrowings. Apply 3-4 tons/acre FYM.", actionsHi: "गहरी जुताई, 2 हैरो। 3-4 टन गोबर खाद डालें।", actionsKn: "ಆಳ ಉಳುಮೆ, ೨ ಕುಂಟೆ ಹೊಡೆದು ಹದಗೊಳಿಸಿ. ೩-೪ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ." },
      { name: "Sowing & Spacing", nameHi: "बुआई व दूरी", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಅಂತರ", dayRange: "Day 10 - 20", actions: "Sow at 4-5cm depth. Spacing 60x30 cm. Seed rate 2-2.5 kg hybrid seed/acre.", actionsHi: "4-5 सेमी गहराई पर बोएं। 60x30 सेमी दूरी। 2-2.5 किग्रा हाइब्रिड बीज/एकड़।", actionsKn: "೪-೫ ಸೆಂ.ಮೀ ಆಳದಲ್ಲಿ ಬಿತ್ತಿ. ೬೦x೩೦ ಸೆಂ.ಮೀ ಅಂತರ. ಎಕರೆಗೆ ೨-೨.೫ ಕೆಜಿ ಹೈಬ್ರಿಡ್ ಬೀಜ." },
      { name: "Vegetative & Thinning", nameHi: "वानस्पतिक व विरलीकरण", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ ಮತ್ತು ಕಳೆ ನಿರ್ವಹಣೆ", dayRange: "Day 20 - 40", actions: "Thin to one seedling per hill at 15 DAS. First weeding at 20 DAS.", actionsHi: "15 दिन पर विरलीकरण (एक पौधा/स्थान) करें। 20 दिन पर निराई।", actionsKn: "೧೫ನೇ ದಿನ ಹೆಚ್ಚುವರಿ ಸಸಿ ತೆಗೆದು ಒಂದೇ ಸಸಿ ಉಳಿಸಿ. ೨೦ನೇ ದಿನ ಕಳೆ ತೆಗೆಯಿರಿ." },
      { name: "Star Bud to Flowering", nameHi: "कली से फूल बनना", nameKn: "ಮೊಗ್ಗು ಮತ್ತು ಹೂಬಿಡುವ ಹಂತ", dayRange: "Day 40 - 65", actions: "Apply Boron 0.2% foliar spray at star bud stage. Hand pollination in morning hours.", actionsHi: "स्टार बड अवस्था में 0.2% बोरॉन स्प्रे करें। सुबह हाथ से परागण करें।", actionsKn: "ನಕ್ಷತ್ರ ಮೊಗ್ಗು ಹಂತದಲ್ಲಿ ಬೋರಾನ್ ಸಿಂಪಡಿಸಿ. ಮುಂಜಾನೆ ಹೂವಿನ ತಟ್ಟೆಗಳ ಪರಾಗಸ್ಪರ್ಶ ಮಾಡಿ." },
      { name: "Maturity & Harvest", nameHi: "परिपक्वता व कटाई", nameKn: "ಪಕ್ವತೆ ಮತ್ತು ಕೊಯ್ಲು", dayRange: "Day 65 - 90", actions: "Harvest when back of flower heads turn lemon yellow to brown and seeds blacken.", actionsHi: "जब फूल का पिछला हिस्सा नींबू जैसा पीला या भूरा हो जाए तो कटाई करें।", actionsKn: "ಹೂವಿನ ತಟ್ಟೆಯ ಹಿಂಭಾಗ ಹಳದಿ-ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ಬೀಜ ಕಪ್ಪಾದಾಗ ಕೊಯ್ಲು ಮಾಡಿ." }
    ],
    fertilizers: {
      basal: "Urea 25 kg + DAP 40 kg + MOP 20 kg + Zinc Sulfate 5 kg + Sulfur 10 kg/acre.",
      basalHi: "यूरिया 25 किग्रा + डीएपी 40 किग्रा + एमओपी 20 किग्रा + जिंक 5 किग्रा + सल्फर 10 किग्रा/एकड़।",
      basalKn: "ಯೂರಿಯಾ ೨೫ ಕೆಜಿ + ಡಿಎಪಿ ೪೦ ಕೆಜಿ + ಎಂಒಪಿ ೨೦ ಕೆಜಿ + ಜಿಂಕ್ ೫ ಕೆಜಿ + ಗಂಧಕ ೧೦ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 25 kg/acre top-dressed at 30-35 DAS (before bud initiation).",
      topDressingHi: "30-35 दिन पर (कली बनने से पहले) 25 किग्रा यूरिया की टॉप ड्रेसिंग।",
      topDressingKn: "೩೦-೩೫ ನೇ ದಿನ (ಮೊಗ್ಗು ಬರುವ ಮುನ್ನ) ಯೂರಿಯಾ ೨೫ ಕೆಜಿ ಮೇಲುಗೊಬ್ಬರವಾಗಿ ನೀಡಿ.",
      micronutrients: "Foliar spray of Boron (Solubor 0.2% or Borax 2g/L) at ray floret opening to ensure full seed filling.",
      micronutrientsHi: "बीज भराव सुनिश्चित करने के लिए फूल खिलते समय 0.2% बोरॉन का छिड़काव।",
      micronutrientsKn: "ಕಾಳು ಪೂರ್ಣವಾಗಿ ತುಂಬಲು ಹೂ ಅರಳುವಾಗ ೦.೨% ಬೋರಾನ್ ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Bud initiation (30-35 DAS), flowering (50-60 DAS), and seed filling (65-75 DAS).",
      criticalStageHi: "कली बनना (30-35 दिन), फूल आना (50-60 दिन) और दाना भरना (65-75 दिन)।",
      criticalStageKn: "ಮೊಗ್ಗು ಬರುವ ಹಂತ (೩೦-೩೫ ದಿನ), ಹೂಬಿಡುವ ಹಂತ (೫೦-೬೦ ದಿನ) ಮತ್ತು ಕಾಳು ತುಂಬುವ ಹಂತ (೬೫-೭೫ ದಿನ).",
      waterNeed: "350-450 mm across lifecycle",
      methods: ["Furrow Irrigation", "Drip Irrigation", "Rainfed"],
      methodsHi: ["नाली सिंचाई", "टपक सिंचाई", "बारानी"],
      methodsKn: ["ಸಾಲು ನೀರಾವರಿ", "ಹನಿ ನೀರಾವರಿ", "ಮಳೆ ಆಶ್ರಿತ"]
    },
    diseases: [
      {
        name: "Alternaria Leaf Blight", nameHi: "अल्टरनेरिया पत्ती झुलसा", nameKn: "ಆಲ್ಟರ್ನೇರಿಯಾ ಎಲೆ ಕರಕಲು ರೋಗ",
        symptoms: "Dark brown concentric target-like spots on leaves, drying of leaves from bottom upwards.",
        symptomsHi: "पत्तियों पर गोल गहरे भूरे धब्बे, पत्तियां नीचे से सूखना।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಕಂದು ಬಣ್ಣದ ವೃತ್ತಾಕಾರದ ಚುಕ್ಕೆಗಳು, ಕೆಳಗಿನಿಂದ ಎಲೆ ಒಣಗುವುದು.",
        causes: "Alternaria helianthi fungus under warm humid conditions.",
        causesHi: "अल्टरनेरिया कवक।",
        causesKn: "ಆರ್ದ್ರ ಬೆಚ್ಚನೆಯ ಹವೆಯಲ್ಲಿ ಹರಡುವ ಶಿಲೀಂಧ್ರ.",
        treatment: "Spray Mancozeb (2.5 g/L) or Propiconazole (1 ml/L) at 45 and 60 DAS.",
        treatmentHi: "मैनकोजेब या प्रोपिकोनाज़ोल का छिड़काव करें।",
        treatmentKn: "ಮ್ಯಾಂಕೋಜೆಬ್ ಅಥವಾ ಪ್ರೊಪಿಕೊನಾಜೋಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "boll_rot"
      },
      {
        name: "Sunflower Necrosis Disease", nameHi: "सूरजमुखी नेक्रोसिस रोग", nameKn: "ನೆಕ್ರೋಸಿಸ್ (ಅಂಗಾಂಶ ಕೊಳೆ ರೋಗ)",
        symptoms: "Mosaic mottling on leaves, severe twisting, necrosis on head and stem.",
        symptomsHi: "पत्तियों पर मोज़ेक, तने और फूल पर नेक्रोसिस।",
        symptomsKn: "ಎಲೆಗಳು ತಿರುಚಿಕೊಳ್ಳುವುದು, ಕಾಂಡ ಮತ್ತು ಹೂವಿನ ತಟ್ಟೆ ಕಪ್ಪಾಗಿ ಕೊಳೆಯುವುದು.",
        causes: "Tobacco Streak Virus transmitted by thrips.",
        causesHi: "थ्रिप्स कीट द्वारा प्रसारित वायरस।",
        causesKn: "ಥ್ರಿಪ್ಸ್ (ಹೇನು) ಕೀಟಗಳಿಂದ ಹರಡುವ ವೈರಸ್ ರೋಗ.",
        treatment: "Seed treatment with Imidacloprid (5 ml/kg). Spray Fipronil (1.5 ml/L) or Imidacloprid for thrips control.",
        treatmentHi: "इमिडाक्लोप्रिड से बीजोपचार। थ्रिप्स के लिए फिप्रोनिल स्प्रे करें।",
        treatmentKn: "ಇಮಿಡಾಕ್ಲೋಪ್ರಿಡ್ ಬೀಜೋಪಚಾರ. ಥ್ರಿಪ್ಸ್ ನಿಯಂತ್ರಣಕ್ಕೆ ಫಿಪ್ರೋನಿಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "leaf_curl"
      }
    ],
    pests: [
      {
        name: "Head Borer (Helicoverpa)", nameHi: "हेड बोरर (कैटरपिलर)", nameKn: "ತಟ್ಟೆ ಕೊರಕ ಹುಳು",
        symptoms: "Bored holes on sunflower heads with developing seeds eaten and covered with excreta.",
        symptomsHi: "सूरजमुखी के फूलों में छेद और खाए हुए बीज।",
        symptomsKn: "ಹೂವಿನ ತಟ್ಟೆಯಲ್ಲಿ ರಂಧ್ರಗಳು ಮತ್ತು ಕಾಳುಗಳನ್ನು ತಿಂದಿರುವುದು.",
        damage: "Destroys seed quality and causes heavy yield loss.",
        damageHi: "बीज की गुणवत्ता नष्ट करता है और भारी नुकसान।",
        damageKn: "ಕಾಳುಗಳನ್ನು ತಿಂದು ಇಳುವರಿ ತೀವ್ರವಾಗಿ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.",
        control: "Spray Chlorantraniliprole 18.5 SC (60 ml/acre) or Profenofos (400 ml/acre) at ray floret opening.",
        controlHi: "फूल खिलते समय क्लोरेंट्रानिलीप्रोल का छिड़काव करें।",
        controlKn: "ಹೂ ಅರಳುವ ಸಮಯದಲ್ಲಿ ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "bollworm"
      }
    ],
    yields: {
      traditional: "4 - 5 q/acre (open pollinated local varieties)",
      improved: "7 - 9 q/acre (KBSH-41, KBSH-44, RSFH-130 hybrids)",
      optimized: "11 - 13 q/acre (FertiOpt precision Boron + drip scheduling)"
    },
    harvest: {
      when: "Harvest when back of head turns yellowish-brown and moisture drops to 12%.",
      whenHi: "जब फूल का पिछला भाग पीला-भूरा हो जाए और नमी 12% हो।",
      whenKn: "ಹೂವಿನ ತಟ್ಟೆಯ ಹಿಂಭಾಗ ಹಳದಿ-ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ತೇವಾಂಶ ಶೇ ೧೨ ಕ್ಕೆ ಇಳಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Cut heads with sickles. Dry heads in sun for 2-3 days before mechanical threshing.",
      howHi: "फूलों को हंसिया से काटें। सुखाकर थ्रेशिंग करें।",
      howKn: "ಕುಡುಗೋಲಿನಿಂದ ಹೂವಿನ ತಟ್ಟೆಗಳನ್ನು ಕತ್ತರಿಸಿ. ೨-೩ ದಿನ ಒಣಗಿಸಿ ಒಕ್ಕಣೆ ಮಾಡಿ.",
      storage: "Dry seeds to 8-9% moisture. Store in dry moisture-proof gunny bags.",
      storageHi: "8-9% नमी तक सुखाएं। सूखे स्थान पर रखें।",
      storageKn: "ಶೇ ೮-೯ ರ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ ಗೋಣಿಚೀಲಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "High across Gadag, Bagalkote, and Koppal oil extraction plants.",
      demandHi: "गदग, बागलकोट और कोप्पल तेल मिलों में उच्च मांग।",
      demandKn: "ಗದಗ, ಬಾಗಲಕೋಟೆ ಮತ್ತು ಕೊಪ್ಪಳ ಎಣ್ಣೆ ಗಿರಣಿಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ.",
      months: "November to January (Kharif/Rabi arrivals)",
      monthsHi: "नवंबर से जनवरी (आवक)",
      monthsKn: "ನವೆಂಬರ್ ನಿಂದ ಜನವರಿ (ಮಾರುಕಟ್ಟೆ ಆವಕ)",
      msp: "MSP (KMS 2023-24): ₹6,760 / quintal",
      profit: "Net ₹18,000 - ₹30,000 per acre in 90 days.",
      profitHi: "90 दिनों में ₹18,000 - ₹30,000 प्रति एकड़ शुद्ध लाभ।",
      profitKn: "೯೦ ದಿನಗಳಲ್ಲಿ ಎಕರೆಗೆ ₹೧೮,೦೦೦ - ₹೩೦,೦೦೦ ನಿವ್ವಳ ಲಾಭ."
    }
  },

  safflower: {
    id: "safflower",
    name: "Safflower", nameHi: "कुसुम (करडी)", nameKn: "ಕುಸುಮೆ",
    tagline: "Extremely drought-tolerant deep-rooted Rabi oilseed crop.",
    taglineHi: "अत्यधिक सूखा-सहिष्णु और गहरी जड़ों वाली प्रमुख रबी तिलहन फसल।",
    taglineKn: "ಆಳವಾದ ಬೇರುಗಳನ್ನು ಹೊಂದಿರುವ ಮತ್ತು ತೀವ್ರ ಬರ ಸಹಿಷ್ಣು ಹಿಂಗಾರು ಎಣ್ಣೆಕಾಳು ಬೆಳೆ.",
    duration: "120-135 Days", durationHi: "120-135 दिन", durationKn: "೧೨೦-೧೩೫ ದಿನಗಳು",
    climate: "Cool climate during vegetative phase, warm dry climate during maturity (15-30°C)",
    climateHi: "वानस्पतिक अवस्था में ठंडा, पकने के समय गर्म व शुष्क (15-30°C)",
    climateKn: "ಬೆಳವಣಿಗೆ ಹಂತದಲ್ಲಿ ತಂಪಾದ ಮತ್ತು ಕಟಾವಿನ ಹಂತದಲ್ಲಿ ಒಣ ಹವೆ (೧೫-೩೦°C)",
    soil: "Deep heavy black clay soils with excellent moisture holding capacity (pH 7.0 - 8.2)",
    soilHi: "गहरी भारी काली मिट्टी, उत्कृष्ट नमी धारण क्षमता वाली",
    soilKn: "ಉತ್ತಮ ತೇವಾಂಶ ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಆಳವಾದ ಕಪ್ಪು ಎರೆಮಣ್ಣು",
    demand: "High for premium polyunsaturated edible oil (PUFA)",
    demandHi: "प्रीमियम पॉलीअनसैचुरेटेड खाद्य तेल (PUFA) के लिए उच्च मांग",
    demandKn: "ಆರೋಗ್ಯಕರ ಖಾದ್ಯ ತೈಲ ತಯಾರಿಕೆಗೆ ಹೆಚ್ಚಿನ ಬೇಡಿಕೆ",
    stages: [
      { name: "Land Preparation", nameHi: "भूमि की तैयारी", nameKn: "ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 15", actions: "One deep ploughing after Kharif harvest, 2 harrowings. Apply 3 tons/acre FYM.", actionsHi: "गहरी जुताई, 2 हैरो। 3 टन गोबर खाद डालें।", actionsKn: "ಆಳ ಉಳುಮೆ, ೨ ಕುಂಟೆ ಹೊಡೆದು ಹದಗೊಳಿಸಿ. ೩ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ." },
      { name: "Sowing & Placement", nameHi: "बुआई व गहराई", nameKn: "ಬಿತ್ತನೆ ಮತ್ತು ಆಳ", dayRange: "Day 15 - 30", actions: "Sow Sept 25-Oct 20 into moisture. Seed rate 4-5 kg/acre. Spacing 45x20 cm.", actionsHi: "25 सितंबर-20 अक्टूबर तक बोएं। 4-5 किग्रा/एकड़ बीज। 45x20 सेमी दूरी।", actionsKn: "ಸೆಪ್ಟೆಂಬರ್ ೨೫-ಅಕ್ಟೋಬರ್ ೨೦ ರೊಳಗೆ ತೇವಾಂಶವಿರುವಾಗ ಬಿತ್ತಿ. ೪-೫ ಕೆಜಿ ಬೀಜ. ೪೫x೨೦ ಸೆಂ.ಮೀ ಅಂತರ." },
      { name: "Rosette & Thinning", nameHi: "रोसेट व विरलीकरण", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ ಮತ್ತು ಕಳೆ ನಿರ್ವಹಣೆ", dayRange: "Day 30 - 60", actions: "Thin at 20 DAS. Intercultivation at 25 and 40 DAS before spine formation.", actionsHi: "20 दिन पर विरलीकरण। कांटे बनने से पहले 25 और 40 दिन पर गुड़ाई करें।", actionsKn: "೨೦ನೇ ದಿನ ಸಸಿ ವಿರಳ ಮಾಡಿ. ಮುಳ್ಳು ಬರುವ ಮುನ್ನ ೨೫ ಮತ್ತು ೪೦ ನೇ ದಿನ ಎಡೆಕುಂಟೆ ಹೊಡೆಯಿರಿ." },
      { name: "Branching & Flowering", nameHi: "शाखाएं व फूल", nameKn: "ಕವಲುಗಳು ಮತ್ತು ಹೂಬಿಡುವಿಕೆ", dayRange: "Day 60 - 100", actions: "Scout for safflower aphids. Spray 19:19:19 foliar spray.", actionsHi: "माहू (एफिड) पर नज़र रखें। 19:19:19 का छिड़काव।", actionsKn: "ಕುಸುಮೆ ಹೇನು ಕೀಟಗಳ ಮೇಲೆ ನಿಗಾ ಇಡಿ. ೧೯:೧೯:೧೯ ಸಿಂಪಡಿಸಿ." },
      { name: "Maturity & Harvest", nameHi: "परिपक्वता व कटाई", nameKn: "ಪಕ್ವತೆ ಮತ್ತು ಕೊಯ್ಲು", dayRange: "Day 100 - 130", actions: "Harvest in early morning hours when leaves turn completely dry and spiny.", actionsHi: "सुबह के समय कटाई करें जब पत्तियां और कांटे पूरी तरह सूख जाएं।", actionsKn: "ಮುಂಜಾನೆ ಚಳಿ ಇರುವಾಗ ಕುಡುಗೋಲಿನಿಂದ ಕಟಾವು ಮಾಡಿ." }
    ],
    fertilizers: {
      basal: "Urea 20 kg + DAP 35 kg + MOP 15 kg + Zinc Sulfate 5 kg/acre at sowing.",
      basalHi: "यूरिया 20 किग्रा + डीएपी 35 किग्रा + एमओपी 15 किग्रा + जिंक 5 किग्रा/एकड़।",
      basalKn: "ಯೂರಿಯಾ ೨೦ ಕೆಜಿ + ಡಿಎಪಿ ೩೫ ಕೆಜಿ + ಎಂಒಪಿ ೧೫ ಕೆಜಿ + ಜಿಂಕ್ ೫ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 20 kg/acre top-dressed with moisture at 35 DAS (before stem elongation).",
      topDressingHi: "35 दिन पर (तना बढ़ने से पहले) 20 किग्रा यूरिया की टॉप ड्रेसिंग।",
      topDressingKn: "೩೫ನೇ ದಿನ ತೇವಾಂಶವಿದ್ದಾಗ ಯೂರಿಯಾ ೨೦ ಕೆಜಿ ಮೇಲುಗೊಬ್ಬರವಾಗಿ ನೀಡಿ.",
      micronutrients: "Azospirillum + PSB seed inoculant. Spray 0.5% FeSO4 if pale chlorosis occurs.",
      micronutrientsHi: "एज़ोस्पिरिलम टीका। पीलापन दिखने पर FeSO4 का छिड़काव।",
      micronutrientsKn: "ಅಜೋಸ್ಪೈರಿಲಂ ಮತ್ತು ಪಿಎಸ್‌ಬಿ ಜೈವಿಕ ಗೊಬ್ಬರ. ಎಲೆ ಹಳದಿಯಾದರೆ ಫೆರಸ್ ಸಲ್ಫೇಟ್ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Rosette elongation (35-40 DAS) and flowering/capitulum development (70-80 DAS).",
      criticalStageHi: "रोसेट बढ़ना (35-40 दिन) और फूल आना (70-80 दिन)।",
      criticalStageKn: "ಕಾಂಡ ಉದ್ದವಾಗುವ ಹಂತ (೩೫-೪೦ ದಿನ) ಮತ್ತು ಹೂ ಕಚ್ಚುವ ಹಂತ (೭೦-೮೦ ದಿನ).",
      waterNeed: "250-350 mm (Extreme drought hardy with taproot penetrating 2-3 meters)",
      methods: ["Protective Furrow Irrigation (1 irrigation increases yield by 40%)", "Rainfed"],
      methodsHi: ["सुरक्षात्मक नाली सिंचाई (1 बार सिंचाई से 40% उपज वृद्धि)", "बारानी"],
      methodsKn: ["ರಕ್ಷಣಾತ್ಮಕ ಸಾಲು ನೀರಾವರಿ (ಒಂದು ಸಲ ನೀರು ಕೊಟ್ಟರೆ ಶೇ ೪೦ ರಷ್ಟು ಇಳುವರಿ ಹೆಚ್ಚಳ)", "ಮಳೆ ಆಶ್ರಿತ"]
    },
    diseases: [
      {
        name: "Alternaria Leaf Spot", nameHi: "अल्टरनेरिया पत्ती धब्बा", nameKn: "ಆಲ್ಟರ್ನೇರಿಯಾ ಎಲೆ ಕಲೆ ರೋಗ",
        symptoms: "Small brown circular spots with concentric rings on leaves and bracts.",
        symptomsHi: "पत्तियों पर भूरे गोल धब्बे।",
        symptomsKn: "ಎಲೆಗಳ ಮೇಲೆ ಕಂದು ಬಣ್ಣದ ದುಂಡನೆಯ ಚುಕ್ಕೆಗಳು.",
        causes: "Alternaria carthami fungus under cloudy weather and light rain.",
        causesHi: "अल्टरनेरिया कवक।",
        causesKn: "ಮೋಡ ಕವಿದ ವಾತಾವರಣದಲ್ಲಿ ಹರಡುವ ಶಿಲೀಂಧ್ರ.",
        treatment: "Grow resistant varieties (A-1, PBNS-12). Spray Mancozeb (2.5 g/L) or Propiconazole (1 ml/L).",
        treatmentHi: "प्रतिरोधी किस्म ए-1 चुनें। मैनकोजेब का छिड़काव।",
        treatmentKn: "ರೋಗ ನಿರೋಧಕ ತಳಿ ಎ-೧ ಬೆಳೆಯಿರಿ. ಮ್ಯಾಂಕೋಜೆಬ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "boll_rot"
      },
      {
        name: "Fusarium Wilt", nameHi: "कुसुम विल्ट", nameKn: "ಕುಸುಮೆ ಸೊರಗು ರೋಗ",
        symptoms: "Yellowing of leaves starting from bottom, drooping and unilateral wilting.",
        symptomsHi: "पत्तियों का पीला पड़ना और पौधों का मुरझाना।",
        symptomsKn: "ಎಲೆಗಳು ಹಳದಿಯಾಗಿ ಗಿಡ ಒಣಗುವುದು.",
        causes: "Fusarium oxysporum carthami in soil.",
        causesHi: "फ्यूजेरियम कवक।",
        causesKn: "ಮಣ್ಣಿನಲ್ಲಿರುವ ಫ್ಯುಸೇರಿಯಂ ಶಿಲೀಂಧ್ರ.",
        treatment: "Seed treatment with Trichoderma (4g/kg) + Thiram (3g/kg). Crop rotation with cereals.",
        treatmentHi: "ट्राइकोडर्मा से बीजोपचार। अनाज के साथ फसल चक्र।",
        treatmentKn: "ಟ್ರೈಕೋಡರ್ಮಾ ಬೀಜೋಪಚಾರ. ಸಿರಿಧಾನ್ಯಗಳೊಂದಿಗೆ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ.",
        imageKeyword: "wilt"
      }
    ],
    pests: [
      {
        name: "Safflower Aphid", nameHi: "कुसुम माहू (एफिड)", nameKn: "ಕುಸುಮೆ ಹೇನು",
        symptoms: "Dense black colonies of tiny aphids covering shoot tips, leaves, and flowers.",
        symptomsHi: "शाखाओं और फूलों पर काले कीड़ों का समूह।",
        symptomsKn: "ಕುಡಿಗಳು ಮತ್ತು ಹೂವಿನ ಮೊಗ್ಗುಗಳ ಮೇಲೆ ಕಪ್ಪು ಹೇನುಗಳ ಹಿಂಡು.",
        damage: "Sucks plant sap causing stunted growth and total seed failure.",
        damageHi: "रस चूसकर पौधों की वृद्धि रोकता है और दाना नहीं बनने देता।",
        damageKn: "ಗಿಡದ ರಸ ಹೀರಿ ಗಿಡವನ್ನು ಒಣಗಿಸಿ ಇಳುವರಿ ನಾಶ ಮಾಡುತ್ತದೆ.",
        control: "Early sowing before Oct 15 avoids peak aphid flight. Spray Dimethoate 30 EC (1.7 ml/L) or Thiamethoxam (0.3 g/L).",
        controlHi: "15 अक्टूबर से पहले जल्दी बुआई करें। डाइमेथोएट या थियामेथोक्सम का छिड़काव।",
        controlKn: "ಅಕ್ಟೋಬರ್ ೧೫ ರೊಳಗೆ ಬೇಗ ಬಿತ್ತನೆ ಮಾಡಿ. ಡೈಮಿಥೋಯೇಟ್ ಅಥವಾ ಥಿಯಾಮೆಥಾಕ್ಸಮ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "whitefly"
      }
    ],
    yields: {
      traditional: "3 - 4 q/acre (rainfed local seeds)",
      improved: "6 - 7 q/acre (A-1, NARI-6, PBNS-12 certified seeds)",
      optimized: "9 - 11 q/acre (FertiOpt protective irrigation + aphid management)"
    },
    harvest: {
      when: "Harvest when plants become dry, yellow-brown, and seeds rattle inside capitulum.",
      whenHi: "जब पौधे पूरी तरह सूख जाएं और बीज पक जाएं।",
      whenKn: "ಗಿಡಗಳು ಪೂರ್ಣವಾಗಿ ಒಣಗಿ ಹಳದಿ-ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.",
      how: "Harvest in early morning hours when spines are soft due to night moisture. Use hand gloves.",
      howHi: "कांटों के नरम होने पर सुबह के समय दस्ताने पहनकर कटाई करें।",
      howKn: "ಮುಂಜಾನೆ ಇಬ್ಬನಿಯಿಂದ ಮುಳ್ಳುಗಳು ಮೆತ್ತಗಿರುವಾಗ ಕೈಗವಸು ಧರಿಸಿ ಕಟಾವು ಮಾಡಿ.",
      storage: "Sun dry to 8% moisture. Store in dry ventilated containers.",
      storageHi: "8% नमी तक सुखाकर सुरक्षित रखें।",
      storageKn: "ಶೇ ೮ ರ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ ಗೋಣಿಚೀಲಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
    },
    market: {
      demand: "High in Annigeri, Gadag, and Vijayapura oil extraction hubs.",
      demandHi: "अन्निगेरी, गदग और विजयपुरा तेल केंद्रों में उच्च मांग।",
      demandKn: "ಅಣ್ಣಿಗೇರಿ, ಗದಗ ಮತ್ತು ವಿಜಯಪುರ ಎಣ್ಣೆ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ.",
      months: "February to April (Peak Rabi arrivals)",
      monthsHi: "फरवरी से अप्रैल (रबी आवक)",
      monthsKn: "ಫೆಬ್ರವರಿ ಯಿಂದ ಏಪ್ರಿಲ್ (ಹಿಂಗಾರು ಆವಕ)",
      msp: "MSP (RMS 2024-25): ₹5,800 / quintal",
      profit: "Net ₹14,000 - ₹24,000 per acre with minimal input cost.",
      profitHi: "न्यूनतम लागत में ₹14,000 - ₹24,000 प्रति एकड़ शुद्ध लाभ।",
      profitKn: "ಕಡಿಮೆ ವೆಚ್ಚದಲ್ಲಿ ಎಕರೆಗೆ ₹೧೪,೦೦೦ - ₹೨೪,೦೦೦ ನಿವ್ವಳ ಲಾಭ."
    }
  },

  chilli: {
    id: "chilli",
    name: "Byadgi Chilli", nameHi: "ब्याडगी मिर्च", nameKn: "ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ",
    tagline: "World-famous GI-tagged commercial spice known for deep red color and mild pungency.",
    taglineHi: "गहरे लाल रंग और हल्की तीखेपन के लिए प्रसिद्ध जीआई-टैग वाली व्यावसायिक मसाला फसल।",
    taglineKn: "ಭೌಗೋಳಿಕ ಮಾನ್ಯತೆ (GI Tag) ಹೊಂದಿರುವ ಆಕರ್ಷಕ ಕೆಂಪು ಬಣ್ಣದ ವಿಶ್ವಪ್ರಸಿದ್ಧ ವಾಣಿಜ್ಯ ಸಾಂಬಾರ ಬೆಳೆ.",
    duration: "150-180 Days", durationHi: "150-180 दिन", durationKn: "೧೫೦-೧೮೦ ದಿನಗಳು",
    climate: "Warm and humid climate during growth, dry warm weather during fruit maturity (20-32°C)",
    climateHi: "वृद्धि के दौरान गर्म व नम, फल पकने के समय शुष्क गर्म मौसम (20-32°C)",
    climateKn: "ಬೆಳವಣಿಗೆಗೆ ಬೆಚ್ಚಗಿನ ಆರ್ದ್ರ ಹವೆ, ಕಾಯಿ ಬಲಿಯುವಾಗ ಒಣ ಬಿಸಿಲಿನ ಹವಾಮಾನ (೨೦-೩೨°C)",
    soil: "Well-drained deep black soils and red loamy soils rich in organic matter (pH 6.5 - 7.5)",
    soilHi: "अच्छी जल निकासी वाली गहरी काली और लाल दोमट मिट्टी",
    soilKn: "ಉತ್ತಮ ಬಸಿದುಹೋಗುವ ಫಲವತ್ತಾದ ಕಪ್ಪು ಮತ್ತು ಕೆಂಪು ಗೋಡು ಮಣ್ಣು",
    demand: "Extremely High across oleoresin extraction and international spice export markets (Byadgi APMC)",
    demandHi: "ओलियोरेसिन निष्कर्षण और अंतरराष्ट्रीय मसाला निर्यात में अत्यधिक मांग (ब्याडगी मंडी)",
    demandKn: "ಬ್ಯಾಡಗಿ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಸಾಂಬಾರ ರಫ್ತು ಕಂಪನಿಗಳಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ",
    stages: [
      { name: "Nursery & Land Prep", nameHi: "नर्सरी व भूमि तैयारी", nameKn: "ಸಸಿಮಡಿ ಮತ್ತು ಭೂಮಿ ಸಿದ್ಧತೆ", dayRange: "Day 0 - 35", actions: "Raise nursery in pro-trays. Deep plough field to 25cm. Broadcast 6-8 tons/acre FYM.", actionsHi: "प्रो-ट्रे में नर्सरी तैयार करें। 25 सेमी गहरी जुताई। 6-8 टन गोबर खाद डालें।", actionsKn: "ಪ್ರೋಟ್ರೆಗಳಲ್ಲಿ ಸಸಿ ಬೆಳೆಸಿ. ೨೫ ಸೆಂ.ಮೀ ಆಳ ಉಳುಮೆ. ಎಕರೆಗೆ ೬-೮ ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ." },
      { name: "Transplanting & Spacing", nameHi: "रोपाई व दूरी", nameKn: "ನಾಟಿ ಮತ್ತು ಅಂತರ", dayRange: "Day 35 - 50", actions: "Transplant 35-day seedlings into ridges. Spacing 60x45 cm or 75x45 cm. Dip roots in bio-fungicide.", actionsHi: "35 दिन के पौधे मेंड़ों पर लगाएं। 60x45 सेमी दूरी। जैव कवकनाशी में जड़ें डुबोएं।", actionsKn: "೩೫ ದಿನದ ಸಸಿಗಳನ್ನು ಸಾಲುಗಳಲ್ಲಿ ನಾಟಿ ಮಾಡಿ. ೬೦x೪೫ ಸೆಂ.ಮೀ ಅಂತರ. ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕದಿಂದ ಬೇರುಪಚಾರ." },
      { name: "Vegetative & Pinching", nameHi: "वानस्पतिक व पिंचिंग", nameKn: "ಸಸ್ಯ ಬೆಳವಣಿಗೆ ಮತ್ತು ತುದಿಕಿಳ್ಳುವುದು", dayRange: "Day 50 - 90", actions: "Pinch terminal shoots at 45 DAT to induce lateral branches. Side-dress first Urea + MOP split.", actionsHi: "45 दिन पर ऊपरी सिरे तोड़ें (पिंचिंग)। यूरिया और एमओपी की पहली खुराक डालें।", actionsKn: "೪೫ನೇ ದಿನ ತುದಿ ಚಿವುಟಿ ಕವಲು ಹೆಚ್ಚಿಸಿ. ಯೂರಿಯಾ ಮತ್ತು ಪೊಟ್ಯಾಷ್ ಗೊಬ್ಬರ ನೀಡಿ." },
      { name: "Flowering & Fruit Set", nameHi: "फूल व फल लगना", nameKn: "ಹೂ ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವುದು", dayRange: "Day 90 - 130", actions: "Spray NAA (Plano-fix 0.25 ml/L) to prevent flower drop. Scout for thrips and mites.", actionsHi: "फूल झड़ने से रोकने के लिए प्लानोफिक्स का छिड़काव। थ्रिप्स और माइट पर नज़र रखें।", actionsKn: "ಹೂವು ಉದುರುವುದನ್ನು ತಡೆಯಲು ಪ್ಲಾನೊಫಿಕ್ಸ್ ಸಿಂಪಡಿಸಿ. ನುಸಿ ಮತ್ತು ಥ್ರಿಪ್ಸ್ ಕೀಟ ನಿಯಂತ್ರಿಸಿ." },
      { name: "Picking & Sun Drying", nameHi: "तुड़ाई व सुखाना", nameKn: "ಕೊಯ್ಲು ಮತ್ತು ಒಣಗಿಸುವಿಕೆ", dayRange: "Day 130 - 180", actions: "Pick fully ripe deep red chillies in 4-5 pickings. Sun dry on clean tarpaulins to preserve shrivelled skin.", actionsHi: "पूरी तरह पकी लाल मिर्च को 4-5 बार तोड़ें। साफ तिरपाल पर धूप में सुखाएं।", actionsKn: "ಚೆನ್ನಾಗಿ ಬಲಿತ ಕೆಂಪು ಮೆಣಸಿನಕಾಯಿಗಳನ್ನು ೪-೫ ಬಾರಿ ಕೀಳಿ. ಶುಭ್ರವಾದ ಟಾರ್ಪಾಲಿನ್ ಮೇಲೆ ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಿ." }
    ],
    fertilizers: {
      basal: "DAP 50 kg + MOP 30 kg + Zinc Sulfate 10 kg + Neem Cake 100 kg/acre at final plowing.",
      basalHi: "डीएपी 50 किग्रा + एमओपी 30 किग्रा + जिंक 10 किग्रा + नीम खली 100 किग्रा/एकड़।",
      basalKn: "ಡಿಎಪಿ ೫೦ ಕೆಜಿ + ಎಂಒಪಿ ೩೦ ಕೆಜಿ + ಜಿಂಕ್ ೧೦ ಕೆಜಿ + ಬೇವಿನ ಹಿಂಡಿ ೧೦೦ ಕೆಜಿ/ಎಕರೆ.",
      topDressing: "Urea 50 kg/acre split into 3 equal doses at 30, 60, and 90 days after transplanting.",
      topDressingHi: "यूरिया 50 किग्रा/एकड़ रोपाई के 30, 60 और 90 दिनों बाद 3 खुराकों में।",
      topDressingKn: "ಯೂರಿಯಾ ೫೦ ಕೆಜಿ ನಾಟಿ ಮಾಡಿದ ೩೦, ೬೦ ಮತ್ತು ೯೦ ನೇ ದಿನಗಳಲ್ಲಿ ಮೂರು ಕಂತುಗಳಲ್ಲಿ ನೀಡಿ.",
      micronutrients: "Foliar spray of 19:19:19 (1%) + Micronutrient mixture (0.5%) at flowering and fruit development.",
      micronutrientsHi: "फूल और फल विकास के समय सूक्ष्म पोषक तत्व मिश्रण (0.5%) का छिड़काव।",
      micronutrientsKn: "ಹೂ ಮತ್ತು ಕಾಯಿ ಕಟ್ಟುವಾಗ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳ ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ."
    },
    water: {
      criticalStage: "Transplanting establishment, flowering, and fruit development.",
      criticalStageHi: "रोपाई स्थापना, फूल आना और फल विकास।",
      criticalStageKn: "ನಾಟಿ ಮಾಡಿದ ಆರಂಭಿಕ ಹಂತ, ಹೂಬಿಡುವ ಹಂತ ಮತ್ತು ಕಾಯಿ ಬೆಳೆಯುವ ಹಂತ.",
      waterNeed: "600-750 mm across lifecycle",
      methods: ["Drip Irrigation with fertigation (Saves 40% water, increases yield by 35%)", "Furrow Irrigation"],
      methodsHi: ["फर्टिगेशन के साथ टपक सिंचाई (40% पानी की बचत, 35% अधिक उपज)", "नाली सिंचाई"],
      methodsKn: ["ಹನಿ ನೀರಾವರಿ ಜೊತೆ ಗೊಬ್ಬರ ಪೂರೈಕೆ (ಶೇ ೪೦ ನೀರು ಉಳಿತಾಯ, ಶೇ ೩೫ ಅಧಿಕ ಇಳುವರಿ)", "ಸಾಲು ನೀರಾವರಿ"]
    },
    diseases: [
      {
        name: "Anthracnose / Fruit Rot", nameHi: "एन्थ्रेक्नोज़ / फल सड़न", nameKn: "ಕಾಯಿ ಕೊಳೆ ರೋಗ (ಆಂಥ್ರಾಕ್ನೋಸ್)",
        symptoms: "Circular sunken black spots on ripe red fruits with concentric rings of acervuli.",
        symptomsHi: "पके लाल फलों पर काले धब्बे, फल का सड़ना।",
        symptomsKn: "ಬಲಿತ ಕೆಂಪು ಕಾಯಿಗಳ ಮೇಲೆ ಕಪ್ಪು ವೃತ್ತಾಕಾರದ ಕಲೆಗಳು, ಕಾಯಿ ಕೊಳೆತು ಒಣಗುವುದು.",
        causes: "Colletotrichum capsici fungus spreading under warm humid rains.",
        causesHi: "कोलेटोट्राइकम कवक।",
        causesKn: "ಮಳೆ ಮತ್ತು ತೇವಾಂಶದ ಹವೆಯಲ್ಲಿ ಹರಡುವ ಶಿಲೀಂಧ್ರ.",
        treatment: "Seed treatment with Thiram (3g/kg). Spray Azoxystrobin (1 ml/L) or Difenoconazole (1 ml/L) or Copper Oxychloride (2.5 g/L).",
        treatmentHi: "एज़ोक्सीस्ट्रोबिन या डाइफेनोकोनाज़ोल का छिड़काव करें।",
        treatmentKn: "ಅಜಾಕ್ಸಿಸ್ಟ್ರೋಬಿನ್ ಅಥವಾ ಡೈಫೆನೊಕೊನಾಜೋಲ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "rhizome_rot"
      },
      {
        name: "Murda Complex / Leaf Curl", nameHi: "मुर्डा कॉम्प्लेक्स / पत्ता मरोड़", nameKn: "ಮುರಡಾ ರೋಗ (ಎಲೆ ಮುದುಡು ಕಾಂಪ್ಲೆಕ್ಸ್)",
        symptoms: "Upward curling by thrips, downward boat-shaped curling by yellow mites; stunted bushy plants.",
        symptomsHi: "थ्रिप्स द्वारा ऊपर की ओर मुड़ना, माइट द्वारा नीचे की ओर मुड़ना।",
        symptomsKn: "ಥ್ರಿಪ್ಸ್‌ನಿಂದ ಎಲೆ ಮೇಲಕ್ಕೆ ಮುದುಡುವುದು, ನುಸಿಯಿಂದ ಎಲೆ ದೋಣಿಯಾಕಾರದಲ್ಲಿ ಕೆಳಕ್ಕೆ ಮುದುಡುವುದು.",
        causes: "Mixed infestation of Chilli Thrips (Scirtothrips dorsalis) and Yellow Mites (Polyphagotarsonemus latus).",
        causesHi: "थ्रिप्स और माइट कीटों का मिलाजुಲಾ प्रकोप।",
        causesKn: "ಥ್ರಿಪ್ಸ್ (ಹೇನು) ಮತ್ತು ನುಸಿ ಕೀಟಗಳ ಜಂಟಿ ಬಾಧೆ.",
        treatment: "Spray Diafenthiuron (250g/acre) or Fipronil (300 ml/acre) for thrips. Spray Spiromesifen (200 ml/acre) for mites.",
        treatmentHi: "थ्रिप्स के लिए डायफेंटियूरॉन और माइट के लिए स्पाइरोमेसिफेन का छिड़काव करें।",
        treatmentKn: "ಥ್ರಿಪ್ಸ್‌ಗೆ ಡಯಾಫೆಂಥಿಯುರಾನ್ ಮತ್ತು ನುಸಿ ಬಾಧೆಗೆ ಸ್ಪೈರೋಮೆಸಿಫೆನ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "leaf_curl"
      }
    ],
    pests: [
      {
        name: "Chilli Thrips & Fruit Borer", nameHi: "मिर्च थ्रिप्स व फल छेदक", nameKn: "ಮೆಣಸಿನಕಾಯಿ ಥ್ರಿಪ್ಸ್ ಮತ್ತು ಕಾಯಿ ಕೊರಕ",
        symptoms: "Crinkled leaves, brown streaks on fruit skin; bored holes in green and red chillies.",
        symptomsHi: "पत्तियों का सिकुड़ना, फलों पर छेद।",
        symptomsKn: "ಎಲೆಗಳು ಸುಕ್ಕುಗಟ್ಟುವುದು, ಕಾಯಿಗಳಲ್ಲಿ ರಂಧ್ರಗಳು ಕಾಣಿಸುವುದು.",
        damage: "Severe quality loss, discolored damaged fruits rejected in export markets.",
        damageHi: "फलों की गुणवत्ता नष्ट होना, निर्यात में अस्वीकृति।",
        damageKn: "ಕಾಯಿಗಳ ಆಕರ್ಷಕ ಬಣ್ಣ ಹಾಳಾಗಿ ಮಾರುಕಟ್ಟೆ ಮೌಲ್ಯ ಕುಸಿಯುವುದು.",
        control: "Install blue and yellow sticky traps (15/acre). Spray Spinetoram 11.7 SC (180 ml/acre) or Chlorantraniliprole (60 ml/acre).",
        controlHi: "नीले और पीले स्टिकी ट्रैप लगाएं। स्पाइनेटोरम का छिड़काव करें।",
        controlKn: "ನೀಲಿ ಮತ್ತು ಹಳದಿ ಅಂಟಿನ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ. ಸ್ಪೈನೆಟೋರಾಮ್ ಸಿಂಪಡಿಸಿ.",
        imageKeyword: "thrips"
      }
    ],
    yields: {
      traditional: "8 - 10 q/acre dry chilli (rainfed traditional)",
      improved: "14 - 16 q/acre dry chilli (Byadgi Dabbi, Byadgi Kaddi, US-341 hybrid)",
      optimized: "20 - 24 q/acre dry chilli (FertiOpt precision drip fertigation & IPM)"
    },
    harvest: {
      when: "Harvest when fruits turn dark deep red and slightly soft to touch.",
      whenHi: "जब मिर्च पूरी तरह गहरी लाल हो जाए।",
      whenKn: "ಮೆಣಸಿನಕಾಯಿಗಳು ಗಾಢ ಕೆಂಪು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿ ಮುಟ್ಟಿದಾಗ ಸ್ವಲ್ಪ ಮೆತ್ತಗಿರುವಾಗ ಕೀಳಿ.",
      how: "Pick ripe fruits by hand along with calyx stalks. Avoid picking half-ripe or green chillies for dry market.",
      howHi: "डंठल सहित हाथ से तोड़ें। हरी मिर्च को लाल मिर्च के साथ न मिलाएं।",
      howKn: "ತೊಟ್ಟು ಸಮೇತ ಕೈಯಿಂದ ಕೀಳಿ. ಹಸಿರು ಕಾಯಿಗಳನ್ನು ಒಣ ಮೆಣಸಿನಕಾಯಿಯೊಂದಿಗೆ ಬೆರೆಸಬೇಡಿ.",
      storage: "Sun dry on cement drying floors or tarpaulins for 8-10 days to achieve characteristic Byadgi wrinkles (10% moisture). Store in cool dry godown.",
      storageHi: "8-10 दिन धूप में सुखाएं ताकि झुर्रीदार रूप आए। सूखे गोदाम में रखें।",
      storageKn: "೮-೧೦ ದಿನ ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಿ ಸುಕ್ಕುಗಟ್ಟಿದ ಬ್ಯಾಡಗಿ ವಿನ್ಯಾಸ ಪಡೆಯಿರಿ (ಶೇ ೧೦ ತೇವಾಂಶ). ತಂಪಾದ ಒಣ ಗೋದಾಮಿನಲ್ಲಿ ಶೇಖರಿಸಿ."
    },
    market: {
      demand: "Extremely High at Byadgi APMC (Asia's largest red chilli market), Hubballi, and Ranebennur.",
      demandHi: "ब्याडगी मंडी (एशिया की सबसे बड़ी लाल मिर्च मंडी) और हुबली में अत्यधिक मांग।",
      demandKn: "ಏಷ್ಯಾದ ಅತಿ ದೊಡ್ಡ ಕೆಂಪು ಮೆಣಸಿನಕಾಯಿ ಮಾರುಕಟ್ಟೆಯಾದ ಬ್ಯಾಡಗಿ ಎಪಿಎಂಸಿಯಲ್ಲಿ ಭಾರಿ ಬೇಡಿಕೆ.",
      months: "January to April (Peak Byadgi red chilli arrivals and auctions)",
      monthsHi: "जनवरी से अप्रैल (चरम नीलामी सीजन)",
      monthsKn: "ಜನವರಿ ಯಿಂದ ಏಪ್ರಿಲ್ (ಗರಿಷ್ಠ ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ ಹರಾಜು ಸೀಸನ್)",
      msp: "Commercial Open Auction: ₹18,000 - ₹35,000 / quintal (based on Color Oleoresin ASTA value)",
      profit: "Net ₹60,000 - ₹1,20,000 per acre with precision export-grade management.",
      profitHi: "सटीक प्रबंधन से ₹60,000 - ₹1,20,000 प्रति एकड़ बंपर शुद्ध लाभ।",
      profitKn: "ಉತ್ತಮ ಬಣ್ಣ ಮತ್ತು ಗುಣಮಟ್ಟ ನಿರ್ವಹಣೆಯಿಂದ ಎಕರೆಗೆ ₹೬೦,೦೦೦ - ₹೧,೨೦,೦೦೦ ಭರ್ಜರಿ ನಿವ್ವಳ ಲಾಭ."
    }
  }

};
