import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Building2, ArrowRight, Loader2, Compass } from 'lucide-react';
import { propertyAPI } from '../services/api';

const fallbackAreas = [
  { name: 'Ndagani', description: 'Student-friendly bedsitters and single rooms near Chuka University.' },
  { name: 'Chuka Town', description: 'Convenient town living close to shops, transport and campus.' },
  { name: 'Kiereni', description: 'Quiet residential area with affordable family homes.' },
  { name: 'Kangaru', description: 'Growing neighbourhood with modern apartments and hostels.' },
  { name: 'Magumoni', description: 'Peaceful surroundings within easy reach of town.' },
  { name: 'Mitheru', description: 'Spacious rentals ideal for staff and small families.' },
];

const Locations = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await propertyAPI.getAll({ limit: 50, sortBy: 'created_at', sortOrder: 'DESC' });
        setProperties(response.data.data.properties || []);
      } catch (error) {
        console.error('Failed to fetch locations:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  const areas = useMemo(() => {
    const map = new Map();
    properties.forEach((property) => {
      const town = (property.town || property.location || '').trim();
      if (!town) return;
      const key = town.toLowerCase();
      if (!map.has(key)) {
        map.set(key, { name: town, count: 0, sample: property.location });
      }
      map.get(key).count += 1;
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [properties]);

  return (
    <div className="py-8 sm:py-12">
      <div className="container mx-auto">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700">
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore neighbourhoods
          </div>
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Popular Locations</h1>
          <p className="mt-2 text-lg text-gray-600">
            Find rental homes in the areas around Chuka University and Ndagani that suit your
            budget and lifestyle.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 xs:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card animate-pulse p-6">
                <div className="mb-4 h-12 w-12 rounded-xl bg-gray-200" />
                <div className="mb-2 h-5 w-2/3 rounded bg-gray-200" />
                <div className="h-4 w-1/2 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : areas.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 xs:grid-cols-2 lg:grid-cols-3" role="list">
            {areas.map((area) => (
              <Link
                key={area.name}
                to={`/properties?location=${encodeURIComponent(area.name)}`}
                className="card group flex items-center gap-4 p-5 sm:p-6"
                role="listitem"
                aria-label={`View ${area.count} properties in ${area.name}`}
              >
                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-colors group-hover:bg-accent-50 group-hover:text-accent-700">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold text-gray-900">{area.name}</span>
                  <span className="block text-sm text-gray-500">
                    {area.count} {area.count === 1 ? 'property' : 'properties'} available
                  </span>
                  {area.sample && area.sample.toLowerCase() !== area.name.toLowerCase() && (
                    <span className="mt-1 block truncate text-xs text-gray-400">
                      e.g. {area.sample}
                    </span>
                  )}
                </span>
                <ArrowRight
                  className="h-5 w-5 flex-shrink-0 text-gray-300 transition-transform group-hover:translate-x-1 group-hover:text-accent-600"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xs:grid-cols-2 lg:grid-cols-3" role="list">
            {fallbackAreas.map((area) => (
              <Link
                key={area.name}
                to={`/properties?location=${encodeURIComponent(area.name)}`}
                className="card group flex items-start gap-4 p-5 sm:p-6"
                role="listitem"
                aria-label={`Browse properties in ${area.name}`}
              >
                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-colors group-hover:bg-accent-50 group-hover:text-accent-700">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold text-gray-900">{area.name}</span>
                  <span className="mt-1 block text-sm text-gray-500">{area.description}</span>
                </span>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/properties" className="btn-primary">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            Browse All Houses
          </Link>
          <Link to="/categories" className="btn-secondary">
            View Categories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading && (
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-400">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading locations...
          </p>
        )}
      </div>
    </div>
  );
};

export default Locations;
