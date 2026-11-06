import { useState, useEffect } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { doctorAPI, userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Save, User } from 'lucide-react';
import toast from 'react-hot-toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', phone: '' });
  const [docForm, setDocForm] = useState({
    specialization: '', qualification: '', experience: 0,
    consultationFee: 0, bio: '', department: '', isAvailable: true,
  });
  const [availability, setAvailability] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await doctorAPI.getMyProfile();
        const d = data.doctor;
        setUserForm({ name: d.userId?.name || '', phone: d.userId?.phone || '' });
        setDocForm({
          specialization: d.specialization || '',
          qualification: d.qualification || '',
          experience: d.experience || 0,
          consultationFee: d.consultationFee || 0,
          bio: d.bio || '',
          department: d.department || '',
          isAvailable: d.isAvailable ?? true,
        });
        setAvailability(d.availability || []);
      } catch { toast.error('Failed to load profile'); }
      setLoading(false);
    };
    load();
  }, []);

  const toggleDay = (day) => {
    setAvailability(prev => {
      const exists = prev.find(a => a.day === day);
      if (exists) return prev.filter(a => a.day !== day);
      return [...prev, { day, startTime: '09:00', endTime: '17:00' }];
    });
  };

  const updateTime = (day, field, value) => {
    setAvailability(prev => prev.map(a => a.day === day ? { ...a, [field]: value } : a));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await userAPI.updateProfile(userForm);
      await doctorAPI.updateProfile({ ...docForm, availability });
      updateUser({ ...user, name: userForm.name, phone: userForm.phone });
      toast.success('Profile updated successfully!');
    } catch { toast.error('Failed to save profile'); }
    setSaving(false);
  };

  if (loading) return <SidebarLayout><div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div></SidebarLayout>;

  return (
    <SidebarLayout>
      <div className="space-y-6 animate-fade-in max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">My Profile</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your professional information</p>
        </div>

        {/* Avatar section */}
        <div className="card flex items-center gap-5">
          <Avatar name={user?.name || ''} size="xl" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Dr. {user?.name}</h2>
            <p className="text-gray-500">{user?.email}</p>
            <span className="badge bg-blue-100 text-blue-700 mt-1">{docForm.specialization || 'Doctor'}</span>
          </div>
        </div>

        {/* Personal Info */}
        <div className="card space-y-4">
          <h2 className="text-base font-semibold text-gray-900 font-display flex items-center gap-2"><User size={16} /> Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <input value={userForm.name} onChange={e => setUserForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="Dr. John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
              <input value={userForm.phone} onChange={e => setUserForm(p => ({ ...p, phone: e.target.value }))} className="input-field" placeholder="+1 234 567 8900" />
            </div>
          </div>
        </div>

        {/* Professional Info */}
        <div className="card space-y-4">
          <h2 className="text-base font-semibold text-gray-900 font-display">Professional Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Specialization', key: 'specialization', placeholder: 'e.g. Cardiology' },
              { label: 'Qualification', key: 'qualification', placeholder: 'e.g. MBBS, MD' },
              { label: 'Department', key: 'department', placeholder: 'e.g. Cardiology Dept.' },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                <input value={docForm[key]} onChange={e => setDocForm(p => ({ ...p, [key]: e.target.value }))} className="input-field" placeholder={placeholder} />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Experience (years)</label>
              <input type="number" min="0" value={docForm.experience} onChange={e => setDocForm(p => ({ ...p, experience: Number(e.target.value) }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Consultation Fee ($)</label>
              <input type="number" min="0" value={docForm.consultationFee} onChange={e => setDocForm(p => ({ ...p, consultationFee: Number(e.target.value) }))} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
              <textarea value={docForm.bio} onChange={e => setDocForm(p => ({ ...p, bio: e.target.value }))} rows={3} className="input-field resize-none" placeholder="Brief description about yourself..." />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="isAvailable" checked={docForm.isAvailable} onChange={e => setDocForm(p => ({ ...p, isAvailable: e.target.checked }))} className="w-4 h-4 rounded accent-primary-600" />
            <label htmlFor="isAvailable" className="text-sm font-medium text-gray-700">Available for appointments</label>
          </div>
        </div>

        {/* Availability */}
        <div className="card space-y-4">
          <h2 className="text-base font-semibold text-gray-900 font-display">Weekly Availability</h2>
          <div className="space-y-3">
            {DAYS.map(day => {
              const slot = availability.find(a => a.day === day);
              return (
                <div key={day} className="flex flex-wrap items-center gap-3">
                  <button onClick={() => toggleDay(day)} className={`w-28 text-sm font-medium py-2 px-3 rounded-lg border transition-colors ${slot ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
                    {day.slice(0, 3)}
                  </button>
                  {slot && (
                    <>
                      <input type="time" value={slot.startTime} onChange={e => updateTime(day, 'startTime', e.target.value)} className="input-field w-32 text-sm" />
                      <span className="text-gray-400 text-sm">to</span>
                      <input type="time" value={slot.endTime} onChange={e => updateTime(day, 'endTime', e.target.value)} className="input-field w-32 text-sm" />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </SidebarLayout>
  );
};

export default DoctorProfile;
