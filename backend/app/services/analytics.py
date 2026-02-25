from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Response, Topic, Survey


async def get_topic_frequencies(db: AsyncSession, survey_id: int) -> list[dict]:
    """Count responses per topic, ordered by frequency."""
    result = await db.execute(
        select(Topic.id, Topic.name, func.count(Response.id).label("count"))
        .join(Response, Response.topic_id == Topic.id)
        .where(Topic.survey_id == survey_id)
        .group_by(Topic.id, Topic.name)
        .order_by(func.count(Response.id).desc())
    )
    return [
        {"topic_id": r.id, "topic_name": r.name, "count": r.count}
        for r in result
    ]


async def get_sentiment_trends(
    db: AsyncSession,
    survey_id: int,
    topic_id: int | None = None,
) -> list[dict]:
    """Average sentiment grouped by date."""
    query = (
        select(
            Response.date,
            func.avg(Response.sentiment_score).label("avg_sentiment"),
            func.count(Response.id).label("count"),
        )
        .where(Response.survey_id == survey_id)
        .where(Response.date.isnot(None))
        .where(Response.date != "")
        .where(Response.date != "nan")
    )
    if topic_id:
        query = query.where(Response.topic_id == topic_id)
    query = query.group_by(Response.date).order_by(Response.date)
    result = await db.execute(query)
    return [
        {"date": r.date, "avg_sentiment": round(r.avg_sentiment, 4), "count": r.count}
        for r in result
    ]


async def get_topic_summaries(db: AsyncSession, survey_id: int) -> list[dict]:
    """Topic name, keywords, response count, avg sentiment."""
    topics_result = await db.execute(
        select(Topic).where(Topic.survey_id == survey_id)
    )
    topics = topics_result.scalars().all()

    summaries = []
    for t in topics:
        agg = await db.execute(
            select(
                func.count(Response.id).label("count"),
                func.avg(Response.sentiment_score).label("avg_sent"),
            ).where(Response.topic_id == t.id)
        )
        row = agg.one()
        summaries.append({
            "id": t.id,
            "name": t.name,
            "keywords": t.keywords or [],
            "response_count": row.count,
            "avg_sentiment": round(row.avg_sent or 0, 4),
        })
    return summaries


async def get_drill_down(db: AsyncSession, survey_id: int, topic_id: int) -> dict | None:
    """Sample responses + sentiment distribution for a single topic."""
    topic = await db.get(Topic, topic_id)
    if not topic or topic.survey_id != survey_id:
        return None

    responses_result = await db.execute(
        select(Response).where(Response.topic_id == topic_id).limit(50)
    )
    responses = responses_result.scalars().all()

    samples = [
        {
            "text": r.text,
            "sentiment_score": r.sentiment_score or 0,
            "sentiment_label": r.sentiment_label or "neutral",
        }
        for r in responses
    ]

    dist = {"positive": 0, "negative": 0, "neutral": 0}
    count_result = await db.execute(
        select(Response.sentiment_label, func.count(Response.id))
        .where(Response.topic_id == topic_id)
        .group_by(Response.sentiment_label)
    )
    for label, count in count_result:
        if label in dist:
            dist[label] = count

    total = sum(dist.values())
    avg_sent = (
        sum(r.sentiment_score or 0 for r in responses) / max(len(responses), 1)
    )

    return {
        "topic": {
            "id": topic.id,
            "name": topic.name,
            "keywords": topic.keywords or [],
            "response_count": total,
            "avg_sentiment": round(avg_sent, 4),
        },
        "sample_responses": samples,
        "sentiment_distribution": dist,
    }
