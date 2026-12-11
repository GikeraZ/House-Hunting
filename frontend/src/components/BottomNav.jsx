import { Link, useLocation } from 'react-router-dom';
import { Home, Heart, MessageSquare, User, Search } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';

const navItems = [
  { path: '/', label: 'Explore', icon: Home, exact: true },
  { path: '/properties', label: 'Search', icon: Search, match: ['/properties', '/property/'] },
  { path: '/saved', label: 'Wishlists', icon: Heart, match: ['/saved'] },
  { path: '/inquiries', label: 'Inquiries', icon: MessageSquare, match: ['/inquiries'] },
  { path: '/account', label: 'Account', icon: User, match: ['/account', '/admin'] },
];

const isActive = (item, pathname) => {
  if (item.exact) return pathname === item.path;
  return (item.match || [item.path]).some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix)
  );
};

const BottomNav = () => {
  const location = useLocation();
  const { count: favoritesCount } = useFavorites();
  const activeIndex = navItems.findIndex(item => isActive(item, location.pathname));

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 lg:hidden safe-area-bottom"
      role="navigation"
      aria-label="Bottom navigation"
    >
      <div className="relative">
        {/* Active indicator */}
        <div
          className="absolute top-0 left-0 h-1 bg-primary-600 rounded-t-full transition-transform duration-300 ease-out"
          style={{
            transform: `translateX(${activeIndex * 20}%)`,
            width: '20%',
          }}
          aria-hidden="true"
        />

        <div className="grid grid-cols-5 relative z-10">
          {navItems.map((item, index) => {
            const active = isActive(item, location.pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 px-3 py-3 min-h-[56px] transition-all duration-200 ${
                  active ? 'text-primary-600' : 'text-gray-500 active:text-gray-700'
                }`}
                onMouseEnter={() => {}}
              >
                <div className="relative flex items-center justify-center">
                  <Icon className={`w-6 h-6 transition-all duration-200 ${active ? 'fill-current scale-110' : ''}`} aria-hidden="true" />
                  {item.path === '/saved' && favoritesCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-600 px-1.5 text-[10px] font-bold text-white animate-bounce-in">
                      {favoritesCount > 9 ? '9+' : favoritesCount}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] font-medium leading-none transition-colors ${active ? 'text-primary-600' : 'text-gray-500'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;