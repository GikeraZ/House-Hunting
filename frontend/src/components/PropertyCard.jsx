import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Tag, Heart, ArrowRight, Droplet, Zap } from 'lucide-react';
import Badge from './Badge';
import { useFavorites } from '../context/FavoritesContext';

const fallbackImage = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80';

const UTILITY_LABELS = {
  water: {
    constant: 'Constant Water',
    scheduled: 'Scheduled Water',
    borehole: 'Borehole',
    none: 'No Water',
  },
  electricity: {
    constant: 'Constant Power',
    backup_generator: 'Backup Generator',
    solar: 'Solar Power',
    none: 'No Power',
  },
};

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
  const detailHref = `/property/${property.slug || property.id}`;
  const statusVariant =
    property.status === 'AVAILABLE' ? 'available' : property.status === 'BOOKED' ? 'booked' : 'occupied';

  const waterLabel = UTILITY_LABELS.water[property.waterAvailability ?? 'constant'] || property.waterAvailability;
  const electricityLabel =
    UTILITY_LABELS.electricity[property.electricityAvailability ?? 'constant'] || property.electricityAvailability;

  const handleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(property);
  };

  return (
    <article className="group relative rounded-2xl bg-white shadow-sm border border-gray-100 hover:-translate-y-1 hover:shadow-lg transition-all duration-200 flex flex-col h-full">
      <div className="relative overflow-hidden rounded-t-2xl">
        <Link to={detailHref} aria-label={`View details for ${property.title}`} className="block">
          <img
            src={imageUrl}
            alt={primaryImage?.altText || `${property.title} - Main image`}
            className="h-52 w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5 z-10">
          <Badge variant={statusVariant} size="sm">
            {property.status}
          </Badge>
          {property.category && (
            <Badge variant="primary" size="sm">
              {property.category.name}
            </Badge>
          )}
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
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition-all duration-200 z-10 ${
            saved
              ? 'border-accent-500 bg-accent-600 text-white'
              : 'border-white/70 bg-white/90 text-gray-600 hover:bg-white hover:text-accent-600'
          }`}
        >
          <Heart className="h-5 w-5" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3">
          <Link to={detailHref} className="block">
            <h3 className="line-clamp-1 text-base font-semibold text-slate-900 transition-colors group-hover:text-emerald-700 sm:text-lg">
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
          <span className="text-xl font-bold text-emerald-700 sm:text-2xl">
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

        <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-gray-600">
          <span className="flex items-center gap-1.5">
            <Droplet className="h-4 w-4 flex-shrink-0" />
            {waterLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <Zap className="h-4 w-4 flex-shrink-0" />
            {electricityLabel}
          </span>
        </div>

        <div className="mt-auto border-t border-gray-100 pt-4">
          <Link
            to={detailHref}
            className="inline-flex items-center justify-center w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors group-hover:bg-emerald-700"
          >
            View House
            <ArrowRight className="h-4 w-4 ml-2 transition-transform hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;
