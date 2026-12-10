import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import SearchBar from '../components/SearchBar';
import CategoryChips from '../components/CategoryChips';
import PropertySection from '../components/PropertySection';
import { propertyAPI, categoryAPI } from '../services/api';

const SKELETON_COUNT = 5;

const Home = () => {
  const [categorySlug, setCategorySlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Section data
  const [popularNdagani, setPopularNdagani] = useState([]);
  const [nearChukaUni, setNearChukaUni] = useState([]);
  const [affordableBedsitters, setAffordableBedsitters] = useState([]);
  const [singleRoomsChuka, setSingleRoomsChuka] = useState([]);
  const [newlyAdded, setNewlyAdded] = useState([]);
  const [oneBedroomApartments, setOneBedroomApartments] = useState([]);

  // Loading states for each section
  const [sectionLoading, setSectionLoading] = useState({
    popularNdagani: true,
    nearChukaUni: true,
    affordableBedsitters: true,
    singleRoomsChuka: true,
    newlyAdded: true,
    oneBedroomApartments: true,
  });

  const fetchAllSections = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const results = await Promise.allSettled([
        // Popular Houses in Ndagani - sort by views_count
        propertyAPI.getAll({
          location: 'Ndagani',
          status: 'AVAILABLE',
          sortBy: 'views_count',
          sortOrder: 'DESC',
          limit: 10,
        }),
        // Houses near Chuka University
        propertyAPI.getAll({
          location: 'Chuka University',
          status: 'AVAILABLE',
          sortBy: 'created_at',
          sortOrder: 'DESC',
          limit: 10,
        }),
        // Affordable Bedsitters - category bedsitters, sort by price ASC
        propertyAPI.getAll({
          categorySlug: 'bedsitters',
          status: 'AVAILABLE',
          sortBy: 'monthly_rent',
          sortOrder: 'ASC',
          limit: 10,
        }),
        // Single Rooms in Chuka
        propertyAPI.getAll({
          categorySlug: 'single-rooms',
          location: 'Chuka',
          status: 'AVAILABLE',
          sortBy: 'monthly_rent',
          sortOrder: 'ASC',
          limit: 10,
        }),
        // Newly Added Houses
        propertyAPI.getAll({
          status: 'AVAILABLE',
          sortBy: 'created_at',
          sortOrder: 'DESC',
          limit: 10,
        }),
        // One Bedroom Apartments
        propertyAPI.getAll({
          categorySlug: 'one-bedroom',
          status: 'AVAILABLE',
          sortBy: 'created_at',
          sortOrder: 'DESC',
          limit: 10,
        }),
      ]);

      // Extract data from results
      const [
        popularNdaganiRes,
        nearChukaUniRes,
        affordableBedsittersRes,
        singleRoomsChukaRes,
        newlyAddedRes,
        oneBedroomApartmentsRes,
      ] = results;

      if (popularNdaganiRes.status === 'fulfilled') {
        setPopularNdagani(popularNdaganiRes.value.data.data.properties || []);
      }
      if (nearChukaUniRes.status === 'fulfilled') {
        setNearChukaUni(nearChukaUniRes.value.data.data.properties || []);
      }
      if (affordableBedsittersRes.status === 'fulfilled') {
        setAffordableBedsitters(affordableBedsittersRes.value.data.data.properties || []);
      }
      if (singleRoomsChukaRes.status === 'fulfilled') {
        setSingleRoomsChuka(singleRoomsChukaRes.value.data.data.properties || []);
      }
      if (newlyAddedRes.status === 'fulfilled') {
        setNewlyAdded(newlyAddedRes.value.data.data.properties || []);
      }
      if (oneBedroomApartmentsRes.status === 'fulfilled') {
        setOneBedroomApartments(oneBedroomApartmentsRes.value.data.data.properties || []);
      }

      // Update loading states
      setSectionLoading({
        popularNdagani: false,
        nearChukaUni: false,
        affordableBedsitters: false,
        singleRoomsChuka: false,
        newlyAdded: false,
        oneBedroomApartments: false,
      });
    } catch (err) {
      setError(err.message || 'Failed to load properties. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllSections();
  }, [fetchAllSections]);

  const handleCategorySelect = (slug) => {
    setCategorySlug(slug);
  };

  const handleRetry = () => {
    fetchAllSections();
  };

  // Combine all section loading states
  const anyLoading = Object.values(sectionLoading).some(Boolean);

  if (error && !popularNdagani.length && !nearChukaUni.length && !newlyAdded.length) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 pt-16 pb-24 lg:pt-20">
          <div className="text-center max-w-md">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-primary-900 mb-2">Something went wrong</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 bg-primary-900 hover:bg-primary-800 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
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
          {/* Search Bar */}
          <section className="mb-6" aria-labelledby="search-heading">
            <h2 id="search-heading" className="sr-only">Search Properties</h2>
            <SearchBar />
          </section>

          {/* Category Chips */}
          <section className="mb-6" aria-label="Property categories">
            <CategoryChips activeSlug={categorySlug} onSelect={handleCategorySelect} />
          </section>

          {/* Property Sections */}
          <div className="space-y-8">
            {/* Popular Houses in Ndagani */}
            <PropertySection
              title="Popular Houses in Ndagani"
              subtitle="Most viewed properties in Ndagani"
              properties={popularNdagani}
              location="Ndagani"
              loading={sectionLoading.popularNdagani || loading}
              emptyMessage="No popular houses in Ndagani yet"
            />

            {/* Houses near Chuka University */}
            <PropertySection
              title="Houses near Chuka University"
              subtitle="Convenient locations for students and staff"
              properties={nearChukaUni}
              location="Chuka University"
              loading={sectionLoading.nearChukaUni || loading}
              emptyMessage="No houses near Chuka University yet"
            />

            {/* Affordable Bedsitters */}
            <PropertySection
              title="Affordable Bedsitters"
              subtitle="Budget-friendly options for students"
              properties={affordableBedsitters}
              categorySlug="bedsitters"
              loading={sectionLoading.affordableBedsitters || loading}
              emptyMessage="No affordable bedsitters available"
            />

            {/* Single Rooms in Chuka */}
            <PropertySection
              title="Single Rooms in Chuka"
              subtitle="Private rooms at great prices"
              properties={singleRoomsChuka}
              categorySlug="single-rooms"
              location="Chuka"
              loading={sectionLoading.singleRoomsChuka || loading}
              emptyMessage="No single rooms in Chuka yet"
            />

            {/* Newly Added Houses */}
            <PropertySection
              title="Newly Added Houses"
              subtitle="Fresh listings just added"
              properties={newlyAdded}
              loading={sectionLoading.newlyAdded || loading}
              emptyMessage="No new properties at the moment"
            />

            {/* One Bedroom Apartments */}
            <PropertySection
              title="One Bedroom Apartments"
              subtitle="Spacious living for professionals"
              properties={oneBedroomApartments}
              categorySlug="one-bedroom"
              loading={sectionLoading.oneBedroomApartments || loading}
              emptyMessage="No one bedroom apartments available"
            />
          </div>

          {/* View All Properties CTA */}
          <div className="mt-10 text-center">
            <a
              href="/properties"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-900 hover:bg-primary-800 text-white font-semibold rounded-xl transition-colors"
            >
              View All Properties
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Home;