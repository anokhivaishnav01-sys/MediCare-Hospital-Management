import { useState, useEffect, useCallback } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { patientAPI } from '../../services/api';
import { Search, Heart, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const AdminPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await patientAPI.getAll({ search, page, limit: 10 });
      setPatients(data.patients);
      setTotal(data.total);
      setPages(data.pages);
    } catch { toast.error('Failed to load patients'); }
    setLoading(false);
  }, [search, page]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  return (
    <SidebarLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-display">Patients</h1>
            <p className="text-gray-500 text-sm">{total} registered patients</p>
          </div>
          <button onClick={fetchPatients} className="btn-secondary flex items-center gap-2 self-start">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="card">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search patients..." className="input-field pl-9" />
          </div>
        </div>

        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
            ) : patients.length === 0 ? (
              <EmptyState title="No patients found" icon={Heart} />
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Patient ID', 'Patient', 'Age / Gender', 'Blood Group', 'Allergies', 'Joined'].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase py-3.5 px-5">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {patients.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-5">
                        <span className="inline-flex items-center justify-center min-w-10 px-2 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold text-sm">
                          {p.patientNumber || '—'}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={p.userId?.name || '?'} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{p.userId?.name}</p>
                            <p className="text-xs text-gray-400">{p.userId?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-sm text-gray-600">
                        {p.age ? `${p.age} yrs` : '—'} {p.gender ? `/ ${p.gender}` : ''}
                      </td>
                      <td className="py-4 px-5">
                        {p.bloodGroup ? (
                          <span className="badge bg-red-100 text-red-700">{p.bloodGroup}</span>
                        ) : '—'}
                      </td>
                      <td className="py-4 px-5 text-sm text-gray-500">
                        {p.allergies?.length ? p.allergies.slice(0, 2).join(', ') : '—'}
                      </td>
                      <td className="py-4 px-5 text-sm text-gray-500">
                        {format(new Date(p.createdAt), 'MMM d, yyyy')}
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
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary py-1.5 px-3 text-sm disabled:opacity-40">Prev</button>
                <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="btn-secondary py-1.5 px-3 text-sm disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
};

export default AdminPatients;
