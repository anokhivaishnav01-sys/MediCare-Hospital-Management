import { useState, useEffect, useCallback } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { patientAPI } from '../../services/api';
import { Search, Heart } from 'lucide-react';
import toast from 'react-hot-toast';

const DoctorPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await patientAPI.getAll({ search, page, limit: 12 });
      setPatients(data.patients);
      setTotal(data.total);
      setPages(data.pages || 1);
    } catch { toast.error('Failed to load patients'); }
    setLoading(false);
  }, [search, page]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  return (
    <SidebarLayout>
      <div className="space-y-5 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">Patients</h1>
          <p className="text-gray-500 text-sm">{total} registered patients</p>
        </div>

        <div className="card">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search patients..." className="input-field pl-9" />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : patients.length === 0 ? (
          <EmptyState title="No patients found" icon={Heart} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {patients.map(p => (
              <div key={p._id} className="card hover:shadow-md transition-all">
                <div className="flex items-start gap-3 mb-4">
                  <Avatar name={p.userId?.name || '?'} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{p.userId?.name}</p>
                    <p className="text-xs text-gray-400 truncate">{p.userId?.email}</p>
                  </div>
                  {p.bloodGroup && <span className="badge bg-red-100 text-red-700 shrink-0">{p.bloodGroup}</span>}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-xs text-gray-400">Age</p>
                    <p className="font-medium text-gray-700">{p.age ? `${p.age} yrs` : '—'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-xs text-gray-400">Gender</p>
                    <p className="font-medium text-gray-700">{p.gender || '—'}</p>
                  </div>
                </div>
                {p.allergies?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-400 mb-1">Allergies</p>
                    <div className="flex flex-wrap gap-1">
                      {p.allergies.slice(0, 3).map((al, i) => (
                        <span key={i} className="badge bg-orange-100 text-orange-700 text-xs">{al}</span>
                      ))}
                    </div>
                  </div>
                )}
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

export default DoctorPatients;
