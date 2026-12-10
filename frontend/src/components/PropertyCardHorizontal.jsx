import { Link } from 'react-router-dom';
import { MapPin, Heart, Star } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import Badge from './Badge';

const fallbackImage = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80';

const STATUS_VARIANTS = {
  AVAILABLE: 'available',
  BOOKED: 'booked',
  OCCUPIED: 'occupied',
};

const formatPrice = (price) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(price || 0)
    .replace('KES', 'KSh');

const PropertyCardHorizontal = ({ property }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(property.id);

  const primaryImage = property.images?.find((img) => img.isPrimary) || property.images?.[0];
  const imageUrl = primaryImage?.imageUrl || fallbackImage;

  const detailHref = `/property/${property.slug || property.id}`;
  const statusVariant = STATUS_VARIANTS[property.status] || 'available';

  const handleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(property);
  };

  return (
    <article className="flex-shrink-0 w-[78vw] max-w-[320px] sm:w-[280px] md:w-[300px] lg:w-[320px]">
      <Link to={detailHref} className="block group" aria-label={`View details for ${property.title}`}>
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100">
          <img
            src={imageUrl}
            alt={primaryImage?.altText || `${property.title} - Main image`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true" />

          <div className="absolute left-2 top-2 flex flex-col gap-1.5">
            <Badge variant={statusVariant} size="sm">
              {property.status}
            </Badge>
            {property.category && (
              <Badge variant="primary" size="sm">
                {property.category.name}
              </Badge>
            )}
          </div>

          <button
            type="button"
            onClick={handleFavorite}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${property.title} from saved` : `Save ${property.title}`}
            className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition-all duration-200 ${
              saved
                ? 'border-accent-500 bg-accent-600 text-white'
                : 'border-white/70 bg-white/90 text-gray-600 hover:bg-white hover:text-accent-600'
            }`}
          >
            <Heart className="h-4.5 w-4.5" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3">
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-1 group-hover:text-primary-700 transition-colors">
            {property.title}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
            <MapPin className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
            <span className="truncate">
              {property.location}
              {property.town ? `, ${property.town}` : ''}
            </span>
          </p>
          <p className="mt-2 text-base font-bold text-primary-900">
            {formatPrice(property.monthlyRent)}<span className="text-sm font-normal text-gray-500">/month</span>
          </p>
        </div>
      </Link>
    </article>
  );
};

export default PropertyCardHorizontal;