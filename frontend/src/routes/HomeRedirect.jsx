import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';

const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="text-center text-gray-600">Checking session...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user.role === 'DOCTOR') return <Navigate to="/profile/doctor" replace />;

  return <Navigate to="/doctors" replace />;
};

export default HomeRedirect;
