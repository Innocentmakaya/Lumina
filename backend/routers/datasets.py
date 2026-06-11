import uuid

from fastapi import APIRouter, File, HTTPException, UploadFile

from models.schemas import UploadResponse
from services.analysis_service import analyse_dataframe, get_basic_info, parse_file
from store import DATASTORE

router = APIRouter()


@router.post("/upload", response_model=UploadResponse)
async def upload_dataset(file: UploadFile = File(...)):
    df, error = parse_file(file)
    if error:
        raise HTTPException(status_code=400, detail=error)

    info = get_basic_info(df)

    dataset_id = str(uuid.uuid4())
    DATASTORE[dataset_id] = {
        "df": df,
        "df_cleaned": None,
        "profile": None,
        "cleaned_profile": None
    }

    return UploadResponse(
        dataset_id=dataset_id,
        filename=file.filename,
        rows=info["rows"],
        columns=info["columns"],
        column_names=info["column_names"]
    )


@router.post("/analyse/{dataset_id}")
async def analyse_dataset(dataset_id: str):
    if dataset_id not in DATASTORE:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found. Please upload a file first."
        )

    df = DATASTORE[dataset_id]["df"]
    profile = analyse_dataframe(df)
    DATASTORE[dataset_id]["profile"] = profile

    return {
        "dataset_id": dataset_id,
        "profile": profile
    }