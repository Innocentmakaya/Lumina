from fastapi import APIRouter, HTTPException

from services.chart_service import generate_chart_data
from store import DATASTORE

router = APIRouter()


@router.post("/charts/{dataset_id}")
async def get_charts(dataset_id: str):
    # 1. Check dataset exists
    if dataset_id not in DATASTORE:
        raise HTTPException(status_code=404, detail="Dataset not found. Please upload a file first.")

    # 2. Check profile exists
    profile = DATASTORE[dataset_id].get("profile")
    if profile is None:
        raise HTTPException(status_code=400, detail="Dataset has not been analysed yet. Please call /analyse first.")

    # 3. Generate chart data
    df = DATASTORE[dataset_id]["df"]
    charts = generate_chart_data(df, profile)

    return {
        "dataset_id": dataset_id,
        "charts": charts
    }