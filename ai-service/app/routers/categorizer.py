from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.categorizer import categorizer

router = APIRouter()


@router.post("/{product_id}")
async def categorize_product(product_id: str, db: AsyncSession = Depends(get_db)):
    return await categorizer.categorize(db, product_id)


@router.post("/batch")
async def categorize_batch(limit: int = 50, db: AsyncSession = Depends(get_db)):
    return await categorizer.categorize_batch(db, limit)
