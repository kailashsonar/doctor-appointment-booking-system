import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/ProtectedRoute';
import Login from '../pages/Login';
import ClientRegister from '../pages/ClientRegister';
import DoctorRegister from '../pages/DoctorRegister';
import ClientProfile from '../pages/ClientProfile';
import DoctorProfile from '../pages/DoctorProfile';
import DoctorBooking from '../pages/DoctorBooking';
import HomeRedirect from './HomeRedirect';
import AdminPanel from '../pages/AdminPanel';
import NotFound from '../pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomeRedirect /> },
      { path: 'login', element: <Login /> },
      { path: 'register/client', element: <ClientRegister /> },
      { path: 'register/doctor', element: <DoctorRegister /> },
      {
        path: 'doctors',
        element: (
          <ProtectedRoute allowedRole="CLIENT">
            <DoctorBooking />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin',
        element: (
          <ProtectedRoute allowedRole="ADMIN">
            <AdminPanel />
          </ProtectedRoute>
        ),
      },
      {
        path: 'profile/client',
        element: (
          <ProtectedRoute allowedRole="CLIENT">
            <ClientProfile />
          </ProtectedRoute>
        ),
      },
      {
        path: 'profile/doctor',
        element: (
          <ProtectedRoute allowedRole="DOCTOR">
            <DoctorProfile />
          </ProtectedRoute>
        ),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
