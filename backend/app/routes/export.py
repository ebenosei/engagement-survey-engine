import csv
import io

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Survey, Response, Topic

router = APIRouter()


@router.get("/api/export/{survey_id}/csv")
async def export_csv(survey_id: int, db: AsyncSession = Depends(get_db)):
    survey = await db.get(Survey, survey_id)
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")

    result = await db.execute(
        select(Response, Topic.name.label("topic_name"))
        .outerjoin(Topic, Response.topic_id == Topic.id)
        .where(Response.survey_id == survey_id)
    )
    rows = result.all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "response_text", "date", "employee_group",
        "topic", "sentiment_score", "sentiment_label",
    ])
    for response, topic_name in rows:
        writer.writerow([
            response.text,
            response.date or "",
            response.employee_group or "",
            topic_name or "Unassigned",
            response.sentiment_score,
            response.sentiment_label,
        ])
    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="{survey.name}_analytics.csv"'
        },
    )
