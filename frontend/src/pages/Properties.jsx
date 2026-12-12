import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2, Filter, X, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import Button from '../components/Button';
import PropertyCard from '../components/PropertyCard';
import SearchForm from '../components/SearchForm';
import { propertyAPI, categoryAPI } from '../services/api';

const Properties = () => {
  const [searchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    town: '',
    categoryId: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });

  const fetchCategories = useCallback(async () => {
    try {
      const response = await categoryAPI.getAll();
      const categoriesList = response.data.data.categories;
      setCategories(categoriesList);

      const categorySlug = searchParams.get('category');
      const matchedCategory = categorySlug
        ? categoriesList.find((c) => c.slug === categorySlug)
        : null;

      setFilters({
        search: searchParams.get('search') || '',
        location: searchParams.get('location') || '',
        town: searchParams.get('town') || '',
        categoryId: searchParams.get('categoryId') || matchedCategory?.id?.toString() || '',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        bedrooms: searchParams.get('bedrooms') || '',
        sortBy: searchParams.get('sortBy') || 'created_at',
        sortOrder: searchParams.get('sortOrder') || 'DESC',
      });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      setFilters({
        search: searchParams.get('search') || '',
        location: searchParams.get('location') || '',
        town: searchParams.get('town') || '',
        categoryId: searchParams.get('categoryId') || '',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        bedrooms: searchParams.get('bedrooms') || '',
        sortBy: searchParams.get('sortBy') || 'created_at',
        sortOrder: searchParams.get('sortOrder') || 'DESC',
      });
    }
  }, [searchParams]);

  const fetchProperties = useCallback(async (page = 1, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const params = { page, limit: 12, ...filters };
      Object.keys(params).forEach((key) => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) delete params[key];
      });

      const response = await propertyAPI.getAll(params);
      const data = response.data.data;

      if (append) {
        setProperties((prev) => [...prev, ...(data.properties || [])]);
      } else {
        setProperties(data.properties || []);
      }

      setPagination(data.pagination || {
        currentPage: 1, totalPages: 1, totalItems: 0, hasNextPage: false, hasPrevPage: false,
      });
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      if (!append) setProperties([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProperties(1, false);
  }, [filters, fetchProperties]);

  const handleSearch = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setShowFilters(false);
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handlePageChange = (page) => {
    fetchProperties(page, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadMore = () => {
    if (pagination.hasNextPage && !loadingMore) {
      fetchProperties(pagination.currentPage + 1, true);
    }
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      location: '',
      town: '',
      categoryId: '',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      sortBy: 'created_at',
      sortOrder: 'DESC',
    });
  };

  const hasActiveFilters = Object.entries(filters).some(([k, v]) => v && !(k === 'sortBy' && v === 'created_at') && !(k === 'sortOrder' && v === 'DESC'));

  const activeFilterCount = ['search', 'location', 'town', 'categoryId', 'minPrice', 'maxPrice', 'bedrooms']
    .filter((key) => filters[key]).length;

  useEffect(() => {
    document.body.style.overflow = showFilters ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showFilters]);

  const sortOptions = [
    { value: 'created_at,DESC', label: 'Newest First' },
    { value: 'monthly_rent,ASC', label: 'Price: Low to High' },
    { value: 'monthly_rent,DESC', label: 'Price: High to Low' },
    { value: 'views_count,DESC', label: 'Most Popular' },
  ];

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Available Houses</h1>
          <p className="text-gray-600 mt-1">
            {pagination.totalItems} {pagination.totalItems === 1 ? 'property' : 'properties'} found
          </p>
        </div>

        <div className="lg:hidden mb-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFilters(true)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 active:bg-gray-100"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            Filters
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary-900 px-1.5 text-xs font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <label htmlFor="mobileSortBy" className="sr-only">Sort By</label>
          <select
            id="mobileSortBy"
            value={`${filters.sortBy},${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(',');
              setFilters(prev => ({ ...prev, sortBy, sortOrder }));
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm font-medium text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {sortOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div
            className={`fixed inset-0 z-[55] bg-gray-900/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
              showFilters ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
            onClick={() => setShowFilters(false)}
            aria-hidden="true"
          />

          <aside
            className={`fixed inset-y-0 left-0 z-[60] w-[85%] max-w-sm overflow-y-auto bg-gray-50 shadow-2xl transition-[transform,visibility] duration-300 ease-in-out lg:static lg:z-auto lg:h-auto lg:w-64 lg:max-w-none lg:flex-shrink-0 lg:translate-x-0 lg:overflow-visible lg:bg-transparent lg:shadow-none ${
              showFilters ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible'
            }`}
            aria-label="Property filters"
          >
            <div className="p-4 lg:p-0">
              <div className="mb-4 flex items-center justify-between lg:hidden">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-200"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-6 lg:sticky lg:top-24">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      Clear all
                    </button>
                  )}
                </div>

                <SearchForm
                  variant="simple"
                  onSearch={handleSearch}
                  initialValues={filters}
                />

                <div className="pt-4 border-t border-gray-100 space-y-4">
                  <div>
                    <label htmlFor="sortBy" className="label">Sort By</label>
                    <select
                      id="sortBy"
                      value={`${filters.sortBy},${filters.sortOrder}`}
                      onChange={(e) => {
                        const [sortBy, sortOrder] = e.target.value.split(',');
                        setFilters(prev => ({ ...prev, sortBy, sortOrder }));
                      }}
                      className="input"
                    >
                      {sortOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="card animate-pulse">
                    <div className="aspect-[4/3] bg-gray-200" />
                    <div className="p-5 space-y-3">
                      <div className="h-5 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-8 bg-gray-200 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : properties.length > 0 ? (
              <>
                <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-5 mb-8" role="list">
                  {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.currentPage - 1)}
                      disabled={!pagination.hasPrevPage}
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                        let pageNum;
                        if (pagination.totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (pagination.currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (pagination.currentPage >= pagination.totalPages - 2) {
                          pageNum = pagination.totalPages - 4 + i;
                        } else {
                          pageNum = pagination.currentPage - 2 + i;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                              pageNum === pagination.currentPage
                                ? 'bg-primary-900 text-white'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                            aria-label={`Page ${pageNum}`}
                            aria-current={pageNum === pagination.currentPage ? 'page' : undefined}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.currentPage + 1)}
                      disabled={!pagination.hasNextPage}
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                )}

                <div className="mt-8 text-center">
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={handleLoadMore}
                    disabled={loadingMore || !pagination.hasNextPage}
                    loading={loadingMore}
                    fullWidth={false}
                  >
                    {loadingMore ? 'Loading...' : 'Load More Properties'}
                    <Loader2 className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Filter className="w-8 h-8 text-gray-400" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No properties found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your search criteria or filters</p>
                <Button variant="secondary" onClick={clearFilters}>
                  Clear All Filters
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Properties;