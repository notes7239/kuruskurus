import type { Product, Category, Merchant, PriceRecord, PaginatedResponse } from '@/types/product';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

type FetchOptions = RequestInit & {
  params?: Record<string, string | number | undefined>;
};

async function fetcher<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { params, ...init } = options;

  let url = `${API_URL}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    }
    const qs = searchParams.toString();
    if (qs) url += `?${qs}`;
  }

  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export type FilterOptions = {
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
};

export const api = {
  products: {
    list: (page?: number, limit?: number, categoryId?: string, options?: FilterOptions) =>
      fetcher<PaginatedResponse<Product>>('/products', {
        params: { page, limit, categoryId, ...options },
      }),
    getBySlug: (slug: string) =>
      fetcher<Product>(`/products/${slug}`),
  },

  categories: {
    tree: () => fetcher<Category[]>('/categories'),
    getBySlug: (slug: string) => fetcher<Category>(`/categories/${slug}`),
  },

  merchants: {
    list: () => fetcher<Merchant[]>('/merchants'),
    getBySlug: (slug: string) => fetcher<Merchant>(`/merchants/${slug}`),
  },

  prices: {
    latest: (productId: string) =>
      fetcher<PriceRecord[]>(`/prices/${productId}/latest`),
    history: (productId: string, days?: number) =>
      fetcher<PriceRecord[]>(`/prices/${productId}/history`, { params: { days } }),
    stats: (productId: string) =>
      fetcher<{ min: number; max: number; avg: number; count: number }>(`/prices/${productId}/stats`),
  },

  search: {
    query: (q: string, page?: number, limit?: number, categoryId?: string, options?: FilterOptions) =>
      fetcher<PaginatedResponse<Product>>('/search', { params: { q, page, limit, categoryId, ...options } }),
    suggest: (q: string) =>
      fetcher<{ id: string; name: string; slug: string; minPrice: number }[]>('/search/suggest', { params: { q } }),
  },
};
