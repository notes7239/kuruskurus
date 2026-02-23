'use client';

import { useQuery } from '@tanstack/react-query';
import { api, type FilterOptions } from '@/lib/api';

export function useProducts(page = 1, limit = 20, categoryId?: string, options?: FilterOptions) {
  return useQuery({
    queryKey: ['products', page, limit, categoryId, options],
    queryFn: () => api.products.list(page, limit, categoryId, options),
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.products.getBySlug(slug),
    enabled: !!slug,
  });
}
