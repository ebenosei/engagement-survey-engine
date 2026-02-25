from __future__ import annotations

import asyncio
import logging
from typing import TYPE_CHECKING

from transformers import pipeline as hf_pipeline
from sentence_transformers import SentenceTransformer
from bertopic import BERTopic

if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import async_sessionmaker

logger = logging.getLogger(__name__)

_sentiment_pipeline = None
_embedding_model = None


def warm_up_models():
    """Pre-load ML models at app startup to avoid cold-start latency."""
    global _sentiment_pipeline, _embedding_model
    logger.info("Loading sentiment model...")
    _sentiment_pipeline = hf_pipeline(
        "sentiment-analysis",
        model="distilbert-base-uncased-finetuned-sst-2-english",
        truncation=True,
        max_length=512,
    )
    logger.info("Loading embedding model...")
    _embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
    logger.info("Models loaded.")


def analyze_sentiment(text: str) -> dict:
    """Score sentiment for a single text. Returns {score: float, label: str}."""
    result = _sentiment_pipeline(text[:512])[0]
    score = result["score"] if result["label"] == "POSITIVE" else -result["score"]
    label = "positive" if score > 0.1 else ("negative" if score < -0.1 else "neutral")
    return {"score": round(score, 4), "label": label}


def extract_topics(texts: list[str]) -> tuple[list[int], BERTopic]:
    """Run BERTopic on texts. Returns (topic_assignments, fitted_model)."""
    embeddings = _embedding_model.encode(texts, show_progress_bar=False)
    topic_model = BERTopic(
        embedding_model=_embedding_model,
        nr_topics="auto",
        min_topic_size=max(5, len(texts) // 20),
        verbose=False,
    )
    topics, _ = topic_model.fit_transform(texts, embeddings)
    return topics, topic_model


def _run_pipeline(survey_id: int, session_factory):
    """Synchronous pipeline — runs in a thread via asyncio.to_thread."""
    import asyncio
    asyncio.run(_process_survey_async(survey_id, session_factory))


async def _process_survey_async(survey_id: int, session_factory):
    """Async DB operations for the NLP pipeline."""
    from sqlalchemy import select, update
    from app.models import Survey, Response, Topic, SurveyStatus

    async with session_factory() as db:
        try:
            await db.execute(
                update(Survey)
                .where(Survey.id == survey_id)
                .values(status=SurveyStatus.PROCESSING.value)
            )
            await db.commit()

            result = await db.execute(
                select(Response).where(Response.survey_id == survey_id)
            )
            responses = result.scalars().all()
            texts = [r.text for r in responses]

            if not texts:
                await db.execute(
                    update(Survey)
                    .where(Survey.id == survey_id)
                    .values(status=SurveyStatus.COMPLETE.value)
                )
                await db.commit()
                return

            # Sentiment analysis for all responses
            sentiments = [analyze_sentiment(t) for t in texts]

            if len(texts) >= 10:
                # Topic modeling
                topic_assignments, model = extract_topics(texts)
                topic_info = model.get_topic_info()

                topic_id_map: dict[int, int] = {}
                for _, row in topic_info.iterrows():
                    topic_num = row["Topic"]
                    if topic_num == -1:
                        continue
                    topic_name = str(row.get("Name", f"Topic {topic_num}"))
                    topic_words = model.get_topic(topic_num)
                    keywords = [word for word, _ in topic_words[:10]] if topic_words else []
                    indices = [i for i, t in enumerate(topic_assignments) if t == topic_num]
                    rep_docs = [texts[i][:200] for i in indices[:5]]

                    db_topic = Topic(
                        survey_id=survey_id,
                        name=topic_name,
                        keywords=keywords,
                        representative_docs=rep_docs,
                    )
                    db.add(db_topic)
                    await db.flush()
                    topic_id_map[topic_num] = db_topic.id

                for i, resp in enumerate(responses):
                    resp.topic_id = topic_id_map.get(topic_assignments[i])
                    resp.sentiment_score = sentiments[i]["score"]
                    resp.sentiment_label = sentiments[i]["label"]
            else:
                # Too few responses for topic modeling — sentiment only
                for i, resp in enumerate(responses):
                    resp.sentiment_score = sentiments[i]["score"]
                    resp.sentiment_label = sentiments[i]["label"]

            await db.commit()

            await db.execute(
                update(Survey)
                .where(Survey.id == survey_id)
                .values(status=SurveyStatus.COMPLETE.value)
            )
            await db.commit()
            logger.info(f"Survey {survey_id} processing complete.")

        except Exception as e:
            logger.exception(f"Survey {survey_id} processing failed: {e}")
            await db.execute(
                update(Survey)
                .where(Survey.id == survey_id)
                .values(status=SurveyStatus.FAILED.value)
            )
            await db.commit()


async def process_survey(survey_id: int, session_factory: async_sessionmaker):
    """Background task entry point — runs NLP in a thread to avoid blocking."""
    await asyncio.to_thread(_run_pipeline, survey_id, session_factory)
