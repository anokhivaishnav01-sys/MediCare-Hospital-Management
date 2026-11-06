import { useState, useEffect, useCallback } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { doctorAPI } from '../../services/api';
import { Search, Stethoscope, Star, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await doctorAPI.getAll({ search, page, limit: 10 });
      setDoctors(data.doctors);
      setTotal(data.total);
      setPages(data.pages);
    } catch { toast.error('Failed to load doctors'); }
    setLoading(false);
  }, [search, page]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  return (
    <SidebarLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-display">Doctors</h1>
            <p className="text-gray-500 text-sm">{total} registered doctors</p>
          </div>
          <button onClick={fetchDoctors} className="btn-secondary flex items-center gap-2 self-start">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="card">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search doctors..." className="input-field pl-9" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-3 flex justify-center py-16"><LoadingSpinner size="lg" /></div>
          ) : doctors.length === 0 ? (
            <div className="col-span-3"><EmptyState title="No doctors found" icon={Stethoscope} /></div>
          ) : (
            doctors.map((d) => (
              <div key={d._id} className="card hover:shadow-md transition-all hover:-translate-y-0.5">
                <div className="flex items-start gap-4">
                  <Avatar name={d.userId?.name || '?'} size="lg" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{d.userId?.name}</h3>
                    <p className="text-sm text-primary-600 font-medium">{d.specialization}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{d.qualification}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{d.experience}</p>
                    <p className="text-xs text-gray-400">Years Exp.</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{d.totalPatients}</p>
                    <p className="text-xs text-gray-400">Patients</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Star size={12} className="text-yellow-400 fill-yellow-400" />
                      <p className="text-lg font-bold text-gray-900">{d.rating || '—'}</p>
                    </div>
                    <p className="text-xs text-gray-400">Rating</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className={`badge ${d.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {d.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                  <span className="text-sm font-semibold text-primary-600">${d.consultationFee}/visit</span>
                </div>
              </div>
            ))
          )}
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Previous</button>
            <span className="text-sm text-gray-500">Page {page} of {pages}</span>
            <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Next</button>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
};

export default AdminDoctors;
