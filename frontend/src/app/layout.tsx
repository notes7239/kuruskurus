import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';
import { Providers } from './providers';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'KurusKurus - Fiyat Takip ve Karşılaştırma',
    template: '%s | KurusKurus',
  },
  description:
    'En uygun fiyatları bulun, fiyat geçmişini takip edin, fiyat düşüşlerinde bildirim alın.',
  keywords: ['fiyat karşılaştırma', 'fiyat takip', 'en ucuz', 'indirim'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
