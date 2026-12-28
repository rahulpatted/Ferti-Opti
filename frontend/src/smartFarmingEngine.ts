export interface CropRequirement {
  N: number;
  P: number;
  K: number;
  pH_center: number;
  rainfall_min: number;
  rainfall_max: number;
  temperature_min: number;
  temperature_max: number;
  humidity_min: number;
  humidity_max: number;
  season: string[];
  soil_type: string[];
  water_requirement: 'low' | 'medium' | 'high' | 'very_high' | 'very_low';
  drought_tolerance: 'low' | 'medium' | 'high' | 'very_high' | 'very_low';
  profitability_score: number;
  sustainability_score: number;
}

export const CROP_REQUIREMENTS: Record<string, CropRequirement> = {
  jowar: {
    N: 60, P: 30, K: 20, pH_center: 7.0,
    rainfall_min: 400, rainfall_max: 800,
    temperature_min: 22, temperature_max: 35,
    humidity_min: 30, humidity_max: 65,
    season: ['kharif'], soil_type: ['black', 'loamy'],
    water_requirement: 'low', drought_tolerance: 'high',
    profitability_score: 75, sustainability_score: 85
  },
  maize: {
    N: 120, P: 60, K: 40, pH_center: 6.5,
    rainfall_min: 600, rainfall_max: 1100,
    temperature_min: 18, temperature_max: 35,
    humidity_min: 40, humidity_max: 80,
    season: ['kharif', 'rabi'], soil_type: ['loamy', 'black'],
    water_requirement: 'medium', drought_tolerance: 'medium',
    profitability_score: 70, sustainability_score: 70
  },
  cotton: {
    N: 150, P: 60, K: 60, pH_center: 6.8,
    rainfall_min: 600, rainfall_max: 1200,
    temperature_min: 20, temperature_max: 35,
    humidity_min: 40, humidity_max: 70,
    season: ['kharif'], soil_type: ['black'],
    water_requirement: 'high', drought_tolerance: 'medium',
    profitability_score: 90, sustainability_score: 60
  },
  groundnut: {
    N: 20, P: 40, K: 40, pH_center: 6.2,
    rainfall_min: 500, rainfall_max: 1200,
    temperature_min: 22, temperature_max: 35,
    humidity_min: 35, humidity_max: 70,
    season: ['kharif'], soil_type: ['red', 'sandy'],
    water_requirement: 'medium', drought_tolerance: 'medium',
    profitability_score: 75, sustainability_score: 75
  },
  bengal_gram: {
    N: 20, P: 50, K: 40, pH_center: 7.0,
    rainfall_min: 300, rainfall_max: 700,
    temperature_min: 15, temperature_max: 30,
    humidity_min: 25, humidity_max: 60,
    season: ['rabi'], soil_type: ['black', 'loamy'],
    water_requirement: 'low', drought_tolerance: 'high',
    profitability_score: 65, sustainability_score: 85
  },
  sunflower: {
    N: 60, P: 50, K: 40, pH_center: 6.8,
    rainfall_min: 600, rainfall_max: 1000,
    temperature_min: 20, temperature_max: 35,
    humidity_min: 35, humidity_max: 65,
    season: ['kharif', 'rabi'], soil_type: ['black', 'red'],
    water_requirement: 'medium', drought_tolerance: 'medium',
    profitability_score: 70, sustainability_score: 72
  },
  bajra: {
    N: 50, P: 25, K: 25, pH_center: 6.7,
    rainfall_min: 250, rainfall_max: 700,
    temperature_min: 25, temperature_max: 42,
    humidity_min: 20, humidity_max: 60,
    season: ['kharif'], soil_type: ['sandy', 'black'],
    water_requirement: 'low', drought_tolerance: 'very_high',
    profitability_score: 50, sustainability_score: 85
  },
  wheat: {
    N: 100, P: 50, K: 40, pH_center: 6.8,
    rainfall_min: 400, rainfall_max: 900,
    temperature_min: 10, temperature_max: 25,
    humidity_min: 30, humidity_max: 65,
    season: ['rabi'], soil_type: ['loamy', 'black'],
    water_requirement: 'medium', drought_tolerance: 'low',
    profitability_score: 72, sustainability_score: 68
  },
  toor_dal: {
    N: 25, P: 50, K: 20, pH_center: 6.5,
    rainfall_min: 600, rainfall_max: 1000,
    temperature_min: 20, temperature_max: 35,
    humidity_min: 35, humidity_max: 70,
    season: ['kharif'], soil_type: ['black', 'red'],
    water_requirement: 'medium', drought_tolerance: 'medium',
    profitability_score: 78, sustainability_score: 82
  },
  soybean: {
    N: 30, P: 60, K: 40, pH_center: 6.5,
    rainfall_min: 600, rainfall_max: 1100,
    temperature_min: 20, temperature_max: 32,
    humidity_min: 40, humidity_max: 80,
    season: ['kharif'], soil_type: ['black', 'loamy'],
    water_requirement: 'medium', drought_tolerance: 'low',
    profitability_score: 68, sustainability_score: 78
  },
  rice: {
    N: 120, P: 60, K: 60, pH_center: 6.0,
    rainfall_min: 1100, rainfall_max: 2500,
    temperature_min: 22, temperature_max: 35,
    humidity_min: 60, humidity_max: 95,
    season: ['kharif'], soil_type: ['clayey', 'loamy'],
    water_requirement: 'very_high', drought_tolerance: 'very_low',
    profitability_score: 65, sustainability_score: 55
  },
  sugarcane: {
    N: 250, P: 100, K: 120, pH_center: 7.0,
    rainfall_min: 1200, rainfall_max: 2500,
    temperature_min: 20, temperature_max: 38,
    humidity_min: 50, humidity_max: 85,
    season: ['annual'], soil_type: ['loamy', 'black'],
    water_requirement: 'very_high', drought_tolerance: 'very_low',
    profitability_score: 85, sustainability_score: 45
  }
};

export const CROP_PRIORITY: Record<string, number> = {
  sugarcane: 12, rice: 11, wheat: 10, cotton: 9, maize: 8,
  sunflower: 7, soybean: 6, bajra: 5, groundnut: 4,
  bengal_gram: 3, toor_dal: 2, jowar: 1
};

export const DIVERSITY_BONUS: Record<string, number> = {
  groundnut: 0, jowar: 2, maize: 2, cotton: 1.5, bengal_gram: 1,
  sunflower: 1.5, toor_dal: 1, wheat: 2, bajra: 1.5, soybean: 1.5,
  rice: 2, sugarcane: 2.5
};

export const DISTRICT_CROP_PRIORITY: Record<string, Record<string, number>> = {
  gadag: { jowar: 15, cotton: 12, groundnut: 10, toor_dal: 8 },
  dharwad: { maize: 15, wheat: 10, bengal_gram: 8, cotton: 7, sunflower: 5 },
  belagavi: { sugarcane: 15, wheat: 12, maize: 10, bengal_gram: 7, soybean: 6 },
  haveri: { maize: 12, wheat: 10 },
  vijayapura: { bengal_gram: 14, jowar: 12, wheat: 10, sunflower: 8, toor_dal: 7 },
  kalaburagi: { toor_dal: 15, jowar: 12, bengal_gram: 10, cotton: 8, groundnut: 6 },
  raichur: { rice: 15, cotton: 12, toor_dal: 9, groundnut: 7, jowar: 5 },
  koppal: { jowar: 13, cotton: 10, groundnut: 9, toor_dal: 7, bajra: 6 },
  ballari: { cotton: 14, groundnut: 11, jowar: 9, toor_dal: 7, bajra: 5 },
  mysuru: { sugarcane: 14, rice: 12, maize: 9, soybean: 6 },
  tumakuru: { groundnut: 13, sunflower: 10, jowar: 8, bengal_gram: 7, cotton: 5 },
  shivamogga: { rice: 14, maize: 12, sugarcane: 10, soybean: 7, toor_dal: 5 }
};

export const DISTRICT_MARKET_PRICES: Record<string, Record<string, number>> = {
  gadag: { cotton: 7200, jowar: 3100, groundnut: 5600, toor_dal: 6200, sunflower: 5100, bengal_gram: 5100 },
  dharwad: { maize: 2350, wheat: 2300, bengal_gram: 5200, cotton: 6900, sunflower: 5050 },
  haveri: { cotton: 6800, maize: 2250, toor_dal: 6100, groundnut: 5450, jowar: 3050 },
  belagavi: { sugarcane: 330, wheat: 2310, maize: 2300, soybean: 4100 },
  vijayapura: { bengal_gram: 5300, jowar: 3200, wheat: 2325, sunflower: 5150, toor_dal: 6300 },
  kalaburagi: { toor_dal: 6400, jowar: 3150, bengal_gram: 5250, cotton: 7100 },
  raichur: { rice: 2150, cotton: 7050, toor_dal: 6050, groundnut: 5500 },
  mysuru: { sugarcane: 325, rice: 2200, maize: 2280, soybean: 4050 }
};

export const MSP_DATA: Record<string, number> = {
  jowar: 3371, maize: 2090, cotton: 6620, groundnut: 6377, bengal_gram: 5440,
  sunflower: 6760, bajra: 2500, wheat: 2275, toor_dal: 7000, soybean: 4600,
  rice: 2183, sugarcane: 315
};

export const MARKET_VOLATILITY_DATA: Record<string, { volatility_score: number; demand_stability: number }> = {
  jowar: { volatility_score: 40, demand_stability: 70 },
  maize: { volatility_score: 45, demand_stability: 72 },
  cotton: { volatility_score: 75, demand_stability: 80 },
  groundnut: { volatility_score: 60, demand_stability: 72 },
  bengal_gram: { volatility_score: 50, demand_stability: 75 },
  sunflower: { volatility_score: 55, demand_stability: 68 },
  bajra: { volatility_score: 30, demand_stability: 65 },
  wheat: { volatility_score: 20, demand_stability: 90 },
  toor_dal: { volatility_score: 55, demand_stability: 74 },
  soybean: { volatility_score: 58, demand_stability: 70 },
  rice: { volatility_score: 25, demand_stability: 92 },
  sugarcane: { volatility_score: 20, demand_stability: 88 }
};

export const FERTILIZER_PRICES: Record<string, number> = {
  Urea: 6, DAP: 27, MOP: 28, SSP: 8,
  ZnSO4: 45, FeSO4: 22, MnSO4: 38, Gypsum: 5, Borax: 60
};

export const FERTILIZER_INFLATION_INDEX: Record<string, number> = {
  Urea: 1.00, DAP: 1.18, MOP: 1.22, SSP: 1.08, ZnSO4: 1.12, Gypsum: 1.05, Borax: 1.10
};

export const IRRIGATION_COST_RATES: Record<string, number> = {
  borewell: 3000, farm_pond: 1800, drip_irrigation: 8000, sprinkler: 4500, canal: 1500,
  electric_pump: 3000, diesel_pump: 5000
};

export const IRRIGATION_NEED_FACTOR: Record<string, number> = {
  very_high: 1.5, high: 1.0, medium: 0.6, low: 0.3, very_low: 0.0
};

export const CLIMATE_YIELD_FACTORS: Record<string, any> = {
  Excellent: 1.10, Good: 1.00, Moderate: 0.85, Poor: 0.70, "Very Poor": 0.55,
  drought_bonus: { very_high: 0.10, high: 0.05, medium: 0.00, low: -0.05, very_low: -0.10 }
};

export const MICRONUTRIENT_THRESHOLDS: Record<string, any> = {
  Zn: { deficient: 0.6, low: 1.2, unit: 'mg/kg', fertilizer: 'Zinc Sulphate (ZnSO4)', dose_kg_ha: 25, timing: 'Apply at basal dose (sowing)' },
  Fe: { deficient: 4.5, low: 6.0, unit: 'mg/kg', fertilizer: 'Ferrous Sulphate (FeSO4)', dose_kg_ha: 20, timing: 'Foliar spray at vegetative stage (0.5% solution)' },
  Mn: { deficient: 2.0, low: 3.5, unit: 'mg/kg', fertilizer: 'Manganese Sulphate (MnSO4)', dose_kg_ha: 15, timing: 'Apply at basal or foliar spray at tillering' },
  S: { deficient: 10.0, low: 20.0, unit: 'mg/kg', fertilizer: 'Gypsum (CaSO4·2H₂O)', dose_kg_ha: 40, timing: 'Apply at basal dose; important for oilseeds & pulses' },
  B: { deficient: 0.5, low: 1.0, unit: 'mg/kg', fertilizer: 'Borax (Na₂B₄O₇·10H₂O)', dose_kg_ha: 10, timing: 'Apply at basal or foliar spray at flowering stage' }
};

export const CROP_STANDARD_YIELD: Record<string, number> = {
  jowar: 15, maize: 40, cotton: 20, groundnut: 20, bengal_gram: 12,
  sunflower: 15, bajra: 20, wheat: 35, toor_dal: 15, soybean: 20, rice: 40, sugarcane: 800
};

export const CROP_STAGE_NUTRIENT_PRIORITY = {
  'Basal Dose': { das: 0, primary_nutrient: 'Phosphorus (P) + Potassium (K) + 1/3 Nitrogen (N)', rationale: 'Foundation nutrients: P for root establishment, K for cell strength, N kick-start.', application: 'Broadcast and incorporate before sowing.' },
  'Vegetative Stage': { das: 25, primary_nutrient: 'Nitrogen (N)', rationale: 'Peak vegetative growth demands N for leaf area development and photosynthesis.', application: 'Side-dress urea in bands along crop rows.' },
  'Flowering Stage': { das: 50, primary_nutrient: 'Phosphorus (P) + Nitrogen (N)', rationale: 'P drives flower/fruit set and reproductive organ development; N sustains canopy.', application: 'Top-dress urea; foliar P spray if deficient.' },
  'Grain Filling Stage': { das: 70, primary_nutrient: 'Potassium (K)', rationale: 'K strengthens grain, improves quality, starch synthesis and disease resistance.', application: 'Foliar K spray or soil application if needed.' }
};

export const SPLIT_APPLICATION_SCHEDULE: Record<string, Record<string, { N: number; P: number; K: number }>> = {
  default: {
    'Basal Dose (Sowing)': { N: 0.33, P: 1.00, K: 1.00 },
    'Vegetative Stage (30 DAS)': { N: 0.33, P: 0.00, K: 0.00 },
    'Flowering Stage (50 DAS)': { N: 0.17, P: 0.00, K: 0.00 },
    'Grain Filling Stage (70 DAS)': { N: 0.17, P: 0.00, K: 0.00 }
  },
  rice: {
    'Basal Dose (Transplanting)': { N: 0.25, P: 1.00, K: 0.50 },
    'Tillering (21 DAT)': { N: 0.50, P: 0.00, K: 0.50 },
    'Panicle Initiation (45 DAT)': { N: 0.25, P: 0.00, K: 0.00 },
    'Heading Stage (60 DAT)': { N: 0.00, P: 0.00, K: 0.00 }
  },
  sugarcane: {
    'Basal Dose (Planting)': { N: 0.25, P: 1.00, K: 0.50 },
    'Grand Growth (60 DAP)': { N: 0.50, P: 0.00, K: 0.50 },
    'Maturity Phase (120 DAP)': { N: 0.25, P: 0.00, K: 0.00 }
  },
  cotton: {
    'Basal Dose (Sowing)': { N: 0.25, P: 1.00, K: 1.00 },
    'Squaring Stage (45 DAS)': { N: 0.50, P: 0.00, K: 0.00 },
    'Boll Development (75 DAS)': { N: 0.25, P: 0.00, K: 0.00 }
  },
  wheat: {
    'Basal Dose (Sowing)': { N: 0.50, P: 1.00, K: 1.00 },
    'Crown Root (21 DAS)': { N: 0.25, P: 0.00, K: 0.00 },
    'Jointing Stage (45 DAS)': { N: 0.25, P: 0.00, K: 0.00 }
  }
};

export const ORGANIC_SOURCES = {
  FYM: { N: 0.005, P: 0.002, K: 0.005, dose_t_ha: 10, benefit: 'Improves soil organic carbon, water retention, and microbial activity.' },
  Compost: { N: 0.015, P: 0.007, K: 0.010, dose_t_ha: 5, benefit: 'Releases nutrients slowly; reduces chemical fertilizer need by 20–30%.' },
  Biofertilizer_Rhizobium: { N: 0, P: 0, K: 0, dose_t_ha: 0.001, benefit: 'Fixes atmospheric N for legumes (bengal_gram, soybean, groundnut, toor_dal).', applicable_crops: ['bengal_gram', 'soybean', 'groundnut', 'toor_dal'] },
  Biofertilizer_PSB: { N: 0, P: 0, K: 0, dose_t_ha: 0.001, benefit: 'Phosphate-solubilising bacteria; improves P availability from soil reserves.' }
};

export interface CropScore {
  crop: string;
  adjusted_score: number;
  confidence: number;
  suitability_tag: string;
  risk_level: string;
  deficit: number;
  ph_penalty: number;
  climate_compatibility: string;
  economic_score: number;
  water_risk: string;
  district_priority: number;
  sustainability_score: number;
  district_priority_bonus: number;
  economic_bonus: number;
  sustainability_bonus: number;
  climate_penalty: number;
  water_risk_penalty: number;
  weather_score_bonus: number;
  crop_climate_match: string;
}

export interface RecommendationResult {
  recommended_crop: string;
  confidence: number;
  suitability_score: number;
  suitability_tag: string;
  risk_level: string;
  climate_compatibility: string;
  economic_score: number;
  water_risk: string;
  district_priority: number;
  sustainability_score: number;
  district_priority_bonus: number;
  economic_bonus: number;
  sustainability_bonus: number;
  climate_penalty: number;
  water_risk_penalty: number;
  weather_score_bonus: number;
  crop_climate_match: string;
  weather_score: number | null;
  climate_risk: string | null;
  top_3_crops: CropScore[];
  summary: string;
  advisory: string;
}

const ENGINE_TRANSLATIONS = {
  en: {
    jowar: "Jowar", maize: "Maize", cotton: "Cotton", groundnut: "Groundnut",
    bengal_gram: "Bengal Gram", sunflower: "Sunflower", toor_dal: "Toor Dal",
    wheat: "Wheat", bajra: "Bajra", soybean: "Soybean", rice: "Rice", sugarcane: "Sugarcane",
    highly_suitable: "Highly Suitable", moderately_suitable: "Moderately Suitable", marginally_suitable: "Marginally Suitable",
    low_risk: "Low Risk", medium_risk: "Medium Risk", high_risk: "High Risk",
    optimal: "Optimal", mild_deficit: "Mild Deficit", moderate_deficit: "Moderate Deficit", severe_deficit: "Severe Deficit",
    highly_profitable: "Highly Profitable", profitable: "Profitable", moderate: "Moderate", low_profit_risky: "Low Profit / Risky",
    acidicSoil: "Soil is acidic -> Apply Lime before crop selection",
    alkalineSoil: "Soil is alkaline -> Apply Gypsum",
    lowN: "Nitrogen is low -> Prefer legumes like Groundnut",
    lowP: "Phosphorus is low -> Use DAP fertilizer",
    lowK: "Potassium is low -> Apply MOP fertilizer",
    balancedSoil: "Soil is in balanced condition",
    phHighlyAcidic: "Soil is highly acidic (pH {ph}). Recommendation: Apply Lime to neutralize soil before using fertilizers.",
    phHighlyAlkaline: "Soil is highly alkaline (pH {ph}). Recommendation: Apply Gypsum or Sulfur to lower pH.",
    phOptimal: "Soil pH ({ph}) is in the optimal range.",
    lowPhosphorusReasonDAP: "Low Phosphorus (Deficit: {deficit} kg/acre). Supplying DAP which also contributes {n_dap} kg/acre of physical Nitrogen.",
    lowPhosphorusReasonSSP: "Low Phosphorus (Deficit: {deficit} kg/acre). Supplying SSP (no additional Nitrogen contribution from SSP).",
    lowNitrogenReasonAfterDAP: "Low Nitrogen (Remaining effective deficit after DAP's N contribution: {deficit} kg/acre). Supplying Urea.",
    lowNitrogenReasonAfterSSP: "Low Nitrogen (Deficit: {deficit} kg/acre — SSP provides no Nitrogen). Supplying Urea.",
    nitrogenCoveredByDAP: "Nitrogen deficit ({deficit} kg/acre) is fully covered by the Nitrogen contribution from the applied DAP.",
    nitrogenCoveredBySSP: "Note: SSP provides no Nitrogen. Full Nitrogen deficit ({deficit} kg/acre) must be supplied via Urea.",
    lowPotassiumReason: "Low Potassium (Deficit: {deficit} kg/acre). Supplying MOP.",
    optimalNPK: "Soil N, P, K levels are within the optimal range for this crop.",
    highUreaWarning: "[WARNING] High Urea: Applying more than 40 kg/acre may burn seeds/roots.",
    highMopWarning: "[WARNING] High MOP: Ensure adequate soil moisture during application.",
    basalDose: "Apply entire {psource} and MOP as basal dose at the time of sowing.",
    splitUreaHigh: "Split Urea into 3 doses to avoid plant burn: 1/3 at sowing, 1/3 at 30 days, 1/3 at 45 days.",
    splitUreaNormal: "Split Urea into 2 doses: 50% at sowing and 50% at 30 days as top dressing.",
    noTimingNeeded: "No specific timing advice needed.",
    summary: "{crop} is recommended with {confidence}% confidence and a suitability score of {suitability_score}/10."
  },
  hi: {
    jowar: "ज्वार", maize: "मक्का", cotton: "कपास", groundnut: "मूंगफली",
    bengal_gram: "चना", sunflower: "सूरजमुखी", toor_dal: "अरहर दाल",
    wheat: "गेहूं", bajra: "बाजरा", soybean: "सोयाबीन", rice: "चावल", sugarcane: "गन्ना",
    highly_suitable: "अत्यधिक उपयुक्त", moderately_suitable: "मध्यम उपयुक्त", marginally_suitable: "आंशिक रूप से उपयुक्त",
    low_risk: "कम जोखिम", medium_risk: "मध्यम जोखिम", high_risk: "उच्च जोखिम",
    optimal: "अनुकूलतम", mild_deficit: "कम कमी", moderate_deficit: "मध्यम कमी", severe_deficit: "गंभीर कमी",
    highly_profitable: "अत्यधिक लाभदायक", profitable: "लाभदायक", moderate: "सामान्य", low_profit_risky: "कम लाभ / जोखिम भरा",
    acidicSoil: "मिट्टी अम्लीय है -> फसल चयन से पहले चूना (Lime) डालें",
    alkalineSoil: "मिट्टी क्षारीय है -> जिप्सम (Gypsum) डालें",
    lowN: "नाइट्रोजन कम है -> मूंगफली जैसी फलियों वाली फसलों को प्राथमिकता दें",
    lowP: "फास्फोरस कम है -> डीएपी (DAP) उर्वरक का उपयोग करें",
    lowK: "पोटेशियम कम है -> एमओपी (MOP) उर्वरक का उपयोग करें",
    balancedSoil: "मिट्टी संतुलित स्थिति में है",
    phHighlyAcidic: "मिट्टी अत्यधिक अम्लीय है (pH {ph})। सिफारिश: उर्वरकों का उपयोग करने से पहले मिट्टी को उदासीन करने के लिए चूना डालें।",
    phHighlyAlkaline: "मिट्टी अत्यधिक क्षारीय है (pH {ph})। सिफारिश: pH कम करने के लिए जिप्सम या सल्फर का उपयोग करें।",
    phOptimal: "मिट्टी का pH ({ph}) अनुकूलतम सीमा में है।",
    lowPhosphorusReasonDAP: "कम फास्फोरस (कमी: {deficit} किग्रा/एकड़)। डीएपी की आपूर्ति की जा रही है जो {n_dap} किग्रा/एकड़ भौतिक नाइट्रोजन भी प्रदान करता है।",
    lowPhosphorusReasonSSP: "कम फास्फोरस (कमी: {deficit} किग्रा/एकड़)। एसएसपी की आपूर्ति की जा रही है (एसएसपी से कोई नाइट्रोजन नहीं)।",
    lowNitrogenReasonAfterDAP: "कम नाइट्रोजन (डीएपी के नाइट्रोजन योगदान के बाद शेष कमी: {deficit} किग्रा/एकड़)। यूरिया की आपूर्ति की जा रही है।",
    lowNitrogenReasonAfterSSP: "कम नाइट्रोजन (कमी: {deficit} किग्रा/एकड़ — एसएसपी से नाइट्रोजन नहीं मिलता)। यूरिया की आपूर्ति की जा रही है।",
    nitrogenCoveredByDAP: "नाइट्रोजन की कमी ({deficit} किग्रा/एकड़) पूरी तरह से लागू डीएपी के नाइट्रोजन योगदान से पूरी हो जाती है।",
    nitrogenCoveredBySSP: "एसएसपी नाइट्रोजन प्रदान नहीं करता। पूरी नाइट्रोजन कमी ({deficit} किग्रा/एकड़) यूरिया से पूरी करनी होगी।",
    lowPotassiumReason: "कम पोटेशियम (कमी: {deficit} किग्रा/एकड़)। एमओपी की आपूर्ति की जा रही है।",
    optimalNPK: "इस फसल के लिए मिट्टी में नाइट्रोजन, फास्फोरस और पोटेशियम (NPK) का स्तर अनुकूलतम सीमा में है।",
    highUreaWarning: "[चेतावनी] अत्यधिक यूरिया: 40 किग्रा/एकड़ से अधिक डालने से बीज/जड़ें जल सकती हैं।",
    highMopWarning: "[चेतावनी] अत्यधिक एमओपी: छिड़काव के दौरान मिट्टी में पर्याप्त नमी सुनिश्चित करें।",
    basalDose: "बुआई के समय बेसल खुराक के रूप में पूरी {psource} और एमओपी डालें।",
    splitUreaHigh: "पौधों को जलने से बचाने के लिए यूरिया को 3 खुराकों में बांटें: 1/3 बुआई के समय, 1/3 30 दिनों पर, 1/3 45 दिनों पर।",
    splitUreaNormal: "यूरिया को 2 खुराकों में बांटें: 50% बुआई के समय और 50% 30 दिनों पर टॉप ड्रेसिंग के रूप में।",
    noTimingNeeded: "किसी विशेष समय की सलाह की आवश्यकता नहीं है।",
    summary: "{crop} को {confidence}% विश्वास और {suitability_score}/10 के उपयुक्तता स्कोर के साथ अनुशंसित किया गया है।"
  },
  kn: {
    jowar: "ಜೋಳ", maize: "ಮೆಕ್ಕೆಜೋಳ", cotton: "ಹತ್ತಿ", groundnut: "ಕಡಲೆಕಾಯಿ",
    bengal_gram: "ಕಡಲೆ", sunflower: "ಸೂರ್ಯಕಾಂತಿ", toor_dal: "ತೊಗರಿ ಬೇಳೆ",
    wheat: "ಗೋಧಿ", bajra: "ಸಜ್ಜೆ", soybean: "ಸೋಯಾಬೀನ್", rice: "ಭತ್ತ", sugarcane: "ಕಬ್ಬು",
    highly_suitable: "ಹೆಚ್ಚು ಸೂಕ್ತ", moderately_suitable: "ಮಧ್ಯಮ ಸೂಕ್ತ", marginally_suitable: "ಸ್ವಲ್ಪ ಸೂಕ್ತ",
    low_risk: "ಕಡಿಮೆ ಅಪಾಯ", medium_risk: "ಮಧ್ಯಮ ಅಪಾಯ", high_risk: "ಹೆಚ್ಚಿನ ಅಪಾಯ",
    optimal: "ಅತ್ಯುತ್ತಮ", mild_deficit: "ಸ್ವಲ್ಪ ಕೊರತೆ", moderate_deficit: "ಮಧ್ಯಮ ಕೊರತೆ", severe_deficit: "ತೀವ್ರ ಕೊರತೆ",
    highly_profitable: "ಹೆಚ್ಚು ಲಾಭದಾಯಕ", profitable: "ಲಾಭದಾಯಕ", moderate: "ಮಧ್ಯಮ", low_profit_risky: "ಕಡಿಮೆ ಲಾಭ / ಅಪಾಯಕಾರಿ",
    acidicSoil: "ಮಣ್ಣು ಆಮ್ಲೀಯವಾಗಿದೆ -> ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡುವ ಮುನ್ನ ಸುಣ್ಣ (Lime) ಬಳಸಿ",
    alkalineSoil: "ಮಣ್ಣು ಕ್ಷಾರೀಯವಾಗಿದೆ -> ಜಿಪ್ಸಮ್ (Gypsum) ಬಳಸಿ",
    lowN: "ಸಾರಜನಕ ಕಡಿಮೆ ಇದೆ -> ಕಡಲೆಕಾಯಿಯಂತಹ ದ್ವಿದಳ ಧಾನ್ಯಗಳಿಗೆ ಆದ್ಯತೆ ನೀಡಿ",
    lowP: "ರಂಜಕ ಕಡಿಮೆ ಇದೆ -> ಡಿಎಪಿ (DAP) ರಸಗೊಬ್ಬರ ಬಳಸಿ",
    lowK: "ಪೊಟ್ಯಾಸಿಯಮ್ ಕಡಿಮೆ ಇದೆ -> ಎಂಒಪಿ (MOP) ರಸಗೊಬ್ಬರ ಬಳಸಿ",
    balancedSoil: "ಮಣ್ಣು ಸಮತೋಲನ ಸ್ಥಿತಿಯಲ್ಲಿದೆ",
    phHighlyAcidic: "ಮಣ್ಣು ಹೆಚ್ಚು ಆಮ್ಲೀಯವಾಗಿದೆ (pH {ph}). ಶಿಫಾರಸು: ರಸಗೊಬ್ಬರಗಳನ್ನು ಬಳಸುವ ಮೊದಲು ಮಣ್ಣನ್ನು ತಟಸ್ಥಗೊಳಿಸಲು ಸುಣ್ಣವನ್ನು ಹಾಕಿ.",
    phHighlyAlkaline: "ಮಣ್ಣು ಹೆಚ್ಚು ಕ್ಷಾರೀಯವಾಗಿದೆ (pH {ph}). ಶಿಫಾರಸು: pH ಕಡಿಮೆ ಮಾಡಲು ಜಿಪ್ಸಮ್ ಅಥವಾ ಗಂಧಕವನ್ನು ಬಳಸಿ.",
    phOptimal: "ಮಣ್ಣಿನ pH ({ph}) ಅತ್ಯುತ್ತಮ ವ್ಯಾಪ್ತಿಯಲ್ಲಿಿದೆ.",
    lowPhosphorusReasonDAP: "ರಂಜಕದ ಕೊರತೆ (ಕೊರತೆ: {deficit} kg/acre). ಡಿಎಪಿ ಪೂರೈಸಲಾಗುತ್ತಿದೆ, ಇದು {n_dap} kg/acre ಸಾರಜನಕವನ್ನೂ ಒದಗಿಸುತ್ತದೆ.",
    lowPhosphorusReasonSSP: "ರಂಜಕದ ಕೊರತೆ (ಕೊರತೆ: {deficit} kg/acre). ಎಸ್ಎಸ್ಪಿ ಪೂರೈಸಲಾಗುತ್ತಿದೆ (ಎಸ್ಎಸ್ಪಿಯಿಂದ ಹೆಚ್ಚುವರಿ ಸಾರಜನಕ ಇಲ್ಲ).",
    lowNitrogenReasonAfterDAP: "ಸಾರಜನಕ ಕೊರತೆ (ಡಿಎಪಿ ನಾಯ್ಟ್ರೋಜನ್ ಕೊಡುಗೆ ನಂತರ ಉಳಿದ: {deficit} kg/acre). ಯೂರಿಯಾ ಪೂರೈಸಲಾಗುತ್ತಿದೆ.",
    lowNitrogenReasonAfterSSP: "ಸಾರಜನಕ ಕೊರತೆ ({deficit} kg/acre — ಎಸ್ಎಸ್ಪಿ ಸಾರಜನಕ ನೀಡುವುದಿಲ್ಲ). ಯೂರಿಯಾ ಪೂರೈಸಲಾಗುತ್ತಿದೆ.",
    nitrogenCoveredByDAP: "ಸಾರಜನಕದ ಕೊರತೆಯು ({deficit} kg/acre) ಡಿಎಪಿಯ ನಾಯ್ಟ್ರೋಜನ್ ಕೊಡುಗೆಯಿಂದ ಸಂಪೂರ್ಣ ಸರಿದೂಗಿಸಲ್ಪಟ್ಟಿದೆ.",
    nitrogenCoveredBySSP: "ಎಸ್ಎಸ್ಪಿ ಸಾರಜನಕ ನೀಡುವುದಿಲ್ಲ. ಸಂಪೂರ್ಣ ಸಾರಜನಕ ಕೊರತೆ ({deficit} kg/acre) ಯೂರಿಯಾ ಮೂಲಕ ಒದಗಿಸಬೇಕು.",
    lowPotassiumReason: "ಪೊಟ್ಯಾಸಿಯಮ್ ಕೊರತೆ (ಕೊರತೆ: {deficit} kg/acre). ಎಂಒಪಿ ಪೂರೈಸಲಾಗುತ್ತಿದೆ.",
    optimalNPK: "ಈ ಬೆಳೆಗೆ ಮಣ್ಣಿನ N, P, K ಮಟ್ಟಗಳು ಅತ್ಯುತ್ತಮ ವ್ಯಾಪ್ತಿಯಲ್ಲಿವೆ.",
    highUreaWarning: "[ಎಚ್ಚರಿಕೆ] ಹೆಚ್ಚಿನ ಯೂರಿಯಾ: 40 kg/acre ಕ್ಕಿಂತ ಹೆಚ್ಚು ಬಳಸಿದರೆ ಬೀಜ/ಬೇರುಗಳು ಸುಡಬಹುದು.",
    highMopWarning: "[ಎಚ್ಚರಿಕೆ] ಹೆಚ್ಚಿನ ಎಂಒಪಿ: ಬಳಸುವಾಗ ಮಣ್ಣಿನಲ್ಲಿ ಸಾಕಷ್ಟು ತೇವಾಂಶ ಇರುವುದನ್ನು kh ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
    basalDose: "ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಸಂಪೂರ್ಣ {psource} ಮತ್ತು ಎಂಒಪಿಯನ್ನು ಮೂಲ ಡೋಸ್ ಆಗಿ ಬಳಸಿ.",
    splitUreaHigh: "ಬೆಳೆ ಸುಡುವುದನ್ನು ತಡೆಯಲು ಯೂರಿಯಾವನ್ನು 3 ಕಂತುಗಳಲ್ಲಿ ಬಳಸಿ: 1/3 ಬಿತ್ತನೆ ಸಮಯ, 1/3 30 ದಿನಕ್ಕೆ, 1/3 45 ದಿನಕ್ಕೆ.",
    splitUreaNormal: "ಯೂರಿಯಾವನ್ನು 2 ಕಂತುಗಳಲ್ಲಿ ಬಳಸಿ: 50% ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಮತ್ತು 50% 30 ದಿನಗಳ ನಂತರ ಮೇಲುಗೊಬ್ಬರವಾಗಿ.",
    noTimingNeeded: "ಯಾವುದೇ ನಿರ್ದಿಷ್ಟ ಸಮಯದ ಸಲಹೆ ಅಗತ್ಯವಿಲ್ಲ.",
    summary: "{crop} ಅನ್ನು {confidence}% ವಿಶ್ವಾಸ ಮತ್ತು {suitability_score}/10 ರ ಸೂಕ್ತತೆಯ ಸ್ಕೋರ್‌ನೊಂದಿಗೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ."
  }
};

function getEngineText(key: string, lang: 'en' | 'hi' | 'kn', params: Record<string, any> = {}): string {
  const dictionary = ENGINE_TRANSLATIONS[lang] || ENGINE_TRANSLATIONS['en'];
  let text = (dictionary as any)[key] || (ENGINE_TRANSLATIONS['en'] as any)[key] || key;
  
  for (const [pKey, pVal] of Object.entries(params)) {
    text = text.replace(new RegExp(`{${pKey}}`, 'g'), String(pVal));
  }
  return text;
}

export function getLocalizedCropName(crop: string, lang: 'en' | 'hi' | 'kn'): string {
  const key = crop.toLowerCase().replace(/\s+/g, '_');
  return getEngineText(key, lang);
}

export interface WeatherResult {
  weather_score: number;
  weather_condition: string;
  climate_risk: string;
  drought_risk: string;
  flood_risk: string;
  heat_stress: string;
  cold_stress: string;
  fungal_risk: string;
  pest_probability: string;
  crop_climate_match: string;
  weather_advisory: string[];
  priority_alerts: string[];
  recommended_actions: string[];
}

