import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  const { user } = useAuth();
  const dashMap = { admin: '/admin/dashboard', doctor: '/doctor/dashboard', patient: '/patient/dashboard' };
  const home = user ? dashMap[user.role] : '/';

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-8xl font-bold text-primary-200 font-display">404</p>
        <h1 className="text-3xl font-bold text-gray-900 mt-4 font-display">Page Not Found</h1>
        <p className="text-gray-500 mt-2 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => window.history.back()} className="btn-secondary flex items-center gap-2">
            <ArrowLeft size={16} /> Go Back
          </button>
          <Link to={home} className="btn-primary flex items-center gap-2">
            <Home size={16} /> Go Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
