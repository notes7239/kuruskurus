'use client';

import Link from 'next/link';
import { Home, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type Props = {
  items: BreadcrumbItem[];
  className?: string;
};

export function Breadcrumb({ items, className }: Props) {
  return (
    <nav className={cn('flex items-center gap-1.5 text-sm text-gray-500', className)} aria-label="Breadcrumb">
      <Link href="/" className="transition-colors hover:text-gray-700" aria-label="Ana Sayfa">
        <Home className="h-4 w-4" />
      </Link>

      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
          {item.href ? (
            <Link href={item.href} className="transition-colors hover:text-gray-700">
              {item.label}
            </Link>
          ) : (
            <span className="line-clamp-1 font-medium text-gray-900">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
