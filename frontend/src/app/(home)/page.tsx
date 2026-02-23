import { SearchBar } from '@/components/search/search-bar';
import { CategoryGrid } from '@/components/home/category-grid';
import { ProductGrid } from '@/components/home/product-grid';

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            En Uygun Fiyatı Bulun
          </h1>
          <p className="mb-8 text-lg text-blue-100">
            Binlerce mağazadan fiyat karşılaştırması yapın, fiyat düşüşlerini takip edin.
          </p>
          <div className="mx-auto max-w-2xl">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">Popüler Kategoriler</h2>
        <CategoryGrid />
      </section>

      {/* Popular Products */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">En Çok Takip Edilen Ürünler</h2>
        <ProductGrid />
      </section>
    </div>
  );
}
