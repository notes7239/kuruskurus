import logging
from datetime import datetime, timedelta

import numpy as np
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import PriceRecord, Product
from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir alışveriş danışmanısın. Fiyat geçmişine ve trendlere bakarak kullanıcıya "şimdi al" veya "bekle" önerisi veriyorsun.

Karar verirken şunlara bak:
- Fiyat tarihi en düşüğe yakın mı?
- Son günlerde düşüş trendi var mı?
- Volatilite yüksek mi (fırsat penceresi kısa olabilir)?
- Mevsimsel indirim dönemleri yakın mı?

Yanıt olarak JSON döndür:
{
  "recommendation": "buy_now|wait|watch",
  "confidence": 0.0-1.0,
  "reason": "Detaylı açıklama",
  "target_price": 123.45,
  "estimated_wait_days": null veya gün sayısı
}"""


class SmartAlerts:
    async def analyze(self, db: AsyncSession, product_id: str) -> dict:
        since = datetime.utcnow() - timedelta(days=90)

        stmt = (
            select(PriceRecord)
            .where(PriceRecord.product_id == product_id, PriceRecord.scraped_at >= since)
            .order_by(PriceRecord.scraped_at.asc())
        )
        result = await db.execute(stmt)
        records = result.scalars().all()

        if len(records) < 5:
            return {"recommendation": "watch", "confidence": 0.3, "reason": "Yeterli veri yok"}

        product_stmt = select(Product).where(Product.id == product_id)
        product = (await db.execute(product_stmt)).scalar_one_or_none()

        prices = [float(r.price) for r in records]
        current = prices[-1]
        avg = np.mean(prices)
        min_price = np.min(prices)
        max_price = np.max(prices)

        price_summary = (
            f"Ürün: {product.name if product else 'Unknown'}\n"
            f"Mevcut fiyat: {current} TL\n"
            f"Son 90 gün — Ort: {avg:.2f}, Min: {min_price:.2f}, Max: {max_price:.2f}\n"
            f"Veri noktası: {len(records)}\n"
            f"Son 7 günlük fiyatlar: {prices[-7:]}\n"
            f"Bugünün tarihi: {datetime.utcnow().strftime('%Y-%m-%d')}"
        )

        return await claude_client.ask_json(SYSTEM_PROMPT, price_summary)


smart_alerts = SmartAlerts()
