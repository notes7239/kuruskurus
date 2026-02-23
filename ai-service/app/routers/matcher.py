from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.product_matcher import product_matcher

router = APIRouter()


class MatchRequest(BaseModel):
    product_a: dict
    product_b: dict


@router.post("")
async def match_two_products(req: MatchRequest):
    return await product_matcher.match_products(req.product_a, req.product_b)


@router.post("/duplicates")
async def find_duplicates(limit: int = 50, db: AsyncSession = Depends(get_db)):
    return await product_matcher.find_duplicates(db, limit)
