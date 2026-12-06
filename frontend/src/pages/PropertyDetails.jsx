import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader2, MapPin, Bed, Bath, Tag, CheckCircle, Calendar, Clock, Phone, MessageCircle, ArrowLeft, ChevronLeft, ChevronRight, Star, Shield, Droplets, Zap, Wifi, Car, Waves, Home, Building2, Users, Heart } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Input from '../components/Input';
import { useFavorites } from '../context/FavoritesContext';
import { propertyAPI, settingsAPI, viewingRequestAPI } from '../services/api';

const PropertyDetails = () => {
  const { slug } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [property, setProperty] = useState(null);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [viewingRequest, setViewingRequest] = useState({
    fullName: '',
    phone: '',
    email: '',
    preferredDate: '',
    preferredTime: '',
    message: '',
  });
  const [viewingErrors, setViewingErrors] = useState({});
  const [viewingSuccess, setViewingSuccess] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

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

  const amenityIcons = {
    'Parking': Car,
    'Backup Generator': Zap,
    'Borehole Water': Droplets,
    '24/7 Security': Shield,
    'Balcony': Home,
    'Built-in Wardrobes': Building2,
    'Modern Kitchen': Home,
    'En-suite Master': Home,
    'Lift Access': Building2,
    'Solar Water Heating': Waves,
    'Garden': Home,
    'Servant Quarters': Building2,
    'Walk-in Closets': Home,
    'Dining Area': Home,
    'Security System': Shield,
    'Kitchenette': Home,
    'Tiled Floors': Home,
    'Shared Laundry': Building2,
    'Water Tank': Droplets,
    'Children Play Area': Home,
    'Fully Furnished': Home,
    'High-speed Internet': Wifi,
    'Gym': Home,
    'Swimming Pool': Waves,
    'Conference Rooms': Building2,
    'Restaurant': Home,
    'Concierge': Users,
    'City Views': Home,
    'Allocated Parking': Car,
    'Open Plan Living': Home,
    'Electricity': Zap,
    'Shared Kitchen': Home,
    'Shared Bathroom': Home,
    'Near Public Transport': Car,
    'Private Bathroom': Home,
    'Utilities Included': Zap,
    'Weekly Cleaning': Home,
    '3-Phase Power': Zap,
    'Water Connection': Droplets,
    'Large Display Windows': Home,
    'Washrooms': Home,
    'Storage Area': Building2,
    'High Foot Traffic': Users,
    'Ground Floor': Home,
    'Parking Nearby': Car,
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [propertyRes, settingsRes] = await Promise.all([
          propertyAPI.getBySlug(slug),
          settingsAPI.getPublic(),
        ]);
        
        setProperty(propertyRes.data.data.property);
        setSettings(settingsRes.data.data.settings);
      } catch (error) {
        console.error('Failed to fetch property:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  const handleImageChange = (direction) => {
    if (!property?.images?.length) return;
    setCurrentImageIndex(prev => {
      const newIndex = prev + direction;
      if (newIndex >= property.images.length) return 0;
      if (newIndex < 0) return property.images.length - 1;
      return newIndex;
    });
  };

  const handleViewingSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setViewingErrors({});
    setViewingSuccess(false);

    const errors = {};
    if (!viewingRequest.fullName.trim()) errors.fullName = 'Full name is required';
    if (!viewingRequest.phone.trim()) errors.phone = 'Phone number is required';
    if (!viewingRequest.preferredDate) errors.preferredDate = 'Preferred date is required';
    if (viewingRequest.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(viewingRequest.email)) {
      errors.email = 'Invalid email format';
    }

    if (Object.keys(errors).length > 0) {
      setViewingErrors(errors);
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        propertyId: property.id,
        fullName: viewingRequest.fullName.trim(),
        phone: viewingRequest.phone.trim(),
        preferredDate: viewingRequest.preferredDate,
      };
      if (viewingRequest.email.trim()) payload.email = viewingRequest.email.trim();
      if (viewingRequest.preferredTime) payload.preferredTime = viewingRequest.preferredTime;
      if (viewingRequest.message.trim()) payload.message = viewingRequest.message.trim();
      await viewingRequestAPI.create(payload);
      setViewingSuccess(true);
      setViewingRequest({
        fullName: '',
        phone: '',
        email: '',
        preferredDate: '',
        preferredTime: '',
        message: '',
      });
    } catch (error) {
      console.error('Failed to submit viewing request:', error);
      errors.form = 'Failed to submit request. Please try again.';
      setViewingErrors(errors);
    } finally {
      setSubmitting(false);
    }
  };

  const generateWhatsAppUrl = () => {
    if (!property) return '#';
    const message = `Hello! I'm interested in your property:

*Property:* ${property.title}
*Reference:* ${property.referenceNumber}
*Location:* ${property.location}, ${property.town}
*Price:* ${formatPrice(property.monthlyRent)}/month

Please contact me for more information or to arrange a viewing.`;
    const whatsappNumber = settings.contact_whatsapp || '254717063522';
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" aria-label="Loading" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h1>
        <p className="text-gray-600 mb-6">The property you're looking for doesn't exist or has been removed.</p>
        <Link to="/properties" className="btn-primary">Browse Properties</Link>
      </div>
    );
  }

  const amenities = getAmenities(property.amenities);
  const saved = isFavorite(property.id);
  const primaryImages = property.images?.filter(img => img.isPrimary).length > 0 
    ? property.images.filter(img => img.isPrimary) 
    : property.images?.slice(0, 1);
  const otherImages = property.images?.filter(img => !img.isPrimary) || [];
  const allImages = [...primaryImages, ...otherImages];

  const statusVariant = property.status === 'AVAILABLE' ? 'available' : property.status === 'BOOKED' ? 'booked' : 'occupied';

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <Link to="/properties" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Properties
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card overflow-hidden">
              <div className="relative aspect-[16/9]">
                {allImages.length > 0 ? (
                  <>
                    <img
                      src={allImages[currentImageIndex]?.imageUrl || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80'}
                      alt={allImages[currentImageIndex]?.altText || `${property.title} - Image ${currentImageIndex + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {allImages.length > 1 && (
                      <>
                        <button
                          onClick={() => handleImageChange(-1)}
                          className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                          aria-label="Previous image"
                        >
                          <ChevronLeft className="w-6 h-6 text-gray-700" aria-hidden="true" />
                        </button>
                        <button
                          onClick={() => handleImageChange(1)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                          aria-label="Next image"
                        >
                          <ChevronRight className="w-6 h-6 text-gray-700" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    <div className="absolute bottom-4 left-4 right-4 flex justify-center gap-2">
                      {allImages.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`w-2.5 h-2.5 rounded-full transition-all ${
                            index === currentImageIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/75'
                          }`}
                          aria-label={`View image ${index + 1}`}
                          aria-current={index === currentImageIndex ? 'true' : 'false'}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <img
                    src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80"
                    alt={`${property.title} - Main image`}
                    className="w-full h-full object-cover"
                  />
                )}

                <button
                  type="button"
                  onClick={() => toggleFavorite(property)}
                  aria-pressed={saved}
                  className={`absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-all ${
                    saved
                      ? 'border-accent-500 bg-accent-600 text-white'
                      : 'border-white/70 bg-white/90 text-gray-600 hover:bg-white hover:text-accent-600'
                  }`}
                  aria-label={saved ? 'Remove from saved properties' : 'Save this property'}
                >
                  <Heart className="h-5 w-5" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
              </div>
              
              {allImages.length > 1 && (
                <div className="p-4 border-t border-gray-100 overflow-x-auto">
                  <div className="flex gap-2" role="tablist">
                    {allImages.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                          index === currentImageIndex ? 'border-primary-500' : 'border-transparent hover:border-gray-300'
                        }`}
                        role="tab"
                        aria-selected={index === currentImageIndex}
                        aria-label={`Image ${index + 1}`}
                      >
                        <img
                          src={img.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="card p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={statusVariant} size="lg">{property.status}</Badge>
                    {property.isFeatured && <Badge variant="primary">Featured</Badge>}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{property.title}</h1>
                  <p className="text-gray-600 mt-1 flex items-center gap-1">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                    {property.location}, {property.town}
                    {property.estate && `, ${property.estate}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-primary-900">{formatPrice(property.monthlyRent)}</p>
                  <p className="text-gray-500">per month</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mb-6 pb-6 border-b border-gray-100">
                {property.bedrooms > 0 && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Bed className="w-5 h-5 text-primary-600" aria-hidden="true" />
                    <span>{property.bedrooms} {property.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}</span>
                  </div>
                )}
                {property.bathrooms > 0 && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Bath className="w-5 h-5 text-primary-600" aria-hidden="true" />
                    <span>{property.bathrooms} {property.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-gray-600">
                  <Tag className="w-5 h-5 text-primary-600" aria-hidden="true" />
                  <span>{property.category?.name || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Star className="w-5 h-5 text-primary-600" aria-hidden="true" />
                  <span>Ref: {property.referenceNumber}</span>
                </div>
              </div>

              <div className="prose prose-gray max-w-none mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-600 whitespace-pre-wrap">{property.description}</p>
              </div>

              {property.landmark && (
                <div className="flex items-center gap-2 text-gray-600 mb-4">
                  <MapPin className="w-5 h-5 text-primary-600" aria-hidden="true" />
                  <span>Nearby: {property.landmark}</span>
                </div>
              )}

              {amenities.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Amenities</h3>
                  <div className="flex flex-wrap gap-2">
                    {amenities.map((amenity, index) => {
                      const Icon = amenityIcons[amenity] || CheckCircle;
                      return (
                        <span key={index} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-lg text-sm text-gray-700">
                          <Icon className="w-4 h-4 text-primary-600" aria-hidden="true" />
                          {amenity}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Droplets className="w-5 h-5 text-primary-600" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Water</p>
                    <p className="text-sm font-medium capitalize">{property.waterAvailability.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Zap className="w-5 h-5 text-primary-600" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Electricity</p>
                    <p className="text-sm font-medium capitalize">{property.electricityAvailability.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-primary-600" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Security</p>
                    <p className="text-sm font-medium">Secured</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-primary-600" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Posted</p>
                    <p className="text-sm font-medium">{new Date(property.postedDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {property.securityInfo && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary-600" aria-hidden="true" />
                  Security Information
                </h3>
                <p className="text-gray-600">{property.securityInfo}</p>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Agent</h3>
              
              <div className="space-y-3 mb-6">
                <a
                  href={generateWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp w-full justify-center"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  Inquire via WhatsApp
                </a>
                {property.contactPhone && (
                  <a
                    href={`tel:${property.contactPhone}`}
                    className="btn-secondary w-full justify-center"
                  >
                    <Phone className="w-5 h-5" aria-hidden="true" />
                    Call Now
                  </a>
                )}
              </div>

              <div className="border-t border-gray-100 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Request House Viewing</h3>
                {viewingSuccess ? (
                  <div className="text-center py-4">
                    <CheckCircle className="w-12 h-12 text-accent-600 mx-auto mb-3" aria-hidden="true" />
                    <h4 className="text-lg font-semibold text-gray-900 mb-1">Request Submitted!</h4>
                    <p className="text-gray-600">We'll contact you shortly to confirm your viewing appointment.</p>
                    <Button variant="secondary" className="mt-4" onClick={() => setViewingSuccess(false)}>
                      Request Another Viewing
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleViewingSubmit} className="space-y-4" noValidate>
                    <Input
                      label="Full Name"
                      name="fullName"
                      value={viewingRequest.fullName}
                      onChange={(e) => setViewingRequest(prev => ({ ...prev, fullName: e.target.value }))}
                      error={viewingErrors.fullName}
                      required
                      placeholder="Name"
                    />
                    <Input
                      label="Phone Number"
                      type="tel"
                      name="phone"
                      value={viewingRequest.phone}
                      onChange={(e) => setViewingRequest(prev => ({ ...prev, phone: e.target.value }))}
                      error={viewingErrors.phone}
                      required
                      placeholder="+254 7XX XXX XXX"
                    />
                    <Input
                      label="Email (Optional)"
                      type="email"
                      name="email"
                      value={viewingRequest.email}
                      onChange={(e) => setViewingRequest(prev => ({ ...prev, email: e.target.value }))}
                      error={viewingErrors.email}
                      placeholder="Email"
                    />
                    <div>
                      <label htmlFor="preferredDate" className="label">Preferred Date</label>
                      <input
                        id="preferredDate"
                        type="date"
                        name="preferredDate"
                        value={viewingRequest.preferredDate}
                        onChange={(e) => setViewingRequest(prev => ({ ...prev, preferredDate: e.target.value }))}
                        min={new Date().toISOString().split('T')[0]}
                        className={`input ${viewingErrors.preferredDate ? 'border-red-500' : ''}`}
                        required
                      />
                      {viewingErrors.preferredDate && (
                        <p className="mt-1.5 text-sm text-red-600">{viewingErrors.preferredDate}</p>
                      )}
                    </div>
                    <Input
                      label="Preferred Time (Optional)"
                      type="time"
                      name="preferredTime"
                      value={viewingRequest.preferredTime}
                      onChange={(e) => setViewingRequest(prev => ({ ...prev, preferredTime: e.target.value }))}
                      placeholder="10:00"
                    />
                    <div>
                      <label htmlFor="message" className="label">Additional Message</label>
                      <textarea
                        id="message"
                        name="message"
                        value={viewingRequest.message}
                        onChange={(e) => setViewingRequest(prev => ({ ...prev, message: e.target.value }))}
                        rows={3}
                        className="input resize-none"
                        placeholder="Any specific questions or requirements..."
                      />
                    </div>
                    {viewingErrors.form && (
                      <p className="text-sm text-red-600" role="alert">{viewingErrors.form}</p>
                    )}
                    <Button type="submit" variant="primary" fullWidth loading={submitting}>
                      Submit Viewing Request
                    </Button>
                  </form>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Details</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Reference Number</dt>
                  <dd className="font-medium text-gray-900">{property.referenceNumber}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Category</dt>
                  <dd className="font-medium text-gray-900">{property.category?.name || 'N/A'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Location</dt>
                  <dd className="font-medium text-gray-900">{property.location}, {property.town}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Bedrooms</dt>
                  <dd className="font-medium text-gray-900">{property.bedrooms}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Bathrooms</dt>
                  <dd className="font-medium text-gray-900">{property.bathrooms}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Water Supply</dt>
                  <dd className="font-medium text-gray-900 capitalize">{property.waterAvailability.replace('_', ' ')}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Electricity</dt>
                  <dd className="font-medium text-gray-900 capitalize">{property.electricityAvailability.replace('_', ' ')}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Status</dt>
                  <dd className="font-medium text-gray-900">
                    <Badge variant={statusVariant}>{property.status}</Badge>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Date Posted</dt>
                  <dd className="font-medium text-gray-900">{new Date(property.postedDate).toLocaleDateString()}</dd>
                </div>
              </dl>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;