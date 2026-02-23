from fastapi import APIRouter
from pydantic import BaseModel

from app.services.review_summarizer import review_summarizer

router = APIRouter()


class ReviewsRequest(BaseModel):
    reviews: list[str]


@router.post("/summarize")
async def summarize_reviews(req: ReviewsRequest):
    return await review_summarizer.summarize(req.reviews)
