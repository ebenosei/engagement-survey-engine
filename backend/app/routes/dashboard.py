from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Survey
from app.services.analytics import (
    get_topic_frequencies,
    get_sentiment_trends,
    get_topic_summaries,
    get_drill_down,
)

router = APIRouter()


@router.get("/api/dashboard/{survey_id}")
async def dashboard(
    survey_id: int,
    topic_id: int | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    survey = await db.get(Survey, survey_id)
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")
    if survey.status != "complete":
        raise HTTPException(status_code=202, detail="Processing not yet complete")

    frequencies = await get_topic_frequencies(db, survey_id)
    trends = await get_sentiment_trends(db, survey_id, topic_id=topic_id)
    summaries = await get_topic_summaries(db, survey_id)

    total = sum(s["response_count"] for s in summaries)
    weighted = sum(s["avg_sentiment"] * s["response_count"] for s in summaries)
    overall_sentiment = round(weighted / max(total, 1), 4)

    return {
        "survey": {
            "id": survey.id,
            "name": survey.name,
            "uploaded_at": survey.uploaded_at.isoformat(),
            "status": survey.status,
            "row_count": survey.row_count,
        },
        "topic_frequencies": frequencies,
        "sentiment_trends": trends,
        "topic_summaries": summaries,
        "overall_sentiment": overall_sentiment,
        "total_responses": total,
    }


@router.get("/api/dashboard/{survey_id}/topics/{topic_id}")
async def topic_drill_down(
    survey_id: int,
    topic_id: int,
    db: AsyncSession = Depends(get_db),
):
    result = await get_drill_down(db, survey_id, topic_id)
    if not result:
        raise HTTPException(status_code=404, detail="Topic not found")
    return result
