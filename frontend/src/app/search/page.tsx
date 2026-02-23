import { SearchBar } from '@/components/search/search-bar';
import { SearchResults } from '@/components/search/search-results';

type Props = {
  searchParams: {
    q?: string;
    page?: string;
    category?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
  };
};

export default function SearchPage({ searchParams }: Props) {
  const query = searchParams.q || '';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <SearchBar defaultValue={query} />
      </div>

      {query ? (
        <SearchResults
          query={query}
          page={searchParams.page}
          categoryId={searchParams.category}
          sort={searchParams.sort}
          minPrice={searchParams.minPrice}
          maxPrice={searchParams.maxPrice}
        />
      ) : (
        <p className="text-center text-gray-500">Aramak istediğiniz ürünü yazın.</p>
      )}
    </div>
  );
}
