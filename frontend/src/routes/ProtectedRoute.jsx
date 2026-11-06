import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const dashboardMap = {
  admin: '/admin/dashboard',
  doctor: '/doctor/dashboard',
  patient: '/patient/dashboard',
  receptionist: '/receptionist/dashboard',
  nurse: '/nurse/dashboard',
  pharmacist: '/pharmacist/dashboard',
  'lab-technician': '/lab-technician/dashboard',
  accountant: '/accountant/dashboard',
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isInitialized } = useAuth();
  const location = useLocation();

  if (!isInitialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to={dashboardMap[user.role] || '/'}
        replace
      />
    );
  }

  return children;
};

export default ProtectedRoute;
