import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AlertCircle, RefreshCw, Loader2, ChevronRight, Sparkles, MapPin, Home as HomeIcon, Bed, Layout, Building2, TrendingUp, Clock, Star } from 'lucide-react';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import SearchBar from '../components/SearchBar';
import CategoryChips from '../components/CategoryChips';
import PropertySection from '../components/PropertySection';
import PropertyCardHorizontal from '../components/PropertyCardHorizontal';
import { propertyAPI } from '../services/api';

const SECTION_CONFIG = [
  {
    key: 'popularNdagani',
    title: 'Popular in Ndagani',
    subtitle: 'Most viewed this week',
    icon: TrendingUp,
    iconColor: 'text-amber-500',
    bgColor: 'bg-amber-50',
    fetchParams: { location: 'Ndagani', status: 'AVAILABLE', sortBy: 'views_count', sortOrder: 'DESC', limit: 12 },
    linkParams: { location: 'Ndagani' },
    priority: 1,
  },
  {
    key: 'nearChukaUni',
    title: 'Near Chuka University',
    subtitle: 'Walking distance to campus',
    icon: MapPin,
    iconColor: 'text-blue-500',
    bgColor: 'bg-blue-50',
    fetchParams: { location: 'Chuka University', status: 'AVAILABLE', sortBy: 'created_at', sortOrder: 'DESC', limit: 12 },
    linkParams: { location: 'Chuka University' },
    priority: 2,
  },
  {
    key: 'affordableBedsitters',
    title: 'Affordable Bedsitters',
    subtitle: 'Budget-friendly from KSh 3,000',
    icon: Bed,
    iconColor: 'text-green-500',
    bgColor: 'bg-green-50',
    fetchParams: { categorySlug: 'bedsitters', status: 'AVAILABLE', sortBy: 'monthly_rent', sortOrder: 'ASC', limit: 12 },
    linkParams: { category: 'bedsitters' },
    priority: 3,
  },
  {
    key: 'singleRoomsChuka',
    title: 'Single Rooms in Chuka',
    subtitle: 'Private & secure',
    icon: HomeIcon,
    iconColor: 'text-purple-500',
    bgColor: 'bg-purple-50',
    fetchParams: { categorySlug: 'single-rooms', location: 'Chuka', status: 'AVAILABLE', sortBy: 'monthly_rent', sortOrder: 'ASC', limit: 12 },
    linkParams: { category: 'single-rooms', location: 'Chuka' },
    priority: 4,
  },
  {
    key: 'newlyAdded',
    title: 'Newly Listed',
    subtitle: 'Fresh today',
    icon: Sparkles,
    iconColor: 'text-pink-500',
    bgColor: 'bg-pink-50',
    fetchParams: { status: 'AVAILABLE', sortBy: 'created_at', sortOrder: 'DESC', limit: 12 },
    linkParams: { sortBy: 'created_at', sortOrder: 'DESC' },
    priority: 5,
  },
  {
    key: 'oneBedroomApartments',
    title: '1-Bedroom Apartments',
    subtitle: 'Spacious living for professionals',
    icon: Layout,
    iconColor: 'text-indigo-500',
    bgColor: 'bg-indigo-50',
    fetchParams: { categorySlug: 'one-bedroom', status: 'AVAILABLE', sortBy: 'created_at', sortOrder: 'DESC', limit: 12 },
    linkParams: { category: 'one-bedroom' },
    priority: 6,
  },
];

