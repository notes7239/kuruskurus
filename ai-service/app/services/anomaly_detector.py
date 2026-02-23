import logging
from datetime import datetime, timedelta

import numpy as np
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import PriceRecord, Product
from app.services.claude_client import claude_client

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sen bir fiyat anomali analiz uzmanısın. Bir ürünün fiyat geçmişine bakarak anormal değişimleri tespit ediyorsun.

Anomali türleri:
- Ani büyük düşüş (hatalı scrape olabilir)
- Ani büyük artış (fahiş fiyat olabilir)
- Olağandışı fiyat (sıfır, negatif veya mantıksız yüksek)

Yanıt olarak JSON döndür:
{
  "anomalies": [
    {
      "price": 123.45,
      "expected_range": [100, 150],
      "type": "sudden_drop|sudden_increase|outlier",
      "severity": "low|medium|high",
      "explanation": "açıklama"
    }
  ],
  "summary": "Genel değerlendirme"
}"""


class AnomalyDetector:
    def _detect_statistical(self, prices: list[float], threshold: float = 2.5) -> list[dict]:
        if len(prices) < 5:
            return []

        arr = np.array(prices)
        mean = np.mean(arr)
        std = np.std(arr)

        if std == 0:
            return []

        anomalies = []
        for i, price in enumerate(prices):
            z_score = abs((price - mean) / std)
            if z_score > threshold:
                anomalies.append({
                    "index": i,
                    "price": price,
                    "z_score": round(float(z_score), 2),
                    "mean": round(float(mean), 2),
                    "std": round(float(std), 2),
                })

        return anomalies

    async def detect(self, db: AsyncSession, product_id: str, days: int = 30) -> dict:
        since = datetime.utcnow() - timedelta(days=days)

        stmt = (
            select(PriceRecord)
            .where(PriceRecord.product_id == product_id, PriceRecord.scraped_at >= since)
            .order_by(PriceRecord.scraped_at.asc())
        )
        result = await db.execute(stmt)
        records = result.scalars().all()

        if not records:
            return {"anomalies": [], "summary": "No price data found"}

        prices = [float(r.price) for r in records]
        stat_anomalies = self._detect_statistical(prices)

        if not stat_anomalies:
            return {"anomalies": [], "summary": "No anomalies detected"}

        product_stmt = select(Product).where(Product.id == product_id)
        product = (await db.execute(product_stmt)).scalar_one_or_none()
        product_name = product.name if product else "Unknown"

        price_history = [
            {"price": float(r.price), "date": r.scraped_at.isoformat()}
            for r in records
        ]

        user_message = (
            f"Ürün: {product_name}\n"
            f"Son {days} günlük fiyat geçmişi:\n"
            f"{price_history}\n\n"
            f"İstatistiksel anomaliler (z-score > 2.5):\n"
            f"{stat_anomalies}\n\n"
            f"Bu anomalileri değerlendir."
        )

        return await claude_client.ask_json(SYSTEM_PROMPT, user_message)


anomaly_detector = AnomalyDetector()
