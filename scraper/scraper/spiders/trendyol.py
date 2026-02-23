import json

from scraper.spiders.base import BaseSpider


class TrendyolSpider(BaseSpider):
    name = "trendyol"
    merchant_name = "Trendyol"
    merchant_domain = "trendyol.com"
    allowed_domains = ["trendyol.com"]

    # Trendyol public API endpoint for product listings
    api_base = "https://public.trendyol.com/discovery-web-searchgw-service/v2/api/infinite-scroll"

    # Main categories to scrape
    categories = [
        {"name": "Elektronik", "path": "elektronik-x-c103108"},
        {"name": "Ev & Yaşam", "path": "ev-yasam-x-c103110"},
        {"name": "Giyim - Kadın", "path": "kadin-x-c103112"},
        {"name": "Giyim - Erkek", "path": "erkek-x-c103114"},
        {"name": "Anne & Çocuk", "path": "anne-cocuk-x-c103116"},
        {"name": "Süpermarket", "path": "supermarket-x-c103946"},
        {"name": "Kozmetik", "path": "kozmetik-x-c104166"},
        {"name": "Spor & Outdoor", "path": "spor-outdoor-x-c103118"},
        {"name": "Kitap", "path": "kitap-x-c103350"},
    ]

    def start_requests(self):
        for category in self.categories:
            url = f"https://www.trendyol.com/{category['path']}"
            yield self.make_request(url, category["name"], page=1)

    def make_request(self, url, category_name, page=1):
        return self.request(
            url=f"{url}?pi={page}",
            callback=self.parse_listing,
            meta={"category_name": category_name, "page": page, "base_url": url},
        )

    def request(self, url, callback, meta=None):
        import scrapy
        return scrapy.Request(url=url, callback=callback, meta=meta)

    def parse_listing(self, response):
        category_name = response.meta["category_name"]
        page = response.meta["page"]
        base_url = response.meta["base_url"]

        # Try to extract product data from embedded JSON
        scripts = response.xpath('//script[contains(text(), "__SEARCH_RESULT__")]/text()').get()
        if scripts:
            yield from self._parse_json_listing(scripts, category_name)
        else:
            # Fallback: parse HTML product cards
            yield from self._parse_html_listing(response, category_name)

        # Pagination
        if page < self.max_pages:
            next_products = response.css(".p-card-wrppr")
            if next_products:
                yield self.make_request(base_url, category_name, page + 1)

    def _parse_json_listing(self, script_text, category_name):
        try:
            # Extract JSON from script tag
            start = script_text.index("{")
            end = script_text.rindex("}") + 1
            data = json.loads(script_text[start:end])
            products = data.get("result", {}).get("products", [])

            for p in products:
                yield self.make_item(
                    name=p.get("name", ""),
                    brand=p.get("brand", {}).get("name", ""),
                    price=p.get("price", {}).get("sellingPrice"),
                    original_price=p.get("price", {}).get("originalPrice"),
                    image_url=self._build_image_url(p.get("images", [])),
                    product_url=f"https://www.trendyol.com{p.get('url', '')}",
                    category_name=category_name,
                    in_stock=True,
                    attributes=self._extract_attributes(p),
                )
        except (ValueError, json.JSONDecodeError) as e:
            self.logger.warning(f"Failed to parse Trendyol JSON: {e}")

    def _parse_html_listing(self, response, category_name):
        products = response.css(".p-card-wrppr")
        for card in products:
            name = self.extract_text(card.css(".prdct-desc-cntnr-name::text"))
            brand = self.extract_text(card.css(".prdct-desc-cntnr-name span::text"))
            price = self.extract_price(card.css(".prc-box-dscntd::text"))
            original_price = self.extract_price(card.css(".prc-box-orgnl::text"))
            image = card.css(".p-card-img::attr(src)").get()
            link = card.css("a::attr(href)").get()

            if name and price:
                yield self.make_item(
                    name=name,
                    brand=brand,
                    price=price,
                    original_price=original_price,
                    image_url=image,
                    product_url=f"https://www.trendyol.com{link}" if link else None,
                    category_name=category_name,
                )

    def _build_image_url(self, images):
        if images:
            return f"https://cdn.dsmcdn.com/ty{images[0]}"
        return None

    def _extract_attributes(self, product_data):
        attrs = {}
        for attr in product_data.get("attributes", []):
            key = attr.get("key", "")
            value = attr.get("value", "")
            if key and value:
                attrs[key] = value
        return attrs if attrs else None
