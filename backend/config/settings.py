# Configuration and Translation Dictionaries
# Language Support: English (en), Hindi (hi), Kannada (kn)

LANG_DICTS = {
    'en': {
        # Prompts
        'enter_n': "Enter Nitrogen (N) level (kg/ha): ",
        'enter_p': "Enter Phosphorus (P) level (kg/ha): ",
        'enter_k': "Enter Potassium (K) level (kg/ha): ",
        'enter_ph': "Enter Soil pH (0-14): ",
        'enter_rainfall': "Enter Annual Rainfall (mm/year, e.g. 800): ",
        'enter_season': "Enter Season (kharif/rabi/annual): ",
        'enter_soil_type': "Enter Soil Type (black/loamy/red/sandy/clayey): ",
        'enter_acres': "Enter Farm Size (in Acres): ",
        'invalid_input': "\n[ERROR] Invalid input. Please type numbers only!",
        'analyzing': "\n--- ANALYZING SOIL DATA... ---",
        
        # Modules
        'title_crop': "====== MODULE 1: CROP RECOMMENDATION ======",
        'recommended_crop': "Top Recommended Crop: ",
        'confidence': "Confidence: ",
        'suitability_score': "Suitability Score: ",
        'suitability': "Suitability: ",
        'risk': "Risk: ",
        'alt_crops': "\nAlternative Crops:",
        'summary': "\nSummary:",
        'advisory': "\nAdvisory:",
        
        'title_fert': "====== MODULE 2: FERTILIZER OPTIMIZER ======",
        'severity': "Severity Level: ",
        'fert_plan': "Fertilizer Plan:",
        'reason': "Reason:",
        'timing': "Timing Advice:",
        
        'title_profit': "\n====== MODULE 3: PROFIT ESTIMATION ======",
        'farm_size': "Farm Size: ",
        'crop_label': "Crop: ",
        'cost_breakdown': "[COST BREAKDOWN]",
        'base_cost': "- Base Cultivation Cost: Rs. ",
        'fert_cost': "- Fertilizer Cost: Rs. ",
        'urea_cost': "    * Urea: Rs. ",
        'dap_cost': "    * DAP: Rs. ",
        'mop_cost': "    * MOP: Rs. ",
        'total_cost': "- Total Estimated Cost: Rs. ",
        
        'rev_analysis': "[REVENUE ANALYSIS]",
        'est_yield': "- Estimated Yield: ",
        'market_price': "- Market Price: Rs. ",
        'exp_revenue': "- Expected Revenue: Rs. ",
        
        'profit_summary': "[PROFIT SUMMARY]",
        'net_profit': "- Net Profit: Rs. ",
        'profit_acre': "- Profit per Acre: Rs. ",
        'roi_label': "- ROI: ",
        
        'smart_insight': "[SMART INSIGHT]",
        'strong_returns': "- This crop provides strong returns with moderate input cost.",
        'low_returns': "- This crop provides lower returns relative to the investment.",
        'low_risk_insight': "- Risk Level: {risk} -> Conditions are optimal for maximizing yield.",
        'high_risk_insight': "- Risk Level: {risk} -> Profit may vary due to soil/pH deviations requiring correction.",
        
        # Crop names
        'jowar': "Jowar", 'maize': "Maize", 'cotton': "Cotton", 'groundnut': "Groundnut",
        'bengal_gram': "Bengal Gram", 'sunflower': "Sunflower", 'bajra': "Bajra",
        'wheat': "Wheat", 'toor_dal': "Toor Dal", 'soybean': "Soybean",
        'rice': "Rice", 'sugarcane': "Sugarcane",

        # Values
        'Highly Suitable': "Highly Suitable", 'Moderately Suitable': "Moderately Suitable", 'Marginally Suitable': "Marginally Suitable",
        'Low Risk': "Low Risk", 'Medium Risk': "Medium Risk", 'High Risk': "High Risk",
        'Optimal': "Optimal", 'Mild Deficit': "Mild Deficit", 'Moderate Deficit': "Moderate Deficit", 'Severe Deficit': "Severe Deficit",
        'Highly Profitable': "Highly Profitable", 'Profitable': "Profitable", 'Moderate': "Moderate", 'Low Profit / Risky': "Low Profit / Risky",

        # Advisory
        'acidicSoil': "Soil is acidic -> Apply Lime before crop selection",
        'alkalineSoil': "Soil is alkaline -> Apply Gypsum",
        'lowN': "Nitrogen is low -> Prefer legumes like Groundnut",
        'lowP': "Phosphorus is low -> Use DAP fertilizer",
        'lowK': "Potassium is low -> Apply MOP fertilizer",
        'balancedSoil': "Soil is in balanced condition",

        # Soil Intelligence Advisory
        'lowNitrogenAdvice': "Apply nitrogen-rich fertilizers like Urea.",
        'lowPhosphorusAdvice': "Apply phosphorus fertilizers like DAP.",
        'lowPotassiumAdvice': "Apply potash fertilizers like MOP.",
        'lowOrganicCarbonAdvice': "Add compost or farmyard manure to improve soil organic carbon.",
        'zincDeficiencyAdvice': "Apply Zinc Sulphate (ZnSO4) to correct zinc deficiency.",
        'ironDeficiencyAdvice': "Apply Ferrous Sulphate to improve iron availability.",
        'manganeseDeficiencyAdvice': "Apply manganese-based micronutrient fertilizers.",
        'acidicSoilLimeAdvice': "Apply lime to reduce soil acidity.",
        'alkalineSoilGypsumAdvice': "Apply gypsum and organic matter to reduce alkalinity.",

        # pH Advisory
        'phHighlyAcidic': "Soil is highly acidic (pH {ph}). Recommendation: Apply Lime to neutralize soil before using fertilizers.",
        'phHighlyAlkaline': "Soil is highly alkaline (pH {ph}). Recommendation: Apply Gypsum or Sulfur to lower pH.",
        'phOptimal': "Soil pH ({ph}) is in the optimal range.",

        # Fertilizer plan reasons
        'lowPhosphorusReason': "Low Phosphorus (Deficit: {deficit} kg/ha). Supplying DAP which also provides {n_dap} kg/ha of physical Nitrogen.",
        'lowNitrogenReason': "Low Nitrogen (Remaining Effective Deficit after DAP: {deficit} kg/ha). Supplying Urea.",
        'nitrogenFullyCovered': "Nitrogen deficit ({deficit} kg/ha) is fully covered by the applied DAP.",
        'lowPhosphorusReasonDAP': "Low Phosphorus (Deficit: {deficit} kg/ha). Supplying DAP which also provides {n_dap} kg/ha of physical Nitrogen.",
        'lowPhosphorusReasonSSP': "Low Phosphorus (Deficit: {deficit} kg/ha). Supplying SSP (no additional Nitrogen contribution from SSP).",
        'lowNitrogenReasonAfterDAP': "Low Nitrogen (Remaining Effective Deficit after DAP: {deficit} kg/ha). Supplying Urea.",
        'lowNitrogenReasonAfterSSP': "Low Nitrogen (Deficit: {deficit} kg/ha — SSP provides no Nitrogen). Supplying Urea.",
        'nitrogenCoveredByDAP': "Nitrogen deficit ({deficit} kg/ha) is fully covered by the applied DAP.",
        'nitrogenCoveredBySSP': "Note: SSP provides no Nitrogen. Full Nitrogen deficit ({deficit} kg/ha) must be supplied via Urea.",
        'lowPotassiumReason': "Low Potassium (Deficit: {deficit} kg/ha). Supplying MOP.",
        'optimalNPK': "Soil N, P, K levels are within the optimal range for this crop.",

        # Warnings
        'highUreaWarning': "[WARNING] High Urea: Applying more than 100 kg/ha may burn seeds/roots.",
        'highMopWarning': "[WARNING] High MOP: Ensure adequate soil moisture during application.",

        # Timing
        'basalDose': "Apply entire {psource} and MOP as basal dose at the time of sowing.",
        'splitUreaHigh': "Split Urea into 3 doses to avoid plant burn: 1/3 at sowing, 1/3 at 30 days, 1/3 at 45 days.",
        'splitUreaNormal': "Split Urea into 2 doses: 50% at sowing and 50% at 30 days as top dressing.",
        'noTimingNeeded': "No specific timing advice needed.",

        # Summary
        'summary_template': "{crop} is recommended with {confidence}% confidence and a suitability score of {suitability_score}/10."
    },
    'hi': {
        # Prompts
        'enter_n': "नाइट्रोजन (N) का स्तर दर्ज करें (किग्रा/हेक्टेयर): ",
        'enter_p': "फास्फोरस (P) का स्तर दर्ज करें (किग्रा/हेक्टेयर): ",
        'enter_k': "पोटेशियम (K) का स्तर दर्ज करें (किग्रा/हेक्टेयर): ",
        'enter_ph': "मिट्टी का pH दर्ज करें (0-14): ",
        'enter_rainfall': "वार्षिक वर्षा दर्ज करें (मिमी/वर्ष, जैसे 800): ",
        'enter_season': "मौसम दर्ज करें (kharif/rabi/annual): ",
        'enter_soil_type': "मिट्टी का प्रकार दर्ज करें (black/loamy/red/sandy/clayey): ",
        'enter_acres': "खेत का आकार दर्ज करें (एकड़ में): ",
        'invalid_input': "\n[त्रुटि] अमान्य इनपुट। कृपया केवल संख्याएँ लिखें!",
        'analyzing': "\n--- मिट्टी के आंकड़ों का विश्लेषण किया जा रहा है... ---",
        
        # Modules
        'title_crop': "====== मॉड्यूल 1: फसल सिफारिश ======",
        'recommended_crop': "शीर्ष अनुशंसित फसल: ",
        'confidence': "विश्वास: ",
        'suitability_score': "उपयुक्तता स्कोर: ",
        'suitability': "उपयुक्तता: ",
        'risk': "जोखिम: ",
        'alt_crops': "\nवैकल्पिक फसलें:",
        'summary': "\nसारांश:",
        'advisory': "\nसलाह:",
        
        'title_fert': "====== मॉड्यूल 2: उर्वरक अनुकूलक ======",
        'severity': "गंभीरता स्तर: ",
        'fert_plan': "उर्वरक योजना:",
        'reason': "कारण:",
        'timing': "समय की सलाह:",
        
        'title_profit': "\n====== मॉड्यूल 3: लाभ अनुमान ======",
        'farm_size': "खेत का आकार: ",
        'crop_label': "फसल: ",
        'cost_breakdown': "[लागत विवरण]",
        'base_cost': "- मूल खेती की लागत: रुपये ",
        'fert_cost': "- उर्वरक लागत: रुपये ",
        'urea_cost': "    * यूरिया: रुपये ",
        'dap_cost': "    * डीएपी: रुपये ",
        'mop_cost': "    * एमओपी: रुपये ",
        'total_cost': "- कुल अनुमानित लागत: रुपये ",
        
        'rev_analysis': "[राजस्व विश्लेषण]",
        'est_yield': "- अनुमानित उपज: ",
        'market_price': "- बाजार मूल्य: रुपये ",
        'exp_revenue': "- अपेक्षित राजस्व: रुपये ",
        
        'profit_summary': "[लाभ सारांश]",
        'net_profit': "- शुद्ध लाभ: रुपये ",
        'profit_acre': "- प्रति एकड़ लाभ: रुपये ",
        'roi_label': "- निवेश पर प्रतिफल (ROI): ",
        
        'smart_insight': "[स्मार्ट अंतर्दृष्टि]",
        'strong_returns': "- यह फसल मध्यम इनपुट लागत के साथ मजबूत रिटर्न प्रदान करती है।",
        'low_returns': "- यह फसल निवेश की तुलना में कम रिटर्न प्रदान करती है।",
        'low_risk_insight': "- जोखिम स्तर: {risk} -> उपज को अधिकतम करने के लिए परिस्थितियां अनुकूलतम हैं।",
        'high_risk_insight': "- जोखिम स्तर: {risk} -> सुधार की आवश्यकता वाले मिट्टी/pH विचलन के कारण लाभ भिन्न हो सकता है।",
        
        # Crop names
        'jowar': "ज्वार", 'maize': "मक्का", 'cotton': "कपास", 'groundnut': "मूंगफली",
        'bengal_gram': "चना", 'sunflower': "सूरजमुखी", 'bajra': "बाजरा",
        'wheat': "गेहूं", 'toor_dal': "अरहर दाल", 'soybean': "सोयाबीन",
        'rice': "चावल", 'sugarcane': "गन्ना",

        # Values
        'Highly Suitable': "अत्यधिक उपयुक्त", 'Moderately Suitable': "मध्यम उपयुक्त", 'Marginally Suitable': "आंशिक रूप से उपयुक्त",
        'Low Risk': "कम जोखिम", 'Medium Risk': "मध्यम जोखिम", 'High Risk': "उच्च जोखिम",
        'Optimal': "अनुकूलतम", 'Mild Deficit': "कम कमी", 'Moderate Deficit': "मध्यम कमी", 'Severe Deficit': "गंभीर कमी",
        'Highly Profitable': "अत्यधिक लाभदायक", 'Profitable': "लाभदायक", 'Moderate': "सामान्य", 'Low Profit / Risky': "कम लाभ / जोखिम भरा",

        # Advisory
        'acidicSoil': "मिट्टी अम्लीय है -> फसल चयन से पहले चूना (Lime) डालें",
        'alkalineSoil': "मिट्टी क्षारीय है -> जिप्सम (Gypsum) डालें",
        'lowN': "नाइट्रोजन कम है -> मूंगफली जैसी फलियों वाली फसलों को प्राथमिकता दें",
        'lowP': "फास्फोरस कम है -> डीएपी (DAP) उर्वरक का उपयोग करें",
        'lowK': "पोटेशियम कम है -> एमओपी (MOP) उर्वरक का उपयोग करें",
        'balancedSoil': "मिट्टी संतुलित स्थिति में है",

        # Soil Intelligence Advisory
        'lowNitrogenAdvice': "नाइट्रोजन युक्त उर्वरक जैसे यूरिया डालें।",
        'lowPhosphorusAdvice': "फास्फोरस उर्वरक जैसे डीएपी (DAP) डालें।",
        'lowPotassiumAdvice': "पोटाश उर्वरक जैसे एमओपी (MOP) डालें।",
        'lowOrganicCarbonAdvice': "मिट्टी में जैविक कार्बन सुधारने के लिए कंपोस्ट या गोबर की खाद डालें।",
        'zincDeficiencyAdvice': "जिंक की कमी दूर करने के लिए जिंक सल्फेट (ZnSO4) डालें।",
        'ironDeficiencyAdvice': "लोहे की उपलब्धता बढ़ाने के लिए फेरस सल्फेट डालें।",
        'manganeseDeficiencyAdvice': "मैंगनीज आधारित सूक्ष्म पोषक उर्वरक डालें।",
        'acidicSoilLimeAdvice': "मिट्टी की अम्लता कम करने के लिए चूना (Lime) डालें।",
        'alkalineSoilGypsumAdvice': "क्षारीयता कम करने के लिए जिप्सम और जैविक पदार्थ डालें।",

        # pH Advisory
        'phHighlyAcidic': "मिट्टी अत्यधिक अम्लीय है (pH {ph})। सिफारिश: उर्वरकों का उपयोग करने से पहले मिट्टी को उदासीन करने के लिए चूना डालें।",
        'phHighlyAlkaline': "मिट्टी अत्यधिक क्षारीय है (pH {ph})। सिफारिश: pH कम करने के लिए जिप्सम या सल्फर का उपयोग करें।",
        'phOptimal': "मिट्टी का pH ({ph}) अनुकूलतम सीमा में है।",

        # Fertilizer plan reasons
        'lowPhosphorusReason': "कम फास्फोरस (कमी: {deficit} किग्रा/हेक्टेयर)। डीएपी की आपूर्ति की जा रही है जो {n_dap} किग्रा/हेक्टेयर भौतिक नाइट्रोजन भी प्रदान करता है।",
        'lowNitrogenReason': "कम नाइट्रोजन (डीएपी के बाद शेष प्रभावी कमी: {deficit} किग्रा/हेक्टेयर)। यूरिया की आपूर्ति की जा रही है।",
        'nitrogenFullyCovered': "नाइट्रोजन की कमी ({deficit} किग्रा/हेक्टेयर) पूरी तरह से लागू डीएपी द्वारा पूरी की जाती है।",
        'lowPhosphorusReasonDAP': "कम फास्फोरस (कमी: {deficit} किग्रा/हेक्टेयर)। डीएपी की आपूर्ति की जा रही है जो {n_dap} किग्रा/हेक्टेयर भौतिक नाइट्रोजन भी प्रदान करता है।",
        'lowPhosphorusReasonSSP': "कम फास्फोरस (कमी: {deficit} किग्रा/हेक्टेयर)। एसएसपी की आपूर्ति की जा रही है (एसएसपी से कोई नाइट्रोजन नहीं)।",
        'lowNitrogenReasonAfterDAP': "कम नाइट्रोजन (डीएपी के नाइट्रोजन योगदान के बाद शेष कमी: {deficit} किग्रा/हेक्टेयर)। यूरिया की आपूर्ति की जा रही है।",
        'lowNitrogenReasonAfterSSP': "कम नाइट्रोजन (कमी: {deficit} किग्रा/हेक्टेयर — एसएसपी से नाइट्रोजन नहीं मिलता)। यूरिया की आपूर्ति की जा रही है।",
        'nitrogenCoveredByDAP': "नाइट्रोजन की कमी ({deficit} किग्रा/हेक्टेयर) पूरी तरह से लागू डीएपी के नाइट्रोजन योगदान से पूरी हो जाती है।",
        'nitrogenCoveredBySSP': "एसएसपी नाइट्रोजन प्रदान नहीं करता। पूरी नाइट्रोजन कमी ({deficit} किग्रा/हेक्टेयर) यूरिया से पूरी करनी होगी।",
        'lowPotassiumReason': "कम पोटेशियम (कमी: {deficit} किग्रा/हेक्टेयर)। एमओपी की आपूर्ति की जा रही है।",
        'optimalNPK': "इस फसल के लिए मिट्टी में नाइट्रोजन, फास्फोरस और पोटेशियम (NPK) का स्तर अनुकूलतम सीमा में है।",

        # Warnings
        'highUreaWarning': "[चेतावनी] अत्यधिक यूरिया: 100 किग्रा/हेक्टेयर से अधिक डालने से बीज/जड़ें जल सकती हैं।",
        'highMopWarning': "[चेतावनी] अत्यधिक एमओपी: छिड़काव के दौरान मिट्टी में पर्याप्त नमी सुनिश्चित करें।",

        # Timing
        'basalDose': "बुआई के समय बेसल खुराक के रूप में पूरी {psource} और एमओपी डालें।",
        'splitUreaHigh': "पौधों को जलने से बचाने के लिए यूरिया को 3 खुराकों में बांटें: 1/3 बुआई के समय, 1/3 30 दिनों पर, 1/3 45 दिनों पर।",
        'splitUreaNormal': "यूरिया को 2 खुराकों में बांटें: 50% बुआई के समय और 50% 30 दिनों पर टॉप ड्रेसिंग के रूप में।",
        'noTimingNeeded': "किसी विशेष समय की सलाह की आवश्यकता नहीं है।",

        # Summary
        'summary_template': "{crop} को {confidence}% विश्वास और {suitability_score}/10 के उपयुक्तता स्कोर के साथ अनुशंसित किया गया है।"
    },
    'kn': {
        # Prompts
        'enter_n': "ಸಾರಜನಕ (N) ಮಟ್ಟವನ್ನು ನಮೂದಿಸಿ (kg/ha): ",
        'enter_p': "ರಂಜಕ (P) ಮಟ್ಟವನ್ನು ನಮೂದಿಸಿ (kg/ha): ",
        'enter_k': "ಪೊಟ್ಯಾಸಿಯಮ್ (K) ಮಟ್ಟವನ್ನು ನಮೂದಿಸಿ (kg/ha): ",
        'enter_ph': "ಮಣ್ಣಿನ pH ನಮೂದಿಸಿ (0-14): ",
        'enter_rainfall': "ವಾರ್ಷಿಕ ಮಳೆಯನ್ನು ನಮೂದಿಸಿ (mm/year, ಉದಾ 800): ",
        'enter_season': "ಋತುವನ್ನು ನಮೂದಿಸಿ (kharif/rabi/annual): ",
        'enter_soil_type': "ಮಣ್ಣಿನ ಪ್ರಕಾರವನ್ನು ನಮೂದಿಸಿ (black/loamy/red/sandy/clayey): ",
        'enter_acres': "ಖೇತದ ಗಾತ್ರವನ್ನು ನಮೂದಿಸಿ (ಎಕರೆಯಲ್ಲಿ): ",
        'invalid_input': "\n[ದೋಷ] ಅಮಾನ್ಯ ಇನ್‌ಪುಟ್. ದಯವಿಟ್ಟು ಸಂಖ್ಯೆಗಳನ್ನು ಮಾತ್ರ ಟೈಪ್ ಮಾಡಿ!",
        'analyzing': "\n--- ಮಣ್ಣಿನ ಡೇಟಾವನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ... ---",
        
        # Modules
        'title_crop': "====== ಮಾಡ್ಯೂಲ್ 1: ಬೆಳೆ ಶಿಫಾರಸು ======",
        'recommended_crop': "ಹೆಚ್ಚು ಶಿಫಾರಸು ಮಾಡಲಾದ ಬೆಳೆ: ",
        'confidence': "ವಿಶ್ವಾಸಾರ್ಹತೆ: ",
        'suitability_score': "ಸೂಕ್ತತೆಯ ಸ್ಕೋರ್: ",
        'suitability': "ಸೂಕ್ತತೆ: ",
        'risk': "ಅಪಾಯ: ",
        'alt_crops': "\nಪರ್ಯಾಯ ಬೆಳೆಗಳು:",
        'summary': "\nಸಾರಾಂಶ:",
        'advisory': "\nಸಲಹೆ:",
        
        'title_fert': "====== ಮಾಡ್ಯೂಲ್ 2: ರಸಗೊಬ್ಬರ ಆಪ್ಟಿಮೈಜರ್ ======",
        'severity': "ಕೊರತೆಯ ತೀವ್ರತೆ: ",
        'fert_plan': "ರಸಗೊಬ್ಬರ ಯೋಜನೆ:",
        'reason': "ಕಾರಣ:",
        'timing': "ಬಳಸುವ ಸಮಯದ ಸಲಹೆ:",
        
        'title_profit': "\n====== ಮಾಡ್ಯೂಲ್ 3: ಲಾಭದ ಅಂದಾಜು ======",
        'farm_size': "ಖೇತದ ಗಾತ್ರ: ",
        'crop_label': "ಬೆಳೆ: ",
        'cost_breakdown': "[ವೆಚ್ಚದ ವಿವರಣೆ]",
        'base_cost': "- ಮೂಲ ಸಾಗುವಳಿ ವೆಚ್ಚ: ರೂ. ",
        'fert_cost': "- ರಸಗೊಬ್ಬರ ವೆಚ್ಚ: ರೂ. ",
        'urea_cost': "    * ಯೂರಿಯಾ: ರೂ. ",
        'dap_cost': "    * ಡಿಎಪಿ: ರೂ. ",
        'mop_cost': "    * ಎಂಒಪಿ: ರೂ. ",
        'total_cost': "- ಒಟ್ಟು ಅಂದಾಜು ವೆಚ್ಚ: ರೂ. ",
        
        'rev_analysis': "[ಆದಾಯ ವಿಶ್ಲೇಷಣೆ]",
        'est_yield': "- ಅಂದಾಜು ಇಳುವರಿ: ",
        'market_price': "- ಮಾರುಕಟ್ಟೆ ಬೆಲೆ: ರೂ. ",
        'exp_revenue': "- ನಿರೀಕ್ಷಿತ ಆದಾಯ: ರೂ. ",
        
        'profit_summary': "[ಲಾಭದ ಸಾರಾಂಶ]",
        'net_profit': "- ನಿವ್ವಳ ಲಾಭ: ರೂ. ",
        'profit_acre': "- ಪ್ರತಿ ಎಕರೆಗೆ ಲಾಭ: ರೂ. ",
        'roi_label': "- ಹೂಡಿಕೆಯ ಮೇಲಿನ ಲಾಭ (ROI): ",
        
        'smart_insight': "[ಸ್ಮಾರ್ಟ್ ಒಳನೋಟ]",
        'strong_returns': "- ಈ ಬೆಳೆ ಮಧ್ಯಮ ಹೂಡಿಕೆಯೊಂದಿಗೆ ಉತ್ತಮ ಲಾಭವನ್ನು ನೀಡುತ್ತದೆ.",
        'low_returns': "- ಈ ಬೆಳೆ ಹೂಡಿಕೆಗೆ ಹೋಲಿಸಿದರೆ ಕಡಿಮೆ ಲಾಭವನ್ನು ನೀಡುತ್ತದೆ.",
        'low_risk_insight': "- ಅಪಾಯದ ಮಟ್ಟ: {risk} -> ಇಳುವರಿಯನ್ನು ಗರಿಷ್ಠಗೊಳಿಸಲು ಪರಿಸ್ಥಿತಿಗಳು ಅತ್ಯುತ್ತಮವಾಗಿವೆ.",
        'high_risk_insight': "- ಅಪಾಯದ ಮಟ್ಟ: {risk} -> ಮಣ್ಣು/pH ಕೊರತೆಗಳನ್ನು ಸರಿಪಡಿಸಬೇಕಾಗಿರುವುದರಿಂದ ಲಾಭವು ಬದಲಾಗಬಹುದು.",
        
        # Crop names
        'jowar': "ಜೋಳ", 'maize': "ಮೆಕ್ಕೆಜೋಳ", 'cotton': "ಹತ್ತಿ", 'groundnut': "ಕಡಲೆಕಾಯಿ",
        'bengal_gram': "ಕಡಲೆ", 'sunflower': "ಸೂರ್ಯಕಾಂತಿ", 'bajra': "ಸಜ್ಜೆ",
        'wheat': "ಗೋಧಿ", 'toor_dal': "ತೊಗರಿ ಬೇಳೆ", 'soybean': "ಸೋಯಾಬೀನ್",
        'rice': "ಭತ್ತ", 'sugarcane': "ಕಬ್ಬು",

        # Values
        'Highly Suitable': "ಹೆಚ್ಚು ಸೂಕ್ತ", 'Moderately Suitable': "ಮಧ್ಯಮ ಸೂಕ್ತ", 'Marginally Suitable': "ಸ್ವಲ್ಪ ಸೂಕ್ತ",
        'Low Risk': "ಕಡಿಮೆ ಅಪಾಯ", 'Medium Risk': "ಮಧ್ಯಮ ಅಪಾಯ", 'High Risk': "ಹೆಚ್ಚಿನ ಅಪಾಯ",
        'Optimal': "ಅತ್ಯುತ್ತಮ", 'Mild Deficit': "ಸ್ವಲ್ಪ ಕೊರತೆ", 'Moderate Deficit': "ಮಧ್ಯಮ ಕೊರತೆ", 'Severe Deficit': "ತೀವ್ರ ಕೊರತೆ",
        'Highly Profitable': "ಹೆಚ್ಚು ಲಾಭದಾಯಕ", 'Profitable': "ಲಾಭದಾಯಕ", 'Moderate': "ಮಧ್ಯಮ", 'Low Profit / Risky': "ಕಡಿಮೆ ಲಾಭ / ಅಪಾಯಕಾರಿ",

        # Advisory
        'acidicSoil': "ಮಣ್ಣು ಆಮ್ಲೀಯವಾಗಿದೆ -> ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡುವ ಮುನ್ನ ಸುಣ್ಣ (Lime) ಬಳಸಿ",
        'alkalineSoil': "ಮಣ್ಣು ಕ್ಷಾರೀಯವಾಗಿದೆ -> ಜಿಪ್ಸಮ್ (Gypsum) ಬಳಸಿ",
        'lowN': "ಸಾರಜನಕ ಕಡಿಮೆ ಇದೆ -> ಕಡಲೆಕಾಯಿಯಂತಹ ದ್ವಿದಳ ಧಾನ್ಯಗಳಿಗೆ ಆದ್ಯತೆ ನೀಡಿ",
        'lowP': "ರಂಜಕ ಕಡಿಮೆ ಇದೆ -> ಡಿಎಪಿ (DAP) ರಸಗೊಬ್ಬರ ಬಳಸಿ",
        'lowK': "ಪೊಟ್ಯಾಸಿಯಮ್ ಕಡಿಮೆ ಇದೆ -> ಎಂಒಪಿ (MOP) ರಸಗೊಬ್ಬರ ಬಳಸಿ",
        'balancedSoil': "ಮಣ್ಣು ಸಮತೋಲನ ಸ್ಥಿತಿಯಲ್ಲಿದೆ",

        # Soil Intelligence Advisory
        'lowNitrogenAdvice': "ಯೂರಿಯಾದಂತಹ ಸಾರಜನಕ ಭರಿತ ರಸಗೊಬ್ಬರ ಬಳಸಿ.",
        'lowPhosphorusAdvice': "ಡಿಎಪಿ (DAP) ನಂತಹ ರಂಜಕ ರಸಗೊಬ್ಬರ ಬಳಸಿ.",
        'lowPotassiumAdvice': "ಎಂಒಪಿ (MOP) ನಂತಹ ಪೊಟಾಷ್ ರಸಗೊಬ್ಬರ ಬಳಸಿ.",
        'lowOrganicCarbonAdvice': "ಮಣ್ಣಿನ ಸಾವಯವ ಇಂಗಾಲ ಸುಧಾರಿಸಲು ಕಂಪೋಸ್ಟ್ ಅಥವಾ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಕಿ.",
        'zincDeficiencyAdvice': "ಸತುವಿನ ಕೊರತೆ ಸರಿಪಡಿಸಲು ಜಿಂಕ್ ಸಲ್ಫೇಟ್ (ZnSO4) ಬಳಸಿ.",
        'ironDeficiencyAdvice': "ಕಬ್ಬಿಣದ ಲಭ್ಯತೆ ಹೆಚ್ಚಿಸಲು ಫೆರಸ್ ಸಲ್ಫೇಟ್ ಬಳಸಿ.",
        'manganeseDeficiencyAdvice': "ಮ್ಯಾಂಗನೀಸ್ ಆಧಾರಿತ ಸೂಕ್ಷ್ಮ ಪೋಷಕ ರಸಗೊಬ್ಬರ ಬಳಸಿ.",
        'acidicSoilLimeAdvice': "ಮಣ್ಣಿನ ಆಮ್ಲೀಯತೆ ಕಡಿಮೆ ಮಾಡಲು ಸುಣ್ಣ (Lime) ಹಾಕಿ.",
        'alkalineSoilGypsumAdvice': "ಕ್ಷಾರೀಯತೆ ಕಡಿಮೆ ಮಾಡಲು ಜಿಪ್ಸಮ್ ಮತ್ತು ಸಾವಯವ ಪದಾರ್ಥ ಹಾಕಿ.",

        # pH Advisory
        'phHighlyAcidic': "ಮಣ್ಣು ಹೆಚ್ಚು ಆಮ್ಲೀಯವಾಗಿದೆ (pH {ph}). ಶಿಫಾರಸು: ರಸಗೊಬ್ಬರಗಳನ್ನು ಬಳಸುವ ಮೊದಲು ಮಣ್ಣನ್ನು ತಟಸ್ಥಗೊಳಿಸಲು ಸುಣ್ಣವನ್ನು ಹಾಕಿ.",
        'phHighlyAlkaline': "ಮಣ್ಣು ಹೆಚ್ಚು ಕ್ಷಾರೀಯವಾಗಿದೆ (pH {ph}). ಶಿಫಾರಸು: pH ಕಡಿಮೆ ಮಾಡಲು ಜಿಪ್ಸಮ್ ಅಥವಾ ಗಂಧಕವನ್ನು ಬಳಸಿ.",
        'phOptimal': "ಮಣ್ಣಿನ pH ({ph}) ಅತ್ಯುತ್ತಮ ವ್ಯಾಪ್ತಿಯಲ್ಲಿಿದೆ.",

        # Fertilizer plan reasons
        'lowPhosphorusReason': "ರಂಜಕದ ಕೊರತೆ (ಕೊರತೆ: {deficit} kg/ha). ಡಿಎಪಿ ಪೂರೈಸಲಾಗುತ್ತಿದೆ, ಇದು {n_dap} kg/ha ನೈಟ್ರೋಜನ್ ಕೂಡ ಒದಗಿಸುತ್ತದೆ.",
        'lowNitrogenReason': "ಸಾರಜನಕ ಕೊರತೆ (ಡಿಎಪಿ ನಂತರದ ಪರಿಣಾಮಕಾರಿ ಕೊರತೆ: {deficit} kg/ha). ಯೂರಿಯಾ ಪೂರೈಸಲಾಗುತ್ತಿದೆ.",
        'nitrogenFullyCovered': "ಸಾರಜನಕದ ಕೊರತೆಯು ({deficit} kg/ha) ಸಂಪೂರ್ಣವಾಗಿ ಡಿಎಪಿಯಿಂದ ಸರಿದೂಗಿಸಲ್ಪಟ್ಟಿದೆ.",
        'lowPhosphorusReasonDAP': "ರಂಜಕದ ಕೊರತೆ (ಕೊರತೆ: {deficit} kg/ha). ಡಿಎಪಿ ಪೂರೈಸಲಾಗುತ್ತಿದೆ, ಇದು {n_dap} kg/ha ಸಾರಜನಕವನ್ನೂ ಒದಗಿಸುತ್ತದೆ.",
        'lowPhosphorusReasonSSP': "ರಂಜಕದ ಕೊರತೆ (ಕೊರತೆ: {deficit} kg/ha). ಎಸ್ಎಸ್ಪಿ ಪೂರೈಸಲಾಗುತ್ತಿದೆ (ಎಸ್ಎಸ್ಪಿಯಿಂದ ಹೆಚ್ಚುವರಿ ಸಾರಜನಕ ಇಲ್ಲ).",
        'lowNitrogenReasonAfterDAP': "ಸಾರಜನಕ ಕೊರತೆ (ಡಿಎಪಿ ನಾಯ್ಟ್ರೋಜನ್ ಕೊಡುಗೆ ನಂತರ ಉಳಿದ: {deficit} kg/ha). ಯೂರಿಯಾ ಪೂರೈಸಲಾಗುತ್ತಿದೆ.",
        'lowNitrogenReasonAfterSSP': "ಸಾರಜನಕ ಕೊರತೆ ({deficit} kg/ha — ಎಸ್ಎಸ್ಪಿ ಸಾರಜನಕ ನೀಡುವುದಿಲ್ಲ). ಯೂರಿಯಾ ಪೂರೈಸಲಾಗುತ್ತಿದೆ.",
        'nitrogenCoveredByDAP': "ಸಾರಜನಕದ ಕೊರತೆಯು ({deficit} kg/ha) ಡಿಎಪಿಯ ನಾಯ್ಟ್ರೋಜನ್ ಕೊಡುಗೆಯಿಂದ ಸಂಪೂರ್ಣ ಸರಿದೂಗಿಸಲ್ಪಟ್ಟಿದೆ.",
        'nitrogenCoveredBySSP': "ಎಸ್ಎಸ್ಪಿ ಸಾರಜನಕ ನೀಡುವುದಿಲ್ಲ. ಸಂಪೂರ್ಣ ಸಾರಜನಕ ಕೊರತೆ ({deficit} kg/ha) ಯೂರಿಯಾ ಮೂಲಕ ಒದಗಿಸಬೇಕು.",
        'lowPotassiumReason': "ಪೊಟ್ಯಾಸಿಯಮ್ ಕೊರತೆ (ಕೊರತೆ: {deficit} kg/ha). ಎಂಒಪಿ ಪೂರೈಸಲಾಗುತ್ತಿದೆ.",
        'optimalNPK': "ಈ ಬೆಳೆಗೆ ಮಣ್ಣಿನ N, P, K ಮಟ್ಟಗಳು ಅತ್ಯುತ್ತಮ ವ್ಯಾಪ್ತಿಯಲ್ಲಿವೆ.",

        # Warnings
        'highUreaWarning': "[ಎಚ್ಚರಿಕೆ] ಹೆಚ್ಚಿನ ಯೂರಿಯಾ: 100 kg/ha ಕ್ಕಿಂತ ಹೆಚ್ಚು ಬಳಸಿದರೆ ಬೀಜ/ಬೇರುಗಳು ಸುಡಬಹುದು.",
        'highMopWarning': "[ಎಚ್ಚರಿಕೆ] ಹೆಚ್ಚಿನ ಎಂಒಪಿ: ಬಳಸುವಾಗ ಮಣ್ಣಿನಲ್ಲಿ ಸಾಕಷ್ಟು ತೇವಾಂಶ ಇರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",

        # Timing
        'basalDose': "ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಸಂಪೂರ್ಣ {psource} ಮತ್ತು ಎಂಒಪಿಯನ್ನು ಮೂಲ ಡೋಸ್ ಆಗಿ ಬಳಸಿ.",
        'splitUreaHigh': "ಬೆಳೆ ಸುಡುವುದನ್ನು ತಡೆಯಲು ಯೂರಿಯಾವನ್ನು 3 ಕಂತುಗಳಲ್ಲಿ ಬಳಸಿ: 1/3 ಬಿತ್ತನೆ ಸಮಯ, 1/3 30 ದಿನಕ್ಕೆ, 1/3 45 ದಿನಕ್ಕೆ.",
        'splitUreaNormal': "ಯೂರಿಯಾವನ್ನು 2 ಕಂತುಗಳಲ್ಲಿ ಬಳಸಿ: 50% ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ ಮತ್ತು 50% 30 ದಿನಗಳ ನಂತರ ಮೇಲುಗೊಬ್ಬರವಾಗಿ.",
        'noTimingNeeded': "ಯಾವುದೇ ನಿರ್ದಿಷ್ಟ ಸಮಯದ ಸಲಹೆ ಅಗತ್ಯವಿಲ್ಲ.",

        # Summary
        'summary_template': "{crop} ಅನ್ನು {confidence}% ವಿಶ್ವಾಸ ಮತ್ತು {suitability_score}/10 ರ ಸೂಕ್ತತೆಯ ಸ್ಕೋರ್‌ನೊಂದಿಗೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ."
    }
}