export function analyzeWeatherIntelligence(
  rainfall: number,
  temperature: number,
  humidity: number,
  crop: string = '',
  _season: string = '',
  lang: 'en' | 'hi' | 'kn' = 'en'
): WeatherResult {
  const is_drought = rainfall < 350;
  const drought_risk = is_drought ? "High" : (rainfall < 500 ? "Moderate" : "Low");
  
  const is_flood = rainfall > 1500;
  const flood_risk = is_flood ? "High" : (rainfall > 1200 ? "Moderate" : "Low");
  
  const heat_stress = temperature >= 38 ? "High" : (temperature > 35 ? "Moderate" : "Low");
  const cold_stress = temperature < 15 ? "High" : (temperature < 20 ? "Moderate" : "Low");
  const fungal_risk = humidity >= 80 ? "High" : (humidity > 70 ? "Moderate" : "Low");
  
  let pest_probability = "Low";
  if (humidity > 70 && temperature > 30) {
    pest_probability = "High";
  } else if (humidity > 60 || temperature > 25) {
    pest_probability = "Moderate";
  }

  // Weather suitability score (out of 100)
  let rainfall_penalty = 0;
  if (rainfall < 500) {
    rainfall_penalty = Math.min(40, ((500 - rainfall) / 500) * 50);
  } else if (rainfall > 1200) {
    rainfall_penalty = Math.min(40, ((rainfall - 1200) / 1200) * 40);
  }

  let temp_penalty = 0;
  if (temperature < 20) {
    temp_penalty = Math.min(30, (20 - temperature) * 3);
  } else if (temperature > 35) {
    temp_penalty = Math.min(30, (temperature - 35) * 3.5);
  }

  let hum_penalty = 0;
  if (humidity < 50) {
    hum_penalty = Math.min(30, (50 - humidity) * 1);
  } else if (humidity > 70) {
    hum_penalty = Math.min(30, (humidity - 70) * 1);
  }

  const weather_score = Math.max(10, Math.min(100, Math.round(100 - (rainfall_penalty + temp_penalty + hum_penalty))));

  const weather_condition = weather_score >= 80 ? "Favorable" : (weather_score >= 60 ? "Moderate Stress" : "High Risk");

  const climate_risk = (drought_risk === "High" || flood_risk === "High" || heat_stress === "High" || cold_stress === "High" || fungal_risk === "High") ? "High" :
                       (drought_risk === "Moderate" || flood_risk === "Moderate" || heat_stress === "Moderate" || cold_stress === "Moderate" || fungal_risk === "Moderate") ? "Moderate" : "Low";

  // Match crop climate
  let crop_climate_match = "Unknown";
  if (crop) {
    const temp_ok = temperature >= 20 && temperature <= 35;
    const rain_ok = rainfall >= 500 && rainfall <= 1200;
    const hum_ok = humidity >= 50 && humidity <= 70;
    const match_score = (temp_ok ? 1 : 0) + (rain_ok ? 1 : 0) + (hum_ok ? 1 : 0);
    crop_climate_match = match_score === 3 ? "Highly Suitable" : (match_score === 2 ? "Moderately Suitable" : "Unsuitable");
  }

  // Translating advisories
  const trans = {
    en: {
      drought_high: `Drought conditions detected due to extremely low rainfall (${rainfall} mm).`,
      drought_mod: `Low rainfall detected (${rainfall} mm). Soil moisture conservation is critical.`,
      flood_high: `Critical flood risk detected due to torrential rainfall (${rainfall} mm).`,
      flood_mod: `Excessive rainfall detected (${rainfall} mm), which may cause waterlogging.`,
      heat_high: `Extreme heat stress (${temperature}°C) detected. High risk of crop dehydration.`,
      heat_mod: `High temperature stress (${temperature}°C) detected.`,
      cold_high: `Severe cold stress (${temperature}°C) detected. Growth might be halted.`,
      cold_mod: `Low temperature conditions (${temperature}°C) may slow down vegetative growth.`,
      fungal_high: `High humidity (${humidity}%) detected. Fungal disease multiplication risk is elevated.`,
      fungal_mod: `Moderate humidity (${humidity}%) detected. Monitor crop foliage for early spots.`,
      pest_high: `Warm and humid weather (${temperature}°C, ${humidity}%) increases sucking pest probability.`,
      stable: "Weather indicators are stable for this crop and season.",
      action_stable: "Continue regular crop monitoring and standard field operations.",
      act_drought: "Adopt drip irrigation and use plastic/organic mulching to retain soil moisture.",
      act_low_rain: "Schedule light, frequent irrigations and implement soil moisture conservation.",
      act_flood: "Clear drainage channels immediately to prevent root rot and waterlogging.",
      act_heat: "Irrigate crop in evening or early morning hours to mitigate thermal stress.",
      act_cold: "Apply light night irrigation to help regulate root-zone temperatures.",
      act_fungal: "Apply preventive bio-fungicides and avoid overhead sprinkler systems.",
      act_pest: "Install yellow sticky traps and inspect leaf undersides for pests."
    },
    hi: {
      drought_high: `अत्यधिक कम वर्षा (${rainfall} मिमी) के कारण सूखे की स्थिति देखी गई है।`,
      drought_mod: `कम वर्षा (${rainfall} मिमी) दर्ज की गई। मिट्टी में नमी का संरक्षण महत्वपूर्ण है।`,
      flood_high: `मूसलाधार बारिश (${rainfall} मिमी) के कारण गंभीर बाढ़ का खतरा पाया गया है।`,
      flood_mod: `अत्यधिक वर्षा (${rainfall} मिमी) दर्ज की गई, जिससे जलभराव हो सकता है।`,
      heat_high: `अत्यधिक गर्मी का तनाव (${temperature}°C) पाया गया। फसल के निर्जलीकरण का उच्च जोखिम।`,
      heat_mod: `उच्च तापमान तनाव (${temperature}°C) दर्ज किया गया है।`,
      cold_high: `अत्यधिक ठंड का तनाव (${temperature}°C) पाया गया। विकास रुक सकता है।`,
      cold_mod: `कम तापमान की स्थिति (${temperature}°C) पौधों की वृद्धि को धीमा कर सकती है।`,
      fungal_high: `उच्च आर्द्रता (${humidity}%) दर्ज की गई। फंगल रोग फैलने का जोखिम अधिक है।`,
      fungal_mod: `मध्यम आर्द्रता (${humidity}%) दर्ज। शुरुआती धब्बों के लिए पत्तियों की निगरानी करें।`,
      pest_high: `गर्म और आर्द्र मौसम (${temperature}°C, ${humidity}%) चूसने वाले कीटों के बढ़ने की संभावना को बढ़ाता है।`,
      stable: "इस फसल और मौसम के लिए मौसम के संकेतक स्थिर हैं।",
      action_stable: "नियमित फसल निगरानी और सामान्य कृषि कार्य जारी रखें।",
      act_drought: "ड्रिप सिंचाई अपनाएं और नमी बनाए रखने के लिए मल्चिंग का उपयोग करें।",
      act_low_rain: "हल्की और बार-बार सिंचाई का समय निर्धारित करें और नमी संरक्षण तकनीकों का उपयोग करें।",
      act_flood: "जड़ सड़न और जलभराव से बचने के लिए जल निकासी नालियों को तुरंत साफ करें।",
      act_heat: "गर्मी के तनाव को कम करने के लिए शाम या सुबह के समय सिंचाई करें।",
      act_cold: "मिट्टी का तापमान बनाए रखने में मदद के लिए रात में हल्की सिंचाई करें।",
      act_fungal: "निवारक जैव-कवकनाशी लगाएं और स्प्रिंकलर सिंचाई से बचें।",
      act_pest: "पीले चिपचिपे जाल लगाएं और पत्तियों के निचले हिस्सों की जांच करें।"
    },
    kn: {
      drought_high: `ಅತ್ಯಂತ ಕಡಿಮೆ ಮಳೆಯಿಂದಾಗಿ (${rainfall} ಮಿಮೀ) ಬರಗಾಲದ ಪರಿಸ್ಥಿತಿ ಕಂಡುಬಂದಿದೆ.`,
      drought_mod: `ಕಡಿಮೆ ಮಳೆ ಕಂಡುಬಂದಿದೆ (${rainfall} ಮಿಮೀ). ಮಣ್ಣಿನಲ್ಲಿ ತೇವಾಂಶ ಸಂರಕ್ಷಣೆ ಅತ್ಯಗತ್ಯ.`,
      flood_high: `ಅತಿಯಾದ ಮಳೆಯಿಂದಾಗಿ (${rainfall} ಮಿಮೀ) ಪ್ರವಾಹದ ತೀವ್ರ ಅಪಾಯವಿದೆ.`,
      flood_mod: `ಅತಿಯಾದ ಮಳೆ ಕಂಡುಬಂದಿದೆ (${rainfall} ಮಿಮೀ), ಇದರಿಂದ ನೀರು ನಿಲ್ಲಬಹುದು.`,
      heat_high: `ಅತಿಯಾದ ಬಿಸಿಲಿನ ಒತ್ತಡ (${temperature}°C) ಕಂಡುಬಂದಿದೆ. ಬೆಳೆ ಒಣಗುವ ತೀವ್ರ ಅಪಾಯವಿದೆ.`,
      heat_mod: `ಹೆಚ್ಚಿನ ತಾಪಮಾನದ ಒತ್ತಡ (${temperature}°C) ಕಂಡುಬಂದಿದೆ.`,
      cold_high: `ಅತಿಯಾದ ಚಳಿಯ ಒತ್ತಡ (${temperature}°C) ಕಂಡುಬಂದಿದೆ. ಬೆಳವಣಿಗೆ ಸ್ಥಗಿತಗೊಳ್ಳಬಹುದು.`,
      cold_mod: `ಕಡಿಮೆ ತಾಪಮಾನದ ಪರಿಸ್ಥಿತಿಗಳು (${temperature}°C) ಸಸ್ಯಗಳ ಬೆಳವಣಿಗೆಯನ್ನು ನಿಧಾನಗೊಳಿಸಬಹುದು.`,
      fungal_high: `ಹೆಚ್ಚಿನ ತೇವಾಂಶದಿಂದಾಗಿ (${humidity}%) ಶಿಲೀಂಧ್ರ ರೋಗಗಳ ಹರಡುವಿಕೆಯ ತೀವ್ರ ಅಪಾಯವಿದೆ.`,
      fungal_mod: `ಮಧ್ಯಮ ತೇವಾಂಶ (${humidity}%) ಕಂಡುಬಂದಿದೆ. ಎಲೆಗಳ ಚುಕ್ಕೆ ರೋಗಕ್ಕಾಗಿ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ.`,
      pest_high: `ಬೆಚ್ಚಗಿನ ಮತ್ತು ಆರ್ದ್ರ ಹವಾಮಾನ (${temperature}°C, ${humidity}%) ಕೀಟಗಳ ಹರಡುವಿಕೆಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ.`,
      stable: "ಈ ಬೆಳೆ ಮತ್ತು ಹಂಗಾಮಿಗೆ ಹವಾಮಾನ ಸೂಚಕಗಳು ಸ್ಥಿರವಾಗಿವೆ.",
      action_stable: "ನಿಯಮಿತ ಬೆಳೆ ವೀಕ್ಷಣೆ ಮತ್ತು ಸಾಮಾನ್ಯ ಕೃಷಿ ಕಾರ್ಯಗಳನ್ನು ಮುಂದುವರಿಸಿ.",
      act_drought: "ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿ ಅಳವಡಿಸಿ ಮತ್ತು ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲು ಮಲ್ಚಿಂಗ್ ಬಳಸಿ.",
      act_low_rain: "ಹಗುರವಾದ ಮತ್ತು ಆಗಾಗ್ಗೆ ನೀರಾವರಿ ನೀಡಿ ಹಾಗೂ ತೇವಾಂಶ ಸಂರಕ್ಷಣೆ ಮಾಡಿ.",
      act_flood: "ಬೇರು ಕೊಳೆಯುವುದನ್ನು ತಪ್ಪಿಸಲು ಹೊಲದಿಂದ ನೀರು ಹೊರಹೋಗಲು ತಕ್ಷಣ ಕಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
      act_heat: "ಬಿಸಿಲಿನ ಒತ್ತಡವನ್ನು ತಗ್ಗಿಸಲು ಸಂಜೆ ಅಥವಾ ಬೆಳಗಿನ ಜಾವದಲ್ಲಿ ನೀರಾವರಿ ನೀಡಿ.",
      act_cold: "ಮಣ್ಣಿನ ತಾಪಮಾನ ಕಾಪಾಡಿಕೊಳ್ಳಲು ರಾತ್ರಿಯ ಸಮಯದಲ್ಲಿ ಹಗುರವಾದ ನೀರಾವರಿ ನೀಡಿ.",
      act_fungal: "ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕಗಳನ್ನು ಬಳಸಿ ಮತ್ತು ಸ್ಪ್ರಿಂಕ್ಲರ್ ನೀರಾವರಿ ತಪ್ಪಿಸಿ.",
      act_pest: "ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ ಮತ್ತು ಎಲೆಗಳ ಕೆಳಭಾಗವನ್ನು ಪರೀಕ್ಷಿಸಿ."
    }
  }[lang] || {
    drought_high: `Drought conditions detected due to extremely low rainfall (${rainfall} mm).`,
    drought_mod: `Low rainfall detected (${rainfall} mm). Soil moisture conservation is critical.`,
    flood_high: `Critical flood risk detected due to torrential rainfall (${rainfall} mm).`,
    flood_mod: `Excessive rainfall detected (${rainfall} mm), which may cause waterlogging.`,
    heat_high: `Extreme heat stress (${temperature}°C) detected. High risk of crop dehydration.`,
    heat_mod: `High temperature stress (${temperature}°C) detected.`,
    cold_high: `Severe cold stress (${temperature}°C) detected. Growth might be halted.`,
    cold_mod: `Low temperature conditions (${temperature}°C) may slow down vegetative growth.`,
    fungal_high: `High humidity (${humidity}%) detected. Fungal disease multiplication risk is elevated.`,
    fungal_mod: `Moderate humidity (${humidity}%) detected. Monitor crop foliage for early spots.`,
    pest_high: `Warm and humid weather (${temperature}°C, ${humidity}%) increases sucking pest probability.`,
    stable: "Weather indicators are stable for this crop and season.",
    action_stable: "Continue regular crop monitoring and standard field operations.",
    act_drought: "Adopt drip irrigation and use plastic/organic mulching to retain soil moisture.",
    act_low_rain: "Schedule light, frequent irrigations and implement soil moisture conservation.",
    act_flood: "Clear drainage channels immediately to prevent root rot and waterlogging.",
    act_heat: "Irrigate crop in evening or early morning hours to mitigate thermal stress.",
    act_cold: "Apply light night irrigation to help regulate root-zone temperatures.",
    act_fungal: "Apply preventive bio-fungicides and avoid overhead sprinkler systems.",
    act_pest: "Install yellow sticky traps and inspect leaf undersides for pests."
  };

  const weather_advisory: string[] = [];
  const recommended_actions: string[] = [];
  const priority_alerts: string[] = [];

  if (drought_risk === "High") {
    weather_advisory.push(trans.drought_high);
    recommended_actions.push(trans.act_drought);
    priority_alerts.push(trans.drought_high);
  } else if (drought_risk === "Moderate") {
    weather_advisory.push(trans.drought_mod);
    recommended_actions.push(trans.act_low_rain);
  }

  if (flood_risk === "High") {
    weather_advisory.push(trans.flood_high);
    recommended_actions.push(trans.act_flood);
    priority_alerts.push(trans.flood_high);
  } else if (flood_risk === "Moderate") {
    weather_advisory.push(trans.flood_mod);
    recommended_actions.push(trans.act_flood);
  }

  if (heat_stress === "High") {
    weather_advisory.push(trans.heat_high);
    recommended_actions.push(trans.act_heat);
    priority_alerts.push(trans.heat_high);
  } else if (heat_stress === "Moderate") {
    weather_advisory.push(trans.heat_mod);
    recommended_actions.push(trans.act_heat);
  }

  if (cold_stress === "High") {
    weather_advisory.push(trans.cold_high);
    recommended_actions.push(trans.act_cold);
    priority_alerts.push(trans.cold_high);
  }

  if (fungal_risk === "High") {
    weather_advisory.push(trans.fungal_high);
    recommended_actions.push(trans.act_fungal);
    priority_alerts.push(trans.fungal_high);
  }

  if (pest_probability === "High") {
    weather_advisory.push(trans.pest_high);
    recommended_actions.push(trans.act_pest);
  }

  if (weather_advisory.length === 0) {
    weather_advisory.push(trans.stable);
    recommended_actions.push(trans.action_stable);
  }

  return {
    weather_score,
    weather_condition,
    climate_risk,
    drought_risk,
    flood_risk,
    heat_stress,
    cold_stress,
    fungal_risk,
    pest_probability,
    crop_climate_match,
    weather_advisory,
    priority_alerts,
    recommended_actions
  };
}

// ── Sowing Recommendation Intelligence Engine ───────────────────────────────
export interface SowingResult {
  sowing_status: string;
  sowing_status_localized: string;
  sowing_window: string;
  monsoon_status: string;
  monsoon_status_localized: string;
  delayed_sowing_risk: string;
  delayed_sowing_risk_localized: string;
  early_sowing_risk: string;
  early_sowing_risk_localized: string;
  establishment_score: number;
  climate_suitability: string;
  climate_suitability_localized: string;
  sowing_risk_score: number;
  sowing_confidence: number;
  district_message: string;
  sowing_advisory: string[];
  recommended_actions: string[];
}

export const SOWING_THRESHOLDS = {
  minimum_rainfall: 400,
  optimal_temperature_min: 20,
  optimal_temperature_max: 35,
  high_temperature: 38
};

export const CROP_SOWING_PROFILES: Record<string, { sowing_start: string; sowing_end: string }> = {
  cotton: { sowing_start: "June", sowing_end: "July" },
  jowar: { sowing_start: "June", sowing_end: "August" },
  groundnut: { sowing_start: "June", sowing_end: "July" },
  bengal_gram: { sowing_start: "October", sowing_end: "November" },
  tur_dal: { sowing_start: "June", sowing_end: "July" },
  toor_dal: { sowing_start: "June", sowing_end: "July" },
  sunflower: { sowing_start: "June", sowing_end: "August" },
  maize: { sowing_start: "June", sowing_end: "July" },
  onion: { sowing_start: "October", sowing_end: "December" },
  wheat: { sowing_start: "October", sowing_end: "November" }
};

export function analyzeSowingIntelligence(
  crop: string,
  season: string,
  rainfall: number,
  temperature: number,
  humidity: number,
  district: string = 'Gadag',
  lang: 'en' | 'hi' | 'kn' = 'en'
): SowingResult {
  const crop_clean = crop.trim().toLowerCase();
  const season_clean = season.trim().toLowerCase();

  let start_month = "June";
  let end_month = "July";
  
  let profile = CROP_SOWING_PROFILES[crop_clean];
  if (!profile && crop_clean === "toor_dal") {
    profile = CROP_SOWING_PROFILES["tur_dal"];
  }

  if (profile) {
    start_month = profile.sowing_start;
    end_month = profile.sowing_end;
  } else {
    if (season_clean === "rabi") {
      start_month = "October";
      end_month = "November";
    } else if (season_clean === "annual") {
      start_month = "June";
      end_month = "December";
    } else {
      start_month = "June";
      end_month = "July";
    }
  }

  const m_trans: Record<string, Record<string, string>> = {
    June: { en: "June", hi: "जून", kn: "ಜೂನ್" },
    July: { en: "July", hi: "जुलाई", kn: "ಜುಲೈ" },
    August: { en: "August", hi: "अगस्त", kn: "ಆಗಸ್ಟ್" },
    September: { en: "September", hi: "सितंबर", kn: "ಸೆಪ್ಟೆಂಬರ್" },
    October: { en: "October", hi: "अक्टूबर", kn: "ಅಕ್ಟೋಬರ್" },
    November: { en: "November", hi: "नवंबर", kn: "ನವೆಂಬರ್" },
    December: { en: "December", hi: "दिसंबर", kn: "ಡಿಸೆಂಬರ್" },
    January: { en: "January", hi: "जनवरी", kn: "ಜನವರಿ" }
  };

  const start_trans = m_trans[start_month]?.[lang] || start_month;
  const end_trans = m_trans[end_month]?.[lang] || end_month;
  
  const sowing_window = {
    en: `${start_trans} - ${end_trans}`,
    hi: `${start_trans} - ${end_trans}`,
    kn: `${start_trans} - ${end_trans}`
  }[lang];

  const min_rain = SOWING_THRESHOLDS.minimum_rainfall;
  let monsoon_status = "Poor";
  let monsoon_status_localized = { en: "Poor", hi: "कमज़ोर", kn: "ಕಡಿಮೆ" }[lang];
  
  if (rainfall >= 600) {
    monsoon_status = "Good";
    monsoon_status_localized = { en: "Good", hi: "अच्छा", kn: "ಉತ್ತಮ" }[lang];
  } else if (rainfall >= min_rain) {
    monsoon_status = "Moderate";
    monsoon_status_localized = { en: "Moderate", hi: "मध्यम", kn: "ಮಧ್ಯಮ" }[lang];
  }

  const early_sowing_risk = rainfall < min_rain ? "High" : "Low";
  const early_sowing_risk_localized = early_sowing_risk === "High"
    ? { en: "High", hi: "उच्च", kn: "ಹೆಚ್ಚು" }[lang]
    : { en: "Low", hi: "कम", kn: "ಕಡಿಮೆ" }[lang];

  const delayed_sowing_risk = temperature > SOWING_THRESHOLDS.high_temperature ? "High" : "Low";
  const delayed_sowing_risk_localized = delayed_sowing_risk === "High"
    ? { en: "High", hi: "उच्च", kn: "ಹೆಚ್ಚು" }[lang]
    : { en: "Low", hi: "कम", kn: "ಕಡಿಮೆ" }[lang];

  let score = 100;
  if (rainfall < min_rain) score -= 25;
  if (temperature > SOWING_THRESHOLDS.high_temperature) score -= 15;
  if (humidity < 40) score -= 10;
  const establishment_score = Math.max(10, Math.min(100, score));

  let sowing_status = "High Risk";
  let sowing_status_localized = { en: "High Risk", hi: "उच्च जोखिम", kn: "ಹೆಚ್ಚಿನ ಅಪಾಯ" }[lang];
  
  if (establishment_score >= 80) {
    sowing_status = "Suitable";
    sowing_status_localized = { en: "Suitable", hi: "उपयुक्त", kn: "ಸೂಕ್ತ" }[lang];
  } else if (establishment_score >= 50) {
    sowing_status = "Moderate Stress";
    sowing_status_localized = { en: "Moderate Stress", hi: "मध्यम तनाव", kn: "ಮಧ್ಯಮ ಒತ್ತಡ" }[lang];
  }

  // 6. Climate Suitability Tag
  let climate_suitability = "Marginally Suitable";
  let climate_suitability_localized = { en: "Marginally Suitable", hi: "आंशिक रूप से उपयुक्त", kn: "ಸ್ವಲ್ಪ ಸೂಕ್ತ" }[lang];
  if (establishment_score >= 80) {
    climate_suitability = "Highly Suitable";
    climate_suitability_localized = { en: "Highly Suitable", hi: "अत्यधिक उपयुक्त", kn: "ಹೆಚ್ಚು ಸೂಕ್ತ" }[lang];
  } else if (establishment_score >= 60) {
    climate_suitability = "Moderately Suitable";
    climate_suitability_localized = { en: "Moderately Suitable", hi: "मध्यम उपयुक्त", kn: "ಮಧ್ಯಮ ಸೂಕ್ತ" }[lang];
  }

  // 7. Sowing Risk Score & Confidence
  const sowing_risk_score = 100 - establishment_score;
  const sowing_confidence = establishment_score;

  // 8. District-Specific Message
  const seasonTrans: Record<string, Record<string, string>> = {
    kharif: { en: "Kharif", hi: "खरीफ", kn: "ಮುಂಗಾರು" },
    rabi: { en: "Rabi", hi: "रबी", kn: "ಹಿಂಗಾರು" },
    annual: { en: "Annual", hi: "वार्षिक", kn: "ವಾರ್ಷಿಕ" }
  };
  const season_localized = seasonTrans[season_clean]?.[lang] || season;
  const district_clean = district.trim().charAt(0).toUpperCase() + district.trim().slice(1).toLowerCase();

  const district_msg_trans = {
    en: `${district_clean} region currently ${climate_suitability_localized.toLowerCase()} for ${season_localized} sowing.`,
    hi: `${district_clean} क्षेत्र वर्तमान में ${season_localized} बुआई के लिए ${climate_suitability_localized} है।`,
    kn: `${district_clean} ಪ್ರದೇಶವು ಪ್ರಸ್ತುತ ${season_localized} ಬಿತ್ತನೆಗೆ ${climate_suitability_localized} ಆಗಿದೆ.`
  }[lang];
  const district_message = district_msg_trans;

  const trans = {
    en: {
      adv_wait_rain: "Wait for adequate rainfall before sowing.",
      adv_suitable: "Suitable conditions for immediate sowing.",
      adv_delayed: "Delayed sowing may reduce final yield.",
      adv_heat: "High temperature stress detected. Germination might be uneven.",
      adv_dry: "Low humidity detected. Protect the topsoil from rapid drying.",
      act_moisture: "Ensure seedbed has at least 50mm of moisture before sowing.",
      act_mulching: "Apply organic straw mulching to conserve moisture in the seed zone.",
      act_timing: "Sow in the early morning or evening to escape diurnal thermal peaks.",
      act_immediate: "Prepare seedbed immediately to maximize the current optimal weather.",
      act_variety: "Consider short-duration seed varieties to offset late-season moisture deficits."
    },
    hi: {
      adv_wait_rain: "बुआई से पहले पर्याप्त वर्षा की प्रतीक्षा करें।",
      adv_suitable: "तत्काल बुआई के लिए उपयुक्त परिस्थितियाँ हैं।",
      adv_delayed: "देरी से बुआई करने से अंतिम उपज प्रभावित हो सकती है।",
      adv_heat: "उच्च तापमान का तनाव। अंकुरण असमान हो सकता है।",
      adv_dry: "कम आर्द्रता दर्ज। मिट्टी की ऊपरी सतह को सूखने से बचाएं।",
      act_moisture: "बुआई से पहले सुनिश्चित करें कि मिट्टी में कम से कम 50 मिमी नमी हो।",
      act_mulching: "बीज क्षेत्र में नमी बनाए रखने के लिए सूखी घास की मल्चिंग लगाएं।",
      act_timing: "गर्मी से बचने के लिए सुबह जल्दी या शाम के समय बुआई करें।",
      act_immediate: "वर्तमान अनुकूल मौसम का लाभ उठाने के लिए तुरंत बुआई की तैयारी करें।",
      act_variety: "देरी की स्थिति में कम अवधि वाली बीज किस्मों पर विचार करें।"
    },
    kn: {
      adv_wait_rain: "ಬಿತ್ತನೆ ಮಾಡುವ ಮೊದಲು ಪರ್ಯಾಪ್ತ ಮಳೆಯಾಗಲು ಕಾಯಿರಿ.",
      adv_suitable: "ತಕ್ಷಣದ ಬಿತ್ತನೆಗೆ ಸೂಕ್ತವಾದ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳಿವೆ.",
      adv_delayed: "ವಿಳಂಬ ಬಿತ್ತನೆಯು ಅಂತಿಮ ಇಳುವರಿಯನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು.",
      adv_heat: "ಹೆಚ್ಚಿನ ತಾಪಮಾನದ ಒತ್ತಡ ಕಂಡುಬಂದಿದೆ. ಮೊಳಕೆಯೊಡೆಯುವಿಕೆ ಅಸಮವಾಗಿರಬಹುದು.",
      adv_dry: "ಕಡಿಮೆ ತೇವಾಂಶ ಕಂಡುಬಂದಿದೆ. ಮೇಲ್ಮಣ್ಣು ಶೀಘ್ರವಾಗಿ ಒಣಗದಂತೆ ರಕ್ಷಿಸಿ.",
      act_moisture: "ಬಿತ್ತನೆ ಮಾಡುವ ಮೊದಲು ಬಿತ್ತನೆ ಮಡಿಯಲ್ಲಿ ಕನಿಷ್ಠ 50ಮಿಮೀ ತೇವಾಂಶ ಇರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
      act_mulching: "ತೇವಾಂಶವನ್ನು ಉಳಿಸಲು ಬಿತ್ತನೆ ವಲಯದಲ್ಲಿ ಸಾವಯವ ಒಣ ಹುಲ್ಲಿನ ಮಲ್ಚಿಂಗ್ ಬಳಸಿ.",
      act_timing: "ಬಿಸಿಲಿನ ತಾಪ ತಪ್ಪಿಸಲು ಮುಂಜಾನೆ ಅಥವಾ ಸಂಜೆ ಬಿತ್ತನೆ ಮಾಡಿ.",
      act_immediate: "ಪ್ರಸ್ತುತ ಉತ್ತಮ ಹವಾಮಾನದ ಪ್ರಯೋಜನ ಪಡೆಯಲು ತಕ್ಷಣವೇ ಬಿತ್ತನೆ ಸಿದ್ಧತೆ ಮಾಡಿ.",
      act_variety: "ವಿಳಂಬದ ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ ಕಡಿಮೆ ಅವಧಿಯ ತಳಿಗಳನ್ನು ಬಿತ್ತನೆ ಮಾಡಲು ಪರಿಗಣಿಸಿ."
    }
  }[lang];

  const sowing_advisory: string[] = [];
  const recommended_actions: string[] = [];

  if (rainfall < min_rain) {
    sowing_advisory.push(trans.adv_wait_rain);
    recommended_actions.push(trans.act_moisture);
    recommended_actions.push(trans.act_mulching);
  } else {
    sowing_advisory.push(trans.adv_suitable);
    recommended_actions.push(trans.act_immediate);
  }

  if (temperature > SOWING_THRESHOLDS.high_temperature) {
    sowing_advisory.push(trans.adv_delayed);
    sowing_advisory.push(trans.adv_heat);
    recommended_actions.push(trans.act_timing);
    recommended_actions.push(trans.act_variety);
  }

  if (humidity < 40) {
    sowing_advisory.push(trans.adv_dry);
    if (!recommended_actions.includes(trans.act_mulching)) {
      recommended_actions.push(trans.act_mulching);
    }
  }

  return {
    sowing_status,
    sowing_status_localized,
    sowing_window,
    monsoon_status,
    monsoon_status_localized,
    delayed_sowing_risk,
    delayed_sowing_risk_localized,
    early_sowing_risk,
    early_sowing_risk_localized,
    establishment_score,
    climate_suitability,
    climate_suitability_localized,
    sowing_risk_score,
    sowing_confidence,
    district_message,
    sowing_advisory,
    recommended_actions
  };
}

// ── Agricultural Market Intelligence Engine ───────────────────────────────
export interface MarketResult {
  market_score: number;
  market_trend: string;
  market_trend_localized: string;
  price_category: string;
  price_category_localized: string;
  profitability_status: string;
  profitability_status_localized: string;
  market_risk: string;
  market_risk_localized: string;
  msp_support: boolean;
  economic_stability: string;
  economic_stability_localized: string;
  market_advisory: string[];
  recommended_actions: string[];
  profit_margin: number;
}

export const MARKET_THRESHOLDS = {
  high_price: 7000,
  medium_price: 4000,
  high_profit: 50000,
  medium_profit: 25000
};

export const MSP_SUPPORT: Record<string, boolean> = {
  wheat: true,
  jowar: true,
  bajra: true,
  maize: true,
  groundnut: true,
  cotton: false,
  onion: false
};

export function analyzeMarketIntelligence(
  crop: string,
  district: string,
  market_price: number,
  expected_profit: number,
  production_cost: number,
  risk_level: string,
  season: string | null = null,
  lang: 'en' | 'hi' | 'kn' = 'en'
): MarketResult {
  const lang_clean = ['en', 'hi', 'kn'].includes(lang) ? lang : 'en';

  const translations = {
    en: {
      price_cat_high: "High",
      price_cat_medium: "Medium",
      price_cat_low: "Low",
      
      profit_high: "Highly Profitable",
      profit_med: "Profitable",
      profit_low: "Low Profit",
      
      risk_high: "High",
      risk_mod: "Moderate",
      risk_low: "Low",
      
      trend_fav: "Favorable",
      trend_neut: "Stable",
      trend_unfav: "Unfavorable",
      
      stab_high: "High",
      stab_mod: "Moderate",
      stab_low: "Low",
      
      adv_fav: "Current market conditions favor {crop} cultivation.",
      adv_msp: "MSP protection is available for this crop, providing a price floor.",
      adv_no_msp: "No government MSP protection is available for this crop. Market volatility risk is high.",
      adv_volatile: "Market prices are volatile; consider price risk mitigation or contracts.",
      adv_high_cost: "High production cost detected. Optimize fertilizer and water usage to safeguard margins.",
      
      act_sell: "Leverage APMC market channels or e-NAM to secure optimal bidding prices.",
      act_store: "Consider storing harvest in scientific cold storage if prices dip temporarily.",
      act_contract: "Explore pre-sowing contract farming options to lock in profits.",
      act_optimize: "Utilize FertiOpt-AI precision fertilizer plans to reduce input costs.",
      act_insurance: "Enroll in Prime Minister Fasal Bima Yojana (PMFBY) to offset climate-market risks."
    },
    hi: {
      price_cat_high: "उच्च",
      price_cat_medium: "मध्यम",
      price_cat_low: "कम",
      
      profit_high: "अत्यधिक लाभदायक",
      profit_med: "लाभदायक",
      profit_low: "कम लाभ",
      
      risk_high: "उच्च",
      risk_mod: "मध्यम",
      risk_low: "कम",
      
      trend_fav: "अनुकूल",
      trend_neut: "स्थिर",
      trend_unfav: "प्रतिकूल",
      
      stab_high: "उच्च",
      stab_mod: "मध्यम",
      stab_low: "कम",
      
      adv_fav: "वर्तमान बाजार परिस्थितियां {crop} की खेती के अनुकूल हैं।",
      adv_msp: "इस फसल के लिए न्यूनतम समर्थन मूल्य (MSP) संरक्षण उपलब्ध है, जो एक न्यूनतम मूल्य सुनिश्चित करता है।",
      adv_no_msp: "इस फसल के लिए सरकारी MSP संरक्षण उपलब्ध नहीं है। बाजार में उतार-चढ़ाव का जोखिम अधिक है।",
      adv_volatile: "बाजार की कीमतें अस्थिर हैं; जोखिम कम करने के उपायों पर विचार करें।",
      adv_high_cost: "उच्च उत्पादन लागत दर्ज। मुनाफा बचाने के लिए उर्वरक और पानी के उपयोग को अनुकूलित करें।",
      
      act_sell: "सर्वोत्तम बोलियां प्राप्त करने के लिए APMC बाजार चैनलों या e-NAM का लाभ उठाएं।",
      act_store: "यदि कीमतें अस्थायी रूप से गिरती हैं, तो वैज्ञानिक शीत गृह (Cold Storage) में फसल भंडारण पर विचार करें।",
      act_contract: "मुनाफा सुरक्षित करने के लिए बुआई से पहले अनुबंध खेती (Contract Farming) के विकल्पों का पता लगाएं।",
      act_optimize: "लागत कम करने के लिए FertiOpt-AI सटीक उर्वरक योजना का उपयोग करें।",
      act_insurance: "जलवायु और बाजार के जोखिमों से बचने के लिए प्रधानमंत्री फसल बीमा योजना (PMFBY) में पंजीकरण कराएं।"
    },
    kn: {
      price_cat_high: "ಹೆಚ್ಚು",
      price_cat_medium: "ಮಧ್ಯಮ",
      price_cat_low: "ಕಡಿಮೆ",
      
      profit_high: "ಹೆಚ್ಚು ಲಾಭದಾಯಕ",
      profit_med: "ಲಾಭದಾಯಕ",
      profit_low: "ಕಡಿಮೆ ಲಾಭ",
      
      risk_high: "ಹೆಚ್ಚು",
      risk_mod: "ಮಧ್ಯಮ",
      risk_low: "ಕಡಿಮೆ",
      
      trend_fav: "ಅನುಕೂಲಕರ",
      trend_neut: "ಸ್ಥಿರ",
      trend_unfav: "ಅನನುಕೂಲಕರ",
      
      stab_high: "ಹೆಚ್ಚು",
      stab_mod: "ಮಧ್ಯಮ",
      stab_low: "ಕಡಿಮೆ",
      
      adv_fav: "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ಪರಿಸ್ಥಿತಿಗಳು {crop} ಬೇಸಾಯಕ್ಕೆ ಅನುಕೂಲಕರವಾಗಿವೆ.",
      adv_msp: "ಈ ಬೆಳೆಗೆ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ (MSP) ರಕ್ಷಣೆ ಲಭ್ಯವಿದ್ದು, ಬೆಲೆ ಕುಸಿತದಿಂದ ರಕ್ಷಿಸುತ್ತದೆ.",
      adv_no_msp: "ಈ ಬೆಳೆಗೆ ಸರ್ಕಾರದ MSP ರಕ್ಷಣೆ ಲಭ್ಯವಿಲ್ಲ. ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಏರಿಳಿತದ ಅಪಾಯ ಹೆಚ್ಚಿರುತ್ತದೆ.",
      adv_volatile: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಅಸ್ಥಿರವಾಗಿವೆ; ಬೆಲೆ ಅಪಾಯ ಕಡಿತಗೊಳಿಸುವ ಕ್ರಮಗಳನ್ನು ಪರಿಗಣಿಸಿ.",
      adv_high_cost: "ಹೆಚ್ಚಿನ ಉತ್ಪಾದನಾ ವೆಚ್ಚ ಕಂಡುಬಂದಿದೆ. ವೆಚ್ಚ ತಗ್ಗಿಸಲು ರಸಗೊಬ್ಬರ ಮತ್ತು ನೀರಿನ ಬಳಕೆಯನ್ನು ಅತ್ಯುತ್ತಮಗೊಳಿಸಿ.",
      
      act_sell: "ಉತ್ತಮ ಬೆಲೆ ಪಡೆಯಲು ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಅಥವಾ ಇ-ನಾಮ್ (e-NAM) ವೇದಿಕೆಗಳನ್ನು ಬಳಸಿ.",
      act_store: "ಬೆಲೆಗಳು ತಾತ್ಕಾಲಿಕವಾಗಿ ಕುಸಿದರೆ ವೈಜ್ಞಾನಿಕ ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್‌ನಲ್ಲಿ ಶೇಖರಿಸಲು ಪರಿಗಣಿಸಿ.",
      act_contract: "ಲಾಭವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಲು ಬಿತ್ತನೆ ಪೂರ್ವ ಒಪ್ಪಂದ ಕೃಷಿ (Contract Farming) ಆಯ್ಕೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",
      act_optimize: "ವೆಚ್ಚವನ್ನು ಕಡಿಮೆ ಮಾಡಲು FertiOpt-AI ನಿಖರ ರಸಗೊಬ್ಬರ ಯೋಜನೆಯನ್ನು ಬಳಸಿ.",
      act_insurance: "ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಅಪಾಯಗಳನ್ನು ಸರಿದೂಗಿಸಲು ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆಗೆ (PMFBY) ನೋಂದಾಯಿಸಿ."
    }
  };

  const cropTranslations = {
    en: {
      jowar: "Jowar", maize: "Maize", cotton: "Cotton", groundnut: "Groundnut",
      bengal_gram: "Bengal Gram", sunflower: "Sunflower", bajra: "Bajra",
      wheat: "Wheat", toor_dal: "Toor Dal", soybean: "Soybean",
      rice: "Rice", sugarcane: "Sugarcane", onion: "Onion"
    },
    hi: {
      jowar: "ज्वार", maize: "मक्का", cotton: "कपास", groundnut: "मूंगफली",
      bengal_gram: "चना", sunflower: "सूरजमुखी", bajra: "बाजरा",
      wheat: "गेहूं", toor_dal: "अरहर दाल", soybean: "सोयाबीन",
      rice: "चावल", sugarcane: "गन्ना", onion: "प्याज"
    },
    kn: {
      jowar: "ಜೋಳ", maize: "ಮೆಕ್ಕೆಜೋಳ", cotton: "ಹತ್ತಿ", groundnut: "ಕಡಲೆಕಾಯಿ",
      bengal_gram: "ಕಡಲೆ", sunflower: "ಸೂರ್ಯಕಾಂತಿ", bajra: "ಸಜ್ಜೆ",
      wheat: "ಗೋಧಿ", toor_dal: "ತೊಗರಿ ಬೇಳೆ", soybean: "ಸೋಯಾಬೀನ್",
      rice: "ಭತ್ತ", sugarcane: "ಕಬ್ಬು", onion: "ಈರುಳ್ಳಿ"
    }
  };

  const t = translations[lang_clean] || translations.en;
  const ct = cropTranslations[lang_clean] || cropTranslations.en;

  const crop_clean = crop.trim().toLowerCase();
  const crop_localized = (ct as any)[crop_clean] || crop.charAt(0).toUpperCase() + crop.slice(1);

  // 1. Price Classification
  const high_p_thresh = MARKET_THRESHOLDS.high_price;
  const med_p_thresh = MARKET_THRESHOLDS.medium_price;

  let price_category = "Low";
  let price_category_localized = t.price_cat_low;
  if (market_price >= high_p_thresh) {
    price_category = "High";
    price_category_localized = t.price_cat_high;
  } else if (market_price >= med_p_thresh) {
    price_category = "Medium";
    price_category_localized = t.price_cat_medium;
  }

  // 2. Profitability Assessment
  const high_profit_thresh = MARKET_THRESHOLDS.high_profit;
  const med_profit_thresh = MARKET_THRESHOLDS.medium_profit;

  let profitability_status = "Low Profit";
  let profitability_status_localized = t.profit_low;
  if (expected_profit >= high_profit_thresh) {
    profitability_status = "Highly Profitable";
    profitability_status_localized = t.profit_high;
  } else if (expected_profit >= med_profit_thresh) {
    profitability_status = "Profitable";
    profitability_status_localized = t.profit_med;
  }

  // 3. Market Risk
  const risk_clean = risk_level.trim().toLowerCase();
  let raw_risk = "Moderate";
  if (risk_clean.includes("low")) {
    raw_risk = "Low";
  } else if (risk_clean.includes("high")) {
    raw_risk = "High";
  }

  let market_risk = "Moderate";
  let market_risk_localized = t.risk_mod;
  if (raw_risk === "High" || price_category === "Low") {
    market_risk = "High";
    market_risk_localized = t.risk_high;
  } else if (raw_risk === "Low" && price_category === "High") {
    market_risk = "Low";
    market_risk_localized = t.risk_low;
  }

  // 4. Base Score base 100 with penalties
  let score = 100;
  if (profitability_status === "Low Profit") {
    score -= 20;
  } else if (profitability_status === "Profitable") {
    score -= 10;
  }

  if (market_risk === "High") {
    score -= 25;
  } else if (market_risk === "Moderate") {
    score -= 10;
  }

  if (price_category === "Low") {
    score -= 20;
  } else if (price_category === "Medium") {
    score -= 5;
  }

  const market_score = Math.max(10, Math.min(100, score));

  // Market Trend
  let market_trend = "Unfavorable";
  let market_trend_localized = t.trend_unfav;
  if (market_score >= 80) {
    market_trend = "Favorable";
    market_trend_localized = t.trend_fav;
  } else if (market_score >= 50) {
    market_trend = "Stable";
    market_trend_localized = t.trend_neut;
  }

  // 5. MSP Support
  let msp_support = MSP_SUPPORT[crop_clean] || false;
  if (!msp_support && crop_clean === "toor_dal") {
    msp_support = MSP_SUPPORT["tur_dal"] || false;
  }

  // 6. Economic Stability
  let economic_stability = "Moderate";
  let economic_stability_localized = t.stab_mod;

  if (msp_support) {
    if ((market_risk === "Low" || market_risk === "Moderate") && 
        (profitability_status === "Highly Profitable" || profitability_status === "Profitable")) {
      economic_stability = "High";
      economic_stability_localized = t.stab_high;
    } else {
      economic_stability = "Moderate";
      economic_stability_localized = t.stab_mod;
    }
  } else {
    if (market_risk === "Low" && profitability_status === "Highly Profitable") {
      economic_stability = "High";
      economic_stability_localized = t.stab_high;
    } else if (market_risk === "High" || profitability_status === "Low Profit") {
      economic_stability = "Low";
      economic_stability_localized = t.stab_low;
    } else {
      economic_stability = "Moderate";
      economic_stability_localized = t.stab_mod;
    }
  }

  // 7. Advisories and Actions
  const market_advisory: string[] = [];
  const recommended_actions: string[] = [];

  if (market_trend === "Favorable" || market_trend === "Stable") {
    market_advisory.push(t.adv_fav.replace("{crop}", crop_localized));
  }

  if (msp_support) {
    market_advisory.push(t.adv_msp);
    recommended_actions.push(t.act_sell);
  } else {
    market_advisory.push(t.adv_no_msp);
    recommended_actions.push(t.act_contract);
  }

  if (market_risk === "High" || market_risk === "Moderate") {
    market_advisory.push(t.adv_volatile);
    recommended_actions.push(t.act_insurance);
  }

  if (production_cost > 30000) {
    market_advisory.push(t.adv_high_cost);
    recommended_actions.push(t.act_optimize);
  }

  // Deduplicate
  const seen_adv = new Set<string>();
  const clean_adv = market_advisory.filter(x => !seen_adv.has(x) && seen_adv.add(x));

  const seen_act = new Set<string>();
  const clean_act = recommended_actions.filter(x => !seen_act.has(x) && seen_act.add(x));

  if (clean_act.length === 0) {
    clean_act.push(t.act_sell);
  }

  const revenue = expected_profit + production_cost;
  const profit_margin = revenue > 0 ? Math.round((expected_profit / revenue) * 100 * 10) / 10 : 0.0;

  return {
    market_score,
    market_trend,
    market_trend_localized,
    price_category,
    price_category_localized,
    profitability_status,
    profitability_status_localized,
    market_risk,
    market_risk_localized,
    msp_support,
    economic_stability,
    economic_stability_localized,
    market_advisory: clean_adv,
    recommended_actions: clean_act,
    profit_margin
  };
}

