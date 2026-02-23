import json

import scrapy

from scraper.spiders.base import BaseSpider


class MediaMarktSpider(BaseSpider):
    name = "mediamarkt"
    merchant_name = "MediaMarkt"
    merchant_domain = "mediamarkt.com.tr"
    allowed_domains = ["mediamarkt.com.tr"]

    categories = [
        {"name": "Telefon", "path": "cep-telefonu-c116"},
        {"name": "Bilgisayar", "path": "bilgisayar-tablet-c520"},
        {"name": "TV", "path": "tv-c816"},
        {"name": "Kulaklık", "path": "kulaklik-c420"},
        {"name": "Oyun & Oyun Konsolları", "path": "oyun-konsolu-c111"},
        {"name": "Beyaz Eşya", "path": "beyaz-esya-c685"},
        {"name": "Küçük Ev Aletleri", "path": "kucuk-ev-aletleri-c737"},
        {"name": "Fotoğraf & Kamera", "path": "fotograf-makinesi-c431"},
        {"name": "Akıllı Saat", "path": "akilli-saat-c895"},
    ]

    def start_requests(self):
        for category in self.categories:
            url = f"https://www.mediamarkt.com.tr/{category['path']}"
            yield scrapy.Request(
                url=url,
                callback=self.parse_listing,
                meta={"category_name": category["name"], "page": 1, "base_url": url},
            )

    def parse_listing(self, response):
        category_name = response.meta["category_name"]
        page = response.meta["page"]
        base_url = response.meta["base_url"]

        # Try JSON-LD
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
            yield from self._parse_html(response, category_name)

        # Pagination
        if page < self.max_pages:
            next_link = response.css("a[data-test='pagination-next']::attr(href)").get()
            if not next_link:
                next_link = response.css(".pagination a.next::attr(href)").get()
            if next_link:
                yield scrapy.Request(
                    url=response.urljoin(next_link),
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
        products = response.css("[data-test='product-tile']")
        if not products:
            products = response.css(".product-wrapper")

        for card in products:
            name = self.extract_text(
                card.css("[data-test='product-title']::text")
            ) or self.extract_text(card.css(".product-name::text"))

            price = self.extract_price(
                card.css("[data-test='product-price']::text")
            ) or self.extract_price(card.css(".price::text"))

            original_price = self.extract_price(
                card.css("[data-test='product-price-old']::text")
            )

            image = card.css("img::attr(src)").get() or card.css("img::attr(data-src)").get()
            link = card.css("a::attr(href)").get()

            if name and price:
                yield self.make_item(
                    name=name,
                    price=price,
                    original_price=original_price,
                    image_url=image,
                    product_url=response.urljoin(link) if link else None,
                    category_name=category_name,
                )
