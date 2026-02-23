import scrapy

from scraper.items import ProductItem


class BaseSpider(scrapy.Spider):
    """Base spider with common logic for all e-commerce spiders."""

    # Subclasses must define
    merchant_name: str = ""
    merchant_domain: str = ""

    # Pagination
    max_pages: int = 100
    current_page: int = 1

    custom_settings = {}

    def make_item(self, **kwargs) -> ProductItem:
        """Create a ProductItem with merchant info pre-filled."""
        item = ProductItem()
        item["merchant_name"] = self.merchant_name
        item["merchant_domain"] = self.merchant_domain
        item["currency"] = "TRY"
        item["in_stock"] = True
        for key, value in kwargs.items():
            if value is not None:
                item[key] = value
        return item

    def extract_text(self, selector, default=""):
        """Safely extract text from a selector."""
        if selector is None:
            return default
        text = selector.get()
        if text:
            return text.strip()
        return default

    def extract_price(self, selector):
        """Extract price text from a selector."""
        if selector is None:
            return None
        text = selector.get()
        if text:
            return text.strip()
        return None
