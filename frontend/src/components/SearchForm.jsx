import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, X, MapPin, Building2, SlidersHorizontal } from 'lucide-react';
import Button from './Button';
import Input from './Input';
import Select from './Select';
import { categoryAPI } from '../services/api';

const SearchForm = ({ 
  variant = 'hero', 
  onSearch, 
  initialValues = {},
  className = '' 
}) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const [formData, setFormData] = useState({
    location: '',
    categoryId: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    ...initialValues,
  });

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
    const params = {
      location: searchParams.get('location') || '',
      categoryId: searchParams.get('categoryId') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      bedrooms: searchParams.get('bedrooms') || '',
    };
    setFormData(prev => ({ ...prev, ...params }));
  }, [searchParams]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const params = new URLSearchParams();
    Object.entries(formData).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    
    if (onSearch) {
      onSearch(formData);
    } else {
      navigate(`/properties?${params.toString()}`);
    }
  };

  const handleReset = () => {
    const resetData = { location: '', categoryId: '', minPrice: '', maxPrice: '', bedrooms: '' };
    setFormData(resetData);
    if (onSearch) {
      onSearch(resetData);
    } else {
      navigate('/properties');
    }
    setShowAdvanced(false);
  };

  const hasActiveFilters = Object.values(formData).some(v => v);

  if (variant === 'simple') {
    return (
      <form onSubmit={handleSubmit} className={`flex gap-2 ${className}`} role="search">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Search by location..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            aria-label="Search by location"
          />
        </div>
        <Button type="submit" variant="primary" className="whitespace-nowrap">
          <Search className="w-5 h-5" aria-hidden="true" />
          <span className="hidden sm:inline">Search</span>
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`} role="search" aria-label="Property search">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <label htmlFor="location" className="label">Location</label>
          <MapPin className="absolute left-3 top-9 w-5 h-5 text-gray-400" aria-hidden="true" />
          <input
            id="location"
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Estate, town, landmark..."
            className="input pl-10"
            aria-describedby="location-hint"
          />
          <p id="location-hint" className="sr-only">Enter estate, town, or nearby landmark</p>
        </div>

        <div className="hidden md:block">
          <label htmlFor="categoryId" className="label">House Type</label>
          <Select
            id="categoryId"
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            options={categories.map(c => ({ value: c.id, label: c.name }))}
            placeholder="All types"
            disabled={loadingCategories}
          />
        </div>

        <div className="hidden md:block">
          <label htmlFor="minPrice" className="label">Min Price (KSh)</label>
          <Input
            id="minPrice"
            type="number"
            name="minPrice"
            value={formData.minPrice}
            onChange={handleChange}
            placeholder="0"
            leftIcon={<span className="text-sm font-semibold text-gray-500">KSh</span>}
            min="0"
          />
        </div>

        <div className="hidden md:block">
          <label htmlFor="maxPrice" className="label">Max Price (KSh)</label>
          <Input
            id="maxPrice"
            type="number"
            name="maxPrice"
            value={formData.maxPrice}
            onChange={handleChange}
            placeholder="Any"
            leftIcon={<span className="text-sm font-semibold text-gray-500">KSh</span>}
            min="0"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="hidden md:flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>{showAdvanced ? 'Hide' : 'Show'} advanced filters</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>

        <Button type="submit" variant="accent" size="lg" className="w-full sm:ml-auto sm:w-auto">
          <Search className="w-5 h-5" aria-hidden="true" />
          Search Properties
        </Button>
      </div>

      {showAdvanced && (
        <div className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100 animate-slide-up">
          <div>
            <label htmlFor="bedrooms" className="label">Bedrooms</label>
            <Select
              id="bedrooms"
              name="bedrooms"
              value={formData.bedrooms}
              onChange={handleChange}
              options={[
                { value: '', label: 'Any' },
                { value: '0', label: 'Studio / Bedsitter' },
                { value: '1', label: '1 Bedroom' },
                { value: '2', label: '2 Bedrooms' },
                { value: '3', label: '3 Bedrooms' },
                { value: '4', label: '4+ Bedrooms' },
              ]}
              placeholder="Any"
            />
          </div>

          <div className="flex items-end">
            <Link
              to="/properties"
              className="btn-secondary w-full md:w-auto justify-center"
            >
              View All Properties
              <Building2 className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </form>
  );
};

export default SearchForm;