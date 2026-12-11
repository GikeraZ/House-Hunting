import { Link, useLocation } from 'react-router-dom';
import {
  Menu as MenuIcon,
  X,
  Home,
  Heart,
  Info,
  MapPin,
  Building2,
  Mail,
  Search,
  Navigation,
  Loader2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFavorites } from '../context/FavoritesContext';

const desktopLinks = [
  { path: '/', label: 'Explore', icon: Home, exact: true },
  { path: '/properties', label: 'Find Houses', icon: Building2, match: ['/properties', '/property/'] },
  { path: '/locations', label: 'Locations', icon: MapPin, match: ['/locations'] },
  { path: '/about', label: 'About', icon: Info, match: ['/about'] },
  { path: '/contact', label: 'Contact', icon: Mail, match: ['/contact'] },
];

const mobileMenuLinks = [
  { path: '/', label: 'Explore', icon: Home, exact: true },
  { path: '/properties', label: 'Find Houses', icon: Building2, match: ['/properties', '/property/'] },
  { path: '/locations', label: 'Locations', icon: MapPin, match: ['/locations'] },
  { path: '/saved', label: 'Saved Properties', icon: Heart, match: ['/saved'] },
  { path: '/about', label: 'About Us', icon: Info, match: ['/about'] },
  { path: '/contact', label: 'Contact Us', icon: Mail, match: ['/contact'] },
];

const isLinkActive = (item, pathname) =>
  item.exact
    ? pathname === item.path
    : (item.match || [item.path]).some(
        (prefix) => pathname === prefix || pathname.startsWith(prefix)
      );

const Logo = () => (
  <Link
    to="/"
    className="flex items-center gap-2 font-bold text-xl tracking-tight"
    aria-label="HomeHunt Kenya Home"
  >
    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-900 text-white">
      <svg
        className="h-5 w-5 text-accent-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12h6v10" />
      </svg>
    </span>
    <span className="text-primary-900">
      HomeHunt<span className="text-accent-600"> Kenya</span>
    </span>
  </Link>
);

const LocationButton = () => {
  const [locationText, setLocationText] = useState('Detect location');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const detectLocation = async () => {
    if (!navigator.geolocation) {
      setError(true);
      setLocationText('Location unavailable');
      return;
    }

    setLoading(true);
    setError(false);
    setLocationText('Detecting...');

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      // Reverse geocode would go here - for now show coordinates
      const { latitude, longitude } = position.coords;
      setLocationText(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      
      // In production, you'd call a reverse geocoding API here
      // For now, navigate to properties with location params
      window.location.href = `/properties?lat=${latitude}&lng=${longitude}`;
    } catch (err) {
      setError(true);
      setLocationText('Enable location access');
      setTimeout(() => setLocationText('Detect location'), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={detectLocation}
      disabled={loading}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      aria-label="Detect current location"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
      ) : error ? (
        <MapPin className="w-4 h-4 text-red-500" aria-hidden="true" />
      ) : (
        <Navigation className="w-4 h-4" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{locationText}</span>
    </button>
  );
};

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { count: favoritesCount } = useFavorites();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-md transition-all duration-300 ${
          scrolled ? 'shadow-soft' : ''
        } lg:h-16`}
      >
        <nav className="container mx-auto" aria-label="Main navigation">
          <div className="flex h-14 items-center justify-between lg:h-16">
            <Logo />

            <div className="hidden lg:flex items-center gap-1">
              {desktopLinks.map((item) => {
                const active = isLinkActive(item, location.pathname);
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-primary-50 text-primary-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-2">
              <LocationButton />

              <Link
                to="/properties"
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm font-medium"
                aria-label="Search properties"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Search</span>
              </Link>

              <Link
                to="/saved"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 hover:text-primary-900"
                aria-label={`Saved properties${favoritesCount ? `, ${favoritesCount} saved` : ''}`}
              >
                <Heart className="h-5 w-5" aria-hidden="true" />
                {favoritesCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent-600 px-1 text-[10px] font-bold text-white">
                    {favoritesCount}
                  </span>
                )}
              </Link>
              <Link to="/properties" className="btn-accent px-5 py-2.5 text-sm">
                Get Started
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Open menu"
            >
              <MenuIcon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      <div
        className={`fixed inset-0 z-[55] bg-primary-900/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="mobile-menu"
        className={`fixed inset-y-0 right-0 z-[60] w-[86%] max-w-sm overflow-y-auto bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-in-out lg:hidden ${
          menuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible'
        }`}
        aria-label="Mobile menu"
        aria-hidden={!menuOpen}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <Logo />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-1" role="list">
            {mobileMenuLinks.map((item) => {
              const active = isLinkActive(item, location.pathname);
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <Link
                    to={item.path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-base font-medium transition-colors ${
                      active
                        ? 'bg-primary-50 text-primary-900'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
                    {item.label}
                    {item.path === '/saved' && favoritesCount > 0 && (
                      <span className="ml-auto flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-accent-600 px-1.5 text-xs font-bold text-white">
                        {favoritesCount}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 border-t border-gray-100 pt-6">
            <Link to="/properties" className="btn-accent w-full">
              Browse Houses
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Navbar;