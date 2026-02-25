from datetime import datetime

from pydantic import BaseModel


class SurveyOut(BaseModel):
    id: int
    name: str
    uploaded_at: datetime
    status: str
    row_count: int

    model_config = {"from_attributes": True}


class TopicFrequency(BaseModel):
    topic_id: int
    topic_name: str
    count: int


class SentimentTrend(BaseModel):
    date: str
    avg_sentiment: float
    count: int


class TopicSummary(BaseModel):
    id: int
    name: str
    keywords: list[str]
    response_count: int
    avg_sentiment: float


class DashboardOut(BaseModel):
    survey: SurveyOut
    topic_frequencies: list[TopicFrequency]
    sentiment_trends: list[SentimentTrend]
    topic_summaries: list[TopicSummary]
    overall_sentiment: float
    total_responses: int


class SampleResponse(BaseModel):
    text: str
    sentiment_score: float
    sentiment_label: str


class DrillDownOut(BaseModel):
    topic: TopicSummary
    sample_responses: list[SampleResponse]
    sentiment_distribution: dict[str, int]


class ProcessingStatus(BaseModel):
    survey_id: int
    status: str
    row_count: int
