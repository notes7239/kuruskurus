import re
import uuid
from datetime import datetime
from decimal import Decimal, InvalidOperation

from scrapy.exceptions import DropItem
from slugify import slugify
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.models.merchant import Merchant
from app.models.price_record import PriceRecord
from app.models.product import Product


class CleanDataPipeline:
    """Clean and validate scraped data before DB insertion."""

    def process_item(self, item, spider):
        # Name is required
        if not item.get("name"):
            raise DropItem("Missing product name")

        # Clean name
        item["name"] = item["name"].strip()[:500]

        # Clean brand
        if item.get("brand"):
            item["brand"] = item["brand"].strip()[:100]

        # Parse and validate price
        price = self._parse_price(item.get("price"))
        if price is None or price <= 0:
            raise DropItem(f"Invalid price for {item['name']}: {item.get('price')}")
        item["price"] = price

        # Parse original price
        original_price = self._parse_price(item.get("original_price"))
        item["original_price"] = original_price

        # Default currency
        if not item.get("currency"):
            item["currency"] = "TRY"

        # Default stock status
        if item.get("in_stock") is None:
            item["in_stock"] = True

        # Ensure merchant info
        if not item.get("merchant_name"):
            raise DropItem(f"Missing merchant for {item['name']}")

        return item

    def _parse_price(self, raw_price):
        if raw_price is None:
            return None
        if isinstance(raw_price, (int, float, Decimal)):
            return Decimal(str(raw_price))
        # Handle Turkish format: "1.234,56 TL" -> 1234.56
        price_str = str(raw_price).strip()
        price_str = re.sub(r"[^\d.,]", "", price_str)
        if not price_str:
            return None
        # Turkish: 1.234,56 -> 1234.56
        if "," in price_str and "." in price_str:
            price_str = price_str.replace(".", "").replace(",", ".")
        elif "," in price_str:
            price_str = price_str.replace(",", ".")
        try:
            return Decimal(price_str)
        except InvalidOperation:
            return None


class PostgresPipeline:
    """Write scraped items to PostgreSQL."""

    def __init__(self, database_url):
        self.database_url = database_url
        self.engine = None
        self._merchant_cache = {}

    @classmethod
    def from_crawler(cls, crawler):
        return cls(
            database_url=crawler.settings.get("DATABASE_URL"),
        )

    def open_spider(self, spider):
        self.engine = create_engine(self.database_url, echo=False)
        self._merchant_cache = {}
        spider.logger.info("PostgresPipeline connected to database")

    def close_spider(self, spider):
        if self.engine:
            self.engine.dispose()
        spider.logger.info(
            f"PostgresPipeline closed. Merchant cache: {len(self._merchant_cache)} entries"
        )

    def process_item(self, item, spider):
        with Session(self.engine) as session:
            try:
                merchant = self._get_or_create_merchant(session, item)
                product = self._get_or_create_product(session, item)
                self._create_price_record(session, item, product, merchant)
                self._update_product_prices(session, product)
                session.commit()
            except Exception as e:
                session.rollback()
                spider.logger.error(f"DB error for {item.get('name')}: {e}")
                raise DropItem(f"Database error: {e}")

        return item

    def _get_or_create_merchant(self, session, item):
        merchant_name = item["merchant_name"]
        merchant_domain = item.get("merchant_domain", "")

        # Check cache first
        cache_key = merchant_name.lower()
        if cache_key in self._merchant_cache:
            return session.get(Merchant, self._merchant_cache[cache_key])

        # Check DB
        slug = slugify(merchant_name)
        merchant = session.execute(
            select(Merchant).where(Merchant.slug == slug)
        ).scalar_one_or_none()

        if not merchant:
            merchant = Merchant(
                id=uuid.uuid4(),
                name=merchant_name,
                slug=slug,
                domain=merchant_domain,
                is_active=True,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            session.add(merchant)
            session.flush()

        self._merchant_cache[cache_key] = merchant.id
        return merchant

    def _get_or_create_product(self, session, item):
        # Generate slug from name + brand
        slug_source = item["name"]
        if item.get("brand"):
            slug_source = f"{item['brand']} {slug_source}"
        slug = slugify(slug_source)[:255]

        product = session.execute(
            select(Product).where(Product.slug == slug)
        ).scalar_one_or_none()

        if product:
            # Update existing product
            if item.get("description") and not product.description:
                product.description = item["description"]
            if item.get("image_url") and not product.image_url:
                product.image_url = item["image_url"]
            if item.get("attributes"):
                existing = product.attributes or {}
                existing.update(item["attributes"])
                product.attributes = existing
            product.updated_at = datetime.utcnow()
        else:
            product = Product(
                id=uuid.uuid4(),
                name=item["name"],
                slug=slug,
                description=item.get("description"),
                brand=item.get("brand"),
                image_url=item.get("image_url"),
                attributes=item.get("attributes"),
                is_active=True,
                merchant_count=0,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            session.add(product)
            session.flush()

        return product

    def _create_price_record(self, session, item, product, merchant):
        record = PriceRecord(
            id=uuid.uuid4(),
            price=item["price"],
            original_price=item.get("original_price"),
            currency=item.get("currency", "TRY"),
            in_stock=item.get("in_stock", True),
            product_url=item.get("product_url"),
            product_id=product.id,
            merchant_id=merchant.id,
            scraped_at=datetime.utcnow(),
            created_at=datetime.utcnow(),
        )
        session.add(record)

    def _update_product_prices(self, session, product):
        """Update product min/max prices and merchant count from all price records."""
        from sqlalchemy import func

        result = session.execute(
            select(
                func.min(PriceRecord.price),
                func.max(PriceRecord.price),
                func.count(func.distinct(PriceRecord.merchant_id)),
            ).where(
                PriceRecord.product_id == product.id,
                PriceRecord.in_stock.is_(True),
            )
        ).one()

        min_price, max_price, merchant_count = result
        if min_price is not None:
            product.min_price = min_price
            product.max_price = max_price
            product.merchant_count = merchant_count