# Crop requirements and properties
CROP_REQUIREMENTS = {
    'jowar': {
        'N': 60,  'P': 30,  'K': 20,
        'pH_center': 7.0,
        'rainfall_min': 400,  'rainfall_max': 800,
        'temperature_min': 22, 'temperature_max': 35,
        'humidity_min': 30,   'humidity_max': 65,
        'season': ['kharif'],
        'soil_type': ['black', 'loamy'],
        'water_requirement': 'low',
        'drought_tolerance': 'high',
        'profitability_score': 75,
        'sustainability_score': 85
    },
    'maize': {
        'N': 120, 'P': 60,  'K': 40,
        'pH_center': 6.5,
        'rainfall_min': 600,  'rainfall_max': 1100,
        'temperature_min': 18, 'temperature_max': 35,
        'humidity_min': 40,   'humidity_max': 80,
        'season': ['kharif', 'rabi'],
        'soil_type': ['loamy', 'black'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 70,
        'sustainability_score': 70
    },
    'cotton': {
        'N': 150, 'P': 60,  'K': 60,
        'pH_center': 6.8,
        'rainfall_min': 600,  'rainfall_max': 1200,
        'temperature_min': 20, 'temperature_max': 35,
        'humidity_min': 40,   'humidity_max': 70,
        'season': ['kharif'],
        'soil_type': ['black'],
        'water_requirement': 'high',
        'drought_tolerance': 'medium',
        'profitability_score': 90,
        'sustainability_score': 60
    },
    'groundnut': {
        'N': 20,  'P': 40,  'K': 40,
        'pH_center': 6.2,
        'rainfall_min': 500,  'rainfall_max': 1200,
        'temperature_min': 22, 'temperature_max': 35,
        'humidity_min': 35,   'humidity_max': 70,
        'season': ['kharif'],
        'soil_type': ['red', 'sandy'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 75,
        'sustainability_score': 75
    },
    'bengal_gram': {
        'N': 20,  'P': 50,  'K': 40,
        'pH_center': 7.0,
        'rainfall_min': 300,  'rainfall_max': 700,
        'temperature_min': 15, 'temperature_max': 30,
        'humidity_min': 25,   'humidity_max': 60,
        'season': ['rabi'],
        'soil_type': ['black', 'loamy'],
        'water_requirement': 'low',
        'drought_tolerance': 'high',
        'profitability_score': 65,
        'sustainability_score': 85
    },
    'sunflower': {
        'N': 60,  'P': 50,  'K': 40,
        'pH_center': 6.8,
        'rainfall_min': 600,  'rainfall_max': 1000,
        'temperature_min': 20, 'temperature_max': 35,
        'humidity_min': 35,   'humidity_max': 65,
        'season': ['kharif', 'rabi'],
        'soil_type': ['black', 'red'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 70,
        'sustainability_score': 72
    },
    'bajra': {
        'N': 50,  'P': 25,  'K': 25,
        'pH_center': 6.7,
        'rainfall_min': 250,  'rainfall_max': 700,
        'temperature_min': 25, 'temperature_max': 42,
        'humidity_min': 20,   'humidity_max': 60,
        'season': ['kharif'],
        'soil_type': ['sandy', 'black'],
        'water_requirement': 'low',
        'drought_tolerance': 'very_high',
        'profitability_score': 50,
        'sustainability_score': 85
    },
    'wheat': {
        'N': 100, 'P': 50,  'K': 40,
        'pH_center': 6.8,
        'rainfall_min': 400,  'rainfall_max': 900,
        'temperature_min': 10, 'temperature_max': 25,
        'humidity_min': 30,   'humidity_max': 65,
        'season': ['rabi'],
        'soil_type': ['loamy', 'black'],
        'water_requirement': 'medium',
        'drought_tolerance': 'low',
        'profitability_score': 72,
        'sustainability_score': 68
    },
    'toor_dal': {
        'N': 25,  'P': 50,  'K': 20,
        'pH_center': 6.5,
        'rainfall_min': 600,  'rainfall_max': 1000,
        'temperature_min': 20, 'temperature_max': 35,
        'humidity_min': 35,   'humidity_max': 70,
        'season': ['kharif'],
        'soil_type': ['black', 'red'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 78,
        'sustainability_score': 82
    },
    'soybean': {
        'N': 30,  'P': 60,  'K': 40,
        'pH_center': 6.5,
        'rainfall_min': 600,  'rainfall_max': 1100,
        'temperature_min': 20, 'temperature_max': 32,
        'humidity_min': 40,   'humidity_max': 80,
        'season': ['kharif'],
        'soil_type': ['black', 'loamy'],
        'water_requirement': 'medium',
        'drought_tolerance': 'low',
        'profitability_score': 68,
        'sustainability_score': 78
    },
    'rice': {
        'N': 120, 'P': 60,  'K': 60,
        'pH_center': 6.0,
        'rainfall_min': 1100, 'rainfall_max': 2500,
        'temperature_min': 22, 'temperature_max': 35,
        'humidity_min': 60,   'humidity_max': 95,
        'season': ['kharif'],
        'soil_type': ['clayey', 'loamy'],
        'water_requirement': 'very_high',
        'drought_tolerance': 'very_low',
        'profitability_score': 65,
        'sustainability_score': 55
    },
    'sugarcane': {
        'N': 250, 'P': 100, 'K': 120,
        'pH_center': 7.0,
        'rainfall_min': 1200, 'rainfall_max': 2500,
        'temperature_min': 20, 'temperature_max': 38,
        'humidity_min': 50,   'humidity_max': 85,
        'season': ['annual'],
        'soil_type': ['loamy', 'black'],
        'water_requirement': 'very_high',
        'drought_tolerance': 'very_low',
        'profitability_score': 85,
        'sustainability_score': 45
    },
    # ── Explicit UAS Dharwad 17-Crop Specifications ──────────────────────────
    'rabi_jowar': {
        'N': 50, 'P': 25, 'K': 0,
        'pH_center': 7.5,
        'rainfall_min': 350, 'rainfall_max': 750,
        'temperature_min': 20, 'temperature_max': 32,
        'humidity_min': 25, 'humidity_max': 60,
        'season': ['rabi'],
        'soil_type': ['black', 'loamy'],
        'water_requirement': 'medium',
        'drought_tolerance': 'high',
        'profitability_score': 75,
        'sustainability_score': 85
    },
    'kharif_jowar': {
        'N': 60, 'P': 30, 'K': 20,
        'pH_center': 7.2,
        'rainfall_min': 400, 'rainfall_max': 800,
        'temperature_min': 22, 'temperature_max': 35,
        'humidity_min': 30, 'humidity_max': 65,
        'season': ['kharif'],
        'soil_type': ['black', 'loamy'],
        'water_requirement': 'medium',
        'drought_tolerance': 'high',
        'profitability_score': 72,
        'sustainability_score': 85
    },
    'maize_irrigated': {
        'N': 150, 'P': 75, 'K': 40,
        'pH_center': 6.8,
        'rainfall_min': 500, 'rainfall_max': 1000,
        'temperature_min': 18, 'temperature_max': 35,
        'humidity_min': 40, 'humidity_max': 80,
        'season': ['kharif', 'rabi'],
        'soil_type': ['loamy', 'black'],
        'water_requirement': 'high',
        'drought_tolerance': 'medium',
        'profitability_score': 75,
        'sustainability_score': 70
    },
    'maize_rainfed': {
        'N': 100, 'P': 50, 'K': 25,
        'pH_center': 6.8,
        'rainfall_min': 600, 'rainfall_max': 1100,
        'temperature_min': 18, 'temperature_max': 35,
        'humidity_min': 40, 'humidity_max': 80,
        'season': ['kharif'],
        'soil_type': ['loamy', 'black'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 68,
        'sustainability_score': 72
    },
    'sunflower_rabi': {
        'N': 60, 'P': 75, 'K': 60,
        'pH_center': 7.0,
        'rainfall_min': 400, 'rainfall_max': 800,
        'temperature_min': 20, 'temperature_max': 35,
        'humidity_min': 30, 'humidity_max': 65,
        'season': ['rabi'],
        'soil_type': ['black', 'loamy'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 72,
        'sustainability_score': 75
    },
    'wheat_rainfed': {
        'N': 40, 'P': 20, 'K': 0,
        'pH_center': 7.4,
        'rainfall_min': 300, 'rainfall_max': 600,
        'temperature_min': 10, 'temperature_max': 25,
        'humidity_min': 25, 'humidity_max': 60,
        'season': ['rabi'],
        'soil_type': ['black'],
        'water_requirement': 'low',
        'drought_tolerance': 'medium',
        'profitability_score': 68,
        'sustainability_score': 75
    },
    'wheat_irrigated': {
        'N': 100, 'P': 50, 'K': 50,
        'pH_center': 7.2,
        'rainfall_min': 450, 'rainfall_max': 900,
        'temperature_min': 12, 'temperature_max': 28,
        'humidity_min': 30, 'humidity_max': 65,
        'season': ['rabi'],
        'soil_type': ['black', 'loamy'],
        'water_requirement': 'high',
        'drought_tolerance': 'low',
        'profitability_score': 74,
        'sustainability_score': 68
    },
    'red_gram': {
        'N': 25, 'P': 50, 'K': 0,
        'pH_center': 7.0,
        'rainfall_min': 600, 'rainfall_max': 1000,
        'temperature_min': 20, 'temperature_max': 35,
        'humidity_min': 35, 'humidity_max': 70,
        'season': ['kharif'],
        'soil_type': ['black', 'red'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 78,
        'sustainability_score': 82
    },
    'green_gram': {
        'N': 12.5, 'P': 25, 'K': 0,
        'pH_center': 7.0,
        'rainfall_min': 400, 'rainfall_max': 750,
        'temperature_min': 22, 'temperature_max': 35,
        'humidity_min': 35, 'humidity_max': 70,
        'season': ['kharif'],
        'soil_type': ['loamy', 'black'],
        'water_requirement': 'low',
        'drought_tolerance': 'medium',
        'profitability_score': 70,
        'sustainability_score': 85
    },
    'groundnut_rainfed': {
        'N': 25, 'P': 50, 'K': 25,
        'pH_center': 6.5,
        'rainfall_min': 500, 'rainfall_max': 1000,
        'temperature_min': 22, 'temperature_max': 35,
        'humidity_min': 35, 'humidity_max': 70,
        'season': ['kharif'],
        'soil_type': ['red', 'sandy', 'loamy'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 75,
        'sustainability_score': 75
    },
    'groundnut_summer': {
        'N': 25, 'P': 75, 'K': 25,
        'pH_center': 6.5,
        'rainfall_min': 600, 'rainfall_max': 1100,
        'temperature_min': 22, 'temperature_max': 38,
        'humidity_min': 35, 'humidity_max': 70,
        'season': ['summer'],
        'soil_type': ['sandy', 'red', 'loamy'],
        'water_requirement': 'high',
        'drought_tolerance': 'medium',
        'profitability_score': 80,
        'sustainability_score': 70
    },
    'cotton_rainfed': {
        'N': 80, 'P': 40, 'K': 40,
        'pH_center': 7.4,
        'rainfall_min': 600, 'rainfall_max': 1100,
        'temperature_min': 20, 'temperature_max': 35,
        'humidity_min': 40, 'humidity_max': 70,
        'season': ['kharif'],
        'soil_type': ['black'],
        'water_requirement': 'medium',
        'drought_tolerance': 'medium',
        'profitability_score': 82,
        'sustainability_score': 65
    },
    'cotton_bt_irrigated': {
        'N': 150, 'P': 75, 'K': 75,
        'pH_center': 7.4,
        'rainfall_min': 650, 'rainfall_max': 1200,
        'temperature_min': 21, 'temperature_max': 35,
        'humidity_min': 40, 'humidity_max': 75,
        'season': ['kharif'],
        'soil_type': ['black'],
        'water_requirement': 'high',
        'drought_tolerance': 'medium',
        'profitability_score': 92,
        'sustainability_score': 60
    },
    'chilli_byadgi': {
        'N': 100, 'P': 50, 'K': 50,
        'pH_center': 6.8,
        'rainfall_min': 600, 'rainfall_max': 1000,
        'temperature_min': 20, 'temperature_max': 35,
        'humidity_min': 40, 'humidity_max': 75,
        'season': ['kharif'],
        'soil_type': ['black', 'red', 'loamy'],
        'water_requirement': 'high',
        'drought_tolerance': 'medium',
        'profitability_score': 88,
        'sustainability_score': 65
    }
}

# Crop Economics Data
CROP_ECONOMICS = {
    'jowar':                {'yield_q_ha': 15,  'price_q': 3000,  'base_cost_ha': 15000},
    'rabi_jowar':           {'yield_q_ha': 15,  'price_q': 3000,  'base_cost_ha': 15000},
    'maize':                {'yield_q_ha': 40,  'price_q': 2200,  'base_cost_ha': 25000},
    'cotton':               {'yield_q_ha': 20,  'price_q': 7000,  'base_cost_ha': 40000},
    'cotton_bt_irrigated':  {'yield_q_ha': 25,  'price_q': 7000,  'base_cost_ha': 45000},
    'cotton_rainfed':       {'yield_q_ha': 15,  'price_q': 7000,  'base_cost_ha': 35000},
    'groundnut':            {'yield_q_ha': 20,  'price_q': 5500,  'base_cost_ha': 30000},
    'bengal_gram':          {'yield_q_ha': 12,  'price_q': 5000,  'base_cost_ha': 18000},
    'sunflower':            {'yield_q_ha': 15,  'price_q': 5000,  'base_cost_ha': 20000},
    'toor_dal':             {'yield_q_ha': 15,  'price_q': 6000,  'base_cost_ha': 22000},
    'red_gram':             {'yield_q_ha': 15,  'price_q': 6000,  'base_cost_ha': 22000},
    'wheat':                {'yield_q_ha': 35,  'price_q': 2275,  'base_cost_ha': 20000},
    'bajra':                {'yield_q_ha': 20,  'price_q': 2500,  'base_cost_ha': 15000},
    'soybean':              {'yield_q_ha': 20,  'price_q': 4000,  'base_cost_ha': 22000},
    'rice':                 {'yield_q_ha': 40,  'price_q': 2100,  'base_cost_ha': 35000},
    'sugarcane':            {'yield_q_ha': 800, 'price_q': 315,   'base_cost_ha': 60000},
}

# ── District-Wise Market Prices (₹/quintal) ──────────────────────────────────
# Regional price intelligence — overrides CROP_ECONOMICS base price when set
DISTRICT_MARKET_PRICES = {
    "gadag": {
        "cotton":      7200, "jowar":       3100,
        "groundnut":   5600, "toor_dal":    6200,
        "sunflower":   5100, "bengal_gram": 5100,
    },
    "dharwad": {
        "maize":       2350, "wheat":       2300,
        "bengal_gram": 5200, "cotton":      6900,
        "sunflower":   5050,
    },
    "haveri": {
        "cotton":      6800, "maize":       2250,
        "toor_dal":    6100, "groundnut":   5450,
        "jowar":       3050,
    },
    "belagavi": {
        "sugarcane":    330, "wheat":       2310,
        "maize":       2300, "soybean":     4100,
    },
    "vijayapura": {
        "bengal_gram": 5300, "jowar":       3200,
        "wheat":       2325, "sunflower":   5150,
        "toor_dal":    6300,
    },
    "kalaburagi": {
        "toor_dal":    6400, "jowar":       3150,
        "bengal_gram": 5250, "cotton":      7100,
    },
    "raichur": {
        "rice":        2150, "cotton":      7050,
        "toor_dal":    6050, "groundnut":   5500,
    },
    "mysuru": {
        "sugarcane":   325,  "rice":        2200,
        "maize":       2280, "soybean":     4050,
    },
}

# ── MSP (Minimum Support Price) Data — Government of India ───────────────────
# Source: CACP / DAC — Kharif & Rabi 2023-24 MSP rates (₹/quintal)
# Farmer price = max(market_price, msp_price)
MSP_DATA = {
    'jowar':       3371,
    'maize':       2090,
    'cotton':      6620,   # medium staple
    'groundnut':   6377,
    'bengal_gram': 5440,
    'sunflower':   6760,
    'bajra':       2500,
    'wheat':       2275,
    'toor_dal':    7000,
    'soybean':     4600,
    'rice':        2183,
    'sugarcane':    315,
}

# ── Market Volatility Data ────────────────────────────────────────────────────
# volatility_score : 0–100 (higher = more price instability)
# demand_stability : 0–100 (higher = more reliable demand)
MARKET_VOLATILITY_DATA = {
    'jowar':       {'volatility_score': 40, 'demand_stability': 70},
    'maize':       {'volatility_score': 45, 'demand_stability': 72},
    'cotton':      {'volatility_score': 75, 'demand_stability': 80},
    'groundnut':   {'volatility_score': 60, 'demand_stability': 72},
    'bengal_gram': {'volatility_score': 50, 'demand_stability': 75},
    'sunflower':   {'volatility_score': 55, 'demand_stability': 68},
    'bajra':       {'volatility_score': 30, 'demand_stability': 65},
    'wheat':       {'volatility_score': 20, 'demand_stability': 90},
    'toor_dal':    {'volatility_score': 55, 'demand_stability': 74},
    'soybean':     {'volatility_score': 58, 'demand_stability': 70},
    'rice':        {'volatility_score': 25, 'demand_stability': 92},
    'sugarcane':   {'volatility_score': 20, 'demand_stability': 88},
}

# ── Fertilizer Inflation Index ────────────────────────────────────────────────
# Multiplier on base prices to simulate current-year fertilizer inflation
# 1.0 = no inflation; 1.15 = 15% higher than reference year
FERTILIZER_INFLATION_INDEX = {
    'Urea':    1.00,   # government-subsidised — stable
    'DAP':     1.18,   # international price-linked
    'MOP':     1.22,   # import-dependent — most volatile
    'SSP':     1.08,
    'ZnSO4':   1.12,
    'Gypsum':  1.05,
    'Borax':   1.10,
}

# ── Irrigation Cost Rates (₹/ha per season) ──────────────────────────────────
IRRIGATION_COST_RATES = {
    'borewell':        3000,    # borewell electric/submersible pumping per season
    'farm_pond':       1800,    # farm pond (Krishi Honda) gravity/solar pumping
    'drip_irrigation': 8000,    # drip system amortised per season
    'sprinkler':       4500,    # sprinkler system per season
    'canal':           1500,    # canal water access fee
    # Backward-compatibility aliases:
    'electric_pump':   3000,
    'diesel_pump':     5000,
}

# ── Water-Requirement to Irrigation Cost Multiplier ──────────────────────────
# How many irrigation seasons a crop needs relative to one standard season
IRRIGATION_NEED_FACTOR = {
    'very_high': 1.5,
    'high':      1.0,
    'medium':    0.6,
    'low':       0.3,
    'very_low':  0.0,
}

# ── Climate Yield Factors ─────────────────────────────────────────────────────
# Adjusts expected yield based on climate / drought risk conditions
CLIMATE_YIELD_FACTORS = {
    'Excellent':  1.10,   # above-normal conditions → yield bonus
    'Good':       1.00,   # normal conditions
    'Moderate':   0.85,   # mild stress
    'Poor':       0.70,   # significant drought / heat stress
    'Very Poor':  0.55,   # severe stress

    # Drought tolerance further modulates the factor
    'drought_bonus': {
        'very_high': +0.10,
        'high':      +0.05,
        'medium':     0.00,
        'low':       -0.05,
        'very_low':  -0.10,
    },
}


# Fertilizer prices (₹/kg)
FERTILIZER_PRICES = {
    'Urea':   6,
    'DAP':   27,
    'MOP':   28,
    'SSP':    8,   # Single Super Phosphate — cheaper P source
    'ZnSO4': 45,   # Zinc Sulphate
    'FeSO4': 22,   # Ferrous Sulphate
    'MnSO4': 38,   # Manganese Sulphate
    'Gypsum':  5,  # Calcium Sulphate — Sulfur source
    'Borax':  60,  # Sodium Tetraborate — Boron source
    'FYM':    2,   # Farmyard Manure (₹/kg)
    'Compost': 3,  # Compost (₹/kg)
}

# ── Micronutrient Deficiency Thresholds ─────────────────────────────────────
# Soil levels (mg/kg) below which the nutrient is considered deficient
MICRONUTRIENT_THRESHOLDS = {
    'Zn': {
        'deficient': 0.6,  'low': 1.2,  'unit': 'mg/kg',
        'fertilizer': 'Zinc Sulphate (ZnSO4)',     'dose_kg_ha': 25,
        'timing': 'Apply at basal dose (sowing)',
    },
    'Fe': {
        'deficient': 4.5,  'low': 6.0,  'unit': 'mg/kg',
        'fertilizer': 'Ferrous Sulphate (FeSO4)',  'dose_kg_ha': 20,
        'timing': 'Foliar spray at vegetative stage (0.5% solution)',
    },
    'Mn': {
        'deficient': 2.0,  'low': 3.5,  'unit': 'mg/kg',
        'fertilizer': 'Manganese Sulphate (MnSO4)','dose_kg_ha': 15,
        'timing': 'Apply at basal or foliar spray at tillering',
    },
    'S': {
        'deficient': 10.0, 'low': 20.0, 'unit': 'mg/kg',
        'fertilizer': 'Gypsum (CaSO4·2H₂O)',       'dose_kg_ha': 40,
        'timing': 'Apply at basal dose; important for oilseeds & pulses',
    },
    'B': {
        'deficient': 0.5,  'low': 1.0,  'unit': 'mg/kg',
        'fertilizer': 'Borax (Na₂B₄O₇·10H₂O)',     'dose_kg_ha': 10,
        'timing': 'Apply at basal or foliar spray at flowering stage',
    },
}

# ── Standard Yield Benchmarks (quintals/ha) ─────────────────────────────────
# Used for yield-target-based nutrient scaling
CROP_STANDARD_YIELD = {
    'jowar':       15,
    'maize':       40,
    'cotton':      20,
    'groundnut':   20,
    'bengal_gram': 12,
    'sunflower':   15,
    'bajra':       20,
    'wheat':       35,
    'toor_dal':    15,
    'soybean':     20,
    'rice':        40,
    'sugarcane':  800,
}

# ── Crop Stage Nutrient Priority ────────────────────────────────────────────
# Maps growth stage → primary nutrient + DAS + agronomic rationale
CROP_STAGE_NUTRIENT_PRIORITY = {
    'Basal Dose': {
        'das': 0,
        'primary_nutrient': 'Phosphorus (P) + Potassium (K) + 1/3 Nitrogen (N)',
        'nutrients': ['P', 'K', 'N'],
        'rationale': 'Foundation nutrients: P for root establishment, K for cell strength, N kick-start.',
        'application': 'Broadcast and incorporate before sowing.',
    },
    'Vegetative Stage': {
        'das': 25,
        'primary_nutrient': 'Nitrogen (N)',
        'nutrients': ['N'],
        'rationale': 'Peak vegetative growth demands N for leaf area development and photosynthesis.',
        'application': 'Side-dress urea in bands along crop rows.',
    },
    'Flowering Stage': {
        'das': 50,
        'primary_nutrient': 'Phosphorus (P) + Nitrogen (N)',
        'nutrients': ['P', 'N'],
        'rationale': 'P drives flower/fruit set and reproductive organ development; N sustains canopy.',
        'application': 'Top-dress urea; foliar P spray if deficient.',
    },
    'Grain Filling Stage': {
        'das': 70,
        'primary_nutrient': 'Potassium (K)',
        'nutrients': ['K'],
        'rationale': 'K strengthens grain, improves quality, starch synthesis and disease resistance.',
        'application': 'Foliar K spray or soil application if needed.',
    },
}

# ── Organic Fertilizer Sources ───────────────────────────────────────────────
# N / P / K content as fraction of dry weight
ORGANIC_SOURCES = {
    'FYM': {
        'N': 0.005, 'P': 0.002, 'K': 0.005,
        'dose_t_ha': 10,        # recommended tonnes/ha
        'benefit': 'Improves soil organic carbon, water retention, and microbial activity.',
    },
    'Compost': {
        'N': 0.015, 'P': 0.007, 'K': 0.010,
        'dose_t_ha': 5,
        'benefit': 'Releases nutrients slowly; reduces chemical fertilizer need by 20–30%.',
    },
    'Biofertilizer_Rhizobium': {
        'N': None, 'P': None, 'K': None,
        'dose_t_ha': 0.001,     # ~1 kg/ha of inoculant
        'benefit': 'Fixes atmospheric N for legumes (bengal_gram, soybean, groundnut, toor_dal).',
        'applicable_crops': ['bengal_gram', 'soybean', 'groundnut', 'toor_dal'],
    },
    'Biofertilizer_PSB': {
        'N': None, 'P': None, 'K': None,
        'dose_t_ha': 0.001,
        'benefit': 'Phosphate-solubilising bacteria; improves P availability from soil reserves.',
    },
}

# ── Cost-Optimised Fertilizer Alternatives ───────────────────────────────────
# SSP as a cheaper phosphorus source vs DAP
FERTILIZER_ALTERNATIVES = {
    'P_source': {
        'DAP':  {'content': 0.46, 'price_per_kg': 27, 'also_n': 0.18},
        'SSP':  {'content': 0.16, 'price_per_kg':  8, 'also_n': 0.00},
    },
    # Cost per kg of actual P nutrient delivered:
    # DAP:  27 / 0.46 = ₹58.7 / kg-P
    # SSP:   8 / 0.16 = ₹50.0 / kg-P  ← cheaper per unit P
}

# ── Stage-wise Split Application Schedule ────────────────────────────────────
# Fraction of total nutrient to apply at each growth stage
SPLIT_APPLICATION_SCHEDULE = {
    'default': {
        'Basal Dose (Sowing)':         {'N': 0.33, 'P': 1.00, 'K': 1.00},
        'Vegetative Stage (30 DAS)':   {'N': 0.33, 'P': 0.00, 'K': 0.00},
        'Flowering Stage (50 DAS)':    {'N': 0.17, 'P': 0.00, 'K': 0.00},
        'Grain Filling Stage (70 DAS)':{'N': 0.17, 'P': 0.00, 'K': 0.00},
    },
    'rice': {
        'Basal Dose (Transplanting)':  {'N': 0.25, 'P': 1.00, 'K': 0.50},
        'Tillering (21 DAT)':          {'N': 0.50, 'P': 0.00, 'K': 0.50},
        'Panicle Initiation (45 DAT)': {'N': 0.25, 'P': 0.00, 'K': 0.00},
        'Heading Stage (60 DAT)':      {'N': 0.00, 'P': 0.00, 'K': 0.00},
    },
    'sugarcane': {
        'Basal Dose (Planting)':       {'N': 0.25, 'P': 1.00, 'K': 0.50},
        'Grand Growth (60 DAP)':       {'N': 0.50, 'P': 0.00, 'K': 0.50},
        'Maturity Phase (120 DAP)':    {'N': 0.25, 'P': 0.00, 'K': 0.00},
    },
    'cotton': {
        'Basal Dose (Sowing)':         {'N': 0.25, 'P': 1.00, 'K': 1.00},
        'Squaring Stage (45 DAS)':     {'N': 0.50, 'P': 0.00, 'K': 0.00},
        'Boll Development (75 DAS)':   {'N': 0.25, 'P': 0.00, 'K': 0.00},
    },
    'wheat': {
        'Basal Dose (Sowing)':         {'N': 0.50, 'P': 1.00, 'K': 1.00},
        'Crown Root (21 DAS)':         {'N': 0.25, 'P': 0.00, 'K': 0.00},
        'Jointing Stage (45 DAS)':     {'N': 0.25, 'P': 0.00, 'K': 0.00},
    },
}

# ── Market Intelligence ──────────────────────────────────────────────────────
# demand         : Current market demand index (0–100)
# price_stability: How stable the price is across seasons (0–100)
MARKET_TRENDS = {
    'jowar':       {'demand': 75,  'price_stability': 85},
    'maize':       {'demand': 82,  'price_stability': 76},
    'cotton':      {'demand': 90,  'price_stability': 70},
    'groundnut':   {'demand': 85,  'price_stability': 73},
    'bengal_gram': {'demand': 80,  'price_stability': 82},
    'sunflower':   {'demand': 68,  'price_stability': 74},
    'bajra':       {'demand': 65,  'price_stability': 83},
    'wheat':       {'demand': 90,  'price_stability': 92},
    'toor_dal':    {'demand': 82,  'price_stability': 79},
    'soybean':     {'demand': 74,  'price_stability': 75},
    'rice':        {'demand': 95,  'price_stability': 90},
    'sugarcane':   {'demand': 88,  'price_stability': 84},
}

# ── Irrigation Requirement ───────────────────────────────────────────────────
# Indicates the crop's need for supplemental irrigation
# Values: 'low' | 'medium' | 'high' | 'very_high'
IRRIGATION_REQUIREMENT = {
    'jowar':       'low',
    'maize':       'medium',
    'cotton':      'high',
    'groundnut':   'medium',
    'bengal_gram': 'low',
    'sunflower':   'medium',
    'bajra':       'low',
    'wheat':       'medium',
    'toor_dal':    'low',
    'soybean':     'medium',
    'rice':        'very_high',
    'sugarcane':   'very_high',
}

# District-specific crop priority bonuses (Karnataka districts)
DISTRICT_CROP_PRIORITY = {
    "gadag": {
        "jowar":       15,
        "cotton":      12,
        "groundnut":   10,
        "toor_dal":     8
    },
    "dharwad": {
        "maize":       15,
        "wheat":       10,
        "bengal_gram":  8,
        "cotton":       7,
        "sunflower":    5
    },
    "belagavi": {
        "sugarcane":   15,
        "wheat":       12,
        "maize":       10,
        "bengal_gram":  7,
        "soybean":      6
    },
    "haveri": {
        "maize":       12,
        "wheat":       10
    },
    "vijayapura": {
        "bengal_gram": 14,
        "jowar":       12,
        "wheat":       10,
        "sunflower":    8,
        "toor_dal":     7
    },
    "kalaburagi": {
        "toor_dal":    15,
        "jowar":       12,
        "bengal_gram": 10,
        "cotton":       8,
        "groundnut":    6
    },
    "raichur": {
        "rice":        15,
        "cotton":      12,
        "toor_dal":     9,
        "groundnut":    7,
        "jowar":        5
    },
    "koppal": {
        "jowar":       13,
        "cotton":      10,
        "groundnut":    9,
        "toor_dal":     7,
        "bajra":        6
    },
    "ballari": {
        "cotton":      14,
        "groundnut":   11,
        "jowar":        9,
        "toor_dal":     7,
        "bajra":        5
    },
    "mysuru": {
        "sugarcane":   14,
        "rice":        12,
        "maize":        9,
        "ragi":         8,
        "soybean":      6
    },
    "tumakuru": {
        "groundnut":   13,
        "sunflower":   10,
        "jowar":        8,
        "bengal_gram":  7,
        "cotton":       5
    },
    "shivamogga": {
        "rice":        14,
        "maize":       12,
        "sugarcane":   10,
        "soybean":      7,
        "toor_dal":     5
    }
}

# Crop priority for tie-breaking
CROP_PRIORITY = {
    'sugarcane': 12, 'rice': 11, 'wheat': 10, 'cotton': 9, 'maize': 8,
    'sunflower': 7, 'soybean': 6, 'bajra': 5, 'groundnut': 4,
    'bengal_gram': 3, 'toor_dal': 2, 'jowar': 1
}

# Crop diversity bonus
DIVERSITY_BONUS = {
    'groundnut': 0,
    'jowar': 2,
    'maize': 2,
    'cotton': 1.5,
    'bengal_gram': 1,
    'sunflower': 1.5,
    'toor_dal': 1,
    'wheat': 2,
    'bajra': 1.5,
    'soybean': 1.5,
    'rice': 2,
    'sugarcane': 2.5
}

# ── Weather Intelligence Thresholds ──────────────────────────────────────────
WEATHER_THRESHOLDS = {
    "drought_rainfall": 400,
    "low_rainfall": 600,
    "high_rainfall": 1200,
    "flood_rainfall": 1500,
    "high_humidity": 80,
    "heat_temperature": 38,
    "cold_temperature": 15
}

import os
import csv

def _load_crop_weather_profiles_from_csv():
    """Loads authoritative crop agro-climatic profiles directly from crop_suitability.csv."""
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    csv_path = os.path.join(base_dir, "data", "crop_suitability.csv")
    profiles = {}
    if os.path.exists(csv_path):
        try:
            with open(csv_path, mode="r", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    cid = row["crop_id"].strip().lower()
                    profiles[cid] = {
                        "optimal_temp_min": float(row.get("temp_min", 20)),
                        "optimal_temp_max": float(row.get("temp_max", 35)),
                        "optimal_humidity_min": float(row.get("humidity_min", 50)),
                        "optimal_humidity_max": float(row.get("humidity_max", 70)),
                        "rainfall_min": float(row.get("min_rainfall_mm", 500)),
                        "rainfall_max": float(row.get("max_rainfall_mm", 1200)),
                        "drought_tolerance": row.get("drought_tolerance", "medium").strip().lower()
                    }
        except Exception:
            pass

    # Aliases mapping canonical crops and legacy references
    aliases = {
        "cotton": "cotton_rainfed",
        "jowar": "rabi_jowar",
        "maize": "maize_rainfed",
        "groundnut": "groundnut_rainfed",
        "wheat": "wheat_rainfed",
        "chilli": "chilli_byadgi",
        "sunflower": "sunflower_rabi",
        "toor_dal": "red_gram",
        "tur_dal": "red_gram",
    }
    for alias, target in aliases.items():
        if target in profiles and alias not in profiles:
            profiles[alias] = profiles[target]
    return profiles

CROP_WEATHER_PROFILES = _load_crop_weather_profiles_from_csv()

# ── Smart Irrigation Intelligence (UAS Dharwad PoP 2023 Audited) ─────────────
IRRIGATION_THRESHOLDS = {
    "high_temp": 35,
    "low_rainfall": 500,
    "high_humidity": 80,
    "waterlogging_rainfall": 1200
}

CROP_WATER_REQUIREMENTS = {
    "bengal_gram":        {"water_need": "Low",       "preferred_method": "sprinkler",        "total_water_mm": 300},
    "rabi_jowar":         {"water_need": "Medium",    "preferred_method": "borewell",         "total_water_mm": 400},
    "sunflower_rabi":     {"water_need": "Medium",    "preferred_method": "drip_irrigation",  "total_water_mm": 450},
    "wheat_rainfed":      {"water_need": "Low",       "preferred_method": "sprinkler",        "total_water_mm": 275},
    "wheat_irrigated":    {"water_need": "High",      "preferred_method": "canal",            "total_water_mm": 500},
    "kharif_jowar":       {"water_need": "Medium",    "preferred_method": "farm_pond",        "total_water_mm": 450},
    "maize_irrigated":    {"water_need": "High",      "preferred_method": "drip_irrigation",  "total_water_mm": 575},
    "maize_rainfed":      {"water_need": "Medium",    "preferred_method": "farm_pond",        "total_water_mm": 500},
    "bajra":              {"water_need": "Low",       "preferred_method": "borewell",         "total_water_mm": 300},
    "red_gram":           {"water_need": "Medium",    "preferred_method": "drip_irrigation",  "total_water_mm": 450},
    "green_gram":         {"water_need": "Low",       "preferred_method": "sprinkler",        "total_water_mm": 275},
    "groundnut_rainfed":  {"water_need": "Medium",    "preferred_method": "sprinkler",        "total_water_mm": 500},
    "groundnut_summer":   {"water_need": "High",      "preferred_method": "sprinkler",        "total_water_mm": 650},
    "soybean":            {"water_need": "Medium",    "preferred_method": "sprinkler",        "total_water_mm": 500},
    "cotton_rainfed":     {"water_need": "Medium",    "preferred_method": "drip_irrigation",  "total_water_mm": 675},
    "cotton_bt_irrigated":{"water_need": "Very High", "preferred_method": "drip_irrigation",  "total_water_mm": 800},
    "chilli_byadgi":      {"water_need": "High",      "preferred_method": "drip_irrigation",  "total_water_mm": 700},
    # Legacy fallbacks
    "cotton":             {"water_need": "Medium",    "preferred_method": "drip_irrigation",  "total_water_mm": 675},
    "jowar":              {"water_need": "Medium",    "preferred_method": "farm_pond",        "total_water_mm": 400},
    "maize":              {"water_need": "High",      "preferred_method": "drip_irrigation",  "total_water_mm": 575},
    "groundnut":          {"water_need": "Medium",    "preferred_method": "sprinkler",        "total_water_mm": 500},
    "sunflower":          {"water_need": "Medium",    "preferred_method": "drip_irrigation",  "total_water_mm": 450},
    "wheat":              {"water_need": "High",      "preferred_method": "canal",            "total_water_mm": 500},
    "toor_dal":           {"water_need": "Medium",    "preferred_method": "drip_irrigation",  "total_water_mm": 450},
    "tur_dal":            {"water_need": "Medium",    "preferred_method": "drip_irrigation",  "total_water_mm": 450},
    "onion":              {"water_need": "High",      "preferred_method": "sprinkler",        "total_water_mm": 450},
}

# ── 17-Crop Stage-wise Irrigation Matrix (UAS Dharwad PoP 2023 Audited) ──────
CROP_IRRIGATION_PROFILES = {
    # ── Batch 1: Rabi Dryland Core ─────────────────────────────────────────
    "bengal_gram": {
        "regime": "Rainfed core / 1-2 protective irrigations",
        "total_water_mm_min": 250, "total_water_mm_max": 350,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Pre-flowering branching", "timing_type": "DAS", "timing_min": 30, "timing_max": 35, "importance": "Critical"},
            {"name": "Pod development / Grain filling", "timing_type": "DAS", "timing_min": 55, "timing_max": 60, "importance": "Critical"},
        ],
        "vegetative_excess_warning": True,
        "preferred_method": "sprinkler",
        "soil_retention_interval_days": {"black": 14, "loamy": 10, "red": 8, "sandy": 5, "clayey": 15}
    },
    "rabi_jowar": {
        "regime": "Rainfed / 1-3 protective irrigations",
        "total_water_mm_min": 350, "total_water_mm_max": 450,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Primordial panicle initiation", "timing_type": "DAS", "timing_min": 30, "timing_max": 35, "importance": "Critical"},
            {"name": "Boot leaf / Flag leaf stage", "timing_type": "DAS", "timing_min": 55, "timing_max": 60, "importance": "Critical"},
            {"name": "Grain filling / Milk stage", "timing_type": "DAS", "timing_min": 75, "timing_max": 80, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "borewell",
        "soil_retention_interval_days": {"black": 15, "loamy": 10, "red": 8, "sandy": 5, "clayey": 16}
    },
    "sunflower_rabi": {
        "regime": "Protective / Assured Irrigated",
        "total_water_mm_min": 400, "total_water_mm_max": 500,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Bud initiation / Star button", "timing_type": "DAS", "timing_min": 30, "timing_max": 35, "importance": "Critical"},
            {"name": "Flowering stage", "timing_type": "DAS", "timing_min": 50, "timing_max": 55, "importance": "Critical"},
            {"name": "Seed filling", "timing_type": "DAS", "timing_min": 70, "timing_max": 75, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 7, "sandy": 5, "clayey": 14}
    },
    "wheat_rainfed": {
        "regime": "Conserved moisture / 1 Protective",
        "total_water_mm_min": 250, "total_water_mm_max": 300,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Crown Root Initiation (CRI)", "timing_type": "DAS", "timing_min": 20, "timing_max": 25, "importance": "Most Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "sprinkler",
        "soil_retention_interval_days": {"black": 15, "loamy": 10, "red": 8, "sandy": 5, "clayey": 16}
    },
    "wheat_irrigated": {
        "regime": "Assured Irrigated (4-5 Irrigations)",
        "total_water_mm_min": 450, "total_water_mm_max": 550,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Crown Root Initiation (CRI)", "timing_type": "DAS", "timing_min": 20, "timing_max": 25, "importance": "Most Critical"},
            {"name": "Tillering stage", "timing_type": "DAS", "timing_min": 40, "timing_max": 45, "importance": "Critical"},
            {"name": "Jointing / Booting stage", "timing_type": "DAS", "timing_min": 60, "timing_max": 65, "importance": "Critical"},
            {"name": "Flowering stage", "timing_type": "DAS", "timing_min": 75, "timing_max": 80, "importance": "Critical"},
            {"name": "Dough / Milk stage", "timing_type": "DAS", "timing_min": 90, "timing_max": 95, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "canal",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 7, "sandy": 5, "clayey": 14}
    },

    # ── Batch 2: Kharif Cereals & Millets ──────────────────────────────────
    "kharif_jowar": {
        "regime": "Rainfed core / 1-2 supplemental irrigations",
        "total_water_mm_min": 400, "total_water_mm_max": 500,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Knee-high / Vegetative growth", "timing_type": "DAS", "timing_min": 30, "timing_max": 35, "importance": "Critical"},
            {"name": "Booting / Flag leaf emergence", "timing_type": "DAS", "timing_min": 55, "timing_max": 60, "importance": "Critical"},
            {"name": "Grain filling / Milk stage", "timing_type": "DAS", "timing_min": 75, "timing_max": 80, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "farm_pond",
        "soil_retention_interval_days": {"black": 14, "loamy": 10, "red": 8, "sandy": 5, "clayey": 15}
    },
    "maize_irrigated": {
        "regime": "Assured Irrigated (5-6 Irrigations)",
        "total_water_mm_min": 500, "total_water_mm_max": 650,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Knee-high vegetative stage", "timing_type": "DAS", "timing_min": 25, "timing_max": 30, "importance": "Critical"},
            {"name": "Tasseling (Pollen emergence)", "timing_type": "DAS", "timing_min": 45, "timing_max": 50, "importance": "Most Critical"},
            {"name": "Silking / Pollination", "timing_type": "DAS", "timing_min": 55, "timing_max": 60, "importance": "Most Critical"},
            {"name": "Grain filling / Early dough", "timing_type": "DAS", "timing_min": 75, "timing_max": 80, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 10, "loamy": 8, "red": 6, "sandy": 4, "clayey": 12}
    },
    "maize_rainfed": {
        "regime": "Rainfed / 1-2 supplemental irrigations",
        "total_water_mm_min": 450, "total_water_mm_max": 550,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Tasseling", "timing_type": "DAS", "timing_min": 45, "timing_max": 50, "importance": "Most Critical"},
            {"name": "Silking / Cob development", "timing_type": "DAS", "timing_min": 55, "timing_max": 60, "importance": "Most Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "farm_pond",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 7, "sandy": 5, "clayey": 14}
    },
    "bajra": {
        "regime": "Rainfed core / Drought hardy / 1 Protective",
        "total_water_mm_min": 250, "total_water_mm_max": 350,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Tillering stage", "timing_type": "DAS", "timing_min": 25, "timing_max": 30, "importance": "Critical"},
            {"name": "Booting & Flowering", "timing_type": "DAS", "timing_min": 45, "timing_max": 50, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "borewell",
        "soil_retention_interval_days": {"black": 16, "loamy": 12, "red": 9, "sandy": 6, "clayey": 18}
    },

    # ── Batch 3: Pulses & Oilseeds ────────────────────────────────────────
    "red_gram": {
        "regime": "Rainfed core / 1-2 protective irrigations",
        "total_water_mm_min": 400, "total_water_mm_max": 500,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Branching stage", "timing_type": "DAS", "timing_min": 40, "timing_max": 45, "importance": "Critical"},
            {"name": "Flowering stage", "timing_type": "DAS", "timing_min": 70, "timing_max": 80, "importance": "Critical"},
            {"name": "Pod development / Seed filling", "timing_type": "DAS", "timing_min": 100, "timing_max": 110, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 15, "loamy": 11, "red": 8, "sandy": 6, "clayey": 16}
    },
    "green_gram": {
        "regime": "Rainfed / 1 protective irrigation",
        "total_water_mm_min": 250, "total_water_mm_max": 300,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Pre-flowering / Flowering", "timing_type": "DAS", "timing_min": 30, "timing_max": 35, "importance": "Critical"},
            {"name": "Pod formation / Grain development", "timing_type": "DAS", "timing_min": 45, "timing_max": 50, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "sprinkler",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 7, "sandy": 5, "clayey": 14}
    },
    "groundnut_rainfed": {
        "regime": "Rainfed core / 1-2 protective irrigations",
        "total_water_mm_min": 450, "total_water_mm_max": 550,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Flowering stage", "timing_type": "DAS", "timing_min": 25, "timing_max": 30, "importance": "Critical"},
            {"name": "Pegging / Peg penetration", "timing_type": "DAS", "timing_min": 40, "timing_max": 45, "importance": "Most Critical"},
            {"name": "Pod development / Pod filling", "timing_type": "DAS", "timing_min": 65, "timing_max": 75, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "sprinkler",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 6, "sandy": 4, "clayey": 14}
    },
    "groundnut_summer": {
        "regime": "Assured Irrigated (7-9 Irrigations)",
        "total_water_mm_min": 600, "total_water_mm_max": 700,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Establishment & Early vegetative", "timing_type": "DAS", "timing_min": 10, "timing_max": 15, "importance": "Critical"},
            {"name": "Flowering", "timing_type": "DAS", "timing_min": 25, "timing_max": 30, "importance": "Critical"},
            {"name": "Pegging / Peg penetration", "timing_type": "DAS", "timing_min": 40, "timing_max": 45, "importance": "Most Critical"},
            {"name": "Pod development", "timing_type": "DAS", "timing_min": 65, "timing_max": 75, "importance": "Critical"},
            {"name": "Pod maturity / Pre-harvest", "timing_type": "DAS", "timing_min": 90, "timing_max": 100, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "sprinkler",
        "soil_retention_interval_days": {"black": 10, "loamy": 7, "red": 5, "sandy": 4, "clayey": 11}
    },
    "soybean": {
        "regime": "Rainfed core / Supplemental if dry spell",
        "total_water_mm_min": 450, "total_water_mm_max": 550,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Flowering / Pod initiation", "timing_type": "DAS", "timing_min": 35, "timing_max": 40, "importance": "Critical"},
            {"name": "Pod filling / Seed development", "timing_type": "DAS", "timing_min": 60, "timing_max": 70, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "waterlogging_sensitivity": True,
        "preferred_method": "sprinkler",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 7, "sandy": 5, "clayey": 14}
    },

    # ── Batch 4: Commercial Crops ─────────────────────────────────────────
    "cotton_rainfed": {
        "regime": "Rainfed core / 1-2 protective irrigations in alternate furrows",
        "total_water_mm_min": 600, "total_water_mm_max": 750,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Square formation / Early squaring", "timing_type": "DAS", "timing_min": 45, "timing_max": 55, "importance": "Critical"},
            {"name": "Peak flowering", "timing_type": "DAS", "timing_min": 70, "timing_max": 80, "importance": "Most Critical"},
            {"name": "Boll development / Boll filling", "timing_type": "DAS", "timing_min": 90, "timing_max": 110, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 15, "loamy": 11, "red": 8, "sandy": 5, "clayey": 16}
    },
    "cotton_bt_irrigated": {
        "regime": "Assured Irrigated (6-8 Irrigations / Drip)",
        "total_water_mm_min": 700, "total_water_mm_max": 900,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Square formation", "timing_type": "DAS", "timing_min": 45, "timing_max": 50, "importance": "Critical"},
            {"name": "Flowering", "timing_type": "DAS", "timing_min": 70, "timing_max": 75, "importance": "Most Critical"},
            {"name": "Early boll formation", "timing_type": "DAS", "timing_min": 90, "timing_max": 95, "importance": "Critical"},
            {"name": "Boll maturation / Boll bursting", "timing_type": "DAS", "timing_min": 115, "timing_max": 125, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 10, "loamy": 8, "red": 6, "sandy": 4, "clayey": 12}
    },
    "chilli_byadgi": {
        "regime": "Irrigated / Rainfed with protective irrigation",
        "total_water_mm_min": 600, "total_water_mm_max": 800,
        "timing_unit": "DAT",  # Days After Transplanting
        "critical_stages": [
            {"name": "Establishment & Early rooting", "timing_type": "DAT", "timing_min": 1, "timing_max": 7, "importance": "Critical"},
            {"name": "Vegetative branching", "timing_type": "DAT", "timing_min": 25, "timing_max": 30, "importance": "Critical"},
            {"name": "Flowering & Fruit set", "timing_type": "DAT", "timing_min": 50, "timing_max": 70, "importance": "Most Critical"},
            {"name": "Fruit development / Ripening", "timing_type": "DAT", "timing_min": 90, "timing_max": 110, "importance": "Critical"},
        ],
        "vegetative_excess_warning": False,
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 10, "loamy": 7, "red": 5, "sandy": 4, "clayey": 12}
    },

    # ── Legacy Aliases ───────────────────────────────────────────────────
    "cotton": {
        "regime": "Rainfed core / 1-2 protective irrigations",
        "total_water_mm_min": 600, "total_water_mm_max": 750,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Square formation", "timing_type": "DAS", "timing_min": 45, "timing_max": 55, "importance": "Critical"},
            {"name": "Peak flowering", "timing_type": "DAS", "timing_min": 70, "timing_max": 80, "importance": "Most Critical"},
            {"name": "Boll development", "timing_type": "DAS", "timing_min": 90, "timing_max": 110, "importance": "Critical"},
        ],
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 15, "loamy": 11, "red": 8, "sandy": 5, "clayey": 16}
    },
    "jowar": {
        "regime": "Rainfed / 1-3 protective irrigations",
        "total_water_mm_min": 350, "total_water_mm_max": 450,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Primordial panicle initiation", "timing_type": "DAS", "timing_min": 30, "timing_max": 35, "importance": "Critical"},
            {"name": "Boot leaf stage", "timing_type": "DAS", "timing_min": 55, "timing_max": 60, "importance": "Critical"},
            {"name": "Grain filling", "timing_type": "DAS", "timing_min": 75, "timing_max": 80, "importance": "Critical"},
        ],
        "preferred_method": "farm_pond",
        "soil_retention_interval_days": {"black": 15, "loamy": 10, "red": 8, "sandy": 5, "clayey": 16}
    },
    "maize": {
        "regime": "Assured Irrigated (5-6 Irrigations)",
        "total_water_mm_min": 500, "total_water_mm_max": 650,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Knee-high vegetative stage", "timing_type": "DAS", "timing_min": 25, "timing_max": 30, "importance": "Critical"},
            {"name": "Tasseling", "timing_type": "DAS", "timing_min": 45, "timing_max": 50, "importance": "Most Critical"},
            {"name": "Silking", "timing_type": "DAS", "timing_min": 55, "timing_max": 60, "importance": "Most Critical"},
            {"name": "Grain filling", "timing_type": "DAS", "timing_min": 75, "timing_max": 80, "importance": "Critical"},
        ],
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 10, "loamy": 8, "red": 6, "sandy": 4, "clayey": 12}
    },
    "groundnut": {
        "regime": "Rainfed core / 1-2 protective irrigations",
        "total_water_mm_min": 450, "total_water_mm_max": 550,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Flowering stage", "timing_type": "DAS", "timing_min": 25, "timing_max": 30, "importance": "Critical"},
            {"name": "Pegging", "timing_type": "DAS", "timing_min": 40, "timing_max": 45, "importance": "Most Critical"},
            {"name": "Pod development", "timing_type": "DAS", "timing_min": 65, "timing_max": 75, "importance": "Critical"},
        ],
        "preferred_method": "sprinkler",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 6, "sandy": 4, "clayey": 14}
    },
    "sunflower": {
        "regime": "Protective / Assured Irrigated",
        "total_water_mm_min": 400, "total_water_mm_max": 500,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Bud initiation", "timing_type": "DAS", "timing_min": 30, "timing_max": 35, "importance": "Critical"},
            {"name": "Flowering", "timing_type": "DAS", "timing_min": 50, "timing_max": 55, "importance": "Critical"},
            {"name": "Seed filling", "timing_type": "DAS", "timing_min": 70, "timing_max": 75, "importance": "Critical"},
        ],
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 7, "sandy": 5, "clayey": 14}
    },
    "wheat": {
        "regime": "Assured Irrigated (4-5 Irrigations)",
        "total_water_mm_min": 450, "total_water_mm_max": 550,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Crown Root Initiation (CRI)", "timing_type": "DAS", "timing_min": 20, "timing_max": 25, "importance": "Most Critical"},
            {"name": "Tillering", "timing_type": "DAS", "timing_min": 40, "timing_max": 45, "importance": "Critical"},
            {"name": "Jointing", "timing_type": "DAS", "timing_min": 60, "timing_max": 65, "importance": "Critical"},
            {"name": "Flowering", "timing_type": "DAS", "timing_min": 75, "timing_max": 80, "importance": "Critical"},
            {"name": "Dough / Milk stage", "timing_type": "DAS", "timing_min": 90, "timing_max": 95, "importance": "Critical"},
        ],
        "preferred_method": "canal",
        "soil_retention_interval_days": {"black": 12, "loamy": 9, "red": 7, "sandy": 5, "clayey": 14}
    },
    "toor_dal": {
        "regime": "Rainfed core / 1-2 protective irrigations",
        "total_water_mm_min": 400, "total_water_mm_max": 500,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Branching stage", "timing_type": "DAS", "timing_min": 40, "timing_max": 45, "importance": "Critical"},
            {"name": "Flowering stage", "timing_type": "DAS", "timing_min": 70, "timing_max": 80, "importance": "Critical"},
            {"name": "Pod development", "timing_type": "DAS", "timing_min": 100, "timing_max": 110, "importance": "Critical"},
        ],
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 15, "loamy": 11, "red": 8, "sandy": 6, "clayey": 16}
    },
    "tur_dal": {
        "regime": "Rainfed core / 1-2 protective irrigations",
        "total_water_mm_min": 400, "total_water_mm_max": 500,
        "timing_unit": "DAS",
        "critical_stages": [
            {"name": "Branching stage", "timing_type": "DAS", "timing_min": 40, "timing_max": 45, "importance": "Critical"},
            {"name": "Flowering stage", "timing_type": "DAS", "timing_min": 70, "timing_max": 80, "importance": "Critical"},
            {"name": "Pod development", "timing_type": "DAS", "timing_min": 100, "timing_max": 110, "importance": "Critical"},
        ],
        "preferred_method": "drip_irrigation",
        "soil_retention_interval_days": {"black": 15, "loamy": 11, "red": 8, "sandy": 6, "clayey": 16}
    },
    "onion": {
        "regime": "Assured Irrigated (10-12 Irrigations)",
        "total_water_mm_min": 350, "total_water_mm_max": 550,
        "timing_unit": "DAT",
        "critical_stages": [
            {"name": "Establishment", "timing_type": "DAT", "timing_min": 1, "timing_max": 10, "importance": "Critical"},
            {"name": "Bulb initiation", "timing_type": "DAT", "timing_min": 30, "timing_max": 45, "importance": "Most Critical"},
            {"name": "Bulb development", "timing_type": "DAT", "timing_min": 60, "timing_max": 75, "importance": "Critical"},
        ],
        "preferred_method": "sprinkler",
        "soil_retention_interval_days": {"black": 8, "loamy": 6, "red": 5, "sandy": 3, "clayey": 10}
    }
}

