import { useState, useEffect, useCallback } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { appointmentAPI } from '../../services/api';
import { Calendar, Search, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['', 'pending', 'confirmed', 'completed', 'cancelled'];

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await appointmentAPI.getAll({ status: statusFilter, page, limit: 10 });
      setAppointments(data.appointments);
      setTotal(data.total);
      setPages(data.pages);
    } catch { toast.error('Failed to load appointments'); }
    setLoading(false);
  }, [statusFilter, page]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await appointmentAPI.updateStatus(id, { status });
      toast.success(`Appointment ${status}`);
      fetchAppointments();
    } catch { toast.error('Failed to update'); }
  };

  return (
    <SidebarLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-display">Appointments</h1>
            <p className="text-gray-500 text-sm">{total} total appointments</p>
          </div>
          <button onClick={fetchAppointments} className="btn-secondary flex items-center gap-2 self-start">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {/* Filter */}
        <div className="card flex gap-3 flex-wrap">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
            ) : appointments.length === 0 ? (
              <EmptyState title="No appointments found" icon={Calendar} />
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Patient', 'Doctor', 'Date & Time', 'Type', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase py-3.5 px-5">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {appointments.map((a) => (
                    <tr key={a._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={a.patientId?.name || '?'} size="sm" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">{a.patientId?.name}</p>
                            <p className="text-xs text-gray-400">{a.patientId?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <p className="text-sm text-gray-700 font-medium">{a.doctorId?.name}</p>
                      </td>
                      <td className="py-4 px-5">
                        <p className="text-sm text-gray-700">{format(new Date(a.date), 'MMM d, yyyy')}</p>
                        <p className="text-xs text-gray-400">{a.time}</p>
                      </td>
                      <td className="py-4 px-5">
                        <span className="badge bg-gray-100 text-gray-700 capitalize">{a.type}</span>
                      </td>
                      <td className="py-4 px-5"><StatusBadge status={a.status} /></td>
                      <td className="py-4 px-5">
                        {!['completed', 'cancelled'].includes(a.status) && (
                          <select
                            value={a.status}
                            onChange={(e) => handleStatusUpdate(a._id, e.target.value)}
                            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-400"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">Page {page} of {pages}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary py-1.5 px-3 text-sm disabled:opacity-40">Prev</button>
                <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="btn-secondary py-1.5 px-3 text-sm disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
};

export default AdminAppointments;
