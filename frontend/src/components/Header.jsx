import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';

const Header = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const profilePath = user?.role === 'ADMIN' ? '/admin' : user?.role === 'DOCTOR' ? '/profile/doctor' : '/profile/client';

  return (
    <header className="border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/" className="text-2xl font-bold text-teal-700">
          Healthcare
        </Link>

        <nav className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-gray-700">
          {(!user || user.role === 'CLIENT') && (
            <Link to="/doctors" className="hover:text-teal-600">
              Find Doctors
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="hover:text-teal-600">
              Admin
            </Link>
          )}
          {!user && (
            <>
              <Link to="/login" className="hover:text-teal-600">
                Login
              </Link>
              <Link to="/register/client" className="hover:text-teal-600">
                Patient Register
              </Link>
              <Link to="/register/doctor" className="hover:text-teal-600">
                Doctor Register
              </Link>
            </>
          )}
        </nav>

        <div className="flex justify-center sm:justify-end">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to={profilePath}
                className="rounded-full bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
            >
              Profile
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
