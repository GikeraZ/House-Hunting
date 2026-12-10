import { Search, MapPin, Building2, SlidersHorizontal } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { categoryAPI } from '../services/api';

const SearchBar = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [location, setLocation] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryAPI.getAll();
        setCategories(response.data.data.categories);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const loc = searchParams.get('location');
    const cat = searchParams.get('categoryId');
    if (loc) setLocation(loc);
    if (cat) setCategoryId(cat);
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (categoryId) params.set('categoryId', categoryId);
    navigate(`/properties?${params.toString()}`);
  };

  const handleLocationChange = (e) => {
    setLocation(e.target.value);
  };

  const handleCategoryChange = (e) => {
    setCategoryId(e.target.value);
  };

  const clearFilters = () => {
    setLocation('');
    setCategoryId('');
  };

  const hasFilters = location || categoryId;

  return (
    <form onSubmit={handleSearch} className="w-full" role="search">
      <div className="relative bg-white rounded-2xl border border-gray-200 shadow-sm p-3 sm:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="relative sm:col-span-5">
            <label htmlFor="location" className="sr-only">Search location</label>
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
            <input
              id="location"
              type="text"
              value={location}
              onChange={handleLocationChange}
              placeholder="Where are you going?"
              className="w-full pl-10 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              aria-label="Search location"
            />
          </div>

          <div className="hidden sm:block sm:col-span-4">
            <label htmlFor="category" className="sr-only">House type</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
              <select
                id="category"
                value={categoryId}
                onChange={handleCategoryChange}
                disabled={loadingCategories}
                className="w-full pl-10 pr-10 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none cursor-pointer transition-all"
                aria-label="House type"
              >
                <option value="">All house types</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="sm:col-span-3 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 bg-primary-900 hover:bg-primary-800 text-white font-semibold py-3.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
              Search
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="p-3.5 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                aria-label="Clear filters"
              >
                <SlidersHorizontal className="w-5 h-5 text-gray-600" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="hidden sm:flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              Popular: Ndagani, Chuka, Chuka University
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            {showAdvanced ? 'Hide' : 'Show'} filters
          </button>
        </div>

        {showAdvanced && (
          <div className="mt-4 grid grid-cols-2 gap-3 animate-slide-down">
            <div>
              <label htmlFor="minPrice" className="label">Min Price (KSh)</label>
              <input
                id="minPrice"
                type="number"
                min="0"
                placeholder="0"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="maxPrice" className="label">Max Price (KSh)</label>
              <input
                id="maxPrice"
                type="number"
                min="0"
                placeholder="Any"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="bedrooms" className="label">Bedrooms</label>
              <select id="bedrooms" className="input">
                <option value="">Any</option>
                <option value="0">Bedsitter / Studio</option>
                <option value="1">1 Bedroom</option>
                <option value="2">2 Bedrooms</option>
                <option value="3">3+ Bedrooms</option>
              </select>
            </div>
            <div>
              <label htmlFor="sortBy" className="label">Sort By</label>
              <select id="sortBy" className="input">
                <option value="created_at,DESC">Newest First</option>
                <option value="monthly_rent,ASC">Price: Low to High</option>
                <option value="monthly_rent,DESC">Price: High to Low</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </form>
  );
};

export default SearchBar;