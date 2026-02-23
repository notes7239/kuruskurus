from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.anomaly_detector import anomaly_detector

router = APIRouter()


@router.post("/detect/{product_id}")
async def detect_anomalies(product_id: str, days: int = 30, db: AsyncSession = Depends(get_db)):
    return await anomaly_detector.detect(db, product_id, days)
