import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SidebarLayout from '../../components/layout/SidebarLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { patientAPI, appointmentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Clock, CheckCircle, XCircle, Plus, ArrowRight, Stethoscope } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [patientProfile, setPatientProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, apptRes, profileRes] = await Promise.all([
          patientAPI.getMyStats(),
          appointmentAPI.getMy({ limit: 5 }),
          patientAPI.getMyProfile(),
        ]);
        setStats(statsRes.data.stats);
        setAppointments(apptRes.data.appointments);
        setPatientProfile(profileRes.data.patient);
      } catch { toast.error('Failed to load dashboard'); }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await appointmentAPI.cancel(id);
      toast.success('Appointment cancelled');
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: 'cancelled' } : a));
    } catch { toast.error('Failed to cancel'); }
  };

  if (loading) return <SidebarLayout><div className="flex justify-center py-20"><LoadingSpinner size="lg" text="Loading..." /></div></SidebarLayout>;

  return (
    <SidebarLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-display">My Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Hello, {user?.name}! Here's your health overview.</p>
          </div>
          <Link to="/patient/book" className="btn-primary flex items-center gap-2 self-start sm:self-auto">
            <Plus size={16} /> Book Appointment
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Appointments" value={stats?.total} icon={Calendar} color="blue" />
          <StatCard title="Upcoming" value={stats?.upcoming} icon={Clock} color="yellow" />
          <StatCard title="Completed" value={stats?.completed} icon={CheckCircle} color="green" />
          <StatCard title="Cancelled" value={stats?.cancelled} icon={XCircle} color="red" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Appointments */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900 font-display">Recent Appointments</h2>
              <Link to="/patient/appointments" className="text-sm text-primary-600 hover:underline font-medium flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            {appointments.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-400 mb-3">No appointments yet</p>
                <Link to="/patient/book" className="btn-primary text-sm">Book your first appointment</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map(a => (
                  <div key={a._id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <Avatar name={a.doctorId?.name || '?'} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">Dr. {a.doctorId?.name}</p>
                        <p className="text-xs text-gray-500">{format(new Date(a.date), 'MMM d, yyyy')} · {a.time}</p>
                        {a.doctorProfileId?.specialization && <p className="text-xs text-primary-600">{a.doctorProfileId.specialization}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={a.status} />
                      {['pending', 'confirmed'].includes(a.status) && (
                        <button onClick={() => handleCancel(a._id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Cancel</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Profile Summary */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 font-display mb-4">My Profile</h2>
            <div className="flex flex-col items-center text-center mb-5">
              <Avatar name={user?.name || ''} size="xl" className="mb-3" />
              <h3 className="font-bold text-gray-900">{user?.name}</h3>
              <p className="text-sm text-gray-400">{user?.email}</p>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Age', value: patientProfile?.age ? `${patientProfile.age} years` : '—' },
                { label: 'Gender', value: patientProfile?.gender || '—' },
                { label: 'Blood Group', value: patientProfile?.bloodGroup || '—' },
                { label: 'Phone', value: user?.phone || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <span className="text-sm text-gray-400">{label}</span>
                  <span className="text-sm font-medium text-gray-700">{value}</span>
                </div>
              ))}
            </div>
            <Link to="/patient/profile" className="btn-secondary w-full text-center text-sm mt-4 block">Edit Profile</Link>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
};

export default PatientDashboard;
