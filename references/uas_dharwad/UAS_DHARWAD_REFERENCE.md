# 📚 UAS Dharwad — Package of Practices (PoP) Reference Guide

> **Source:** University of Agricultural Sciences, Dharwad (UAS Dharwad)  
> **Reference Document:** ಸುಧಾರಿತ ಬೇಸಾಯ ಕ್ರಮಗಳು (Improved Cultivation Practices)  
> **Official Portal:** [UAS Dharwad PoP Agriculture](https://sites.google.com/a/uasd.in/pop/pop-agriculture)  
> **Scope:** Northern Karnataka Agro-Climatic Zones (Zones 1, 2, 3, 8, 9, 10)  
> **Target Audience:** Agronomists, ML Feature Engineers, Backend Developers & Farmers  

---

## 📌 Table of Contents
1. [Unit Conversion Fundamentals (kg/ha vs kg/acre)](#1-unit-conversion-fundamentals)
2. [Soil Fertility Classification Standards](#2-soil-fertility-classification-standards)
3. [Soil-Test-Based Fertilizer Adjustment Rules](#3-soil-test-based-fertilizer-adjustment-rules)
4. [Agro-Climatic Zones of Northern Karnataka](#4-agro-climatic-zones-of-northern-karnataka)
5. [Master Crop Recommendation Matrix (NPK & Conditions)](#5-master-crop-recommendation-matrix)
6. [Secondary & Micronutrient Guidelines](#6-secondary--micronutrient-guidelines)
7. [Scientific Logic vs Legacy Algorithm Comparison](#7-scientific-logic-vs-legacy-algorithm-comparison)
8. [Backend Integration Guide (Formulas & Logic)](#8-backend-integration-guide)

---

## 1. Unit Conversion Fundamentals

In Indian agriculture:
- **Scientific research & PoP manuals** publish recommendations in **$\text{kg/ha}$** (kilograms per hectare).
- **Soil Health Cards (KVK / Dept of Agriculture)** and farmers operate in **$\text{kg/acre}$** or **$\text{kg/gunta}$**.

### Conversion Equations
$$\text{Value in kg/acre} = \frac{\text{Value in kg/ha}}{2.471} \approx \text{Value in kg/ha} \times 0.4047$$

$$\text{Value in kg/ha} = \text{Value in kg/acre} \times 2.471$$

| Unit Scale | 1 Hectare | 1 Acre | 1 Gunta |
|---|---|---|---|
| **Hectare** | 1.000 ha | 0.4047 ha | 0.0101 ha |
| **Acre** | 2.471 acres | 1.000 acre | 0.025 acres |
| **Gunta** | 98.84 guntas | 40.0 guntas | 1.000 gunta |

---

## 2. Soil Fertility Classification Standards

UAS Dharwad defines official threshold limits for soil test values in Northern Karnataka. Soil test results must be categorized into **Low**, **Medium**, or **High** rating bins:

| Parameter | Unit (per ha) | Unit (per acre) | 🔴 Low | 🟡 Medium | 🟢 High |
|---|---|---|---|---|---|
| **Organic Carbon (OC)** | $\%$ | $\%$ | $< 0.50\%$ | $0.50 - 0.75\%$ | $> 0.75\%$ |
| **Available Nitrogen (N)** | $\text{kg/ha}$ | $\text{kg/acre}$ | $< 280$ ($< 113$) | $280 - 560$ ($113 - 227$) | $> 560$ ($> 227$) |
| **Available Phosphorus ($\text{P}_2\text{O}_5$)** | $\text{kg/ha}$ | $\text{kg/acre}$ | $< 23$ ($< 9.3$) | $23 - 56$ ($9.3 - 22.7$) | $> 56$ ($> 22.7$) |
| **Available Potassium ($\text{K}_2\text{O}$)** | $\text{kg/ha}$ | $\text{kg/acre}$ | $< 140$ ($< 56.7$) | $140 - 336$ ($56.7 - 136$) | $> 336$ ($> 136$) |
| **Available Sulphur (S)** | $\text{ppm}$ or $\text{mg/kg}$ | $\text{ppm}$ | $< 10.0$ | $10.0 - 20.0$ | $> 20.0$ |
| **Zinc (Zn - DTPA)** | $\text{ppm}$ | $\text{ppm}$ | $< 0.60$ | $0.60 - 1.20$ | $> 1.20$ |
| **Iron (Fe - DTPA)** | $\text{ppm}$ | $\text{ppm}$ | $< 4.50$ | $4.50 - 9.00$ | $> 9.00$ |

### Soil Reaction (pH) & Electrical Conductivity (EC)

| Parameter | Category | Range | Agronomic Implication |
|---|---|---|---|
| **pH (Soil Reaction)** | Strongly Acidic | $< 5.5$ | Needs liming ($\text{CaCO}_3$); P fixation high |
| | Moderately Acidic | $5.5 - 6.5$ | Good for tea/potato, moderate for cereals |
| | **Optimal / Neutral** | $\mathbf{6.5 - 7.5}$ | **Ideal nutrient availability window** |
| | Moderately Alkaline | $7.6 - 8.5$ | Calcareous black soils; micro-nutrient lock |
| | Strongly Alkaline / Sodic | $> 8.5$ | Needs Gypsum ($\text{CaSO}_4$); low permeability |
| **EC (Salinity)** | Normal | $< 1.0\ \text{dS/m}$ | Suitable for all crops |
| | Critical | $1.0 - 2.0\ \text{dS/m}$ | Sensitive crops suffer germination delay |
| | Saline | $> 2.0\ \text{dS/m}$ | Requires leaching & salt-tolerant crops |

---

## 3. Soil-Test-Based Fertilizer Adjustment Rules

Instead of applying standard Recommended Dose of Fertilizers (RDF) blindly, UAS Dharwad mandates adjusting the application dose based on soil status:

```
                  ┌──────────────────────────────┐
                  │ Soil Test Category (N, P, K) │
                  └──────────────┬───────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         ▼                       ▼                       ▼
    🔴 LOW Soil             🟡 MEDIUM Soil          🟢 HIGH Soil
  (Soil is deficit)       (Standard benchmark)    (Soil has reserves)
         │                       │                       │
         ▼                       ▼                       ▼
   Dose = RDF + 25%         Dose = 100% RDF         Dose = RDF - 25%
```

### Mathematical Formula:
$$\text{Adjusted Requirement} = \text{RDF} \times \text{Adjustment Factor}$$

$$\text{Adjustment Factor} = \begin{cases} 
1.25 & \text{if Soil Test is LOW} \\ 
1.00 & \text{if Soil Test is MEDIUM} \\ 
0.75 & \text{if Soil Test is HIGH} 
\end{cases}$$

---

## 4. Agro-Climatic Zones of Northern Karnataka

Northern Karnataka is split into specialized agricultural zones characterized by rainfall, soil depth, and topography:

| Zone Code | Zone Name | Representative Districts | Annual Rainfall | Dominant Soil Types | Major Recommended Crops |
|---|---|---|---|---|---|
| **Zone 1** | North Eastern Transition Zone | Bidar, parts of Kalaburagi | $750 - 900\text{ mm}$ | Red loams, Shallow-to-medium black | Red gram (Pigeonpea), Jowar, Soybean, Sugarcane |
| **Zone 2** | North Eastern Dry Zone | Kalaburagi, Yadgir, Raichur | $600 - 750\text{ mm}$ | Deep black cracking clay (Vertisols) | Cotton, Bengal gram, Sunflower, Bajra, Red gram |
| **Zone 3** | Northern Dry Zone | Vijayapura, Bagalkote, Gadag, Koppal, Ballari, Belagavi (East) | $450 - 600\text{ mm}$ | Medium-to-deep black, red sandy | Rabi Jowar, Bengal gram, Cotton, Bajra, Groundnut, Maize, Pomegranate |
| **Zone 8** | Northern Transition Zone | Dharwad, Belagavi (West), Haveri | $700 - 1000\text{ mm}$ | Mixed red and medium black | Maize, Soybean, Cotton, Groundnut, Wheat, Chilli |
| **Zone 9** | Hilly Zone (Malnad) | Uttara Kannada, parts of Belagavi/Haveri border | $> 1000\text{ mm}$ | Laterite and red clay | Paddy, Arecanut, Ginger, Pepper, Sugarcane |
| **Zone 10** | Coastal Zone | Uttara Kannada Coastal belt | $> 3000\text{ mm}$ | Coastal sandy alluvium, Laterite | Paddy, Coconut, Cashew |

---

## 5. Master Crop Recommendation Matrix

This table synthesizes UAS Dharwad PoP standards for key crops across Northern Karnataka:

### A. Cereals & Millets

| Crop | Kannada Name | Season | Cultivation Type | UAS RDF (kg/ha) [N:P:K] | Converted RDF (kg/acre) [N:P:K] | Soil Preference | Optimum pH | Suitable Zones |
|---|---|---|---|---|---|---|---|---|
| **Maize (Hybrids)** | ಮೆಕ್ಕೆಜೋಳ | Kharif / Rabi | Irrigated | **$150 : 75 : 40$** | $60.7 : 30.4 : 16.2$ | Well-drained loamy/black | $6.0 - 7.5$ | 3, 8, 1 |
| **Maize (Rainfed)** | ಮೆಕ್ಕೆಜೋಳ | Kharif | Rainfed | **$100 : 50 : 25$** | $40.5 : 20.2 : 10.1$ | Medium black, loamy | $6.0 - 7.5$ | 8, 3 |
| **Rabi Jowar** | ರಾಗಿ/ಹಿಂಗಾರು ಜೋಳ | Rabi | Rainfed / Conserved moisture | **$50 : 25 : 0$** | $20.2 : 10.1 : 0.0$ | Deep black (moisture retentive) | $6.5 - 8.5$ | 2, 3 |
| **Kharif Jowar** | ಮುಂಗಾರು ಜೋಳ | Kharif | Rainfed | **$60 : 30 : 20$** | $24.3 : 12.1 : 8.1$ | Medium to deep black | $6.5 - 8.0$ | 1, 2, 3, 8 |
| **Bajra (Pearl Millet)**| ಸಜ್ಜೆ | Kharif / Summer | Rainfed | **$50 : 25 : 0$** | $20.2 : 10.1 : 0.0$ | Light sandy loam, shallow | $6.0 - 8.0$ | 2, 3 |
| **Wheat (Irrigated/Bread)**| ಗೋಧಿ | Rabi | Irrigated | **$100 : 50 : 50$** | $40.5 : 20.2 : 20.2$ | Medium to deep black | $6.5 - 7.8$ | 3, 8 |
| **Wheat (Rainfed/Durum)**| ಕಪ್ಪು ಗೋಧಿ / ಸಾಂಬಾ ಗೋಧಿ | Rabi | Conserved moisture | **$40 : 20 : 0$** | $16.2 : 8.1 : 0.0$ | Heavy black soil | $7.0 - 8.2$ | 2, 3 |
| **Paddy (Rice)** | ಭತ್ತ | Kharif / Summer | Irrigated (Transplanted) | **$100 : 50 : 50$** | $40.5 : 20.2 : 20.2$ | Heavy clay, alluvial | $5.5 - 7.0$ | 8, 9, 10 |

---

### B. Pulses (Legumes)

| Crop | Kannada Name | Season | Cultivation Type | UAS RDF (kg/ha) [N:P:K] | Converted RDF (kg/acre) [N:P:K] | Soil Preference | Optimum pH | Suitable Zones |
|---|---|---|---|---|---|---|---|---|
| **Red Gram (Pigeonpea)** | ತೊಗರಿ | Kharif | Rainfed / Protective irr. | **$25 : 50 : 0$** | $10.1 : 20.2 : 0.0$ | Well drained medium to deep black | $6.5 - 7.8$ | 1, 2, 3 |
| **Bengal Gram (Chickpea)**| ಕಡಲೆ | Rabi | Residual moisture | **$10 : 25 : 0$** | $4.0 : 10.1 : 0.0$ | Medium to heavy black | $6.8 - 8.2$ | 2, 3, 8 |
| **Green Gram (Moong)** | ಹೆಸರು | Early Kharif | Rainfed | **$12.5 : 25 : 0$** | $5.1 : 10.1 : 0.0$ | Loam, well drained light black | $6.5 - 7.5$ | 1, 2, 3, 8 |
| **Black Gram (Urad)** | ಉದ್ದು | Kharif | Rainfed | **$12.5 : 25 : 0$** | $5.1 : 10.1 : 0.0$ | Fertile loamy to black | $6.5 - 7.5$ | 1, 2, 3, 8 |
| **Cowpea** | ಅಲಸಂದಿ | Kharif | Rainfed | **$25 : 50 : 25$** | $10.1 : 20.2 : 10.1$ | Red loams, light black | $5.5 - 7.5$ | 1, 2, 3, 8 |

---

### C. Oilseeds & Commercial Crops

| Crop | Kannada Name | Season | Cultivation Type | UAS RDF (kg/ha) [N:P:K] | Converted RDF (kg/acre) [N:P:K] | Soil Preference | Optimum pH | Suitable Zones |
|---|---|---|---|---|---|---|---|---|
| **Cotton (Bt Hybrids)** | ಹತ್ತಿ | Kharif | Irrigated | **$150 : 75 : 75$** | $60.7 : 30.4 : 30.4$ | Deep black soil (Vertisols) | $6.5 - 8.5$ | 2, 3, 8 |
| **Cotton (Rainfed)** | ಹತ್ತಿ | Kharif | Rainfed | **$80 : 40 : 40$** | $32.4 : 16.2 : 16.2$ | Medium to deep black | $6.5 - 8.2$ | 2, 3, 8 |
| **Groundnut (Rainfed)** | ಶೇಂಗಾ / ನೆಲಗಡಲೆ | Kharif | Rainfed | **$25 : 50 : 25$** | $10.1 : 20.2 : 10.1$ | Light sandy loam, red soil | $6.0 - 7.2$ | 3, 8 |
| **Groundnut (Summer/Irr)**| ಶೇಂಗಾ / ನೆಲಗಡಲೆ | Summer | Irrigated | **$25 : 75 : 25$** | $10.1 : 30.4 : 10.1$ | Sandy loam | $6.0 - 7.2$ | 2, 3 |
| **Soybean** | ಸೋಯಾಬೀನ್ | Kharif | Rainfed | **$35 : 80 : 35$** | $14.2 : 32.4 : 14.2$ | Fertile medium black | $6.5 - 7.5$ | 1, 8 |
| **Sunflower** | ಸೂರ್ಯಕಾಂತಿ | Kharif / Rabi | Rainfed / Irrigated | **$60 : 75 : 60$** | $24.3 : 30.4 : 24.3$ | Medium to deep black | $6.5 - 8.0$ | 2, 3, 8 |
| **Sugarcane (Plant)** | ಕಬ್ಬು | Annual | Irrigated | **$250 : 100 : 125$** | $101.2 : 40.5 : 50.6$ | Deep fertile loamy/clay | $6.5 - 8.0$ | 1, 3, 8 |
| **Chilli (Byadgi)** | ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ | Kharif | Rainfed / Protective | **$100 : 50 : 50$** | $40.5 : 20.2 : 20.2$ | Red loamy, black | $6.0 - 7.5$ | 8, 3 |

---

## 6. Secondary & Micronutrient Guidelines

UAS Dharwad emphasizes that high NPK without micronutrient management leads to yield stagnation:

1. **Zinc Sulphate ($\text{ZnSO}_4 \cdot 7\text{H}_2\text{O}$)**:
   - For Maize, Paddy, and Bt Cotton: Apply **$15 - 25\ \text{kg/ha}$** ($6 - 10\ \text{kg/acre}$) once every 2 years.
   - For standing crop deficiency: Foliar spray of $0.5\%\ \text{ZnSO}_4 + 0.25\%\ \text{slaked lime}$.
2. **Gypsum ($\text{CaSO}_4 \cdot 2\text{H}_2\text{O}$)**:
   - Groundnut: Apply **$500\ \text{kg/ha}$** ($200\ \text{kg/acre}$) at 30–40 days after sowing (flowering/pegging stage) for pod filling and oil enhancement.
   - Sodic Soil Reclamation: $2 - 5\ \text{tonnes/ha}$ depending on Exchangeable Sodium Percentage (ESP).
3. **Ferrous Sulphate ($\text{FeSO}_4$)**:
   - In calcareous black soils with high pH ($> 8.0$), spray $0.5\%\ \text{FeSO}_4$ for lime-induced iron chlorosis in Groundnut, Sugarcane, and Bengal gram.
4. **Borax (Boron)**:
   - Sunflower & Pomegranate: Apply $5 - 10\ \text{kg/ha}$ ($2 - 4\ \text{kg/acre}$) in soil or foliar spray $0.2\%$ at ray-floret opening for seed filling.

---

## 7. Scientific Logic vs Legacy Algorithm Comparison

### The Common Legacy Mistake (Distance Penalty on NPK)
In many student/toy projects, crop suitability is calculated as:
$$\text{Penalty} = |\text{Soil\_N} - \text{Crop\_N}| + |\text{Soil\_P} - \text{Crop\_P}| + |\text{Soil\_K} - \text{Crop\_K}|$$

**Why this is scientifically invalid:**
1. A farmer having high nitrogen (e.g., $400\ \text{kg/ha}$) was penalized for selecting pulses like Bengal Gram (which needs only $10\ \text{kg/ha}$ N), even though the soil is great for the crop!
2. Crop NPK numbers in research papers represent **fertilizer doses to apply from fertilizer bags**, NOT the minimum soil test reading required.

### The Correct UAS Dharwad Agronomic Model
1. **Crop Suitability**: Determined by **Agro-climatic Zone + Season + Soil Type + pH + Water/Irrigation availability**.
2. **Fertilizer Recommendation**: Once the best crops are selected, calculate the **custom bag requirement** based on farmer's soil test category (Low/Medium/High adjustments).

```
┌────────────────────────────────────────────────────────────────────────┐
│                        AGRONOMIC RECOMMENDATION ENGINE                 │
├────────────────────────────────────────────────────────────────────────┤
│ INPUTS: Zone, Season, Soil Texture, pH, Water Status, Soil N-P-K (Lab) │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Filter Crops by Zone, Season, Soil Suitability & pH Tolerance       │
│ 2. Score Candidates by Farmer Preferences & Market Economics          │
│ 3. Rank & Select Top 3 Suitable Crops                                  │
│ 4. For each selected crop:                                             │
│    - Lookup Base RDF (kg/ha or kg/acre)                                │
│    - Classify Farmer's N, P, K as [LOW, MEDIUM, HIGH]                 │
│    - Apply Adjustment Multiplier (1.25, 1.00, or 0.75)                 │
│    - Compute Final Fertilizer Bag Plan (Urea, DAP, MOP, Complex)       │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 8. Backend Integration Guide

### Python Helper Snippet for Fertilizer Adjustment

```python
"""
UAS Dharwad Agronomic Logic Helper Module
"""

# Thresholds in kg/ha
SOIL_THRESHOLDS_HA = {
    'N': {'low': 280.0, 'high': 560.0},
    'P': {'low': 23.0, 'high': 56.0},
    'K': {'low': 140.0, 'high': 336.0},
    'OC': {'low': 0.50, 'high': 0.75},
}

# Thresholds in kg/acre
SOIL_THRESHOLDS_ACRE = {
    'N': {'low': 113.3, 'high': 226.6},
    'P': {'low': 9.3, 'high': 22.7},
    'K': {'low': 56.7, 'high': 136.0},
    'OC': {'low': 0.50, 'high': 0.75},
}

def classify_nutrient(value: float, nutrient: str, unit: str = 'kg/acre') -> str:
    """Classifies soil test value into LOW, MEDIUM, or HIGH."""
    tbl = SOIL_THRESHOLDS_ACRE if unit == 'kg/acre' else SOIL_THRESHOLDS_HA
    thresholds = tbl.get(nutrient)
    if not thresholds:
        return 'MEDIUM'
    
    if value < thresholds['low']:
        return 'LOW'
    elif value > thresholds['high']:
        return 'HIGH'
    else:
        return 'MEDIUM'

def get_adjusted_fertilizer_dose(base_rdf: float, status: str) -> float:
    """
    Applies UAS Dharwad 25% adjustment rule:
    - LOW soil: +25% RDF
    - MEDIUM soil: 100% RDF
    - HIGH soil: -25% RDF
    """
    multipliers = {
        'LOW': 1.25,
        'MEDIUM': 1.00,
        'HIGH': 0.75
    }
    return round(base_rdf * multipliers.get(status, 1.0), 2)
```

---
*Created as official project reference for the Major Project Agro-Advisory System.*
