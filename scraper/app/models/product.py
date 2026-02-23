import uuid
from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import DeclarativeBase, relationship


class Base(DeclarativeBase):
    pass


class Product(Base):
    __tablename__ = "products"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(500), nullable=False)
    slug = Column(String(255), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    brand = Column(String(100), nullable=True)
    image_url = Column("imageUrl", String(500), nullable=True)
    attributes = Column(JSONB, nullable=True)
    min_price = Column("minPrice", Numeric(12, 2), nullable=True)
    max_price = Column("maxPrice", Numeric(12, 2), nullable=True)
    merchant_count = Column("merchantCount", Integer, default=0)
    is_active = Column("isActive", Boolean, default=True)
    category_id = Column("category_id", UUID(as_uuid=True), ForeignKey("categories.id"), nullable=True)
    created_at = Column("createdAt", DateTime, default=datetime.utcnow)
    updated_at = Column("updatedAt", DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    category = relationship("Category", back_populates="products")
    prices = relationship("PriceRecord", back_populates="product")
