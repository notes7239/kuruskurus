'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Loader2, X } from 'lucide-react';
import { useSuggest } from '@/hooks/use-search';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/cn';

type SearchBarProps = {
  defaultValue?: string;
  compact?: boolean;
  onSearch?: () => void;
};

export function SearchBar({ defaultValue = '', compact = false, onSearch }: SearchBarProps) {
  const [query, setQuery] = useState(defaultValue);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const debouncedQuery = useDebounce(query, 300);
  const { data: suggestions, isLoading: suggestLoading } = useSuggest(debouncedQuery);
  const showSuggestions = isFocused && query.length >= 2 && (suggestions?.length || suggestLoading);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsFocused(false);
      inputRef.current?.blur();
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      onSearch?.();
    }
  };

  const handleClear = () => {
    setQuery('');
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!suggestions?.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
      } else if (e.key === 'Enter' && selectedIndex >= 0) {
        e.preventDefault();
        const selected = suggestions[selectedIndex];
        setIsFocused(false);
        router.push(`/product/${selected.slug}`);
        onSearch?.();
      } else if (e.key === 'Escape') {
        setIsFocused(false);
        inputRef.current?.blur();
      }
    },
    [suggestions, selectedIndex, router, onSearch],
  );

  return (
    <div className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <Search className={cn(
          'absolute left-3 top-1/2 -translate-y-1/2 text-gray-400',
          compact ? 'h-4 w-4' : 'h-5 w-5',
        )} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(-1);
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            // Delay to allow click on suggestions
            setTimeout(() => setIsFocused(false), 200);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ürün veya marka ara..."
          className={cn(
            'w-full rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-400 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200',
            compact ? 'py-2 pl-9 pr-20 text-sm' : 'py-3 pl-11 pr-24 text-base',
          )}
          role="combobox"
          aria-expanded={!!showSuggestions}
          aria-haspopup="listbox"
          aria-autocomplete="list"
        />

        {/* Clear & Submit Buttons */}
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-md p-1 text-gray-400 hover:text-gray-600"
              aria-label="Temizle"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            className={cn(
              'rounded-lg bg-primary-600 font-medium text-white transition-colors hover:bg-primary-700',
              compact ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm',
            )}
          >
            Ara
          </button>
        </div>
      </form>

      {/* Autocomplete Dropdown */}
      {showSuggestions && (
        <div
          className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
          role="listbox"
        >
          {suggestLoading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-3 text-sm text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Aranıyor...
            </div>
          ) : (
            suggestions?.map((item, index) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                className={cn(
                  'flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-gray-50',
                  index === selectedIndex && 'bg-primary-50 text-primary-700',
                  index < (suggestions?.length ?? 0) - 1 && 'border-b border-gray-100',
                )}
                role="option"
                aria-selected={index === selectedIndex}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setIsFocused(false);
                  onSearch?.();
                }}
              >
                <div className="flex items-center gap-3">
                  <Search className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                  <span className="line-clamp-1">{item.name}</span>
                </div>
                {item.minPrice > 0 && (
                  <span className="ml-4 flex-shrink-0 text-xs font-semibold text-primary-600">
                    ₺{Number(item.minPrice).toLocaleString('tr-TR')}
                  </span>
                )}
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
