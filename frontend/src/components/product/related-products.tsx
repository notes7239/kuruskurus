'use client';

import { useProducts } from '@/hooks/use-products';
import { ProductCard } from '@/components/product/product-card';
import { ProductCardSkeleton } from '@/components/ui/skeleton';
import { PackageOpen } from 'lucide-react';

type Props = {
  categoryId: string;
  currentProductId: string;
};

export function RelatedProducts({ categoryId, currentProductId }: Props) {
  const { data, isLoading } = useProducts(1, 5, categoryId);

  // Filter out the current product
  const products = (data?.items ?? []).filter((p) => p.id !== currentProductId).slice(0, 4);

  if (isLoading) {
    return (
      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Benzer Ürünler</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Benzer Ürünler</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
