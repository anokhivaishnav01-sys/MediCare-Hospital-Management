import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SidebarLayout from '../../components/layout/SidebarLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { userAPI, appointmentAPI } from '../../services/api';
import { Users, Stethoscope, Heart, Calendar, Clock, ArrowRight, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const AdminDashboard = () => {
  const [userStats, setUserStats] = useState(null);
  const [apptStats, setApptStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [uStats, aStats, appts] = await Promise.all([
          userAPI.getStats(),
          appointmentAPI.getStats(),
          appointmentAPI.getAll({ limit: 5, page: 1 }),
        ]);
        setUserStats(uStats.data.stats);
        setApptStats(aStats.data.stats);
        setRecentAppointments(appts.data.appointments);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <SidebarLayout><div className="flex justify-center py-20"><LoadingSpinner size="lg" text="Loading dashboard..." /></div></SidebarLayout>;

  return (
    <SidebarLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back! Here's what's happening today.</p>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Users" value={userStats?.totalUsers} icon={Users} color="blue" />
          <StatCard title="Total Doctors" value={userStats?.totalDoctors} icon={Stethoscope} color="purple" />
          <StatCard title="Total Patients" value={userStats?.totalPatients} icon={Heart} color="teal" />
          <StatCard title="Active Users" value={userStats?.activeUsers} icon={CheckCircle} color="green" />
        </div>

        {/* Appointment Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard title="Total Appointments" value={apptStats?.total} icon={Calendar} color="blue" />
          <StatCard title="Today" value={apptStats?.todayCount} icon={Clock} color="yellow" />
          <StatCard title="Pending" value={apptStats?.pending} icon={Clock} color="yellow" />
          <StatCard title="Completed" value={apptStats?.completed} icon={CheckCircle} color="green" />
          <StatCard title="Cancelled" value={apptStats?.cancelled} icon={XCircle} color="red" />
        </div>

        {/* Recent Appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-900 font-display">Recent Appointments</h2>
            <Link to="/admin/appointments" className="text-sm text-primary-600 hover:underline font-medium flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase pb-3 pr-4">Patient</th>
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase pb-3 pr-4">Doctor</th>
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase pb-3 pr-4">Date & Time</th>
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentAppointments.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-8 text-gray-400">No appointments found</td></tr>
                ) : (
                  recentAppointments.map((a) => (
                    <tr key={a._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={a.patientId?.name || '?'} size="sm" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">{a.patientId?.name}</p>
                            <p className="text-xs text-gray-400">{a.patientId?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="text-sm text-gray-700 font-medium">{a.doctorId?.name}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="text-sm text-gray-700">{format(new Date(a.date), 'MMM d, yyyy')}</p>
                        <p className="text-xs text-gray-400">{a.time}</p>
                      </td>
                      <td className="py-3.5">
                        <StatusBadge status={a.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Manage Users', to: '/admin/users', icon: Users, color: 'blue' },
            { label: 'Manage Doctors', to: '/admin/doctors', icon: Stethoscope, color: 'purple' },
            { label: 'View Appointments', to: '/admin/appointments', icon: Calendar, color: 'teal' },
          ].map(({ label, to, icon: Icon, color }) => (
            <Link key={to} to={to} className="card hover:shadow-md transition-all hover:-translate-y-0.5 flex items-center gap-4 group">
              <div className={`p-3 rounded-xl ${color === 'blue' ? 'bg-blue-50 text-blue-600' : color === 'purple' ? 'bg-purple-50 text-purple-600' : 'bg-teal-50 text-teal-600'}`}>
                <Icon size={20} />
              </div>
              <span className="font-semibold text-gray-800 group-hover:text-primary-600 transition-colors">{label}</span>
              <ArrowRight size={16} className="ml-auto text-gray-300 group-hover:text-primary-500 transition-colors" />
            </Link>
          ))}
        </div>
      </div>
    </SidebarLayout>
  );
};

export default AdminDashboard;
