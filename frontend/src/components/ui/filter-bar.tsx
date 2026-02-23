'use client';

import { useState, useCallback } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { FilterOptions } from '@/lib/api';

type Props = {
  filters: FilterOptions;
  onChange: (filters: FilterOptions) => void;
  className?: string;
};

const PRICE_RANGES = [
  { label: '₺0 – ₺100', min: 0, max: 100 },
  { label: '₺100 – ₺500', min: 100, max: 500 },
  { label: '₺500 – ₺1.000', min: 500, max: 1000 },
  { label: '₺1.000 – ₺5.000', min: 1000, max: 5000 },
  { label: '₺5.000+', min: 5000, max: undefined },
];

export function FilterBar({ filters, onChange, className }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [customMin, setCustomMin] = useState('');
  const [customMax, setCustomMax] = useState('');

  const hasActiveFilters = filters.minPrice !== undefined || filters.maxPrice !== undefined;

  const clearFilters = useCallback(() => {
    onChange({ ...filters, minPrice: undefined, maxPrice: undefined });
    setCustomMin('');
    setCustomMax('');
  }, [filters, onChange]);

  const applyPriceRange = useCallback(
    (min?: number, max?: number) => {
      onChange({ ...filters, minPrice: min || undefined, maxPrice: max || undefined });
      setExpanded(false);
    },
    [filters, onChange],
  );

  const applyCustomRange = useCallback(() => {
    const min = customMin ? parseFloat(customMin) : undefined;
    const max = customMax ? parseFloat(customMax) : undefined;
    if (min !== undefined || max !== undefined) {
      applyPriceRange(min, max);
    }
  }, [customMin, customMax, applyPriceRange]);

  return (
    <div className={cn('relative', className)}>
      <div className="flex flex-wrap items-center gap-2">
        {/* Toggle Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
            expanded || hasActiveFilters
              ? 'border-primary-300 bg-primary-50 text-primary-700'
              : 'border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50',
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtrele
        </button>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-700">
              {filters.minPrice !== undefined && filters.maxPrice !== undefined
                ? `₺${filters.minPrice.toLocaleString('tr-TR')} – ₺${filters.maxPrice.toLocaleString('tr-TR')}`
                : filters.minPrice !== undefined
                  ? `₺${filters.minPrice.toLocaleString('tr-TR')}+`
                  : `₺${filters.maxPrice!.toLocaleString('tr-TR')} altı`}
              <button onClick={clearFilters} className="ml-0.5 rounded-full p-0.5 hover:bg-primary-200">
                <X className="h-3 w-3" />
              </button>
            </span>
          </div>
        )}
      </div>

      {/* Dropdown Panel */}
      {expanded && (
        <div className="absolute left-0 top-full z-40 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Fiyat Aralığı</p>

          {/* Quick Ranges */}
          <div className="mb-4 flex flex-wrap gap-2">
            {PRICE_RANGES.map((range) => {
              const isActive = filters.minPrice === range.min && filters.maxPrice === range.max;
              return (
                <button
                  key={range.label}
                  onClick={() => applyPriceRange(range.min || undefined, range.max)}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50',
                  )}
                >
                  {range.label}
                </button>
              );
            })}
          </div>

          {/* Custom Range */}
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={customMin}
              onChange={(e) => setCustomMin(e.target.value)}
              placeholder="Min ₺"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            <span className="text-gray-400">–</span>
            <input
              type="number"
              value={customMax}
              onChange={(e) => setCustomMax(e.target.value)}
              placeholder="Max ₺"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
            <button
              onClick={applyCustomRange}
              className="flex-shrink-0 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
            >
              Uygula
            </button>
          </div>

          {/* Clear All */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="mt-3 text-xs font-medium text-primary-600 hover:text-primary-700"
            >
              Filtreleri Temizle
            </button>
          )}
        </div>
      )}
    </div>
  );
}
