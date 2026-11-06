import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../common/Avatar';

import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Stethoscope,
  Heart,
  Bell,
  Building2,
  Package,
  FlaskConical,
  Receipt,
  BedDouble,
  ClipboardList,
  ShieldCheck,
  Activity,
} from 'lucide-react';

const NAV_LINKS = {
  admin: [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/doctors', icon: Stethoscope, label: 'Doctors' },
    { to: '/admin/patients', icon: Heart, label: 'Patients' },
    { to: '/admin/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/admin/staff', icon: ShieldCheck, label: 'Staff & Roles' },
    { to: '/admin/departments', icon: Building2, label: 'Departments' },
    { to: '/admin/pharmacy', icon: Package, label: 'Pharmacy' },
    { to: '/admin/lab-tests', icon: FlaskConical, label: 'Laboratory' },
    { to: '/admin/billing', icon: Receipt, label: 'Billing' },
    { to: '/admin/beds', icon: BedDouble, label: 'Wards & Beds' },
    { to: '/admin/admissions', icon: Activity, label: 'Admissions / IPD' },
    { to: '/admin/audit-logs', icon: ClipboardList, label: 'Audit Logs' },
  ],

  doctor: [
    { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/doctor/appointments', icon: Calendar, label: 'Appointments' },
    { to: '/doctor/patients', icon: Heart, label: 'My Patients' },
    { to: '/doctor/visits', icon: Activity, label: 'OPD / Visits' },
    { to: '/doctor/prescriptions', icon: FileText, label: 'Prescriptions' },
    { to: '/doctor/profile', icon: Settings, label: 'Profile' },
  ],

  receptionist: [
    { to: '/receptionist/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/patients', icon: Heart, label: 'Patients' },
    { to: '/admin/appointments', icon: Calendar, label: 'Appointments' },
  ],

  nurse: [
    { to: '/nurse/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/doctor/patients', icon: Heart, label: 'Patients' },
    { to: '/doctor/visits', icon: Activity, label: 'OPD / Visits' },
  ],

  pharmacist: [
    { to: '/pharmacist/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/pharmacy', icon: Package, label: 'Pharmacy' },
    { to: '/pharmacist/prescriptions', icon: FileText, label: 'Prescriptions' },
  ],

  'lab-technician': [
    { to: '/lab-technician/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/lab-technician/lab-tests', icon: FlaskConical, label: 'Lab Tests' },
  ],

  accountant: [
    { to: '/accountant/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/billing', icon: Receipt, label: 'Billing' },
  ],

  patient: [
    { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/patient/appointments', icon: Calendar, label: 'My Appointments' },
    { to: '/patient/book', icon: FileText, label: 'Book Appointment' },
    { to: '/patient/profile', icon: Settings, label: 'Profile' },
    { to: '/patient/records', icon: FileText, label: 'Medical Records' },
  ],
};

const SidebarLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role = user?.role || 'patient';
  const links = NAV_LINKS[role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const Sidebar = ({ mobile = false }) => (
    <div
      className={`flex flex-col h-full bg-white ${
        mobile ? '' : 'border-r border-gray-100'
      }`}
    >
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
        <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
          <Stethoscope size={18} className="text-white" />
        </div>

        <span className="text-xl font-bold text-gray-900 font-display">
          MediCare
        </span>

        {mobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ml-auto text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="px-4 py-4 border-b border-gray-50">
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
          <Avatar name={user?.name || ''} size="sm" />

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">
              {user?.name}
            </p>

            <p className="text-xs text-gray-500 capitalize">
              {user?.role}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto scrollbar-hide">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              isActive
                ? 'sidebar-link-active'
                : 'sidebar-link'
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-gray-100">
        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <div className="hidden lg:flex lg:w-64 lg:flex-shrink-0 flex-col">
        <Sidebar />
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />

          <div className="absolute left-0 top-0 bottom-0 w-72 shadow-2xl animate-slide-up">
            <Sidebar mobile />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-4 lg:px-6 py-4 flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-500 hover:text-gray-700 p-1"
          >
            <Menu size={22} />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            <div className="flex items-center gap-2">
              <Avatar name={user?.name || ''} size="sm" />

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-800">
                  {user?.name}
                </p>

                <p className="text-xs text-gray-500 capitalize">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default SidebarLayout;
