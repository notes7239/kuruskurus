'use client';

import Link from 'next/link';
import {
  Smartphone,
  Home,
  Shirt,
  Sparkles,
  Dumbbell,
  BookOpen,
  Baby,
  ShoppingCart,
  Package,
  type LucideIcon,
} from 'lucide-react';
import { useCategories } from '@/hooks/use-categories';
import { CategoryCardSkeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  elektronik: Smartphone,
  'ev-yasam': Home,
  moda: Shirt,
  kozmetik: Sparkles,
  'spor-outdoor': Dumbbell,
  'kitap-hobi': BookOpen,
  'anne-cocuk': Baby,
  supermarket: ShoppingCart,
};

const CATEGORY_COLORS: Record<string, string> = {
  elektronik: 'bg-blue-50 text-blue-600',
  'ev-yasam': 'bg-amber-50 text-amber-600',
  moda: 'bg-pink-50 text-pink-600',
  kozmetik: 'bg-purple-50 text-purple-600',
  'spor-outdoor': 'bg-green-50 text-green-600',
  'kitap-hobi': 'bg-orange-50 text-orange-600',
  'anne-cocuk': 'bg-rose-50 text-rose-600',
  supermarket: 'bg-teal-50 text-teal-600',
};

export function CategoryGrid() {
  const { data: categories, isLoading, isError, refetch } = useCategories();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <CategoryCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorState title="Kategoriler yüklenemedi" onRetry={refetch} />;
  }

  const parentCategories = categories?.filter((c) => !c.parentId) ?? [];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {parentCategories.map((category) => {
        const IconComponent = CATEGORY_ICONS[category.slug] || Package;
        const colorClass = CATEGORY_COLORS[category.slug] || 'bg-gray-50 text-gray-600';

        return (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className="group flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${colorClass} transition-transform duration-200 group-hover:scale-110`}>
              <IconComponent className="h-6 w-6" />
            </div>
            <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
              {category.name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
