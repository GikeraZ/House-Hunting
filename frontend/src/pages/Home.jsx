import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Home as HomeIcon, Shield, Search, Zap, Users, Building2, ChevronRight, Clock } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PropertyCard from '../components/PropertyCard';
import CategoryCard from '../components/CategoryCard';
import SearchForm from '../components/SearchForm';
import { propertyAPI, categoryAPI, settingsAPI } from '../services/api';
import { useState, useEffect } from 'react';

const Home = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProperties: 0,
    availableProperties: 0,
    bookedProperties: 0,
    occupiedProperties: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, categoriesRes, settingsRes, statsRes] = await Promise.all([
          propertyAPI.getFeatured(6),
          categoryAPI.getAll(),
          settingsAPI.getPublic(),
          propertyAPI.getStats(),
        ]);

        const featured = featuredRes.data.data.properties || [];
        let propertiesToShow = featured;
        if (propertiesToShow.length === 0) {
          const availableRes = await propertyAPI.getAll({ limit: 6, sortBy: 'created_at', sortOrder: 'DESC' });
          propertiesToShow = availableRes.data.data.properties || [];
        }

        setFeaturedProperties(propertiesToShow);
        setCategories(categoriesRes.data.data.categories);
        setSettings(settingsRes.data.data.settings);

        const propertyStats = statsRes.data.data.stats;
        setStats({
          totalProperties: propertyStats.total,
          availableProperties: propertyStats.available,
          bookedProperties: propertyStats.booked,
          occupiedProperties: propertyStats.occupied,
        });
      } catch (error) {
        console.error('Failed to fetch home data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const features = [
    {
      icon: Search,
      title: 'Advanced Search',
      description: 'Find properties by location, price, type, and amenities with our powerful search filters.',
    },
    {
      icon: Shield,
      title: 'Verified Listings',
      description: 'All properties are verified by our team to ensure accurate information and genuine listings.',
    },
    {
      icon: Zap,
      title: 'Instant Alerts',
      description: 'Get notified instantly when new properties matching your criteria become available.',
    },
    {
      icon: Users,
      title: 'Direct Contact',
      description: 'Connect directly with property owners via WhatsApp or phone for faster communication.',
    },
    {
      icon: HomeIcon,
      title: 'Easy Viewing',
      description: 'Schedule property viewings online with just a few clicks at your preferred time.',
    },
    {
      icon: Building2,
      title: 'Wide Coverage',
      description: 'Browse properties across Nairobi and major towns in Kenya with detailed location info.',
    },
  ];

  const categoriesToShow = [
    'bedsitters',
    'single-rooms',
    'one-bedroom',
    'two-bedroom',
    'three-bedroom',
  ].map(slug => categories.find(c => c.slug === slug)).filter(Boolean);

  return (
    <>
      <section className="relative min-h-[78vh] flex items-center" aria-labelledby="hero-heading">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80')] bg-cover bg-center opacity-15" aria-hidden="true" />
        
        <div className="relative container mx-auto py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl animate-fade-in">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium text-primary-100">
              Verified rentals around Chuka University & Ndagani
            </span>
            <h1 id="hero-heading" className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-5 text-balance leading-tight">
              Find Your Perfect Home Today
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-primary-100 mb-8 max-w-2xl leading-relaxed">
              Discover affordable and comfortable rental houses around your preferred location. 
              Your next home is just a search away.
            </p>
            
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-2xl">
              <SearchForm variant="hero" />
            </div>
            
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm sm:text-base text-primary-200">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-accent-400 flex-shrink-0" aria-hidden="true" />
                <span>No registration required to browse</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-accent-400 flex-shrink-0" aria-hidden="true" />
                <span>Verified property listings</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-accent-400 flex-shrink-0" aria-hidden="true" />
                <span>Direct WhatsApp contact</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50" aria-labelledby="stats-heading">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6" role="list" aria-label="Platform statistics">
            {[
              { label: 'Total Properties', value: stats.totalProperties.toLocaleString(), icon: HomeIcon },
              { label: 'Available Now', value: stats.availableProperties.toLocaleString(), icon: CheckCircle },
              { label: 'Booked', value: stats.bookedProperties.toLocaleString(), icon: Clock },
              { label: 'Occupied', value: stats.occupiedProperties.toLocaleString(), icon: Shield },
            ].map((stat, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center" role="listitem">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary-600">
                  <stat.icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stat.value}+</p>
                <p className="text-gray-600 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="featured-heading">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <h2 id="featured-heading" className="text-3xl font-bold text-gray-900">Featured Properties</h2>
              <p className="text-gray-600 mt-1">Handpicked properties just for you</p>
            </div>
            <Link
              to="/properties"
              className="btn-secondary flex items-center gap-2"
            >
              View All
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" aria-busy="true">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-[4/3] bg-gray-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-8 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProperties.length > 0 ? (
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" role="list">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <HomeIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No featured properties yet</h3>
              <p className="text-gray-600 mb-6">Check back soon for new listings</p>
              <Link to="/properties" className="btn-primary">Browse All Properties</Link>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-gray-50" aria-labelledby="categories-heading">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 id="categories-heading" className="text-3xl font-bold text-gray-900">Browse by Category</h2>
            <p className="text-gray-600 mt-2 max-w-2xl mx-auto">Explore properties by type to find exactly what you're looking for</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categoriesToShow.map((category) => (
              <CategoryCard key={category.id} category={category} propertyCount={category.propertyCount} />
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link to="/categories" className="btn-outline">
              View All Categories
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="features-heading">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 id="features-heading" className="text-3xl font-bold text-gray-900">Why Choose HomeHunt Kenya?</h2>
            <p className="text-gray-600 mt-2 max-w-2xl mx-auto">We make house hunting simple, safe, and efficient for everyone</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="p-6 h-full">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600 mb-4">
                  <feature.icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary-900" aria-labelledby="cta-heading">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 id="cta-heading" className="text-3xl sm:text-4xl font-bold text-white mb-4">Looking for a place to call home?</h2>
            <p className="text-primary-200 text-lg mb-8">
              Start your search today and find the perfect rental property that matches your needs and budget.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/properties" className="btn-accent text-lg px-8 py-4">
                Explore Available Houses
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn-secondary text-lg px-8 py-4 border-white/20 text-white hover:bg-white/10">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;