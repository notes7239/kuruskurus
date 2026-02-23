'use client';

import { useQuery } from '@tanstack/react-query';
import { api, type FilterOptions } from '@/lib/api';

export function useSearch(q: string, page = 1, limit = 20, categoryId?: string, options?: FilterOptions) {
  return useQuery({
    queryKey: ['search', q, page, limit, categoryId, options],
    queryFn: () => api.search.query(q, page, limit, categoryId, options),
    enabled: !!q,
  });
}

export function useSuggest(q: string) {
  return useQuery({
    queryKey: ['suggest', q],
    queryFn: () => api.search.suggest(q),
    enabled: q.length >= 2,
  });
}
