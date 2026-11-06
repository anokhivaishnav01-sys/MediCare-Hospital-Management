import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Stethoscope, Menu, X } from 'lucide-react';

// FIX: Use this instead of <Link to="/#section"> which remounts the page.
// If already on /, just scrollIntoView. If on another page, navigate to / then scroll.
const HashLink = ({ to, children, className, onClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const sectionId = to.replace('/#', '');

  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) onClick();
    const scroll = () => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    if (location.pathname === '/') {
      scroll();
    } else {
      navigate('/');
      // Wait for page to render then scroll
      setTimeout(scroll, 100);
    }
  };

  return (
    <a href={to} onClick={handleClick} className={className}>
      {children}
    </a>
  );
};

const Navbar = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const dashboardLink = user ? `/${user.role}/dashboard` : null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Stethoscope size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 font-display">MediCare</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <HashLink to="/#features" className="text-gray-600 hover:text-gray-900 text-sm font-medium">Features</HashLink>
            <HashLink to="/#doctors" className="text-gray-600 hover:text-gray-900 text-sm font-medium">Doctors</HashLink>
            <HashLink to="/#about" className="text-gray-600 hover:text-gray-900 text-sm font-medium">About</HashLink>
            {user ? (
              <Link to={dashboardLink} className="btn-primary text-sm">Go to Dashboard</Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="btn-secondary text-sm">Login</Link>
                <Link to="/register" className="btn-primary text-sm">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setOpen(!open)} className="md:hidden text-gray-600 p-1">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3">
          <Link to="/" className="block text-gray-700 font-medium py-2" onClick={() => setOpen(false)}>Home</Link>
          <HashLink to="/#features" className="block text-gray-700 font-medium py-2" onClick={() => setOpen(false)}>Features</HashLink>
          <HashLink to="/#doctors" className="block text-gray-700 font-medium py-2" onClick={() => setOpen(false)}>Doctors</HashLink>
          <HashLink to="/#about" className="block text-gray-700 font-medium py-2" onClick={() => setOpen(false)}>About</HashLink>
          {user ? (
            <Link to={dashboardLink} className="block btn-primary text-center" onClick={() => setOpen(false)}>Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="block btn-secondary text-center" onClick={() => setOpen(false)}>Login</Link>
              <Link to="/register" className="block btn-primary text-center" onClick={() => setOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
