import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Product
from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir e-ticaret ürün açıklama yazarısın. Eksik veya kısa ürün açıklamalarını zenginleştiriyorsun.

Kurallar:
- Türkçe yaz
- Doğru ve gerçekçi bilgi ver (uydurma)
- SEO uyumlu, doğal dil kullan
- Ürün adından ve markasından çıkarım yap

Yanıt olarak JSON döndür:
{
  "description": "Zenginleştirilmiş açıklama metni",
  "key_features": ["özellik 1", "özellik 2", ...],
  "suggested_attributes": {"renk": "siyah", "malzeme": "plastik", ...}
}"""


class DescriptionEnricher:
    async def enrich(self, db: AsyncSession, product_id: str) -> dict:
        stmt = select(Product).where(Product.id == product_id)
        result = await db.execute(stmt)
        product = result.scalar_one_or_none()

        if not product:
            return {"error": "Product not found"}

        user_message = (
            f"Ürün bilgileri:\n"
            f"  Ad: {product.name}\n"
            f"  Marka: {product.brand or 'Belirtilmemiş'}\n"
            f"  Mevcut açıklama: {product.description or 'Yok'}\n"
            f"  Mevcut özellikler: {product.attributes or {}}\n\n"
            f"Bu ürünün açıklamasını zenginleştir ve eksik özellikleri tamamla."
        )

        return await claude_client.ask_json(SYSTEM_PROMPT, user_message)


description_enricher = DescriptionEnricher()