export function recommendCrop(
  soil_n: number,
  soil_p: number,
  soil_k: number,
  soil_ph: number,
  rainfall: number,
  season: string,
  soil_type: string,
  lang: 'en' | 'hi' | 'kn' = 'en',
  district: string = 'gadag',
  temperature: number = 28.0,
  humidity: number = 60.0,
  weather_data: any = null
): RecommendationResult | { error: string } {
  if (soil_n < 0 || soil_p < 0 || soil_k < 0 || soil_ph < 0) {
    return { error: "Soil values cannot be negative." };
  }
  if (soil_ph < 0 || soil_ph > 14) {
    return { error: "pH must be between 0 and 14." };
  }

  const cropScores: CropScore[] = [];
  const district_key = district.toLowerCase().trim();

  for (const [crop, req] of Object.entries(CROP_REQUIREMENTS)) {
    // --- NPK Deficit ---
    const def_n = Math.max(0, req.N - soil_n);
    const def_p = Math.max(0, req.P - soil_p);
    const def_k = Math.max(0, req.K - soil_k);

    const total_required = req.N + req.P + req.K;
    const total_deficit = def_n + def_p + def_k;
    const normalized_deficit = total_required > 0 ? total_deficit / total_required : 0;

    // --- pH Penalty ---
    const ph_penalty = Math.abs(soil_ph - req.pH_center) * 15;

    // --- Rainfall Penalty ---
    let rainfall_penalty = 0;
    if (rainfall < req.rainfall_min || rainfall > req.rainfall_max) {
      rainfall_penalty += 20;
    }

    // --- Season Penalty ---
    let season_penalty = 0;
    if (!req.season.includes(season.toLowerCase())) {
      season_penalty += 30;
    }

    // --- Soil Type Penalty ---
    let soil_penalty = 0;
    if (!req.soil_type.includes(soil_type.toLowerCase())) {
      soil_penalty += 25;
    }

    // --- Temperature Penalty ---
    let temp_penalty = 0;
    if (temperature < req.temperature_min || temperature > req.temperature_max) {
      temp_penalty += 20;
    }

    // --- Humidity Penalty ---
    let humidity_penalty = 0;
    if (humidity < req.humidity_min || humidity > req.humidity_max) {
      humidity_penalty += 10;
    }

    // --- Water Intelligence Penalty ---
    let water_penalty = 0;
    if (rainfall < 500 && (req.water_requirement === 'high' || req.water_requirement === 'very_high')) {
      water_penalty += 25;
    }
    if (rainfall < 400 && (req.drought_tolerance === 'low' || req.drought_tolerance === 'very_low')) {
      water_penalty += 20;
    }

    // --- District Bonus ---
    let district_bonus = 0;
    const priorityMap = DISTRICT_CROP_PRIORITY[district_key];
    if (priorityMap && priorityMap[crop]) {
      district_bonus = priorityMap[crop];
    }

    // --- Economic Intelligence Bonus ---
    const profit_bonus = (req.profitability_score || 50) * 0.10;

    // --- Sustainability Intelligence Bonus ---
    const sustainability_bonus = (req.sustainability_score || 50) * 0.05;

    // --- Crop Diversity Bonus ---
    const diversity_bonus = DIVERSITY_BONUS[crop] || 0;

    // --- Final Score (Lower is better) ---
    let weather_penalty = 0;
    let weather_score_bonus = 0;
    if (weather_data) {
      if (weather_data.heat_stress === 'High') weather_penalty += 25;
      if (weather_data.drought_risk === 'High') weather_penalty += 30;
      if (weather_data.flood_risk === 'High') weather_penalty += 30;
      if (weather_data.fungal_risk === 'High') weather_penalty += 15;

      if ((weather_data.weather_score || 0) >= 80) {
        weather_score_bonus = 10;
      }
    }

    // --- Crop Climate Match Tag (per-crop) ---
    let crop_climate_match = "Unknown";
    if (weather_data) {
      const _w_score = weather_data.weather_score || 0;
      const _drought = weather_data.drought_risk || "Low";
      const _flood = weather_data.flood_risk || "Low";
      const _heat = weather_data.heat_stress || "Low";
      const _fungal = weather_data.fungal_risk || "Low";
      
      const high_risk_count = 
        (_drought === "High" ? 1 : 0) +
        (_flood === "High" ? 1 : 0) +
        (_heat === "High" ? 1 : 0) +
        (_fungal === "High" ? 1 : 0);

      if (high_risk_count === 0 && _w_score >= 75) {
        crop_climate_match = "Highly Suitable";
      } else if (high_risk_count <= 1 && _w_score >= 50) {
        crop_climate_match = "Moderately Suitable";
      } else {
        crop_climate_match = "Climate Risk";
      }
    }

    const score = (normalized_deficit * 100)
      + ph_penalty
      + rainfall_penalty
      + temp_penalty
      + humidity_penalty
      + season_penalty
      + soil_penalty
      + water_penalty
      + weather_penalty
      - weather_score_bonus
      - district_bonus
      - profit_bonus
      - sustainability_bonus
      - diversity_bonus;

    const confidence = Math.round(Math.max(20.0, 95.0 - (score * 0.25)) * 10) / 10;

    let suitability_tag_key = "marginally_suitable";
    if (confidence >= 85) {
      suitability_tag_key = "highly_suitable";
    } else if (confidence >= 70) {
      suitability_tag_key = "moderately_suitable";
    }
    const suitability_tag = getEngineText(suitability_tag_key, lang);

    let risk_level_key = "low_risk";
    if (ph_penalty > 15 || total_deficit > 100) {
      risk_level_key = "high_risk";
    } else if (ph_penalty > 5 || total_deficit > 50) {
      risk_level_key = "medium_risk";
    }
    const risk_level = getEngineText(risk_level_key, lang);

    // --- Climate Compatibility ---
    const climate_issues = temp_penalty + humidity_penalty + weather_penalty;
    let climate_compatibility = "Excellent";
    if (climate_issues > 20) {
      climate_compatibility = "Poor";
    } else if (climate_issues > 10) {
      climate_compatibility = "Moderate";
    } else if (climate_issues > 0) {
      climate_compatibility = "Good";
    }

    // --- Water Risk ---
    let water_risk = "Low";
    if (water_penalty > 25) {
      water_risk = "High";
    } else if (water_penalty > 0) {
      water_risk = "Medium";
    }

    cropScores.push({
      crop,
      adjusted_score: score,
      confidence,
      suitability_tag,
      risk_level,
      deficit: total_deficit,
      ph_penalty,
      climate_compatibility,
      economic_score: profit_bonus,
      water_risk,
      district_priority: district_bonus,
      sustainability_score: req.sustainability_score,
      district_priority_bonus: district_bonus,
      economic_bonus: profit_bonus,
      sustainability_bonus,
      climate_penalty: climate_issues,
      water_risk_penalty: water_penalty,
      weather_score_bonus,
      crop_climate_match
    });
  }

  cropScores.sort((a, b) => a.adjusted_score - b.adjusted_score);

  const top_3 = cropScores.slice(0, 3);
  const best = top_3[0];
  const suitability_score = Math.round((best.confidence / 10) * 10) / 10;

  const advisoryList: string[] = [];
  if (soil_ph < 5.5) {
    advisoryList.push(getEngineText("acidicSoil", lang));
  } else if (soil_ph > 8) {
    advisoryList.push(getEngineText("alkalineSoil", lang));
  }

  if (soil_n < 40) {
    advisoryList.push(getEngineText("lowN", lang));
  }
  if (soil_p < 30) {
    advisoryList.push(getEngineText("lowP", lang));
  }
  if (soil_k < 30) {
    advisoryList.push(getEngineText("lowK", lang));
  }

  const advisory = advisoryList.length > 0 ? advisoryList.join(" | ") : getEngineText("balancedSoil", lang);
  const crop_translated = getLocalizedCropName(best.crop, lang);

  const summary = getEngineText("summary", lang, {
    crop: crop_translated.toUpperCase(),
    confidence: best.confidence,
    suitability_score: suitability_score
  });

  return {
    recommended_crop: best.crop,
    confidence: best.confidence,
    suitability_score,
    suitability_tag: best.suitability_tag,
    risk_level: best.risk_level,
    climate_compatibility: best.climate_compatibility,
    economic_score: best.economic_score,
    water_risk: best.water_risk,
    district_priority: best.district_priority,
    sustainability_score: best.sustainability_score,
    district_priority_bonus: best.district_priority_bonus,
    economic_bonus: best.economic_bonus,
    sustainability_bonus: best.sustainability_bonus,
    climate_penalty: best.climate_penalty,
    water_risk_penalty: best.water_risk_penalty,
    weather_score_bonus: best.weather_score_bonus || 0,
    crop_climate_match: best.crop_climate_match || "Unknown",
    weather_score: weather_data ? (weather_data.weather_score || null) : null,
    climate_risk: weather_data ? (weather_data.climate_risk || null) : null,
    top_3_crops: top_3,
    summary,
    advisory
  };
}

export interface PrecisionScheduleStage {
  Urea_kg_ha: number;
  DAP_SSP_kg_ha: number;
  MOP_kg_ha: number;
  days_after_sowing: number | string;
  primary_nutrient: string;
  application_note: string;
  urea_kg_ha: number;
  dap_ssp_kg_ha: number;
  mop_kg_ha: number;
  timing: string;
  priority_nutrient: string;
  applied_npk: { N: number; P: number; K: number };
}

export interface FertilizerPlan {
  Urea: number;
  DAP: number;
  MOP: number;
  SSP: number;
  Reason: string;
  Timing_Advice: string;
  Severity_Level: string;
  target_yield_q_ha: number;
  standard_yield_q_ha: number;
  yield_scale_factor: number;
  adjusted_npk: { N: number; P: number; K: number };
  micronutrient_plan: Record<string, { soil_level: number | null; unit: string; status: string; fertilizer: string; dose_kg_ha: number; timing: string }>;
  nutrient_timing_intelligence: Record<string, { days_after_sowing: number; primary_nutrient: string; rationale: string; application_method: string }>;
  nutrient_uptake: { expected_n_uptake_kg_ha: number; expected_p_uptake_kg_ha: number; expected_k_uptake_kg_ha: number; n_efficiency_pct: number; p_efficiency_pct: number; k_efficiency_pct: number };
  nutrient_recovery: { n_recovery_rate_pct: number; p_recovery_rate_pct: number; k_recovery_rate_pct: number; n_recovered_kg_ha: number; p_recovered_kg_ha: number; k_recovered_kg_ha: number; n_lost_kg_ha: number; p_lost_kg_ha: number; k_lost_kg_ha: number };
  nutrient_loss_risk: { leaching_risk: string; volatilization_risk: string; runoff_risk: string; n_leaching_loss_pct: number; n_volatilization_loss_pct: number; runoff_loss_pct: number; total_estimated_n_loss_pct: number };
  precision_schedule: Record<string, PrecisionScheduleStage>;
  smart_advisory: string[];
  recommended_p_source: string;
  p_source_cost_comparison: { DAP: { kg_ha: number; cost_rs: number }; SSP: { kg_ha: number; cost_rs: number } };
  cost_saving_rs: number;
  total_cost_rs: number;
  organic_recommendations: Array<{ source: string; dose_t_ha: number; benefit: string }>;
  efficiency: { nue_nitrogen: number; nue_phosphorus: number; nue_potassium: number; average_nue: number; fertilizer_efficiency_score: number };
  environmental_risk: { over_fertilization: boolean; nitrate_risk: string; soil_degradation_risk: string; environmental_advisories: string[] };
  crop_id?: string;
  crop_name?: string;
  source?: string;
  rdf?: {
    n_kg_ha?: number;
    p_kg_ha?: number;
    k_kg_ha?: number;
    n_kg_acre?: number;
    p_kg_acre?: number;
    k_kg_acre?: number;
  };
  soil_status?: {
    n?: string;
    p?: string;
    k?: string;
  };
  adjusted_requirement?: {
    n_kg_ha?: number;
    p_kg_ha?: number;
    k_kg_ha?: number;
  };
  farmer_scale?: {
    n_kg_acre?: number;
    p_kg_acre?: number;
    k_kg_acre?: number;
  };
  fertilizer_products?: {
    urea_kg_ha?: number;
    dap_kg_ha?: number;
    mop_kg_ha?: number;
    urea_kg_acre?: number;
    dap_kg_acre?: number;
    mop_kg_acre?: number;
    urea_total_kg?: number;
    dap_total_kg?: number;
    mop_total_kg?: number;
    urea_bags?: number;
    dap_bags?: number;
    mop_bags?: number;
  };
}

export function fertilizerOptimizer(
  crop: string,
  soil_n: number,
  soil_p: number,
  soil_k: number,
  soil_ph: number,
  lang: 'en' | 'hi' | 'kn' = 'en',
  target_yield: number | null = null,
  rainfall: number = 800,
  temperature: number = 28,
  soil_zn: number | null = null,
  soil_fe: number | null = null,
  soil_mn: number | null = null,
  soil_s: number | null = null,
  soil_b: number | null = null
): FertilizerPlan | { error: string } {
  if (soil_n < 0 || soil_p < 0 || soil_k < 0 || soil_ph < 0) {
    return { error: "Soil values cannot be negative." };
  }
  if (soil_ph < 0 || soil_ph > 14) {
    return { error: "pH must be between 0 and 14." };
  }

  const normalizedCrop = (crop || '').toLowerCase().trim().replace(/[\s-]+/g, '_');
  const req = CROP_REQUIREMENTS[normalizedCrop] || CROP_REQUIREMENTS[(crop || '').toLowerCase()] || CROP_REQUIREMENTS['maize'];

  // --- Yield target scaling ---
  const standard_yield = CROP_STANDARD_YIELD[normalizedCrop] || CROP_STANDARD_YIELD[(crop || '').toLowerCase()] || 20;
  const target = (!target_yield || target_yield <= 0) ? standard_yield : target_yield;
  const yield_scale = Math.round((target / standard_yield) * 1000) / 1000;

  const target_n = req.N * yield_scale;
  const target_p = req.P * yield_scale;
  const target_k = req.K * yield_scale;

  // --- pH recommendation ---
  let ph_recommendation = "";
  if (soil_ph < 5.5) {
    ph_recommendation = getEngineText("phHighlyAcidic", lang, { ph: soil_ph });
  } else if (soil_ph > 8.0) {
    ph_recommendation = getEngineText("phHighlyAlkaline", lang, { ph: soil_ph });
  } else {
    ph_recommendation = getEngineText("phOptimal", lang, { ph: soil_ph });
  }

  // --- Deficiencies ---
  const deficiency_n = Math.max(0, target_n - soil_n);
  const deficiency_p = Math.max(0, target_p - soil_p);
  const deficiency_k = Math.max(0, target_k - soil_k);

  const total_required = target_n + target_p + target_k;
  const total_deficit = deficiency_n + deficiency_p + deficiency_k;
  const deficit_ratio = total_required > 0 ? total_deficit / total_required : 0;

  let severity_key = "optimal";
  if (deficit_ratio > 0 && deficit_ratio <= 0.3) {
    severity_key = "mild_deficit";
  } else if (deficit_ratio <= 0.6) {
    severity_key = "moderate_deficit";
  } else if (deficit_ratio > 0.6) {
    severity_key = "severe_deficit";
  }
  const severity = getEngineText(severity_key, lang);

  const n_eff = 0.50;
  const p_eff = 0.30;
  const k_eff = 0.60;

  // --- P source cost optimization (DAP vs SSP) ---
  // DAP is 46% P, price Rs 27/kg, delivers 18% N
  // SSP is 16% P, price Rs 8/kg, delivers 0% N
  const dap_needed_option = deficiency_p > 0 ? (deficiency_p / p_eff) / 0.46 : 0;
  const ssp_needed_option = deficiency_p > 0 ? (deficiency_p / p_eff) / 0.16 : 0;

  const cost_dap_option = dap_needed_option * FERTILIZER_PRICES.DAP;
  const cost_ssp_option = ssp_needed_option * FERTILIZER_PRICES.SSP;

  // If SSP cost is cheaper, SSP is recommended
  const recommended_p = (deficiency_p > 0 && cost_ssp_option < cost_dap_option) ? 'SSP' : 'DAP';
  const saving = recommended_p === 'SSP' ? Math.round((cost_dap_option - cost_ssp_option) * 100) / 100 : 0;

  let dap_needed = 0;
  let ssp_needed = 0;
  let n_from_p_eff = 0;
  let n_applied_via_dap = 0;

  if (recommended_p === 'SSP') {
    ssp_needed = ssp_needed_option;
  } else {
    dap_needed = dap_needed_option;
    n_applied_via_dap = dap_needed * 0.18;
    n_from_p_eff = n_applied_via_dap * n_eff;
  }

  const remaining_n = Math.max(0, deficiency_n - n_from_p_eff);
  const urea_needed = remaining_n > 0 ? (remaining_n / n_eff) / 0.46 : 0;
  const mop_needed = deficiency_k > 0 ? (deficiency_k / k_eff) / 0.60 : 0;

  // --- Applied nutrients ---
  const applied_n = urea_needed * 0.46 + dap_needed * 0.18;
  const applied_p = dap_needed * 0.46 + ssp_needed * 0.16;
  const applied_k = mop_needed * 0.60;

  // --- Micronutrient Plan ---
  const micronutrients: Record<string, any> = {};
  const microInputs = { Zn: soil_zn, Fe: soil_fe, Mn: soil_mn, S: soil_s, B: soil_b };
  for (const [nutrient, soil_val] of Object.entries(microInputs)) {
    if (soil_val === null) continue;
    const thresh = MICRONUTRIENT_THRESHOLDS[nutrient];
    let status = "Adequate";
    let dose = 0;
    if (soil_val < thresh.deficient) {
      status = "Deficient";
      dose = thresh.dose_kg_ha;
    } else if (soil_val < thresh.low) {
      status = "Low";
      dose = Math.round(thresh.dose_kg_ha * 0.5 * 10) / 10;
    }
    micronutrients[nutrient] = {
      soil_level: soil_val,
      unit: thresh.unit,
      status,
      fertilizer: dose > 0 ? thresh.fertilizer : 'None required',
      dose_kg_ha: dose,
      timing: thresh.timing
    };
  }

  // --- Expected Nutrient Loss & Risk ---
  let leaching_risk = 'Low';
  let n_leaching_pct = 3;
  if (rainfall > 1500) { leaching_risk = 'Very High'; n_leaching_pct = 30; }
  else if (rainfall > 1200) { leaching_risk = 'High'; n_leaching_pct = 20; }
  else if (rainfall > 800) { leaching_risk = 'Medium'; n_leaching_pct = 10; }

  let volatilization_risk = 'Low';
  let n_vol_pct = 3;
  if (soil_ph > 7.5 && temperature > 30) { volatilization_risk = 'High'; n_vol_pct = 20; }
  else if (soil_ph > 7.0 || temperature > 28) { volatilization_risk = 'Medium'; n_vol_pct = 10; }

  let runoff_risk = 'Low';
  let runoff_pct = 2;
  if (rainfall > 1200) { runoff_risk = 'High'; runoff_pct = 15; }
  else if (rainfall > 800) { runoff_risk = 'Medium'; runoff_pct = 8; }

  const total_n_loss_pct = Math.min(60, n_leaching_pct + n_vol_pct);

  const loss_risk = {
    leaching_risk, volatilization_risk, runoff_risk,
    n_leaching_loss_pct: n_leaching_pct, n_volatilization_loss_pct: n_vol_pct,
    runoff_loss_pct: runoff_pct, total_estimated_n_loss_pct: total_n_loss_pct
  };

  // --- Expected Nutrient Uptake & Recovery ---
  const uptake = {
    expected_n_uptake_kg_ha: Math.round(applied_n * n_eff * 100) / 100,
    expected_p_uptake_kg_ha: Math.round(applied_p * p_eff * 100) / 100,
    expected_k_uptake_kg_ha: Math.round(applied_k * k_eff * 100) / 100,
    n_efficiency_pct: n_eff * 100, p_efficiency_pct: p_eff * 100, k_efficiency_pct: k_eff * 100
  };

  const recovery = {
    n_recovery_rate_pct: n_eff * 100, p_recovery_rate_pct: p_eff * 100, k_recovery_rate_pct: k_eff * 100,
    n_recovered_kg_ha: Math.round(applied_n * n_eff * 100) / 100,
    p_recovered_kg_ha: Math.round(applied_p * p_eff * 100) / 100,
    k_recovered_kg_ha: Math.round(applied_k * k_eff * 100) / 100,
    n_lost_kg_ha: Math.round((applied_n - applied_n * n_eff) * 100) / 100,
    p_lost_kg_ha: Math.round((applied_p - applied_p * p_eff) * 100) / 100,
    k_lost_kg_ha: Math.round((applied_k - applied_k * k_eff) * 100) / 100
  };

  // --- Nutrient Timing Meta ---
  const nutrient_timing: Record<string, any> = {};
  for (const [stage, meta] of Object.entries(CROP_STAGE_NUTRIENT_PRIORITY)) {
    nutrient_timing[stage] = {
      days_after_sowing: meta.das,
      primary_nutrient: meta.primary_nutrient,
      rationale: meta.rationale,
      application_method: meta.application
    };
  }

  // --- Precision Schedule ---
  const template = SPLIT_APPLICATION_SCHEDULE[crop.toLowerCase()] || SPLIT_APPLICATION_SCHEDULE.default;
  const precision_schedule: Record<string, PrecisionScheduleStage> = {};
  
  const stageMetaLookup: Record<string, { das: number | string; priority: string; note: string }> = {
    'Basal Dose (Sowing)': { das: 0, priority: 'P + K + ⅓N', note: 'Broadcast and incorporate before sowing.' },
    'Vegetative Stage (30 DAS)': { das: 30, priority: 'Nitrogen (N)', note: 'Side-dress urea in rows; avoid leaf contact.' },
    'Flowering Stage (50 DAS)': { das: 50, priority: 'P + N', note: 'Top-dress urea; foliar P if deficient.' },
    'Grain Filling Stage (70 DAS)': { das: 70, priority: 'Potassium (K)', note: 'Foliar K spray or soil application.' },
    
    'Basal Dose (Transplanting)': { das: 0, priority: 'P + K + ¼N', note: 'Apply before transplanting.' },
    'Tillering (21 DAT)': { das: 21, priority: 'Nitrogen (N)', note: 'Top-dress Urea at active tillering.' },
    'Panicle Initiation (45 DAT)': { das: 45, priority: 'N + K', note: 'Critical stage — do not miss.' },
    'Heading Stage (60 DAT)': { das: 60, priority: 'K (foliar)', note: 'Foliar potassium to improve grain quality.' },
    
    'Basal Dose (Planting)': { das: 0, priority: 'P + K + ¼N', note: 'Apply in furrows at planting.' },
    'Grand Growth (60 DAP)': { das: 60, priority: 'Nitrogen (N)', note: 'Major N top-dressing at rapid growth phase.' },
    'Maturity Phase (120 DAP)': { das: 120, priority: 'N + K', note: 'Final dose; avoid excess N near harvest.' },
    
    'Squaring Stage (45 DAS)': { das: 45, priority: 'Nitrogen (N)', note: 'N drives square/boll formation.' },
    'Boll Development (75 DAS)': { das: 75, priority: 'P + K', note: 'Improves boll retention and fibre quality.' },
    
    'Crown Root (21 DAS)': { das: 21, priority: 'Nitrogen (N)', note: 'First irrigation + N top-dressing.' },
    'Jointing Stage (45 DAS)': { das: 45, priority: 'Nitrogen (N)', note: 'Critical for grain number; split urea here.' }
  };

  for (const [stage, fractions] of Object.entries(template)) {
    const meta = stageMetaLookup[stage] || { das: '—', priority: 'Mixed', note: '' };
    const u_split = Math.round(urea_needed * fractions.N * 100) / 100;
    const p_split = Math.round((dap_needed + ssp_needed) * fractions.P * 100) / 100;
    const k_split = Math.round(mop_needed * fractions.K * 100) / 100;

    precision_schedule[stage] = {
      Urea_kg_ha: u_split,
      DAP_SSP_kg_ha: p_split,
      MOP_kg_ha: k_split,
      days_after_sowing: meta.das,
      primary_nutrient: meta.priority,
      application_note: meta.note,

      urea_kg_ha: u_split,
      dap_ssp_kg_ha: p_split,
      mop_kg_ha: k_split,
      timing: typeof meta.das === 'number' ? `${meta.das} DAS` : String(meta.das),
      priority_nutrient: meta.priority,
      applied_npk: {
        N: Math.round((u_split * 0.46 + (recommended_p === 'DAP' ? p_split * 0.18 : 0)) * 100) / 100,
        P: Math.round((recommended_p === 'DAP' ? p_split * 0.46 : p_split * 0.16) * 100) / 100,
        K: Math.round((k_split * 0.60) * 100) / 100
      }
    };
  }

  // --- Organic Recommendations ---
  const organic_recs: Array<{ source: string; dose_t_ha: number; benefit: string }> = [];
  for (const [name, sourceData] of Object.entries(ORGANIC_SOURCES)) {
    if ((sourceData as any).applicable_crops && !(sourceData as any).applicable_crops.includes(crop.toLowerCase())) {
      continue;
    }
    organic_recs.push({
      source: name,
      dose_t_ha: sourceData.dose_t_ha,
      benefit: sourceData.benefit
    });
  }

  // --- NUE Efficiency Score ---
  const total_n_applied = applied_n;
  const total_p_applied = applied_p;
  const total_k_applied = applied_k;
  
  const nue_n = deficiency_n <= 0 ? 100.0 : total_n_applied <= 0 ? 0.0 : Math.round(Math.min(100, (deficiency_n / total_n_applied) * 100) * 10) / 10;
  const nue_p = deficiency_p <= 0 ? 100.0 : total_p_applied <= 0 ? 0.0 : Math.round(Math.min(100, (deficiency_p / total_p_applied) * 100) * 10) / 10;
  const nue_k = deficiency_k <= 0 ? 100.0 : total_k_applied <= 0 ? 0.0 : Math.round(Math.min(100, (deficiency_k / total_k_applied) * 100) * 10) / 10;
  const avg_nue = Math.round(((nue_n + nue_p + nue_k) / 3) * 10) / 10;
  const fert_score = Math.round(Math.min(100, avg_nue * 0.8 + 20) * 10) / 10;

  const efficiency = {
    nue_nitrogen: nue_n, nue_phosphorus: nue_p, nue_potassium: nue_k,
    average_nue: avg_nue, fertilizer_efficiency_score: fert_score
  };

  // --- Environmental Risk ---
  const env_advisories: string[] = [];
  let over_fert = false;
  let env_nitrate_risk = 'Low';
  let env_soil_deg_risk = 'Low';
  if (urea_needed > 150) {
    over_fert = true;
    env_advisories.push("Over-fertilization: Urea > 60 kg/acre — root burn & N runoff risk.");
  }
  if (dap_needed > 200) {
    over_fert = true;
    env_advisories.push("DAP is very high — eutrophication of water bodies risk.");
  }
  if (mop_needed > 80) {
    env_advisories.push("Excess MOP can block Ca/Mg uptake — keep below 32 kg/acre.");
  }
  if (urea_needed > 100 && rainfall > 1000) {
    env_nitrate_risk = 'High';
    env_advisories.push("High nitrate leaching risk: heavy rainfall + high urea → groundwater hazard.");
  } else if (urea_needed > 60 && rainfall > 700) {
    env_nitrate_risk = 'Medium';
  }
  if (soil_ph < 5.5 && urea_needed > 80) {
    env_soil_deg_risk = 'High';
    env_advisories.push("Acidic soil + high urea accelerates acidification — apply lime before urea.");
  } else if (soil_ph > 8.0 && dap_needed > 100) {
    env_soil_deg_risk = 'Medium';
    env_advisories.push("Alkaline soil reduces DAP P-availability — consider SSP + acidifying agents.");
  }

  const env_risk = {
    over_fertilization: over_fert,
    nitrate_risk: env_nitrate_risk,
    soil_degradation_risk: env_soil_deg_risk,
    environmental_advisories: env_advisories
  };

  // --- Smart Advisory List ---
  const smart_advisory: string[] = [];
  if (loss_risk.leaching_risk === 'High' || loss_risk.leaching_risk === 'Very High') {
    smart_advisory.push(`⚠ High nitrogen leaching risk (rainfall ${rainfall} mm, estimated ${loss_risk.n_leaching_loss_pct}% N loss). Split urea into 3–4 smaller applications to reduce leaching losses.`);
  }
  if (loss_risk.volatilization_risk === 'High') {
    smart_advisory.push(`⚠ High urea volatilization risk (alkaline pH + high temperature). Use neem-coated urea or incorporate urea into the soil immediately after application.`);
  }
  if (loss_risk.runoff_risk === 'High') {
    smart_advisory.push(`⚠ High surface runoff risk. Apply fertilizers in bands rather than broadcast to minimise nutrient loss in runoff water.`);
  }
  for (const [nutrient, info] of Object.entries(micronutrients)) {
    if (info.status === 'Deficient') {
      smart_advisory.push(`✅ Apply ${info.fertilizer} @ ${Math.round(info.dose_kg_ha / 2.47105)} kg/acre. Timing: ${info.timing}. (Soil ${nutrient}: ${info.soil_level} ${info.unit} — Deficient)`);
    } else if (info.status === 'Low') {
      smart_advisory.push(`ℹ ${nutrient} is low (${info.soil_level} ${info.unit}). Apply ${info.fertilizer} @ ${Math.round(info.dose_kg_ha / 2.47105)} kg/acre preventively. Timing: ${info.timing}.`);
    }
  }
  if (urea_needed > 100) {
    smart_advisory.push("✅ Split urea into 3 applications: ⅓ at basal (0 DAS), ⅓ at vegetative stage (25–30 DAS), ⅓ at flowering (50 DAS). Prevents root burn and maximises N use efficiency.");
  } else if (urea_needed > 0) {
    smart_advisory.push("✅ Split urea into 2 applications: 50% at basal (0 DAS) and 50% at vegetative stage (25–30 DAS) as top dressing.");
  }
  if (soil_ph > 8.0) {
    if (dap_needed > 0) {
      smart_advisory.push("⚠ Avoid heavy DAP in alkaline soil (pH > 8.0). Phosphorus becomes unavailable above pH 8. Prefer SSP or acidify the root zone with Gypsum.");
    }
    if (urea_needed > 80) {
      smart_advisory.push("⚠ In alkaline soil, urea volatilization accelerates rapidly. Incorporate urea immediately after broadcasting — do not leave on surface.");
    }
  }
  if (soil_ph < 5.5) {
    smart_advisory.push("⚠ Highly acidic soil reduces nutrient availability. Apply Agricultural Lime @ 0.5–1 t/acre before fertilization to raise pH above 6.0.");
  }
  if (micronutrients.S && micronutrients.S.status !== 'Adequate') {
    smart_advisory.push("✅ Apply Gypsum (CaSO4) at basal dose. Sulfur is critical for protein synthesis in oilseeds and pulses — deficiency causes pale young leaves.");
  }
  if (micronutrients.B && micronutrients.B.status !== 'Adequate') {
    smart_advisory.push("✅ Apply Borax @ 4 kg/acre at basal or as 0.2% foliar spray at flowering. Boron deficiency causes hollow heart in groundnut and poor fruit set in cotton.");
  }
  if (organic_recs.length > 0) {
    const sources = organic_recs.slice(0, 2).map(r => r.source.replace('_', ' '));
    smart_advisory.push(`🌱 Integrate organic inputs (${sources.join(', ')}) to reduce chemical fertilizer dependency by 20–30% and improve long-term soil health and water retention.`);
  }

  // --- Total Costs ---
  const prices = FERTILIZER_PRICES;
  const inf = FERTILIZER_INFLATION_INDEX;
  const total_cost = round2(
    (urea_needed * prices.Urea * inf.Urea) +
    (dap_needed * prices.DAP * inf.DAP) +
    (ssp_needed * prices.SSP * inf.SSP) +
    (mop_needed * prices.MOP * inf.MOP)
  );

  // --- Legacy reasons and timing strings ---
  const reasons: string[] = [ph_recommendation];
  if (deficiency_p > 0) {
    if (recommended_p === 'SSP') {
      reasons.push(getEngineText("lowPhosphorusReasonSSP", lang, {
        deficit: Math.round(deficiency_p * 100) / 100
      }));
    } else {
      reasons.push(getEngineText("lowPhosphorusReasonDAP", lang, {
        deficit: Math.round(deficiency_p * 100) / 100,
        n_dap: Math.round(n_applied_via_dap * 100) / 100
      }));
    }
  }
  if (remaining_n > 0) {
    const nReasonKey = recommended_p === 'SSP' ? "lowNitrogenReasonAfterSSP" : "lowNitrogenReasonAfterDAP";
    reasons.push(getEngineText(nReasonKey, lang, { deficit: Math.round(remaining_n * 100) / 100 }));
  } else if (deficiency_n > 0 && remaining_n === 0) {
    const nCoveredKey = recommended_p === 'SSP' ? "nitrogenCoveredBySSP" : "nitrogenCoveredByDAP";
    reasons.push(getEngineText(nCoveredKey, lang, { deficit: deficiency_n }));
  }
  if (deficiency_k > 0) {
    reasons.push(getEngineText("lowPotassiumReason", lang, { deficit: deficiency_k }));
  }
  if (deficiency_n === 0 && deficiency_p === 0 && deficiency_k === 0) {
    reasons.push(getEngineText("optimalNPK", lang));
  }
  if (urea_needed > 100) {
    reasons.push(getEngineText("highUreaWarning", lang));
  }
  if (mop_needed > 50) {
    reasons.push(getEngineText("highMopWarning", lang));
  }

  const timing_parts: string[] = [];
  if (dap_needed > 0 || ssp_needed > 0 || mop_needed > 0) {
    timing_parts.push(getEngineText("basalDose", lang, { psource: recommended_p }));
  }
  if (urea_needed > 100) {
    timing_parts.push(getEngineText("splitUreaHigh", lang));
  } else if (urea_needed > 0) {
    timing_parts.push(getEngineText("splitUreaNormal", lang));
  }
  const timing_str = timing_parts.length > 0 ? timing_parts.join(" ") : getEngineText("noTimingNeeded", lang);

  return {
    Urea: round2(urea_needed),
    DAP: round2(dap_needed),
    MOP: round2(mop_needed),
    SSP: round2(ssp_needed),
    Reason: reasons.join(" "),
    Timing_Advice: timing_str,
    Severity_Level: severity,

    target_yield_q_ha: target,
    standard_yield_q_ha: standard_yield,
    yield_scale_factor: yield_scale,
    adjusted_npk: { N: round2(target_n), P: round2(target_p), K: round2(target_k) },
    micronutrient_plan: micronutrients,
    nutrient_timing_intelligence: nutrient_timing,
    nutrient_uptake: uptake,
    nutrient_recovery: recovery,
    nutrient_loss_risk: loss_risk,
    precision_schedule,
    smart_advisory,
    recommended_p_source: recommended_p,
    p_source_cost_comparison: {
      DAP: { kg_ha: round2(dap_needed_option), cost_rs: round2(cost_dap_option) },
      SSP: { kg_ha: round2(ssp_needed_option), cost_rs: round2(cost_ssp_option) }
    },
    cost_saving_rs: saving,
    total_cost_rs: total_cost,
    organic_recommendations: organic_recs,
    efficiency,
    environmental_risk: env_risk
  };
}

