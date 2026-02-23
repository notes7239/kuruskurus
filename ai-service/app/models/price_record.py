import uuid
from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Numeric, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.models.product import Base


class PriceRecord(Base):
    __tablename__ = "price_records"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    price = Column(Numeric(12, 2), nullable=False)
    original_price = Column("originalPrice", Numeric(12, 2), nullable=True)
    currency = Column(String(10), default="TRY")
    in_stock = Column("inStock", Boolean, default=True)
    product_url = Column("productUrl", String(1000), nullable=True)
    product_id = Column("productId", UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"))
    merchant_id = Column("merchantId", UUID(as_uuid=True), ForeignKey("merchants.id", ondelete="CASCADE"))
    scraped_at = Column("scrapedAt", DateTime, default=datetime.utcnow)
    created_at = Column("createdAt", DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="prices")
    merchant = relationship("Merchant", back_populates="prices")
