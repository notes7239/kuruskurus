import base64
import logging

from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir ürün görsel tanıma uzmanısın. Verilen ürün fotoğrafını analiz edip ürün bilgilerini çıkarıyorsun.

Yanıt olarak JSON döndür:
{
  "product_name": "tahmini ürün adı",
  "brand": "marka (varsa)",
  "category": "tahmini kategori",
  "attributes": {"renk": "...", "malzeme": "...", ...},
  "confidence": 0.0-1.0,
  "description": "Kısa ürün tanımı"
}"""


class ImageRecognizer:
    async def analyze_image(self, image_base64: str, media_type: str = "image/jpeg") -> dict:
        try:
            from anthropic import Anthropic

            from app.config import settings

            client = Anthropic(api_key=settings.anthropic_api_key)

            response = client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=2048,
                system=SYSTEM_PROMPT,
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "image",
                                "source": {
                                    "type": "base64",
                                    "media_type": media_type,
                                    "data": image_base64,
                                },
                            },
                            {
                                "type": "text",
                                "text": "Bu ürün fotoğrafını analiz et ve bilgilerini çıkar.",
                            },
                        ],
                    }
                ],
            )

            import json

            text = response.content[0].text.strip()
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("```", 1)[0]
            return json.loads(text)
        except Exception as e:
            logger.error(f"Image analysis failed: {e}")
            return {"error": str(e)}


image_recognizer = ImageRecognizer()