export interface CostBreakdown {
  base_cost: number;
  urea_cost: number;
  dap_cost: number;
  mop_cost: number;
  total_fert_cost: number;
  irrigation_cost: number;
  total_cost: number;
}

export interface RevenueAnalysis {
  yield: number;
  total_revenue: number;
  net_profit: number;
  profit_per_acre: number;
  roi: number;
  roi_tag: string;
}

export interface ProfitReport {
  crop: string;
  area: number;
  market_price: number;
  costs: CostBreakdown;
  revenue: RevenueAnalysis;
  raw_market_price: number;
  effective_price: number;
  is_district_price: boolean;
  msp_supported: boolean;
  msp_value: number;
  base_yield_q_ha: number;
  climate_adjusted_yield: number;
  climate_factor: number;
  climate_compatibility: string;
  roi: number;
  risk_adjusted_roi: number;
  roi_penalty: number;
  fertilizer_cost_breakdown: any;
  irrigation_details: any;
  break_even_yield: number;
  break_even_price: number;
  market_volatility: number;
  volatility_label: string;
  demand_stability: number;
  economic_risk: string;
  profit_stability: number;
  economic_advisory: string[];
  net_profit: number;
  market_score?: number;
  profit_margin?: number;
}

export function normalizeEngineCropKey(crop: string): string {
  if (!crop) return 'jowar';
  const c = crop.toLowerCase().trim();
  if (c.includes('jowar') || c.includes('sorghum')) return 'jowar';
  if (c.includes('bengal') || c.includes('chickpea') || c.includes('gram') || c.includes('chana') || c.includes('kadale')) return 'bengal_gram';
  if (c.includes('wheat') || c.includes('durum') || c.includes('godhi')) return 'wheat';
  if (c.includes('cotton') || c.includes('kapas') || c.includes('hatti')) return 'cotton';
  if (c.includes('groundnut') || c.includes('peanut') || c.includes('kadalekayi')) return 'groundnut';
  if (c.includes('maize') || c.includes('corn') || c.includes('makka')) return 'maize';
  if (c.includes('sunflower') || c.includes('suryakanti')) return 'sunflower';
  if (c.includes('bajra') || c.includes('pearl')) return 'bajra';
  if (c.includes('toor') || c.includes('tur') || c.includes('pigeonpea') || c.includes('arhar')) return 'toor_dal';
  if (c.includes('soybean') || c.includes('soya')) return 'soybean';
  if (c.includes('rice') || c.includes('paddy') || c.includes('bhatta')) return 'rice';
  if (c.includes('sugarcane') || c.includes('kabbu')) return 'sugarcane';
  return c.replace(/^(rabi_|kharif_|summer_)/, '').replace(/_(rainfed|irrigated)$/, '');
}

export const CROP_ECONOMICS: Record<string, { yield_q_ha: number; price_q: number; base_cost_ha: number }> = {
  jowar:          { yield_q_ha: 15,  price_q: 3000, base_cost_ha: 15000 },
  rabi_jowar:     { yield_q_ha: 15,  price_q: 3225, base_cost_ha: 15000 },
  maize:          { yield_q_ha: 40,  price_q: 2200, base_cost_ha: 25000 },
  cotton:         { yield_q_ha: 20,  price_q: 7000, base_cost_ha: 40000 },
  groundnut:      { yield_q_ha: 20,  price_q: 5500, base_cost_ha: 30000 },
  bengal_gram:    { yield_q_ha: 12,  price_q: 5440, base_cost_ha: 18000 },
  sunflower:      { yield_q_ha: 15,  price_q: 5000, base_cost_ha: 20000 },
  toor_dal:       { yield_q_ha: 15,  price_q: 6000, base_cost_ha: 22000 },
  wheat:          { yield_q_ha: 35,  price_q: 2275, base_cost_ha: 20000 },
  wheat_rainfed:  { yield_q_ha: 25,  price_q: 2275, base_cost_ha: 18000 },
  wheat_irrigated:{ yield_q_ha: 35,  price_q: 2275, base_cost_ha: 20000 },
  bajra:          { yield_q_ha: 20,  price_q: 2500, base_cost_ha: 15000 },
  soybean:        { yield_q_ha: 20,  price_q: 4000, base_cost_ha: 22000 },
  rice:           { yield_q_ha: 40,  price_q: 2100, base_cost_ha: 35000 },
  sugarcane:      { yield_q_ha: 800, price_q: 315,  base_cost_ha: 60000 }
};