const Home = () => {
  const [categorySlug, setCategorySlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [error, setError] = useState(null);
  const [sectionsData, setSectionsData] = useState({});
  const [sectionLoading, setSectionLoading] = useState({});
  const [seenPropertyIds, setSeenPropertyIds] = useState(new Set());
  const scrollContainerRefs = useRef({});

  const deduplicateProperties = useCallback((newProperties, sectionKey) => {
    const uniqueProps = newProperties.filter(p => !seenPropertyIds.current.has(p.id));
    const newIds = uniqueProps.map(p => p.id);
    if (newIds.length > 0) {
      setSeenPropertyIds(prev => new Set([...prev, ...newIds]));
    }
    return uniqueProps;
  }, [seenPropertyIds]);

  const fetchSection = useCallback(async (config) => {
    setSectionLoading(prev => ({ ...prev, [config.key]: true }));
    try {
      const response = await propertyAPI.getAll(config.fetchParams);
      const properties = response.data.data.properties || [];
      const deduplicated = deduplicateProperties(properties, config.key);
      setSectionsData(prev => ({ ...prev, [config.key]: deduplicated }));
    } catch (err) {
      console.error(`Failed to load ${config.key}:`, err);
      setSectionsData(prev => ({ ...prev, [config.key]: [] }));
    } finally {
      setSectionLoading(prev => ({ ...prev, [config.key]: false }));
      if (initialLoad) {
        setInitialLoad(false);
        setLoading(false);
      }
    }
  }, [deduplicateProperties, initialLoad]);

  const fetchAllSections = useCallback(async () => {
    setSeenPropertyIds(new Set());
    setSectionsData({});
    setLoading(true);
    setInitialLoad(true);
    setError(null);

    const sortedConfigs = [...SECTION_CONFIG].sort((a, b) => a.priority - b.priority);

    for (const config of sortedConfigs) {
      await fetchSection(config);
    }
  }, [fetchSection]);

  const handleRetry = useCallback(() => {
    fetchAllSections();
  }, [fetchAllSections]);

  const handleCategorySelect = useCallback((slug) => {
    setCategorySlug(slug);
  }, []);

  const handleScroll = useCallback((sectionKey, direction) => {
    const container = scrollContainerRefs.current[sectionKey];
    if (container) {
      container.scrollBy({ left: direction === 'left' ? -320 : 320, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    fetchAllSections();
  }, [fetchAllSections]);

  const anySectionLoading = useMemo(
    () => Object.values(sectionLoading).some(Boolean) || loading,
    [sectionLoading, loading]
  );

  const hasAnyProperties = useMemo(
    () => Object.values(sectionsData).some(arr => arr && arr.length > 0),
    [sectionsData]
  );

  if (error && !hasAnyProperties) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 pt-16 pb-24 lg:pt-20">
          <div className="text-center max-w-md animate-fade-in">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
              <AlertCircle className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-primary-900 mb-2">Unable to load properties</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 bg-primary-900 hover:bg-primary-800 text-white font-semibold py-3 px-6 rounded-xl transition-colors shadow-sm"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Try Again
            </button>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <main className="flex-1 pt-14 lg:pt-16 pb-24 lg:pb-0 overflow-x-hidden">
        <div className="container mx-auto px-4">
          {/* Hero Search Section */}
          <section className="mb-8 animate-slide-up" aria-labelledby="search-heading">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-6">
                <h1 className="text-2xl sm:text-3xl font-bold text-primary-900 tracking-tight">
                  Find Your Perfect Home
                </h1>
                <p className="mt-2 text-gray-600 max-w-xl mx-auto">
                  Verified vacant rentals around Chuka University & Ndagani. 
                  Your next home is just a search away.
                </p>
              </div>
              <SearchBar />
            </div>
          </section>

          {/* Category Chips */}
          <section className="mb-6 animate-slide-up" style={{ animationDelay: '100ms' }} aria-label="Property categories">
            <CategoryChips activeSlug={categorySlug} onSelect={handleCategorySelect} />
          </section>

          {/* Property Sections */}
          <div className="space-y-10" role="list" aria-label="Property collections">
            {SECTION_CONFIG.map((config, index) => {
              const properties = sectionsData[config.key] || [];
              const isLoading = sectionLoading[config.key] || (initialLoad && index < 2);
              const isEmpty = !isLoading && (!properties || properties.length === 0);
              const Icon = config.icon;

              return (
                <PropertySection
                  key={config.key}
                  ref={el => { scrollContainerRefs.current[config.key] = el?.scrollContainer; }}
                  title={config.title}
                  subtitle={config.subtitle}
                  icon={<Icon className={`w-5 h-5 ${config.iconColor}`} aria-hidden="true" />}
                  iconBg={config.bgColor}
                  properties={properties}
                  linkParams={config.linkParams}
                  loading={isLoading}
                  emptyMessage={`No ${config.title.toLowerCase()} available right now`}
                  onScroll={handleScroll}
                  sectionKey={config.key}
                  index={index}
                />
              );
            })}
          </div>

          {/* View All CTA */}
          <div className="mt-12 text-center animate-fade-in" style={{ animationDelay: '300ms' }}>
            <a
              href="/properties"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary-900 hover:bg-primary-800 text-white font-semibold rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Explore All Properties
              <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
            <p className="mt-4 text-sm text-gray-500">
              {Object.values(sectionsData).flat().length}+ verified listings across Chuka & Ndagani
            </p>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Home;