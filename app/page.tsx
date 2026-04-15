import { Suspense } from 'react';
import SearchBar from './components/ui/SearchBar';
import FeaturedPropertyCard from './components/properties/FeaturedPropertyCard';
import PropertyCard from './components/properties/PropertyCard';
import Pagination from './components/ui/Pagination';
import { getFeaturedProperties, getMarketProperties } from './lib/properties';
import { cookies } from 'next/headers';
import { getDictionary, Locale } from './i18n';

interface HomeProps {
  searchParams: Promise<{
    page?: string;
    location?: string;
    minPrice?: string;
    maxPrice?: string;
    type?: string;
    bedrooms?: string;
    bathrooms?: string;
    search?: string;
  }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const currentPage = Math.max(1, parseInt(params.page ?? '1', 10) || 1);

  const cookieStore = await cookies();
  const locale = (cookieStore.get('NEXT_LOCALE')?.value || 'es') as Locale;
  const dictionary = getDictionary(locale);

  const filters = {
    location: params.location,
    minPrice: params.minPrice ? parseInt(params.minPrice, 10) : undefined,
    maxPrice: params.maxPrice ? parseInt(params.maxPrice, 10) : undefined,
    type: params.type,
    bedrooms: params.bedrooms ? parseInt(params.bedrooms, 10) : undefined,
    bathrooms: params.bathrooms ? parseInt(params.bathrooms, 10) : undefined,
    search: params.search,
  };

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.location ||
    filters.minPrice ||
    filters.maxPrice ||
    (filters.type && filters.type !== 'All' && filters.type !== 'Any Type') ||
    filters.bedrooms ||
    filters.bathrooms
  );

  const [featured, market] = await Promise.all([
    hasActiveFilters ? Promise.resolve([]) : getFeaturedProperties(),
    getMarketProperties(currentPage, filters),
  ]);

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <section className="py-12 md:py-16">
          <SearchBar />
        </section>

        {!hasActiveFilters && featured.length > 0 && (
          <section className="mb-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl font-light text-nordic-dark">{dictionary.home.featured}</h2>
                <p className="text-nordic-muted mt-1 text-sm">{dictionary.home.featuredSub}</p>
              </div>
              <a className="hidden sm:flex items-center gap-1 text-sm font-medium text-mosque hover:opacity-70 transition-opacity" href="#">
                {dictionary.home.viewAll} <span className="material-icons text-sm">arrow_forward</span>
              </a>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featured.map(property => (
                <FeaturedPropertyCard key={property.id} property={property} dictionary={dictionary} />
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-light text-nordic-dark">{dictionary.home.newInMarket}</h2>
              <p className="text-nordic-muted mt-1 text-sm">{dictionary.home.newInMarketSub}</p>
            </div>
            <div className="hidden md:flex bg-white p-1 rounded-lg">
              <button className="px-4 py-1.5 rounded-md text-sm font-medium bg-nordic-dark text-white shadow-sm">{dictionary.home.all}</button>
              <button className="px-4 py-1.5 rounded-md text-sm font-medium text-nordic-muted hover:text-nordic-dark">{dictionary.home.buy}</button>
              <button className="px-4 py-1.5 rounded-md text-sm font-medium text-nordic-muted hover:text-nordic-dark">{dictionary.home.rent}</button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {market.properties.map(property => (
              <PropertyCard key={property.id} property={property} dictionary={dictionary} />
            ))}
          </div>

          <Suspense fallback={null}>
            <Pagination
              currentPage={market.currentPage}
              totalPages={market.totalPages}
              totalCount={market.totalCount}
            />
          </Suspense>
        </section>
      </main>
    </>
  );
}