export function estimateProfit(
  crop: string,
  fertilizerPlan: FertilizerPlan,
  area_hectares: number = 1.0,
  lang: 'en' | 'hi' | 'kn' = 'en',
  district: string = 'gadag',
  climate_compatibility: string = 'Good',
  drought_risk: string = 'Low',
  irrigation_available: boolean = true,
  irrigation_type: string = 'electric_pump',
  market_result: MarketResult | null = null
): ProfitReport | { error: string } {
  const norm_key = normalizeEngineCropKey(crop);
  const raw_key = crop.toLowerCase().trim();
  const eco = CROP_ECONOMICS[raw_key] || CROP_ECONOMICS[norm_key] || CROP_ECONOMICS['jowar'];
  if (!eco) {
    return { error: "Crop economics not found." };
  }

  const crop_key = CROP_ECONOMICS[raw_key] ? raw_key : norm_key;
  const district_key = district.toLowerCase().trim();

  // --- 1. District Market Price ---
  let raw_price = eco.price_q;
  let is_district_price = false;
  const district_prices = DISTRICT_MARKET_PRICES[district_key];
  if (district_prices && district_prices[crop_key]) {
    raw_price = district_prices[crop_key];
    is_district_price = true;
  }

  // --- 2. MSP Floor ---
  const msp_value = MSP_DATA[crop_key] || 0;
  const effective_price = Math.max(raw_price, msp_value);
  const msp_supported = msp_value > raw_price;

  // --- 3. Weather-Adjusted Yield ---
  const req = CROP_REQUIREMENTS[crop_key] || { drought_tolerance: 'medium' };
  const drought_tol = req.drought_tolerance || 'medium';
  const base_factor = CLIMATE_YIELD_FACTORS[climate_compatibility] || 1.0;
  let drought_bonus = CLIMATE_YIELD_FACTORS.drought_bonus[drought_tol] || 0.0;
  
  if (drought_risk === 'High' && (drought_tol === 'low' || drought_tol === 'very_low')) {
    drought_bonus -= 0.10;
  } else if (drought_risk === 'High' && (drought_tol === 'very_high' || drought_tol === 'high')) {
    drought_bonus += 0.05;
  }
  const climate_factor = Math.max(0.40, Math.min(1.20, base_factor + drought_bonus));
  const adjusted_yield_ha = eco.yield_q_ha * climate_factor;
  const total_adjusted_yield = adjusted_yield_ha * area_hectares;

  // --- 5. Inflation-Adjusted Fertilizer Costs ---
  const prices = FERTILIZER_PRICES;
  const infl = FERTILIZER_INFLATION_INDEX;

  const cost_urea = (fertilizerPlan.Urea || 0) * prices.Urea * infl.Urea * area_hectares;
  const cost_dap = (fertilizerPlan.DAP || 0) * prices.DAP * infl.DAP * area_hectares;
  const cost_mop = (fertilizerPlan.MOP || 0) * prices.MOP * infl.MOP * area_hectares;
  const cost_ssp = (fertilizerPlan.SSP || 0) * prices.SSP * infl.SSP * area_hectares;
  const total_fert_cost = cost_urea + cost_dap + cost_mop + cost_ssp;

  // --- 6. Irrigation Cost ---
  let irrigation_cost = 0;
  let irr_details = {};
  if (!irrigation_available) {
    irr_details = { irrigation_type: 'rain-fed', base_rate_rs_ha: 0, need_factor: 0, irrigation_cost_rs: 0, note: 'Rain-fed farming — no irrigation cost.' };
  } else {
    const water_req = req.water_requirement || 'medium';
    const need_factor = IRRIGATION_NEED_FACTOR[water_req] || 0.6;
    const base_rate = IRRIGATION_COST_RATES[irrigation_type] || 2500;
    irrigation_cost = base_rate * need_factor * area_hectares;
    irr_details = { irrigation_type, base_rate_rs_ha: base_rate, water_requirement: water_req, need_factor, irrigation_cost_rs: round2(irrigation_cost) };
  }

  // --- Total Cost & Revenues ---
  const base_cost = eco.base_cost_ha * area_hectares;
  const total_cost = base_cost + total_fert_cost + irrigation_cost;
  const total_revenue = total_adjusted_yield * effective_price;
  const net_profit = total_revenue - total_cost;
  const roi = total_cost > 0 ? (net_profit / total_cost) * 100 : 0;
  const profit_per_acre = net_profit / (area_hectares * 2.47105);

  let roi_tag_key = "low_profit_risky";
  if (roi >= 200) { roi_tag_key = "highly_profitable"; }
  else if (roi >= 100) { roi_tag_key = "profitable"; }
  else if (roi >= 50) { roi_tag_key = "moderate"; }
  const roi_tag = getEngineText(roi_tag_key, lang);

  // --- 8. Market Volatility ---
  const volatility = MARKET_VOLATILITY_DATA[crop_key] || { volatility_score: 50, demand_stability: 70 };
  let volatility_label = 'Moderate';
  if (volatility.volatility_score >= 70) { volatility_label = 'High'; }
  else if (volatility.volatility_score < 45) { volatility_label = 'Low'; }

  // --- 4. Risk-Adjusted ROI ---
  const volatility_penalty = volatility.volatility_score > 30 ? (volatility.volatility_score - 30) * 0.4 : 0;
  const climate_penalty = (1.0 - climate_factor) * 30;
  const roi_penalty = Math.round((volatility_penalty + climate_penalty) * 10) / 10;
  const risk_adj_roi = Math.round(Math.max(0.0, roi - roi_penalty) * 10) / 10;

  // --- 7. Break-Even Analysis ---
  const bey = effective_price > 0 ? total_cost / effective_price : 0.0;
  const bep = total_adjusted_yield > 0 ? total_cost / total_adjusted_yield : 0.0;

  // --- 9. Economic Risk ---
  let risk_score = 0;
  if (volatility.volatility_score >= 70) { risk_score += 3; }
  else if (volatility.volatility_score >= 45) { risk_score += 2; }
  else { risk_score += 1; }

  if (climate_factor < 0.75) { risk_score += 3; }
  else if (climate_factor < 0.90) { risk_score += 2; }
  else { risk_score += 1; }

  const avg_inflation = (1.0 + 1.18 + 1.22 + 1.08 + 1.12 + 1.05 + 1.10) / 7;
  if (avg_inflation > 1.15) { risk_score += 2; }
  else if (avg_inflation > 1.05) { risk_score += 1; }

  if (!irrigation_available) { risk_score += 1; }

  if (roi < 50) { risk_score += 2; }
  else if (roi < 100) { risk_score += 1; }

  let economic_risk = 'Moderate';
  if (risk_score >= 8) { economic_risk = 'Very High'; }
  else if (risk_score >= 6) { economic_risk = 'High'; }
  else if (risk_score < 4) { economic_risk = 'Low'; }

  // --- 10. Profit Stability Score ---
  const vol_pts = Math.max(0, 30 - volatility.volatility_score * 0.3);
  const demand_pts = volatility.demand_stability * 0.25;
  const irr_pts = irrigation_available ? 15 : 0;
  const msp_pts = msp_supported || msp_value > 0 ? 10 : 0;
  const clim_pts = climate_factor * 20;
  let profit_stability = Math.round(Math.min(100, vol_pts + demand_pts + irr_pts + msp_pts + clim_pts) * 10) / 10;

  // --- 11. Economic Advisory AI messages ---
  const economic_advisory: string[] = [];
  if (roi >= 200) {
    economic_advisory.push("✅ Excellent ROI predicted. Strongly recommended for investment this season.");
  } else if (roi >= 100) {
    economic_advisory.push("✅ Good ROI predicted. Crop is financially viable under current conditions.");
  } else if (roi >= 50) {
    economic_advisory.push("⚠ Moderate ROI. Monitor input costs and market prices closely.");
  } else {
    economic_advisory.push("❌ Low ROI predicted. Review input costs or consider alternative crops.");
  }

  const gap = roi - risk_adj_roi;
  if (gap > 30) {
    economic_advisory.push(`⚠ Market and climate risks reduce effective ROI by ${Math.round(gap)}%. Risk-adjusted ROI: ${risk_adj_roi}% vs Base ROI: ${Math.round(roi)}%.`);
  }
  if (volatility.volatility_score >= 70) {
    economic_advisory.push(`⚠ ${crop.replace('_', ' ').toUpperCase()} market is highly volatile (volatility score: ${volatility.volatility_score}/100). Consider forward contracts or staggered selling to reduce price risk.`);
  }
  if (msp_value > 0) {
    economic_advisory.push(`✅ MSP support available for ${crop.replace('_', ' ').toUpperCase()} @ ₹${msp_value}/qtl. Farmer is protected against price crash below MSP.`);
  }
  if (is_district_price) {
    economic_advisory.push("📍 District-specific market price applied. Check local APMC mandi for real-time rates.");
  }
  if (!irrigation_available) {
    economic_advisory.push("⚠ No irrigation availability increases financial risk from drought. Choose drought-tolerant varieties and monitor rainfall forecasts.");
  } else if (irrigation_cost > 5000) {
    economic_advisory.push(`ℹ Irrigation cost is significant (₹${Math.round(irrigation_cost)}/season). Drip irrigation can reduce water use by 30–50% and cut costs over time.`);
  }

  const margin = total_adjusted_yield - bey;
  if (margin <= 0) {
    economic_advisory.push(`❌ Projected yield (${(total_adjusted_yield / 2.47105).toFixed(1)} q/acre) is BELOW break-even (${(bey / 2.47105).toFixed(1)} q/acre). Farming this crop is high-risk under current conditions.`);
  } else if (margin < total_adjusted_yield * 0.2) {
    economic_advisory.push(`⚠ Yield safety margin is thin: only ${(margin / 2.47105).toFixed(1)} q/acre above break-even. Any weather or price shock could result in losses.`);
  } else {
    economic_advisory.push(`✅ Comfortable yield buffer: ${(margin / 2.47105).toFixed(1)} q/acre above break-even. Good financial cushion against moderate price or weather fluctuations.`);
  }

  if (climate_factor < 0.80) {
    economic_advisory.push(`⚠ Climate-adjusted yield is ${Math.round((1 - climate_factor) * 100)}% below potential. Crop insurance is strongly recommended this season.`);
  }

  // --- Market Result Overrides ---
  let market_score_val = 70;
  let profit_margin_val = total_revenue > 0 ? Math.round((net_profit / total_revenue) * 100 * 10) / 10 : 0.0;
  if (market_result) {
    market_score_val = market_result.market_score || 70;
    profit_margin_val = market_result.profit_margin !== undefined ? market_result.profit_margin : profit_margin_val;
    const m_risk = market_result.market_risk || 'Moderate';
    if (m_risk === 'High') {
      volatility.volatility_score = 75;
      volatility_label = 'High';
    } else if (m_risk === 'Low') {
      volatility.volatility_score = 25;
      volatility_label = 'Low';
    }

    const economic_stability = market_result.economic_stability || 'Moderate';
    if (economic_stability === 'High') {
      profit_stability = 85.0;
    } else if (economic_stability === 'Low') {
      profit_stability = 30.0;
    } else {
      profit_stability = 60.0;
    }
  }

  return {
    market_score: market_score_val,
    profit_margin: profit_margin_val,
    crop: getLocalizedCropName(crop, lang).toUpperCase(),
    area: area_hectares,
    market_price: effective_price,
    costs: {
      base_cost: round2(base_cost),
      urea_cost: round2(cost_urea),
      dap_cost: round2(cost_dap),
      mop_cost: round2(cost_mop),
      total_fert_cost: round2(total_fert_cost),
      irrigation_cost: round2(irrigation_cost),
      total_cost: round2(total_cost)
    },
    revenue: {
      yield: round2(total_adjusted_yield),
      total_revenue: round2(total_revenue),
      net_profit: round2(net_profit),
      profit_per_acre: round2(profit_per_acre),
      roi: Math.round(roi * 10) / 10,
      roi_tag
    },

    raw_market_price: raw_price,
    effective_price,
    is_district_price,
    msp_supported,
    msp_value,
    base_yield_q_ha: eco.yield_q_ha,
    climate_adjusted_yield: round2(total_adjusted_yield),
    climate_factor,
    climate_compatibility,
    roi: Math.round(roi * 10) / 10,
    risk_adjusted_roi: risk_adj_roi,
    roi_penalty,
    fertilizer_cost_breakdown: { items: fertilizerPlan },
    irrigation_details: irr_details,
    break_even_yield: round2(bey),
    break_even_price: round2(bep),
    market_volatility: volatility.volatility_score,
    volatility_label,
    demand_stability: volatility.demand_stability,
    economic_risk,
    profit_stability,
    economic_advisory,
    net_profit: round2(net_profit)
  };
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

// ============================================================
// MARKET TRENDS DATA (from settings.py / crop_selection.py)
// ============================================================
const MARKET_TRENDS: Record<string, { price_stability: number; demand: number }> = {
  jowar:       { price_stability: 70, demand: 70 },
  maize:       { price_stability: 65, demand: 72 },
  cotton:      { price_stability: 30, demand: 80 },
  groundnut:   { price_stability: 45, demand: 72 },
  bengal_gram: { price_stability: 55, demand: 75 },
  sunflower:   { price_stability: 50, demand: 68 },
  bajra:       { price_stability: 78, demand: 65 },
  wheat:       { price_stability: 88, demand: 90 },
  toor_dal:    { price_stability: 50, demand: 74 },
  soybean:     { price_stability: 48, demand: 70 },
  rice:        { price_stability: 82, demand: 92 },
  sugarcane:   { price_stability: 85, demand: 88 },
};

const IRRIGATION_REQUIREMENT: Record<string, string> = {
  jowar: 'low', maize: 'medium', cotton: 'high', groundnut: 'medium',
  bengal_gram: 'low', sunflower: 'medium', bajra: 'low', wheat: 'medium',
  toor_dal: 'medium', soybean: 'medium', rice: 'very_high', sugarcane: 'very_high'
};

// ============================================================
// DECISION SCORE ENGINE (from crop_selection.py)
// ============================================================
export interface DecisionReport {
  selected_crop: string;
  final_score: number;
  decision_confidence: number;
  selection_reason: string;
  soil_score: number;
  climate_score: number;
  profit_score: number;
  market_score: number;
  risk_score: number;
  sustainability_score: number;
  district_priority: number;
  irrigation_penalty: number;
  resilience_bonus: number;
  market_risk: number;
  price_stability: number;
  demand: number;
  crop_water_req: string;
  drought_tolerance: string;
  alternative_crops: Array<{ crop: string; final_score: number; market_risk: number }>;
}

function _buildSelectionReason(crop: string, bd: Record<string, number | string>): string {
  const reasons: string[] = [];
  if ((bd.profit_score as number) >= 75) reasons.push(`high profitability (${(bd.profit_score as number).toFixed(0)}/100)`);
  if ((bd.sustainability_score as number) >= 70) reasons.push(`strong sustainability (${(bd.sustainability_score as number).toFixed(0)}/100)`);
  if ((bd.district_priority as number) >= 10) reasons.push(`district priority bonus (+${bd.district_priority})`);
  if ((bd.resilience_bonus as number) >= 10) reasons.push('excellent drought resilience');
  if ((bd.demand as number) >= 80) reasons.push(`high market demand (${bd.demand}%)`);
  if ((bd.market_risk as number) <= 25) reasons.push('very stable market prices');
  if ((bd.irrigation_penalty as number) === 0 && bd.crop_water_req === 'low') reasons.push('rain-fed friendly (low irrigation need)');
  const cropName = crop.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  if (reasons.length > 0) return `${cropName} selected due to: ` + reasons.join(', ') + '.';
  return `${cropName} is the best balanced choice given current soil, climate, and market conditions.`;
}

export function selectCrop(
  candidates: Array<{
    crop: string; soil_score: number; climate_score: number; profit_score: number;
    risk_score: number; market_score?: number; sustainability_score: number; district_priority?: number;
  }>,
  irrigation_available: boolean = true,
  district: string = '',
  market_result: MarketResult | null = null
): DecisionReport | { error: string } {
  if (!candidates || candidates.length === 0) return { error: 'No candidate crops provided.' };
  const district_key = district.toLowerCase().trim();
  const ranked: Array<Record<string, number | string>> = [];
  for (const c of candidates) {
    const crop = c.crop || '';
    if (!crop) continue;
    const req = CROP_REQUIREMENTS[crop] || {};
    const drought_tol: string = (req as any).drought_tolerance || 'medium';
    let dp = c.district_priority || 0;
    if (dp === 0 && DISTRICT_CROP_PRIORITY[district_key]) dp = DISTRICT_CROP_PRIORITY[district_key][crop] || 0;
    let market_score = c.market_score || 0;
    if (market_score === 0) market_score = MARKET_TRENDS[crop]?.demand || 70;
    const market_data = MARKET_TRENDS[crop] || { price_stability: 70, demand: 70 };
    const price_stability = market_data.price_stability;
    const market_risk = 100 - price_stability;
    let final_score = (
      c.soil_score + c.climate_score + c.profit_score +
      market_score + c.sustainability_score - c.risk_score
    );
    let irrigation_penalty = 0;
    const crop_water_req = IRRIGATION_REQUIREMENT[crop] || 'medium';
    if (!irrigation_available && (crop_water_req === 'high' || crop_water_req === 'very_high')) { irrigation_penalty = 20; final_score -= 20; }
    let resilience_bonus = 0;
    if (drought_tol === 'very_high') resilience_bonus = 15;
    else if (drought_tol === 'high') resilience_bonus = 10;
    else if (drought_tol === 'medium') resilience_bonus = 5;
    final_score += resilience_bonus;
    ranked.push({
      crop, final_score: Math.round(final_score * 100) / 100,
      soil_score: Math.round(c.soil_score * 100) / 100, climate_score: Math.round(c.climate_score * 100) / 100,
      profit_score: Math.round(c.profit_score * 100) / 100, market_score: Math.round(market_score * 100) / 100,
      risk_score: Math.round(c.risk_score * 100) / 100, sustainability_score: Math.round(c.sustainability_score * 100) / 100,
      district_priority: dp, irrigation_penalty, resilience_bonus, market_risk, price_stability,
      demand: market_data.demand, crop_water_req, drought_tolerance: drought_tol
    });
  }
  if (ranked.length === 0) return { error: 'All candidate entries were invalid.' };
  ranked.sort((a, b) => (b.final_score as number) - (a.final_score as number));
  const best = ranked[0];
  const decision_confidence = Math.min(99, Math.max(20, Math.round((best.final_score as number) * 10) / 10));
  return {
    selected_crop: best.crop as string, final_score: best.final_score as number, decision_confidence,
    selection_reason: _buildSelectionReason(best.crop as string, best),
    soil_score: best.soil_score as number, climate_score: best.climate_score as number,
    profit_score: best.profit_score as number, market_score: best.market_score as number,
    risk_score: best.risk_score as number, sustainability_score: best.sustainability_score as number,
    district_priority: best.district_priority as number, irrigation_penalty: best.irrigation_penalty as number,
    resilience_bonus: best.resilience_bonus as number, market_risk: best.market_risk as number,
    price_stability: best.price_stability as number, demand: best.demand as number,
    crop_water_req: best.crop_water_req as string, drought_tolerance: best.drought_tolerance as string,
    alternative_crops: ranked.slice(1).map(r => ({ crop: r.crop as string, final_score: r.final_score as number, market_risk: r.market_risk as number }))
  };
}

export interface AdvisoryReport {
  soil_advisory: string[];
  weather_advisory: string[];
  crop_advisory: string[];
  nutrient_advisory: string[];
  irrigation_advisory: string[];
  economic_advisory: string[];
  risk_alerts: string[];
  sustainability_advisory: string[];
  climate_advisory: string[];
  priority_actions: string[];
  sowing_advisory: string[];
  market_advisory: string[];
}

export function generateAdvisories(
  soil_n: number, soil_p: number, soil_k: number, soil_ph: number,
  rainfall: number, temperature: number, humidity: number,
  season: string, soil_type: string, crop: string,
  micronutrients: Record<string, number | boolean> = {},
  economic_data: Record<string, any> = {},
  lang: 'en' | 'hi' | 'kn' = 'en',
  weather_result: WeatherResult | null = null
): AdvisoryReport {
  const report: AdvisoryReport = {
    soil_advisory: [], weather_advisory: [], crop_advisory: [],
    nutrient_advisory: [], irrigation_advisory: [], economic_advisory: [],
    risk_alerts: [], sustainability_advisory: [], climate_advisory: [], priority_actions: [],
    sowing_advisory: [], market_advisory: []
  };
  const c_soil = soil_type.toLowerCase();
  const c_crop = crop.toLowerCase();
  const market_price = economic_data.market_price || 0;
  const msp_price = economic_data.msp_price || 0;
  const volatility = economic_data.volatility || 0;
  const demand = economic_data.demand || 0;
  const cropName = crop.replace(/_/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
  const req: any = CROP_REQUIREMENTS[c_crop] || {};

  const advisory_trans = {
    en: {
      drought_action: "Use moisture conservation techniques.",
      onion_fungal_alert: "High fungal disease probability for onion crop.",
      zinc_soil_adv: "Apply ZnSO4 before sowing.",
      flood_weather_adv: "Avoid excess irrigation due to high rainfall.",
      high_risk_crop_adv: "Consider climate-resilient crop alternatives."
    },
    hi: {
      drought_action: "नमी संरक्षण तकनीकों का उपयोग करें।",
      onion_fungal_alert: "प्याज की फसल के लिए फंगल रोग की उच्च संभावना।",
      zinc_soil_adv: "बुआई से पहले ZnSO4 (जिंक सल्फेट) डालें।",
      flood_weather_adv: "अत्यधिक वर्षा के कारण अतिरिक्त सिंचाई से बचें।",
      high_risk_crop_adv: "जलवायु-अनुकूल वैकल्पिक फसलों पर विचार करें।"
    },
    kn: {
      drought_action: "ಮಣ್ಣಿನ ತೇವಾಂಶ ಸಂರಕ್ಷಣಾ ವಿಧಾನಗಳನ್ನು ಬಳಸಿ.",
      onion_fungal_alert: "ಈರುಳ್ಳಿ ಬೆಳೆಗೆ ಶಿಲೀಂಧ್ರ ರೋಗ ಬರುವ ಹೆಚ್ಚಿನ ಸಾಧ್ಯತೆಯಿದೆ.",
      zinc_soil_adv: "ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ (ZnSO4) ಅನ್ವಯಿಸಿ.",
      flood_weather_adv: "ಅತಿಯಾದ ಮಳೆಯಿಂದಾಗಿ ಹೆಚ್ಚಿನ ನೀರಾವರಿ ನೀಡುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      high_risk_crop_adv: "ಹವಾಮಾನ ಬದಲಾವಣೆಯನ್ನು ತಡೆದುಕೊಳ್ಳುವ ಪರ್ಯಾಯ ಬೆಳೆಗಳನ್ನು ಪರಿಗಣಿಸಿ."
    }
  }[lang] || {
    drought_action: "Use moisture conservation techniques.",
    onion_fungal_alert: "High fungal disease probability for onion crop.",
    zinc_soil_adv: "Apply ZnSO4 before sowing.",
    flood_weather_adv: "Avoid excess irrigation due to high rainfall.",
    high_risk_crop_adv: "Consider climate-resilient crop alternatives."
  };

  const add = (cat: keyof Omit<AdvisoryReport,'priority_actions'>, msg: string, pri: 'CRITICAL'|'HIGH'|null = null) => {
    report[cat].push(msg);
    if (pri) report.priority_actions.push((pri === 'CRITICAL' ? '⚠️ [CRITICAL] ' : '⭐ [HIGH] ') + msg);
  };

  // SOIL
  if (soil_ph < 5.5) add('soil_advisory', `Highly acidic soil detected (pH ${soil_ph}). Apply agricultural lime to raise soil pH and enhance nutrient availability.`, 'HIGH');
  if (soil_ph > 8.0) add('soil_advisory', `Highly alkaline soil detected (pH ${soil_ph}). Apply organic compost or Gypsum to reduce alkalinity and reclaim soil structure.`, 'HIGH');
  if (c_soil === 'sandy') add('soil_advisory', 'Sandy soil has low water and nutrient retention. Apply organic compost or green manure to improve soil water holding capacity.');
  if (c_soil === 'clayey') add('soil_advisory', 'Clayey soil has slow drainage and is prone to waterlogging. Avoid over-watering and ensure robust surface drainage channels.');

  // WEATHER
  if (rainfall < 500) add('weather_advisory', `Below-normal rainfall expected (${rainfall} mm). Use mulching, plastic sheeting, and moisture conservation techniques.`, 'HIGH');
  if (rainfall > 1200) add('weather_advisory', `Heavy rainfall region/season detected (${rainfall} mm). Prepare trenches to prevent field flooding and avoid nutrient leaching.`, 'HIGH');
  if (temperature > 38) add('weather_advisory', `High temperature detected (${temperature}°C). Schedule light, frequent irrigations in evening hours to prevent thermal stress.`, 'HIGH');
  if (temperature < 15) add('weather_advisory', `Low temperature conditions (${temperature}°C) may slow down vegetative growth. Monitor crops closely for delayed growth stages.`);
  if (humidity > 75 && temperature > 28) add('weather_advisory', `High humidity (${humidity}%) combined with warm temperature (${temperature}°C) creates favourable conditions for fungal and bacterial diseases. Scout crops regularly.`);

  // CROP
  if (rainfall < 500 && c_crop === 'cotton') add('crop_advisory', `Jowar is more climate-resilient than cotton under current low-rainfall conditions (${rainfall} mm).`, 'HIGH');
  if (c_soil === 'red' && ['cotton','rice'].includes(c_crop)) add('crop_advisory', `${cropName} is best suited for clayey/black soils. Red soils may limit yield unless supplemented heavily with organic matter.`);
  if (req.season && !req.season.includes(season.toLowerCase())) add('crop_advisory', `${cropName} is not naturally suited for ${season} season. Standard recommended seasons are: ${req.season.join(', ')}.`, 'HIGH');

  // NUTRIENT
  if (soil_n < 50) add('nutrient_advisory', `Soil Nitrogen is very low (${soil_n} kg/acre). Apply Urea as per stage-wise schedule and incorporate green manure.`, 'HIGH');
  if (soil_p < 30) add('nutrient_advisory', `Soil Phosphorus is low (${soil_p} kg/acre). Apply DAP or Single Super Phosphate (SSP) near the crop root zone during sowing.`, 'HIGH');
  if (soil_k < 30) add('nutrient_advisory', `Soil Potassium is deficient (${soil_k} kg/acre). Apply Muriate of Potash (MOP) to enhance stalk strength and drought/pest resistance.`, 'HIGH');
  if (['maize','cotton','wheat','rice'].includes(c_crop)) add('nutrient_advisory', 'To minimize leaching and volatilization, split Nitrogen fertilizer into 3 applications: Basal (sowing), vegetative stage, and flowering stage.', 'HIGH');
  const zn_val = typeof micronutrients['Zn'] === 'number' ? micronutrients['Zn'] as number : null;
  const fe_val = typeof micronutrients['Fe'] === 'number' ? micronutrients['Fe'] as number : null;
  const mn_val = typeof micronutrients['Mn'] === 'number' ? micronutrients['Mn'] as number : null;
  const b_val  = typeof micronutrients['B']  === 'number' ? micronutrients['B']  as number : null;
  if ((zn_val !== null && zn_val < 0.6) || micronutrients['zn_deficient'] === true || (fe_val !== null && fe_val < 4.5) || (mn_val !== null && mn_val < 2.0) || (b_val !== null && b_val < 0.5))
    add('nutrient_advisory', 'Micronutrient deficiencies detected in soil. Apply multi-micronutrient mixture to improve crop growth, enzyme activity, and seed yield.');
  if (soil_ph > 8.0 && ((zn_val !== null && zn_val < 0.6) || micronutrients['zn_deficient'] === true))
    add('nutrient_advisory', 'High pH may reduce zinc availability. Apply Zinc Sulphate (ZnSO4) @ 10 kg/acre before sowing to improve zinc availability.', 'CRITICAL');

  // IRRIGATION
  if (rainfall < 500 && c_crop === 'cotton') add('irrigation_advisory', `Use drip irrigation and moisture conservation practices since rainfall is low (${rainfall} mm) for a water-intensive crop like Cotton.`, 'HIGH');
  if (['cotton','maize','wheat','sunflower','groundnut','rice','soybean'].includes(c_crop)) add('irrigation_advisory', 'Increase irrigation frequency during critical growth stages like the flowering and grain-filling stage to optimize grain weight.', 'HIGH');
  if (['jowar','bajra','bengal_gram'].includes(c_crop)) add('irrigation_advisory', `Avoid over-irrigation. ${cropName} is highly drought-tolerant and extremely sensitive to waterlogging at any stage.`);
  if (['maize','bengal_gram','soybean'].includes(c_crop) && rainfall > 1000) add('irrigation_advisory', `${cropName} is highly sensitive to waterlogging. Ensure excellent drainage to avoid crop yellowing and root rot under wet conditions.`, 'HIGH');

  // ECONOMIC
  if (volatility > 70 && c_crop === 'cotton') add('economic_advisory', 'Cotton prices are highly volatile this season. Consider Groundnut for stable and safer market returns.', 'HIGH');
  if (volatility > 65 && c_crop !== 'cotton') add('economic_advisory', `${cropName} prices are highly volatile this season. Consider split selling or securing forward contracts if possible.`);
  if (market_price > 0 && msp_price > 0 && market_price <= msp_price) add('economic_advisory', `Current market price (${String.fromCharCode(8377)}${Math.round(market_price)}/q) is near or below government MSP (${String.fromCharCode(8377)}${Math.round(msp_price)}/q). Utilize government procurement channels for guaranteed pricing.`, 'HIGH');
  if (demand > 80) add('economic_advisory', `${cropName} is experiencing strong market demand (${demand}%). Sellers are in a favorable position; monitor regional markets for price peaks.`);

  // RISK ALERTS
  if (humidity > 80 && ['cotton','rice','groundnut','soybean'].includes(c_crop)) add('risk_alerts', `High fungal disease risk detected for ${cropName} due to high humidity (${humidity}%). Monitor for leaf spot/blight and apply preventive bio-fungicides.`, 'CRITICAL');
  if (temperature > 30 && humidity > 70) add('risk_alerts', `Warm and humid weather (${temperature}${String.fromCharCode(176)}C, ${humidity}%) detected. High risk of sucking pests multiplication. Install yellow sticky traps and inspect leaf undersides.`, 'HIGH');
  if (rainfall > 1200) add('risk_alerts', `High risk of fertilizer leaching and runoff due to heavy rainfall (${rainfall} mm). Avoid applying top-dress urea during active heavy downpours.`, 'HIGH');

  // SUSTAINABILITY
  if (soil_n > 150) add('sustainability_advisory', `Reduce excessive urea usage. Soil Nitrogen is already extremely high (${soil_n} kg/acre). Over-application causes soil acidification, mineral imbalances, and groundwater pollution.`, 'CRITICAL');
  if (['cotton','maize','rice','sugarcane'].includes(c_crop)) add('sustainability_advisory', `Rotate ${cropName} with nitrogen-fixing leguminous pulses (such as Toor Dal or Bengal Gram) next season to restore soil organic structure and break pest cycles.`, 'HIGH');
  if (['sandy','red'].includes(c_soil)) add('sustainability_advisory', 'Sandy/Red soils require organic carbon enrichment. Sow green manure crops like Sunnhemp or Daincha and incorporate them into the soil before the main crop.');

  // Integrated Rule 1: Drought Advisory
  if (rainfall < 350) {
    add('weather_advisory', advisory_trans.drought_action, 'HIGH');
  }

  // Integrated Rule 2: High Humidity + Onion Crop Fungal Alert
  if (humidity > 80 && c_crop === 'onion') {
    add('risk_alerts', advisory_trans.onion_fungal_alert, 'CRITICAL');
  }

  // Integrated Rule 3: High pH or Zinc Deficiency
  const znDef = typeof micronutrients['Zn'] === 'number' ? (micronutrients['Zn'] as number) < 0.6 : micronutrients['zn_deficient'] === true;
  if (soil_ph > 8.0 && znDef) {
    add('soil_advisory', advisory_trans.zinc_soil_adv, 'CRITICAL');
  }

  // Integrated Rule 4: Flood Risk Irrigation Restriction
  if (rainfall > 1200) {
    add('weather_advisory', advisory_trans.flood_weather_adv, 'HIGH');
  }

  // Integrated Rule 5: Climate-Aware Crop Alternative Advisory
  if (soil_ph < 5.0 || soil_ph > 9.0 || soil_n < 20) {
    add('crop_advisory', advisory_trans.high_risk_crop_adv, 'HIGH');
  }

  // ============================================================
  // CLIMATE ADVISORY RULES (mirroring smart_advisory.py logic)
  // ============================================================
  const cropClimateTrans = {
    en: {
      highly_suitable: (crop: string, ws: number) =>
        `${crop} is highly climate-compatible with current conditions (Weather Score: ${ws}/100). Optimal growing environment detected — maximize inputs for best yield.`,
      moderately_suitable: (crop: string, ws: number) =>
        `${crop} is moderately suited to current climate (Weather Score: ${ws}/100). Some environmental stress present — apply mitigation strategies.`,
      climate_risk: (crop: string, ws: number) =>
        `Climate risk detected for ${crop} (Weather Score: ${ws}/100). Consider switching to a climate-resilient alternative crop.`,
      unknown: () =>
        'Climate compatibility unknown. Enter temperature and humidity for full climate intelligence.',
      score_excellent: (ws: number) =>
        `Excellent agro-climate score (${ws}/100). All major weather parameters are within optimal range for crop growth.`,
      score_moderate: (ws: number) =>
        `Moderate agro-climate score (${ws}/100). Some weather parameters are outside the ideal range — monitor crop stress carefully.`,
      score_poor: (ws: number) =>
        `Poor agro-climate score (${ws}/100). High environmental stress expected — prioritize climate adaptation and stress-relief measures.`,
      climate_risk_low: () =>
        'Overall climate risk is Low. Conditions are stable for crop production this season.',
      climate_risk_moderate: () =>
        'Overall climate risk is Moderate. Prepare contingency plans for drought/excess rain/pest pressure.',
      climate_risk_high: () =>
        'Overall climate risk is High. Immediate field-level adaptation strategies required — consider crop insurance and resilient varieties.',
      drought_crop_warning: (crop: string) =>
        `${crop} has high water demand — critical under current low rainfall. Activate drip irrigation immediately.`,
      heat_sensitive_warning: (crop: string, temp: number) =>
        `${crop} may suffer heat-induced yield loss at ${temp}°C. Apply potassium foliar spray and increase irrigation frequency.`,
      flood_sensitive_warning: (crop: string) =>
        `${crop} is sensitive to waterlogging. Ensure surface drainage channels are functional under current high rainfall conditions.`,
      drought_resilient_suitable: (crop: string) =>
        `${crop} is drought-tolerant and well-suited for current dry conditions. Maintain conservative irrigation practices.`,
    },
    hi: {
      highly_suitable: (crop: string, ws: number) =>
        `${crop} वर्तमान जलवायु परिस्थितियों के साथ अत्यधिक अनुकूल है (मौसम स्कोर: ${ws}/100). सर्वोत्तम उपज के लिए इनपुट अधिकतम करें।`,
      moderately_suitable: (crop: string, ws: number) =>
        `${crop} वर्तमान जलवायु के लिए मध्यम रूप से उपयुक्त है (मौसम स्कोर: ${ws}/100). कुछ पर्यावरणीय तनाव है — शमन रणनीतियाँ लागू करें।`,
      climate_risk: (crop: string, ws: number) =>
        `${crop} के लिए जलवायु जोखिम पाया गया (मौसम स्कोर: ${ws}/100). जलवायु-लचीली वैकल्पिक फसल पर विचार करें।`,
      unknown: () => 'जलवायु अनुकूलता अज्ञात। पूर्ण जलवायु जानकारी के लिए तापमान और आर्द्रता दर्ज करें।',
      score_excellent: (ws: number) => `उत्कृष्ट कृषि-जलवायु स्कोर (${ws}/100). सभी प्रमुख मौसम मापदंड इष्टतम सीमा में हैं।`,
      score_moderate: (ws: number) => `मध्यम कृषि-जलवायु स्कोर (${ws}/100). कुछ मौसम मापदंड आदर्श सीमा से बाहर हैं।`,
      score_poor: (ws: number) => `खराब कृषि-जलवायु स्कोर (${ws}/100). उच्च पर्यावरणीय तनाव की उम्मीद है।`,
      climate_risk_low: () => 'समग्र जलवायु जोखिम कम है। इस सीजन में फसल उत्पादन के लिए परिस्थितियाँ स्थिर हैं।',
      climate_risk_moderate: () => 'समग्र जलवायु जोखिम मध्यम है। सूखे/अधिक बारिश/कीट दबाव के लिए आकस्मिक योजनाएँ तैयार करें।',
      climate_risk_high: () => 'समग्र जलवायु जोखिम उच्च है। तत्काल अनुकूलन रणनीतियाँ आवश्यक हैं।',
      drought_crop_warning: (crop: string) => `${crop} में उच्च जल मांग है — वर्तमान कम वर्षा में ड्रिप सिंचाई तुरंत सक्रिय करें।`,
      heat_sensitive_warning: (crop: string, temp: number) => `${crop} को ${temp}°C पर गर्मी से उपज हानि हो सकती है।`,
      flood_sensitive_warning: (crop: string) => `${crop} जलभराव के प्रति संवेदनशील है। जल निकासी सुनिश्चित करें।`,
      drought_resilient_suitable: (crop: string) => `${crop} सूखा-सहनशील है और वर्तमान शुष्क परिस्थितियों के लिए उपयुक्त है।`,
    },
    kn: {
      highly_suitable: (crop: string, ws: number) =>
        `${crop} ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳಿಗೆ ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿದೆ (ಹವಾಮಾನ ಸ್ಕೋರ್: ${ws}/100). ಅತ್ಯುತ್ತಮ ಇಳುವರಿಗಾಗಿ ಒಳಹರಿವನ್ನು ಗರಿಷ್ಠಗೊಳಿಸಿ.`,
      moderately_suitable: (crop: string, ws: number) =>
        `${crop} ಪ್ರಸ್ತುತ ಹವಾಮಾನಕ್ಕೆ ಮಧ್ಯಮ ಸೂಕ್ತವಾಗಿದೆ (ಸ್ಕೋರ್: ${ws}/100). ಪರಿಸರ ಒತ್ತಡ ನಿರ್ವಹಿಸಿ.`,
      climate_risk: (crop: string, ws: number) =>
        `${crop} ಗೆ ಹವಾಮಾನ ಅಪಾಯ ಕಂಡುಬಂದಿದೆ (ಸ್ಕೋರ್: ${ws}/100). ಹವಾಮಾನ ಸ್ಥಿತಿಸ್ಥಾಪಕ ಬೆಳೆ ಪರಿಗಣಿಸಿ.`,
      unknown: () => 'ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ ತಿಳಿದಿಲ್ಲ. ತಾಪಮಾನ ಮತ್ತು ತೇವಾಂಶ ನಮೂದಿಸಿ.',
      score_excellent: (ws: number) => `ಉತ್ತಮ ಕೃಷಿ-ಹವಾಮಾನ ಸ್ಕೋರ್ (${ws}/100). ಎಲ್ಲಾ ಮುಖ್ಯ ಹವಾಮಾನ ನಿಯತಾಂಕಗಳು ಅತ್ಯುತ್ತಮ ವ್ಯಾಪ್ತಿಯಲ್ಲಿವೆ.`,
      score_moderate: (ws: number) => `ಮಧ್ಯಮ ಕೃಷಿ-ಹವಾಮಾನ ಸ್ಕೋರ್ (${ws}/100). ಕೆಲವು ಹವಾಮಾನ ನಿಯತಾಂಕಗಳು ಸೂಕ್ತ ವ್ಯಾಪ್ತಿಯಿಂದ ಹೊರಗಿವೆ.`,
      score_poor: (ws: number) => `ಕಳಪೆ ಕೃಷಿ-ಹವಾಮಾನ ಸ್ಕೋರ್ (${ws}/100). ಹೆಚ್ಚಿನ ಪರಿಸರ ಒತ್ತಡ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ.`,
      climate_risk_low: () => 'ಒಟ್ಟಾರೆ ಹವಾಮಾನ ಅಪಾಯ ಕಡಿಮೆ. ಈ ಹಂಗಾಮಿನಲ್ಲಿ ಬೆಳೆ ಉತ್ಪಾದನೆಗೆ ಪರಿಸ್ಥಿತಿಗಳು ಸ್ಥಿರವಾಗಿವೆ.',
      climate_risk_moderate: () => 'ಒಟ್ಟಾರೆ ಹವಾಮಾನ ಅಪಾಯ ಮಧ್ಯಮ. ಮುಂಜಾಗ್ರತಾ ಯೋಜನೆಗಳನ್ನು ತಯಾರಿಸಿ.',
      climate_risk_high: () => 'ಒಟ್ಟಾರೆ ಹವಾಮಾನ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ. ತಕ್ಷಣ ಹೊಂದಾಣಿಕೆ ಕ್ರಮಗಳು ಅಗತ್ಯ.',
      drought_crop_warning: (crop: string) => `${crop} ಹೆಚ್ಚಿನ ನೀರಿನ ಬೇಡಿಕೆಯನ್ನು ಹೊಂದಿದೆ — ತಕ್ಷಣ ಹನಿ ನೀರಾವರಿ ಸಕ್ರಿಯಗೊಳಿಸಿ.`,
      heat_sensitive_warning: (crop: string, temp: number) => `${crop} ${temp}°C ತಾಪಮಾನದಲ್ಲಿ ಇಳುವರಿ ನಷ್ಟ ಅನುಭವಿಸಬಹುದು.`,
      flood_sensitive_warning: (crop: string) => `${crop} ಜಲಾವೃತಕ್ಕೆ ಸೂಕ್ಷ್ಮ. ಒಳಚರಂಡಿ ಖಚಿತಪಡಿಸಿ.`,
      drought_resilient_suitable: (crop: string) => `${crop} ಬರ-ಸಹಿಷ್ಣುವಾಗಿದ್ದು ಪ್ರಸ್ತುತ ಶುಷ್ಕ ಪರಿಸ್ಥಿತಿಗಳಿಗೆ ಸೂಕ್ತ.`,
    }
  }[lang] || {
      highly_suitable: (crop: string, ws: number) =>
        `${crop} is highly climate-compatible with current conditions (Weather Score: ${ws}/100).`,
      moderately_suitable: (crop: string, ws: number) =>
        `${crop} is moderately suited to current climate (Weather Score: ${ws}/100).`,
      climate_risk: (crop: string, ws: number) =>
        `Climate risk detected for ${crop} (Weather Score: ${ws}/100). Consider switching to a resilient alternative.`,
      unknown: () => 'Climate compatibility unknown. Enter temperature and humidity for full climate intelligence.',
      score_excellent: (ws: number) => `Excellent agro-climate score (${ws}/100).`,
      score_moderate: (ws: number) => `Moderate agro-climate score (${ws}/100).`,
      score_poor: (ws: number) => `Poor agro-climate score (${ws}/100). High environmental stress expected.`,
      climate_risk_low: () => 'Overall climate risk is Low. Conditions are stable for crop production.',
      climate_risk_moderate: () => 'Overall climate risk is Moderate. Prepare contingency plans.',
      climate_risk_high: () => 'Overall climate risk is High. Immediate adaptation strategies required.',
      drought_crop_warning: (crop: string) => `${crop} has high water demand — activate drip irrigation immediately.`,
      heat_sensitive_warning: (crop: string, temp: number) => `${crop} may suffer heat-induced yield loss at ${temp}°C.`,
      flood_sensitive_warning: (crop: string) => `${crop} is sensitive to waterlogging. Ensure drainage.`,
      drought_resilient_suitable: (crop: string) => `${crop} is drought-tolerant and suitable for current dry conditions.`,
  };

  if (weather_result) {
    const ws = weather_result.weather_score;
    const ccm = weather_result.crop_climate_match;
    const cr = weather_result.climate_risk;
    const cropDisplayName = c_crop.replace(/_/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
    const req_c: any = CROP_REQUIREMENTS[c_crop] || {};

    // Rule CA-1: Crop–Climate Match Advisory
    if (ccm === 'Highly Suitable') {
      add('climate_advisory', cropClimateTrans.highly_suitable(cropDisplayName, ws));
    } else if (ccm === 'Moderately Suitable') {
      add('climate_advisory', cropClimateTrans.moderately_suitable(cropDisplayName, ws));
    } else if (ccm === 'Unsuitable' || ccm === 'Climate Risk') {
      add('climate_advisory', cropClimateTrans.climate_risk(cropDisplayName, ws), 'HIGH');
    } else {
      add('climate_advisory', cropClimateTrans.unknown());
    }

    // Rule CA-2: Weather Score Tier Advisory
    if (ws >= 80) {
      add('climate_advisory', cropClimateTrans.score_excellent(ws));
    } else if (ws >= 55) {
      add('climate_advisory', cropClimateTrans.score_moderate(ws));
    } else {
      add('climate_advisory', cropClimateTrans.score_poor(ws), 'HIGH');
    }

    // Rule CA-3: Overall Climate Risk Banner Advisory
    if (cr === 'Low') {
      add('climate_advisory', cropClimateTrans.climate_risk_low());
    } else if (cr === 'Moderate') {
      add('climate_advisory', cropClimateTrans.climate_risk_moderate());
    } else if (cr === 'High') {
      add('climate_advisory', cropClimateTrans.climate_risk_high(), 'HIGH');
    }

    // Rule CA-4: Drought risk + high-water crop warning
    if (weather_result.drought_risk === 'High' &&
        (req_c.water_requirement === 'high' || req_c.water_requirement === 'very_high')) {
      add('climate_advisory', cropClimateTrans.drought_crop_warning(cropDisplayName), 'HIGH');
    }

    // Rule CA-5: Heat stress + heat-sensitive crop warning
    if (weather_result.heat_stress === 'High' && temperature > 35 &&
        req_c.temperature_max && temperature > req_c.temperature_max) {
      add('climate_advisory', cropClimateTrans.heat_sensitive_warning(cropDisplayName, temperature), 'HIGH');
    }

    // Rule CA-6: Flood/high rainfall + waterlogging-sensitive crop warning
    if (weather_result.flood_risk !== 'Low' &&
        (req_c.drought_tolerance === 'low' || req_c.drought_tolerance === 'very_low')) {
      add('climate_advisory', cropClimateTrans.flood_sensitive_warning(cropDisplayName), 'HIGH');
    }

    // Rule CA-7: Drought resilient crop match under drought conditions
    if (weather_result.drought_risk !== 'Low' &&
        (req_c.drought_tolerance === 'high' || req_c.drought_tolerance === 'very_high')) {
      add('climate_advisory', cropClimateTrans.drought_resilient_suitable(cropDisplayName));
    }
  }
  // --- SOWING INTELLIGENCE CLIENT ADVISORIES ---
  const sowing_res = analyzeSowingIntelligence(crop, season, rainfall, temperature, humidity, economic_data.district || 'Gadag', lang);
  report.sowing_advisory = sowing_res.sowing_advisory;

  // --- MARKET INTELLIGENCE CLIENT ADVISORIES ---
  const market_dist = economic_data.district || 'Gadag';
  const expected_profit = economic_data.expected_profit || 0;
  const production_cost = economic_data.production_cost || 0;
  const risk_level = economic_data.risk_level || (volatility > 50 ? 'High' : (volatility > 25 ? 'Moderate' : 'Low'));
  const market_res = analyzeMarketIntelligence(
    crop,
    market_dist,
    market_price,
    expected_profit,
    production_cost,
    risk_level,
    season,
    lang
  );
  report.market_advisory = market_res.market_advisory;
  if (market_res.market_risk === "High") {
    const vol_msg = {
      en: "Market volatility detected. Stagger selling or consider lock-in contracts.",
      hi: "बाजार में उतार-चढ़ाव देखा गया। बिक्री को रोकें या अनुबंधों पर विचार करें।",
      kn: "ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಏರಿಳಿತ ಕಂಡುಬಂದಿದೆ. ಹಂತ ಹಂತವಾಗಿ ಮಾರಾಟ ಮಾಡಿ ಅಥವಾ ಒಪ್ಪಂದ ಕೃಷಿ ಪರಿಗಣಿಸಿ."
    }[lang] || "Market volatility detected.";
    if (!report.risk_alerts.includes(vol_msg)) {
      report.risk_alerts.push(vol_msg);
      report.priority_actions.push("[CRITICAL] " + vol_msg);
    }
  }
  if (sowing_res.early_sowing_risk === "High") {
    report.priority_actions.push({
      en: "[CRITICAL] Inadequate seasonal rainfall. Sowing under dry conditions is extremely risky. Wait for at least 50mm rainfall or ensure supplemental irrigation is available.",
      hi: "[CRITICAL] अपर्याप्त मौसमी बारिश। शुष्क परिस्थितियों में बुआई करना अत्यंत जोखिम भरा है। कम से कम 50 मिमी बारिश की प्रतीक्षा करें या पूरक सिंचाई सुनिश्चित करें।",
      kn: "[CRITICAL] ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಮಳೆ ಕೊರತೆ. ಒಣ ಮಣ್ಣಿನಲ್ಲಿ ಬಿತ್ತನೆ ಮಾಡುವುದು ಅತ್ಯಂತ ಅಪಾಯಕಾರಿ. ಕನಿಷ್ಠ 50ಮಿಮೀ ಮಳೆಗೆ ಕಾಯಿರಿ ಅಥವಾ ಪೂರಕ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ."
    }[lang] || sowing_res.sowing_advisory[0]);
  }
  if (sowing_res.delayed_sowing_risk === "High") {
    report.priority_actions.push({
      en: "[CRITICAL] High temperature stress during sowing window may damage germinating seeds. Mulch soil and restrict sowing to dawn/dusk.",
      hi: "[CRITICAL] बुआई के समय उच्च तापमान का तनाव। उगते बीजों को नुकसान हो सकता है। मल्चिंग का उपयोग करें और सुबह/शाम ही बुआई करें।",
      kn: "[CRITICAL] ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಹೆಚ್ಚಿನ ತಾಪಮಾನದ ಒತ್ತಡ. ಇದು ಮೊಳಕೆಯೊಡೆಯುವ ಬೀಜಗಳಿಗೆ ಹಾನಿ ಮಾಡಬಹುದು. ಮಣ್ಣಿನಲ್ಲಿ ಮಲ್ಚಿಂಗ್ ಬಳಸಿ ಮತ್ತು ಬೆಳಗಿನ ಜಾವ ಅಥವಾ ಸಾಯಂಕಾಲದ ವೇಳೆ ಬಿತ್ತನೆ ಮಾಡಿ."
    }[lang] || sowing_res.sowing_advisory[0]);
  }

  // Deduplicate priority actions list preserving order
  const seen = new Set<string>();
  report.priority_actions = report.priority_actions.filter(x => !seen.has(x) && seen.add(x));

  return report;
}

// ============================================================================
// 1. SOIL INTELLIGENCE ENGINE MODULE
// ============================================================================
export interface SoilResult {
  soil_health_score: number;
  fertility_class: string;
  npk_score: number;
  micronutrient_score: number;
  micronutrient_risk: string[];
  organic_carbon_status: string;
  ph_status: string;
  soil_productivity_index: number;
  soil_improvement_advisory: string[];
}

export function analyzeSoil(
  soil_n: number,
  soil_p: number,
  soil_k: number,
  soil_ph: number,
  organic_carbon: number,
  zinc: number,
  iron: number,
  manganese: number,
  soil_type: string = "loamy",
  lang: 'en' | 'hi' | 'kn' = 'en'
): SoilResult {
  let npk_deficiency_score = 0;
  if (soil_n < 40) npk_deficiency_score += (40 - soil_n);
  if (soil_p < 30) npk_deficiency_score += (30 - soil_p);
  if (soil_k < 30) npk_deficiency_score += (30 - soil_k);

  const npk_score = Math.max(0, 100 - npk_deficiency_score);

  let micronutrient_score = 100;
  const micronutrient_risk: string[] = [];

  const m_risk_trans = {
    en: { zn: "Zinc Deficiency", fe: "Iron Deficiency", mn: "Manganese Deficiency" },
    hi: { zn: "जिंक की कमी", fe: "लोहे की कमी", mn: "मैंगनीज की कमी" },
    kn: { zn: "ಸತುವಿನ ಕೊರತೆ", fe: "ಕಬ್ಬಿಣದ ಕೊರತೆ", mn: "ಮ್ಯಾಂಗನೀಸ್ ಕೊರತೆ" }
  }[lang] || { zn: "Zinc Deficiency", fe: "Iron Deficiency", mn: "Manganese Deficiency" };

  if (zinc < 0.6) {
    micronutrient_score -= 20;
    micronutrient_risk.push(m_risk_trans.zn);
  }
  if (iron < 4.5) {
    micronutrient_score -= 20;
    micronutrient_risk.push(m_risk_trans.fe);
  }
  if (manganese < 2.0) {
    micronutrient_score -= 15;
    micronutrient_risk.push(m_risk_trans.mn);
  }
  micronutrient_score = Math.max(0, micronutrient_score);

  let oc_status = "Good Organic Carbon";
  let oc_score = 100;

  const oc_trans = {
    en: { low: "Low Organic Carbon", mod: "Moderate Organic Carbon", good: "Good Organic Carbon" },
    hi: { low: "कम जैविक कार्बन", mod: "मध्यम जैविक कार्बन", good: "अच्छा जैविक कार्बन" },
    kn: { low: "ಕಡಿಮೆ ಸಾವಯವ ಇಂಗಾಲ", mod: "ಮಧ್ಯಮ ಸಾವಯವ ಇಂಗಾಲ", good: "ಉತ್ತಮ ಸಾವಯವ ಇಂಗಾಲ" }
  }[lang] || { low: "Low Organic Carbon", mod: "Moderate Organic Carbon", good: "Good Organic Carbon" };

  if (organic_carbon < 0.5) {
    oc_status = oc_trans.low;
    oc_score = 40;
  } else if (organic_carbon < 0.75) {
    oc_status = oc_trans.mod;
    oc_score = 70;
  } else {
    oc_status = oc_trans.good;
    oc_score = 100;
  }

  let ph_score = 100;
  let ph_status = "Optimal";

  const ph_trans = {
    en: { opt: "Optimal", mod: "Moderate", poor: "Poor" },
    hi: { opt: "अनुकूलतम", mod: "सामान्य", poor: "खराब" },
    kn: { opt: "ಅತ್ಯುತ್ತಮ", mod: "ಮಧ್ಯಮ", poor: "ಕಡಿಮೆ" }
  }[lang] || { opt: "Optimal", mod: "Moderate", poor: "Poor" };

  if (soil_ph >= 6.0 && soil_ph <= 7.5) {
    ph_score = 100;
    ph_status = ph_trans.opt;
  } else if ((soil_ph >= 5.5 && soil_ph < 6.0) || (soil_ph > 7.5 && soil_ph <= 8.0)) {
    ph_score = 70;
    ph_status = ph_trans.mod;
  } else {
    ph_score = 40;
    ph_status = ph_trans.poor;
  }

  const soil_health_score = Math.round(
    (npk_score * 0.35 + micronutrient_score * 0.25 + oc_score * 0.20 + ph_score * 0.20) * 10
  ) / 10;

  let fertility_class = "Poor Soil";
  const fert_trans = {
    en: { high: "Highly Fertile", mod: "Moderately Fertile", low: "Low Fertility", poor: "Poor Soil" },
    hi: { high: "अत्यधिक उपजाऊ", mod: "सामान्य उपजाऊ", low: "कम उपजाऊ", poor: "खराब मिट्टी" },
    kn: { high: "ಹೆಚ್ಚು ಫಲವತ್ತಾದ ಮಣ್ಣು", mod: "ಮಧ್ಯಮ ಫಲವತ್ತಾದ ಮಣ್ಣು", low: "ಕಡಿಮೆ ಫಲವತ್ತಾದ ಮಣ್ಣು", poor: "ಬಹಳ ಕಡಿಮೆ ಫಲವತ್ತಾದ ಮಣ್ಣು" }
  }[lang] || { high: "Highly Fertile", mod: "Moderately Fertile", low: "Low Fertility", poor: "Poor Soil" };

  if (soil_health_score >= 85) {
    fertility_class = fert_trans.high;
  } else if (soil_health_score >= 70) {
    fertility_class = fert_trans.mod;
  } else if (soil_health_score >= 50) {
    fertility_class = fert_trans.low;
  } else {
    fertility_class = fert_trans.poor;
  }

  const soil_productivity_index = Math.round(((soil_health_score + micronutrient_score) / 2) * 10) / 10;

  const advisories: string[] = [];
  
  const adv_trans = {
    en: {
      lowN: "Apply nitrogen-rich fertilizers like Urea.",
      lowP: "Apply phosphorus fertilizers like DAP.",
      lowK: "Apply potash fertilizers like MOP.",
      lowOC: "Add compost or farmyard manure to improve soil organic carbon.",
      znDef: "Apply Zinc Sulphate (ZnSO4) to correct zinc deficiency.",
      feDef: "Apply Ferrous Sulphate to improve iron availability.",
      mnDef: "Apply manganese-based micronutrient fertilizers.",
      acidic: "Apply lime to reduce soil acidity.",
      alkaline: "Apply gypsum and organic matter to reduce alkalinity."
    },
    hi: {
      lowN: "नाइट्रोजन युक्त उर्वरक जैसे यूरिया डालें।",
      lowP: "फास्फोरस उर्वरक जैसे डीएपी (DAP) डालें।",
      lowK: "पोटाश उर्वरक जैसे एमओपी (MOP) डालें।",
      lowOC: "मिट्टी में जैविक कार्बन सुधारने के लिए कंपोस्ट या गोबर की खाद डालें।",
      znDef: "जिंक की कमी दूर करने के लिए जिंक सल्फेट (ZnSO4) डालें।",
      feDef: "लोहे की उपलब्धता बढ़ाने के लिए फेरस सल्फेट डालें।",
      mnDef: "मैंगनीज आधारित सूक्ष्म पोषक उर्वरक डालें।",
      acidic: "मिट्टी की अम्लता कम करने के लिए चूना (Lime) डालें।",
      alkaline: "क्षारीयता कम करने के लिए जिप्सम और जैविक पदार्थ डालें।"
    },
    kn: {
      lowN: "ಯೂರಿಯಾದಂತಹ ಸಾರಜನಕ ಭರಿತ ರಸಗೊಬ್ಬರ ಬಳಸಿ.",
      lowP: "ಡಿಎಪಿ (DAP) ನಂತಹ ರಂಜಕ ರಸಗೊಬ್ಬರ ಬಳಸಿ.",
      lowK: "ಎಂಒಪಿ (MOP) ನಂತಹ ಪೊಟಾಷ್ ರಸಗೊಬ್ಬರ ಬಳಸಿ.",
      lowOC: "ಮಣ್ಣಿನ ಸಾವಯವ ಇಂಗಾಲ ಸುಧಾರಿಸಲು ಕಂಪೋಸ್ಟ್ ಅಥವಾ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ.",
      znDef: "ಸತುವಿನ ಕೊರತೆ ಸರಿಪಡಿಸಲು ಜಿಂಕ್ ಸಲ್ಫೇಟ್ (ZnSO4) ಬಳಸಿ.",
      feDef: "ಕಬಿಣದ ಲಭ್ಯತೆ ಹೆಚ್ಚಿಸಲು ಫೆರಸ್ ಸಲ್ಫೇಟ್ ಬಳಸಿ.",
      mnDef: "ಮ್ಯಾಂಗನೀಸ್ ಆಧಾರಿತ ಸೂಕ್ಷ್ಮ ಪೋಷಕ ರಸಗೊಬ್ಬರ ಬಳಸಿ.",
      acidic: "ಮಣ್ಣಿನ ಆಮ್ಲೀಯತೆ ಕಡಿಮೆ ಮಾಡಲು ಸುಣ್ಣ (Lime) ಹಾಕಿ.",
      alkaline: "ಕ್ಷಾರೀಯತೆ ಕಡಿಮೆ ಮಾಡಲು ಜಿಪ್ಸಮ್ ಮತ್ತು ಸಾವಯವ ಪದಾರ್ಥ ಹಾಕಿ."
    }
  }[lang] || {
    lowN: "Apply nitrogen-rich fertilizers like Urea.",
    lowP: "Apply phosphorus fertilizers like DAP.",
    lowK: "Apply potash fertilizers like MOP.",
    lowOC: "Add compost or farmyard manure to improve soil organic carbon.",
    znDef: "Apply Zinc Sulphate (ZnSO4) to correct zinc deficiency.",
    feDef: "Apply Ferrous Sulphate to improve iron availability.",
    mnDef: "Apply manganese-based micronutrient fertilizers.",
    acidic: "Apply lime to reduce soil acidity.",
    alkaline: "Apply gypsum and organic matter to reduce alkalinity."
  };

  if (soil_n < 40) advisories.push(adv_trans.lowN);
  if (soil_p < 30) advisories.push(adv_trans.lowP);
  if (soil_k < 30) advisories.push(adv_trans.lowK);
  if (organic_carbon < 0.5) advisories.push(adv_trans.lowOC);
  if (zinc < 0.6) advisories.push(adv_trans.znDef);
  if (iron < 4.5) advisories.push(adv_trans.feDef);
  if (manganese < 2.0) advisories.push(adv_trans.mnDef);
  if (soil_ph < 5.5) advisories.push(adv_trans.acidic);
  if (soil_ph > 8) advisories.push(adv_trans.alkaline);

  return {
    soil_health_score,
    fertility_class,
    npk_score,
    micronutrient_score,
    micronutrient_risk,
    organic_carbon_status: oc_status,
    ph_status,
    soil_productivity_index,
    soil_improvement_advisory: advisories
  };
}

// ============================================================================
// 2. DISEASE INTELLIGENCE ENGINE MODULE
// ============================================================================
export const CROP_DISEASE_PROFILES: Record<string, { fungal_sensitive?: boolean; pest_sensitive?: boolean; humidity_risk?: number; heat_risk?: number }> = {
  onion: { fungal_sensitive: true, humidity_risk: 75 },
  cotton: { pest_sensitive: true, heat_risk: 38 },
  groundnut: { fungal_sensitive: true }
};

export interface DiseaseResult {
  disease_risk: string;
  fungal_risk: string;
  pest_risk: string;
  bacterial_risk: string;
  crop_vulnerability: string;
  risk_score: number;
  disease_alerts: string[];
  prevention_advisory: string[];
  recommended_actions: string[];
  pesticide_recommendation: string[];
}

export function analyzeDiseaseIntelligence(
  temperature: number,
  humidity: number,
  rainfall: number,
  crop: string,
  season: string,
  weather_result: any = null,
  irrigation_result: any = null,
  lang: 'en' | 'hi' | 'kn' = 'en'
): DiseaseResult {
  const lang_clean = ['en', 'hi', 'kn'].includes(lang) ? lang : 'en';
  const crop_clean = crop ? crop.trim().toLowerCase() : '';

  const t = {
    en: {
      fungal_high: "Critical fungal disease probability detected due to warm, high humidity conditions.",
      fungal_mod: "Moderate fungal disease risk. Keep field humidity monitored.",
      pest_high: "High temperature and high humidity elevate sucking pest infestation threat.",
      pest_mod: "Moderate pest activity risk under current climate indicators.",
      bacterial_high: "Excessive wetness and warm conditions trigger high risk of bacterial blight or wilt.",
      bacterial_mod: "Moderate bacterial infection threat. Ensure proper spacing for ventilation.",
      irrigation_risk: "Over-irrigation risk is High. Suspend active watering to prevent root-zone aeration issues and fungal dampening.",
      heavy_rain_risk: "Heavy seasonal rainfall is saturating soil. Active drainage is required to avoid root rot.",
      onion_fungal: "Onion is extremely sensitive to fungal pathogens like Downy Mildew under current high humidity.",
      cotton_pest: "Cotton crop is sensitive to pests. Monitor whitefly and bollworm activity under heat stress.",
      groundnut_fungal: "Groundnut is highly susceptible to tikka leaf spot fungal infections in warm wet conditions.",
      general_safe: "Microclimatic disease and pest indicators are within normal thresholds. Continue daily crop scouting.",
      act_drainage: "Ensure proper field drainage and avoid excess irrigation.",
      act_spacing: "Maintain wider spacing between plants to improve air circulation and canopy drying.",
      act_neem: "Spray organic bio-pesticides (like Neem oil) under moderate pest risk.",
      act_copper: "Apply protective copper-based fungicides if fungal risk persists.",
      act_scouting: "Monitor leaf undersides regularly for sucking pest infestations.",
      act_trichoderma: "Incorporate Trichoderma bio-agent into soil to prevent root wilt."
    },
    hi: {
      fungal_high: "गर्म और उच्च आर्द्रता की स्थिति के कारण गंभीर फंगल रोग की संभावना पाई गई है।",
      fungal_mod: "मध्यम फंगल रोग जोखिम। खेत की आर्द्रता की निगरानी रखें।",
      pest_high: "उच्च तापमान और उच्च आर्द्रता चूसने वाले कीटों के प्रकोप के खतरे को बढ़ाते हैं।",
      pest_mod: "वर्तमान जलवायु संकेतकों के तहत मध्यम कीट गतिविधि का जोखिम है।",
      bacterial_high: "अत्यधिक गीलापन और गर्म परिस्थितियां बैक्टीरियल ब्लाइट या विल्ट के उच्च जोखिम को ट्रिगर करती हैं।",
      bacterial_mod: "मध्यम बैक्टीरियल संक्रमण का खतरा। वेंटिलेशन के लिए पौधों के बीच उचित दूरी सुनिश्चित करें।",
      irrigation_risk: "अत्यधिक सिंचाई का जोखिम उच्च है। जड़ क्षेत्र में हवा की कमी और फंगल सड़न को रोकने के लिए सक्रिय सिंचाई स्थगित करें।",
      heavy_rain_risk: "भारी मौसमी बारिश मिट्टी को संतृप्त कर रही है। जड़ सड़न से बचने के लिए जल निकासी आवश्यक है।",
      onion_fungal: "वर्तमान उच्च आर्द्रता में प्याज डाउनी मिल्ड्यू जैसे फंगल रोगजनकों के प्रति अत्यधिक संवेदनशील है।",
      cotton_pest: "कपास की फसल कीटों के प्रति संवेदनशील है। गर्मी के तनाव में सफेद मक्खी और सुंडी की गतिविधि की निगरानी करें।",
      groundnut_fungal: "मूंगफली गर्म गीली परिस्थितियों में टिक्का लीफ स्पॉट फंगल संक्रमण के प्रति अत्यधिक संवेदनशील है।",
      general_safe: "सूक्ष्म जलवायु रोग और कीट संकेतक सामान्य सीमा में हैं। दैनिक फसल निगरानी जारी रखें।",
      act_drainage: "खेत में उचित जल निकासी सुनिश्चित करें और अत्यधिक सिंचाई से बचें।",
      act_spacing: "हवा के संचार और पत्तियों को सुखाने के लिए पौधों के बीच अधिक दूरी बनाए रखें।",
      act_neem: "मध्यम कीट जोखिम के तहत जैविक जैव-कीटनाशक (जैसे नीम का तेल) का छिड़काव करें।",
      act_copper: "यदि फंगल जोखिम बना रहता है, तो सुरक्षात्मक तांबा-आधारित कवकनाशी लगाएं।",
      act_scouting: "चूसने वाले कीटों के प्रकोप के लिए पत्तियों के निचले हिस्से की नियमित निगरानी करें।",
      act_trichoderma: "जड़ विल्ट को रोकने के लिए मिट्टी में ट्राइकोडर्मा जैव-एजेंट मिलाएं।"
    },
    kn: {
      fungal_high: "ಬೆಚ್ಚಗಿನ ಮತ್ತು ಹೆಚ್ಚಿನ ತೇವಾಂಶದಿಂದಾಗಿ ಶಿಲೀಂಧ್ರ ರೋಗದ ತೀವ್ರ ಅಪಾಯ ಕಂಡುಬಂದಿದೆ.",
      fungal_mod: "ಮಧ್ಯಮ ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯ. ಹೊಲದ ತೇವಾಂಶವನ್ನು ಗಮನಿಸುತ್ತಿರಿ.",
      pest_high: "ಹೆಚ್ಚಿನ ತಾಪಮಾನ ಮತ್ತು ಹೆಚ್ಚಿನ ತೇವಾಂಶವು ಕೀಟಗಳ ಹರಡುವಿಕೆಯ ತೀವ್ರ ಅಪಾಯವನ್ನು ಉಂಟುಮಾಡುತ್ತದೆ.",
      pest_mod: "ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಸೂಚಕಗಳ ಅಡಿಯಲ್ಲಿ ಮಧ್ಯಮ ಕೀಟ ಚಟುವಟಿಕೆಯ ಅಪಾಯವಿದೆ.",
      bacterial_high: "ಅತಿಯಾದ ಒದ್ದೆ ಮತ್ತು ಬೆಚ್ಚಗಿನ ವಾತಾವರಣವು ಬ್ಯಾಕ್ಟೀರಿಯಾದ ಬ್ಲೈಟ್ ಅಥವಾ ಬಾಡುವಿಕೆ ರೋಗಕ್ಕೆ ಕಾರಣವಾಗುತ್ತದೆ.",
      bacterial_mod: "ಮಧ್ಯಮ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಸೋಂಕಿನ ಅಪಾಯ. ಹೊಲದಲ್ಲಿ ಗಾಳಿಯಾಡಲು ಗಿಡಗಳ ನಡುವೆ ಸೂಕ್ತ ಅಂತರ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
      irrigation_risk: "ಅತಿಯಾದ ನೀರಾವರಿಯ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ. ಬೇರು ಕೊಳೆಯುವುದನ್ನು ತಪ್ಪಿಸಲು ಸಕ್ರಿಯ ನೀರಾವರಿಯನ್ನು ತಡೆಹಿಡಿಯಿರಿ.",
      heavy_rain_risk: "ಭಾರೀ ಮಳೆಯಿಂದಾಗಿ ಮಣ್ಣು ಅತಿಯಾಗಿ ಒದ್ದೆಯಾಗಿದೆ. ಬೇರು ಕೊಳೆಯದಂತೆ ತಡೆಯಲು ಹೊಲದಿಂದ ನೀರು ಹೊರಹೋಗಲು ಕಾಲುವೆ ಮಾಡಿ.",
      onion_fungal: "ಪ್ರಸ್ತುತ ಹೆಚ್ಚಿನ ತೇವಾಂಶದಲ್ಲಿ ಈರುಳ್ಳಿ ಬೆಳೆಯು ಡೌನಿ ಮಿಲ್ಡ್ಯೂ ನಂತಹ ಶಿಲೀಂಧ್ರ ರೋಗಕ್ಕೆ ತುತ್ತಾಗುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚು.",
      cotton_pest: "ಹತ್ತಿ ಬೆಳೆಯು ಕೀಟಗಳಿಗೆ ಸೂಕ್ಷ್ಮವಾಗಿದೆ. ಹೆಚ್ಚಿನ ಬಿಸಿಲಿನಲ್ಲಿ ಬಿಳಿ ನೊಣ ಮತ್ತು ಕಾಯಿ ಕೊರಕ ಕೀಟಗಳ ಮೇಲೆ ನಿಗಾ ಇರಿಸಿ.",
      groundnut_fungal: "ಕಡಲೆಕಾಯಿ ಬೆಳೆಯು ಬೆಚ್ಚಗಿನ ಒದ್ದೆ ವಾತಾವರಣದಲ್ಲಿ ಟಿಕ್ಕಾ ಎಲೆ ಚುಕ್ಕೆ ಶಿಲೀಂಧ್ರ ರೋಗಕ್ಕೆ ಬೇಗ ತುತ್ತಾಗುತ್ತದೆ.",
      general_safe: "ಹವಾಮಾನದ ರೋಗ ಮತ್ತು ಕೀಟ ಸೂಚಕಗಳು ಸಾಮಾನ್ಯ ಮಿತಿಯಲ್ಲಿವೆ. ನಿಯಮಿತ ಬೆಳೆ ವೀಕ್ಷಣೆಯನ್ನು ಮುಂದುವರಿಸಿ.",
      act_drainage: "ಹೊಲದಲ್ಲಿ ಸರಿಯಾದ ನೀರು ಹರಿದುಹೋಗುವ ವ್ಯವಸ್ಥೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ ಮತ್ತು ಅತಿಯಾದ ನೀರಾವರಿಯನ್ನು ತಪ್ಪಿಸಿ.",
      act_spacing: "ಗಾಳಿಯಾಡಲು ಮತ್ತು ಎಲೆಗಳು ಬೇಗ ಒಣಗಲು ಗಿಡಗಳ ನಡುವೆ ಸರಿಯಾದ ಅಂತರವನ್ನು ಕಾಯ್ದುಕೊಳ್ಳಿ.",
      act_neem: "ಮಧ್ಯಮ ಕೀಟದ ಅಪಾಯವಿದ್ದಾಗ ಜೈವಿಕ ಕೀಟನಾಶಕಗಳನ್ನು (ಬೇವಿನ ಎಣ್ಣೆ) ಸಿಂಪಡಿಸಿ.",
      act_copper: "ಶಿಲೀಂಧ್ರ ರೋಗ ಹರಡುವಿಕೆ ಹೆಚ್ಚಾಗಿದ್ದರೆ ತಾಮ್ರ ಆಧಾರಿತ ಶಿಲೀಂಧ್ರನಾಶಕಗಳನ್ನು ಬಳಸಿ.",
      act_scouting: "ಎಲೆಗಳ ಕೆಳಭಾಗವನ್ನು ನಿಯಮಿತವಾಗಿ ಕೀಟಗಳ ಬಾಧೆಗಾಗಿ ಪರೀಕ್ಷಿಸಿ.",
      act_trichoderma: "ಬೇರು ಬಾಡುವಿಕೆ ತಡೆಯಲು ಮಣ್ಣಿಗೆ ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಏಜೆಂಟ್ ಅನ್ನು ಸೇರಿಸಿ."
    }
  }[lang_clean];

  const high_h = 80;
  const high_t = 35;
  const mod_t = 28;
  const heavy_r = 1200;

  let fungal_risk = "Low";
  if (humidity > high_h && rainfall > 800) {
    fungal_risk = "High";
  } else if (humidity > 70 || rainfall > 500) {
    fungal_risk = "Moderate";
  }

  if (weather_result && typeof weather_result === 'object') {
    const weather_fungal = weather_result.fungal_risk || "Low";
    if (weather_fungal === "High") {
      fungal_risk = "High";
    } else if (weather_fungal === "Moderate" && fungal_risk !== "High") {
      fungal_risk = "Moderate";
    }
  }

  let pest_risk = "Low";
  if (temperature >= high_t && humidity >= 70) {
    pest_risk = "High";
  } else if (temperature > 30 && humidity > 60) {
    pest_risk = "Moderate";
  }

  if (weather_result && typeof weather_result === 'object') {
    const weather_pest = weather_result.pest_probability || "Low";
    if (weather_pest === "High") {
      pest_risk = "High";
    } else if (weather_pest === "Moderate" && pest_risk !== "High") {
      pest_risk = "Moderate";
    }
  }

  let bacterial_risk = "Low";
  const over_irr_risk = irrigation_result && typeof irrigation_result === 'object' ? irrigation_result.over_irrigation_risk : 'Low';
  if (temperature >= mod_t && humidity >= 75 && (rainfall > 1000 || over_irr_risk === "High")) {
    bacterial_risk = "High";
  } else if (temperature >= 25 && humidity >= 65) {
    bacterial_risk = "Moderate";
  }

  let crop_vulnerability = "Low";
  const crop_profile = CROP_DISEASE_PROFILES[crop_clean] || {};

  if (crop_profile && (crop_profile.fungal_sensitive || crop_profile.pest_sensitive)) {
    const is_fungal_sensitive = crop_profile.fungal_sensitive || false;
    const is_pest_sensitive = crop_profile.pest_sensitive || false;
    const humidity_risk_thresh = crop_profile.humidity_risk || 80;
    const heat_risk_thresh = crop_profile.heat_risk || 35;

    if (is_fungal_sensitive && (fungal_risk === "High" || humidity > humidity_risk_thresh)) {
      crop_vulnerability = "High";
    } else if (is_pest_sensitive && (pest_risk === "High" || temperature > heat_risk_thresh)) {
      crop_vulnerability = "High";
    } else if (is_fungal_sensitive && fungal_risk === "Moderate") {
      crop_vulnerability = "Moderate";
    } else if (is_pest_sensitive && pest_risk === "Moderate") {
      crop_vulnerability = "Moderate";
    }
  } else {
    if (fungal_risk === "High" || pest_risk === "High" || bacterial_risk === "High") {
      crop_vulnerability = "Moderate";
    }
  }

  let disease_risk = "Low";
  if (fungal_risk === "High" || pest_risk === "High" || bacterial_risk === "High") {
    disease_risk = "High";
  } else if (fungal_risk === "Moderate" || pest_risk === "Moderate" || bacterial_risk === "Moderate") {
    disease_risk = "Moderate";
  }

  if (irrigation_result && typeof irrigation_result === 'object') {
    const irr_overwater = irrigation_result.over_irrigation_risk || "Low";
    if (irr_overwater === "High") {
      disease_risk = "High";
    } else if (irr_overwater === "Medium" && disease_risk !== "High") {
      disease_risk = "Moderate";
    }
  }

  let risk_score = 100;
  if (fungal_risk === "High") risk_score -= 25;
  else if (fungal_risk === "Moderate") risk_score -= 12;

  if (pest_risk === "High") risk_score -= 25;
  else if (pest_risk === "Moderate") risk_score -= 12;

  if (bacterial_risk === "High") risk_score -= 20;
  else if (bacterial_risk === "Moderate") risk_score -= 10;

  if (humidity > 80) risk_score -= 5;
  if (rainfall > heavy_r) risk_score -= 5;

  if (irrigation_result && typeof irrigation_result === 'object') {
    const irr_overwater = irrigation_result.over_irrigation_risk || "Low";
    if (irr_overwater === "High") risk_score -= 15;
    else if (irr_overwater === "Medium") risk_score -= 8;
  }
  risk_score = Math.max(20, Math.min(100, risk_score));

  const alerts: string[] = [];
  const advisories: string[] = [];
  const actions: string[] = [];

  if (fungal_risk === "High") {
    alerts.push(t.fungal_high);
    advisories.push(t.act_copper);
    actions.push(t.act_copper);
    actions.push(t.act_spacing);
  } else if (fungal_risk === "Moderate") {
    alerts.push(t.fungal_mod);
    advisories.push(t.act_spacing);
    actions.push(t.act_spacing);
  }

  if (pest_risk === "High") {
    alerts.push(t.pest_high);
    advisories.push(t.act_scouting);
    actions.push(t.act_scouting);
  } else if (pest_risk === "Moderate") {
    alerts.push(t.pest_mod);
    advisories.push(t.act_neem);
    actions.push(t.act_neem);
  }

  if (bacterial_risk === "High") {
    alerts.push(t.bacterial_high);
    advisories.push(t.act_trichoderma);
    actions.push(t.act_trichoderma);
  } else if (bacterial_risk === "Moderate") {
    alerts.push(t.bacterial_mod);
    advisories.push(t.act_spacing);
  }

  if (irrigation_result && irrigation_result.over_irrigation_risk === "High") {
    alerts.push(t.irrigation_risk);
    advisories.push(t.act_drainage);
    actions.push(t.act_drainage);
  }

  if (rainfall > heavy_r) {
    alerts.push(t.heavy_rain_risk);
    advisories.push(t.act_drainage);
    actions.push(t.act_drainage);
  }

  const is_fungal_sensitive = crop_profile.fungal_sensitive || false;
  const is_pest_sensitive = crop_profile.pest_sensitive || false;
  if (crop_clean === "onion" && is_fungal_sensitive) {
    alerts.push(t.onion_fungal);
  } else if (crop_clean === "cotton" && is_pest_sensitive) {
    alerts.push(t.cotton_pest);
  } else if (crop_clean === "groundnut" && is_fungal_sensitive) {
    alerts.push(t.groundnut_fungal);
  }

  if (alerts.length === 0) alerts.push(t.general_safe);
  if (advisories.length === 0) advisories.push(t.act_scouting);
  if (actions.length === 0) actions.push(t.act_scouting);

  const pesticide_recommendation: string[] = [];
  if (fungal_risk === "High") {
    pesticide_recommendation.push("Apply broad-spectrum systemic fungicide (e.g. Carbendazim or Mancozeb).");
  } else if (fungal_risk === "Moderate") {
    pesticide_recommendation.push("Apply copper oxychloride (COC) preventative fungicide.");
  }

  if (pest_risk === "High") {
    pesticide_recommendation.push("Spray target-specific insecticide (e.g. Imidacloprid for sucking pests).");
  } else if (pest_risk === "Moderate") {
    pesticide_recommendation.push("Use organic Neem oil spray (1500 ppm) at vegetative stage.");
  }

  if (bacterial_risk === "High") {
    pesticide_recommendation.push("Apply Streptocycline bactericide combined with Copper Hydroxide.");
  }

  if (pesticide_recommendation.length === 0) {
    pesticide_recommendation.push("No active chemical pesticides recommended. Continue bio-pesticide monitoring.");
  }

  const seen_al = new Set<string>();
  const disease_alerts = alerts.filter(x => !seen_al.has(x) && seen_al.add(x));

  const seen_adv = new Set<string>();
  const prevention_advisory = advisories.filter(x => !seen_adv.has(x) && seen_adv.add(x));

  const seen_act = new Set<string>();
  const recommended_actions = actions.filter(x => !seen_act.has(x) && seen_act.add(x));

  return {
    disease_risk,
    fungal_risk,
    pest_risk,
    bacterial_risk,
    crop_vulnerability,
    risk_score,
    disease_alerts,
    prevention_advisory,
    recommended_actions,
    pesticide_recommendation
  };
}

// ============================================================================
// 3. SMART IRRIGATION INTELLIGENCE ENGINE MODULE
// ============================================================================
export const CROP_WATER_REQUIREMENTS: Record<string, { water_need?: string; preferred_method?: string }> = {
  cotton: { water_need: "Medium", preferred_method: "Drip" },
  onion: { water_need: "High", preferred_method: "Sprinkler" },
  groundnut: { water_need: "Low", preferred_method: "Drip" }
};

export interface IrrigationResult {
  irrigation_need: string;
  irrigation_frequency: string;
  water_stress: string;
  over_irrigation_risk: string;
  irrigation_method: string;
  water_efficiency_score: number;
  irrigation_sustainability_score: number;
  drought_resilience: string;
  drought_resilience_score: number;
  estimated_water_requirement: string;
  irrigation_advisory: string[];
  recommended_actions: string[];
}

export function analyzeIrrigationIntelligence(
  rainfall: number,
  temperature: number,
  humidity: number,
  soil_type: string,
  crop: string,
  season: string,
  weather_result: any = null,
  lang: 'en' | 'hi' | 'kn' = 'en',
  crop_stage: string | null = null
): IrrigationResult {
  const lang_clean = ['en', 'hi', 'kn'].includes(lang) ? lang : 'en';
  const crop_clean = crop ? crop.trim().toLowerCase() : '';
  const soil_clean = soil_type ? soil_type.trim().toLowerCase() : 'loamy';
  const stage_clean = crop_stage ? crop_stage.trim().toLowerCase() : null;

  const t = {
    en: {
      heat_stress: "Increase irrigation frequency during heat stress.",
      high_over_irrigation: "High over-irrigation risk. Suspend active watering to avoid waterlogging and root aeration issues.",
      mod_over_irrigation: "Moderate over-irrigation risk. Monitor soil moisture before scheduling next watering.",
      drought_mulch: "Soil moisture depletion expected under high heat and low rain. Implement soil mulching.",
      sandy_drip: "Sandy soil detected. Drip irrigation is highly recommended to prevent water loss through deep percolation.",
      clayey_drainage: "Clayey soil holds water well. Maintain proper drainage to prevent water stagnation.",
      crop_preferred: "For crop {crop}, preferred watering method is {method}.",
      optimal_weather: "Rainfall is optimal. Supplemental irrigation can be deferred.",
      general_efficiency: "Maintain a regular watering schedule consistent with crop stage needs.",
      sandy_freq: "Sandy soil has low water holding capacity. Frequent light irrigations are recommended.",
      clayey_freq: "Clayey soil has high water retention. Irrigation intervals can be prolonged to avoid waterlogging.",
      stage_flowering: "Crop is in critical flowering stage. Stable soil moisture is vital to prevent yield loss.",
      stage_vegetative: "Crop is in vegetative growth stage. Ensure moderate moisture for leaf development.",
      stage_maturity: "Crop is reaching maturity. Gradually reduce irrigation to prepare for harvesting.",
      water_conservation_mulch: "Apply soil mulching to reduce evaporation and conserve root zone water.",
      water_conservation_drip: "Adopt highly efficient drip irrigation to conserve valuable water resources.",
      rainfall_heavy_freq: "Heavy seasonal rainfall detected. Irrigation frequency reduced to prevent nutrient leaching.",
      act_mulch: "Apply organic mulch (straw or dry leaves) around plants to conserve soil moisture.",
      act_cooler_hours: "Schedule irrigation in the cooler parts of the day (early morning or late evening) to minimize evaporation.",
      act_drainage: "Ensure drainage channels are clear to prevent waterlogging.",
      act_drip: "Implement drip system with fertigation for high efficiency.",
      act_monitor: "Monitor soil moisture closely before the next watering cycle.",
      act_reduce: "Reduce watering frequency to prevent root diseases under current high humidity."
    },
    hi: {
      heat_stress: "गर्मी के तनाव के दौरान सिंचाई की आवृत्ति बढ़ाएं।",
      high_over_irrigation: "अत्यधिक सिंचाई का उच्च जोखिम। जलभराव और जड़ों में हवा की कमी से बचने के लिए सक्रिय सिंचाई को स्थगित करें।",
      mod_over_irrigation: "अत्यधिक सिंचाई का मध्यम जोखिम। अगली सिंचाई निर्धारित करने से पहले मिट्टी की नमी की निगरानी करें।",
      drought_mulch: "अत्यधिक गर्मी और कम वर्षा के कारण मिट्टी में नमी की कमी होने की संभावना है। मल्चिंग का उपयोग करें।",
      sandy_drip: "रेतीली मिट्टी पाई गई। गहरी रिसाव के माध्यम से पानी के नुकसान को रोकने के लिए ड्रिप सिंचाई की अत्यधिक सिफारिश की जाती है।",
      clayey_drainage: "चिकनी मिट्टी पानी को अच्छी तरह से रोकती है। जल जमाव को रोकने के लिए उचित जल निकासी व्यवस्था बनाए रखें।",
      crop_preferred: "फसल {crop} के लिए, पसंदीदा सिंचाई विधि {method} है।",
      optimal_weather: "वर्षा अनुकूलतम है। पूरक सिंचाई को टाला जा सकता है।",
      general_efficiency: "फसल की अवस्था की आवश्यकताओं के अनुरूप नियमित सिंचाई कार्यक्रम बनाए रखें।",
      sandy_freq: "रेतीली मिट्टी में जल धारण क्षमता कम होती है। बार-बार हल्की सिंचाई की सिफारिश की जाती है।",
      clayey_freq: "चिकनी मिट्टी में जल धारण क्षमता अधिक होती है। जलभराव से बचने के लिए सिंचाई के अंतराल को बढ़ाया जा सकता है।",
      stage_flowering: "फसल महत्वपूर्ण पुष्पन (flowering) अवस्था में है। उपज के नुकसान को रोकने के लिए मिट्टी में स्थिर नमी महत्वपूर्ण है।",
      stage_vegetative: "फसल वानस्पतिक वृद्धि अवस्था में है। पत्ती के विकास के लिए मध्यम नमी सुनिश्चित करें।",
      stage_maturity: "फसल परिपक्वता तक पहुँच रही है। कटाई की तैयारी के लिए धीरे-धीरे सिंचाई कम करें।",
      water_conservation_mulch: "वाष्पीकरण को कम करने और जड़ों में पानी के संरक्षण के लिए मल्चिंग का उपयोग करें।",
      water_conservation_drip: "मूल्यवान जल संसाधनों के संरक्षण के लिए अत्यधिक कुशल ड्रिप सिंचाई अपनाएं।",
      rainfall_heavy_freq: "भारी मौसमी बारिश दर्ज। पोषक तत्वों के रिसाव को रोकने के लिए सिंचाई की आवृत्ति कम कर दी गई है।",
      act_mulch: "मिट्टी की नमी को बनाए रखने के लिए पौधों के चारों ओर जैविक मल्च (पुआल या सूखी पत्तियां) लगाएं।",
      act_cooler_hours: "वाष्पीकरण को कम करने के लिए दिन के ठंडे समय (सुबह जल्दी या देर शाम) में सिंचाई का समय निर्धारित करें।",
      act_drainage: "जलभराव को रोकने के लिए जल निकासी नालियों का साफ होना सुनिश्चित करें।",
      act_drip: "उच्च दक्षता के लिए फर्टिगेशन के साथ ड्रिप प्रणाली लागू करें।",
      act_monitor: "अगले सिंचाई चक्र से पहले मिट्टी की नमी की बारीकी से निगरानी करें।",
      act_reduce: "वर्तमान उच्च आर्द्रता में जड़ों के रोगों को रोकने के लिए पानी देने की आवृत्ति कम करें।"
    },
    kn: {
      heat_stress: "ಬಿಸಿಲಿನ ಒತ್ತಡದ ಸಮಯದಲ್ಲಿ ನೀರಾವರಿ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ.",
      high_over_irrigation: "ಅತಿಯಾದ ನೀರಾವರಿಯ ಹೆಚ್ಚಿನ ಅಪಾಯವಿದೆ. ನೀರು ನಿಲ್ಲುವುದನ್ನು ಮತ್ತು ಬೇರುಗಳ ಉಸಿರಾಟದ ತೊಂದರೆಯನ್ನು ತಪ್ಪಿಸಲು ಸಕ್ರಿಯ ನೀರಾವರಿಯನ್ನು ತಡೆಹಿಡಿಯಿರಿ.",
      mod_over_irrigation: "ಅತಿಯಾದ ನೀರಾವರಿಯ ಮಧ್ಯಮ ಅಪಾಯ. ಮುಂದಿನ ನೀರಾವರಿ ನಿಗದಿಪಡಿಸುವ ಮೊದಲು ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಪರೀಕ್ಷಿಸಿ.",
      drought_mulch: "ಹೆಚ್ಚಿನ ತಾಪಮಾನ ಮತ್ತು ಕಡಿಮೆ ಮಳೆಯಿಂದಾಗಿ ಮಣ್ಣಿನ ತೇವಾಂಶ ಕಡಿಮೆಯಾಗುವ ಸಾಧ್ಯತೆಯಿದೆ. ಮಣ್ಣಿನಲ್ಲಿ ಮಲ್ಚಿಂಗ್ ಬಳಸಿ.",
      sandy_drip: "ಮರಳು ಮಣ್ಣು ಕಂಡುಬಂದಿದೆ. ಆಳವಾದ ಸೋರಿಕೆಯ ಮೂಲಕ ನೀರಿನ ನಷ್ಟವನ್ನು ತಡೆಯಲು ಹನಿ ನೀರಾವರಿಯನ್ನು ಹೆಚ್ಚು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
      clayey_drainage: "ಜೇಡಿಮಣ್ಣು ನೀರನ್ನು ಚೆನ್ನಾಗಿ ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುತ್ತದೆ. ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಲು ಸರಿಯಾದ ಬದಿಗೆ ನೀರು ಹರಿದುಹೋಗುವಂತೆ ಕಾಲುವೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ.",
      crop_preferred: "ಬೆಳೆ {crop} ಗೆ, ಸೂಕ್ತವಾದ ನೀರಾವರಿ ವಿಧಾನ {method} ಆಗಿದೆ.",
      optimal_weather: "ಮಳೆ ಪ್ರಮಾಣ ಅತ್ಯುತ್ತಮವಾಗಿದೆ. ಪೂರಕ ನೀರಾವರಿಯನ್ನು ಮುಂದೂಡಬಹುದು.",
      general_efficiency: "ಬೆಳೆಯ ಹಂತದ ಅಗತ್ಯತೆಗಳಿಗೆ ಅನುಗುಣವಾಗಿ ನಿಯಮಿತ ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿಯನ್ನು ನಿರ್ವಹಿಸಿ.",
      sandy_freq: "ಮರಳು ಮಣ್ಣಿನಲ್ಲಿ ನೀರು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಸಾಮರ್ಥ್ಯ ಕಡಿಮೆ ಇರುತ್ತದೆ. ಆಗಾಗ್ಗೆ ಹಗುರವಾದ ನೀರಾವರಿ ಮಾಡಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
      clayey_freq: "ಜೇಡಿಮಣ್ಣಿನಲ್ಲಿ ನೀರು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಸಾಮರ್ಥ್ಯ ಹೆಚ್ಚಾಗಿರುತ್ತದೆ. ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಲು ನೀರಾವರಿ ಅವಧಿಯನ್ನು ವಿಸ್ತರಿಸಬಹುದು.",
      stage_flowering: "ಬೆಳೆ ಪ್ರಮುಖ ಹೂಬಿಡುವ ಹಂತದಲ್ಲಿದೆ. ಇಳುವರಿ ನಷ್ಟವನ್ನು ತಡೆಯಲು ಮಣ್ಣಿನಲ್ಲಿ ಸ್ಥಿರವಾದ ತೇವಾಂಶ ಅತ್ಯಗತ್ಯ.",
      stage_vegetative: "ಬೆಳೆ ಸಸ್ಯಕ ಬೆಳವಣಿಗೆಯ ಹಂತದಲ್ಲಿದೆ. ಎಲೆಗಳ ಬೆಳವಣಿಗೆಗೆ ಮಧ್ಯಮ ತೇವಾಂಶವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
      stage_maturity: "ಬೆಳೆ ಪಕ್ವತೆಯ ಹಂತವನ್ನು ತಲುಪುತ್ತಿದೆ. ಕೊಯ್ಲಿಗೆ ತಯಾರಾಗಲು ನೀರಾವರಿಯನ್ನು ಕ್ರಮೇಣ ಕಡಿಮೆ ಮಾಡಿ.",
      water_conservation_mulch: "ಬಾಷ್ಪೀಕರಣವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಮತ್ತು ಬೇರಿನ ತೇವಾಂಶವನ್ನು ಉಳಿಸಲು ಮಲ್ಚಿಂಗ್ ಅಳವಡಿಸಿ.",
      water_conservation_drip: "ಮೂಲ್ಯವಾದ ಜಲ ಸಂಪನ್ಮೂಲಗಳನ್ನು ಸಂರಕ್ಷಿಸಲು ಅತ್ಯಂತ ದಕ್ಷತೆಯ ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿಯನ್ನು ಅಳವಡಿಸಿ.",
      rainfall_heavy_freq: "ಭಾರೀ ಮಳೆ ದಾಖಲಾಗಿದೆ. ಪೋಷಕಾಂಶಗಳು ಮಣ್ಣಿನ ಆಳಕ್ಕೆ ಸೋರಿ ಹೋಗುವುದನ್ನು ತಡೆಯಲು ನೀರಾವರಿ ನೀಡಿಕೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಲಾಗಿದೆ.",
      act_mulch: "ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲು ಗಿಡಗಳ ಸುತ್ತಲೂ ಸಾವಯವ ಮಲ್ಚ್ (ಒಣ ಹುಲ್ಲು ಅಥವಾ ಒಣ ಎಲೆಗಳು) ಬಳಸಿ.",
      act_cooler_hours: "ಬಾಷ್ಪೀಕರಣವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ದಿನದ ತಂಪಾದ ಸಮಯಗಳಲ್ಲಿ (ಮುಂಜಾನೆ ಅಥವಾ ತಡಸಂಜೆ) ನೀರಾವರಿ ನೀಡಿ.",
      act_drainage: "ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಲು ಕಾಲುವೆಗಳು ಸ್ವಚ್ಛವಾಗಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
      act_drip: "ಹೆಚ್ಚಿನ ದಕ್ಷತೆಗಾಗಿ ಫರ್ಟಿಗೇಷನ್ ಜೊತೆಗೆ ಹನಿ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆಯನ್ನು ಅಳವಡಿಸಿ.",
      act_monitor: "ಮುಂದಿನ ನೀರಾವರಿ ನೀಡುವ ಮೊದಲು ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಸೂಕ್ಷ್ಮವಾಗಿ ಗಮನಿಸಿ.",
      act_reduce: "ಪ್ರಸ್ತುತ ಹೆಚ್ಚಿನ ತೇವಾಂಶದ ವಾತಾವರಣದಲ್ಲಿ ಬೇರು ಕೊಳೆಯುವ ರೋಗವನ್ನು ತಡೆಗಟ್ಟಲು ನೀರಾವರಿ ನೀಡುವುದನ್ನು ಕಡಿಮೆ ಮಾಡಿ."
    }
  }[lang_clean];

  const crop_profile = CROP_WATER_REQUIREMENTS[crop_clean] || {};
  let preferred = crop_profile.preferred_method;
  
  if (!preferred && crop_clean in CROP_REQUIREMENTS) {
    const water_req = CROP_REQUIREMENTS[crop_clean].water_requirement || "medium";
    if (water_req === "very_high" || water_req === "high") preferred = "Flood";
    else if (water_req === "medium") preferred = "Sprinkler";
    else preferred = "Drip";
  }
  if (!preferred) preferred = "Drip";

  const high_t = 35;
  const low_r = 500;
  const high_hum = 80;
  const waterlogging_r = 1200;

  let water_stress = "Low";
  if (rainfall < low_r && temperature > high_t) {
    water_stress = "High";
  } else if (rainfall < low_r || temperature > high_t) {
    water_stress = "Medium";
  }

  if (weather_result && typeof weather_result === 'object') {
    const weather_drought = weather_result.drought_risk || "Low";
    const weather_heat = weather_result.heat_stress || "Low";
    if (weather_drought === "High" || weather_heat === "High") {
      water_stress = "High";
    } else if ((weather_drought === "Moderate" || weather_heat === "Moderate") && water_stress !== "High") {
      water_stress = "Medium";
    }
  }

  let over_irrigation_risk = "Low";
  if (rainfall > waterlogging_r || humidity > 85) {
    over_irrigation_risk = "High";
  } else if (rainfall > 1000 || humidity > high_hum) {
    over_irrigation_risk = "Medium";
  }

  if (weather_result && typeof weather_result === 'object') {
    const weather_flood = weather_result.flood_risk || "Low";
    const weather_fungal = weather_result.fungal_risk || "Low";
    if (weather_flood === "High" || weather_fungal === "High") {
      over_irrigation_risk = "High";
    } else if ((weather_flood === "Moderate" || weather_fungal === "Moderate") && over_irrigation_risk !== "High") {
      over_irrigation_risk = "Medium";
    }
  }

  let irrigation_need = "Low";
  if (over_irrigation_risk === "High" || rainfall > waterlogging_r) {
    irrigation_need = "Low";
  } else {
    if (water_stress === "High") {
      irrigation_need = "High";
    } else if (water_stress === "Medium") {
      irrigation_need = "Medium";
    } else {
      irrigation_need = "Low";
    }
  }

  let base_frequency = "Every 10-12 days";
  if (irrigation_need === "High") {
    base_frequency = "Every 2-3 days";
  } else if (irrigation_need === "Medium") {
    base_frequency = "Every 5-7 days";
  } else {
    if (over_irrigation_risk === "High") {
      base_frequency = "Suspended (Waterlogged)";
    }
  }

  let irrigation_frequency = base_frequency;
  if (base_frequency !== "Suspended (Waterlogged)") {
    if (soil_clean === "sandy") {
      if (base_frequency === "Every 5-7 days") irrigation_frequency = "Every 3-4 days";
      else if (base_frequency === "Every 10-12 days") irrigation_frequency = "Every 5-7 days";
      else irrigation_frequency = "Every 1-2 days";
    } else if (soil_clean === "clayey") {
      if (base_frequency === "Every 2-3 days") irrigation_frequency = "Every 4-5 days";
      else if (base_frequency === "Every 5-7 days") irrigation_frequency = "Every 8-10 days";
      else irrigation_frequency = "Every 14-16 days";
    }
  }

  if (rainfall > 1000 && irrigation_frequency !== "Suspended (Waterlogged)") {
    if (irrigation_frequency.includes("days")) {
      irrigation_frequency = "Reduced Frequency (Rain-supplemented / As needed)";
    }
  }

  let irrigation_method = preferred;
  if (soil_clean === "sandy") {
    irrigation_method = "Drip";
  } else if (rainfall > waterlogging_r) {
    irrigation_method = "Drainage";
  }

  let water_efficiency_score = 100;
  if (over_irrigation_risk === "High") water_efficiency_score -= 15;
  else if (over_irrigation_risk === "Medium") water_efficiency_score -= 8;

  if (water_stress === "High") water_efficiency_score -= 10;
  else if (water_stress === "Medium") water_efficiency_score -= 5;

  if (irrigation_method === "Flood") {
    water_efficiency_score -= 10;
    if (soil_clean === "sandy") water_efficiency_score -= 10;
  }
  water_efficiency_score = Math.max(50, Math.min(100, water_efficiency_score));

  let irrigation_sustainability_score = 100;
  if (irrigation_method === "Drip") irrigation_sustainability_score += 5;
  else if (irrigation_method === "Flood") irrigation_sustainability_score -= 20;

  if (soil_clean === "sandy" && irrigation_method === "Flood") {
    irrigation_sustainability_score -= 15;
  }

  const crop_water_need = crop_profile.water_need || "Medium";
  if (rainfall < 500 && crop_water_need === "High") {
    irrigation_sustainability_score -= 20;
  }

  if (over_irrigation_risk === "High" && irrigation_frequency !== "Suspended (Waterlogged)") {
    irrigation_sustainability_score -= 15;
  }
  irrigation_sustainability_score = Math.max(30, Math.min(100, irrigation_sustainability_score));

  const crop_drought_tol = CROP_REQUIREMENTS[crop_clean]?.drought_tolerance || "medium";
  let drought_res_base = {
    very_high: 90,
    high: 80,
    medium: 65,
    low: 45,
    very_low: 25
  }[crop_drought_tol] || 60;

  if (soil_clean === "clayey") drought_res_base += 10;
  else if (soil_clean === "sandy") drought_res_base -= 15;

  if (rainfall > 800) drought_res_base += 10;
  else if (rainfall < 400) drought_res_base -= 10;

  const drought_resilience_score = Math.max(10, Math.min(100, drought_res_base));
  let drought_resilience = "Medium";
  if (drought_resilience_score >= 80) drought_resilience = "High";
  else if (drought_resilience_score < 50) drought_resilience = "Low";

  let estimated_water_requirement = "Medium";
  if (rainfall > waterlogging_r) {
    estimated_water_requirement = "Low";
  } else if (water_stress === "High") {
    estimated_water_requirement = (crop_water_need === "High" || crop_water_need === "Medium") ? "High" : "Medium";
  } else {
    if (soil_clean === "sandy" && crop_water_need !== "High") {
      estimated_water_requirement = crop_water_need === "Medium" ? "High" : "Medium";
    } else {
      estimated_water_requirement = crop_water_need;
    }
  }

  const advisories: string[] = [];
  const actions: string[] = [];

  if (water_stress === "High") {
    advisories.push(t.heat_stress);
    advisories.push(t.drought_mulch);
    actions.push(t.act_mulch);
    actions.push(t.act_cooler_hours);
  } else if (water_stress === "Medium") {
    advisories.push(t.drought_mulch);
    actions.push(t.act_mulch);
  }

  if (over_irrigation_risk === "High") {
    advisories.push(t.high_over_irrigation);
    actions.push(t.act_drainage);
  } else if (over_irrigation_risk === "Medium") {
    advisories.push(t.mod_over_irrigation);
    actions.push(t.act_monitor);
    actions.push(t.act_reduce);
  }

  if (soil_clean === "sandy") {
    advisories.push(t.sandy_freq);
    if (irrigation_method === "Drip") {
      advisories.push(t.sandy_drip);
      actions.push(t.act_drip);
    }
  } else if (soil_clean === "clayey") {
    advisories.push(t.clayey_freq);
    advisories.push(t.clayey_drainage);
    actions.push(t.act_drainage);
  }

  if (rainfall > 1000) advisories.push(t.rainfall_heavy_freq);

  if (stage_clean === "flowering") {
    advisories.push(t.stage_flowering);
    actions.push(t.act_monitor);
  } else if (stage_clean === "vegetative") {
    advisories.push(t.stage_vegetative);
  } else if (stage_clean === "maturity") {
    advisories.push(t.stage_maturity);
  }

  if (rainfall < 600) {
    advisories.push(t.water_conservation_mulch);
    actions.push(t.act_mulch);
  }
  if (preferred === "Drip" || soil_clean === "sandy") {
    advisories.push(t.water_conservation_drip);
    actions.push(t.act_drip);
  }

  const localized_crop = getLocalizedCropName(crop_clean, lang_clean);
  advisories.push(t.crop_preferred.replace("{crop}", localized_crop).replace("{method}", preferred));
  if (preferred === "Drip") actions.push(t.act_drip);

  if (advisories.length === 0) advisories.push(t.general_efficiency);
  if (actions.length === 0) actions.push(t.act_monitor);

  const seen_adv = new Set<string>();
  const irrigation_advisory = advisories.filter(x => !seen_adv.has(x) && seen_adv.add(x));

  const seen_act = new Set<string>();
  const recommended_actions = actions.filter(x => !seen_act.has(x) && seen_act.add(x));

  return {
    irrigation_need,
    irrigation_frequency,
    water_stress,
    over_irrigation_risk,
    irrigation_method,
    water_efficiency_score,
    irrigation_sustainability_score,
    drought_resilience,
    drought_resilience_score,
    estimated_water_requirement,
    irrigation_advisory,
    recommended_actions
  };
}

// ============================================================================
// 4. AGRICULTURAL YIELD PREDICTION ENGINE MODULE
// ============================================================================
export interface YieldResult {
  predicted_yield: number;
  yield_unit: string;
  yield_score: number;
  yield_confidence: number;
  yield_loss_analysis: {
    soil_loss: number;
    weather_loss: number;
    water_stress_loss: number;
    disease_loss: number;
    fertilizer_loss: number;
    sowing_loss: number;
  };
  yield_potential: string;
  yield_potential_localized: string;
  yield_risk: string;
  yield_risk_localized: string;
  yield_stability: string;
  yield_stability_localized: string;
  yield_efficiency: string;
  yield_efficiency_localized: string;
  yield_advisory: string[];
  recommended_actions: string[];
  limiting_factors: string[];
  improvement_suggestions: string[];
}

export function predictYield(
  crop: string,
  soil_result: any,
  weather_result: any,
  sowing_result: any,
  irrigation_result: any,
  disease_result: any,
  fertilizer_result: any,
  area_hectares: number = 1.0,
  lang: 'en' | 'hi' | 'kn' = 'en'
): YieldResult {
  const crop_clean = crop ? crop.toLowerCase().trim() : '';
  const lang_clean = ['en', 'hi', 'kn'].includes(lang) ? lang : 'en';

  const t = {
    en: {
      yield_unit: "quintal/hectare",
      risk_high: "High", risk_mod: "Moderate", risk_low: "Low",
      stability_high: "High", stability_mod: "Moderate", stability_low: "Low",
      efficiency_exc: "Excellent", efficiency_good: "Good", efficiency_avg: "Average", efficiency_poor: "Poor",
      adv_soil_suboptimal: "Soil health is sub-optimal (Score: {score}). Integrate organic compost or farmyard manure to boost microbiome activity.",
      adv_climate_high_risk: "High climate risk warning. Monitor local weather forecasts closely and adopt crop shielding techniques.",
      adv_water_high_stress: "High water stress detected. Implement drip/micro-irrigation and schedule watering during early morning or evening hours.",
      adv_disease_high_risk: "High disease risk warning. Proactively monitor for fungal/pest outbreaks and apply recommended crop protection.",
      adv_fert_deficit: "Severe fertilizer deficit. Follow FertiOpt-AI precision fertilizer plans and apply basal/top dressing splits immediately.",
      adv_sowing_stress: "Sowing window was sub-optimal (Risk Score: {score}). Prioritize early vegetative care to recover establishment stress.",
      adv_optimal: "Favorable environment and farming conditions. Maintain standard irrigation and weeding schedules to secure maximum yield.",
      act_soil_amendment: "Apply soil amendments and organic mulch to retain soil moisture and microbial activity.",
      act_weather_shield: "Prepare drainage channels and windbreaks to shield crops from extreme weather anomalies.",
      act_micro_irrigation: "Deploy micro-irrigation lines or execute supplemental watering to mitigate high plant moisture stress.",
      act_pest_control: "Conduct field inspections twice a week and apply preventative organic biocides or neem oil formulations.",
      act_precision_nutrient: "Execute targeted top-dressing of Urea/MOP as per growth stages to overcome soil nutrient shortages.",
      act_foliar_spray: "Apply localized foliar micro-nutrient sprays (Zn, Fe) to stimulate cell division and growth under stress.",
      lim_soil: "Low soil fertility", lim_weather: "High climate risk", lim_water: "High water stress",
      lim_disease: "High disease risk", lim_fert: "Severe nutrient deficit", lim_sowing: "Sub-optimal sowing window",
      sug_soil: "Apply organic compost and green manure", sug_weather: "Prepare weather shields and check forecasts",
      sug_water: "Improve irrigation scheduling or deploy drip", sug_disease: "Monitor fungal outbreaks and apply pest control",
      sug_fert: "Follow precision fertilizer plans immediately", sug_sowing: "Enhance early vegetative care and watering"
    },
    hi: {
      yield_unit: "quintal/hectare",
      risk_high: "उच्च", risk_mod: "मध्यम", risk_low: "कम",
      stability_high: "उच्च", stability_mod: "मध्यम", stability_low: "कम",
      efficiency_exc: "उत्कृष्ट", efficiency_good: "अच्छा", efficiency_avg: "औसत", efficiency_poor: "खराब",
      adv_soil_suboptimal: "मिट्टी का स्वास्थ्य उप-अनुकूल है (स्कोर: {score})। सूक्ष्मजीव गतिविधि बढ़ाने के लिए जैविक खाद या गोबर की खाद मिलाएं।",
      adv_climate_high_risk: "उच्च जलवायु जोखिम की चेतावनी। स्थानीय मौसम के पूर्वानुमानों की बारीकी से निगरानी करें और सुरक्षात्मक तकनीकें अपनाएं।",
      adv_water_high_stress: "उच्च जल तनाव दर्ज। ड्रिप/सूक्ष्म सिंचाई का उपयोग करें और सुबह जल्दी या शाम को पानी देने का समय निर्धारित करें।",
      adv_disease_high_risk: "उच्च रोग जोखिम की चेतावनी। कीट/कवक के प्रकोप की सक्रिय रूप से निगरानी करें और अनुशंसित फसल सुरक्षा लागू करें।",
      adv_fert_deficit: "उर्वरक की गंभीर कमी। FertiOpt-AI सटीक उर्वरक योजनाओं का पालन करें और तुरंत बेसल/टॉप ड्रेसिंग खुराक डालें।",
      adv_sowing_stress: "बुआई का समय अनुकूल नहीं था (जोखिम स्कोर: {score})। बुआई के तनाव से उबरने के लिए प्रारंभिक वनस्पति देखभाल को प्राथमिकता दें।",
      adv_optimal: "अनुकूल पर्यावरण और कृषि परिस्थितियां। अधिकतम उपज सुनिश्चित करने के लिए मानक सिंचाई और निराई का काम जारी रखें।",
      act_soil_amendment: "मिट्टी की नमी और सूक्ष्मजीव गतिविधि को बनाए रखने के लिए मिट्टी के सुधारक और जैविक गीली घास (Mulch) का उपयोग करें।",
      act_weather_shield: "चरम मौसमी समस्याओं से फसलों को बचाने के लिए जल निकासी नालियां और हवा अवरोधक तैयार करें।",
      act_micro_irrigation: "उच्च नमी तनाव को कम करने के लिए माइक्रो-सिंचाई लाइनें बिछाएं या पूरक सिंचाई करें।",
      act_pest_control: "सप्ताह में दो बार खेतों का निरीक्षण करें और निवारक जैविक कीटनाशक या नीम के तेल का छिड़काव करें।",
      act_precision_nutrient: "पोषक तत्वों की कमी को दूर करने के लिए विकास चरणों के अनुसार यूरिया/एमओपी का लक्षित टॉप-ड्रेसिंग करें।",
      act_foliar_spray: "तनाव के दौरान कोशिकाओं के विभाजन और वृद्धि को बढ़ावा देने के लिए स्थानीय स्तर पर सूक्ष्म पोषक तत्वों (Zn, Fe) का छिड़काव करें।",
      lim_soil: "कम मिट्टी उर्वरता", lim_weather: "उच्च जलवायु जोखिम", lim_water: "उच्च जल तनाव",
      lim_disease: "उच्च रोग जोखिम", lim_fert: "गंभीर पोषक तत्वों की कमी", lim_sowing: "उप-अनुकूल बुआई का समय",
      sug_soil: "जैविक खाद और हरी खाद का प्रयोग करें", sug_weather: "मौसम सुरक्षा कवच तैयार करें और पूर्वानुमान देखें",
      sug_water: "सिंचाई अनुसूची में सुधार करें या ड्रिप का उपयोग करें", sug_disease: "कवक के प्रकोप की निगरानी करें और कीट नियंत्रण लागू करें",
      sug_fert: "तुरंत सटीक उर्वरक योजना का पालन करें", sug_sowing: "प्रारंभिक वनस्पति देखभाल और सिंचाई बढ़ाएं"
    },
    kn: {
      yield_unit: "quintal/hectare",
      risk_high: "ಹೆಚ್ಚು", risk_mod: "ಮಧ್ಯಮ", risk_low: "ಕಡಿಮೆ",
      stability_high: "ಹೆಚ್ಚು", stability_mod: "ಮಧ್ಯಮ", stability_low: "ಕಡಿಮೆ",
      efficiency_exc: "ಅತ್ಯುತ್ತಮ", efficiency_good: "ಉತ್ತಮ", efficiency_avg: "ಸಾಧಾರಣ", efficiency_poor: "ಕಡಿಮೆ",
      adv_soil_suboptimal: "ಮಣ್ಣಿನ ಆರೋಗ್ಯವು ಉತ್ತಮವಾಗಿಲ್ಲ (ಸ್ಕೋರ್: {score}). ಸೂಕ್ಷ್ಮಜೀವಿಗಳ ಚಟುವಟಿಕೆಯನ್ನು ಹೆಚ್ಚಿಸಲು ಸಾವಯವ ಗೊಬ್ಬರ ಅಥವಾ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರವನ್ನು ಸೇರಿಸಿ.",
      adv_climate_high_risk: "ಹೆಚ್ಚಿನ ಹವಾಮಾನ ಅಪಾಯದ ಮುನ್ನೆಚ್ಚರಿಕೆ. ಸ್ಥಳೀಯ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಸೂಕ್ಷ್ಮವಾಗಿ ಗಮನಿಸಿ ಮತ್ತು ರಕ್ಷಣಾ ತಂತ್ರಗಳನ್ನು ಅಳವಡಿಸಿಕೊಳ್ಳಿ.",
      adv_water_high_stress: "ಹೆಚ್ಚಿನ ನೀರಿನ ಒತ್ತಡ ಕಂಡುಬಂದಿದೆ. ಹನಿ/ಸೂಕ್ಷ್ಮ ನೀರಾವರಿಯನ್ನು ಬಳಸಿ ಮತ್ತು ಬೆಳಗಿನ ಜಾವ ಅಥವಾ ಸಂಜೆ ವೇಳೆಯಲ್ಲಿ ನೀರು ಹಾಯಿಸಿ.",
      adv_disease_high_risk: "ಹೆಚ್ಚಿನ ಬೆಳೆ ರೋಗದ ಅಪಾಯದ ಮುನ್ನೆಚ್ಚರಿಕೆ. ಕೀಟ/ಶಿಲೀಂಧ್ರಗಳ ಬಾಧೆಯನ್ನು ನಿರಂತರವಾಗಿ ಗಮನಿಸಿ ಮತ್ತು ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆ ಸಂರಕ್ಷಣಾ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ.",
      adv_fert_deficit: "ರಸಗೊಬ್ಬರದ ತೀವ್ರ ಕೊರತೆ. FertiOpt-AI ನಿಖರ ರಸಗೊಬ್ಬರ ಯೋಜನೆಗಳನ್ನು ಅನುಸರಿಸಿ ಮತ್ತು ತಕ್ಷಣವೇ ರಸಗೊಬ್ಬರವನ್ನು ಮೇಲುಗೊಬ್ಬರವಾಗಿ ಬಳಸಿ.",
      adv_sowing_stress: "ಬಿತ್ತನೆ ಸಮಯವು ಸೂಕ್ತವಾಗಿರಲಿಲ್ಲ (ಅಪಾಯದ ಸ್ಕೋರ್: {score}). ಆರಂಭಿಕ ಬೆಳವಣಿಗೆಯ ಹಂತದಲ್ಲಿ ಬೆಳೆ ನಿರ್ವಹಣೆಗೆ ಹೆಚ್ಚಿನ ಆದ್ಯತೆ ನೀಡಿ.",
      adv_optimal: "ಅನುಕೂಲಕರ ವಾತಾವರಣ ಮತ್ತು ಕೃಷಿ ಪರಿಸ್ಥಿತಿಗಳು. ಗರಿಷ್ಠ ಇಳುವರಿಯನ್ನು ಪಡೆಯಲು ಪ್ರಸ್ತುತ ನೀರಾವರಿ ಮತ್ತು ಕಳೆ ತೆಗೆಯುವ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಮುಂದುವರಿಸಿ.",
      act_soil_amendment: "ಮಣ್ಣಿನ ತೇವಾಂಶ ಮತ್ತು ಸೂಕ್ಷ್ಮಜೀವಿಗಳ ಚಟುವಟಿಕೆಯನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಲು ಸಾವಯವ ಹೊದಿಕೆ (Mulch) ಮತ್ತು ಮಣ್ಣಿನ ಸುಧಾರಕಗಳನ್ನು ಅನ್ವಯಿಸಿ.",
      act_weather_shield: "ವಿಪರೀತ ಹವಾಮಾನ ವೈಪರೀತ್ಯಗಳಿಂದ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸಲು ಒಳಚರಂಡಿ ಕಾಲುವೆಗಳು ಮತ್ತು ತಡೆಗೋಡೆಗಳನ್ನು ನಿರ್ಮಿಸಿ.",
      act_micro_irrigation: "ಹೆಚ್ಚಿನ ನೀರಿನ ಒತ್ತಡವನ್ನು ತಗ್ಗಿಸಲು ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ಕೊಳವೆಗಳನ್ನು ಅಳವಡಿಸಿ ಅಥವಾ ಪೂರಕ ನೀರಾವರಿಯನ್ನು ಒದಗಿಸಿ.",
      act_pest_control: "ವಾರಕ್ಕೆ ಎರಡು ಬಾರಿ ಹೊಲದ ತಪಾಸಣೆ ನಡೆಸಿ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಸಾವಯವ ಕೀಟನಾಶಕಗಳು ಅಥವಾ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.",
      act_precision_nutrient: "ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳ ಕೊರತೆಯನ್ನು ನಿವಾರಿಸಲು ಬೆಳೆ ಬೆಳವಣಿಗೆಯ ಹಂತಗಳಿಗೆ ತಕ್ಕಂತೆ ಯೂರಿಯಾ/ಎಂಒಪಿಯನ್ನು ಮೇಲುಗೊಬ್ಬರವಾಗಿ ಒದಗಿಸಿ.",
      act_foliar_spray: "ಒತ್ತಡದ ಸಮಯದಲ್ಲಿ ಜೀವಕೋಶಗಳ ವಿಭಜನೆ ಮತ್ತು ಬೆಳವಣಿಗೆಯನ್ನು ಉತ್ತೇಜಿಸಲು ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳ (Zn, Fe) ಸಿಂಪರಣೆ ಕೈಗೊಳ್ಳಿ.",
      lim_soil: "ಕಡಿಮೆ ಮಣ್ಣಿನ ಫಲವತ್ತತೆ", lim_weather: "ಹೆಚ್ಚಿನ ಹವಾಮಾನ ಅಪಾಯ", lim_water: "ಹೆಚ್ಚಿನ ನೀರಿನ ಒತ್ತಡ",
      lim_disease: "ಹೆಚ್ಚಿನ ಬೆಳೆ ರೋಗದ ಅಪಾಯ", lim_fert: "ರಸಗೊಬ್ಬರದ ತೀವ್ರ ಕೊರತೆ", lim_sowing: "ಸೂಕ್ತವಲ್ಲದ ಬಿತ್ತನೆ ಸಮಯ",
      sug_soil: "ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ಹಸಿರು ಗೊಬ್ಬರವನ್ನು ಅನ್ವಯಿಸಿ", sug_weather: "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಗಮನಿಸಿ ರಕ್ಷಣಾ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ",
      sug_water: "ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಸುಧಾರಿಸಿ ಅಥವಾ ಹನಿ ನೀರಾವರಿ ಅಳವಡಿಸಿ", sug_disease: "ಶಿಲೀಂಧ್ರಗಳ ಬಾಧೆಯನ್ನು ಗಮನಿಸಿ ಕೀಟನಾಶಕಗಳನ್ನು ಸಿಂಪಡಿಸಿ",
      sug_fert: "ತಕ್ಷಣವೇ ನಿಖರ ರಸಗೊಬ್ಬರ ಯೋಜನೆಯನ್ನು ಅನುಸರಿಸಿ", sug_sowing: "ಆರಂಭಿಕ ಬೆಳವಣಿಗೆಯ ಹಂತದಲ್ಲಿ ನೀರಾವರಿ ಮತ್ತು ಕಾಳಜಿ ಹೆಚ್ಚಿಸಿ"
    }
  }[lang_clean];

  let yield_score = 100;

  const soil_health = soil_result && typeof soil_result === 'object' ? soil_result.soil_health_score : 100;
  let soil_loss = 0;
  if (soil_health < 60) {
    yield_score -= 20;
    soil_loss = 20;
  }

  const climate_risk = weather_result && typeof weather_result === 'object' ? weather_result.climate_risk : "Low";
  let weather_loss = 0;
  if (climate_risk === "High") {
    yield_score -= 25;
    weather_loss = 25;
  }

  const water_stress = irrigation_result && typeof irrigation_result === 'object' ? irrigation_result.water_stress : "Low";
  let water_stress_loss = 0;
  if (water_stress === "High") {
    yield_score -= 15;
    water_stress_loss = 15;
  }

  const disease_risk = disease_result && typeof disease_result === 'object' ? disease_result.disease_risk : "Low";
  let disease_loss = 0;
  if (disease_risk === "High") {
    yield_score -= 20;
    disease_loss = 20;
  }

  const severity_level = fertilizer_result && typeof fertilizer_result === 'object' ? fertilizer_result.Severity_Level : "Optimal";
  let fertilizer_loss = 0;
  if (severity_level === "Severe Deficit") {
    yield_score -= 20;
    fertilizer_loss = 20;
  }

  const sowing_risk = sowing_result && typeof sowing_result === 'object' ? sowing_result.sowing_risk_score : 0;
  const sowing_loss = Math.round(sowing_risk * 0.2 * 100) / 100;
  yield_score -= sowing_loss;

  yield_score = Math.max(10, Math.min(100, Math.round(yield_score)));

  let base_yield = 20;
  if (crop_clean in CROP_ECONOMICS) {
    base_yield = CROP_ECONOMICS[crop_clean].yield_q_ha;
  }
  let predicted_yield = base_yield * (yield_score / 100.0);
  predicted_yield = Math.round(predicted_yield * 100) / 100;

  let yield_risk = "Low";
  let yield_risk_localized = t.risk_low;
  if (yield_score >= 85) {
    yield_risk = "Low";
    yield_risk_localized = t.risk_low;
  } else if (yield_score >= 70) {
    yield_risk = "Moderate";
    yield_risk_localized = t.risk_mod;
  } else {
    yield_risk = "High";
    yield_risk_localized = t.risk_high;
  }

  let high_count = 0;
  if (climate_risk === "High") high_count++;
  if (disease_risk === "High") high_count++;
  if (water_stress === "High") high_count++;

  let yield_stability = "High";
  let yield_stability_localized = t.stability_high;
  if (high_count >= 2) {
    yield_stability = "Low";
    yield_stability_localized = t.stability_low;
  } else if (high_count === 1) {
    yield_stability = "Moderate";
    yield_stability_localized = t.stability_mod;
  }

  let yield_efficiency = "Excellent";
  let yield_efficiency_localized = t.efficiency_exc;
  if (yield_score >= 85) {
    yield_efficiency = "Excellent";
    yield_efficiency_localized = t.efficiency_exc;
  } else if (yield_score >= 70) {
    yield_efficiency = "Good";
    yield_efficiency_localized = t.efficiency_good;
  } else if (yield_score >= 50) {
    yield_efficiency = "Average";
    yield_efficiency_localized = t.efficiency_avg;
  } else {
    yield_efficiency = "Poor";
    yield_efficiency_localized = t.efficiency_poor;
  }

  const yield_potential = yield_efficiency;
  const yield_potential_localized = yield_efficiency_localized;

  let yield_confidence = 95.0;
  yield_confidence -= sowing_risk * 0.1;
  if (soil_health < 60) yield_confidence -= 5.0;
  if (climate_risk === "High") yield_confidence -= 10.0;
  if (water_stress === "High") yield_confidence -= 8.0;
  if (disease_risk === "High") yield_confidence -= 8.0;
  if (severity_level === "Severe Deficit") yield_confidence -= 5.0;
  yield_confidence = Math.max(65.0, Math.min(98.0, Math.round(yield_confidence * 10) / 10));

  const yield_loss_analysis = {
    soil_loss,
    weather_loss,
    water_stress_loss,
    disease_loss,
    fertilizer_loss,
    sowing_loss
  };

  const limiting_factors: string[] = [];
  const improvement_suggestions: string[] = [];
  const yield_advisory: string[] = [];
  const recommended_actions: string[] = [];

  if (soil_health < 60) {
    limiting_factors.push(t.lim_soil);
    improvement_suggestions.push(t.sug_soil);
    yield_advisory.push(t.adv_soil_suboptimal.replace("{score}", String(soil_health)));
    recommended_actions.push(t.act_soil_amendment);
  }

  if (climate_risk === "High") {
    limiting_factors.push(t.lim_weather);
    improvement_suggestions.push(t.sug_weather);
    yield_advisory.push(t.adv_climate_high_risk);
    recommended_actions.push(t.act_weather_shield);
  }

  if (water_stress === "High") {
    limiting_factors.push(t.lim_water);
    improvement_suggestions.push(t.sug_water);
    yield_advisory.push(t.adv_water_high_stress);
    recommended_actions.push(t.act_micro_irrigation);
  }

  if (disease_risk === "High") {
    limiting_factors.push(t.lim_disease);
    improvement_suggestions.push(t.sug_disease);
    yield_advisory.push(t.adv_disease_high_risk);
    recommended_actions.push(t.act_pest_control);
  }

  if (severity_level === "Severe Deficit") {
    limiting_factors.push(t.lim_fert);
    improvement_suggestions.push(t.sug_fert);
    yield_advisory.push(t.adv_fert_deficit);
    recommended_actions.push(t.act_precision_nutrient);
  }

  if (sowing_risk > 30) {
    limiting_factors.push(t.lim_sowing);
    improvement_suggestions.push(t.sug_sowing);
    yield_advisory.push(t.adv_sowing_stress.replace("{score}", String(sowing_risk)));
    recommended_actions.push(t.act_foliar_spray);
  }

  if (yield_advisory.length === 0) {
    yield_advisory.push(t.adv_optimal);
    recommended_actions.push(t.act_soil_amendment);
    recommended_actions.push(t.act_precision_nutrient);
  }

  const seen_act = new Set<string>();
  const deduped_actions = recommended_actions.filter(x => !seen_act.has(x) && seen_act.add(x));

  const seen_sug = new Set<string>();
  const deduped_suggestions = improvement_suggestions.filter(x => !seen_sug.has(x) && seen_sug.add(x));

  return {
    predicted_yield,
    yield_unit: t.yield_unit,
    yield_score,
    yield_confidence,
    yield_loss_analysis,
    yield_potential,
    yield_potential_localized,
    yield_risk,
    yield_risk_localized,
    yield_stability,
    yield_stability_localized,
    yield_efficiency,
    yield_efficiency_localized,
    yield_advisory,
    recommended_actions: deduped_actions,
    limiting_factors,
    improvement_suggestions: deduped_suggestions
  };
}

// ============================================================================
// 5. SMART HARVEST TIMELINE PREDICTION ENGINE MODULE
// ============================================================================
export interface HarvestResult {
  expected_harvest_days: number;
  expected_harvest_month: string;
  harvest_readiness: string;
  harvest_readiness_localized: string;
  harvest_risk: string;
  harvest_risk_localized: string;
  harvest_window: string;
  yield_maturity_score: number;
  harvest_confidence: number;
  delay_days: number;
  storage_readiness: string;
  storage_readiness_localized: string;
  quality_risk: string;
  quality_risk_localized: string;
  harvest_advisory: string[];
  recommended_actions: string[];
}

export function predictHarvest(
  crop: string,
  season: string,
  sowing_result: any,
  weather_result: any,
  yield_result: any,
  lang: 'en' | 'hi' | 'kn' = 'en'
): HarvestResult {
  const crop_clean = crop ? crop.toLowerCase().trim() : '';
  const season_clean = season ? season.toLowerCase().trim() : 'kharif';
  const lang_clean = ['en', 'hi', 'kn'].includes(lang) ? lang : 'en';

  const t = {
    en: {
      Ready: "Ready", "Near Ready": "Near Ready", Delayed: "Delayed",
      Low: "Low", Moderate: "Moderate", High: "High",
      Excellent: "Excellent", Good: "Good", Average: "Average", Poor: "Poor",
      months: {
        1: "January", 2: "February", 3: "March", 4: "April", 5: "May", 6: "June",
        7: "July", 8: "August", 9: "September", 10: "October", 11: "November", 12: "December"
      },
      windows: {
        1: "Jan-Feb", 2: "Feb-Mar", 3: "Mar-Apr", 4: "Apr-May", 5: "May-Jun", 6: "Jun-Jul",
        7: "Jul-Aug", 8: "Aug-Sep", 9: "Sep-Oct", 10: "Oct-Nov", 11: "Nov-Dec", 12: "Dec-Jan"
      },
      adv_rain_heavy: "Avoid harvesting during heavy rainfall to prevent seed sprouting or decay.",
      adv_disease_alert: "Monitor crop maturity closely. High disease risk may prompt early harvesting.",
      adv_normal: "Monitor crop maturity before harvest. Secure labor and transport resources early.",
      adv_ready: "Harvest expected within 15 days. Clean storage units and arrange bag packaging.",
      adv_storage_poor: "High moisture detected. Dry harvested grains to under 12% moisture before bagging.",
      act_dry_grain: "Spread harvest on clean tarpaulins for solar drying to avoid fungal mold.",
      act_apmc_transport: "Coordinate directly with e-NAM or local APMC channels to schedule immediate sale.",
      act_harvest_schedule: "Schedule mechanical harvest in early morning to minimize heat stress on crop fibers.",
      act_disease_check: "Conduct field sample cuts to verify seed hardness and physiological maturity."
    },
    hi: {
      Ready: "तैयार", "Near Ready": "तैयार होने के निकट", Delayed: "विलंबित",
      Low: "कम", Moderate: "मध्यम", High: "उच्च",
      Excellent: "उत्कृष्ट", Good: "अच्छा", Average: "औसत", Poor: "खराब",
      months: {
        1: "जनवरी", 2: "फरवरी", 3: "मार्च", 4: "अप्रैल", 5: "मई", 6: "जून",
        7: "जुलाई", 8: "अगस्त", 9: "सितंबर", 10: "अक्टूबर", 11: "नवंबर", 12: "दिसंबर"
      },
      windows: {
        1: "जनवरी-फरवरी", 2: "फरवरी-मार्च", 3: "मार्च-अप्रैल", 4: "अप्रैल-मई", 5: "मई-जून", 6: "जून-जुलाई",
        7: "जुलाई-अगस्त", 8: "अगस्त-सितंबर", 9: "सितंबर-अक्टूबर", 10: "अक्टूबर-नवंबर", 11: "नवंबर-दिसंबर", 12: "दिसंबर-जनवरी"
      },
      adv_rain_heavy: "बीज अंकुरण या सड़न को रोकने के लिए भारी बारिश के दौरान कटाई से बचें।",
      adv_disease_alert: "फसल परिपक्वता की बारीकी से निगरानी करें। उच्च रोग जोखिम शुरुआती कटाई का कारण बन सकता है।",
      adv_normal: "कटाई से पहले फसल की परिपक्वता की निगरानी करें। श्रम और परिवहन संसाधनों को पहले से सुरक्षित करें।",
      adv_ready: "15 दिनों के भीतर कटाई की उम्मीद है। भंडारण इकाइयों को साफ करें और बोरी पैकेजिंग की व्यवस्था करें।",
      adv_storage_poor: "उच्च नमी दर्ज। बोरे में भरने से पहले कटी हुई फसलों को 12% से कम नमी तक सुखाएं।",
      act_dry_grain: "फफूंद से बचने के लिए कटी हुई फसल को धूप में सुखाने के लिए साफ तिरपाल पर फैलाएं।",
      act_apmc_transport: "तत्काल बिक्री निर्धारित करने के लिए सीधे e-NAM या स्थानीय APMC चैनलों से संपर्क करें।",
      act_harvest_schedule: "फसल के रेशों पर गर्मी के तनाव को कम करने के लिए सुबह जल्दी यांत्रिक कटाई का समय निर्धारित करें।",
      act_disease_check: "बीज की कठोरता और शारीरिक परिपक्वता को सत्यापित करने के लिए खेत के नमूनों की कटाई करें।"
    },
    kn: {
      Ready: "ಸಿದ್ಧವಾಗಿದೆ", "Near Ready": "ಸಿದ್ಧತೆಯ ಹತ್ತಿರ", Delayed: "ವಿಳಂಬವಾಗಿದೆ",
      Low: "ಕಡಿಮೆ", Moderate: "ಮಧ್ಯಮ", High: "ಹೆಚ್ಚು",
      Excellent: "ಅತ್ಯುತ್ತಮ", Good: "ಉತ್ತಮ", Average: "ಸಾಧಾರಣ", Poor: "ಕಡಿಮೆ",
      months: {
        1: "ಜನವರಿ", 2: "ಫೆಬ್ರವರಿ", 3: "ಮಾರ್ಚ್", 4: "ಏಪ್ರಿಲ್", 5: "ಮೇ", 6: "ಜೂನ್",
        7: "ಜುಲೈ", 8: "ಆಗಸ್ಟ್", 9: "ಸೆಪ್ಟೆಂಬರ್", 10: "ಅಕ್ಟೋಬರ್", 11: "ನವೆಂಬರ್", 12: "ಡಿಸೆಂಬರ್"
      },
      windows: {
        1: "ಜನವರಿ-ಫೆಬ್ರವರಿ", 2: "ಫೆಬ್ರವರಿ-ಮಾರ್ಚ್", 3: "ಮಾರ್ಚ್-ಏಪ್ರಿಲ್", 4: "ಏಪ್ರಿಲ್-ಮೇ", 5: "ಮೇ-ಜೂನ್", 6: "ಜೂನ್-ಜುಲೈ",
        7: "ಜುಲೈ-ಆಗಸ್ಟ್", 8: "ಆಗಸ್ಟ್-ಸೆಪ್ಟೆಂಬರ್", 9: "ಸೆಪ್ಟೆಂಬರ್-ಅಕ್ಟೋಬರ್", 10: "ಅಕ್ಟೋಬರ್-ನವೆಂಬರ್", 11: "ನವೆಂಬರ್-ಡಿಸೆಂಬರ್", 12: "ಡಿಸೆಂಬರ್-ಜನವರಿ"
      },
      adv_rain_heavy: "ಬೀಜ ಮೊಳಕೆಯೊಡೆಯುವುದನ್ನು ಅಥವಾ ಕೊಳೆಯುವುದನ್ನು ತಡೆಯಲು ಅತಿಯಾದ ಮಳೆಯ ಸಮಯದಲ್ಲಿ ಕೊಯ್ಲು ಮಾಡುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      adv_disease_alert: "ಬೆಳೆಯ ಪಕ್ವತೆಯನ್ನು ಸೂಕ್ಷ್ಮವಾಗಿ ಗಮನಿಸಿ. ಹೆಚ್ಚಿನ ರೋಗದ ಅಪಾಯವಿದ್ದರೆ ಮುಂಚಿತವಾಗಿ ಕೊಯ್ಲು ಮಾಡಲು ಸಿದ್ಧರಾಗಿ.",
      adv_normal: "ಕೊಯ್ಲು ಮಾಡುವ ಮೊದಲು ಬೆಳೆಯ ಪಕ್ವತೆಯನ್ನು ಗಮನಿಸಿ. ಕಾರ್ಮಿಕರು ಮತ್ತು ಸಾರಿಗೆ ವ್ಯವಸ್ಥೆಯನ್ನು ಮುಂಚಿತವಾಗಿ ಕಾಯ್ದಿರಿಸಿ.",
      adv_ready: "15 ದಿನಗಳ ಒಳಗೆ ಕೊಯ್ಲು ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ದಾಸ್ತಾನು ಕೋಣೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ ಮತ್ತು ಚೀಲಗಳ ವ್ಯವಸ್ಥೆ ಮಾಡಿ.",
      adv_storage_poor: "ಹೆಚ್ಚಿನ ತೇವಾಂಶ ಕಂಡುಬಂದಿದೆ. ಚೀಲಗಳಲ್ಲಿ ತುಂಬುವ ಮುನ್ನ ಕೊಯ್ಲು ಮಾಡಿದ ಧಾನ್ಯಗಳನ್ನು ಶೇಕಡಾ 12 ಕ್ಕಿಂತ ಕಡಿಮೆ ತೇವಾಂಶಕ್ಕೆ ಒಣಗಿಸಿ.",
      act_dry_grain: "ಶಿಲೀಂಧ್ರ ಬಾಧೆಯನ್ನು ತಪ್ಪಿಸಲು ಕೊಯ್ಲು ಮಾಡಿದ ಧಾನ್ಯಗಳನ್ನು ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಲು ಸ್ವಚ್ಛವಾದ ಪ್ಲಾಸ್ಟಿಕ್ ಹಾಳೆಗಳ ಮೇಲೆ ಹರಡಿ.",
      act_apmc_transport: "ತಕ್ಷಣದ ಮಾರಾಟಕ್ಕಾಗಿ ಇ-ನ್ಯಾಮ್ (e-NAM) ಅಥವಾ ಸ್ಥಳೀಯ ಎಪಿಎಂಸಿ ಅಧಿಕಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      act_harvest_schedule: "ಬೆಳೆಯ ನಾರುಗಳ ಮೇಲಿನ ಶಾಖದ ಒತ್ತಡವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಮುಂಜಾನೆ ಯಾಂತ್ರಿಕ ಕೊಯ್ಲು ಮಾಡಲು ನಿಗದಿಪಡಿಸಿ.",
      act_disease_check: "ಬೀಜದ ಗಡಸುತನ ಮತ್ತು ದೈಹಿಕ ಪಕ್ವತೆಯನ್ನು ಪರಿಶೀಲಿಸಲು ಮಾದರಿ ಕತ್ತರಿಸುವಿಕೆ ನಡೆಸಿ."
    }
  }[lang_clean];

  const duration_days_map: Record<string, number> = {
    cotton: 160, groundnut: 120, onion: 110, jowar: 125, maize: 120,
    bengal_gram: 110, sunflower: 100, bajra: 90, wheat: 130, toor_dal: 170,
    soybean: 105, rice: 135, sugarcane: 365
  };

  const base_duration = duration_days_map[crop_clean] || 120;

  let delay_days = 0;
  const climate_risk = weather_result && typeof weather_result === 'object' ? weather_result.climate_risk : "Low";
  if (climate_risk === "High") delay_days += 10;

  const disease_loss = yield_result && yield_result.yield_loss_analysis ? yield_result.yield_loss_analysis.disease_loss || 0.0 : 0.0;
  const is_disease_high = disease_loss >= 20.0 || (yield_result && yield_result.limiting_factors && yield_result.limiting_factors.includes("High disease risk"));
  if (is_disease_high) delay_days += 7;

  const expected_harvest_days = base_duration + delay_days;

  const sowing_window = sowing_result && typeof sowing_result === 'object' ? sowing_result.sowing_window || "" : "";
  let sowing_month_idx = 6; 
  if (season_clean === "rabi") sowing_month_idx = 10;

  const sowing_window_lower = sowing_window.toLowerCase();
  const months_map: Record<string, number> = {
    january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
    july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
    jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12
  };
  for (const [k, v] of Object.entries(months_map)) {
    if (sowing_window_lower.includes(k)) {
      sowing_month_idx = v;
      break;
    }
  }

  const months_duration = Math.ceil(expected_harvest_days / 30.0);
  let harvest_month_idx = (sowing_month_idx + months_duration) % 12;
  if (harvest_month_idx === 0) harvest_month_idx = 12;

  const expected_harvest_month = t.months[harvest_month_idx as keyof typeof t.months] || "November";
  const harvest_window = t.windows[harvest_month_idx as keyof typeof t.windows] || "Nov-Dec";

  const yield_score = yield_result && typeof yield_result === 'object' ? yield_result.yield_score : 100;
  let harvest_readiness = "Ready";
  if (yield_score >= 80 && climate_risk !== "High") {
    harvest_readiness = "Ready";
  } else if (yield_score >= 60 && climate_risk !== "High") {
    harvest_readiness = "Near Ready";
  } else {
    harvest_readiness = "Delayed";
  }
  const harvest_readiness_localized = (t[harvest_readiness as keyof typeof t] || harvest_readiness) as string;

  const excess_rainfall = weather_result && typeof weather_result === 'object' ? (weather_result.rainfall || 800) > 1200 : false;
  let risk_count = 0;
  if (excess_rainfall) risk_count++;
  if (is_disease_high) risk_count++;
  if (climate_risk === "High") risk_count++;

  let harvest_risk = "Low";
  if (risk_count >= 2) harvest_risk = "High";
  else if (risk_count === 1) harvest_risk = "Moderate";
  const harvest_risk_localized = (t[harvest_risk as keyof typeof t] || harvest_risk) as string;

  const weather_score = weather_result && typeof weather_result === 'object' ? weather_result.weather_score || 100 : 100;
  const yield_maturity_score = Math.round((weather_score + yield_score) / 2.0);

  const sowing_risk = sowing_result && typeof sowing_result === 'object' ? sowing_result.sowing_risk_score || 0 : 0;
  let harvest_confidence = 96.0;
  harvest_confidence -= sowing_risk * 0.1;
  if (climate_risk === "High") harvest_confidence -= 10.0;
  if (is_disease_high) harvest_confidence -= 8.0;
  harvest_confidence = Math.max(65.0, Math.min(98.0, Math.round(harvest_confidence * 10) / 10));

  let storage_readiness = "Excellent";
  if (yield_score >= 85 && climate_risk !== "High") storage_readiness = "Excellent";
  else if (yield_score >= 70) storage_readiness = "Good";
  else if (yield_score >= 50) storage_readiness = "Average";
  else storage_readiness = "Poor";
  const storage_readiness_localized = (t[storage_readiness as keyof typeof t] || storage_readiness) as string;

  const high_humidity = weather_result && typeof weather_result === 'object' ? (weather_result.humidity || 60) > 75 : false;
  let quality_risk_count = 0;
  if (high_humidity) quality_risk_count++;
  if (is_disease_high) quality_risk_count++;
  if (excess_rainfall) quality_risk_count++;

  let quality_risk = "Low";
  if (quality_risk_count >= 2) quality_risk = "High";
  else if (quality_risk_count === 1) quality_risk = "Moderate";
  const quality_risk_localized = (t[quality_risk as keyof typeof t] || quality_risk) as string;

  const advisories: string[] = [];
  const actions: string[] = [];

  if (excess_rainfall) {
    advisories.push(t.adv_rain_heavy);
    actions.push(t.act_dry_grain);
  }
  if (is_disease_high) {
    advisories.push(t.adv_disease_alert);
    actions.push(t.act_disease_check);
  }
  if (harvest_readiness === "Ready") {
    advisories.push(t.adv_ready);
    actions.push(t.act_harvest_schedule);
    actions.push(t.act_apmc_transport);
  }
  if (storage_readiness === "Average" || storage_readiness === "Poor") {
    advisories.push(t.adv_storage_poor);
    actions.push(t.act_dry_grain);
  }

  if (advisories.length === 0) advisories.push(t.adv_normal);
  if (actions.length === 0) actions.push(t.act_harvest_schedule);

  const seen_act = new Set<string>();
  const deduped_actions = actions.filter(x => !seen_act.has(x) && seen_act.add(x));

  return {
    expected_harvest_days,
    expected_harvest_month,
    harvest_readiness,
    harvest_readiness_localized,
    harvest_risk,
    harvest_risk_localized,
    harvest_window,
    yield_maturity_score,
    harvest_confidence,
    delay_days,
    storage_readiness,
    storage_readiness_localized,
    quality_risk,
    quality_risk_localized,
    harvest_advisory: advisories,
    recommended_actions: deduped_actions
  };
}

// ============================================================================
// 7. UNIFIED SMART ADVISORY AI ENGINE MODULE (AI FARMING ASSISTANT)
// ============================================================================
export interface SmartAdvisoryResult {
  overall_farm_status: string;
  farm_intelligence_score: number;
  overall_risk: string;
  overall_risk_localized: string;
  critical_alerts: string[];
  warnings: string[];
  priority_actions: string[];
  soil_advisory: string[];
  weather_advisory: string[];
  irrigation_advisory: string[];
  disease_advisory: string[];
  fertilizer_advisory: string[];
  market_advisory: string[];
  economic_advisory: string[];
  final_recommendation: string;
  recommendations: string[];
  ai_farming_assistant: string[];
}

const ADVISORY_TRANSLATIONS = {
  en: {
    status_exc: "Excellent",
    status_good: "Good",
    status_mod: "Moderate",
    status_risk: "At Risk",
    risk_high: "High",
    risk_mod: "Moderate",
    risk_low: "Low",
    alert_disease: "High disease outbreak risk detected.",
    alert_fungal: "High fungal disease risk detected.",
    alert_pest: "High pest infestation risk detected.",
    alert_drought: "Severe water stress conditions detected.",
    alert_weather: "Extreme climate conditions active. Crop protection required.",
    warn_soil: "Sub-optimal soil fertility detected.",
    warn_weather: "Moderate climate risk detected.",
    warn_disease: "Moderate disease risk expected.",
    warn_market: "Moderate market risk detected.",
    rec_favor: "Current conditions favor {crop} cultivation.",
    rec_sowing: "Suitable sowing window detected.",
    rec_sowing_conf: "Sowing confidence is high.",
    econ_profitable: "Expected ROI remains profitable ({roi}%).",
    econ_recommended: "Farming this crop is highly recommended for investment.",
    econ_thin_margin: "Thin profit margins detected. Keep cultivation costs low.",
    assist_intro: "🌾 **AI Farming Assistant Report Summary**:",
    assist_soil: "• Soil health score is {score}/100. Soil is currently classified as '{fertility_class}'.",
    assist_weather: "• Climate conditions are {compatibility} for {crop} this season, with {risk} climate risk.",
    assist_sowing: "• Sowing window is optimal ({window}) with a crop establishment score of {score}.",
    assist_irrigation: "• Water management suggests {need} irrigation need with a water efficiency score of {score}.",
    assist_disease: "• Disease hazard is {risk} (Fungal: {fungal}, Pest: {pest}). Close monitoring advised.",
    assist_fertilizer: "• Precision NPK plan resolved. Apply split applications to avoid leaching risks.",
    assist_yield: "• Expected yield is {yield_val} q/acre with {potential} potential ({confidence}% confidence).",
    assist_harvest: "• Harvest is expected in {month} ({days} days) with '{readiness}' schedule.",
    assist_economic: "• Net profit projected at ₹{profit} per acre. Expected ROI is {roi}%.",
    
    // New Final Recommendation templates
    rec_strong: "{crop} is strongly recommended under current conditions.",
    rec_moderate: "{crop} can be cultivated with moderate risk.",
    rec_elevated: "Current conditions indicate elevated farming risk for {crop}."
  },
  hi: {
    status_exc: "उत्कृष्ट",
    status_good: "अच्छा",
    status_mod: "मध्यम",
    status_risk: "जोखिम में",
    risk_high: "उच्च",
    risk_mod: "मध्यम",
    risk_low: "कम",
    alert_disease: "उच्च रोग प्रकोप का जोखिम पाया गया।",
    alert_fungal: "उच्च कवक रोग का जोखिम पाया गया।",
    alert_pest: "उच्च कीट संक्रमण का जोखिम पाया गया।",
    alert_drought: "गंभीर जल तनाव की स्थिति पाई गई।",
    alert_weather: "अत्यधिक मौसम की स्थिति सक्रिय है। फसल सुरक्षा आवश्यक है।",
    warn_soil: "मिट्टी की उप-अनुकूल उर्वरता पाई गई।",
    warn_weather: "मध्यम जलवायु जोखिम पाया गया।",
    warn_disease: "मध्यम रोग जोखिम की आशंका है।",
    warn_market: "मध्यम बाजार जोखिम पाया गया।",
    rec_favor: "वर्तमान परिस्थितियां {crop} की खेती के अनुकूल हैं।",
    rec_sowing: "बुआई का उपयुक्त समय पाया गया।",
    rec_sowing_conf: "बुआई का आत्मविश्वास उच्च है।",
    econ_profitable: "अपेक्षित रिटर्न (ROI) लाभदायक बना हुआ है ({roi}%)।",
    econ_recommended: "इस फसल की खेती निवेश के लिए अत्यधिक अनुशंसित है।",
    econ_thin_margin: "कम लाभ मार्जिन पाया गया। खेती की लागत कम रखें।",
    assist_intro: "🌾 **एआई फार्मिंग असिस्टेंट रिपोर्ट सारांश**:",
    assist_soil: "• मिट्टी का स्वास्थ्य स्कोर {score}/100 है। मिट्टी को वर्तमान में '{fertility_class}' के रूप में वर्गीकृत किया गया है।",
    assist_weather: "• इस सीजन में {crop} के लिए मौसम की स्थिति {compatibility} है, और जलवायु जोखिम {risk} है।",
    assist_sowing: "• बुआई का समय अनुकूल है ({window}), फसल स्थापना स्कोर {score} है।",
    assist_irrigation: "• जल प्रबंधन {need} सिंचाई की आवश्यकता सुझाता है, जिसमें जल दक्षता स्कोर {score} है।",
    assist_disease: "• रोग का जोखिम {risk} है (कवक: {fungal}, कीट: {pest})। निरंतर निगरानी की सलाह दी जाती है।",
    assist_fertilizer: "• सटीक NPK योजना तैयार है। उर्वरक की बर्बादी से बचने के लिए विभाजित खुराक डालें।",
    assist_yield: "• अपेक्षित उपज {yield_val} क्विंटल/हेक्टेयर है, जिसमें {potential} क्षमता ({confidence}% आत्मविश्वास) है।",
    assist_harvest: "• {month} ({days} दिन) में कटाई की उम्मीद है, कटाई कार्यक्रम '{readiness}' है।",
    assist_economic: "• प्रति एकड़ ₹{profit} का शुद्ध लाभ अनुमानित है। अपेक्षित ROI {roi}% है।",
    
    // New Final Recommendation templates
    rec_strong: "वर्तमान परिस्थितियों में {crop} की खेती करने की दृढ़ता से सिफारिश की जाती है।",
    rec_moderate: "{crop} की खेती मध्यम जोखिम के साथ की जा सकती है।",
    rec_elevated: "वर्तमान परिस्थितियां {crop} के लिए उच्च कृषि जोखिम का संकेत देती हैं।"
  },
  kn: {
    status_exc: "ಅತ್ಯುತ್ತಮ",
    status_good: "ಉತ್ತಮ",
    status_mod: "ಮಧ್ಯಮ",
    status_risk: "ಅಪಾಯದಲ್ಲಿದೆ",
    risk_high: "ಹೆಚ್ಚು",
    risk_mod: "ಮಧ್ಯಮ",
    risk_low: "ಕಡಿಮೆ",
    alert_disease: "ಬೆಳೆ ರೋಗ ಹರಡುವ ಹೆಚ್ಚಿನ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
    alert_fungal: "ಹೆಚ್ಚಿನ ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
    alert_pest: "ಹೆಚ್ಚಿನ ಕೀಟಬಾಧೆಯ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
    alert_drought: "ತೀವ್ರ ನೀರಿನ ಒತ್ತಡದ ಪರಿಸ್ಥಿತಿ ಪತ್ತೆಯಾಗಿದೆ.",
    alert_weather: "ವಿಪರೀತ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿ ಇದೆ. ಬೆಳೆ ರಕ್ಷಣೆ ಅತ್ಯಗತ್ಯ.",
    warn_soil: "ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ಕಡಿಮೆ ಇರುವುದು ಪತ್ತೆಯಾಗಿದೆ.",
    warn_weather: "ಮಧ್ಯಮ ಹವಾಮಾನ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
    warn_disease: "ಮಧ್ಯಮ ಬೆಳೆ ರೋಗದ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
    warn_market: "ಮಧ್ಯಮ ಮಾರುಕಟ್ಟೆ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ.",
    rec_favor: "ಪ್ರಸ್ತುತ ಪರಿಸ್ಥಿತಿಗಳು {crop} ಬೆಳೆಗೆ ಪೂರಕವಾಗಿವೆ.",
    rec_sowing: "ಬಿತ್ತನೆಗೆ ಸೂಕ್ತ ಸಮಯ ಪತ್ತೆಯಾಗಿದೆ.",
    rec_sowing_conf: "ಬಿತ್ತನೆಗೆ ಹೆಚ್ಚಿನ ವಿಶ್ವಾಸವಿದೆ.",
    econ_profitable: "ನಿರೀಕ್ಷಿತ ರಿಟರ್ನ್ (ROI) ಲಾಭದಾಯಕವಾಗಿದೆ ({roi}%).",
    econ_recommended: "ಈ ಬೆಳೆ ಹೂಡಿಕೆಗೆ ಹೆಚ್ಚು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
    econ_thin_margin: "ಕಡಿಮೆ ಲಾಭದ ಮಾರ್ಜಿನ್ ಪತ್ತೆಯಾಗಿದೆ. ಕೃಷಿ ವೆಚ್ಚವನ್ನು ಕಡಿಮೆ ಮಾಡಿ.",
    assist_intro: "🌾 **ಎಐ ಕೃಷಿ ಸಹಾಯಕ ವರದಿ ಸಾರಾಂಶ**:",
    assist_soil: "• ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸ್ಕೋರ್ {score}/100 ಆಗಿದೆ. ಪ್ರಸ್ತುತ ಮಣ್ಣನ್ನು '{fertility_class}' ಎಂದು ವರ್ಗೀಕರಿಸಲಾಗಿದೆ.",
    assist_weather: "• ಈ ಹಂಗಾಮಿನಲ್ಲಿ {crop} ಬೆಳೆಗೆ ಹವಾಮಾನವು {compatibility} ಆಗಿದೆ, ಮತ್ತು ಹವಾಮಾನ ಅಪಾಯ {risk} ಆಗಿದೆ.",
    assist_sowing: "• ಬಿತ್ತನೆ ಸಮಯವು ಸೂಕ್ತವಾಗಿದೆ ({window}), ಬೆಳೆ ಸ್ಥಾಪನೆ ಸ್ಕೋರ್ {score} ಆಗಿದೆ.",
    assist_irrigation: "• ನೀರು ನಿರ್ವಹಣೆಯು {need} ನೀರಾವರಿ ಅಗತ್ಯತೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ, ಮತ್ತು ಜಲ ದಕ್ಷತೆ ಸ್ಕೋರ್ {score} ಆಗಿದೆ.",
    assist_disease: "• ರೋಗದ ಅಪಾಯವು {risk} ಆಗಿದೆ (ಶಿಲೀಂಧ್ರ: {fungal}, ಕೀಟ: {pest}). ಸೂಕ್ಷ್ಮವಾಗಿ ಗಮನಿಸಲು ಸಲಹೆ ನೀಡಲಾಗಿದೆ.",
    assist_fertilizer: "• ನಿಖರವಾದ ಎನ್‌ಪಿಕೆ (NPK) ಯೋಜನೆ ಸಿದ್ಧವಾಗಿದೆ. ಸಾರಜನಕ ನಷ್ಟ ತಪ್ಪಿಸಲು ವಿಭಜಿತ ಡೋಸ್ ಬಳಸಿ.",
    assist_yield: "• ನಿರೀಕ್ಷಿತ ಇಳುವರಿ {yield_val} ಕ್ವಿಂಟಾಲ್/ಹೆಕ್ಟೇರ್ ಆಗಿದ್ದು, {potential} ಸಾಮರ್ಥ್ಯ ({confidence}% ವಿಶ್ವಾಸಾರ್ಹತೆ) ಹೊಂದಿದೆ.",
    assist_harvest: "• {month} ({days} ದಿನಗಳಲ್ಲಿ) ಕೊಯ್ಲು ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ, ಕೊಯ್ಲು ಪ್ರಗತಿ '{readiness}' ಆಗಿದೆ.",
    assist_economic: "• ಪ್ರತಿ ಎಕರೆಗೆ ಅಂದಾಜು ₹{profit} ನಿವ್ವಳ ಲಾಭ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ಅಂದಾಜು ROI {roi}% ಆಗಿದೆ.",
    
    // New Final Recommendation templates
    rec_strong: "ಪ್ರಸ್ತುತ ಪರಿಸ್ಥಿತಿಗಳಲ್ಲಿ {crop} ಬೆಳೆಯನ್ನು ಬೆಳೆಯಲು ಬಲವಾಗಿ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
    rec_moderate: "{crop} ಬೆಳೆಯನ್ನು ಸಾಧಾರಣ ಅಪಾಯದೊಂದಿಗೆ ಬೆಳೆಯಬಹುದು.",
    rec_elevated: "ಪ್ರಸ್ತುತ ಪರಿಸ್ಥಿತಿಗಳು {crop} ಬೆಳೆಗೆ ಹೆಚ್ಚಿನ ಕೃಷಿ ಅಪಾಯವನ್ನು ಸೂಚಿಸುತ್ತವೆ."
  }
};

export function generateSmartAdvisory(
  soil_result: any,
  weather_result: any,
  crop_result: any,
  market_result: any,
  irrigation_result: any,
  disease_result: any,
  fertilizer_result: any,
  yield_result: any,
  harvest_result: any,
  economic_result: any,
  sowing_result: any,
  lang: 'en' | 'hi' | 'kn' = 'en'
): SmartAdvisoryResult {
  const clean_lang = lang in ADVISORY_TRANSLATIONS ? lang : 'en';
  const t = ADVISORY_TRANSLATIONS[clean_lang];

  const crop = crop_result ? crop_result.recommended_crop || 'cotton' : 'cotton';
  const crop_name = getLocalizedCropName(crop, clean_lang).toUpperCase();

  const soil_score = soil_result ? soil_result.soil_health_score || 100 : 100;
  const weather_score = weather_result ? weather_result.weather_score || 100 : 100;
  const yield_score = yield_result ? yield_result.yield_score || 100 : 100;
  const econ_score = economic_result ? economic_result.economic_score || 100 : 100;
  const market_score = market_result ? market_result.market_score || 70 : 70;

  // farm_intelligence_score = (Soil + Weather + Market + Yield + Economic) / 5
  const farm_intelligence_score = Math.max(10, Math.min(100, Math.round((soil_score + weather_score + market_score + yield_score + econ_score) / 5)));

  let overall_farm_status = t.status_good;
  if (farm_intelligence_score >= 85) overall_farm_status = t.status_exc;
  else if (farm_intelligence_score >= 70) overall_farm_status = t.status_good;
  else if (farm_intelligence_score >= 50) overall_farm_status = t.status_mod;
  else overall_farm_status = t.status_risk;

  const weather_risk = weather_result ? weather_result.climate_risk || 'Low' : 'Low';
  const disease_risk = disease_result ? disease_result.disease_risk || 'Low' : 'Low';
  const market_risk = market_result ? market_result.market_risk || 'Low' : 'Low';
  const econ_risk = economic_result ? economic_result.economic_risk || 'Low' : 'Low';

  let risk_points = 0;
  if (weather_risk === 'High') risk_points += 2;
  else if (weather_risk === 'Moderate') risk_points += 1;

  if (disease_risk === 'High') risk_points += 2;
  else if (disease_risk === 'Moderate') risk_points += 1;

  if (market_risk === 'High') risk_points += 2;
  else if (market_risk === 'Moderate') risk_points += 1;

  if (econ_risk === 'High' || econ_risk === 'Very High') risk_points += 2;
  else if (econ_risk === 'Moderate') risk_points += 1;

  let overall_risk = 'Low';
  if (risk_points >= 4) overall_risk = 'High';
  else if (risk_points >= 2) overall_risk = 'Moderate';
  
  const overall_risk_localized = (t as any)[`risk_${overall_risk.toLowerCase()}`] || overall_risk;

  const critical_alerts: string[] = [];
  if (disease_risk === 'High') critical_alerts.push(t.alert_disease);

  const fungal_risk = disease_result ? disease_result.fungal_risk || 'Low' : 'Low';
  if (fungal_risk === 'High') critical_alerts.push(t.alert_fungal);

  const pest_risk = disease_result ? disease_result.pest_risk || 'Low' : 'Low';
  if (pest_risk === 'High') critical_alerts.push(t.alert_pest);

  const drought_risk = weather_result ? weather_result.drought_risk || 'Low' : 'Low';
  if (drought_risk === 'High' || weather_risk === 'High') critical_alerts.push(t.alert_drought);

  if (weather_score < 50) critical_alerts.push(t.alert_weather);

  const warnings: string[] = [];
  if (soil_score < 60) warnings.push(t.warn_soil);
  if (weather_risk === 'Moderate') warnings.push(t.warn_weather);
  if (disease_risk === 'Moderate') warnings.push(t.warn_disease);
  if (market_risk === 'Moderate') warnings.push(t.warn_market);

  const recommendations: string[] = [];
  recommendations.push(t.rec_favor.replace('{crop}', crop_name));

  const sowing_status = sowing_result ? sowing_result.sowing_status || '' : '';
  if (sowing_status === 'Suitable' || sowing_status === 'Highly Suitable' || sowing_status === 'Optimal') {
    recommendations.push(t.rec_sowing);
  }

  const establishment_score = sowing_result ? sowing_result.establishment_score || 0 : 0;
  if (establishment_score >= 80) recommendations.push(t.rec_sowing_conf);

  const economic_advisory: string[] = [];
  const roi = economic_result ? economic_result.roi || 0 : 0;
  if (roi >= 50) {
    economic_advisory.push(t.econ_profitable.replace('{roi}', String(roi)));
  }

  const net_profit = economic_result ? economic_result.net_profit || 0 : 0;
  const investment_recommendation = economic_result ? economic_result.investment_recommendation || '' : '';
  if (investment_recommendation.includes('Highly Recommended') || roi >= 100) {
    economic_advisory.push(t.econ_recommended);
  } else if (roi < 40) {
    economic_advisory.push(t.econ_thin_margin);
  }

  const priority_actions: string[] = [];
  if (soil_score < 60) {
    priority_actions.push(
      clean_lang === 'en' ? "Apply soil amendments and organic compost" :
      (clean_lang === 'hi' ? "मिट्टी के सुधारक और जैविक खाद का प्रयोग करें" : "ಮಣ್ಣಿನ ಸುಧಾರಕಗಳು ಮತ್ತು ಸಾವಯವ ಗೊಬ್ಬರವನ್ನು ಅನ್ವಯಿಸಿ")
    );
  }

  const zn_def = fertilizer_result && !('error' in fertilizer_result) && fertilizer_result.micronutrient_plan && fertilizer_result.micronutrient_plan.Zn && fertilizer_result.micronutrient_plan.Zn.dose_kg_ha > 0;
  if (zn_def) {
    priority_actions.push(
      clean_lang === 'en' ? "Apply ZnSO4 (Zinc Sulfate) dosage" :
      (clean_lang === 'hi' ? "ZnSO4 (जिंक सल्फेट) की खुराक डालें" : "ZnSO4 (ಸತು ಸಲ್ಫೇಟ್) ಪ್ರಮಾಣವನ್ನು ಒದಗಿಸಿ")
    );
  }

  const irr_need = irrigation_result ? irrigation_result.irrigation_need || 'Low' : 'Low';
  const water_score = irrigation_result ? irrigation_result.water_efficiency_score || 100 : 100;
  if (irr_need === 'High' || water_score < 60) {
    priority_actions.push(
      clean_lang === 'en' ? "Increase irrigation frequency" :
      (clean_lang === 'hi' ? "सिंचाई की आवृत्ति बढ़ाएं" : "ನೀರಾವರಿ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ")
    );
  } else if (irr_need === 'Low' && weather_result && (weather_result.rainfall || 0) > 1000) {
    priority_actions.push(
      clean_lang === 'en' ? "Suspend irrigation to prevent waterlogging" :
      (clean_lang === 'hi' ? "जलभराव से बचने के लिए सिंचाई रोकें" : "ನೀರು ನಿಲ್ಲುವುದನ್ನು ತಪ್ಪಿಸಲು ನೀರಾವರಿಯನ್ನು ನಿಲ್ಲಿಸಿ")
    );
  }

  if (disease_risk === 'High' || fungal_risk === 'High') {
    priority_actions.push(
      clean_lang === 'en' ? "Apply preventative organic biocide or fungicide spray" :
      (clean_lang === 'hi' ? "निवारक जैविक कीटनाशक या कवकनाशी छिड़काव करें" : "ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಸಾವಯವ ಕೀಟನಾಶಕ ಅಥವಾ ಶಿಲೀಂಧ್ರನಾಶಕ ಸಿಂಪಡಿಸಿ")
    );
  }

  if (fertilizer_result && !('error' in fertilizer_result)) {
    priority_actions.push(
      clean_lang === 'en' ? "Apply precision nutrient splits (Basal / Top dressing)" :
      (clean_lang === 'hi' ? "सटीक पोषक तत्व विभाजन (बेसल / टॉप ड्रेसिंग) लागू करें" : "ನಿಖರ ಪೋಷಕಾಂಶಗಳ ವಿಭಜಿತ ಪ್ರಮಾಣವನ್ನು ಅನ್ವಯಿಸಿ")
    );
  }

  if (priority_actions.length === 0) {
    priority_actions.push(
      clean_lang === 'en' ? "Maintain standard irrigation and weeding schedules" :
      (clean_lang === 'hi' ? "मानक सिंचाई and निराई कार्यक्रम बनाए रखें" : "ಸಾಮಾನ್ಯ ನೀರಾವರಿ ಮತ್ತು ಕಳೆ ತೆಗೆಯುವ ವೇಳಾಪಟ್ಟಿಯನ್ನು ಮುಂದುವರಿಸಿ")
    );
  }

  const ai_farming_assistant: string[] = [];
  ai_farming_assistant.push(t.assist_intro);

  const fert_class = soil_result ? soil_result.fertility_class || 'Good' : 'Good';
  ai_farming_assistant.push(t.assist_soil.replace('{score}', String(soil_score)).replace('{fertility_class}', fert_class));

  const compat = weather_result ? weather_result.crop_climate_match || 'Good' : 'Good';
  ai_farming_assistant.push(t.assist_weather.replace('{compatibility}', compat).replace('{crop}', crop_name).replace('{risk}', overall_risk_localized));

  const window = sowing_result ? sowing_result.sowing_window || 'June-July' : 'June-July';
  ai_farming_assistant.push(t.assist_sowing.replace('{window}', window).replace('{score}', String(establishment_score)));

  const water_eff = irrigation_result ? irrigation_result.water_efficiency_score || 100 : 100;
  ai_farming_assistant.push(t.assist_irrigation.replace('{need}', irr_need).replace('{score}', String(water_eff)));

  ai_farming_assistant.push(t.assist_disease.replace('{risk}', overall_risk_localized).replace('{fungal}', fungal_risk).replace('{pest}', pest_risk));

  ai_farming_assistant.push(t.assist_fertilizer);

  const yield_val = yield_result ? yield_result.predicted_yield || 0.0 : 0.0;
  const potential = yield_result ? yield_result.yield_potential_localized || 'Good' : 'Good';
  const conf = yield_result ? yield_result.yield_confidence || 0.0 : 0.0;
  ai_farming_assistant.push(t.assist_yield.replace('{yield_val}', String(yield_val)).replace('{potential}', potential).replace('{confidence}', String(conf)));

  const month = harvest_result ? harvest_result.expected_harvest_month || 'Unknown' : 'Unknown';
  const days = harvest_result ? harvest_result.expected_harvest_days || 120 : 120;
  const readiness = harvest_result ? harvest_result.harvest_readiness_localized || 'On Schedule' : 'On Schedule';
  ai_farming_assistant.push(t.assist_harvest.replace('{month}', month).replace('{days}', String(days)).replace('{readiness}', readiness));

  const profit_per_acre = economic_result && economic_result.revenue ? economic_result.revenue.profit_per_acre || 0 : 0;
  ai_farming_assistant.push(t.assist_economic.replace('{profit}', profit_per_acre.toLocaleString('en-IN')).replace('{roi}', String(roi)));

  // Dynamic Final Recommendation Logic
  const crop_confidence = crop_result ? crop_result.confidence || 80 : 80;
  let final_recommendation = "";
  if (econ_score > 80 && crop_confidence > 80) {
    final_recommendation = t.rec_strong.replace('{crop}', crop_name);
  } else if (econ_score > 60) {
    final_recommendation = t.rec_moderate.replace('{crop}', crop_name);
  } else {
    final_recommendation = t.rec_elevated.replace('{crop}', crop_name);
  }

  // Detailed Structured Advisories
  const soil_improvement_advisory = soil_result ? soil_result.soil_improvement_advisory || [] : [];
  const weather_advisory = weather_result ? weather_result.weather_advisory || [] : [];
  const irrigation_advisory = irrigation_result ? irrigation_result.irrigation_advisory || [] : [];

  const disease_advisory: string[] = [];
  if (disease_result) {
    if (disease_result.prevention_advisory) disease_advisory.push(...disease_result.prevention_advisory);
    if (disease_result.disease_alerts) disease_advisory.push(...disease_result.disease_alerts);
  }

  const fertilizer_advisory: string[] = [];
  if (fertilizer_result && !('error' in fertilizer_result)) {
    const timing_adv = fertilizer_result.Timing_Advice || "";
    if (timing_adv) fertilizer_advisory.push(timing_adv);
    const smart_adv = fertilizer_result.smart_advisory || [];
    if (Array.isArray(smart_adv)) {
      fertilizer_advisory.push(...smart_adv);
    } else if (smart_adv && typeof smart_adv === 'object') {
      if (smart_adv.messages) fertilizer_advisory.push(...smart_adv.messages);
    }
  }

  const market_advisory = market_result ? market_result.market_advisory || [] : [];

  const econ_adv = [...economic_advisory];
  if (economic_result && economic_result.economic_advisory) {
    econ_adv.push(...economic_result.economic_advisory);
  }
  const seen_econ = new Set<string>();
  const econ_advisory_deduped = econ_adv.filter(x => !seen_econ.has(x) && seen_econ.add(x));

  return {
    overall_farm_status,
    farm_intelligence_score,
    overall_risk,
    overall_risk_localized,
    critical_alerts,
    warnings,
    priority_actions,
    soil_advisory: soil_improvement_advisory,
    weather_advisory,
    irrigation_advisory,
    disease_advisory,
    fertilizer_advisory,
    market_advisory,
    economic_advisory: econ_advisory_deduped,
    final_recommendation,
    recommendations,
    ai_farming_assistant
  };
}



// ─────────────────────────────────────────────────────────────────────────────
// STAGE 10: Weather Risk & Alerts Intelligence Engine (Client-side fallback)
// ─────────────────────────────────────────────────────────────────────────────

export interface WeatherRiskAlertsResult {
  crop: string;
  growth_stage: string;
  alert_level: string;
  risk_score: number;
  risk_factors: string[];
  mitigation_actions: string[];
  compound_risk_index: number;
  forecast_risk_note: string;
  weather_risk_advisory: string[];
}

export function analyzeWeatherRiskAlerts(
  crop: string,
  growth_stage: string = 'vegetative',
  rainfall: number = 600,
  temperature: number = 28,
  humidity: number = 65,
  disease_result: any = null,
  irrigation_result: any = null,
  lang: string = 'en'
): WeatherRiskAlertsResult {
  const cropClean = (crop || 'jowar').toLowerCase();
  const stageClean = (growth_stage || 'vegetative').toLowerCase();
  const langClean = ['en', 'hi', 'kn'].includes(lang) ? lang : 'en';

  const stressProfiles: Record<string, { heat_thresh: number; rain_min: number; rain_max: number; humidity_max: number }> = {
    jowar:       { heat_thresh: 38, rain_min: 300,  rain_max: 900,  humidity_max: 80 },
    maize:       { heat_thresh: 35, rain_min: 500,  rain_max: 1200, humidity_max: 85 },
    cotton:      { heat_thresh: 38, rain_min: 500,  rain_max: 1200, humidity_max: 70 },
    groundnut:   { heat_thresh: 38, rain_min: 400,  rain_max: 1200, humidity_max: 75 },
    bengal_gram: { heat_thresh: 32, rain_min: 250,  rain_max: 700,  humidity_max: 65 },
    sunflower:   { heat_thresh: 35, rain_min: 500,  rain_max: 1000, humidity_max: 70 },
    bajra:       { heat_thresh: 42, rain_min: 200,  rain_max: 750,  humidity_max: 70 },
    wheat:       { heat_thresh: 30, rain_min: 300,  rain_max: 1000, humidity_max: 70 },
    toor_dal:    { heat_thresh: 35, rain_min: 500,  rain_max: 1000, humidity_max: 75 },
    soybean:     { heat_thresh: 35, rain_min: 500,  rain_max: 1000, humidity_max: 85 },
    rice:        { heat_thresh: 36, rain_min: 800,  rain_max: 2500, humidity_max: 90 },
    sugarcane:   { heat_thresh: 40, rain_min: 750,  rain_max: 2000, humidity_max: 85 },
  };

  const profile = stressProfiles[cropClean] || { heat_thresh: 36, rain_min: 400, rain_max: 1200, humidity_max: 80 };
  const stageMultipliers: Record<string, number> = {
    sowing: 1.2,
    vegetative: 0.8,
    flowering: 1.3,
    grain_fill: 1.1,
    harvest: 1.0,
  };
  const multiplier = stageMultipliers[stageClean] || 1.0;

  const riskFactors: string[] = [];
  const mitigationActions: string[] = [];
  let rawScore = 15;

  if (temperature > profile.heat_thresh) {
    const excess = temperature - profile.heat_thresh;
    rawScore += Math.round(excess * 6);
    riskFactors.push(
      langClean === 'hi' ? `${cropClean} के लिए ${temperature}°C पर उच्च तापमान तनाव` :
      langClean === 'kn' ? `${cropClean} ಗೆ ${temperature}°C ತಾಪಮಾನದಲ್ಲಿ ಉಷ್ಣ ಒತ್ತಡ` :
      `Heat stress risk for ${cropClean} at ${temperature}°C (Threshold: ${profile.heat_thresh}°C)`
    );
    mitigationActions.push(
      langClean === 'hi' ? 'दोपहर की चरम गर्मी में अतिरिक्त सिंचाई या शेड की व्यवस्था करें' :
      langClean === 'kn' ? 'ತೀವ್ರ ಬಿಸಿಲಿನಲ್ಲಿ ತುರ್ತು ಪೂರಕ ನೀರಾವರಿ ಒದಗಿಸಿ' :
      'Provide protective shade or schedule night irrigation to counter heat stress'
    );
  }

  if (rainfall < profile.rain_min) {
    rawScore += 25;
    riskFactors.push(
      langClean === 'hi' ? `सूखे का जोखिम — वर्षा (${rainfall}mm) फसल आवश्यकता (${profile.rain_min}mm) से कम` :
      langClean === 'kn' ? `ಬರಗಾಲದ ಅಪಾಯ — ಮಳೆ (${rainfall}mm) ಕನಿಷ್ಠ ಅಗತ್ಯಕ್ಕಿಂತ ಕಡಿಮೆ` :
      `Drought stress: seasonal rain (${rainfall}mm) below minimum requirement (${profile.rain_min}mm)`
    );
    mitigationActions.push(
      langClean === 'hi' ? 'सूक्ष्म-सिंचाई (ड्रिप) अपनाएं और खेत में मल्चिंग करें' :
      langClean === 'kn' ? 'ಹನಿ ನೀರಾವರಿ ಅಳವಡಿಸಿ ಹಾಗೂ ಮಣ್ಣಿನಲ್ಲಿ ತೇವಾಂಶ ಉಳಿಸಲು ಮಲ್ಚಿಂಗ್ ಮಾಡಿ' :
      'Deploy drip irrigation and apply organic mulching to conserve root zone moisture'
    );
  } else if (rainfall > profile.rain_max) {
    rawScore += 30;
    riskFactors.push(
      langClean === 'hi' ? `अत्यधिक वर्षा — जलभराव का जोखिम (${rainfall}mm > ${profile.rain_max}mm)` :
      langClean === 'kn' ? `ಅತಿಯಾದ ಮಳೆ — ನೀರು ನಿಲ್ಲುವ ಅಪಾಯ (${rainfall}mm > ${profile.rain_max}mm)` :
      `Excessive rainfall: waterlogging risk (${rainfall}mm > safe max ${profile.rain_max}mm)`
    );
    mitigationActions.push(
      langClean === 'hi' ? 'खेत की जल निकासी नालियां तुरंत साफ करें' :
      langClean === 'kn' ? 'ಜಮೀನಿನ ಚರಂಡಿಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ ನೀರು ಸರಾಗವಾಗಿ ಹರಿಯಲು ಬಿಡಿ' :
      'Clear perimeter field trenches to ensure rapid drainage and prevent root asphyxiation'
    );
  }

  if (humidity > profile.humidity_max) {
    rawScore += 15;
    riskFactors.push(
      langClean === 'hi' ? `उच्च आर्द्रता (${humidity}%) से फफूंद संक्रमण का खतरा` :
      langClean === 'kn' ? `ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆ (${humidity}%) ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯ ಹೆಚ್ಚಿಸುತ್ತದೆ` :
      `High atmospheric humidity (${humidity}%) elevates fungal spore germination risk`
    );
    mitigationActions.push(
      langClean === 'hi' ? 'निवारक जैव-फफूंदनाशी (नीम का तेल / ट्राइकोडर्मा) का छिड़काव करें' :
      langClean === 'kn' ? 'ಮುನ್ನೆಚ್ಚರಿಕೆಯಾಗಿ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕ (ಬೇವಿನ ಎಣ್ಣೆ) ಸಿಂಪಡಿಸಿ' :
      'Apply preventative bio-fungicide (Trichoderma / neem formulation) before canopy closure'
    );
  }

  // Compound interaction
  let compoundMultiplier = 1.0;
  if (disease_result && (disease_result.disease_risk === 'High' || disease_result.risk_score > 60)) {
    compoundMultiplier += 0.2;
    riskFactors.push(
      langClean === 'hi' ? 'रोग और मौसम का संयुक्त प्रभाव फसल जोखिम को बढ़ाता है' :
      langClean === 'kn' ? 'ರೋಗ ಮತ್ತು ಹವಾಮಾನದ ಪರಸ್ಪರ ಸಂಯೋಜನೆ ಬೆಳೆ ನಷ್ಟದ ಅಪಾಯ ಹೆಚ್ಚಿಸುತ್ತದೆ' :
      'Compound stress: simultaneous weather anomalies amplify active pathogen vulnerability'
    );
  }

  const finalScore = Math.min(100, Math.max(5, Math.round(rawScore * multiplier * compoundMultiplier)));

  let alertLevel = 'Low';
  if (finalScore >= 75) alertLevel = 'Critical';
  else if (finalScore >= 50) alertLevel = 'High';
  else if (finalScore >= 30) alertLevel = 'Moderate';

  const weatherRiskAdvisory: string[] = [];
  if (alertLevel === 'Critical') {
    weatherRiskAdvisory.push(
      langClean === 'hi' ? '⚠️ अत्यंत गंभीर मौसम जोखिम: तुरंत सुरक्षात्मक उपाय करें अन्यथा भारी उपज हानि हो सकती है।' :
      langClean === 'kn' ? '⚠️ ಗಂಭೀರ ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ: ತಕ್ಷಣ ರಕ್ಷಣಾತ್ಮಕ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ ಇಲ್ಲದಿದ್ದರೆ ಇಳುವರಿ ನಷ್ಟ ಸಂಭವಿಸಬಹುದು.' :
      'CRITICAL WEATHER ALERT: Active microclimate stressors present imminent threat to crop health.'
    );
  } else if (alertLevel === 'High') {
    weatherRiskAdvisory.push(
      langClean === 'hi' ? 'उच्च मौसम जोखिम: अगले 5-7 दिनों तक खेत की दैनिक निगरानी आवश्यक है।' :
      langClean === 'kn' ? 'ಹೆಚ್ಚಿನ ಹವಾಮಾನ ಅಪಾಯ: ಮುಂದಿನ ೫-೭ ದಿನಗಳವರೆಗೆ ಪ್ರತಿದಿನ ಹೊಲದ ನಿಗಾವಹಿಸಿ.' :
      'High weather risk: daily field inspection recommended for next 5-7 days.'
    );
  } else {
    weatherRiskAdvisory.push(
      langClean === 'hi' ? 'मौसम की स्थिति सामान्य सीमा में है। अनुशंसित कृषि पद्धतियों का पालन करें।' :
      langClean === 'kn' ? 'ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿ ಸ್ಥಿರವಾಗಿದೆ. ಸಾಮಾನ್ಯ ಕೃಷಿ ಪದ್ಧತಿ ಮುಂದುವರಿಸಿ.' :
      'Microclimate parameters are currently within manageable operational limits.'
    );
  }

  return {
    crop: cropClean,
    growth_stage: stageClean,
    alert_level: alertLevel,
    risk_score: finalScore,
    risk_factors: riskFactors.length > 0 ? riskFactors : ['Normal weather conditions'],
    mitigation_actions: mitigationActions.length > 0 ? mitigationActions : ['Maintain standard crop management schedule'],
    compound_risk_index: Math.round(compoundMultiplier * 100) / 100,
    forecast_risk_note: `Stage: ${stageClean.toUpperCase()} | Stress Multiplier: ${multiplier}x`,
    weather_risk_advisory: weatherRiskAdvisory,
  };
}
