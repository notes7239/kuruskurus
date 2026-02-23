export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  imageUrl: string | null;
  attributes: Record<string, unknown> | null;
  minPrice: number | null;
  maxPrice: number | null;
  merchantCount: number;
  isActive: boolean;
  categoryId: string | null;
  category?: Category;
  prices?: PriceRecord[];
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  iconUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  parentId: string | null;
  parent?: Category;
  children?: Category[];
};

export type Merchant = {
  id: string;
  name: string;
  slug: string;
  domain: string;
  logoUrl: string | null;
  rating: number;
  isActive: boolean;
};

export type PriceRecord = {
  id: string;
  price: number;
  originalPrice: number | null;
  currency: string;
  inStock: boolean;
  productUrl: string | null;
  productId: string;
  merchantId: string;
  merchant?: Merchant;
  scrapedAt: string;
  createdAt: string;
};

export type PaginatedResponse<T> = {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};
