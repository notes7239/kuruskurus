import json

import scrapy

from scraper.spiders.base import BaseSpider


class HepsiburadaSpider(BaseSpider):
    name = "hepsiburada"
    merchant_name = "Hepsiburada"
    merchant_domain = "hepsiburada.com"
    allowed_domains = ["hepsiburada.com"]

    categories = [
        {"name": "Bilgisayar/Tablet", "path": "bilgisayarlar-tabletler-c-2147483646_98"},
        {"name": "Telefon", "path": "cep-telefonlari-c-371965"},
        {"name": "TV & Görüntü", "path": "tv-goruntu-sistemleri-c-371816"},
        {"name": "Beyaz Eşya", "path": "beyaz-esya-c-371801"},
        {"name": "Küçük Ev Aletleri", "path": "kucuk-ev-aletleri-c-371830"},
        {"name": "Kitap", "path": "kitap-c-371849"},
        {"name": "Oyun & Oyun Konsolları", "path": "oyun-konsollari-c-371843"},
        {"name": "Spor & Outdoor", "path": "spor-outdoor-c-371879"},
        {"name": "Kozmetik", "path": "kozmetik-c-371852"},
    ]

    def start_requests(self):
        for category in self.categories:
            url = f"https://www.hepsiburada.com/{category['path']}"
            yield scrapy.Request(
                url=url,
                callback=self.parse_listing,
                meta={"category_name": category["name"], "page": 1, "base_url": url},
            )

    def parse_listing(self, response):
        category_name = response.meta["category_name"]
        page = response.meta["page"]
        base_url = response.meta["base_url"]

        # Try to get data from Next.js __NEXT_DATA__
        next_data = response.xpath('//script[@id="__NEXT_DATA__"]/text()').get()
        if next_data:
            yield from self._parse_next_data(next_data, category_name)
        else:
            yield from self._parse_html(response, category_name)

        # Pagination
        if page < self.max_pages:
            has_products = response.css("[data-test-id='product-card-item']") or response.css(".productListContent-item")
            if has_products:
                next_url = f"{base_url}?sayfa={page + 1}"
                yield scrapy.Request(
                    url=next_url,
                    callback=self.parse_listing,
                    meta={"category_name": category_name, "page": page + 1, "base_url": base_url},
                )

    def _parse_next_data(self, script_text, category_name):
        try:
            data = json.loads(script_text)
            products = (
                data.get("props", {})
                .get("pageProps", {})
                .get("products", [])
            )
            for p in products:
                yield self.make_item(
                    name=p.get("name", ""),
                    brand=p.get("brand", ""),
                    price=p.get("price"),
                    original_price=p.get("originalPrice"),
                    image_url=p.get("imageUrl") or p.get("image"),
                    product_url=self._build_product_url(p),
                    category_name=category_name,
                    in_stock=p.get("inStock", True),
                )
        except (json.JSONDecodeError, KeyError) as e:
            self.logger.warning(f"Failed to parse Hepsiburada JSON: {e}")

    def _parse_html(self, response, category_name):
        products = response.css("[data-test-id='product-card-item']")
        if not products:
            products = response.css(".productListContent-item")

        for card in products:
            name = self.extract_text(
                card.css("[data-test-id='product-card-name']::text")
            ) or self.extract_text(card.css(".product-title::text"))

            price = self.extract_price(
                card.css("[data-test-id='price-current-price']::text")
            ) or self.extract_price(card.css(".price-value::text"))

            original_price = self.extract_price(
                card.css("[data-test-id='price-old-price']::text")
            )

            image = (
                card.css("img::attr(src)").get()
                or card.css("img::attr(data-src)").get()
            )
            link = card.css("a::attr(href)").get()

            if name and price:
                yield self.make_item(
                    name=name,
                    price=price,
                    original_price=original_price,
                    image_url=image,
                    product_url=f"https://www.hepsiburada.com{link}" if link and not link.startswith("http") else link,
                    category_name=category_name,
                )

    def _build_product_url(self, product_data):
        url = product_data.get("url", "")
        if url and not url.startswith("http"):
            return f"https://www.hepsiburada.com{url}"
        return url
