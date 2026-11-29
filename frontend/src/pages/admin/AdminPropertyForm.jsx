import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Loader2, X, Plus, Image, Trash2, Save, Home, Building2 } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Badge from '../../components/Badge';
import { propertyAPI, categoryAPI, uploadAPI } from '../../services/api';

const AdminPropertyForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [propertySlug, setPropertySlug] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    monthlyRent: '',
    location: '',
    town: '',
    estate: '',
    landmark: '',
    bedrooms: 0,
    bathrooms: 0,
    amenities: [],
    waterAvailability: 'constant',
    electricityAvailability: 'constant',
    securityInfo: '',
    status: 'AVAILABLE',
    contactPhone: '',
    contactWhatsApp: '',
    latitude: '',
    longitude: '',
    isFeatured: false,
  });

  const waterOptions = [
    { value: 'constant', label: 'Constant Supply' },
    { value: 'scheduled', label: 'Scheduled Supply' },
    { value: 'borehole', label: 'Borehole' },
    { value: 'none', label: 'None' },
  ];

  const electricityOptions = [
    { value: 'constant', label: 'Constant Supply' },
    { value: 'backup_generator', label: 'Backup Generator' },
    { value: 'solar', label: 'Solar Power' },
    { value: 'none', label: 'None' },
  ];

  const statusOptions = [
    { value: 'AVAILABLE', label: 'Available' },
    { value: 'BOOKED', label: 'Booked' },
    { value: 'OCCUPIED', label: 'Occupied' },
  ];

  const commonAmenities = [
    'Parking', 'Backup Generator', 'Borehole Water', '24/7 Security',
    'Balcony', 'Built-in Wardrobes', 'Modern Kitchen', 'En-suite Master',
    'Lift Access', 'Solar Water Heating', 'Garden', 'Servant Quarters',
    'Walk-in Closets', 'Dining Area', 'Security System', 'Kitchenette',
    'Tiled Floors', 'Shared Laundry', 'Water Tank', 'Children Play Area',
    'Fully Furnished', 'High-speed Internet', 'Gym', 'Swimming Pool',
    'Conference Rooms', 'Restaurant', 'Concierge', 'City Views',
    'Allocated Parking', 'Open Plan Living', 'Electricity',
    'Shared Kitchen', 'Shared Bathroom', 'Near Public Transport',
    'Private Bathroom', 'Utilities Included', 'Weekly Cleaning',
    '3-Phase Power', 'Water Connection', 'Large Display Windows',
    'Washrooms', 'Storage Area', 'High Foot Traffic', 'Ground Floor',
    'Parking Nearby',
  ];

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryAPI.getAll(true);
        setCategories(response.data.data.categories);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (isEditing) {
      const fetchProperty = async () => {
        try {
          const response = await propertyAPI.getById(id);
          const property = response.data.data.property;

          setPropertySlug(property.slug || '');
          setFormData({
            title: property.title,
            description: property.description,
            categoryId: property.categoryId,
            monthlyRent: property.monthlyRent,
            location: property.location,
            town: property.town,
            estate: property.estate || '',
            landmark: property.landmark || '',
            bedrooms: property.bedrooms,
            bathrooms: property.bathrooms,
            amenities: property.amenities ? JSON.parse(property.amenities) : [],
            waterAvailability: property.waterAvailability,
            electricityAvailability: property.electricityAvailability,
            securityInfo: property.securityInfo || '',
            status: property.status,
            contactPhone: property.contactPhone || '',
            contactWhatsApp: property.contactWhatsApp || '',
            latitude: property.latitude || '',
            longitude: property.longitude || '',
            isFeatured: property.isFeatured,
          });
          
          setImages(property.images?.map(img => ({
            id: img.id,
            url: img.imageUrl,
            altText: img.altText,
            isPrimary: img.isPrimary,
            displayOrder: img.displayOrder,
            publicId: img.cloudinaryPublicId,
          })) || []);
        } catch (error) {
          console.error('Failed to fetch property:', error);
          alert('Failed to load property. Redirecting...');
          navigate('/admin/properties');
        } finally {
          setLoading(false);
        }
      };
      fetchProperty();
    }
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let nextValue = value;

    if (type === 'checkbox') {
      nextValue = checked;
    } else if (type === 'number') {
      if (name === 'monthlyRent' || name === 'latitude' || name === 'longitude') {
        nextValue = value === '' ? '' : parseFloat(value);
      } else {
        nextValue = parseInt(value, 10);
        if (Number.isNaN(nextValue)) nextValue = 0;
      }
    }

    setFormData(prev => ({ ...prev, [name]: nextValue }));
  };

  const handleAmenityChange = (amenity, checked) => {
    setFormData(prev => ({
      ...prev,
      amenities: checked
        ? [...prev.amenities, amenity]
        : prev.amenities.filter(a => a !== amenity),
    }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    if (images.length + files.length > 10) {
      alert('You can upload a maximum of 10 images.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const response = await uploadAPI.images(files);
      const uploadedImages = response.data.data.images;

      setImages(prev => {
        const startIndex = prev.length;
        return [
          ...prev,
          ...uploadedImages.map((image, index) => ({
            id: `new-${Date.now()}-${index}`,
            url: image.url,
            altText: image.altText || files[index]?.name || '',
            isPrimary: startIndex + index === 0,
            displayOrder: startIndex + index,
            publicId: image.publicId,
          })),
        ];
      });
    } catch (error) {
      console.error('Image upload failed:', error);
      alert(error.response?.data?.message || 'Failed to upload images. Please try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (imageId) => {
    setImages(prev => prev.filter(img => img.id !== imageId));
  };

  const setPrimaryImage = (imageId) => {
    setImages(prev => prev.map(img => ({
      ...img,
      isPrimary: img.id === imageId,
    })));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.categoryId) newErrors.categoryId = 'Category is required';
    if (!formData.monthlyRent || parseFloat(formData.monthlyRent) <= 0) newErrors.monthlyRent = 'Valid price is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.town.trim()) newErrors.town = 'Town is required';
    if (formData.bedrooms < 0) newErrors.bedrooms = 'Bedrooms must be 0 or more';
    if (formData.bathrooms < 0) newErrors.bathrooms = 'Bathrooms must be 0 or more';
    if (images.length === 0) newErrors.images = 'At least one image is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSaving(true);
    try {
      const propertyData = {
        ...formData,
        monthlyRent: parseFloat(formData.monthlyRent),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        amenities: formData.amenities,
        latitude: formData.latitude === '' ? null : formData.latitude,
        longitude: formData.longitude === '' ? null : formData.longitude,
        images: images.map((img, index) => ({
          ...(typeof img.id === 'number' ? { id: img.id } : {}),
          url: img.url,
          altText: img.altText,
          isPrimary: img.isPrimary,
          displayOrder: index,
          publicId: img.publicId,
        })),
      };

      if (isEditing) {
        await propertyAPI.update(id, propertyData);
      } else {
        await propertyAPI.create(propertyData);
      }
      
      navigate('/admin/properties');
    } catch (error) {
      console.error('Failed to save property:', error);
      alert(error.response?.data?.message || 'Failed to save property. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Property' : 'Add New Property'}
          </h1>
          <p className="text-gray-600">
            {isEditing ? 'Update property details' : 'Fill in the details to list a new property'}
          </p>
        </div>
        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/admin/properties')}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            <Save className="w-4 h-4" />
            {isEditing ? 'Update Property' : 'Create Property'}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Property Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                error={errors.title}
                required
                placeholder="e.g., Modern 2 Bedroom Apartment in Kilimani"
              />
              <div>
                <label className="label">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  className={`input resize-none ${errors.description ? 'border-red-500' : ''}`}
                  required
                  placeholder="Describe the property in detail..."
                />
                {errors.description && <p className="mt-1.5 text-sm text-red-600">{errors.description}</p>}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Select
                  label="Category"
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  options={categories.map(c => ({ value: c.id, label: c.name }))}
                  placeholder="Select category"
                  error={errors.categoryId}
                  required
                />
                <Input
                  label="Monthly Rent (KSh)"
                  type="number"
                  name="monthlyRent"
                  value={formData.monthlyRent}
                  onChange={handleChange}
                  error={errors.monthlyRent}
                  required
                  placeholder="50000"
                  min="0"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Location Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Location / Estate"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  error={errors.location}
                  required
                  placeholder="e.g., Kilimani"
                />
                <Input
                  label="Town"
                  name="town"
                  value={formData.town}
                  onChange={handleChange}
                  error={errors.town}
                  required
                  placeholder="e.g., Nairobi"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Estate (Optional)"
                  name="estate"
                  value={formData.estate}
                  onChange={handleChange}
                  placeholder="e.g., Kilimani Phase 2"
                />
                <Input
                  label="Nearby Landmark (Optional)"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleChange}
                  placeholder="e.g., Near Yaya Centre"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Latitude (Optional)"
                  type="number"
                  step="any"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  placeholder="-1.2896"
                />
                <Input
                  label="Longitude (Optional)"
                  type="number"
                  step="any"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  placeholder="36.7873"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Property Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Bedrooms"
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  error={errors.bedrooms}
                  required
                  min="0"
                  max="20"
                />
                <Input
                  label="Bathrooms"
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  error={errors.bathrooms}
                  required
                  min="0"
                  max="20"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Select
                  label="Water Availability"
                  name="waterAvailability"
                  value={formData.waterAvailability}
                  onChange={handleChange}
                  options={waterOptions}
                  required
                />
                <Select
                  label="Electricity Availability"
                  name="electricityAvailability"
                  value={formData.electricityAvailability}
                  onChange={handleChange}
                  options={electricityOptions}
                  required
                />
              </div>
              <div>
                <label className="label">Amenities</label>
                <div className="flex flex-wrap gap-2">
                  {commonAmenities.map(amenity => (
                    <label key={amenity} className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg text-sm cursor-pointer hover:bg-gray-100 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={(e) => handleAmenityChange(amenity, e.target.checked)}
                        className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                      />
                      {amenity}
                    </label>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-1">Select all that apply</p>
              </div>
              <div>
                <label className="label">Security Information</label>
                <textarea
                  name="securityInfo"
                  value={formData.securityInfo}
                  onChange={handleChange}
                  rows={3}
                  className="input resize-none"
                  placeholder="Describe security features (CCTV, guards, electric fence, etc.)"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Contact Phone"
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleChange}
                  placeholder="+254 7XX XXX XXX"
                />
                <Input
                  label="WhatsApp Number"
                  type="tel"
                  name="contactWhatsApp"
                  value={formData.contactWhatsApp}
                  onChange={handleChange}
                  placeholder="2547XXXXXXXXX"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="label">Property Images (Drag & drop or click to upload)</label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary-400 transition-colors relative">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={uploading}
                  />
                  <Image className="w-12 h-12 text-gray-400 mx-auto mb-3" aria-hidden="true" />
                  <p className="text-gray-600 mb-1">Drop images here or click to browse</p>
                  <p className="text-sm text-gray-500">PNG, JPG up to 5MB each. Max 10 images.</p>
                  {uploading && <div className="mt-3 flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Uploading...</div>}
                </div>
                {errors.images && <p className="mt-1.5 text-sm text-red-600">{errors.images}</p>}
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {images.map((image, index) => (
                    <div key={image.id} className="relative group">
                      <div className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                        <img src={image.url} alt={image.altText} className="w-full h-full object-cover" />
                        {image.isPrimary && (
                          <div className="absolute top-2 left-2 bg-primary-900 text-white text-xs px-2 py-0.5 rounded">
                            Primary
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <button
                          type="button"
                          onClick={() => setPrimaryImage(image.id)}
                          disabled={image.isPrimary}
                          className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                        >
                          {image.isPrimary ? 'Primary' : 'Set Primary'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(image.id)}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status & Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                label="Availability Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                options={statusOptions}
                required
              />
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isFeatured"
                  id="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                />
                <label htmlFor="isFeatured" className="text-sm font-medium text-gray-900 cursor-pointer">
                  Mark as Featured Property
                </label>
              </div>
              {isEditing && (
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-sm text-gray-500">Reference: {formData.title ? 'Will be generated' : 'N/A'}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/admin/properties" className="btn-secondary w-full justify-center">
                <Building2 className="w-4 h-4" />
                Back to Properties
              </Link>
              {isEditing && (
                <Link
                  to={`/property/${propertySlug}`}
                  target="_blank"
                  className="btn-outline w-full justify-center"
                >
                  <Home className="w-4 h-4" />
                  View on Website
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
};

export default AdminPropertyForm;