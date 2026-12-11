import { Home, Bed, DoorOpen, Layout, Building2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { categoryAPI } from '../services/api';

const STATIC_CATEGORIES = [
  { slug: '', label: 'All Houses', icon: Home },
  { slug: 'single-rooms', label: 'Single Rooms', icon: DoorOpen },
  { slug: 'bedsitters', label: 'Bedsitters', icon: Bed },
  { slug: 'one-bedroom', label: '1 Bedroom', icon: Layout },
  { slug: 'two-bedroom', label: '2 Bedroom', icon: Layout },
  { slug: 'apartments', label: 'Apartments', icon: Building2 },
];

const CategoryChips = ({ activeSlug, onSelect }) => {
  const [categories, setCategories] = useState(STATIC_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryAPI.getAll();
        const activeCats = response.data.data.categories
          .filter(c => c.isActive)
          .map(c => {
            const staticCat = STATIC_CATEGORIES.find(s => s.slug === c.slug);
            return {
              slug: c.slug,
              label: c.name,
              icon: staticCat?.icon || Home,
              count: c.propertyCount,
            };
          });
        if (activeCats.length > 0) {
          setCategories([STATIC_CATEGORIES[0], ...activeCats]);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <nav className="relative" aria-label="Property categories">
      <div className="flex gap-2 overflow-x-auto pb-4 px-4 -mx-4 scrollbar-hide scroll-smooth" role="tablist">
        {categories.map((category) => {
          const Icon = category.icon;
          const isActive = activeSlug === category.slug;
          return (
            <button
              key={category.slug}
              onClick={() => onSelect(category.slug)}
              role="tab"
              aria-selected={isActive}
              aria-controls={`${category.slug}-panel`}
              id={`${category.slug}-tab`}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? 'bg-primary-900 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? 'text-white' : 'text-gray-500'}`} aria-hidden="true" />
              {category.label}
              {category.count !== undefined && !isActive && (
                <span className="ml-1 px-2 py-0.5 bg-gray-100 text-[10px] font-semibold text-gray-600 rounded-full">
                  {category.count}
                </span>
              )}
              {isActive && (
                <span className="ml-1 px-2 py-0.5 bg-white/20 text-[10px] font-semibold text-white rounded-full">
                  {category.count ?? ''}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default CategoryChips;