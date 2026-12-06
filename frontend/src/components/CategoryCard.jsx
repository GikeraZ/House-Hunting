import { Link } from 'react-router-dom';
import { Bed, Home, Building2, Users, Store } from 'lucide-react';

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
  'bedsitters': 'bg-blue-50 text-blue-600 hover:bg-blue-100',
  'single-rooms': 'bg-green-50 text-green-600 hover:bg-green-100',
  'studio-apartments': 'bg-purple-50 text-purple-600 hover:bg-purple-100',
  'one-bedroom': 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100',
  'two-bedroom': 'bg-teal-50 text-teal-600 hover:bg-teal-100',
  'three-bedroom': 'bg-orange-50 text-orange-600 hover:bg-orange-100',
  'self-contained-rooms': 'bg-pink-50 text-pink-600 hover:bg-pink-100',
  'shared-accommodation': 'bg-cyan-50 text-cyan-600 hover:bg-cyan-100',
  'commercial-rental-spaces': 'bg-red-50 text-red-600 hover:bg-red-100',
};

const CategoryCard = ({ category, propertyCount }) => {
  const Icon = categoryIcons[category.slug] || Home;
  const colorClass = categoryColors[category.slug] || 'bg-primary-50 text-primary-600 hover:bg-primary-100';
  const count = Number(propertyCount ?? category?.propertyCount ?? 0);

  return (
    <Link
      to={`/properties?categoryId=${category.id}`}
      className="card group p-6 text-center"
      aria-label={`Browse ${category.name} - ${count} ${count === 1 ? 'property' : 'properties'} available`}
    >
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all duration-300 ${colorClass} group-hover:scale-110`}>
        <Icon className="w-8 h-8" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{category.name}</h3>
      <p className="text-sm text-gray-500">
        {count} {count === 1 ? 'property' : 'properties'} available
      </p>
    </Link>
  );
};

export default CategoryCard;