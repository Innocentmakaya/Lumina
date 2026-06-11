from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from routers import charts, cleaning, datasets, insights

app = FastAPI(title="Lumina Data Analysis API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(datasets.router, prefix="/api", tags=["Datasets"])
app.include_router(insights.router, prefix="/api", tags=["Insights"])
app.include_router(charts.router, prefix="/api", tags=["Charts"])
app.include_router(cleaning.router, prefix="/api", tags=["Cleaning"])


@app.get("/")
def root():
    return {"message": "Lumina API is running"}