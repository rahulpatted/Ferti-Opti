import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

type Language = 'en' | 'hi' | 'kn';

interface Translations {
  appName: string;
  heroTitle: string;
  heroTitleGreen: string;
  heroTitleAnd: string;
  heroTitleSecond: string;
  heroSubtitle: string;
  madeForDistrict: string;
  ctaStart: string;
  navHome: string;
  navDashboard: string;
  navAdvice: string;
  featuresTitle: string;
  feature1Title: string;
  feature1Desc: string;
  feature2Title: string;
  feature2Desc: string;
  feature3Title: string;
  feature3Desc: string;
  recentTitle: string;
  formTitle: string;
  formSubtitle: string;
  N: string;
  P: string;
  K: string;
  pH: string;
  rainfall: string;
  season: string;
  soilType: string;
  acreage: string;
  buttonAnalyze: string;
  resultsTitle: string;
  resultsSubtitle: string;
  systemRisk: string;
  phStatus: string;
  baseDeficit: string;
  advisoryTitle: string;
  dosageTitle: string;
  timingTitle: string;
  expectedProfit: string;
  totalInvestment: string;
  totalRevenue: string;
  roiTitle: string;
  strategyTitle: string;
  recommendedCropLabel: string;
  confidenceLabel: string;
  suitabilityLabel: string;
  // Government portal additions
  deptName: string;
  govName: string;
  nicCertified: string;
  bulletinTicker: string;
  registeredFarmers: string;
  soilCardsDistributed: string;
  hobliLabs: string;
  subsidyDisbursed: string;
  shcTitle: string;
  shcGovIndia: string;
  savingsCalculatorTitle: string;
  subsidySavings: string;
  subsidizedPrice: string;
  marketPriceLabel: string;
  bagsNeeded: string;
  activeAlert: string;
  // Phase labels
  phase1: string;
  phase2: string;
  phase3: string;
  phase4: string;
  phase5: string;
  // Section titles
  telemetryTitle: string;
  weatherIntelTitle: string;
  fertilizerOptTitle: string;
  subsidySectionLabel: string;
  profitabilityTitle: string;
  advisoryEngineTitle: string;
  // Alert banner
  priorityAlertsTitle: string;
  // Crop section
  agronomicConfidenceLabel: string;
  top3CropsTitle: string;
  agronomicSuitabilityLabel: string;
  decisionEngineScoreLabel: string;
  npkDeficitLabel: string;
  scoreLabel: string;
  riskLevelLabel: string;
  // Weather / Climate
  agroClimateScoreLabel: string;
  overallClimateRiskLabel: string;
  cropClimateMatchLabel: string;
  weatherDiagnosticsLabel: string;
  fieldActionProtocolLabel: string;
  climateRadarFitLabel: string;
  soilMicronutrientsLabel: string;
  climateMatchLabel: string;
  weatherScoreLabel: string;
  climateRiskLabel: string;
  // Risk indicators
  droughtRiskLabel: string;
  floodRiskLabel: string;
  heatStressLabel: string;
  coldStressLabel: string;
  fungalRiskLabel: string;
  pestProbabilityLabel: string;
  // Status labels
  deficiencyDetectedLabel: string;
  optimalLevelsLabel: string;
  correctionRequiredLabel: string;
  optimalNeutralZoneLabel: string;
  recommendedLabel: string;
  nicVerifiedModel: string;
  // Fertilizer section
  pSourceOptLabel: string;
  nutrientEfficiencyLabel: string;
  expectedNUptakeLabel: string;
  leachingRiskLabel: string;
  volatilizationRiskLabel: string;
  ureaSplitLabel: string;
  micronutrientTitle: string;
  precisionScheduleTitle: string;
  // Profit section
  breakEvenTitle: string;
  profitStabilityTitle: string;
  economicVolatilityTitle: string;
  costBreakdownTitle: string;
  resolvedPriceLabel: string;
  riskAdjustedRoiLabel: string;
  mspFloorActiveLabel: string;
  marketPriceShortLabel: string;
  yieldBreakEvenLabel: string;
  priceBreakEvenLabel: string;
  // Advisory tabs
  soilIntelTab: string;
  weatherRadarTab: string;
  climateIntelTab: string;
  cropAdvisoryTab: string;
  nutrientBalanceTab: string;
  irrigationPlannerTab: string;
  economicRiskTab: string;
  hazardAlertsTab: string;
  sustainabilityTab: string;
  sowingIntelTab: string;
  marketIntelTab: string;
  marketScoreLabel: string;
  economicStabilityLabel: string;
  priceCategoryLabel: string;
  marketRiskLabel: string;
  mspSupportLabel: string;
  sowingStatusLabel: string;
  sowingWindowLabel: string;
  monsoonStatusLabel: string;
  delayedSowingRiskLabel: string;
  earlySowingRiskLabel: string;
  establishmentScoreLabel: string;
  sowingConfidenceLabel: string;
  sowingRiskScoreLabel: string;
  climateSuitabilityLabel: string;
  allParamsStableTitle: string;
  // Navigation buttons
  recalibrateInputs: string;
  runNewQuery: string;
  printSoilCard: string;
}

