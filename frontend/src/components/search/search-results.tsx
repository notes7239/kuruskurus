'use client';

import { useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSearch } from '@/hooks/use-search';
import { ProductCard } from '@/components/product/product-card';
import { ProductCardSkeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { SortSelect } from '@/components/ui/sort-select';
import { FilterBar } from '@/components/ui/filter-bar';
import { SearchX, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import type { FilterOptions } from '@/lib/api';

type Props = {
  query: string;
  page?: string;
  categoryId?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
};

export function SearchResults({ query, page, categoryId, sort: initialSort, minPrice: initialMin, maxPrice: initialMax }: Props) {
  const currentPage = parseInt(page || '1', 10);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [sort, setSort] = useState(initialSort || 'relevance');
  const [filters, setFilters] = useState<FilterOptions>({
    minPrice: initialMin ? parseFloat(initialMin) : undefined,
    maxPrice: initialMax ? parseFloat(initialMax) : undefined,
  });

  const options: FilterOptions = { sort, ...filters };
  const { data, isLoading, isError, refetch } = useSearch(query, currentPage, 12, categoryId, options);

  const buildUrl = useCallback(
    (overrides: Record<string, string | number | undefined> = {}) => {
      const params = new URLSearchParams();
      params.set('q', query);

      const pageVal = overrides.page ?? currentPage;
      if (pageVal && pageVal !== 1) params.set('page', String(pageVal));

      const sortVal = overrides.sort ?? sort;
      if (sortVal && sortVal !== 'relevance') params.set('sort', String(sortVal));

      const minVal = overrides.minPrice ?? filters.minPrice;
      if (minVal !== undefined) params.set('minPrice', String(minVal));

      const maxVal = overrides.maxPrice ?? filters.maxPrice;
      if (maxVal !== undefined) params.set('maxPrice', String(maxVal));

      if (categoryId) params.set('category', categoryId);

      return `/search?${params.toString()}`;
    },
    [query, currentPage, sort, filters, categoryId],
  );

  const handleSortChange = useCallback(
    (newSort: string) => {
      setSort(newSort);
      router.push(buildUrl({ sort: newSort, page: 1 }));
    },
    [router, buildUrl],
  );

  const handleFilterChange = useCallback(
    (newFilters: FilterOptions) => {
      setFilters(newFilters);
      router.push(buildUrl({ minPrice: newFilters.minPrice, maxPrice: newFilters.maxPrice, page: 1 }));
    },
    [router, buildUrl],
  );

  if (isLoading) {
    return (
      <div>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="h-5 w-48 rounded bg-gray-200" />
          <div className="flex gap-2">
            <div className="h-10 w-32 rounded-lg bg-gray-200" />
            <div className="h-10 w-28 rounded-lg bg-gray-200" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return <ErrorState title="Arama sonuçları yüklenemedi" onRetry={refetch} />;
  }

  const products = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div>
      {/* Results Header + Sort/Filter */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-900">&quot;{query}&quot;</span> için{' '}
          <span className="font-medium">{meta?.total ?? 0}</span> sonuç bulundu
        </p>

        <div className="flex items-center gap-2">
          <FilterBar filters={filters} onChange={handleFilterChange} />
          <SortSelect value={sort} onChange={handleSortChange} />
        </div>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <SearchX className="mb-4 h-16 w-16 text-gray-200" />
          <h3 className="mb-2 text-lg font-semibold text-gray-900">Sonuç bulunamadı</h3>
          <p className="max-w-md text-sm text-gray-500">
            &quot;{query}&quot; ile eşleşen ürün bulunamadı. Farklı bir arama veya filtre deneyin.
          </p>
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-1">
              <Link
                href={buildUrl({ page: currentPage - 1 })}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg border text-sm transition-colors hover:bg-gray-50',
                  currentPage <= 1 && 'pointer-events-none opacity-40',
                )}
                aria-disabled={currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Link>

              {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === meta.totalPages || Math.abs(p - currentPage) <= 1)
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
                    <Link
                      key={item}
                      href={buildUrl({ page: item })}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors',
                        item === currentPage
                          ? 'bg-primary-600 text-white'
                          : 'border hover:bg-gray-50',
                      )}
                    >
                      {item}
                    </Link>
                  ),
                )}

              <Link
                href={buildUrl({ page: currentPage + 1 })}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg border text-sm transition-colors hover:bg-gray-50',
                  currentPage >= meta.totalPages && 'pointer-events-none opacity-40',
                )}
                aria-disabled={currentPage >= meta.totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
