import logging

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Category, Product
from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir arama sorgusu anlama uzmanısın. Kullanıcının doğal dildeki arama sorgusunu yapılandırılmış filtrelere çeviriyorsun.

Örnek:
- "500 TL altı bluetooth kulaklık" → {"keywords": "bluetooth kulaklık", "max_price": 500}
- "Samsung telefon ucuzdan pahalıya" → {"keywords": "Samsung telefon", "brand": "Samsung", "sort": "price_asc"}
- "en çok satılan laptop" → {"keywords": "laptop", "sort": "popularity"}

Yanıt olarak JSON döndür:
{
  "keywords": "arama terimleri",
  "brand": null veya "marka adı",
  "category_id": null veya "kategori UUID'si",
  "min_price": null veya sayı,
  "max_price": null veya sayı,
  "sort": "relevance|price_asc|price_desc|popularity",
  "intent": "search|compare|cheapest|recommendation"
}"""


class SemanticSearch:
    async def parse_query(self, db: AsyncSession, query: str) -> dict:
        cat_stmt = select(Category).where(Category.is_active.is_(True))
        cat_result = await db.execute(cat_stmt)
        categories = cat_result.scalars().all()

        cat_list = "\n".join([f"- {c.name} (ID: {c.id})" for c in categories])

        user_message = (
            f"Kullanıcı sorgusu: \"{query}\"\n\n"
            f"Mevcut kategoriler:\n{cat_list}\n\n"
            f"Bu sorguyu yapılandırılmış filtrelere çevir."
        )

        return await claude_client.ask_json(SYSTEM_PROMPT, user_message)


semantic_search = SemanticSearch()
