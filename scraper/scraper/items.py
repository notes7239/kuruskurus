import scrapy


class ProductItem(scrapy.Item):
    # Product info
    name = scrapy.Field()
    brand = scrapy.Field()
    description = scrapy.Field()
    image_url = scrapy.Field()
    attributes = scrapy.Field()  # dict of key-value pairs
    category_name = scrapy.Field()
    category_path = scrapy.Field()  # e.g. "Elektronik > Telefon > Akıllı Telefon"

    # Price info
    price = scrapy.Field()
    original_price = scrapy.Field()
    currency = scrapy.Field()
    in_stock = scrapy.Field()

    # Source info
    product_url = scrapy.Field()
    merchant_name = scrapy.Field()
    merchant_domain = scrapy.Field()
