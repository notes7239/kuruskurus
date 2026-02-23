from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.smart_alerts import smart_alerts

router = APIRouter()


@router.post("/analyze/{product_id}")
async def analyze_price(product_id: str, db: AsyncSession = Depends(get_db)):
    return await smart_alerts.analyze(db, product_id)
