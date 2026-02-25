import io

import pandas as pd
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, BackgroundTasks
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db, async_session
from app.models import Survey, Response
from app.schemas import SurveyOut, ProcessingStatus
from app.services.nlp import process_survey

router = APIRouter()

REQUIRED_COLUMNS = {"text"}


@router.post("/api/upload", response_model=SurveyOut)
async def upload_csv(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="File must be a CSV")

    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid CSV: {str(e)}")

    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {sorted(missing)}. Found: {sorted(df.columns.tolist())}",
        )

    survey = Survey(
        name=file.filename.rsplit(".", 1)[0],
        row_count=len(df),
        status="pending",
    )
    db.add(survey)
    await db.flush()

    for _, row in df.iterrows():
        text = str(row.get("text", "")).strip()
        if not text or text == "nan":
            continue
        response = Response(
            survey_id=survey.id,
            text=text,
            date=str(row["date"]).strip() if "date" in df.columns and pd.notna(row.get("date")) else None,
            employee_group=(
                str(row["employee_group"]).strip()
                if "employee_group" in df.columns and pd.notna(row.get("employee_group"))
                else None
            ),
        )
        db.add(response)

    await db.commit()
    await db.refresh(survey)

    background_tasks.add_task(process_survey, survey.id, async_session)

    return survey


@router.get("/api/surveys", response_model=list[SurveyOut])
async def list_surveys(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Survey).order_by(Survey.uploaded_at.desc()))
    return result.scalars().all()


@router.get("/api/status/{survey_id}", response_model=ProcessingStatus)
async def get_status(survey_id: int, db: AsyncSession = Depends(get_db)):
    survey = await db.get(Survey, survey_id)
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")
    return {"survey_id": survey.id, "status": survey.status, "row_count": survey.row_count}
