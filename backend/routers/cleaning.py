import io
import math

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel

from services.analysis_service import analyse_dataframe
from services.cleaning_service import apply_cleaning, detect_issues
from store import DATASTORE

router = APIRouter()


def sanitize(obj):
    """
    Recursively converts NaN/Infinity floats to None so JSON never fails.
    Also handles pandas NA values.
    """
    if isinstance(obj, dict):
        return {k: sanitize(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [sanitize(v) for v in obj]
    if isinstance(obj, float) and (math.isnan(obj) or math.isinf(obj)):
        return None
    # Handle pandas NA / NaT
    try:
        import pandas as pd
        if pd.isna(obj):
            return None
    except (TypeError, ValueError):
        pass
    return obj


@router.post("/quality/{dataset_id}")
async def get_quality_report(dataset_id: str):
    if dataset_id not in DATASTORE:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found. Please upload a file first."
        )

    df = DATASTORE[dataset_id]["df"]
    issues = detect_issues(df)

    return JSONResponse(content=sanitize({
        "dataset_id": dataset_id,
        "issues": issues
    }))


class CleaningInstructions(BaseModel):
    duplicates: str = "keep"
    missing_values: dict[str, str] = {}
    outliers: dict[str, str] = {}


@router.post("/clean/{dataset_id}")
async def clean_dataset(dataset_id: str, instructions: CleaningInstructions):
    if dataset_id not in DATASTORE:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found. Please upload a file first."
        )

    df = DATASTORE[dataset_id]["df"]

    cleaned_df, cleaning_summary = apply_cleaning(df, instructions.model_dump())

    cleaned_profile = analyse_dataframe(cleaned_df)

    DATASTORE[dataset_id]["df_cleaned"] = cleaned_df
    DATASTORE[dataset_id]["cleaned_profile"] = cleaned_profile

    # Convert preview to records then sanitize
    preview = cleaned_df.head(5).to_dict(orient="records")

    return JSONResponse(content=sanitize({
        "dataset_id": dataset_id,
        "summary": cleaning_summary,
        "cleaned_profile": cleaned_profile,
        "preview": preview
    }))


@router.get("/download/{dataset_id}")
async def download_cleaned(dataset_id: str):
    if dataset_id not in DATASTORE:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found. Please upload a file first."
        )

    df_cleaned = DATASTORE[dataset_id].get("df_cleaned")
    if df_cleaned is None:
        raise HTTPException(
            status_code=400,
            detail="No cleaned dataset found. Please run /clean first."
        )

    buf = io.StringIO()
    df_cleaned.to_csv(buf, index=False)
    buf.seek(0)

    return StreamingResponse(
        io.BytesIO(buf.getvalue().encode()),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename=lumina_cleaned_{dataset_id[:8]}.csv"
        }
    )