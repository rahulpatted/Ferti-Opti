# FertiOpt-AI - Smart Farming Decision Support System

A comprehensive AI-powered system for intelligent crop selection, fertilizer optimization, and profit estimation.

## Project Structure

```
FertiOpt-AI/
│
├── start_dev.py             # Dev stack launcher (FastAPI + Vite React)
│
├── backend/
│   ├── main.py             # Backend CLI entry point
│   ├── api/                # FastAPI REST endpoints & schemas
│   ├── modules/            # Agronomic intelligence engines
│   ├── pipeline/           # 15-stage unified pipeline
│   ├── schemas/            # Pydantic data schemas
│   ├── utils/              # Validators, calculations & error handling
│   └── config/             # Settings, regional pricing & crop data
├── frontend/               # React/TypeScript UI
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── contexts/
│   │   └── App.tsx
│   └── package.json
│
├── outputs/
│   ├── reports/           # Generated reports
│   └── logs/              # Application logs
│
├── tests/                 # Comprehensive pytest test suite
│
├── requirements.txt       # Python dependencies
└── README.md             # This file
```

## Features

### 📌 Module 1: Crop Recommendation
- Analyzes soil NPK levels, pH, rainfall, and season
- Scores crops against requirements
- Provides confidence percentage and suitability rating
- Suggests top 3 alternative crops
- Multi-language support (English, Hindi, Kannada)

### 🌾 Module 2: Fertilizer Optimizer
- Calculates precise fertilizer requirements (Urea, DAP, MOP)
- Accounts for nutrient absorption efficiency
- Provides application timing advice
- Generates severity level assessment
- Considers pH recommendations

### 💰 Module 3: Profit Estimation
- Calculates cultivation costs per hectare
- Estimates yield and revenue
- Computes net profit and ROI
- Classifies profitability levels
- Provides per-acre breakdown

### 🤖 Additional Features
- Multi-language support (3 languages)
- Smart advisory system
- Risk assessment
- Nutrient efficiency modeling
- Economic viability analysis

## Installation

### Requirements
- Python 3.10+
- Node.js 18+ (for frontend)

### Setup

1. Clone repository
```bash
git clone <repo-url>
cd FertiOpt-AI
```

2. Install Python dependencies
```bash
pip install -r requirements.txt
```

3. Install frontend dependencies
```bash
cd frontend
npm install
cd ..
```

## Usage

### Option 1: One-Click Launch (Recommended for Windows)
Double-click **`run_app.bat`** in the project root, or run:
```bash
python start_dev.py
```
This automatically:
- Launches the FastAPI backend (`uvicorn backend.api.server:app --port 8000 --reload`)
- Launches the React Vite frontend (`npm run dev`)
- Opens `http://localhost:5173` in your default browser

### Option 2: Run in Separate Terminals (Manual)

**Terminal 1 — Backend (from project root):**
```bash
uvicorn backend.api.server:app --reload --port 8000
```
- API & Swagger Docs: http://127.0.0.1:8000/docs

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
- Dashboard: http://localhost:5173

> **Why is the backend required?**  
> FertiOpt-AI uses a client-server architecture. The browser (React) handles user inputs and visualizations, while the Python backend executes the scientific 15-stage agronomic pipeline (Gadag regional soil models, NPK nutrient loss kinetics, weather stress modeling, and AI advisory). The frontend strictly prohibits hallucinating or faking agricultural data; without the backend running, advanced intelligence sections will show as "Unavailable".

### Backend CLI Interface (Terminal-only analysis)
```bash
python backend/main.py
```

## API Usage

### Python Module Usage
```python
from backend.modules import recommend_crop, fertilizer_optimizer, estimate_profit

# Get crop recommendation
crop_result = recommend_crop(
    soil_n=50, soil_p=40, soil_k=40,
    soil_ph=6.5, rainfall=600,
    season='kharif', soil_type='loamy'
)

# Get fertilizer plan
fert_plan = fertilizer_optimizer(
    crop='maize',
    soil_n=50, soil_p=40, soil_k=40, soil_ph=6.5
)

# Estimate profit
profit = estimate_profit('maize', fert_plan, area_hectares=1.0)
```

## Supported Crops
- Maize
- Wheat
- Rice
- Cotton
- Sugarcane
- Jowar
- Bajra
- Groundnut
- Sunflower
- Bengal Gram
- Toor Dal
- Soybean

## Languages Supported
- 🇬🇧 English (en)
- 🇮🇳 Hindi (hi)
- 🇮🇳 Kannada (kn)

## Testing

Run unit tests:
```bash
python -m pytest tests/
```

Individual test suites:
```bash
python -m pytest tests/test_crop.py
python -m pytest tests/test_fertilizer.py
python -m pytest tests/test_pipeline.py
```

## Input Parameters

### Soil Data
- **Nitrogen (N)**: 0-200 kg/ha
- **Phosphorus (P)**: 0-100 kg/ha
- **Potassium (K)**: 0-100 kg/ha
- **pH**: 0-14 (optimal: 6.0-7.5)

### Farm Details
- **Rainfall**: Annual rainfall in mm/year
- **Season**: kharif (monsoon), rabi (winter), annual
- **Soil Type**: black, loamy, red, sandy, clayey
- **Area**: Farm size in acres or hectares

## Algorithm Details

### Crop Scoring Algorithm
```
Score = (Normalized Deficit × 100) + pH Penalty + Rainfall Penalty 
         + Season Penalty + Soil Type Penalty - Diversity Bonus
```

### Fertilizer Calculation
- Accounts for 50% nitrogen, 30% phosphorus, 60% potassium uptake efficiency
- DAP (18% N, 46% P), Urea (46% N), MOP (60% K)
- Automatic adjustments based on soil pH

### Profit Model
```
Revenue = Yield × Market Price
Cost = Base Cost + Fertilizer Cost
ROI = (Net Profit / Total Cost) × 100
```

## Future Enhancements
- Real-time weather API integration
- Machine learning crop prediction
- Historical yield analysis
- Market price forecasting
- Mobile app (iOS/Android)
- IoT sensor integration

## Contributing
Contributions welcome! Please submit pull requests or open issues for bugs and feature requests.

## License
MIT License - see LICENSE file for details

## Author
FertiOpt-AI Development Team

## Support
For support, email: support@fertiopt-ai.com
