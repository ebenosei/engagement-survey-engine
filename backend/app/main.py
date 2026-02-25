import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routes.upload import router as upload_router
from app.routes.dashboard import router as dashboard_router
from app.routes.export import router as export_router

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    from app.services.nlp import warm_up_models
    warm_up_models()
    yield


app = FastAPI(
    title="Engagement Survey Sentiment Engine",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(dashboard_router)
app.include_router(export_router)
