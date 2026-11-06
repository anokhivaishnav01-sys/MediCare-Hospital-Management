import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SidebarLayout from '../../components/layout/SidebarLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { doctorAPI, appointmentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Clock, CheckCircle, XCircle, Users, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, apptRes, profileRes] = await Promise.all([
          doctorAPI.getMyStats(),
          appointmentAPI.getDoctorAppts({ limit: 5 }),
          doctorAPI.getMyProfile(),
        ]);
        setStats(statsRes.data.stats);
        setAppointments(apptRes.data.appointments);
        setDoctorProfile(profileRes.data.doctor);
      } catch { toast.error('Failed to load dashboard'); }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await appointmentAPI.updateStatus(id, { status });
      toast.success(`Appointment marked as ${status}`);
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
    } catch { toast.error('Update failed'); }
  };

  if (loading) return <SidebarLayout><div className="flex justify-center py-20"><LoadingSpinner size="lg" text="Loading..." /></div></SidebarLayout>;

  return (
    <SidebarLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-display">Doctor Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">
              Welcome, Dr. {user?.name}
              {doctorProfile && <span className="text-primary-600 font-medium"> · {doctorProfile.specialization}</span>}
            </p>
          </div>
          <div className="sm:ml-auto">
            <span className={`badge text-sm px-3 py-1.5 ${doctorProfile?.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              {doctorProfile?.isAvailable ? '🟢 Available' : '🔴 Unavailable'}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard title="Total Appointments" value={stats?.total} icon={Calendar} color="blue" />
          <StatCard title="Pending" value={stats?.pending} icon={Clock} color="yellow" />
          <StatCard title="Confirmed" value={stats?.confirmed} icon={CheckCircle} color="blue" />
          <StatCard title="Completed" value={stats?.completed} icon={CheckCircle} color="green" />
          <StatCard title="Total Patients" value={stats?.totalPatients} icon={Users} color="purple" />
        </div>

        {/* Today's Appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-900 font-display">Recent Appointments</h2>
            <Link to="/doctor/appointments" className="text-sm text-primary-600 hover:underline font-medium flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {appointments.length === 0 ? (
            <div className="text-center py-10 text-gray-400">No appointments yet</div>
          ) : (
            <div className="space-y-3">
              {appointments.map((a) => (
                <div key={a._id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <Avatar name={a.patientId?.name || '?'} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">{a.patientId?.name}</p>
                    <p className="text-xs text-gray-500">{format(new Date(a.date), 'MMM d, yyyy')} at {a.time}</p>
                    {a.symptoms && <p className="text-xs text-gray-400 truncate mt-0.5">Symptoms: {a.symptoms}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={a.status} />
                    {a.status === 'confirmed' && (
                      <button onClick={() => handleStatusUpdate(a._id, 'completed')}
                        className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-2.5 py-1.5 rounded-lg font-medium transition-colors">
                        Complete
                      </button>
                    )}
                    {a.status === 'pending' && (
                      <button onClick={() => handleStatusUpdate(a._id, 'confirmed')}
                        className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2.5 py-1.5 rounded-lg font-medium transition-colors">
                        Confirm
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Doctor Profile Card */}
        {doctorProfile && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 font-display mb-4">My Profile</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Specialization', value: doctorProfile.specialization },
                { label: 'Qualification', value: doctorProfile.qualification },
                { label: 'Experience', value: `${doctorProfile.experience} years` },
                { label: 'Consultation Fee', value: `$${doctorProfile.consultationFee}` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-1">{label}</p>
                  <p className="text-sm font-semibold text-gray-800">{value || '—'}</p>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link to="/doctor/profile" className="btn-secondary text-sm inline-flex items-center gap-2">
                Edit Profile <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
};

export default DoctorDashboard;
