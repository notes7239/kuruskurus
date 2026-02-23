import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white py-8">
      <div className="container-main">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <h3 className="mb-3 font-semibold text-gray-900">KurusKurus</h3>
            <p className="text-sm text-gray-500">
              Fiyat takip ve karşılaştırma platformu
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-gray-900">
              Kategoriler
            </h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/category/elektronik">Elektronik</Link></li>
              <li><Link href="/category/ev-yasam">Ev & Yaşam</Link></li>
              <li><Link href="/category/moda">Moda</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-gray-900">Kurumsal</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/hakkimizda">Hakkımızda</Link></li>
              <li><Link href="/iletisim">İletişim</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-gray-900">Yasal</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/gizlilik">Gizlilik Politikası</Link></li>
              <li><Link href="/kullanim-kosullari">Kullanım Koşulları</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-center text-sm text-gray-400">
          &copy; {new Date().getFullYear()} KurusKurus. Tüm hakları saklıdır.
        </div>
      </div>
    </footer>
  );
}
