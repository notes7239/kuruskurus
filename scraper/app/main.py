from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import settings
from app.routers import jobs


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"Scraper service starting on port {settings.scraper_port}")
    yield
    print("Scraper service shutting down")


app = FastAPI(
    title="KurusKurus - Scraper Service",
    description="Web scraping management API for price tracking",
    version="1.0.0",
    lifespan=lifespan,
)

app.include_router(jobs.router, prefix="/api/jobs", tags=["Jobs"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "scraper"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.scraper_port, reload=True)
