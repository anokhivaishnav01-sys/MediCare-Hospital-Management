import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Stethoscope, Eye, EyeOff, UserPlus } from 'lucide-react';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'patient', phone: '', specialization: '', qualification: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => { setError(''); setForm((p) => ({ ...p, [e.target.name]: e.target.value })); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    // FIX: Prevent client-side admin registration — block it even if someone edits the DOM
    if (form.role === 'admin') return setError('Admin accounts cannot be created via registration.');
    setLoading(true);
    const { confirmPassword, ...data } = form;
    // Strip specialization/qualification if not a doctor
    if (data.role !== 'doctor') {
      delete data.specialization;
      delete data.qualification;
    }
    const result = await register(data);

    setLoading(false);

    if (result.success) {
      navigate(
        `/login?registered=true&email=${encodeURIComponent(data.email)}`,
        { replace: true },
      );
      return;
    }

    setError(result.message || 'Registration failed. Please try again.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 justify-center">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
              <Stethoscope size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900 font-display">MediCare</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-6 font-display">Create your account</h1>
          <p className="text-gray-500 mt-1">Join the MediCare platform today</p>
        </div>

        <div className="card shadow-lg">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection — FIX: removed 'admin' option */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">I am a</label>
              <div className="grid grid-cols-2 gap-3">
                {['patient', 'doctor'].map((r) => (
                  <label
                    key={r}
                    className={`flex flex-col items-center justify-center p-3 border-2 rounded-xl cursor-pointer transition-all ${form.role === r ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <input type="radio" name="role" value={r} checked={form.role === r} onChange={handleChange} className="sr-only" />
                    <span className="text-lg mb-0.5">{r === 'patient' ? '🏥' : '⚕️'}</span>
                    <span className={`text-sm font-medium capitalize ${form.role === r ? 'text-primary-700' : 'text-gray-600'}`}>{r}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <input name="name" type="text" value={form.name} onChange={handleChange} required
                placeholder="John Doe" className="input-field" />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required
                placeholder="you@example.com" className="input-field" />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
              <input name="phone" type="tel" value={form.phone} onChange={handleChange}
                placeholder="+1 234 567 8900" className="input-field" />
            </div>

            {/* Doctor-only fields */}
            {form.role === 'doctor' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-blue-50 rounded-xl">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Specialization</label>
                  <input name="specialization" value={form.specialization} onChange={handleChange} required={form.role === 'doctor'}
                    placeholder="e.g. Cardiology" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Qualification</label>
                  <input name="qualification" value={form.qualification} onChange={handleChange} required={form.role === 'doctor'}
                    placeholder="e.g. MBBS, MD" className="input-field" />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input name="password" type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={handleChange} required placeholder="••••••••" className="input-field pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
              <input name="confirmPassword" type="password" value={form.confirmPassword}
                onChange={handleChange} required placeholder="••••••••" className="input-field" />
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              {loading
                ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <UserPlus size={18} />}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
