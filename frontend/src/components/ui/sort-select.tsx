'use client';

import { ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/cn';

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Önerilen' },
  { value: 'price_asc', label: 'En Ucuz' },
  { value: 'price_desc', label: 'En Pahalı' },
  { value: 'newest', label: 'En Yeni' },
] as const;

type Props = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export function SortSelect({ value, onChange, className }: Props) {
  return (
    <div className={cn('relative inline-flex items-center', className)}>
      <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-gray-400" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-8 text-sm font-medium text-gray-700 transition-colors hover:border-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-2 h-4 w-4 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );
}
