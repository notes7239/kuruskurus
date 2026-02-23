import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import Merchant, PriceRecord, Product
from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir ürün eşleştirme uzmanısın. Farklı mağazalardaki ürünlerin aynı ürün olup olmadığını belirliyorsun.

İki ürünü karşılaştırırken şunlara dikkat et:
- Ürün adı benzerliği (marka, model, renk, kapasite gibi varyantlar)
- Aynı marka olup olmadığı
- Teknik özellikler (varsa)

Yanıt olarak JSON döndür:
{
  "is_match": true/false,
  "confidence": 0.0-1.0,
  "reason": "Eşleşme/eşleşmeme sebebi"
}"""


class ProductMatcher:
    async def match_products(self, product_a: dict, product_b: dict) -> dict:
        user_message = (
            f"Ürün A:\n"
            f"  Ad: {product_a.get('name', '')}\n"
            f"  Marka: {product_a.get('brand', '')}\n"
            f"  Açıklama: {product_a.get('description', '')}\n"
            f"  Özellikler: {product_a.get('attributes', {})}\n\n"
            f"Ürün B:\n"
            f"  Ad: {product_b.get('name', '')}\n"
            f"  Marka: {product_b.get('brand', '')}\n"
            f"  Açıklama: {product_b.get('description', '')}\n"
            f"  Özellikler: {product_b.get('attributes', {})}\n\n"
            f"Bu iki ürün aynı mı?"
        )

        return await claude_client.ask_json(SYSTEM_PROMPT, user_message)

    async def find_duplicates(self, db: AsyncSession, limit: int = 50) -> list[dict]:
        stmt = (
            select(Product)
            .where(Product.is_active.is_(True))
            .order_by(Product.created_at.desc())
            .limit(limit)
        )
        result = await db.execute(stmt)
        products = result.scalars().all()

        duplicates = []
        checked = set()

        for i, pa in enumerate(products):
            for pb in products[i + 1 :]:
                pair_key = tuple(sorted([str(pa.id), str(pb.id)]))
                if pair_key in checked:
                    continue
                checked.add(pair_key)

                if pa.brand and pb.brand and pa.brand.lower() == pb.brand.lower():
                    match_result = await self.match_products(
                        {"name": pa.name, "brand": pa.brand, "description": pa.description, "attributes": pa.attributes},
                        {"name": pb.name, "brand": pb.brand, "description": pb.description, "attributes": pb.attributes},
                    )

                    if match_result.get("is_match") and match_result.get("confidence", 0) > 0.8:
                        duplicates.append({
                            "product_a": {"id": str(pa.id), "name": pa.name},
                            "product_b": {"id": str(pb.id), "name": pb.name},
                            **match_result,
                        })

        return duplicates


product_matcher = ProductMatcher()
