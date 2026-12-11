import { Search, MapPin, Building2, SlidersHorizontal, MapPin as MapPinIcon, X } from 'lucide-react';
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
  const [focusedField, setFocusedField] = useState(null);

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

  const popularLocations = ['Ndagani', 'Chuka', 'Chuka University', 'Karen', 'Kilimani'];

  return (
    <form onSubmit={handleSearch} className="w-full" role="search" noValidate>
      <div className="relative">
        <div 
          className={`relative rounded-2xl border-2 transition-all duration-300 shadow-sm ${
            focusedField ? 'border-primary-400 shadow-lg shadow-primary-100' : 'border-gray-200 hover:border-gray-300'
          } bg-white`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2 sm:p-3">
            <div className="relative sm:col-span-5">
              <label htmlFor="location" className="sr-only">Search location</label>
              <MapPinIcon className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${
                focusedField === 'location' ? 'text-primary-500' : 'text-gray-400'
              }`} aria-hidden="true" />
              <input
                id="location"
                type="text"
                value={location}
                onChange={handleLocationChange}
                onFocus={() => setFocusedField('location')}
                onBlur={() => setFocusedField(null)}
                placeholder="Where to? (e.g., Ndagani, Chuka)"
                className="w-full pl-10 pr-4 py-3.5 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-base"
                aria-label="Search location"
                autoComplete="off"
              />
              {location && (
                <button
                  type="button"
                  onClick={() => setLocation('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                  aria-label="Clear location"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="hidden sm:block sm:col-span-4">
              <label htmlFor="category" className="sr-only">House type</label>
              <div className="relative">
                <Building2 className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${
                  focusedField === 'category' ? 'text-primary-500' : 'text-gray-400'
                }`} aria-hidden="true" />
                <select
                  id="category"
                  value={categoryId}
                  onChange={handleCategoryChange}
                  onFocus={() => setFocusedField('category')}
                  onBlur={() => setFocusedField(null)}
                  disabled={loadingCategories}
                  className="w-full pl-10 pr-10 py-3.5 bg-transparent text-gray-900 focus:outline-none appearance-none cursor-pointer text-base"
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
                className="flex-1 bg-primary-900 hover:bg-primary-800 active:bg-primary-900 text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
              >
                <Search className="w-5 h-5" aria-hidden="true" />
                <span className="hidden sm:inline">Search</span>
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
        </div>

        <div className="hidden sm:flex items-center justify-between mt-3 px-1">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-xs text-gray-500">Popular:</span>
            {popularLocations.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => { setLocation(loc); handleSearch(new Event('submit')); }}
                className="px-3 py-1.5 text-xs text-gray-600 hover:text-primary-700 hover:bg-primary-50 border border-gray-200 hover:border-primary-200 rounded-full transition-all whitespace-nowrap"
              >
                {loc}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium px-3 py-2 rounded-lg hover:bg-primary-50 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            {showAdvanced ? 'Hide filters' : 'More filters'}
          </button>
        </div>

        {showAdvanced && (
          <div className="mt-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 animate-slide-down">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="minPrice" className="label">Min Price (KSh)</label>
                <input
                  id="minPrice"
                  type="number"
                  min="0"
                  placeholder="0"
                  className="input"
                  onFocus={() => setFocusedField('minPrice')}
                  onBlur={() => setFocusedField(null)}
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
                  onFocus={() => setFocusedField('maxPrice')}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
              <div>
                <label htmlFor="bedrooms" className="label">Bedrooms</label>
                <select 
                  id="bedrooms" 
                  className="input"
                  onFocus={() => setFocusedField('bedrooms')}
                  onBlur={() => setFocusedField(null)}
                >
                  <option value="">Any</option>
                  <option value="0">Bedsitter / Studio</option>
                  <option value="1">1 Bedroom</option>
                  <option value="2">2 Bedrooms</option>
                  <option value="3">3+ Bedrooms</option>
                </select>
              </div>
              <div>
                <label htmlFor="sortBy" className="label">Sort By</label>
                <select 
                  id="sortBy" 
                  className="input"
                  onFocus={() => setFocusedField('sortBy')}
                  onBlur={() => setFocusedField(null)}
                >
                  <option value="created_at,DESC">Newest First</option>
                  <option value="monthly_rent,ASC">Price: Low to High</option>
                  <option value="monthly_rent,DESC">Price: High to Low</option>
                  <option value="views_count,DESC">Most Popular</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  );
};

export default SearchBar;