import enum
from datetime import datetime

from sqlalchemy import Column, Integer, String, Float, DateTime, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class SurveyStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETE = "complete"
    FAILED = "failed"


class Survey(Base):
    __tablename__ = "surveys"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String(20), default=SurveyStatus.PENDING.value)
    row_count = Column(Integer, default=0)

    responses = relationship("Response", back_populates="survey", cascade="all, delete-orphan")
    topics = relationship("Topic", back_populates="survey", cascade="all, delete-orphan")


class Topic(Base):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, autoincrement=True)
    survey_id = Column(Integer, ForeignKey("surveys.id"), nullable=False)
    name = Column(String(255), nullable=False)
    keywords = Column(JSON, nullable=True)
    representative_docs = Column(JSON, nullable=True)

    survey = relationship("Survey", back_populates="topics")
    responses = relationship("Response", back_populates="topic")


class Response(Base):
    __tablename__ = "responses"

    id = Column(Integer, primary_key=True, autoincrement=True)
    survey_id = Column(Integer, ForeignKey("surveys.id"), nullable=False)
    text = Column(Text, nullable=False)
    date = Column(String(50), nullable=True)
    employee_group = Column(String(100), nullable=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=True)
    sentiment_score = Column(Float, nullable=True)
    sentiment_label = Column(String(20), nullable=True)

    survey = relationship("Survey", back_populates="responses")
    topic = relationship("Topic", back_populates="responses")
