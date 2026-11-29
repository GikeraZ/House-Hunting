import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Home, Building2, Bed, Users, Store } from 'lucide-react';
import CategoryCard from '../components/CategoryCard';
import Card from '../components/Card';
import { categoryAPI } from '../services/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryAPI.getAll();
        setCategories(response.data.data.categories);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const categoryIcons = {
    'bedsitters': Bed,
    'single-rooms': Home,
    'studio-apartments': Building2,
    'one-bedroom': Home,
    'two-bedroom': Home,
    'three-bedroom': Building2,
    'self-contained-rooms': Home,
    'shared-accommodation': Users,
    'commercial-rental-spaces': Store,
  };

  const categoryColors = {
    'bedsitters': 'bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-200',
    'single-rooms': 'bg-green-50 text-green-600 hover:bg-green-100 border-green-200',
    'studio-apartments': 'bg-purple-50 text-purple-600 hover:bg-purple-100 border-purple-200',
    'one-bedroom': 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-indigo-200',
    'two-bedroom': 'bg-teal-50 text-teal-600 hover:bg-teal-100 border-teal-200',
    'three-bedroom': 'bg-orange-50 text-orange-600 hover:bg-orange-100 border-orange-200',
    'self-contained-rooms': 'bg-pink-50 text-pink-600 hover:bg-pink-100 border-pink-200',
    'shared-accommodation': 'bg-cyan-50 text-cyan-600 hover:bg-cyan-100 border-cyan-200',
    'commercial-rental-spaces': 'bg-red-50 text-red-600 hover:bg-red-100 border-red-200',
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="w-16 h-16 bg-gray-200 rounded-2xl mx-auto mb-4" />
              <div className="h-5 bg-gray-200 rounded w-1/2 mx-auto mb-2" />
              <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">House Categories</h1>
          <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
            Browse properties by type to find exactly what you're looking for. 
            Each category shows the number of currently available properties.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.filter(c => c.isActive).map((category) => {
            const Icon = categoryIcons[category.slug] || Home;
            const colorClass = categoryColors[category.slug] || 'bg-primary-50 text-primary-600 hover:bg-primary-100 border-primary-200';
            
            return (
              <Link
                key={category.id}
                to={`/properties?categoryId=${category.id}`}
                className={`card p-6 text-center group ${colorClass} border`}
                aria-label={`Browse ${category.name} - ${category.propertyCount} properties available`}
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110`}>
                  <Icon className="w-8 h-8" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{category.name}</h3>
                <p className="text-sm text-gray-500">
                  {category.propertyCount} {category.propertyCount === 1 ? 'property' : 'properties'} available
                </p>
                {category.description && (
                  <p className="text-xs text-gray-400 mt-2 line-clamp-2">{category.description}</p>
                )}
              </Link>
            );
          })}
        </div>

        {categories.filter(c => !c.isActive).length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Other Categories</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {categories.filter(c => !c.isActive).map((category) => {
                const Icon = categoryIcons[category.slug] || Home;
                return (
                  <Link
                    key={category.id}
                    to={`/properties?categoryId=${category.id}`}
                    className="card p-6 text-center opacity-60 border-gray-200"
                    aria-label={`Browse ${category.name} - ${category.propertyCount} properties available`}
                  >
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-8 h-8 text-gray-400" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{category.name}</h3>
                    <p className="text-sm text-gray-500">
                      {category.propertyCount} {category.propertyCount === 1 ? 'property' : 'properties'} available
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;