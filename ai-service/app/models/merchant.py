import uuid
from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Numeric, String
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import relationship

from app.models.product import Base


class Merchant(Base):
    __tablename__ = "merchants"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False)
    domain = Column(String(500), nullable=True)
    logo_url = Column("logoUrl", String(500), nullable=True)
    rating = Column(Numeric(3, 2), default=0)
    is_active = Column("isActive", Boolean, default=True)
    scrape_config = Column("scrapeConfig", JSONB, nullable=True)
    created_at = Column("createdAt", DateTime, default=datetime.utcnow)
    updated_at = Column("updatedAt", DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    prices = relationship("PriceRecord", back_populates="merchant")
