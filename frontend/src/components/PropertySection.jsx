import { forwardRef, useImperativeHandle, useRef, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Home } from 'lucide-react';
import PropertyCardHorizontal from './PropertyCardHorizontal';

const PropertySection = forwardRef((
  {
    title,
    subtitle,
    icon,
    iconBg,
    properties,
    linkParams,
    showSeeAll = true,
    loading = false,
    emptyMessage = 'No properties found in this category',
    onScroll,
    sectionKey,
    index = 0,
  },
  ref
) => {
  const [searchParams] = useSearchParams();
  const scrollContainerRef = useRef(null);

  useImperativeHandle(ref, () => ({
    scrollContainer: scrollContainerRef.current,
  }));

  const buildSeeAllLink = useMemo(() => {
    const params = new URLSearchParams();
    if (linkParams) {
      Object.entries(linkParams).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
    }
    return `/properties?${params.toString()}`;
  }, [linkParams]);

  const handleScrollLeft = () => onScroll?.(sectionKey, 'left');
  const handleScrollRight = () => onScroll?.(sectionKey, 'right');

  const showScrollButtons = !loading && properties && properties.length > 0;

  if (loading) {
    return (
      <section className="py-6 animate-pulse" aria-label={`${title} (loading)`}>
        <div className="px-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {icon && (
                <span className={`p-2 rounded-xl ${iconBg || 'bg-gray-100'}`}>
                  {icon}
                </span>
              )}
              <div>
                <div className="h-6 bg-gray-200 rounded w-48" />
                {subtitle && <div className="h-4 bg-gray-200 rounded w-32 mt-1" />}
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-4 px-4 -mx-4 scrollbar-hide" role="list">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-[78vw] max-w-[320px]">
              <div className="aspect-square rounded-2xl bg-gray-200" />
              <div className="mt-3 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-5 bg-gray-200 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <section className="py-6" aria-labelledby={`${sectionKey}-heading`}>
        <div className="px-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {icon && (
                <span className={`p-2 rounded-xl ${iconBg || 'bg-gray-100'}`}>
                  {icon}
                </span>
              )}
              <div>
                <h2 id={`${sectionKey}-heading`} className="text-xl font-bold text-primary-900">{title}</h2>
                {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
              </div>
            </div>
          </div>
        </div>
        <div className="text-center py-12 px-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <Home className="w-8 h-8" aria-hidden="true" />
          </div>
          <p className="text-gray-500">{emptyMessage}</p>
        </div>
      </section>
    );
  }

  const cardDelay = (idx) => `${Math.min(idx * 50, 300)}ms`;

  return (
    <section className="py-6" aria-labelledby={`${sectionKey}-heading`}>
      <div className="px-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {icon && (
              <span className={`p-2 rounded-xl ${iconBg || 'bg-gray-100'} flex-shrink-0`}>
                {icon}
              </span>
            )}
            <div>
              <h2 id={`${sectionKey}-heading`} className="text-xl font-bold text-primary-900">{title}</h2>
              {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {showScrollButtons && (
              <>
                <button
                  onClick={handleScrollLeft}
                  className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-primary-900 transition-all shadow-sm lg:hidden"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <Link
                  to={buildSeeAllLink()}
                  className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors px-3 py-2 rounded-lg hover:bg-primary-50"
                >
                  See all
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  onClick={handleScrollRight}
                  className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-primary-900 transition-all shadow-sm lg:hidden"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex gap-3 overflow-x-auto pb-4 px-4 -mx-4 scrollbar-hide scroll-smooth sm:gap-4 lg:overflow-visible lg:grid lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 lg:pb-0 lg:px-0 lg:mx-0"
        role="list"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {properties.map((property, idx) => (
          <div
            key={property.id}
            className="flex-shrink-0 w-[78vw] max-w-[320px] lg:w-full"
            style={{
              animationDelay: cardDelay(idx),
              animationFillMode: 'both',
              animationName: 'fadeInUp',
              animationDuration: '400ms',
              animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <PropertyCardHorizontal property={property} />
          </div>
        ))}
      </div>

      {showSeeAll && properties.length >= 4 && (
        <div className="sm:hidden lg:block mt-4 px-4 text-center">
          <Link
            to={buildSeeAllLink()}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors px-4 py-2 rounded-lg hover:bg-primary-50"
          >
            See all {properties.length}+ properties
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
});

PropertySection.displayName = 'PropertySection';

export default PropertySection;