# ── Disease Intelligence ──────────────────────────────────────────────────────
DISEASE_THRESHOLDS = {
    "high_humidity": 80,
    "high_temperature": 35,
    "moderate_temperature": 28,
    "heavy_rainfall": 1200
}

CROP_DISEASE_PROFILES = {
    "onion": {
        "fungal_sensitive": True,
        "humidity_risk": 75
    },
    "cotton": {
        "pest_sensitive": True,
        "heat_risk": 38
    },
    "groundnut": {
        "fungal_sensitive": True
    }
}

# ── Sowing Recommendation Intelligence (UAS Dharwad PoP 2023 Audited) ──────
SOWING_THRESHOLDS = {
    "minimum_rainfall": 400,
    "optimal_temperature_min": 20,
    "optimal_temperature_max": 35,
    "high_temperature": 38
}

CROP_SOWING_PROFILES = {
    # ── Batch 1: Rabi Dryland Core ─────────────────────────────────────────
    "bengal_gram": {
        "season": "rabi",
        "sowing_start": "October",
        "sowing_end": "November",
        "sowing_window_display": "October - November",
        "seed_rate_kg_ha_min": 50.0,
        "seed_rate_kg_ha_max": 60.0,
        "seed_rate_kg_acre_min": 20.23,
        "seed_rate_kg_acre_max": 24.28,
        "seed_rate_kg_acre_practical": "20.0 - 25.0 kg/acre",
        "spacing_row_cm": 30.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 7.5,
        "seed_treatment": "Trichoderma viride @ 4g/kg seed + Rhizobium @ 250g/10kg seed",
        "rainfall_trigger_mm": 50,
        "optimal_temp_min": 15,
        "optimal_temp_max": 30,
    },
    "rabi_jowar": {
        "season": "rabi",
        "sowing_start": "September",
        "sowing_end": "October",
        "sowing_window_display": "September 15 - October 15",
        "seed_rate_kg_ha_min": 7.5,
        "seed_rate_kg_ha_max": 7.5,
        "seed_rate_kg_acre_min": 3.04,
        "seed_rate_kg_acre_max": 3.04,
        "seed_rate_kg_acre_practical": "3.0 kg/acre",
        "spacing_row_cm": 45.0,
        "spacing_plant_cm": 15.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azospirillum @ 250g/10kg seed + Sulfur 300 mesh @ 4g/kg seed",
        "rainfall_trigger_mm": 40,
        "optimal_temp_min": 20,
        "optimal_temp_max": 32,
    },
    "sunflower_rabi": {
        "season": "rabi",
        "sowing_start": "September",
        "sowing_end": "October",
        "sowing_window_display": "September 15 - October 15",
        "seed_rate_kg_ha_min": 5.0,
        "seed_rate_kg_ha_max": 5.0,
        "seed_rate_kg_acre_min": 2.02,
        "seed_rate_kg_acre_max": 2.02,
        "seed_rate_kg_acre_practical": "2.0 - 2.5 kg/acre",
        "spacing_row_cm": 45.0,
        "spacing_plant_cm": 30.0,
        "depth_cm_min": 3.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Thiram / Captan @ 3g/kg seed + Trichoderma @ 4g/kg seed",
        "rainfall_trigger_mm": 40,
        "optimal_temp_min": 20,
        "optimal_temp_max": 35,
    },
    "wheat_rainfed": {
        "season": "rabi",
        "sowing_start": "October",
        "sowing_end": "November",
        "sowing_window_display": "October 15 - November 15",
        "seed_rate_kg_ha_min": 50.0,
        "seed_rate_kg_ha_max": 60.0,
        "seed_rate_kg_acre_min": 20.23,
        "seed_rate_kg_acre_max": 24.28,
        "seed_rate_kg_acre_practical": "20.0 - 25.0 kg/acre",
        "spacing_row_cm": 30.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 6.0,
        "seed_treatment": "Azotobacter @ 250g/10kg seed + Carboxin (Vitavax) @ 2g/kg seed",
        "rainfall_trigger_mm": 40,
        "optimal_temp_min": 10,
        "optimal_temp_max": 25,
    },
    "wheat_irrigated": {
        "season": "rabi",
        "sowing_start": "November",
        "sowing_end": "November",
        "sowing_window_display": "November 1 - November 30",
        "seed_rate_kg_ha_min": 100.0,
        "seed_rate_kg_ha_max": 125.0,
        "seed_rate_kg_acre_min": 40.47,
        "seed_rate_kg_acre_max": 50.59,
        "seed_rate_kg_acre_practical": "40.0 - 50.0 kg/acre",
        "spacing_row_cm": 20.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 4.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azotobacter @ 250g/10kg seed + Carboxin (Vitavax) @ 2g/kg seed",
        "rainfall_trigger_mm": 30,
        "optimal_temp_min": 10,
        "optimal_temp_max": 25,
    },

    # ── Batch 2: Kharif Cereals & Millets ──────────────────────────────────
    "kharif_jowar": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "June",
        "sowing_window_display": "June 1 - June 30",
        "seed_rate_kg_ha_min": 7.5,
        "seed_rate_kg_ha_max": 7.5,
        "seed_rate_kg_acre_min": 3.04,
        "seed_rate_kg_acre_max": 3.04,
        "seed_rate_kg_acre_practical": "3.0 kg/acre",
        "spacing_row_cm": 45.0,
        "spacing_plant_cm": 15.0,
        "depth_cm_min": 4.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azospirillum @ 250g/10kg seed + Carbendazim @ 2g/kg seed",
        "rainfall_trigger_mm": 50,
        "optimal_temp_min": 24,
        "optimal_temp_max": 35,
    },
    "maize_irrigated": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "July",
        "sowing_window_display": "June 15 - July 15",
        "seed_rate_kg_ha_min": 15.0,
        "seed_rate_kg_ha_max": 20.0,
        "seed_rate_kg_acre_min": 6.07,
        "seed_rate_kg_acre_max": 8.09,
        "seed_rate_kg_acre_practical": "6.0 - 8.0 kg/acre (15-20 kg/ha)",
        "spacing_row_cm": 60.0,
        "spacing_plant_cm": 20.0,
        "depth_cm_min": 4.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azotobacter @ 250g/10kg seed + Thiram @ 2.5g/kg seed",
        "rainfall_trigger_mm": 60,
        "optimal_temp_min": 18,
        "optimal_temp_max": 35,
    },
    "maize_rainfed": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "June",
        "sowing_window_display": "June 1 - June 30",
        "seed_rate_kg_ha_min": 15.0,
        "seed_rate_kg_ha_max": 20.0,
        "seed_rate_kg_acre_min": 6.07,
        "seed_rate_kg_acre_max": 8.09,
        "seed_rate_kg_acre_practical": "6.0 - 8.0 kg/acre",
        "spacing_row_cm": 60.0,
        "spacing_plant_cm": 20.0,
        "depth_cm_min": 4.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azotobacter @ 250g/10kg seed + Thiram @ 2.5g/kg seed",
        "rainfall_trigger_mm": 50,
        "optimal_temp_min": 18,
        "optimal_temp_max": 35,
    },
    "bajra": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "July",
        "sowing_window_display": "June 15 - July 15",
        "seed_rate_kg_ha_min": 3.75,
        "seed_rate_kg_ha_max": 5.0,
        "seed_rate_kg_acre_min": 1.52,
        "seed_rate_kg_acre_max": 2.02,
        "seed_rate_kg_acre_practical": "1.5 - 2.0 kg/acre",
        "spacing_row_cm": 45.0,
        "spacing_plant_cm": 15.0,
        "depth_cm_min": 2.0,
        "depth_cm_max": 3.0,
        "seed_treatment": "20% Common Salt Brine floatation (ergot separation) + Azospirillum @ 250g/10kg seed",
        "rainfall_trigger_mm": 35,
        "optimal_temp_min": 25,
        "optimal_temp_max": 40,
    },

    # ── Batch 3: Pulses & Oilseeds ────────────────────────────────────────
    "red_gram": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "June",
        "sowing_window_display": "June 1 - June 30",
        "seed_rate_kg_ha_min": 12.5,
        "seed_rate_kg_ha_max": 15.0,
        "seed_rate_kg_acre_min": 5.06,
        "seed_rate_kg_acre_max": 6.07,
        "seed_rate_kg_acre_practical": "5.0 - 6.0 kg/acre",
        "spacing_row_cm": 90.0,
        "spacing_plant_cm": 30.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Rhizobium @ 250g/10kg seed + Trichoderma viride @ 4g/kg seed",
        "rainfall_trigger_mm": 50,
        "optimal_temp_min": 20,
        "optimal_temp_max": 35,
    },
    "green_gram": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "June",
        "sowing_window_display": "June 1 - June 30",
        "seed_rate_kg_ha_min": 12.5,
        "seed_rate_kg_ha_max": 15.0,
        "seed_rate_kg_acre_min": 5.06,
        "seed_rate_kg_acre_max": 6.07,
        "seed_rate_kg_acre_practical": "5.0 - 6.0 kg/acre",
        "spacing_row_cm": 30.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 3.0,
        "depth_cm_max": 4.0,
        "seed_treatment": "Rhizobium @ 250g/10kg seed + Carbendazim @ 2g/kg seed",
        "rainfall_trigger_mm": 40,
        "optimal_temp_min": 22,
        "optimal_temp_max": 35,
    },
    "groundnut_rainfed": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "July",
        "sowing_window_display": "June 15 - July 15",
        "seed_rate_kg_ha_min": 100.0,
        "seed_rate_kg_ha_max": 125.0,
        "seed_rate_kg_acre_min": 40.47,
        "seed_rate_kg_acre_max": 50.59,
        "seed_rate_kg_acre_practical": "40.0 - 50.0 kg/acre (kernel basis)",
        "spacing_row_cm": 30.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Rhizobium @ 250g/10kg seed + Trichoderma @ 4g/kg seed",
        "rainfall_trigger_mm": 60,
        "optimal_temp_min": 22,
        "optimal_temp_max": 35,
    },
    "groundnut_summer": {
        "season": "summer",
        "sowing_start": "January",
        "sowing_end": "January",
        "sowing_window_display": "January 1 - January 31",
        "seed_rate_kg_ha_min": 125.0,
        "seed_rate_kg_ha_max": 150.0,
        "seed_rate_kg_acre_min": 50.59,
        "seed_rate_kg_acre_max": 60.70,
        "seed_rate_kg_acre_practical": "50.0 - 60.0 kg/acre (kernel basis)",
        "spacing_row_cm": 30.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Rhizobium @ 250g/10kg seed + Trichoderma @ 4g/kg seed",
        "rainfall_trigger_mm": 20,
        "optimal_temp_min": 22,
        "optimal_temp_max": 35,
    },
    "soybean": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "July",
        "sowing_window_display": "June 15 - July 15",
        "seed_rate_kg_ha_min": 50.0,
        "seed_rate_kg_ha_max": 62.5,
        "seed_rate_kg_acre_min": 20.23,
        "seed_rate_kg_acre_max": 25.29,
        "seed_rate_kg_acre_practical": "20.0 - 25.0 kg/acre",
        "spacing_row_cm": 30.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 3.0,
        "depth_cm_max": 4.0,
        "seed_treatment": "Bradyrhizobium japonicum @ 250g/10kg seed + Trichoderma @ 4g/kg seed",
        "rainfall_trigger_mm": 60,
        "optimal_temp_min": 20,
        "optimal_temp_max": 32,
    },

    # ── Batch 4: Commercial Crops ─────────────────────────────────────────
    "cotton_rainfed": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "July",
        "sowing_window_display": "June 15 - July 15",
        "seed_rate_kg_ha_min": 10.0,
        "seed_rate_kg_ha_max": 12.5,
        "seed_rate_kg_acre_min": 4.05,
        "seed_rate_kg_acre_max": 5.06,
        "seed_rate_kg_acre_practical": "4.0 - 5.0 kg/acre",
        "spacing_row_cm": 60.0,
        "spacing_plant_cm": 30.0,
        "depth_cm_min": 4.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azospirillum @ 250g/10kg seed + Imidacloprid 70WS @ 5g/kg seed",
        "rainfall_trigger_mm": 60,
        "optimal_temp_min": 21,
        "optimal_temp_max": 35,
    },
    "cotton_bt_irrigated": {
        "season": "kharif",
        "sowing_start": "May",
        "sowing_end": "June",
        "sowing_window_display": "May 15 - June 15",
        "seed_rate_kg_ha_min": 1.875,
        "seed_rate_kg_ha_max": 2.25,
        "seed_rate_kg_acre_min": 0.76,
        "seed_rate_kg_acre_max": 0.91,
        "seed_rate_kg_acre_practical": "2 packets/acre (900g)",
        "spacing_row_cm": 90.0,
        "spacing_plant_cm": 60.0,
        "depth_cm_min": 3.0,
        "depth_cm_max": 4.0,
        "seed_treatment": "Pre-treated hybrid seed + Azospirillum @ 250g/ha seedling dip/drench",
        "rainfall_trigger_mm": 40,
        "optimal_temp_min": 21,
        "optimal_temp_max": 35,
    },
    "chilli_byadgi": {
        "season": "kharif",
        "sowing_start": "May",
        "sowing_end": "June",
        "sowing_window_display": "Nursery: May 15 - June 15 | Transplant: June 15 - July 15",
        "transplanting_start": "June 15",
        "transplanting_end": "July 15",
        "seed_rate_kg_ha_min": 1.0,
        "seed_rate_kg_ha_max": 1.25,
        "seed_rate_kg_acre_min": 0.40,
        "seed_rate_kg_acre_max": 0.51,
        "seed_rate_kg_acre_practical": "400 - 500 g/acre (nursery)",
        "spacing_row_cm": 75.0,
        "spacing_plant_cm": 45.0,
        "depth_cm_min": 1.0,
        "depth_cm_max": 2.0,
        "seed_treatment": "Trichoderma @ 4g/kg seed + Pseudomonas fluorescens @ 10g/kg seed",
        "rainfall_trigger_mm": 50,
        "optimal_temp_min": 20,
        "optimal_temp_max": 35,
    },

    # ── Legacy Aliases for Cross-Module Compatibility ─────────────────────
    "cotton": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "July",
        "sowing_window_display": "June 15 - July 15",
        "seed_rate_kg_ha_min": 10.0,
        "seed_rate_kg_ha_max": 12.5,
        "seed_rate_kg_acre_min": 4.05,
        "seed_rate_kg_acre_max": 5.06,
        "seed_rate_kg_acre_practical": "4.0 - 5.0 kg/acre",
        "spacing_row_cm": 60.0,
        "spacing_plant_cm": 30.0,
        "depth_cm_min": 4.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azospirillum @ 250g/10kg seed",
        "rainfall_trigger_mm": 60,
        "optimal_temp_min": 21,
        "optimal_temp_max": 35,
    },
    "jowar": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "June",
        "sowing_window_display": "June 1 - June 30",
        "seed_rate_kg_ha_min": 7.5,
        "seed_rate_kg_ha_max": 7.5,
        "seed_rate_kg_acre_min": 3.04,
        "seed_rate_kg_acre_max": 3.04,
        "seed_rate_kg_acre_practical": "3.0 kg/acre",
        "spacing_row_cm": 45.0,
        "spacing_plant_cm": 15.0,
        "depth_cm_min": 4.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azospirillum @ 250g/10kg seed",
        "rainfall_trigger_mm": 50,
        "optimal_temp_min": 24,
        "optimal_temp_max": 35,
    },
    "maize": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "July",
        "sowing_window_display": "June 15 - July 15",
        "seed_rate_kg_ha_min": 15.0,
        "seed_rate_kg_ha_max": 20.0,
        "seed_rate_kg_acre_min": 6.07,
        "seed_rate_kg_acre_max": 8.09,
        "seed_rate_kg_acre_practical": "6.0 - 8.0 kg/acre",
        "spacing_row_cm": 60.0,
        "spacing_plant_cm": 20.0,
        "depth_cm_min": 4.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Azotobacter @ 250g/10kg seed",
        "rainfall_trigger_mm": 60,
        "optimal_temp_min": 18,
        "optimal_temp_max": 35,
    },
    "groundnut": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "July",
        "sowing_window_display": "June 15 - July 15",
        "seed_rate_kg_ha_min": 100.0,
        "seed_rate_kg_ha_max": 125.0,
        "seed_rate_kg_acre_min": 40.47,
        "seed_rate_kg_acre_max": 50.59,
        "seed_rate_kg_acre_practical": "40.0 - 50.0 kg/acre",
        "spacing_row_cm": 30.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Rhizobium @ 250g/10kg seed",
        "rainfall_trigger_mm": 60,
        "optimal_temp_min": 22,
        "optimal_temp_max": 35,
    },
    "sunflower": {
        "season": "rabi",
        "sowing_start": "September",
        "sowing_end": "October",
        "sowing_window_display": "September 15 - October 15",
        "seed_rate_kg_ha_min": 5.0,
        "seed_rate_kg_ha_max": 5.0,
        "seed_rate_kg_acre_min": 2.02,
        "seed_rate_kg_acre_max": 2.02,
        "seed_rate_kg_acre_practical": "2.0 - 2.5 kg/acre",
        "spacing_row_cm": 45.0,
        "spacing_plant_cm": 30.0,
        "depth_cm_min": 3.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Thiram @ 3g/kg seed",
        "rainfall_trigger_mm": 40,
        "optimal_temp_min": 20,
        "optimal_temp_max": 35,
    },
    "wheat": {
        "season": "rabi",
        "sowing_start": "October",
        "sowing_end": "November",
        "sowing_window_display": "October 15 - November 15",
        "seed_rate_kg_ha_min": 50.0,
        "seed_rate_kg_ha_max": 60.0,
        "seed_rate_kg_acre_min": 20.23,
        "seed_rate_kg_acre_max": 24.28,
        "seed_rate_kg_acre_practical": "20.0 - 25.0 kg/acre",
        "spacing_row_cm": 30.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 6.0,
        "seed_treatment": "Azotobacter @ 250g/10kg seed",
        "rainfall_trigger_mm": 40,
        "optimal_temp_min": 10,
        "optimal_temp_max": 25,
    },
    "toor_dal": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "June",
        "sowing_window_display": "June 1 - June 30",
        "seed_rate_kg_ha_min": 12.5,
        "seed_rate_kg_ha_max": 15.0,
        "seed_rate_kg_acre_min": 5.06,
        "seed_rate_kg_acre_max": 6.07,
        "seed_rate_kg_acre_practical": "5.0 - 6.0 kg/acre",
        "spacing_row_cm": 90.0,
        "spacing_plant_cm": 30.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Rhizobium @ 250g/10kg seed",
        "rainfall_trigger_mm": 50,
        "optimal_temp_min": 20,
        "optimal_temp_max": 35,
    },
    "tur_dal": {
        "season": "kharif",
        "sowing_start": "June",
        "sowing_end": "June",
        "sowing_window_display": "June 1 - June 30",
        "seed_rate_kg_ha_min": 12.5,
        "seed_rate_kg_ha_max": 15.0,
        "seed_rate_kg_acre_min": 5.06,
        "seed_rate_kg_acre_max": 6.07,
        "seed_rate_kg_acre_practical": "5.0 - 6.0 kg/acre",
        "spacing_row_cm": 90.0,
        "spacing_plant_cm": 30.0,
        "depth_cm_min": 5.0,
        "depth_cm_max": 5.0,
        "seed_treatment": "Rhizobium @ 250g/10kg seed",
        "rainfall_trigger_mm": 50,
        "optimal_temp_min": 20,
        "optimal_temp_max": 35,
    },
    "onion": {
        "season": "rabi",
        "sowing_start": "October",
        "sowing_end": "December",
        "sowing_window_display": "October - December",
        "seed_rate_kg_ha_min": 8.0,
        "seed_rate_kg_ha_max": 10.0,
        "seed_rate_kg_acre_min": 3.24,
        "seed_rate_kg_acre_max": 4.05,
        "seed_rate_kg_acre_practical": "3.5 - 4.0 kg/acre",
        "spacing_row_cm": 15.0,
        "spacing_plant_cm": 10.0,
        "depth_cm_min": 2.0,
        "depth_cm_max": 3.0,
        "seed_treatment": "Trichoderma @ 4g/kg seed",
        "rainfall_trigger_mm": 40,
        "optimal_temp_min": 15,
        "optimal_temp_max": 30,
    }
}

