from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.price_predictor import price_predictor

router = APIRouter()


@router.post("/{product_id}")
async def predict_price(product_id: str, days_ahead: int = 7, db: AsyncSession = Depends(get_db)):
    return await price_predictor.predict(db, product_id, days_ahead)
