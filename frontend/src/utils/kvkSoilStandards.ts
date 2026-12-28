// ─── ICAR - K.H. Patil Krishi Vigyan Kendra (KVK), Hulkoti, Gadag Standards ───
// Ground Truth from Official Soil Health Card (ಮಣ್ಣು ಆರೋಗ್ಯ ಪತ್ರ)

export interface NutrientStatus {
  level: 'low' | 'medium' | 'high' | 'acidic' | 'neutral' | 'mild_alkaline' | 'medium_alkaline' | 'hazardous_alkaline';
  badgeEn: string;
  badgeKn: string;
  badgeHi: string;
  rangeText: string;
  color: 'emerald' | 'amber' | 'rose' | 'blue' | 'purple' | 'orange';
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export const KVK_BENCHMARKS = {
  nitrogen: {
    unit: 'kg/acre',
    unitKn: 'ಕೆ.ಜಿ./ಎಕರೆ',
    lowMax: 112,
    mediumMax: 224,
    ranges: {
      low: '< 112 kg/acre',
      medium: '112 – 224 kg/acre',
      high: '> 224 kg/acre'
    }
  },
  phosphorus: {
    unit: 'kg/acre',
    unitKn: 'ಕೆ.ಜಿ./ಎಕರೆ',
    lowMax: 8,
    mediumMax: 20,
    ranges: {
      low: '< 8 kg/acre',
      medium: '8 – 20 kg/acre',
      high: '> 20 kg/acre'
    }
  },
  potassium: {
    unit: 'kg/acre',
    unitKn: 'ಕೆ.ಜಿ./ಎಕರೆ',
    lowMax: 57,
    mediumMax: 134,
    ranges: {
      low: '< 57 kg/acre',
      medium: '57 – 134 kg/acre',
      high: '> 134 kg/acre'
    }
  },
  ph: {
    unit: 'pH',
    ranges: {
      acidic: '< 6.5',
      neutral: '6.5 – 7.5',
      mildAlkaline: '7.5 – 8.0',
      mediumAlkaline: '8.0 – 8.5',
      hazardousAlkaline: '> 8.5'
    }
  },
  organicCarbon: {
    unit: '%',
    unitKn: '%',
    lowMax: 0.50,
    mediumMax: 0.75,
    ranges: {
      low: '< 0.50%',
      medium: '0.50 – 0.75%',
      high: '> 0.75%'
    }
  }
};

export function getKvkNitrogenStatus(val: number): NutrientStatus {
  if (val < 112) {
    return {
      level: 'low',
      badgeEn: 'Low (<112)',
      badgeKn: 'ಕಡಿಮೆ (<112)',
      badgeHi: 'कम (<112)',
      rangeText: '< 112 kg/acre',
      color: 'rose',
      bgClass: 'bg-rose-500/10 dark:bg-rose-500/20',
      textClass: 'text-rose-600 dark:text-rose-400',
      borderClass: 'border-rose-500/30'
    };
  }
  if (val <= 224) {
    return {
      level: 'medium',
      badgeEn: 'Medium (112–224) • Optimal',
      badgeKn: 'ಮಧ್ಯಮ (112–224) • ಆದರ್ಶ',
      badgeHi: 'मध्यम (112–224) • इष्टतम',
      rangeText: '112 – 224 kg/acre',
      color: 'emerald',
      bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/20',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      borderClass: 'border-emerald-500/30'
    };
  }
  return {
    level: 'high',
    badgeEn: 'High (>224)',
    badgeKn: 'ಉತ್ತಮ (>224)',
    badgeHi: 'अधिक (>224)',
    rangeText: '> 224 kg/acre',
    color: 'purple',
    bgClass: 'bg-purple-500/10 dark:bg-purple-500/20',
    textClass: 'text-purple-600 dark:text-purple-400',
    borderClass: 'border-purple-500/30'
  };
}

export function getKvkPhosphorusStatus(val: number): NutrientStatus {
  if (val < 8) {
    return {
      level: 'low',
      badgeEn: 'Low (<8)',
      badgeKn: 'ಕಡಿಮೆ (<8)',
      badgeHi: 'कम (<8)',
      rangeText: '< 8 kg/acre',
      color: 'rose',
      bgClass: 'bg-rose-500/10 dark:bg-rose-500/20',
      textClass: 'text-rose-600 dark:text-rose-400',
      borderClass: 'border-rose-500/30'
    };
  }
  if (val <= 20) {
    return {
      level: 'medium',
      badgeEn: 'Medium (8–20) • Optimal',
      badgeKn: 'ಮಧ್ಯಮ (8–20) • ಆದರ್ಶ',
      badgeHi: 'मध्यम (8–20) • इष्टतम',
      rangeText: '8 – 20 kg/acre',
      color: 'emerald',
      bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/20',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      borderClass: 'border-emerald-500/30'
    };
  }
  return {
    level: 'high',
    badgeEn: 'High (>20)',
    badgeKn: 'ಉತ್ತಮ (>20)',
    badgeHi: 'अधिक (>20)',
    rangeText: '> 20 kg/acre',
    color: 'purple',
    bgClass: 'bg-purple-500/10 dark:bg-purple-500/20',
    textClass: 'text-purple-600 dark:text-purple-400',
    borderClass: 'border-purple-500/30'
  };
}

export function getKvkPotassiumStatus(val: number): NutrientStatus {
  if (val < 57) {
    return {
      level: 'low',
      badgeEn: 'Low (<57)',
      badgeKn: 'ಕಡಿಮೆ (<57)',
      badgeHi: 'कम (<57)',
      rangeText: '< 57 kg/acre',
      color: 'rose',
      bgClass: 'bg-rose-500/10 dark:bg-rose-500/20',
      textClass: 'text-rose-600 dark:text-rose-400',
      borderClass: 'border-rose-500/30'
    };
  }
  if (val <= 134) {
    return {
      level: 'medium',
      badgeEn: 'Medium (57–134) • Optimal',
      badgeKn: 'ಮಧ್ಯಮ (57–134) • ಆದರ್ಶ',
      badgeHi: 'मध्यम (57–134) • इष्टतम',
      rangeText: '57 – 134 kg/acre',
      color: 'emerald',
      bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/20',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      borderClass: 'border-emerald-500/30'
    };
  }
  return {
    level: 'high',
    badgeEn: 'High (>134)',
    badgeKn: 'ಉತ್ತಮ (>134)',
    badgeHi: 'अधिक (>134)',
    rangeText: '> 134 kg/acre',
    color: 'purple',
    bgClass: 'bg-purple-500/10 dark:bg-purple-500/20',
    textClass: 'text-purple-600 dark:text-purple-400',
    borderClass: 'border-purple-500/30'
  };
}

export function getKvkPhStatus(val: number): NutrientStatus {
  if (val < 6.5) {
    return {
      level: 'acidic',
      badgeEn: 'Acidic (<6.5)',
      badgeKn: 'ಆಮ್ಲೀಯ (<6.5)',
      badgeHi: 'अम्लीय (<6.5)',
      rangeText: '< 6.5',
      color: 'amber',
      bgClass: 'bg-amber-500/10 dark:bg-amber-500/20',
      textClass: 'text-amber-600 dark:text-amber-400',
      borderClass: 'border-amber-500/30'
    };
  }
  if (val <= 7.5) {
    return {
      level: 'neutral',
      badgeEn: 'Neutral (6.5–7.5) • Ideal',
      badgeKn: 'ತಟಸ್ಥ (6.5–7.5) • ಆದರ್ಶ',
      badgeHi: 'तटस्थ (6.5–7.5) • आदर्श',
      rangeText: '6.5 – 7.5',
      color: 'emerald',
      bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/20',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      borderClass: 'border-emerald-500/30'
    };
  }
  if (val <= 8.0) {
    return {
      level: 'mild_alkaline',
      badgeEn: 'Mild Alkaline (7.5–8.0)',
      badgeKn: 'ಕ್ಷಾರ (7.5–8.0)',
      badgeHi: 'हल्का क्षारीय (7.5–8.0)',
      rangeText: '7.5 – 8.0',
      color: 'amber',
      bgClass: 'bg-amber-500/10 dark:bg-amber-500/20',
      textClass: 'text-amber-600 dark:text-amber-400',
      borderClass: 'border-amber-500/30'
    };
  }
  if (val <= 8.5) {
    return {
      level: 'medium_alkaline',
      badgeEn: 'Medium Alkaline (8.0–8.5)',
      badgeKn: 'ಮಧ್ಯಮ ಕ್ಷಾರ (8.0–8.5)',
      badgeHi: 'मध्यम क्षारीय (8.0–8.5)',
      rangeText: '8.0 – 8.5',
      color: 'orange',
      bgClass: 'bg-orange-500/10 dark:bg-orange-500/20',
      textClass: 'text-orange-600 dark:text-orange-400',
      borderClass: 'border-orange-500/30'
    };
  }
  return {
    level: 'hazardous_alkaline',
    badgeEn: 'Hazardous Alkaline (>8.5)',
    badgeKn: 'ಹಾನಿಕಾರಕ (>8.5)',
    badgeHi: 'हानिकारक क्षारीय (>8.5)',
    rangeText: '> 8.5',
    color: 'rose',
    bgClass: 'bg-rose-500/10 dark:bg-rose-500/20',
    textClass: 'text-rose-600 dark:text-rose-400',
    borderClass: 'border-rose-500/30'
  };
}

export function getKvkEcStatus(val: number): NutrientStatus {
  if (val < 1.0) {
    return {
      level: 'medium',
      badgeEn: 'Normal (<1.0) • Non-saline',
      badgeKn: 'ಸಾಮಾನ್ಯ (<1.0) • ಲವಣರಹಿತ',
      badgeHi: 'सामान्य (<1.0) • लवणरहित',
      rangeText: '< 1.0 dS/m',
      color: 'emerald',
      bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/20',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      borderClass: 'border-emerald-500/30'
    };
  }
  if (val <= 2.0) {
    return {
      level: 'low',
      badgeEn: 'Critical (1.0–2.0) • Slightly Saline',
      badgeKn: 'ಮಧ್ಯಮ (1.0–2.0) • ಸ್ವಲ್ಪ ಲವಣ',
      badgeHi: 'मध्यम (1.0–2.0) • थोड़ा लवणीय',
      rangeText: '1.0 – 2.0 dS/m',
      color: 'amber',
      bgClass: 'bg-amber-500/10 dark:bg-amber-500/20',
      textClass: 'text-amber-600 dark:text-amber-400',
      borderClass: 'border-amber-500/30'
    };
  }
  return {
    level: 'high',
    badgeEn: 'High (>2.0) • Saline',
    badgeKn: 'ಹೆಚ್ಚು (>2.0) • ಲವಣಯುಕ್ತ',
    badgeHi: 'अधिक (>2.0) • लवणीय',
    rangeText: '> 2.0 dS/m',
    color: 'rose',
    bgClass: 'bg-rose-500/10 dark:bg-rose-500/20',
    textClass: 'text-rose-600 dark:text-rose-400',
    borderClass: 'border-rose-500/30'
  };
}

export function getKvkOcStatus(val: number): NutrientStatus {
  if (val < 0.50) {
    return {
      level: 'low',
      badgeEn: 'Low (<0.50%)',
      badgeKn: 'ಕಡಿಮೆ (<0.50%)',
      badgeHi: 'कम (<0.50%)',
      rangeText: '< 0.50%',
      color: 'rose',
      bgClass: 'bg-rose-500/10 dark:bg-rose-500/20',
      textClass: 'text-rose-600 dark:text-rose-400',
      borderClass: 'border-rose-500/30'
    };
  }
  if (val <= 0.75) {
    return {
      level: 'medium',
      badgeEn: 'Medium (0.50–0.75%) • Optimal',
      badgeKn: 'ಮಧ್ಯಮ (0.50–0.75%) • ಆದರ್ಶ',
      badgeHi: 'मध्यम (0.50–0.75%) • इष्टतम',
      rangeText: '0.50 – 0.75%',
      color: 'emerald',
      bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/20',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      borderClass: 'border-emerald-500/30'
    };
  }
  return {
    level: 'high',
    badgeEn: 'High (>0.75%)',
    badgeKn: 'ಉತ್ತಮ (>0.75%)',
    badgeHi: 'अधिक (>0.75%)',
    rangeText: '> 0.75%',
    color: 'purple',
    bgClass: 'bg-purple-500/10 dark:bg-purple-500/20',
    textClass: 'text-purple-600 dark:text-purple-400',
    borderClass: 'border-purple-500/30'
  };
}

