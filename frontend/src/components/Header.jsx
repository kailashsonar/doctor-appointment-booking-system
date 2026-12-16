import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const profilePath = user?.role === 'ADMIN'
    ? '/admin'
    : user?.role === 'DOCTOR'
      ? '/profile/doctor'
      : '/profile/client';

  const navLinkClass = 'rounded-md px-2 py-2 text-sm font-medium text-gray-700 hover:bg-teal-50 hover:text-teal-700';

  return (
    <header className="border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <Link to="/" className="text-2xl font-bold text-teal-700">
          Healthcare
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-2 md:flex">
          {(!user || user.role === 'CLIENT') && (
            <Link to="/doctors" className={navLinkClass}>Find Doctors</Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className={navLinkClass}>Admin</Link>
          )}
          {!user && (
            <>
              <Link to="/login" className={navLinkClass}>Login</Link>
              <Link to="/register/client" className={navLinkClass}>Patient Register</Link>
              <Link to="/register/doctor" className={navLinkClass}>Doctor Register</Link>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to={user ? profilePath : '/login'}
            className="rounded-full bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
          >
            Profile
          </Link>
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Logout
            </button>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 md:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>

        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="flex w-full flex-col gap-1 border-t border-gray-100 pt-3 md:hidden"
          >
            {(!user || user.role === 'CLIENT') && (
              <Link to="/doctors" className={navLinkClass}>Find Doctors</Link>
            )}
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className={navLinkClass}>Admin</Link>
            )}
            {!user && (
              <>
                <Link to="/login" className={navLinkClass}>Login</Link>
                <Link to="/register/client" className={navLinkClass}>Patient Register</Link>
                <Link to="/register/doctor" className={navLinkClass}>Doctor Register</Link>
              </>
            )}
            <Link to={user ? profilePath : '/login'} className={navLinkClass}>Profile</Link>
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className={`${navLinkClass} text-left`}
              >
                Logout
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
