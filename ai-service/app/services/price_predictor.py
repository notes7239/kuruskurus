import logging
from datetime import datetime, timedelta

import numpy as np
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import PriceRecord, Product

logger = logging.getLogger(__name__)


class PricePredictor:
    async def predict(self, db: AsyncSession, product_id: str, days_ahead: int = 7) -> dict:
        since = datetime.utcnow() - timedelta(days=90)

        stmt = (
            select(PriceRecord)
            .where(PriceRecord.product_id == product_id, PriceRecord.scraped_at >= since)
            .order_by(PriceRecord.scraped_at.asc())
        )
        result = await db.execute(stmt)
        records = result.scalars().all()

        if len(records) < 10:
            return {"error": "Not enough data for prediction", "min_required": 10, "available": len(records)}

        prices = np.array([float(r.price) for r in records])
        timestamps = np.array([(r.scraped_at - records[0].scraped_at).total_seconds() for r in records])

        # Linear regression
        coeffs = np.polyfit(timestamps, prices, deg=1)
        slope, intercept = coeffs

        # Trend direction
        if slope > 0.01:
            trend = "increasing"
        elif slope < -0.01:
            trend = "decreasing"
        else:
            trend = "stable"

        # Predict future prices
        last_ts = timestamps[-1]
        predictions = []
        for day in range(1, days_ahead + 1):
            future_ts = last_ts + (day * 86400)
            predicted_price = max(0, slope * future_ts + intercept)
            predictions.append({
                "day": day,
                "date": (datetime.utcnow() + timedelta(days=day)).strftime("%Y-%m-%d"),
                "predicted_price": round(float(predicted_price), 2),
            })

        current_price = float(prices[-1])
        avg_price = round(float(np.mean(prices)), 2)
        min_price = round(float(np.min(prices)), 2)
        max_price = round(float(np.max(prices)), 2)
        volatility = round(float(np.std(prices) / np.mean(prices) * 100), 2)

        return {
            "product_id": product_id,
            "current_price": current_price,
            "statistics": {
                "avg": avg_price,
                "min": min_price,
                "max": max_price,
                "volatility_pct": volatility,
                "data_points": len(records),
            },
            "trend": trend,
            "predictions": predictions,
        }


price_predictor = PricePredictor()
