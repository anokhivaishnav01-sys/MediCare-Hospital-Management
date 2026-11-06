import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarLayout from '../../components/layout/SidebarLayout';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { doctorAPI, appointmentAPI } from '../../services/api';
import { Search, Calendar, Clock, CheckCircle, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM',
  '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM',
  '04:30 PM', '05:00 PM',
];

const APPOINTMENT_TYPES = ['consultation', 'follow-up', 'routine-checkup', 'emergency'];

const BookAppointment = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [form, setForm] = useState({ date: '', time: '', type: 'consultation', symptoms: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const { data } = await doctorAPI.getAll({ search, limit: 20 });
        setDoctors(data.doctors);
      } catch { toast.error('Failed to load doctors'); }
      setLoading(false);
    };
    fetchDoctors();
  }, [search]);

  const handleBook = async () => {
    if (!form.date) return toast.error('Please select a date');
    if (!form.time) return toast.error('Please select a time slot');
    setSubmitting(true);
    try {
      await appointmentAPI.book({ doctorId: selectedDoctor.userId._id, ...form });
      toast.success('Appointment booked successfully!');
      navigate('/patient/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    }
    setSubmitting(false);
  };

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <SidebarLayout>
      <div className="space-y-6 animate-fade-in max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-display">Book an Appointment</h1>
          <p className="text-gray-500 text-sm mt-1">Find a doctor and schedule your visit</p>
        </div>

        {/* Steps Indicator */}
        <div className="flex items-center gap-0">
          {[{ n: 1, label: 'Choose Doctor' }, { n: 2, label: 'Select Time' }, { n: 3, label: 'Confirm' }].map(({ n, label }, i) => (
            <div key={n} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= n ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                  {step > n ? <CheckCircle size={18} /> : n}
                </div>
                <span className={`text-xs mt-1.5 font-medium ${step >= n ? 'text-primary-600' : 'text-gray-400'}`}>{label}</span>
              </div>
              {i < 2 && <div className={`flex-1 h-0.5 mx-2 mb-5 ${step > n ? 'bg-primary-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Choose Doctor */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="card">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or specialization..." className="input-field pl-9" />
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {doctors.map(d => (
                  <div
                    key={d._id}
                    onClick={() => { setSelectedDoctor(d); setStep(2); }}
                    className={`card cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5 border-2 ${selectedDoctor?._id === d._id ? 'border-primary-500' : 'border-transparent'}`}
                  >
                    <div className="flex items-start gap-4">
                      <Avatar name={d.userId?.name || '?'} size="lg" />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900">Dr. {d.userId?.name}</h3>
                        <p className="text-sm text-primary-600 font-medium">{d.specialization}</p>
                        <p className="text-xs text-gray-400">{d.qualification}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs text-gray-500">{d.experience} yrs exp.</span>
                          <span className="flex items-center gap-1 text-xs text-gray-500"><Star size={11} className="text-yellow-400 fill-yellow-400" /> {d.rating || 'New'}</span>
                          <span className="text-xs font-semibold text-green-700">${d.consultationFee}</span>
                        </div>
                      </div>
                      <span className={`badge shrink-0 ${d.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {d.isAvailable ? 'Available' : 'Busy'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Date & Time */}
        {step === 2 && selectedDoctor && (
          <div className="space-y-4">
            {/* Selected Doctor Summary */}
            <div className="card flex items-center gap-4 bg-primary-50 border border-primary-100">
              <Avatar name={selectedDoctor.userId?.name || '?'} size="md" />
              <div>
                <p className="font-semibold text-gray-900">Dr. {selectedDoctor.userId?.name}</p>
                <p className="text-sm text-primary-600">{selectedDoctor.specialization} · ${selectedDoctor.consultationFee}/visit</p>
              </div>
              <button onClick={() => setStep(1)} className="ml-auto text-sm text-primary-600 hover:underline">Change</button>
            </div>

            <div className="card space-y-5">
              {/* Appointment Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Appointment Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {APPOINTMENT_TYPES.map(t => (
                    <button key={t} onClick={() => setForm(p => ({ ...p, type: t }))}
                      className={`py-2.5 px-3 rounded-xl text-sm font-medium border-2 transition-all capitalize ${form.type === t ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                      {t.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5"><Calendar size={14} /> Select Date</label>
                <input type="date" min={minDate} value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="input-field max-w-xs" />
              </div>

              {/* Time Slots */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5"><Clock size={14} /> Select Time Slot</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {TIME_SLOTS.map(t => (
                    <button key={t} onClick={() => setForm(p => ({ ...p, time: t }))}
                      className={`py-2 px-1 rounded-lg text-xs font-medium border-2 transition-all ${form.time === t ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Symptoms */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Symptoms / Reason (optional)</label>
                <textarea value={form.symptoms} onChange={e => setForm(p => ({ ...p, symptoms: e.target.value }))} rows={3} className="input-field resize-none" placeholder="Describe your symptoms or reason for visit..." />
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary">Back</button>
              <button onClick={() => { if (!form.date || !form.time) { toast.error('Please select date and time'); return; } setStep(3); }} className="btn-primary">Continue</button>
            </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 3 && selectedDoctor && (
          <div className="space-y-4">
            <div className="card space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 font-display">Confirm Appointment</h2>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                {[
                  { label: 'Doctor', value: `Dr. ${selectedDoctor.userId?.name}` },
                  { label: 'Specialization', value: selectedDoctor.specialization },
                  { label: 'Date', value: form.date },
                  { label: 'Time', value: form.time },
                  { label: 'Type', value: form.type },
                  { label: 'Consultation Fee', value: `$${selectedDoctor.consultationFee}` },
                  { label: 'Symptoms', value: form.symptoms || 'Not specified' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-start">
                    <span className="text-sm text-gray-400 w-32 shrink-0">{label}</span>
                    <span className="text-sm font-medium text-gray-800 text-right capitalize">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="btn-secondary">Back</button>
              <button onClick={handleBook} disabled={submitting} className="btn-primary flex items-center gap-2">
                {submitting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <CheckCircle size={16} />}
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
};

export default BookAppointment;
