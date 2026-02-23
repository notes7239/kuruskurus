'use client';

import Link from 'next/link';
import { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, PackageOpen, FolderOpen } from 'lucide-react';
import { useCategory } from '@/hooks/use-categories';
import { useProducts } from '@/hooks/use-products';
import { ProductCard } from '@/components/product/product-card';
import { ProductCardSkeleton, Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { SortSelect } from '@/components/ui/sort-select';
import { FilterBar } from '@/components/ui/filter-bar';
import { cn } from '@/lib/cn';
import type { FilterOptions } from '@/lib/api';

type Props = {
  slug: string;
};

export function CategoryDetail({ slug }: Props) {
  const { data: category, isLoading: categoryLoading, isError: categoryError, refetch: refetchCategory } = useCategory(slug);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('relevance');
  const [filters, setFilters] = useState<FilterOptions>({});

  const categoryId = category ? category.id : undefined;
  const options: FilterOptions = { sort, ...filters };
  const { data: productsData, isLoading: productsLoading, isError: productsError, refetch: refetchProducts } = useProducts(
    page,
    20,
    categoryId,
    options,
  );

  const handleSortChange = useCallback((newSort: string) => {
    setSort(newSort);
    setPage(1);
  }, []);

  const handleFilterChange = useCallback((newFilters: FilterOptions) => {
    setFilters(newFilters);
    setPage(1);
  }, []);

  if (categoryLoading) {
    return (
      <div className="container-main py-8">
        <Skeleton className="mb-6 h-4 w-64" />
        <Skeleton className="mb-8 h-8 w-48" />
        <div className="mb-8 flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-24 rounded-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (categoryError) {
    return (
      <div className="container-main py-8">
        <ErrorState title="Kategori yüklenemedi" onRetry={refetchCategory} />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container-main flex flex-col items-center py-16 text-center">
        <FolderOpen className="mb-4 h-16 w-16 text-gray-200" />
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Kategori bulunamadı</h1>
        <Link href="/" className="mt-4 text-sm font-medium text-primary-600 hover:underline">
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  const products = productsData?.items ?? [];
  const meta = productsData?.meta;

  return (
    <div className="container-main py-8">
      {/* Breadcrumb */}
      <Breadcrumb
        className="mb-6"
        items={[
          ...(category.parent
            ? [{ label: category.parent.name, href: `/category/${category.parent.slug}` }]
            : []),
          { label: category.name },
        ]}
      />

      <h1 className="mb-6 text-2xl font-bold text-gray-900">{category.name}</h1>

      {/* Sub-categories */}
      {category.children && category.children.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {category.children.map((child) => (
            <Link
              key={child.id}
              href={`/category/${child.slug}`}
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
            >
              {child.name}
            </Link>
          ))}
        </div>
      )}

      {/* Sort & Filter Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-500">
          {meta?.total ?? 0} ürün bulundu
        </p>
        <div className="flex items-center gap-2">
          <FilterBar filters={filters} onChange={handleFilterChange} />
          <SortSelect value={sort} onChange={handleSortChange} />
        </div>
      </div>

      {/* Products Grid */}
      {productsError ? (
        <ErrorState title="Ürünler yüklenemedi" onRetry={refetchProducts} />
      ) : productsLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <PackageOpen className="mb-4 h-16 w-16 text-gray-200" />
          <h3 className="mb-2 text-lg font-semibold text-gray-900">Ürün bulunamadı</h3>
          <p className="text-sm text-gray-500">Bu kategoride henüz ürün bulunmuyor.</p>
          {(filters.minPrice !== undefined || filters.maxPrice !== undefined) && (
            <button
              onClick={() => handleFilterChange({ minPrice: undefined, maxPrice: undefined })}
              className="mt-4 text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              Filtreleri temizle
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-1">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg border text-sm transition-colors hover:bg-gray-50',
                  page <= 1 && 'pointer-events-none opacity-40',
                )}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === meta.totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | string)[]>((acc, p, i, arr) => {
                  if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((item, idx) =>
                  typeof item === 'string' ? (
                    <span key={`dots-${idx}`} className="flex h-10 w-10 items-center justify-center text-sm text-gray-400">
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => setPage(item as number)}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors',
                        item === page
                          ? 'bg-primary-600 text-white'
                          : 'border hover:bg-gray-50',
                      )}
                    >
                      {item}
                    </button>
                  ),
                )}

              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= meta.totalPages}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg border text-sm transition-colors hover:bg-gray-50',
                  page >= meta.totalPages && 'pointer-events-none opacity-40',
                )}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
