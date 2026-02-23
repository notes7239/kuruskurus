import { DataSource } from 'typeorm';
import { Category } from '../entities/category.entity';
import { Merchant } from '../entities/merchant.entity';
import { Product } from '../entities/product.entity';
import { PriceRecord } from '../entities/price-record.entity';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME || 'kuruskurus',
  password: process.env.DB_PASSWORD || 'changeme',
  database: process.env.DB_DATABASE || 'kuruskurus',
  entities: [Category, Merchant, Product, PriceRecord],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();
  console.log('Database connected');

  const categoryRepo = dataSource.getRepository(Category);
  const merchantRepo = dataSource.getRepository(Merchant);
  const productRepo = dataSource.getRepository(Product);
  const priceRepo = dataSource.getRepository(PriceRecord);

  // Clear existing data (use query builder for empty criteria)
  await dataSource.createQueryBuilder().delete().from(PriceRecord).execute();
  await dataSource.createQueryBuilder().delete().from(Product).execute();
  await dataSource.createQueryBuilder().delete().from(Merchant).execute();
  await dataSource.createQueryBuilder().delete().from(Category).execute();
  console.log('Existing data cleared');

  // === CATEGORIES ===
  const parentCategories = [
    { name: 'Elektronik', slug: 'elektronik', sortOrder: 1 },
    { name: 'Ev & Yaşam', slug: 'ev-yasam', sortOrder: 2 },
    { name: 'Moda', slug: 'moda', sortOrder: 3 },
    { name: 'Kozmetik', slug: 'kozmetik', sortOrder: 4 },
    { name: 'Spor & Outdoor', slug: 'spor-outdoor', sortOrder: 5 },
    { name: 'Kitap & Hobi', slug: 'kitap-hobi', sortOrder: 6 },
    { name: 'Anne & Çocuk', slug: 'anne-cocuk', sortOrder: 7 },
    { name: 'Süpermarket', slug: 'supermarket', sortOrder: 8 },
  ];

  const savedParents: Record<string, Category> = {};
  for (const cat of parentCategories) {
    const saved = await categoryRepo.save(categoryRepo.create(cat));
    savedParents[cat.slug] = saved;
  }

  const childCategories = [
    { name: 'Telefon', slug: 'telefon', parent: 'elektronik', sortOrder: 1 },
    { name: 'Bilgisayar', slug: 'bilgisayar', parent: 'elektronik', sortOrder: 2 },
    { name: 'TV & Görüntü', slug: 'tv-goruntu', parent: 'elektronik', sortOrder: 3 },
    { name: 'Kulaklık', slug: 'kulaklik', parent: 'elektronik', sortOrder: 4 },
    { name: 'Akıllı Saat', slug: 'akilli-saat', parent: 'elektronik', sortOrder: 5 },
    { name: 'Beyaz Eşya', slug: 'beyaz-esya', parent: 'ev-yasam', sortOrder: 1 },
    { name: 'Küçük Ev Aletleri', slug: 'kucuk-ev-aletleri', parent: 'ev-yasam', sortOrder: 2 },
    { name: 'Mobilya', slug: 'mobilya', parent: 'ev-yasam', sortOrder: 3 },
    { name: 'Kadın Giyim', slug: 'kadin-giyim', parent: 'moda', sortOrder: 1 },
    { name: 'Erkek Giyim', slug: 'erkek-giyim', parent: 'moda', sortOrder: 2 },
    { name: 'Ayakkabı', slug: 'ayakkabi', parent: 'moda', sortOrder: 3 },
    { name: 'Makyaj', slug: 'makyaj', parent: 'kozmetik', sortOrder: 1 },
    { name: 'Cilt Bakımı', slug: 'cilt-bakimi', parent: 'kozmetik', sortOrder: 2 },
    { name: 'Parfüm', slug: 'parfum', parent: 'kozmetik', sortOrder: 3 },
    { name: 'Spor Giyim', slug: 'spor-giyim', parent: 'spor-outdoor', sortOrder: 1 },
    { name: 'Spor Ekipmanları', slug: 'spor-ekipmanlari', parent: 'spor-outdoor', sortOrder: 2 },
    { name: 'Kitap', slug: 'kitap', parent: 'kitap-hobi', sortOrder: 1 },
    { name: 'Oyun & Oyun Konsolları', slug: 'oyun-konsollari', parent: 'kitap-hobi', sortOrder: 2 },
    { name: 'Bebek', slug: 'bebek', parent: 'anne-cocuk', sortOrder: 1 },
    { name: 'Çocuk Giyim', slug: 'cocuk-giyim', parent: 'anne-cocuk', sortOrder: 2 },
    { name: 'Gıda', slug: 'gida', parent: 'supermarket', sortOrder: 1 },
    { name: 'İçecek', slug: 'icecek', parent: 'supermarket', sortOrder: 2 },
    { name: 'Temizlik', slug: 'temizlik', parent: 'supermarket', sortOrder: 3 },
  ];

  const savedChildren: Record<string, Category> = {};
  for (const child of childCategories) {
    const saved = await categoryRepo.save(
      categoryRepo.create({
        name: child.name,
        slug: child.slug,
        sortOrder: child.sortOrder,
        parentId: savedParents[child.parent].id,
      }),
    );
    savedChildren[child.slug] = saved;
  }
  console.log(`${parentCategories.length} parent + ${childCategories.length} child categories created`);

  // === MERCHANTS ===
  const merchants = [
    { name: 'Trendyol', slug: 'trendyol', domain: 'trendyol.com', rating: 4.5 },
    { name: 'Hepsiburada', slug: 'hepsiburada', domain: 'hepsiburada.com', rating: 4.3 },
    { name: 'Amazon', slug: 'amazon', domain: 'amazon.com.tr', rating: 4.6 },
    { name: 'N11', slug: 'n11', domain: 'n11.com', rating: 4.1 },
    { name: 'MediaMarkt', slug: 'mediamarkt', domain: 'mediamarkt.com.tr', rating: 4.2 },
  ];

  const savedMerchants: Record<string, Merchant> = {};
  for (const m of merchants) {
    const saved = await merchantRepo.save(merchantRepo.create(m));
    savedMerchants[m.slug] = saved;
  }
  console.log(`${merchants.length} merchants created`);

  // === PRODUCTS ===
  const products = [
    { name: 'iPhone 15 Pro Max 256GB', slug: 'iphone-15-pro-max-256gb', brand: 'Apple', category: 'telefon', prices: [74999, 72499, 76999] },
    { name: 'Samsung Galaxy S24 Ultra 256GB', slug: 'samsung-galaxy-s24-ultra-256gb', brand: 'Samsung', category: 'telefon', prices: [64999, 62999, 67999] },
    { name: 'MacBook Air M3 13" 8GB 256GB', slug: 'macbook-air-m3-13-8gb-256gb', brand: 'Apple', category: 'bilgisayar', prices: [42999, 44999, 41999] },
    { name: 'Lenovo IdeaPad 3 i5 16GB 512GB', slug: 'lenovo-ideapad-3-i5-16gb-512gb', brand: 'Lenovo', category: 'bilgisayar', prices: [18999, 17499, 19499] },
    { name: 'Sony WH-1000XM5 Kablosuz Kulaklık', slug: 'sony-wh-1000xm5', brand: 'Sony', category: 'kulaklik', prices: [8999, 9499, 8499] },
    { name: 'Apple AirPods Pro 2', slug: 'apple-airpods-pro-2', brand: 'Apple', category: 'kulaklik', prices: [7999, 8499, 7499] },
    { name: 'Samsung 65" QE65Q80C QLED 4K TV', slug: 'samsung-65-qe65q80c-qled-4k', brand: 'Samsung', category: 'tv-goruntu', prices: [34999, 32999, 36999] },
    { name: 'LG 55" OLED55C3 4K OLED TV', slug: 'lg-55-oled55c3-4k-oled', brand: 'LG', category: 'tv-goruntu', prices: [42999, 39999, 44999] },
    { name: 'Apple Watch Series 9 45mm', slug: 'apple-watch-series-9-45mm', brand: 'Apple', category: 'akilli-saat', prices: [14999, 15499, 13999] },
    { name: 'Samsung Galaxy Watch 6 Classic', slug: 'samsung-galaxy-watch-6-classic', brand: 'Samsung', category: 'akilli-saat', prices: [9999, 10499, 9499] },
    { name: 'Arçelik 8143 YK Bulaşık Makinesi', slug: 'arcelik-8143-yk-bulasik', brand: 'Arçelik', category: 'beyaz-esya', prices: [12999, 11999, 13499] },
    { name: 'Bosch Serie 6 Çamaşır Makinesi', slug: 'bosch-serie-6-camasir', brand: 'Bosch', category: 'beyaz-esya', prices: [19999, 18499, 21499] },
    { name: 'Dyson V15 Detect Şarjlı Süpürge', slug: 'dyson-v15-detect-sarjli', brand: 'Dyson', category: 'kucuk-ev-aletleri', prices: [24999, 22999, 26999] },
    { name: 'Philips Airfryer XXL HD9870', slug: 'philips-airfryer-xxl-hd9870', brand: 'Philips', category: 'kucuk-ev-aletleri', prices: [7999, 7499, 8499] },
    { name: 'PlayStation 5 Slim', slug: 'playstation-5-slim', brand: 'Sony', category: 'oyun-konsollari', prices: [18999, 17999, 19499] },
    { name: 'Nike Air Force 1 Low', slug: 'nike-air-force-1-low', brand: 'Nike', category: 'ayakkabi', prices: [3499, 3199, 3799] },
    { name: 'Adidas Ultraboost 23', slug: 'adidas-ultraboost-23', brand: 'Adidas', category: 'ayakkabi', prices: [4999, 4499, 5299] },
    { name: 'La Roche-Posay Effaclar Duo+', slug: 'la-roche-posay-effaclar-duo', brand: 'La Roche-Posay', category: 'cilt-bakimi', prices: [549, 499, 599] },
    { name: 'Estée Lauder Double Wear Foundation', slug: 'estee-lauder-double-wear', brand: 'Estée Lauder', category: 'makyaj', prices: [1899, 1749, 1999] },
    { name: 'Dior Sauvage EDP 100ml', slug: 'dior-sauvage-edp-100ml', brand: 'Dior', category: 'parfum', prices: [4299, 3999, 4599] },
    { name: 'İstanbul Hatırası - Ahmet Ümit', slug: 'istanbul-hatirasi-ahmet-umit', brand: 'Everest Yayınları', category: 'kitap', prices: [89, 79, 95] },
    { name: 'Nike Dri-FIT Erkek Tişört', slug: 'nike-dri-fit-erkek-tisort', brand: 'Nike', category: 'spor-giyim', prices: [899, 799, 949] },
    { name: 'IKEA KALLAX Raf Ünitesi', slug: 'ikea-kallax-raf-unitesi', brand: 'IKEA', category: 'mobilya', prices: [1299, 1199, 1399] },
  ];

  const merchantKeys = Object.keys(savedMerchants);

  for (const p of products) {
    const categoryEntity = savedChildren[p.category] || savedParents[p.category];
    const minPrice = Math.min(...p.prices);
    const maxPrice = Math.max(...p.prices);

    const product = await productRepo.save(
      productRepo.create({
        name: p.name,
        slug: p.slug,
        brand: p.brand,
        categoryId: categoryEntity?.id,
        minPrice,
        maxPrice,
        merchantCount: p.prices.length,
        isActive: true,
      }),
    );

    // Create price records for each merchant
    for (let i = 0; i < p.prices.length && i < merchantKeys.length; i++) {
      const merchant = savedMerchants[merchantKeys[i]];
      const now = new Date();

      // Create historical prices (30 days)
      for (let day = 30; day >= 0; day -= 5) {
        const date = new Date(now);
        date.setDate(date.getDate() - day);
        const variation = (Math.random() - 0.5) * p.prices[i] * 0.05;
        const historicalPrice = Math.round(p.prices[i] + variation);

        await priceRepo.save(
          priceRepo.create({
            price: historicalPrice,
            originalPrice: Math.round(historicalPrice * 1.15),
            currency: 'TRY',
            inStock: true,
            productUrl: `https://${merchant.domain}/p/${p.slug}`,
            productId: product.id,
            merchantId: merchant.id,
            scrapedAt: date,
          }),
        );
      }

      // Current price
      await priceRepo.save(
        priceRepo.create({
          price: p.prices[i],
          originalPrice: Math.round(p.prices[i] * 1.15),
          currency: 'TRY',
          inStock: true,
          productUrl: `https://${merchant.domain}/p/${p.slug}`,
          productId: product.id,
          merchantId: merchant.id,
          scrapedAt: now,
        }),
      );
    }
  }

  console.log(`${products.length} products with price records created`);
  console.log('Seed completed successfully!');

  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
