import { useState, useEffect } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { patientAPI, userAPI, authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Save, Plus, Trash2, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

const PatientProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [userForm, setUserForm] = useState({ name: '', phone: '' });
  const [patientForm, setPatientForm] = useState({ age: '', gender: '', bloodGroup: '' });
  const [address, setAddress] = useState({ street: '', city: '', state: '', zipCode: '' });
  const [emergency, setEmergency] = useState({ name: '', phone: '', relationship: '' });
  const [allergies, setAllergies] = useState([]);
  const [newAllergy, setNewAllergy] = useState('');
  const [medHistory, setMedHistory] = useState([]);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await patientAPI.getMyProfile();
        const p = data.patient;
        setUserForm({ name: p.userId?.name || '', phone: p.userId?.phone || '' });
        setPatientForm({ age: p.age || '', gender: p.gender || '', bloodGroup: p.bloodGroup || '' });
        setAddress(p.address || { street: '', city: '', state: '', zipCode: '' });
        setEmergency(p.emergencyContact || { name: '', phone: '', relationship: '' });
        setAllergies(p.allergies || []);
        setMedHistory(p.medicalHistory || []);
      } catch { toast.error('Failed to load profile'); }
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await userAPI.updateProfile(userForm);
      await patientAPI.updateProfile({ ...patientForm, address, emergencyContact: emergency, allergies });
      updateUser({ ...user, name: userForm.name, phone: userForm.phone });
      toast.success('Profile updated!');
    } catch { toast.error('Failed to save'); }
    setSaving(false);
  };

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) return toast.error('Passwords do not match');
    if (passwordForm.newPassword.length < 6) return toast.error('Password too short');
    setSaving(true);
    try {
      await authAPI.updatePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
    setSaving(false);
  };

  if (loading) return <SidebarLayout><div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div></SidebarLayout>;

  const tabs = ['personal', 'medical', 'security'];

  return (
    <SidebarLayout>
      <div className="space-y-6 animate-fade-in max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">My Profile</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your personal and medical information</p>
        </div>

        <div className="card flex items-center gap-5">
          <Avatar name={user?.name || ''} size="xl" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
            <p className="text-gray-400 text-sm">{user?.email}</p>
            <span className="badge bg-teal-100 text-teal-700 mt-1">Patient</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {tabs.map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Personal Tab */}
        {activeTab === 'personal' && (
          <div className="space-y-5">
            <div className="card space-y-4">
              <h2 className="text-base font-semibold text-gray-900 font-display">Personal Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input value={userForm.name} onChange={e => setUserForm(p => ({ ...p, name: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                  <input value={userForm.phone} onChange={e => setUserForm(p => ({ ...p, phone: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Age</label>
                  <input type="number" min="0" value={patientForm.age} onChange={e => setPatientForm(p => ({ ...p, age: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Gender</label>
                  <select value={patientForm.gender} onChange={e => setPatientForm(p => ({ ...p, gender: e.target.value }))} className="input-field">
                    <option value="">Select</option>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Blood Group</label>
                  <select value={patientForm.bloodGroup} onChange={e => setPatientForm(p => ({ ...p, bloodGroup: e.target.value }))} className="input-field">
                    <option value="">Select</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="text-base font-semibold text-gray-900 font-display">Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Street</label>
                  <input value={address.street} onChange={e => setAddress(p => ({ ...p, street: e.target.value }))} className="input-field" placeholder="123 Main St" />
                </div>
                {[['city','City'],['state','State'],['zipCode','Zip Code']].map(([k, l]) => (
                  <div key={k}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{l}</label>
                    <input value={address[k]} onChange={e => setAddress(p => ({ ...p, [k]: e.target.value }))} className="input-field" />
                  </div>
                ))}
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="text-base font-semibold text-gray-900 font-display">Emergency Contact</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[['name','Name'],['phone','Phone'],['relationship','Relationship']].map(([k, l]) => (
                  <div key={k}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{l}</label>
                    <input value={emergency[k]} onChange={e => setEmergency(p => ({ ...p, [k]: e.target.value }))} className="input-field" />
                  </div>
                ))}
              </div>
            </div>

            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}

        {/* Medical Tab */}
        {activeTab === 'medical' && (
          <div className="space-y-5">
            <div className="card space-y-4">
              <h2 className="text-base font-semibold text-gray-900 font-display">Allergies</h2>
              <div className="flex gap-2">
                <input value={newAllergy} onChange={e => setNewAllergy(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && newAllergy.trim()) { setAllergies(p => [...p, newAllergy.trim()]); setNewAllergy(''); } }} className="input-field" placeholder="Type allergy and press Enter" />
                <button onClick={() => { if (newAllergy.trim()) { setAllergies(p => [...p, newAllergy.trim()]); setNewAllergy(''); } }} className="btn-primary flex items-center gap-1 shrink-0"><Plus size={16} /></button>
              </div>
              <div className="flex flex-wrap gap-2">
                {allergies.map((al, i) => (
                  <span key={i} className="badge bg-orange-100 text-orange-700 gap-1.5">
                    {al}
                    <button onClick={() => setAllergies(p => p.filter((_, j) => j !== i))} className="hover:text-orange-900"><Trash2 size={11} /></button>
                  </span>
                ))}
                {allergies.length === 0 && <p className="text-sm text-gray-400">No allergies listed</p>}
              </div>
            </div>

            <div className="card space-y-3">
              <h2 className="text-base font-semibold text-gray-900 font-display">Medical History</h2>
              {medHistory.length === 0 ? <p className="text-sm text-gray-400">No medical history recorded</p> : (
                <div className="space-y-2">
                  {medHistory.map((m, i) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-3">
                      <p className="font-medium text-gray-800 text-sm">{m.condition}</p>
                      {m.notes && <p className="text-xs text-gray-500 mt-0.5">{m.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
              Save Changes
            </button>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="card space-y-4">
            <h2 className="text-base font-semibold text-gray-900 font-display flex items-center gap-2"><Lock size={16} /> Change Password</h2>
            {[['currentPassword','Current Password'],['newPassword','New Password'],['confirmPassword','Confirm New Password']].map(([k, l]) => (
              <div key={k}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{l}</label>
                <input type="password" value={passwordForm[k]} onChange={e => setPasswordForm(p => ({ ...p, [k]: e.target.value }))} className="input-field" placeholder="••••••••" />
              </div>
            ))}
            <button onClick={handlePasswordChange} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Lock size={16} />}
              Update Password
            </button>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
};

export default PatientProfile;
