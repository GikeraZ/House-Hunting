import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Tag, Heart, ArrowRight } from 'lucide-react';
import Badge from './Badge';
import { useFavorites } from '../context/FavoritesContext';

const fallbackImage = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80';

const PropertyCard = ({ property }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(property.id);

  const primaryImage = property.images?.find((img) => img.isPrimary) || property.images?.[0];
  const imageUrl = primaryImage?.imageUrl || fallbackImage;

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
      .format(price || 0)
      .replace('KES', 'KSh');

  const getAmenities = (amenities) => {
    if (!amenities) return [];
    try {
      return typeof amenities === 'string' ? JSON.parse(amenities) : amenities;
    } catch {
      return [];
    }
  };

  const amenities = getAmenities(property.amenities);
  const topAmenities = amenities.slice(0, 2);
  const detailHref = `/property/${property.slug || property.id}`;
  const statusVariant =
    property.status === 'AVAILABLE' ? 'available' : property.status === 'BOOKED' ? 'booked' : 'occupied';

  const handleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(property);
  };

  return (
    <article className="card group flex h-full flex-col">
      <div className="relative overflow-hidden">
        <Link to={detailHref} aria-label={`View details for ${property.title}`} className="block">
          <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
            <img
              src={imageUrl}
              alt={primaryImage?.altText || `${property.title} - Main image`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
              decoding="async"
            />
          </div>
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex max-w-[70%] flex-col gap-1.5">
          <Badge variant={statusVariant} size="sm">
            {property.status}
          </Badge>
          {property.isFeatured && (
            <Badge variant="primary" size="sm">
              Featured
            </Badge>
          )}
        </div>

        <button
          type="button"
          onClick={handleFavorite}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${property.title} from saved` : `Save ${property.title}`}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition-all duration-200 ${
            saved
              ? 'border-accent-500 bg-accent-600 text-white'
              : 'border-white/70 bg-white/90 text-gray-600 hover:bg-white hover:text-accent-600'
          }`}
        >
          <Heart className="h-5 w-5" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>

        {topAmenities.length > 0 && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap gap-1.5" aria-hidden="true">
            {topAmenities.map((amenity, index) => (
              <span
                key={index}
                className="rounded-full bg-white/90 px-2 py-1 text-[11px] font-medium text-gray-700 backdrop-blur-sm"
              >
                {amenity}
              </span>
            ))}
            {amenities.length > 2 && (
              <span className="rounded-full bg-white/90 px-2 py-1 text-[11px] text-gray-500 backdrop-blur-sm">
                +{amenities.length - 2}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3">
          <div className="mb-1 flex items-center gap-2">
            <span className="truncate rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-700">
              {property.category?.name || 'House'}
            </span>
          </div>
          <Link to={detailHref} className="block">
            <h3 className="line-clamp-1 text-base font-semibold text-gray-900 transition-colors group-hover:text-primary-800 sm:text-lg">
              {property.title}
            </h3>
          </Link>
          <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
            <span className="truncate">
              {property.location}
              {property.town ? `, ${property.town}` : ''}
            </span>
          </p>
        </div>

        <div className="mb-3 flex items-baseline gap-1">
          <span className="text-xl font-bold text-primary-900 sm:text-2xl">
            {formatPrice(property.monthlyRent)}
          </span>
          <span className="text-sm text-gray-500">/month</span>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-600">
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1.5">
              <Bed className="h-4 w-4" aria-hidden="true" />
              {property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}
            </span>
          )}
          {property.bathrooms > 0 && (
            <span className="flex items-center gap-1.5">
              <Bath className="h-4 w-4" aria-hidden="true" />
              {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
            </span>
          )}
          {property.referenceNumber && (
            <span className="hidden items-center gap-1.5 xs:flex">
              <Tag className="h-4 w-4" aria-hidden="true" />
              {property.referenceNumber}
            </span>
          )}
        </div>

        <div className="mt-auto border-t border-gray-100 pt-4">
          <Link
            to={detailHref}
            className="btn-primary group/btn w-full justify-between px-4 py-2.5 text-sm"
          >
            View Details
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover/btn:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;
