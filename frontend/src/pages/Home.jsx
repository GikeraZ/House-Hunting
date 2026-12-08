import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Home as HomeIcon, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import PropertyCard from '../components/PropertyCard';
import SearchForm from '../components/SearchForm';
import { propertyAPI } from '../services/api';
import { useState, useEffect, useCallback } from 'react';

const SKELETON_COUNT = 8;

const Home = () => {
  const [searchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const fetchProperties = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page,
        limit: 12,
        status: 'AVAILABLE',
        sortBy: 'created_at',
        sortOrder: 'DESC',
      };

      const location = searchParams.get('location');
      if (location) params.location = location;

      const categoryId = searchParams.get('categoryId');
      if (categoryId) params.categoryId = categoryId;

      const minPrice = searchParams.get('minPrice');
      if (minPrice) params.minPrice = minPrice;

      const maxPrice = searchParams.get('maxPrice');
      if (maxPrice) params.maxPrice = maxPrice;

      const response = await propertyAPI.getAll(params);
      const data = response.data.data;

      setProperties(data.properties);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load properties. Please try again.');
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProperties(1);
  }, [fetchProperties]);

  const handleRetry = () => {
    fetchProperties(1);
  };

  if (error) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-primary-900 mb-2">Something went wrong</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button variant="accent" onClick={handleRetry}>
              <RefreshCw className="w-4 h-4 mr-2" aria-hidden="true" />
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-white">
      <Navbar />

      <div className="container mx-auto px-4 py-8 sm:py-12">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-primary-900 tracking-tight">
              Find Your Next Home
            </h1>
            <p className="mt-2 text-gray-600">
              Verified vacant rental houses around Chuka University & Ndagani
            </p>
          </div>

          <SearchForm variant="simple" className="mb-10 sm:mb-12" />

          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-primary-900 mb-6">
              Available Houses
            </h2>

            {loading ? (
              <div
                className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5"
                role="list"
                aria-busy="true"
              >
                {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                  <div key={i} className="group relative rounded-2xl bg-white shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full animate-pulse">
                    <div className="relative overflow-hidden rounded-t-2xl h-52">
                      <div className="absolute inset-0 bg-gray-200" />
                    </div>
                    <div className="p-4 sm:p-5 flex flex-col h-full">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                      <div className="h-8 bg-gray-200 rounded w-1/3 mb-3" />
                      <div className="h-5 bg-gray-200 rounded w-full mb-2" />
                      <div className="mt-auto">
                        <div className="h-9 bg-gray-200 rounded w-3/4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : properties.length > 0 ? (
              <div
                className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5"
                role="list"
              >
                {properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <HomeIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
                <h3 className="text-xl font-semibold text-primary-900 mb-2">No vacant houses found</h3>
                <p className="text-gray-600 mb-8">Try adjusting your search or check back soon.</p>
                <Button variant="accent" onClick={handleRetry}>
                  <RefreshCw className="w-4 h-4 mr-2" aria-hidden="true" />
                  Refresh Listings
                </Button>
              </div>
            )}

            {pagination.totalPages > 1 && !loading && !error && (
              <div className="mt-12 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchProperties(pagination.currentPage - 1, false)}
                  disabled={!pagination.hasPrevPage}
                  aria-label="Previous page"
                >
                  <ArrowRight className="w-4 h-4 -rotate-180" aria-hidden="true" />
                  Previous
                </Button>

                <span className="px-4 py-2 text-sm text-gray-600">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchProperties(pagination.currentPage + 1, false)}
                  disabled={!pagination.hasNextPage}
                  aria-label="Next page"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-1" aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
