import { Link } from 'react-router-dom';
import { Heart, Building2, Trash2, ArrowRight } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import { useFavorites } from '../context/FavoritesContext';

const Saved = () => {
  const { favorites, clearFavorites } = useFavorites();

  return (
    <div className="py-8 sm:py-12">
      <div className="container mx-auto">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1 text-sm font-medium text-accent-700">
              <Heart className="h-4 w-4" aria-hidden="true" />
              Saved for later
            </div>
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Saved Properties</h1>
            <p className="mt-1 text-gray-600">
              {favorites.length} {favorites.length === 1 ? 'property' : 'properties'} saved on this device.
            </p>
          </div>
          {favorites.length > 0 && (
            <button
              type="button"
              onClick={clearFavorites}
              className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-red-600 sm:self-auto"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear all
            </button>
          )}
        </div>

        {favorites.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="list">
            {favorites.map((property) => (
              <div key={property.id} role="listitem">
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 py-20 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-gray-300 shadow-sm">
              <Heart className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">No saved properties yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-gray-600">
              Tap the heart on any property to save it here and compare your favourites later.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/properties" className="btn-primary">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Browse Houses
              </Link>
              <Link to="/" className="btn-secondary">
                Back Home
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Saved;
