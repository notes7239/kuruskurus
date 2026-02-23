'use client';

import { useProducts } from '@/hooks/use-products';
import { ProductCard } from '@/components/product/product-card';
import { ProductCardSkeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { PackageOpen } from 'lucide-react';

export function ProductGrid() {
  const { data, isLoading, isError, refetch } = useProducts(1, 8);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorState title="Ürünler yüklenemedi" onRetry={refetch} />;
  }

  const products = data?.items ?? [];

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <PackageOpen className="mb-3 h-12 w-12 text-gray-300" />
        <p className="text-gray-500">Henüz ürün bulunmuyor.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