# ── Agricultural Market Intelligence ─────────────────────────────────────────
MARKET_THRESHOLDS = {
    "high_price": 7000,
    "medium_price": 4000,
    "high_profit": 50000,
    "medium_profit": 25000
}

MSP_SUPPORT = {
    "wheat": True,
    "jowar": True,
    "bajra": True,
    "maize": True,
    "groundnut": True,
    "cotton": False,
    "onion": False
}

YIELD_THRESHOLDS = {
    "high_yield_score": 85,
    "medium_yield_score": 70,
    "low_yield_score": 50
}

CROP_HARVEST_PROFILES = {
    "cotton": {"duration_days": 160},
    "groundnut": {"duration_days": 120},
    "onion": {"duration_days": 110},
    "jowar": {"duration_days": 125},
    "maize": {"duration_days": 120},
    "bengal_gram": {"duration_days": 110},
    "sunflower": {"duration_days": 100},
    "bajra": {"duration_days": 90},
    "wheat": {"duration_days": 130},
    "toor_dal": {"duration_days": 170},
    "soybean": {"duration_days": 105},
    "rice": {"duration_days": 135},
    "sugarcane": {"duration_days": 365}
}

# ==============================================================================
# FEATURE FLAGS & ARCHITECTURAL SANDBOX GATES
# ==============================================================================
# Controls whether Stage 4/5 uses the Milestone 4 expanded candidate evaluation
# and 3-layer decision policy (crop_selection_v2.py) or frozen Milestone 3 baseline.
# DEFAULT: False (Strictly maintains frozen baseline behavior until authorization)
ENABLE_EXPANDED_EVALUATION: bool = False

