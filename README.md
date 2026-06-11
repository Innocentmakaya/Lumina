markdown# Lumina — Autonomous EDA Platform

Lumina is an interactive Exploratory Data Analysis (EDA) platform that helps analysts understand, clean, and prepare any dataset for analysis — without writing a single line of code.

---

## Architecture Overview

Lumina follows a clean three-layer architecture with strict separation of concerns:
┌─────────────────────────────────────────────┐
│              React Frontend                  │
│   (TypeScript · Vite · Tailwind · Recharts)  │
└─────────────────┬───────────────────────────┘
│ HTTP (REST)
┌─────────────────▼───────────────────────────┐
│              FastAPI Backend                 │
│         Routers → Services layer             │
│                                              │
│  ┌─────────────┐  ┌──────────────────────┐  │
│  │  Analysis   │  │    Cleaning Service  │  │
│  │  Service    │  │  (Pandas operations) │  │
│  │  (Pandas)   │  └──────────────────────┘  │
│  └─────────────┘  ┌──────────────────────┐  │
│  ┌─────────────┐  │    Chart Service     │  │
│  │    LLM      │  │  (Algorithmic logic) │  │
│  │  Service    │  └──────────────────────┘  │
│  │  (Gemini)   │                            │
│  └─────────────┘                            │
└─────────────────────────────────────────────┘

### Key Architectural Decisions

**1. LLM never sees raw data**
The Gemini model only receives statistical summaries (means, distributions, correlations), never raw rows. This makes Lumina safe for sensitive datasets (medical, financial, HR) where sending raw data to external APIs is a compliance risk.

**2. Separation of concerns**
Each service has exactly one responsibility:
- `analysis_service.py` — pure Pandas statistics, no LLM knowledge
- `llm_service.py` — all Gemini interactions, no Pandas knowledge  
- `chart_service.py` — all chart data preparation
- `cleaning_service.py` — all data cleaning operations

Swapping the LLM provider means touching exactly one file.

**3. In-memory state**
Datasets are stored in memory per session. This keeps deployment simple and avoids database dependencies for the MVP, at the cost of persistence across server restarts.

---

## Technology Stack

### Backend
| Technology | Purpose |
|---|---|
| Python 3.11 | Core language |
| FastAPI | REST API framework |
| Pandas | Data analysis and manipulation |
| Google Gemini 2.5 Flash | LLM for insights and chat |
| python-dotenv | Environment variable management |
| Uvicorn | ASGI server |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool and dev server |
| Tailwind CSS | Utility-first styling |
| Recharts | Chart rendering |
| Axios | HTTP client |
| React Router | Client-side routing |

---

## Features

### 📊 Overview
Automatic dataset profiling on upload:
- Row and column counts
- Missing value detection per column
- Duplicate row detection
- Numeric statistics (mean, median, std, min, max, quartiles)
- Categorical distributions
- Zero value warnings for columns where zeros may represent missing data

### 🤖 Insights
AI-powered analysis using Gemini 2.5 Flash:
- Automatic insight generation from statistical profile
- Natural language Q&A chat about the dataset
- Grounded responses — AI answers from verified statistics only, preventing hallucination

### 📈 Charts
Algorithmic chart generation:
- Distribution histograms for numeric columns
- Count plots for categorical columns
- Correlation heatmap (custom SVG)
- Scatter plot for strongest correlation pair
- Smart column filtering (skips ID columns, date columns)

### 🧹 Clean
Interactive data cleaning workflow:
- Missing value detection per column with dtype awareness
- Outlier detection using IQR method
- Duplicate row detection
- Per-column fix options:
  - Missing values: drop rows, fill mean, fill median, fill mode
  - Outliers: keep, cap at boundaries, remove rows
  - Duplicates: keep or remove
- Before/after row count summary
- Operations log showing exactly what was applied
- Download cleaned CSV

---

## Project Structure
Lumina/
├── backend/
│   ├── models/
│   │   └── schemas.py          # Pydantic request/response models
│   ├── routers/
│   │   ├── datasets.py         # /upload, /analyse endpoints
│   │   ├── insights.py         # /insights, /ask endpoints
│   │   ├── charts.py           # /charts endpoint
│   │   └── cleaning.py         # /quality, /clean, /download endpoints
│   ├── services/
│   │   ├── analysis_service.py # Statistical profiling
│   │   ├── llm_service.py      # Gemini integration
│   │   ├── chart_service.py    # Chart data generation
│   │   └── cleaning_service.py # Data cleaning operations
│   ├── main.py                 # FastAPI app entry point
│   ├── store.py                # In-memory dataset storage
│   └── .env                    # API keys (not committed)
│
├── frontend/
│   └── src/
│       ├── api/
│       │   └── client.ts       # All API calls in one place
│       ├── components/
│       │   ├── DataSummary.tsx
│       │   ├── InsightsPanel.tsx
│       │   ├── ChatBox.tsx
│       │   ├── ChartPanel.tsx
│       │   ├── DataQualityPanel.tsx
│       │   └── CleaningPreview.tsx
│       ├── pages/
│       │   ├── LandingPage.tsx
│       │   ├── UploadPage.tsx
│       │   └── DashboardPage.tsx
│       ├── types/
│       │   └── index.ts        # All TypeScript interfaces
│       ├── App.tsx
│       └── main.tsx
│
└── README.md

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- A Gemini API key from [Google AI Studio](https://aistudio.google.com)

### Backend Setup

```bash
# Navigate to backend
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install fastapi uvicorn pandas python-multipart openpyxl google-genai python-dotenv

# Create environment file
echo GEMINI_API_KEY=your_key_here > .env

# Start the server
uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`
API docs available at `http://localhost:8000/docs`

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload` | Upload CSV or XLSX file |
| POST | `/api/analyse/{id}` | Run statistical profiling |
| POST | `/api/insights/{id}` | Generate AI insights |
| POST | `/api/ask/{id}` | Ask a question about the data |
| POST | `/api/charts/{id}` | Generate chart data |
| POST | `/api/quality/{id}` | Detect data quality issues |
| POST | `/api/clean/{id}` | Apply cleaning operations |
| GET | `/api/download/{id}` | Download cleaned CSV |

---

## Environment Variables

### Backend (`backend/.env`)
GEMINI_API_KEY=your_gemini_api_key_here

### Frontend (`frontend/.env`)
VITE_API_URL=/api

---

## Design Principles

**Privacy first** — raw data never leaves your machine in a form the LLM can read. Statistical summaries are sent instead.

**Separation of concerns** — each service owns exactly one domain. The LLM service has no Pandas imports. The analysis service has no LLM imports.

**Fail gracefully** — every endpoint returns structured errors. Every frontend component has loading, error and empty states.

**Incrementally buildable** — the system was designed chunk by chunk, with each layer independently testable before the next was added.

---

## Roadmap

- [ ] Persistent sessions with PostgreSQL
- [ ] Multiple data source connections (PostgreSQL, MySQL, Google Sheets)
- [ ] Scheduled analysis and automated reports
- [ ] Anomaly detection and alerting
- [ ] Target/outcome comparison charts
- [ ] Export analysis report as PDF
