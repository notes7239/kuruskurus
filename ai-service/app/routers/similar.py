from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.similar_products import similar_products

router = APIRouter()


@router.post("/{product_id}")
async def find_similar(product_id: str, limit: int = 5, db: AsyncSession = Depends(get_db)):
    return await similar_products.find_similar(db, product_id, limit)
