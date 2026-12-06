import { Link, useLocation } from 'react-router-dom';
import { Home, Building2, LayoutGrid, Info, Mail } from 'lucide-react';
import { useState, useEffect } from 'react';

const navLinks = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/properties', label: 'Houses', icon: Building2 },
  { path: '/categories', label: 'Categories', icon: LayoutGrid },
  { path: '/about', label: 'About', icon: Info },
  { path: '/contact', label: 'Contact', icon: Mail },
];

const isActivePath = (pathname, path) =>
  path === '/' ? pathname === '/' : pathname.startsWith(path);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-100'
            : 'bg-transparent'
        }`}
      >
        <nav className="container mx-auto px-4" aria-label="Main navigation">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <Link
              to="/"
              className="flex items-center gap-2 text-primary-900 font-bold text-xl"
              aria-label="HouseHunting Kenya Home"
            >
              <svg
                className="w-8 h-8 text-primary-900"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12h6v10" />
              </svg>
              <span>HouseHunting</span>
            </Link>

            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map(({ path, label, icon: Icon }) => {
                const active = isActivePath(location.pathname, path);
                return (
                  <Link
                    key={path}
                    to={path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      active
                        ? 'bg-primary-50 text-primary-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </header>

      <nav
        className={`fixed bottom-0 inset-x-0 z-50 lg:hidden bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_20px_rgba(16,42,67,0.08)] ${
          isAdmin ? 'hidden' : ''
        }`}
        aria-label="Mobile navigation"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <ul className="grid grid-cols-5 max-w-md mx-auto" role="list">
          {navLinks.map(({ path, label, icon: Icon }) => {
            const active = isActivePath(location.pathname, path);
            return (
              <li key={path}>
                <Link
                  to={path}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center gap-1 pt-2 pb-1.5 text-[11px] font-medium transition-colors duration-200 ${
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
                    className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-200 ${
                      active ? 'bg-primary-50' : ''
                    }`}
                  >
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={active ? 2.2 : 1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="leading-none">{label}</span>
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
