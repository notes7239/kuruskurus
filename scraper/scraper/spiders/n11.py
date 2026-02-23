import json

import scrapy

from scraper.spiders.base import BaseSpider


class N11Spider(BaseSpider):
    name = "n11"
    merchant_name = "N11"
    merchant_domain = "n11.com"
    allowed_domains = ["n11.com"]

    categories = [
        {"name": "Elektronik", "path": "bilgisayar"},
        {"name": "Telefon", "path": "telefon"},
        {"name": "TV & Ses", "path": "tv-ses-goruntu"},
        {"name": "Beyaz Eşya", "path": "beyaz-esya"},
        {"name": "Ev & Yaşam", "path": "ev-yasam"},
        {"name": "Moda - Kadın", "path": "kadin-giyim"},
        {"name": "Moda - Erkek", "path": "erkek-giyim"},
        {"name": "Kozmetik", "path": "kozmetik-kisisel-bakim"},
        {"name": "Kitap & Hobi", "path": "kitap-muzik-film-oyun"},
    ]

    def start_requests(self):
        for category in self.categories:
            url = f"https://www.n11.com/{category['path']}"
            yield scrapy.Request(
                url=url,
                callback=self.parse_listing,
                meta={"category_name": category["name"], "page": 1, "base_url": url},
            )

    def parse_listing(self, response):
        category_name = response.meta["category_name"]
        page = response.meta["page"]
        base_url = response.meta["base_url"]

        # Try JSON-LD structured data
        json_ld = response.xpath('//script[@type="application/ld+json"]/text()').getall()
        for script in json_ld:
            try:
                data = json.loads(script)
                if isinstance(data, dict) and data.get("@type") == "ItemList":
                    yield from self._parse_json_ld(data, category_name)
                    break
            except json.JSONDecodeError:
                continue
        else:
            # Fallback to HTML parsing
            yield from self._parse_html(response, category_name)

        # Pagination
        if page < self.max_pages:
            products = response.css(".columnContent .pro")
            if products:
                next_url = f"{base_url}?pg={page + 1}"
                yield scrapy.Request(
                    url=next_url,
                    callback=self.parse_listing,
                    meta={"category_name": category_name, "page": page + 1, "base_url": base_url},
                )

    def _parse_json_ld(self, data, category_name):
        for item in data.get("itemListElement", []):
            product = item.get("item", {})
            offers = product.get("offers", {})

            yield self.make_item(
                name=product.get("name", ""),
                brand=product.get("brand", {}).get("name", ""),
                price=offers.get("price"),
                image_url=product.get("image"),
                product_url=product.get("url"),
                category_name=category_name,
                in_stock=offers.get("availability", "").endswith("InStock"),
            )

    def _parse_html(self, response, category_name):
        products = response.css(".columnContent .pro")

        for card in products:
            name = self.extract_text(card.css(".proName a::text"))
            price = self.extract_price(card.css(".newPrice ins::text"))
            original_price = self.extract_price(card.css(".oldPrice del::text"))
            image = card.css(".imgOrj::attr(data-original)").get() or card.css("img::attr(src)").get()
            link = card.css(".proName a::attr(href)").get()

            if name and price:
                yield self.make_item(
                    name=name,
                    price=price,
                    original_price=original_price,
                    image_url=image,
                    product_url=link,
                    category_name=category_name,
                )
