import { Home, Bed, DoorOpen, Layout, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const CATEGORIES = [
  { slug: '', label: 'All Houses', icon: Home },
  { slug: 'single-rooms', label: 'Single Rooms', icon: DoorOpen },
  { slug: 'bedsitters', label: 'Bedsitters', icon: Bed },
  { slug: 'one-bedroom', label: 'One Bedroom', icon: Layout },
  { slug: 'two-bedroom', label: 'Two Bedroom', icon: Layout },
  { slug: 'apartments', label: 'Apartments', icon: Building2 },
];

const CategoryChips = ({ activeSlug, onSelect }) => {
  return (
    <nav className="relative" aria-label="Property categories">
      <div className="flex gap-2 overflow-x-auto pb-4 px-4 -mx-4 scrollbar-hide scroll-smooth">
        {CATEGORIES.map((category) => {
          const Icon = category.icon;
          const isActive = activeSlug === category.slug;
          return (
            <button
              key={category.slug}
              onClick={() => onSelect(category.slug)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? 'bg-primary-900 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 shadow-sm'
              }`}
              aria-pressed={isActive}
              aria-current={isActive ? 'true' : undefined}
            >
              <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              {category.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default CategoryChips;