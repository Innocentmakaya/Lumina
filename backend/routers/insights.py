import os

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.llm_service import answer_question, generate_insights
from store import DATASTORE

router = APIRouter()

API_KEY = os.getenv("GEMINI_API_KEY", "")


class QuestionRequest(BaseModel):
    question: str


@router.post("/insights/{dataset_id}")
async def get_insights(dataset_id: str):
    # 1. Check dataset exists
    if dataset_id not in DATASTORE:
        raise HTTPException(status_code=404, detail="Dataset not found. Please upload a file first.")

    # 2. Check profile exists
    profile = DATASTORE[dataset_id].get("profile")
    if profile is None:
        raise HTTPException(status_code=400, detail="Dataset has not been analysed yet. Please call /analyse first.")

    # 3. Generate insights
    insights = generate_insights(profile, API_KEY)

    return {
        "dataset_id": dataset_id,
        "insights": insights
    }


@router.post("/ask/{dataset_id}")
async def ask_question(dataset_id: str, body: QuestionRequest):
    # 1. Check dataset exists
    if dataset_id not in DATASTORE:
        raise HTTPException(status_code=404, detail="Dataset not found. Please upload a file first.")

    # 2. Check profile exists
    profile = DATASTORE[dataset_id].get("profile")
    if profile is None:
        raise HTTPException(status_code=400, detail="Dataset has not been analysed yet. Please call /analyse first.")

    # 3. Answer the question
    answer = answer_question(profile, body.question, API_KEY)

    return {
        "dataset_id": dataset_id,
        "question": body.question,
        "answer": answer
    }