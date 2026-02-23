'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useLatestPrices(productId: string) {
  return useQuery({
    queryKey: ['prices', 'latest', productId],
    queryFn: () => api.prices.latest(productId),
    enabled: !!productId,
  });
}

export function usePriceHistory(productId: string, days = 30) {
  return useQuery({
    queryKey: ['prices', 'history', productId, days],
    queryFn: () => api.prices.history(productId, days),
    enabled: !!productId,
  });
}

export function usePriceStats(productId: string) {
  return useQuery({
    queryKey: ['prices', 'stats', productId],
    queryFn: () => api.prices.stats(productId),
    enabled: !!productId,
  });
}
