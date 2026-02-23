import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Category, Product
from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir e-ticaret ürün kategorizasyon uzmanısın. Verilen ürünü en uygun kategoriye yerleştiriyorsun.

Mevcut kategori listesi sana verilecek. Ürün bilgilerine bakarak en uygun kategoriyi seç.

Yanıt olarak JSON döndür:
{
  "category_id": "seçilen kategori UUID'si",
  "category_name": "kategori adı",
  "confidence": 0.0-1.0,
  "reason": "Bu kategoriye yerleştirme sebebi"
}"""


class Categorizer:
    async def categorize(self, db: AsyncSession, product_id: str) -> dict:
        product_stmt = select(Product).where(Product.id == product_id)
        product_result = await db.execute(product_stmt)
        product = product_result.scalar_one_or_none()

        if not product:
            return {"error": "Product not found"}

        cat_stmt = select(Category).where(Category.is_active.is_(True))
        cat_result = await db.execute(cat_stmt)
        categories = cat_result.scalars().all()

        cat_list = "\n".join([f"- {c.name} (ID: {c.id})" for c in categories])

        user_message = (
            f"Ürün bilgileri:\n"
            f"  Ad: {product.name}\n"
            f"  Marka: {product.brand or 'Belirtilmemiş'}\n"
            f"  Açıklama: {product.description or 'Yok'}\n"
            f"  Özellikler: {product.attributes or {}}\n\n"
            f"Mevcut kategoriler:\n{cat_list}\n\n"
            f"Bu ürünü hangi kategoriye yerleştirmeliyiz?"
        )

        return await claude_client.ask_json(SYSTEM_PROMPT, user_message)

    async def categorize_batch(self, db: AsyncSession, limit: int = 50) -> list[dict]:
        stmt = (
            select(Product)
            .where(Product.is_active.is_(True), Product.category_id.is_(None))
            .limit(limit)
        )
        result = await db.execute(stmt)
        uncategorized = result.scalars().all()

        results = []
        for product in uncategorized:
            cat_result = await self.categorize(db, str(product.id))
            results.append({"product_id": str(product.id), "product_name": product.name, **cat_result})

        return results


categorizer = Categorizer()
