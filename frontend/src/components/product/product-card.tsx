import Link from 'next/link';
import { Heart, ImageOff, Store } from 'lucide-react';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const priceChange =
    product.minPrice && product.maxPrice
      ? ((Number(product.maxPrice) - Number(product.minPrice)) / Number(product.maxPrice)) * 100
      : 0;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="card group relative overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 opacity-0 shadow-sm backdrop-blur-sm transition-all duration-200 hover:bg-white hover:shadow-md group-hover:opacity-100"
        aria-label="Favorilere ekle"
      >
        <Heart className="h-4 w-4 text-gray-500 transition-colors hover:text-red-500" />
      </button>

      {/* Price Drop Badge */}
      {priceChange > 5 && (
        <div className="absolute left-3 top-3 z-10 rounded-full bg-green-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
          %{priceChange.toFixed(0)} ucuz
        </div>
      )}

      {/* Image */}
      <div className="aspect-square overflow-hidden bg-gray-50 p-4">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-300">
            <ImageOff className="h-10 w-10" />
            <span className="text-xs">Görsel yok</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        {product.brand && (
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">
            {product.brand}
          </p>
        )}
        <h3 className="mb-3 line-clamp-2 text-sm font-medium text-gray-800 transition-colors group-hover:text-primary-600">
          {product.name}
        </h3>

        <div className="flex items-end justify-between">
          <div>
            <p className="price-tag">
              {product.minPrice
                ? `₺${Number(product.minPrice).toLocaleString('tr-TR')}`
                : 'Fiyat yok'}
            </p>
            {product.merchantCount > 0 && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-gray-500">
                <Store className="h-3 w-3" />
                {product.merchantCount} mağaza
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
