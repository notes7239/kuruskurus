import scrapy

from scraper.spiders.base import BaseSpider


class AmazonTrSpider(BaseSpider):
    name = "amazon_tr"
    merchant_name = "Amazon"
    merchant_domain = "amazon.com.tr"
    allowed_domains = ["amazon.com.tr"]

    custom_settings = {
        "DOWNLOAD_DELAY": 3,
        "CONCURRENT_REQUESTS_PER_DOMAIN": 2,
    }

    categories = [
        {"name": "Elektronik", "path": "s?i=electronics&rh=n%3A12466305031"},
        {"name": "Bilgisayar", "path": "s?i=computers&rh=n%3A12466496031"},
        {"name": "Ev & Yaşam", "path": "s?i=kitchen&rh=n%3A12467087031"},
        {"name": "Moda", "path": "s?i=fashion&rh=n%3A12466164031"},
        {"name": "Kitap", "path": "s?i=stripbooks&rh=n%3A12466392031"},
        {"name": "Oyuncak", "path": "s?i=toys&rh=n%3A12467096031"},
        {"name": "Spor", "path": "s?i=sporting&rh=n%3A12466559031"},
        {"name": "Kozmetik", "path": "s?i=beauty&rh=n%3A12466575031"},
        {"name": "Bebek", "path": "s?i=baby&rh=n%3A12466533031"},
    ]

    def start_requests(self):
        for category in self.categories:
            url = f"https://www.amazon.com.tr/{category['path']}"
            yield scrapy.Request(
                url=url,
                callback=self.parse_listing,
                meta={"category_name": category["name"], "page": 1},
            )

    def parse_listing(self, response):
        category_name = response.meta["category_name"]
        page = response.meta["page"]

        products = response.css('[data-component-type="s-search-result"]')
        for card in products:
            yield from self._parse_product_card(card, category_name)

        # Pagination
        if page < self.max_pages:
            next_page = response.css("a.s-pagination-next::attr(href)").get()
            if next_page:
                yield scrapy.Request(
                    url=response.urljoin(next_page),
                    callback=self.parse_listing,
                    meta={"category_name": category_name, "page": page + 1},
                )

    def _parse_product_card(self, card, category_name):
        name = self.extract_text(
            card.css("h2 a span::text")
        )
        if not name:
            return

        # Price extraction — Amazon uses structured price spans
        whole = card.css(".a-price-whole::text").get()
        fraction = card.css(".a-price-fraction::text").get()
        price = None
        if whole:
            whole = whole.replace(".", "").replace(",", "").strip()
            fraction = (fraction or "00").strip()
            price = f"{whole}.{fraction}"

        # Original price (strikethrough)
        original_whole = card.css(".a-text-price .a-offscreen::text").get()
        original_price = None
        if original_whole:
            original_price = original_whole.strip()

        # Image
        image = card.css("img.s-image::attr(src)").get()

        # Link
        link = card.css("h2 a::attr(href)").get()

        # Brand
        brand = self.extract_text(card.css(".a-size-base-plus::text"))

        if price:
            yield self.make_item(
                name=name,
                brand=brand,
                price=price,
                original_price=original_price,
                image_url=image,
                product_url=f"https://www.amazon.com.tr{link}" if link else None,
                category_name=category_name,
            )
