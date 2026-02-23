import base64

from fastapi import APIRouter, UploadFile

from app.services.image_recognizer import image_recognizer

router = APIRouter()


@router.post("/analyze")
async def analyze_image(file: UploadFile):
    contents = await file.read()
    image_base64 = base64.b64encode(contents).decode("utf-8")
    media_type = file.content_type or "image/jpeg"
    return await image_recognizer.analyze_image(image_base64, media_type)
