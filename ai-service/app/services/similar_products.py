import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Product
from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir ürün benzerlik uzmanısın. Verilen ürüne en çok benzeyen ürünleri seçiyorsun.

Benzerlik kriterleri:
- Aynı kategori
- Benzer fiyat aralığı
- Benzer marka segmenti
- Benzer özellikler

Yanıt olarak JSON döndür:
{
  "similar_product_ids": ["id1", "id2", ...],
  "reasons": {
    "id1": "Benzerlik sebebi",
    "id2": "Benzerlik sebebi"
  }
}"""


class SimilarProducts:
    async def find_similar(self, db: AsyncSession, product_id: str, limit: int = 5) -> dict:
        stmt = select(Product).where(Product.id == product_id)
        result = await db.execute(stmt)
        target = result.scalar_one_or_none()

        if not target:
            return {"error": "Product not found"}

        candidates_stmt = (
            select(Product)
            .where(
                Product.is_active.is_(True),
                Product.id != product_id,
                Product.category_id == target.category_id,
            )
            .limit(20)
        )
        candidates_result = await db.execute(candidates_stmt)
        candidates = candidates_result.scalars().all()

        if not candidates:
            return {"similar_product_ids": [], "reasons": {}}

        candidate_list = "\n".join([
            f"- ID: {c.id} | Ad: {c.name} | Marka: {c.brand or 'N/A'} | Fiyat: {c.min_price or 'N/A'} TL"
            for c in candidates
        ])

        user_message = (
            f"Hedef ürün:\n"
            f"  Ad: {target.name}\n"
            f"  Marka: {target.brand or 'N/A'}\n"
            f"  Fiyat: {target.min_price or 'N/A'} TL\n"
            f"  Özellikler: {target.attributes or {}}\n\n"
            f"Aday ürünler:\n{candidate_list}\n\n"
            f"En benzer {limit} ürünü seç."
        )

        return await claude_client.ask_json(SYSTEM_PROMPT, user_message)


similar_products = SimilarProducts()
