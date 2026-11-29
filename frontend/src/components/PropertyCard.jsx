import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Tag, CheckCircle } from 'lucide-react';
import Badge from './Badge';
import Button from './Button';

const PropertyCard = ({ property }) => {
  const primaryImage = property.images?.find(img => img.isPrimary) || property.images?.[0];
  const imageUrl = primaryImage?.imageUrl || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80';
  
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price).replace('KES', 'KSh');
  };

  const getAmenities = (amenities) => {
    if (!amenities) return [];
    try {
      return typeof amenities === 'string' ? JSON.parse(amenities) : amenities;
    } catch {
      return [];
    }
  };

  const amenities = getAmenities(property.amenities);
  const topAmenities = amenities.slice(0, 3);

  return (
    <article className="card group">
      <Link
        to={`/property/${property.slug || property.id}`}
        className="block"
        aria-label={`View details for ${property.title}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={imageUrl}
            alt={primaryImage?.altText || `${property.title} - Main image`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            <Badge variant={property.status === 'AVAILABLE' ? 'available' : property.status === 'BOOKED' ? 'booked' : 'occupied'} size="sm">
              {property.status}
            </Badge>
            {property.isFeatured && (
              <Badge variant="primary" size="sm">
                Featured
              </Badge>
            )}
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5" aria-hidden="true">
            {topAmenities.map((amenity, index) => (
              <span key={index} className="px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs text-gray-700 font-medium">
                {amenity}
              </span>
            ))}
            {amenities.length > 3 && (
              <span className="px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs text-gray-500">
                +{amenities.length - 3} more
              </span>
            )}
          </div>
        </div>
        
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 truncate group-hover:text-primary-900 transition-colors">
                {property.title}
              </h3>
              <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{property.location}, {property.town}</span>
              </p>
            </div>
          </div>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-primary-900">
                {formatPrice(property.monthlyRent)}
              </span>
              <span className="text-gray-500">/month</span>
            </div>
            <Badge variant="default" size="sm">
              {property.category?.name || 'N/A'}
            </Badge>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
            {property.bedrooms > 0 && (
              <span className="flex items-center gap-1.5">
                <Bed className="w-4 h-4" aria-hidden="true" />
                {property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}
              </span>
            )}
            {property.bathrooms > 0 && (
              <span className="flex items-center gap-1.5">
                <Bath className="w-4 h-4" aria-hidden="true" />
                {property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Tag className="w-4 h-4" aria-hidden="true" />
              {property.referenceNumber}
            </span>
          </div>
          
          <div className="pt-4 border-t border-gray-100">
            <Button variant="primary" fullWidth className="group-hover:bg-primary-800">
              View Details
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Button>
          </div>
        </div>
      </Link>
    </article>
  );
};

export default PropertyCard;