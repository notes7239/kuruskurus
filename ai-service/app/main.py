from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import settings
from app.database import engine
from app.routers import (
    alerts,
    anomaly,
    categorizer,
    enricher,
    images,
    matcher,
    predictor,
    reviews,
    search,
    similar,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()


app = FastAPI(
    title="KurusKurus AI Service",
    description="AI-powered product matching, categorization, price analysis and more",
    version="1.0.0",
    lifespan=lifespan,
)

app.include_router(matcher.router, prefix="/api/match", tags=["Product Matching"])
app.include_router(categorizer.router, prefix="/api/categorize", tags=["Categorization"])
app.include_router(anomaly.router, prefix="/api/anomaly", tags=["Anomaly Detection"])
app.include_router(predictor.router, prefix="/api/predict", tags=["Price Prediction"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Smart Alerts"])
app.include_router(enricher.router, prefix="/api/enrich", tags=["Description Enrichment"])
app.include_router(search.router, prefix="/api/search", tags=["Semantic Search"])
app.include_router(reviews.router, prefix="/api/reviews", tags=["Review Summarization"])
app.include_router(similar.router, prefix="/api/similar", tags=["Similar Products"])
app.include_router(images.router, prefix="/api/image", tags=["Image Recognition"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "ai-service", "port": settings.ai_service_port}
