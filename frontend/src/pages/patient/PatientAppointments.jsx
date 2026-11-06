import { useState, useEffect, useCallback } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Link } from 'react-router-dom';
import { appointmentAPI } from '../../services/api';
import { Calendar, Plus } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await appointmentAPI.getMy({ status: statusFilter, page, limit: 10 });
      setAppointments(data.appointments);
      setTotal(data.total);
      setPages(data.pages || 1);
    } catch { toast.error('Failed to load appointments'); }
    setLoading(false);
  }, [statusFilter, page]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await appointmentAPI.cancel(id);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch { toast.error('Failed to cancel'); }
  };

  return (
    <SidebarLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-display">My Appointments</h1>
            <p className="text-gray-500 text-sm">{total} total appointments</p>
          </div>
          <Link to="/patient/book" className="btn-primary flex items-center gap-2 self-start">
            <Plus size={16} /> Book New
          </Link>
        </div>

        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === s ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No appointments found"
            description="Book your first appointment with a doctor"
            icon={Calendar}
            action={<Link to="/patient/book" className="btn-primary text-sm">Book Appointment</Link>}
          />
        ) : (
          <div className="space-y-4">
            {appointments.map(a => (
              <div key={a._id} className="card hover:shadow-md transition-all">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <Avatar name={a.doctorId?.name || '?'} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-800">Dr. {a.doctorId?.name}</h3>
                      <StatusBadge status={a.status} />
                    </div>
                    {a.doctorProfileId?.specialization && (
                      <p className="text-sm text-primary-600 font-medium mb-1">{a.doctorProfileId.specialization}</p>
                    )}
                    <p className="text-sm text-gray-500">
                      {format(new Date(a.date), 'EEEE, MMMM d, yyyy')} at <strong>{a.time}</strong>
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="badge bg-gray-100 text-gray-600 capitalize">{a.type}</span>
                      {a.fee > 0 && <span className="badge bg-green-100 text-green-700">${a.fee} fee</span>}
                    </div>
                    {a.symptoms && <p className="text-sm text-gray-600 mt-2 bg-yellow-50 px-3 py-2 rounded-lg">Symptoms: {a.symptoms}</p>}
                    {a.notes && <p className="text-sm text-gray-600 mt-1 bg-blue-50 px-3 py-2 rounded-lg">Doctor's Notes: {a.notes}</p>}
                    {a.prescription && <p className="text-sm text-gray-600 mt-1 bg-green-50 px-3 py-2 rounded-lg">Prescription: {a.prescription}</p>}
                  </div>
                  {['pending', 'confirmed'].includes(a.status) && (
                    <button onClick={() => handleCancel(a._id)} className="btn-danger text-sm py-2 px-4 self-start shrink-0">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Prev</button>
            <span className="text-sm text-gray-500">Page {page} of {pages}</span>
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Next</button>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
};

export default PatientAppointments;
