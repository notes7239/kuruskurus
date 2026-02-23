'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, User, TrendingUp } from 'lucide-react';
import { SearchBar } from '@/components/search/search-bar';

const MOBILE_CATEGORIES = [
  { name: 'Elektronik', slug: 'elektronik' },
  { name: 'Ev & Yaşam', slug: 'ev-yasam' },
  { name: 'Moda', slug: 'moda' },
  { name: 'Kozmetik', slug: 'kozmetik' },
  { name: 'Spor & Outdoor', slug: 'spor-outdoor' },
  { name: 'Kitap & Hobi', slug: 'kitap-hobi' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur-sm">
      <div className="container-main flex h-16 items-center gap-4">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 md:hidden"
          aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Logo */}
        <Link href="/" className="flex flex-shrink-0 items-center gap-2">
          <TrendingUp className="h-6 w-6 text-primary-600" />
          <span className="text-lg font-bold text-gray-900">
            Kurus<span className="text-primary-600">Kurus</span>
          </span>
        </Link>

        {/* Desktop Search */}
        <div className="hidden flex-1 px-4 md:block lg:px-12">
          <SearchBar compact />
        </div>

        {/* Desktop Nav */}
        <nav className="flex items-center gap-2">
          <Link
            href="/auth/login"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Giriş Yap</span>
          </Link>
        </nav>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white md:hidden">
          <div className="container-main py-4">
            {/* Mobile Search */}
            <div className="mb-4">
              <SearchBar onSearch={() => setMobileMenuOpen(false)} />
            </div>

            {/* Category Links */}
            <nav className="space-y-1">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Kategoriler
              </p>
              {MOBILE_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
                >
                  {cat.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
