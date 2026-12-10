import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import PropertyCardHorizontal from './PropertyCardHorizontal';

const PropertySection = ({ 
  title, 
  subtitle,
  properties, 
  categorySlug,
  location,
  showSeeAll = true,
  loading = false,
  emptyMessage = 'No properties found in this category'
}) => {
  const [searchParams] = useSearchParams();

  const buildSeeAllLink = () => {
    const params = new URLSearchParams();
    if (categorySlug) params.set('category', categorySlug);
    if (location) params.set('location', location);
    return `/properties?${params.toString()}`;
  };

  if (loading) {
    return (
      <section className="py-6" aria-label={`${title} (loading)`}>
        <div className="px-4 mb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-primary-900 animate-pulse">
              <span className="w-3/4 h-6 bg-gray-200 rounded" />
            </h2>
          </div>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-4 px-4 -mx-4 scrollbar-hide">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-[78vw] max-w-[320px]">
              <div className="aspect-square rounded-2xl bg-gray-200 animate-pulse" />
              <div className="mt-3 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
                <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
                <div className="h-5 bg-gray-200 rounded w-1/3 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <section className="py-6" aria-label={title}>
        <div className="px-4 mb-4">
          <h2 className="text-xl font-bold text-primary-900">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className="text-center py-12 px-4">
          <p className="text-gray-500">{emptyMessage}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6" aria-labelledby={`${title}-heading`}>
      <div className="px-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 id={`${title}-heading`} className="text-xl font-bold text-primary-900">{title}</h2>
            {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
          </div>
          {showSeeAll && properties.length >= 4 && (
            <Link
              to={buildSeeAllLink()}
              className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
            >
              See all
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4 px-4 -mx-4 scrollbar-hide scroll-smooth sm:gap-4" role="list">
        {properties.map((property) => (
          <PropertyCardHorizontal key={property.id} property={property} />
        ))}
      </div>

      {showSeeAll && properties.length >= 4 && (
        <div className="sm:hidden mt-3 px-4">
          <Link
            to={buildSeeAllLink()}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
          >
            See all
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
};

export default PropertySection;