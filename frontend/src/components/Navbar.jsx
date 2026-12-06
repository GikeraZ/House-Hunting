import { Link, useLocation } from 'react-router-dom';
import {
  Menu as MenuIcon,
  X,
  Home,
  Search,
  Heart,
  MessageSquare,
  User,
  Info,
  MapPin,
  Building2,
  Mail,
  LogIn,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFavorites } from '../context/FavoritesContext';

const desktopLinks = [
  { path: '/', label: 'Home', icon: Home, exact: true },
  { path: '/properties', label: 'Find Houses', icon: Building2, match: ['/properties', '/property/'] },
  { path: '/locations', label: 'Locations', icon: MapPin, match: ['/locations'] },
  { path: '/about', label: 'About Us', icon: Info, match: ['/about'] },
  { path: '/contact', label: 'Contact', icon: Mail, match: ['/contact'] },
];

const mobileMenuLinks = [
  { path: '/', label: 'Home', icon: Home, exact: true },
  { path: '/properties', label: 'Find Houses', icon: Building2, match: ['/properties', '/property/'] },
  { path: '/locations', label: 'Locations', icon: MapPin, match: ['/locations'] },
  { path: '/saved', label: 'Saved Properties', icon: Heart, match: ['/saved'] },
  { path: '/about', label: 'About Us', icon: Info, match: ['/about'] },
  { path: '/contact', label: 'Contact Us', icon: Mail, match: ['/contact'] },
];

const bottomLinks = [
  { path: '/', label: 'Home', icon: Home, exact: true },
  { path: '/properties', label: 'Search', icon: Search, match: ['/properties', '/property/'] },
  { path: '/saved', label: 'Saved', icon: Heart, match: ['/saved'] },
  { path: '/contact', label: 'Inquiries', icon: MessageSquare, match: ['/contact'] },
  { path: '/admin/login', label: 'Account', icon: User, match: ['/admin'] },
];

const isLinkActive = (item, pathname) =>
  item.exact
    ? pathname === item.path
    : (item.match || [item.path]).some(
        (prefix) => pathname === prefix || pathname.startsWith(prefix)
      );

const Logo = ({ onDark = false }) => (
  <Link
    to="/"
    className="flex items-center gap-2 font-bold text-xl tracking-tight"
    aria-label="HomeHunt Kenya Home"
  >
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-900 text-white">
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
    <span className={onDark ? 'text-white' : 'text-primary-900'}>
      HomeHunt<span className="text-accent-600"> Kenya</span>
    </span>
  </Link>
);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { count: favoritesCount } = useFavorites();
  const isAdmin = location.pathname.startsWith('/admin');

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
        className={`fixed top-0 inset-x-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-md transition-shadow duration-300 ${
          scrolled ? 'shadow-soft' : ''
        }`}
      >
        <nav className="container mx-auto" aria-label="Main navigation">
          <div className="flex h-16 items-center justify-between lg:h-20">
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
              <Link
                to="/admin/login"
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Admin Login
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
        className={`fixed inset-0 z-[60] bg-primary-900/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="mobile-menu"
        className={`fixed inset-y-0 right-0 z-[70] flex w-[86%] max-w-sm flex-col bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-in-out lg:hidden ${
          menuOpen ? 'visible translate-x-0' : 'invisible translate-x-full'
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

          <div className="mt-6 space-y-3 border-t border-gray-100 pt-6">
            <Link to="/admin/login" className="btn-primary w-full">
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Admin Login
            </Link>
            <Link to="/properties" className="btn-accent w-full">
              Browse Houses
            </Link>
          </div>
        </div>
      </aside>

      <nav
        className={`fixed bottom-0 inset-x-0 z-50 border-t border-gray-200 bg-white/95 shadow-nav backdrop-blur-md lg:hidden ${
          isAdmin ? 'hidden' : ''
        }`}
        aria-label="Mobile navigation"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <ul className="mx-auto grid max-w-md grid-cols-5" role="list">
          {bottomLinks.map((item) => {
            const active = isLinkActive(item, location.pathname);
            const Icon = item.icon;
            const showBadge = item.path === '/saved' && favoritesCount > 0;
            return (
              <li key={item.label}>
                <Link
                  to={item.path}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center gap-1 pb-1.5 pt-2 text-[11px] font-medium transition-colors duration-200 ${
                    active ? 'text-primary-900' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <span
                    className={`absolute top-0 h-0.5 w-8 rounded-full bg-primary-900 transition-opacity duration-200 ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`relative flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-200 ${
                      active ? 'bg-primary-50' : ''
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${active ? 'text-primary-900' : ''}`}
                      strokeWidth={active ? 2.3 : 1.8}
                      aria-hidden="true"
                    />
                    {showBadge && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent-600 px-1 text-[10px] font-bold text-white">
                        {favoritesCount}
                      </span>
                    )}
                  </span>
                  <span className="leading-none">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
};

export default Navbar;
