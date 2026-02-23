from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.semantic_search import semantic_search

router = APIRouter()


@router.post("/semantic")
async def parse_search_query(q: str, db: AsyncSession = Depends(get_db)):
    return await semantic_search.parse_query(db, q)