const translations: Record<Language, Translations> = {
  en: {
    appName: "Gadag Crop Advisor",
    heroTitle: "Expert advice for",
    heroTitleGreen: "healthy soil",
    heroTitleAnd: "and",
    heroTitleSecond: "better yields.",
    heroSubtitle: "Your local agricultural companion. Get personalized fertilizer recommendations tailored specifically to Gadag's unique soil types, crops, and seasons.",
    madeForDistrict: "Made for Gadag District",
    ctaStart: "Get Free Soil Card",
    navHome: "Home",
    navDashboard: "Dashboard",
    navAdvice: "Get Advice",
    featuresTitle: "Engineered for Sustainable Farming",
    feature1Title: "Soil Chemistry Analytics",
    feature1Desc: "Calibrate N-P-K mineral levels to correct deficiencies and optimize fertilizer distribution.",
    feature2Title: "AI Crop Suitability",
    feature2Desc: "Advanced algorithms match regional rainfall, season, and soil properties to the most profitable crop.",
    feature3Title: "Profitability Forecasting",
    feature3Desc: "Accurately project investment costs, revenue streams, and expected ROI prior to planting.",
    recentTitle: "Recent Analytics Queries",
    formTitle: "Soil & Environmental Parameters",
    formSubtitle: "Provide your telemetry data to compute the optimal farming strategy.",
    N: "Nitrogen (N)",
    P: "Phosphorus (P)",
    K: "Potassium (K)",
    pH: "Soil pH",
    rainfall: "Annual Rainfall (mm)",
    season: "Season",
    soilType: "Soil Type",
    acreage: "Total Land Size (Acres)",
    buttonAnalyze: "Compute Recommendations",
    resultsTitle: "Farming Analytics Results",
    resultsSubtitle: "Optimal crop selection and personalized agricultural advisory.",
    systemRisk: "System Risk Level",
    phStatus: "pH Environment Status",
    baseDeficit: "Base Nutrient Deficit",
    advisoryTitle: "AI Smart Advisory",
    dosageTitle: "Required Dosage",
    timingTitle: "Timing Protocol",
    expectedProfit: "Total Expected Profit",
    totalInvestment: "Total Investment",
    totalRevenue: "Total Revenue",
    roiTitle: "AI ROI Prediction",
    strategyTitle: "Generated Farming Strategy",
    recommendedCropLabel: "Recommended Crop",
    confidenceLabel: "Match Confidence",
    suitabilityLabel: "Suitability Tag",
    deptName: "Department of Agriculture",
    govName: "Government of Karnataka",
    nicCertified: "NIC & Soil Health Scheme Certified",
    bulletinTicker: "Soil Health Day 2026: Visit your nearest Hobli research lab for free NPK calibration   |   Subsidies for Rabi seeds now available at Krishi Kendra   |   IMD Monsoon Advisory: Moderate rain expected in Gadag & Shirahatti talukas",
    registeredFarmers: "Registered Farmers",
    soilCardsDistributed: "Soil Cards Issued",
    hobliLabs: "Active Hobli Labs",
    subsidyDisbursed: "Subsidy Disbursed",
    shcTitle: "Soil Health Card",
    shcGovIndia: "Ministry of Agriculture & Farmers Welfare, Govt. of India",
    savingsCalculatorTitle: "Fertilizer Subsidy Savings",
    subsidySavings: "Total Govt. Subsidy Savings",
    subsidizedPrice: "Subsidized Cost",
    marketPriceLabel: "Market Cost (Without Subsidy)",
    bagsNeeded: "Bags Required (50 kg)",
    activeAlert: "Active IMD Weather Warning",
    phase1: "Phase 1", phase2: "Phase 2", phase3: "Phase 3", phase4: "Phase 4", phase5: "Phase 5",
    telemetryTitle: "Telemetry Diagnostics & Environment Monitor",
    weatherIntelTitle: "Weather Intelligence & Climate Risk Analysis",
    fertilizerOptTitle: "Precision Fertilizer Optimization",
    subsidySectionLabel: "Subsidy Scheme",
    profitabilityTitle: "Profitability Projection",
    advisoryEngineTitle: "Agricultural Advisory Intelligence Engine",
    priorityAlertsTitle: "Agri-Intelligence Priority Alerts",
    agronomicConfidenceLabel: "Agronomic Confidence",
    top3CropsTitle: "🌾 Top 3 Crop Recommendations (Click to Compare Details)",
    agronomicSuitabilityLabel: "Agronomic Suitability",
    decisionEngineScoreLabel: "Decision Engine Score",
    npkDeficitLabel: "NPK Deficit", scoreLabel: "Score", riskLevelLabel: "Risk Level",
    agroClimateScoreLabel: "Agro-Climate Score",
    overallClimateRiskLabel: "Overall Climate Risk",
    cropClimateMatchLabel: "Crop\u2013Climate Match",
    weatherDiagnosticsLabel: "\u{1F326}\uFE0F Weather Diagnostics",
    fieldActionProtocolLabel: "\u2705 Field Action Protocol",
    climateRadarFitLabel: "Climate Radar Fit",
    soilMicronutrientsLabel: "Soil Micronutrients",
    climateMatchLabel: "Climate Match", weatherScoreLabel: "Weather Score", climateRiskLabel: "Climate Risk",
    droughtRiskLabel: "Drought Risk", floodRiskLabel: "Flood Risk",
    heatStressLabel: "Heat Stress", coldStressLabel: "Cold Stress",
    fungalRiskLabel: "Fungal Risk", pestProbabilityLabel: "Pest Probability",
    deficiencyDetectedLabel: "Deficiency Detected", optimalLevelsLabel: "Optimal Levels",
    correctionRequiredLabel: "Correction Required", optimalNeutralZoneLabel: "Optimal Neutral Zone",
    recommendedLabel: "Recommended", nicVerifiedModel: "NIC Verified Model",
    pSourceOptLabel: "P-Source Cost Optimization",
    nutrientEfficiencyLabel: "Nutrient Efficiency & Leaching Risks",
    expectedNUptakeLabel: "Expected N-Uptake", leachingRiskLabel: "Leaching Loss Risk",
    volatilizationRiskLabel: "Volatilization Risk", ureaSplitLabel: "Urea Split Application",
    micronutrientTitle: "\u{1F9EA} Micronutrient Precision Prescriptions",
    precisionScheduleTitle: "\uD83D\uDCC5 DAS-Anchored Precision Split Application Schedule",
    breakEvenTitle: "Break-Even Analysis", profitStabilityTitle: "Profit Stability Score",
    economicVolatilityTitle: "Economic Volatility Index", costBreakdownTitle: "Cost Breakdown",
    resolvedPriceLabel: "Resolved Price", riskAdjustedRoiLabel: "Risk-Adjusted ROI",
    mspFloorActiveLabel: "\u2713 MSP Floor Active", marketPriceShortLabel: "Market Price",
    yieldBreakEvenLabel: "Yield to Break-Even", priceBreakEvenLabel: "Price to Break-Even",
    soilIntelTab: "Soil Intelligence", weatherRadarTab: "Weather Radar",
    climateIntelTab: "Climate Intel", cropAdvisoryTab: "Crop Advisory",
    nutrientBalanceTab: "Nutrient Balance", irrigationPlannerTab: "Irrigation Planner",
    economicRiskTab: "Economic Risk", hazardAlertsTab: "Hazard Alerts",
    sustainabilityTab: "Sustainability", 
    sowingIntelTab: "Sowing Intelligence",
    marketIntelTab: "Market Intelligence",
    marketScoreLabel: "Market Score",
    economicStabilityLabel: "Economic Stability",
    priceCategoryLabel: "Price Category",
    marketRiskLabel: "Market Risk",
    mspSupportLabel: "Govt MSP Support",
    sowingStatusLabel: "Sowing Status",
    sowingWindowLabel: "Sowing Window",
    monsoonStatusLabel: "Monsoon Suitability",
    delayedSowingRiskLabel: "Delayed Sowing Risk",
    earlySowingRiskLabel: "Early Sowing Risk",
    establishmentScoreLabel: "Crop Establishment Score",
    sowingConfidenceLabel: "Sowing Confidence",
    sowingRiskScoreLabel: "Sowing Risk Score",
    climateSuitabilityLabel: "Climate Suitability",
    allParamsStableTitle: "All parameters stable",
    recalibrateInputs: "Recalibrate Inputs", runNewQuery: "Run New Query",
    printSoilCard: "Print Soil Card",
  },
  hi: {
    appName: "गदग फसल सलाहकार",
    heroTitle: "स्वस्थ मिट्टी और बेहतर",
    heroTitleGreen: "पैदावार",
    heroTitleAnd: "के लिए",
    heroTitleSecond: "विशेषज्ञ सलाह।",
    heroSubtitle: "आपका स्थानीय कृषि साथी। गदग की अनूठी मिट्टी के प्रकारों, फसलों और मौसमों के लिए विशेष रूप से तैयार की गई व्यक्तिगत उर्वरक सिफारिशें प्राप्त करें।",
    madeForDistrict: "गदग जिले के लिए विशेष",
    ctaStart: "मुफ्त मृदा कार्ड प्राप्त करें",
    navHome: "होम",
    navDashboard: "डैशबोर्ड",
    navAdvice: "सलाह लें",
    featuresTitle: "सतत कृषि के लिए निर्मित",
    feature1Title: "मिट्टी रसायन विश्लेषण",
    feature1Desc: "मिट्टी में नाइट्रोजन, फास्फोरस और पोटेशियम (NPK) के स्तर को संतुलित करें और खाद प्रबंधन करें।",
    feature2Title: "एआई फसल उपयुक्तता",
    feature2Desc: "मौसम, मिट्टी के प्रकार और वर्षा के अनुसार सर्वोत्तम फसल का चयन करें जो सबसे अधिक लाभदायक हो।",
    feature3Title: "मुनाफा पूर्वानुमान",
    feature3Desc: "बुआई से पहले निवेश लागत, अनुमानित राजस्व और शुद्ध मुनाफे और प्रतिफल (ROI) का विश्लेषण करें।",
    recentTitle: "हाल के विश्लेषण",
    formTitle: "मिट्टी और पर्यावरणीय मापदंड",
    formSubtitle: "सर्वोत्तम कृषि रणनीति प्राप्त करने के लिए अपनी जानकारी दर्ज करें।",
    N: "नाइट्रोजन (N)",
    P: "फास्फोरस (P)",
    K: "पोटेशियम (K)",
    pH: "मिट्टी का pH",
    rainfall: "वार्षिक वर्षा (मिमी)",
    season: "मौसम",
    soilType: "मिट्टी का प्रकार",
    acreage: "कुल भूमि आकार (एकड़)",
    buttonAnalyze: "अनुशंसा की गणना करें",
    resultsTitle: "कृषि विश्लेषण परिणाम",
    resultsSubtitle: "अनुकूलतम फसल चयन और व्यक्तिगत कृषि सलाह।",
    systemRisk: "सिस्टम जोखिम स्तर",
    phStatus: "pH पर्यावरण स्थिति",
    baseDeficit: "मूल पोषक तत्व कमी",
    advisoryTitle: "एआई स्मार्ट सलाह",
    dosageTitle: "आवश्यक खुराक",
    timingTitle: "समय प्रोटोकॉल",
    expectedProfit: "कुल अपेक्षित लाभ",
    totalInvestment: "कुल निवेश",
    totalRevenue: "कुल राजस्व",
    roiTitle: "एआई आरओआई भविष्यवाणी",
    strategyTitle: "उत्पन्न कृषि रणनीति",
    recommendedCropLabel: "अनुशंसित फसल",
    confidenceLabel: "मैच का विश्वास",
    suitabilityLabel: "उपयुक्तता टैग",
    deptName: "कृषि विभाग",
    govName: "कर्नाटक सरकार",
    nicCertified: "एनआईसी और मृदा स्वास्थ्य योजना प्रमाणित",
    bulletinTicker: "मृदा स्वास्थ्य दिवस 2026: मुफ्त एनपीके परीक्षण के लिए अपने निकटतम होबली प्रयोगशाला पर जाएं   |   रबी बीजों के लिए सब्सिडी कृषि केंद्र पर उपलब्ध   |   आईएमडी मानसून चेतावनी: गदग और शिराहट्टी में मध्यम बारिश की संभावना",
    registeredFarmers: "पंजीकृत किसान",
    soilCardsDistributed: "वितरित मृदा कार्ड",
    hobliLabs: "सक्रिय होबली प्रयोगशालाएं",
    subsidyDisbursed: "वितरित सब्सिडी",
    shcTitle: "मृदा स्वास्थ्य कार्ड",
    shcGovIndia: "कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार",
    savingsCalculatorTitle: "उर्वरक सब्सिडी बचत",
    subsidySavings: "कुल सरकारी सब्सिडी बचत",
    subsidizedPrice: "सब्सिडी वाली लागत",
    marketPriceLabel: "बाजार लागत (सब्सिडी के बिना)",
    bagsNeeded: "आवश्यक बोरियाँ (50 किग्रा)",
    activeAlert: "सक्रिय आईएमडी मौसम चेतावनी",
    phase1: "चरण 1", phase2: "चरण 2", phase3: "चरण 3", phase4: "चरण 4", phase5: "चरण 5",
    telemetryTitle: "टेलीमेट्री डायग्नोस्टिक्स और पर्यावरण मॉनिटर",
    weatherIntelTitle: "मौसम बुद्धिमत्ता और जलवायु जोखिम विश्लेषण",
    fertilizerOptTitle: "सटीक उर्वरक अनुकूलन",
    subsidySectionLabel: "सब्सिडी योजना",
    profitabilityTitle: "लाभप्रदता अनुमान",
    advisoryEngineTitle: "कृषि सलाहकार बुद्धिमत्ता इंजन",
    priorityAlertsTitle: "कृषि-बुद्धिमत्ता प्राथमिकता अलर्ट",
    agronomicConfidenceLabel: "कृषि विश्वास",
    top3CropsTitle: "🌾 शीर्ष 3 फसल अनुशंसाएं (विवरण के लिए क्लिक करें)",
    agronomicSuitabilityLabel: "कृषि उपयुक्तता",
    decisionEngineScoreLabel: "निर्णय इंजन स्कोर",
    npkDeficitLabel: "NPK कमी", scoreLabel: "स्कोर", riskLevelLabel: "जोखिम स्तर",
    agroClimateScoreLabel: "कृषि-जलवायु स्कोर",
    overallClimateRiskLabel: "समग्र जलवायु जोखिम",
    cropClimateMatchLabel: "फसल\u2013जलवायु मिलान",
    weatherDiagnosticsLabel: "🌦️ मौसम डायग्नोस्टिक्स",
    fieldActionProtocolLabel: "✅ क्षेत्र कार्य प्रोटोकॉल",
    climateRadarFitLabel: "जलवायु रडार फिट",
    soilMicronutrientsLabel: "मिट्टी सूक्ष्म पोषक तत्व",
    climateMatchLabel: "जलवायु मिलान", weatherScoreLabel: "मौसम स्कोर", climateRiskLabel: "जलवायु जोखिम",
    droughtRiskLabel: "सूखे का जोखिम", floodRiskLabel: "बाढ़ का जोखिम",
    heatStressLabel: "गर्मी का तनाव", coldStressLabel: "ठंड का तनाव",
    fungalRiskLabel: "फंगल जोखिम", pestProbabilityLabel: "कीट संभावना",
    deficiencyDetectedLabel: "कमी पाई गई", optimalLevelsLabel: "अनुकूलतम स्तर",
    correctionRequiredLabel: "सुधार आवश्यक", optimalNeutralZoneLabel: "अनुकूलतम तटस्थ क्षेत्र",
    recommendedLabel: "अनुशंसित", nicVerifiedModel: "एनआईसी सत्यापित मॉडल",
    pSourceOptLabel: "फास्फोरस स्रोत लागत अनुकूलन",
    nutrientEfficiencyLabel: "पोषक तत्व दक्षता और रिसाव जोखिम",
    expectedNUptakeLabel: "अपेक्षित N-उपयोग", leachingRiskLabel: "रिसाव हानि जोखिम",
    volatilizationRiskLabel: "वाष्पीकरण जोखिम", ureaSplitLabel: "यूरिया विभाजित अनुप्रयोग",
    micronutrientTitle: "🧪 सूक्ष्म पोषक तत्व सटीक नुस्खे",
    precisionScheduleTitle: "📅 DAS-आधारित सटीक विभाजित अनुप्रयोग अनुसूची",
    breakEvenTitle: "ब्रेक-ईवन विश्लेषण", profitStabilityTitle: "लाभ स्थिरता स्कोर",
    economicVolatilityTitle: "आर्थिक अस्थिरता सूचकांक", costBreakdownTitle: "लागत विभाजन",
    resolvedPriceLabel: "हल की गई कीमत", riskAdjustedRoiLabel: "जोखिम-समायोजित ROI",
    mspFloorActiveLabel: "✓ MSP न्यूनतम सक्रिय", marketPriceShortLabel: "बाजार मूल्य",
    yieldBreakEvenLabel: "ब्रेक-ईवन के लिए उपज", priceBreakEvenLabel: "ब्रेक-ईवन के लिए मूल्य",
    soilIntelTab: "मिट्टी बुद्धिमत्ता", weatherRadarTab: "मौसम रडार",
    climateIntelTab: "जलवायु Intel", cropAdvisoryTab: "फसल सलाह",
    nutrientBalanceTab: "पोषक संतुलन", irrigationPlannerTab: "सिंचाई योजनाकार",
    economicRiskTab: "आर्थिक जोखिम", hazardAlertsTab: "खतरे की चेतावनी",
    sustainabilityTab: "स्थिरता", 
    sowingIntelTab: "बुआई बुद्धिमत्ता",
    marketIntelTab: "बाजार बुद्धिमत्ता",
    marketScoreLabel: "बाजार स्कोर",
    economicStabilityLabel: "आर्थिक स्थिरता",
    priceCategoryLabel: "मूल्य श्रेणी",
    marketRiskLabel: "बाजार जोखिम",
    mspSupportLabel: "सरकारी MSP समर्थन",
    sowingStatusLabel: "बुआई की स्थिति",
    sowingWindowLabel: "बुआई की अवधि",
    monsoonStatusLabel: "मानसून की स्थिति",
    delayedSowingRiskLabel: "देरी से बुआई का जोखिम",
    earlySowingRiskLabel: "जल्दी बुआई का जोखिम",
    establishmentScoreLabel: "फसल स्थापना स्कोर",
    sowingConfidenceLabel: "बुआई का आत्मविश्वास",
    sowingRiskScoreLabel: "बुआई का जोखिम स्कोर",
    climateSuitabilityLabel: "जलवायु उपयुक्तता",
    allParamsStableTitle: "सभी मापदंड स्थिर",
    recalibrateInputs: "इनपुट पुनः कैलिब्रेट करें", runNewQuery: "नई क्वेरी चलाएं",
    printSoilCard: "मृदा स्वास्थ्य कार्ड प्रिंट करें",
  },
  kn: {
    appName: "ಗದಗ ಬೆಳೆ ಸಲಹೆಗಾರ",
    heroTitle: "ಆರೋಗ್ಯಕರ ಮಣ್ಣು ಮತ್ತು ಉತ್ತಮ",
    heroTitleGreen: "ಇಳುವರಿಗಾಗಿ",
    heroTitleAnd: "ಪರಿಣಿತ",
    heroTitleSecond: "ಸಲಹೆ.",
    heroSubtitle: "ನಿಮ್ಮ ಸ್ಥಳೀಯ ಕೃಷಿ ಸಂಗಾತಿ. ಗದಗದ ವಿಶಿಷ್ಟ ಮಣ್ಣಿನ ಪ್ರಕಾರಗಳು, ಬೆಳೆಗಳು ಮತ್ತು ಋತುಗಳಿಗೆ ನಿರ್ದಿಷ್ಟವಾಗಿ ಹೊಂದಿಸಲಾದ ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ ರಸಗೊಬ್ಬರ ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಿರಿ.",
    madeForDistrict: "ಗದಗ ಜಿಲ್ಲೆಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ",
    ctaStart: "ಉಚಿತ ಮಣ್ಣಿನ ಕಾರ್ಡ್ ಪಡೆಯಿರಿ",
    navHome: "ಮುಖಪುಟ",
    navDashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    navAdvice: "ಸಲಹೆ ಪಡೆಯಿರಿ",
    featuresTitle: "ಸುಸ್ಥಿರ ಕೃಷಿಗಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ",
    feature1Title: "ಮಣ್ಣಿನ ರಸಾಯನಶಾಸ್ತ್ರ ವಿಶ್ಲೇಷಣೆ",
    feature1Desc: "ಕೊರತೆಗಳನ್ನು ಸರಿಪಡಿಸಲು ಮತ್ತು ರಸಗೊಬ್ಬರ ವಿತರಣೆಯನ್ನು ಅತ್ಯುತ್ತಮಗೊಳಿಸಲು N-P-K ಮಟ್ಟವನ್ನು ಮಾಪನ ಮಾಡಿ.",
    feature2Title: "AI ಬೆಳೆ ಸೂಕ್ತತೆ",
    feature2Desc: "ಸ್ಥಳೀಯ ಮಳೆ, ಹವಾಮಾನ ಮತ್ತು ಮಣ್ಣಿನ ಗುಣಲಕ್ಷಣಗಳಿಗೆ ಹೆಚ್ಚು ಲಾಭದಾಯಕ ಬೆಳೆಯನ್ನು ಸುಧಾರಿತ ಕ್ರಮಾವಳಿಗಳು ಹೊಂದಿಸುತ್ತವೆ.",
    feature3Title: "ಲಾಭದಾಯಕತೆಯ ಮುನ್ಸೂಚನೆ",
    feature3Desc: "ನಾಟಿ ಮಾಡುವ ಮೊದಲು ಹೂಡಿಕೆ ವೆಚ್ಚಗಳು, ಆದಾಯದ ಮೂಲಗಳು ಮತ್ತು ನಿರೀಕ್ಷಿತ ಲಾಭವನ್ನು ನಿಖರವಾಗಿ ಯೋಜಿಸಿ.",
    recentTitle: "ಇತ್ತೀಚಿನ ವಿಶ್ಲೇಷಣೆ ಪ್ರಶ್ನೆಗಳು",
    formTitle: "ಮಣ್ಣು ಮತ್ತು ಪರಿಸರ ನಿಯತಾಂಕಗಳು",
    formSubtitle: "ಅತ್ಯುತ್ತಮ ಕೃಷಿ ಕಾರ್ಯತಂತ್ರವನ್ನು ಲೆಕ್ಕಹಾಕಲು ನಿಮ್ಮ ಟೆಲಿಮೆಟ್ರಿ ಡೇಟಾವನ್ನು ಒದಗಿಸಿ.",
    N: "ಸಾರಜನಕ (N)",
    P: "ರಂಜಕ (P)",
    K: "ಪೊಟ್ಯಾಸಿಯಮ್ (K)",
    pH: "ಮಣ್ಣಿನ pH",
    rainfall: "ವಾರ್ಷಿಕ ಮಳೆ (ಮಿಮೀ)",
    season: "ಋತು",
    soilType: "ಮಣ್ಣಿನ ಪ್ರಕಾರ",
    acreage: "ಒಟ್ಟು ಜಮೀನು ಗಾತ್ರ (ಎಕರೆ)",
    buttonAnalyze: "ಶಿಫಾರಸುಗಳನ್ನು ಲೆಕ್ಕಹಾಕಿ",
    resultsTitle: "ಕೃಷಿ ವಿಶ್ಲೇಷಣೆ ಫಲಿತಾಂಶಗಳು",
    resultsSubtitle: "ಅತ್ಯುತ್ತಮ ಬೆಳೆ ಆಯ್ಕೆ ಮತ್ತು ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ ಕೃಷಿ ಸಲಹೆ.",
    systemRisk: "ವ್ಯವಸ್ಥೆಯ ಅಪಾಯದ ಮಟ್ಟ",
    phStatus: "pH ಪರಿಸರ ಸ್ಥಿತಿ",
    baseDeficit: "ಮೂಲ ಪೋಷಕಾಂಶಗಳ ಕೊರತೆ",
    advisoryTitle: "AI ಸ್ಮಾರ್ಟ್ ಸಲಹೆಗಾರ",
    dosageTitle: "ಅಗತ್ಯವಿರುವ ಪ್ರಮಾಣ",
    timingTitle: "ಸಮಯ ಪ್ರೋಟೋಕಾಲ್",
    expectedProfit: "ಒಟ್ಟು ನಿರೀಕ್ಷಿತ ಲಾಭ",
    totalInvestment: "ಒಟ್ಟು ಹೂಡಿಕೆ",
    totalRevenue: "ಒಟ್ಟು ಆದಾಯ",
    roiTitle: "AI ROI ಮುನ್ಸೂಚನೆ",
    strategyTitle: "ರಚಿಸಲಾದ ಕೃಷಿ ಕಾರ್ಯತಂತ್ರ",
    recommendedCropLabel: "ಶಿಫಾರಸು ಮಾಡಲಾದ ಬೆಳೆ",
    confidenceLabel: "ಹೊಂದಾಣಿಕೆಯ ವಿಶ್ವಾಸಾರ್ಹತೆ",
    suitabilityLabel: "ಸೂಕ್ತತೆಯ ಟ್ಯಾಗ್",
    deptName: "ಕೃಷಿ ಇಲಾಖೆ",
    govName: "ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    nicCertified: "ಎನ್‌ಐಸಿ ಮತ್ತು ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಯೋಜನೆ ಪ್ರಮಾಣೀಕೃತ",
    bulletinTicker: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ದಿನ 2026: ಉಚಿತ NPK ಪರೀಕ್ಷೆಗಾಗಿ ನಿಮ್ಮ ಹತ್ತಿರದ ಹೋಬಳಿ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ   |   ರಬಿ ಬಿತ್ತನೆ ಬೀಜಗಳ ಸಹಾಯಧನ ಕೃಷಿ ಕೇಂದ್ರದಲ್ಲಿ ಲಭ್ಯ   |   IMD ಮುಂಗಾರು ಮುನ್ನೆಚ್ಚರಿಕೆ: ಗದಗ ಮತ್ತು ಶಿರಹಟ್ಟಿಯಲ್ಲಿ ಮಧ್ಯಮ ಮಳೆ ನಿರೀಕ್ಷೆ",
    registeredFarmers: "ನೋಂದಾಯಿತ ರೈತರು",
    soilCardsDistributed: "ವಿತರಿಸಿದ ಮಣ್ಣಿನ ಕಾರ್ಡ್",
    hobliLabs: "ಸಕ್ರಿಯ ಹೋಬಳಿ ಪ್ರಯೋಗಾಲಯ",
    subsidyDisbursed: "ವಿತರಿಸಲಾದ ಸಹಾಯಧನ",
    shcTitle: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್",
    shcGovIndia: "ಕೃಷಿ ಮತ್ತು ರೈತರ ಕಲ್ಯಾಣ ಸಚಿವಾಲಯ, ಭಾರತ ಸರ್ಕಾರ",
    savingsCalculatorTitle: "ರಸಗೊಬ್ಬರ ಸಹಾಯಧನ ಉಳಿತಾಯ",
    subsidySavings: "ಒಟ್ಟು ಸರ್ಕಾರಿ ಸಹಾಯಧನ ಉಳಿತಾಯ",
    subsidizedPrice: "ರಿಯಾಯಿತಿ ದರದ ವೆಚ್ಚ",
    marketPriceLabel: "ಮಾರುಕಟ್ಟೆ ವೆಚ್ಚ (ಸಹಾಯಧನ ರಹಿತ)",
    bagsNeeded: "ಅಗತ್ಯ ಚೀಲಗಳು (50 ಕೆಜಿ)",
    activeAlert: "ಸಕ್ರಿಯ IMD ಹವಾಮಾನ ಮುನ್ನೆಚ್ಚರಿಕೆ",
    phase1: "ಹಂತ 1", phase2: "ಹಂತ 2", phase3: "ಹಂತ 3", phase4: "ಹಂತ 4", phase5: "ಹಂತ 5",
    telemetryTitle: "ಟೆಲಿಮೆಟ್ರಿ ರೋಗನಿರ್ಣಯ ಮತ್ತು ಪರಿಸರ ಮೇಲ್ವಿಚಾರಕ",
    weatherIntelTitle: "ಹವಾಮಾನ ಬುದ್ಧಿಮತ್ತೆ ಮತ್ತು ಹವಾಮಾನ ಅಪಾಯ ವಿಶ್ಲೇಷಣೆ",
    fertilizerOptTitle: "ನಿಖರ ರಸಗೊಬ್ಬರ ಅತ್ಯುತ್ತಮಗೊಳಿಸುವಿಕೆ",
    subsidySectionLabel: "ಸಹಾಯಧನ ಯೋಜನೆ",
    profitabilityTitle: "ಲಾಭದಾಯಕತೆಯ ಯೋಜನೆ",
    advisoryEngineTitle: "ಕೃಷಿ ಸಲಹಾ ಬುದ್ಧಿಮತ್ತೆ ಎಂಜಿನ್",
    priorityAlertsTitle: "ಕೃಷಿ-ಬುದ್ಧಿಮತ್ತೆ ಆದ್ಯತಾ ಎಚ್ಚರಿಕೆಗಳು",
    agronomicConfidenceLabel: "ಕೃಷಿ ವಿಶ್ವಾಸಾರ್ಹತೆ",
    top3CropsTitle: "🌾 ಉತ್ತಮ 3 ಬೆಳೆ ಶಿಫಾರಸುಗಳು (ವಿವರ ತುಲನೆಗೆ ಕ್ಲಿಕ್ ಮಾಡಿ)",
    agronomicSuitabilityLabel: "ಕೃಷಿ ಸೂಕ್ತತೆ",
    decisionEngineScoreLabel: "ನಿರ್ಣಯ ಎಂಜಿನ್ ಸ್ಕೋರ್",
    npkDeficitLabel: "NPK ಕೊರತೆ", scoreLabel: "ಸ್ಕೋರ್", riskLevelLabel: "ಅಪಾಯ ಮಟ್ಟ",
    agroClimateScoreLabel: "ಕೃಷಿ-ಹವಾಮಾನ ಸ್ಕೋರ್",
    overallClimateRiskLabel: "ಒಟ್ಟಾರೆ ಹವಾಮಾನ ಅಪಾಯ",
    cropClimateMatchLabel: "ಬೆಳೆ\u2013ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ",
    weatherDiagnosticsLabel: "🌦️ ಹವಾಮಾನ ರೋಗನಿರ್ಣಯ",
    fieldActionProtocolLabel: "✅ ಹೊಲ ಕಾರ್ಯ ಪ್ರೋಟೋಕಾಲ್",
    climateRadarFitLabel: "ಹವಾಮಾನ ರಾಡಾರ್ ಹೊಂದಾಣಿಕೆ",
    soilMicronutrientsLabel: "ಮಣ್ಣಿನ ಲಘು ಪೋಷಕಾಂಶಗಳು",
    climateMatchLabel: "ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ", weatherScoreLabel: "ಹವಾಮಾನ ಸ್ಕೋರ್", climateRiskLabel: "ಹವಾಮಾನ ಅಪಾಯ",
    droughtRiskLabel: "ಬರಗಾಲ ಅಪಾಯ", floodRiskLabel: "ಪ್ರವಾಹ ಅಪಾಯ",
    heatStressLabel: "ಬಿಸಿಲಿನ ಒತ್ತಡ", coldStressLabel: "ಚಳಿಯ ಒತ್ತಡ",
    fungalRiskLabel: "ಶಿಲೀಂಧ್ರ ಅಪಾಯ", pestProbabilityLabel: "ಕೀಟ ಸಂಭಾವ್ಯತೆ",
    deficiencyDetectedLabel: "ಕೊರತೆ ಕಂಡುಬಂದಿದೆ", optimalLevelsLabel: "ಅತ್ಯುತ್ತಮ ಮಟ್ಟಗಳು",
    correctionRequiredLabel: "ಸುಧಾರಣೆ ಅಗತ್ಯ", optimalNeutralZoneLabel: "ಅತ್ಯುತ್ತಮ ತಟಸ್ಥ ವಲಯ",
    recommendedLabel: "ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ", nicVerifiedModel: "ಎನ್‌ಐಸಿ ಪರಿಶೀಲಿತ ಮಾದರಿ",
    pSourceOptLabel: "ರಂಜಕ ಮೂಲ ವೆಚ್ಚ ಅತ್ಯುತ್ತಮಗೊಳಿಸುವಿಕೆ",
    nutrientEfficiencyLabel: "ಪೋಷಕಾಂಶ ದಕ್ಷತೆ ಮತ್ತು ಸೋರಿಕೆ ಅಪಾಯ",
    expectedNUptakeLabel: "ನಿರೀಕ್ಷಿತ N-ಬಳಕೆ", leachingRiskLabel: "ಸೋರಿಕೆ ನಷ್ಟ ಅಪಾಯ",
    volatilizationRiskLabel: "ಆವಿಯಾಗುವ ಅಪಾಯ", ureaSplitLabel: "ಯೂರಿಯಾ ವಿಭಜಿತ ಅನ್ವಯ",
    micronutrientTitle: "🧪 ಲಘು ಪೋಷಕಾಂಶ ನಿಖರ ನುಸ್ಕೆಗಳು",
    precisionScheduleTitle: "📅 DAS-ಆಧಾರಿತ ನಿಖರ ವಿಭಜಿತ ಅನ್ವಯ ವೇಳಾಪಟ್ಟಿ",
    breakEvenTitle: "ಲಾಭ-ನಷ್ಟ ವಿಶ್ಲೇಷಣೆ", profitStabilityTitle: "ಲಾಭ ಸ್ಥಿರತೆ ಸ್ಕೋರ್",
    economicVolatilityTitle: "ಆರ್ಥಿಕ ಅಸ್ಥಿರತೆ ಸೂಚ್ಯಂಕ", costBreakdownTitle: "ವೆಚ್ಚ ವಿಭಜನೆ",
    resolvedPriceLabel: "ನಿಗದಿಪಡಿಸಿದ ಬೆಲೆ", riskAdjustedRoiLabel: "ಅಪಾಯ-ಸರಿಹೊಂದಿಸಿದ ROI",
    mspFloorActiveLabel: "✓ MSP ಮಹಡಿ ಬೆಲೆ ಸಕ್ರಿಯ", marketPriceShortLabel: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ",
    yieldBreakEvenLabel: "ಲಾಭ-ನಷ್ಟಕ್ಕೆ ಇಳುವರಿ", priceBreakEvenLabel: "ಲಾಭ-ನಷ್ಟಕ್ಕೆ ಬೆಲೆ",
    soilIntelTab: "ಮಣ್ಣಿನ ಬುದ್ಧಿಮತ್ತೆ", weatherRadarTab: "ಹವಾಮಾನ ರಾಡಾರ್",
    climateIntelTab: "ಹವಾಮಾನ ಮಾಹಿತಿ", cropAdvisoryTab: "ಬೆಳೆ ಸಲಹೆ",
    nutrientBalanceTab: "ಪೋಷಕಾಂಶ ಸಮತೋಲನ", irrigationPlannerTab: "ನೀರಾವರಿ ಯೋಜನಾಕಾರ",
    economicRiskTab: "ಆರ್ಥಿಕ ಅಪಾಯ", hazardAlertsTab: "ಅಪಾಯ ಎಚ್ಚರಿಕೆಗಳು",
    sustainabilityTab: "ಸ್ಥಿರತೆ", 
    sowingIntelTab: "ಬಿತ್ತನೆ ಬುದ್ಧಿಮತ್ತೆ",
    marketIntelTab: "ಮಾರುಕಟ್ಟೆ ಬುದ್ಧಿಮತ್ತೆ",
    marketScoreLabel: "ಮಾರುಕಟ್ಟೆ ಸ್ಕೋರ್",
    economicStabilityLabel: "ಆರ್ಥಿಕ ಸ್ಥಿರತೆ",
    priceCategoryLabel: "ಬೆಲೆ ವರ್ಗ",
    marketRiskLabel: "ಮಾರುಕಟ್ಟೆ ಅಪಾಯ",
    mspSupportLabel: "ಸರ್ಕಾರಿ MSP ಬೆಂಬಲ",
    sowingStatusLabel: "ಬಿತ್ತನೆ ಸ್ಥಿತಿ",
    sowingWindowLabel: "ಬಿತ್ತನೆ ಅವಧಿ",
    monsoonStatusLabel: "ಮುಂಗಾರು ಸ್ಥಿತಿ",
    delayedSowingRiskLabel: "ವಿಳಂಬ ಬಿತ್ತನೆ ಅಪಾಯ",
    earlySowingRiskLabel: "ಶೀಘ್ರ ಬಿತ್ತನೆ ಅಪಾಯ",
    establishmentScoreLabel: "ಬಿತ್ತನೆ ಸ್ಥಾಪನಾ ಸ್ಕೋರ್",
    sowingConfidenceLabel: "ಬಿತ್ತನೆ ವಿಶ್ವಾಸಾರ್ಹತೆ",
    sowingRiskScoreLabel: "ಬಿತ್ತನೆ ಅಪಾಯದ ಸ್ಕೋರ್",
    climateSuitabilityLabel: "ಹವಾಮಾನ ಸೂಕ್ತತೆ",
    allParamsStableTitle: "ಎಲ್ಲಾ ನಿಯತಾಂಕಗಳು ಸ್ಥಿರ",
    recalibrateInputs: "ಒಳಹರಿವು ಮರು-ಮಾಪನ ಮಾಡಿ", runNewQuery: "ಹೊಸ ಪ್ರಶ್ನೆ ಚಲಾಯಿಸಿ",
    printSoilCard: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಪ್ರಿಂಟ್ ಮಾಡಿ",
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof Translations) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('farm_lang');
    return (saved === 'hi' || saved === 'en' || saved === 'kn') ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('farm_lang', lang);
  };

  const t = (key: keyof Translations): string => {
    return translations[language][key] || translations['en'][key] || String(key);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
