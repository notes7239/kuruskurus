from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.description_enricher import description_enricher

router = APIRouter()


@router.post("/{product_id}")
async def enrich_product(product_id: str, db: AsyncSession = Depends(get_db)):
    return await description_enricher.enrich(db, product_id)
