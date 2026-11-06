import { useState, useEffect, useCallback } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { appointmentAPI } from '../../services/api';
import { Calendar, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [selected, setSelected] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [prescription, setPrescription] = useState('');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await appointmentAPI.getDoctorAppts({ status: statusFilter, page, limit: 10 });
      setAppointments(data.appointments);
      setTotal(data.total);
      setPages(data.pages || 1);
    } catch { toast.error('Failed to load appointments'); }
    setLoading(false);
  }, [statusFilter, page]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleUpdate = async (id, status) => {
    try {
      await appointmentAPI.updateStatus(id, { status, notes: noteText, prescription });
      toast.success(`Appointment ${status}`);
      setSelected(null); setNoteText(''); setPrescription('');
      fetchAppointments();
    } catch { toast.error('Update failed'); }
  };

  return (
    <SidebarLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-display">My Appointments</h1>
            <p className="text-gray-500 text-sm">{total} appointments</p>
          </div>
          <button onClick={fetchAppointments} className="btn-secondary flex items-center gap-2 self-start">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === s ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : appointments.length === 0 ? (
          <EmptyState title="No appointments found" icon={Calendar} />
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a._id} className="card hover:shadow-md transition-all">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <Avatar name={a.patientId?.name || '?'} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-800">{a.patientId?.name}</h3>
                      <StatusBadge status={a.status} />
                      <span className="badge bg-gray-100 text-gray-600 capitalize">{a.type}</span>
                    </div>
                    <p className="text-sm text-gray-500">{format(new Date(a.date), 'EEEE, MMMM d, yyyy')} at <strong>{a.time}</strong></p>
                    {a.patientProfileId && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {a.patientProfileId.age && `Age: ${a.patientProfileId.age}`}
                        {a.patientProfileId.gender && ` · ${a.patientProfileId.gender}`}
                        {a.patientProfileId.bloodGroup && ` · Blood: ${a.patientProfileId.bloodGroup}`}
                      </p>
                    )}
                    {a.symptoms && <p className="text-sm text-gray-600 mt-2 bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-100">💬 {a.symptoms}</p>}
                    {a.notes && <p className="text-sm text-gray-600 mt-1 bg-blue-50 px-3 py-2 rounded-lg border border-blue-100">📝 {a.notes}</p>}
                    {a.prescription && <p className="text-sm text-gray-600 mt-1 bg-green-50 px-3 py-2 rounded-lg border border-green-100">💊 {a.prescription}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {a.status === 'pending' && (
                      <>
                        <button onClick={() => handleUpdate(a._id, 'confirmed')} className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1.5 rounded-lg font-medium">Confirm</button>
                        <button onClick={() => handleUpdate(a._id, 'cancelled')} className="text-xs bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1.5 rounded-lg font-medium">Cancel</button>
                      </>
                    )}
                    {a.status === 'confirmed' && (
                      <button onClick={() => setSelected(a)} className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded-lg font-medium">Complete</button>
                    )}
                  </div>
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

        {/* Complete Modal */}
        {selected && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-slide-up">
              <h3 className="text-lg font-bold text-gray-900 font-display mb-4">Complete Appointment</h3>
              <p className="text-sm text-gray-500 mb-4">Patient: <strong>{selected.patientId?.name}</strong></p>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
                  <textarea value={noteText} onChange={e => setNoteText(e.target.value)} rows={3} className="input-field resize-none" placeholder="Doctor's notes..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Prescription</label>
                  <textarea value={prescription} onChange={e => setPrescription(e.target.value)} rows={3} className="input-field resize-none" placeholder="Medications & instructions..." />
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setSelected(null)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={() => handleUpdate(selected._id, 'completed')} className="btn-primary flex-1">Mark Complete</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
};

export default DoctorAppointments;
