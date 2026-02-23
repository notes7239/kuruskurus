'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle,
  XCircle,
  ExternalLink,
  ImageOff,
  Share2,
  Check,
  TrendingDown,
  TrendingUp,
  BarChart3,
  Store,
  Award,
} from 'lucide-react';
import { useProduct } from '@/hooks/use-products';
import { useLatestPrices, usePriceHistory, usePriceStats } from '@/hooks/use-prices';
import { PriceChart } from '@/components/price/price-chart';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { RelatedProducts } from '@/components/product/related-products';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { cn } from '@/lib/cn';

type Props = {
  slug: string;
};

export function ProductDetail({ slug }: Props) {
  const { data: product, isLoading, isError, refetch } = useProduct(slug);
  const [chartDays, setChartDays] = useState(30);
  const [copied, setCopied] = useState(false);

  const { data: latestPrices } = useLatestPrices(product?.id ?? '');
  const { data: priceHistory } = usePriceHistory(product?.id ?? '', chartDays);
  const { data: stats } = usePriceStats(product?.id ?? '');

  const handleShare = async () => {
    const url = window.location.href;
    const title = product?.name ?? 'KurusKurus';
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // User cancelled share
      }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="container-main py-8">
        <Skeleton className="mb-6 h-4 w-72" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4">
            <Skeleton className="aspect-square rounded-xl" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
          <div className="space-y-6 lg:col-span-2">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container-main py-8">
        <ErrorState title="Ürün yüklenemedi" onRetry={refetch} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-main flex flex-col items-center py-16 text-center">
        <ImageOff className="mb-4 h-16 w-16 text-gray-200" />
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Ürün bulunamadı</h1>
        <Link href="/" className="mt-4 text-sm font-medium text-primary-600 hover:underline">
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  // Convert price history to chart format
  const chartData = (priceHistory ?? [])
    .map((p: any) => ({
      time: p.scrapedAt?.split('T')[0] ?? '',
      value: Number(p.price),
    }))
    .sort((a: any, b: any) => a.time.localeCompare(b.time));

  const cheapestPrice = latestPrices?.[0];

  return (
    <div className="container-main py-8">
      {/* Breadcrumb */}
      <Breadcrumb
        className="mb-6"
        items={[
          ...(product.category
            ? [{ label: product.category.name, href: `/category/${product.category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Product Info Sidebar */}
        <div className="lg:col-span-1">
          <div className="card overflow-hidden p-6">
            {/* Image */}
            <div className="mb-6 aspect-square overflow-hidden rounded-xl bg-gray-50">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain p-4" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-300">
                  <ImageOff className="h-16 w-16" />
                  <span className="text-sm">Görsel yok</span>
                </div>
              )}
            </div>

            {/* Brand & Name */}
            {product.brand && (
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                {product.brand}
              </p>
            )}
            <div className="mb-4 flex items-start justify-between gap-2">
              <h1 className="text-xl font-bold text-gray-900">{product.name}</h1>
              <button
                onClick={handleShare}
                className="flex-shrink-0 rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                aria-label="Paylaş"
              >
                {copied ? <Check className="h-5 w-5 text-green-600" /> : <Share2 className="h-5 w-5" />}
              </button>
            </div>

            {/* Price Stats */}
            {stats && (
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-gray-50 p-4">
                <div className="text-center">
                  <div className="mb-1 flex items-center justify-center">
                    <TrendingDown className="h-3.5 w-3.5 text-green-500" />
                  </div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500">En Düşük</p>
                  <p className="text-sm font-bold text-green-600">
                    ₺{Number(stats.min).toLocaleString('tr-TR')}
                  </p>
                </div>
                <div className="border-x border-gray-200 text-center">
                  <div className="mb-1 flex items-center justify-center">
                    <BarChart3 className="h-3.5 w-3.5 text-gray-400" />
                  </div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500">Ortalama</p>
                  <p className="text-sm font-bold text-gray-700">
                    ₺{Math.round(Number(stats.avg)).toLocaleString('tr-TR')}
                  </p>
                </div>
                <div className="text-center">
                  <div className="mb-1 flex items-center justify-center">
                    <TrendingUp className="h-3.5 w-3.5 text-red-500" />
                  </div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500">En Yüksek</p>
                  <p className="text-sm font-bold text-red-600">
                    ₺{Number(stats.max).toLocaleString('tr-TR')}
                  </p>
                </div>
              </div>
            )}

            {/* Attributes */}
            {product.attributes && Object.keys(product.attributes).length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3 text-sm font-semibold text-gray-900">Teknik Özellikler</h3>
                <dl className="divide-y divide-gray-100">
                  {Object.entries(product.attributes).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 text-sm">
                      <dt className="text-gray-500">{key}</dt>
                      <dd className="font-medium text-gray-900">{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Price Chart */}
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Fiyat Geçmişi</h2>
              <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
                {[
                  { days: 7, label: '7G' },
                  { days: 30, label: '30G' },
                  { days: 90, label: '90G' },
                ].map((option) => (
                  <button
                    key={option.days}
                    onClick={() => setChartDays(option.days)}
                    className={cn(
                      'rounded-md px-3 py-1 text-sm font-medium transition-all',
                      chartDays === option.days
                        ? 'bg-white text-primary-700 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            {chartData.length > 0 ? (
              <PriceChart data={chartData} />
            ) : (
              <div className="flex h-64 items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-400">
                <BarChart3 className="mr-2 h-5 w-5" />
                Bu dönem için fiyat verisi bulunmuyor
              </div>
            )}
          </div>

          {/* Merchant Prices */}
          <div className="card p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Store className="h-5 w-5 text-gray-400" />
              Mağaza Fiyatları
              {latestPrices && latestPrices.length > 0 && (
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-sm font-normal text-gray-500">
                  {latestPrices.length} mağaza
                </span>
              )}
            </h2>
            <div className="space-y-3">
              {(latestPrices ?? []).map((price: any, index: number) => (
                <div
                  key={price.id}
                  className={cn(
                    'flex items-center justify-between rounded-xl border p-4 transition-all hover:shadow-sm',
                    index === 0 && 'border-l-4 border-l-green-500 bg-green-50/50',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                      <Store className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900">
                          {price.merchant?.name ?? 'Mağaza'}
                        </p>
                        {index === 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                            <Award className="h-3 w-3" />
                            En Ucuz
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2">
                        {price.inStock ? (
                          <span className="inline-flex items-center gap-1 text-xs text-green-600">
                            <CheckCircle className="h-3.5 w-3.5" /> Stokta
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-red-500">
                            <XCircle className="h-3.5 w-3.5" /> Stokta değil
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      {price.originalPrice && Number(price.originalPrice) > Number(price.price) && (
                        <p className="text-xs text-gray-400 line-through">
                          ₺{Number(price.originalPrice).toLocaleString('tr-TR')}
                        </p>
                      )}
                      <p className={cn(
                        'text-lg font-bold',
                        index === 0 ? 'text-green-700' : 'text-primary-600',
                      )}>
                        ₺{Number(price.price).toLocaleString('tr-TR')}
                      </p>
                    </div>
                    {price.productUrl && (
                      <a
                        href={price.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                          index === 0
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-primary-600 text-white hover:bg-primary-700',
                        )}
                      >
                        Mağazaya Git
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}

              {(!latestPrices || latestPrices.length === 0) && (
                <div className="flex flex-col items-center py-8 text-center">
                  <Store className="mb-2 h-10 w-10 text-gray-200" />
                  <p className="text-sm text-gray-500">Mağaza fiyat bilgisi henüz mevcut değil</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {product.categoryId && (
        <div className="mt-12">
          <RelatedProducts categoryId={product.categoryId} currentProductId={product.id} />
        </div>
      )}
    </div>
  );
}
