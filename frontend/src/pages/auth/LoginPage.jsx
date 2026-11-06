import { useState } from 'react';

import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
} from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

import {
  Stethoscope,
  Eye,
  EyeOff,
  LogIn,
} from 'lucide-react';

const LoginPage = () => {
  const [searchParams] = useSearchParams();

  const registered =
    searchParams.get('registered') === 'true';

  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Handle login
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    const result = await login(
      form.email,
      form.password
    );

    setLoading(false);

    if (result.success) {
      const dashMap = {
        admin: '/admin/dashboard',
        doctor: '/doctor/dashboard',
        patient: '/patient/dashboard',
        receptionist: '/receptionist/dashboard',
        nurse: '/nurse/dashboard',
        pharmacist: '/pharmacist/dashboard',
        'lab-technician': '/lab-technician/dashboard',
        accountant: '/accountant/dashboard',
      };

      navigate(
        from ||
          dashMap[result.user.role] ||
          '/',
        {
          replace: true,
        }
      );
    }
  };

  // Demo credentials
  const fillDemo = (role) => {
    const creds = {
      admin: {
        email: 'admin@medicare.com',
        password: 'admin123',
      },

      doctor: {
        email: 'doctor@medicare.com',
        password: 'doctor123',
      },

      patient: {
        email: 'patient@medicare.com',
        password: 'patient123',
      },

      receptionist: {
        email: 'reception@medicare.com',
        password: 'staff123',
      },

      pharmacist: {
        email: 'pharmacy@medicare.com',
        password: 'staff123',
      },

      'lab-technician': {
        email: 'lab@medicare.com',
        password: 'staff123',
      },

      nurse: {
        email: 'nurse@medicare.com',
        password: 'staff123',
      },

      accountant: {
        email: 'accounts@medicare.com',
        password: 'staff123',
      },
    };

    setForm(creds[role]);
  };

  return (
    <div
      className="
        min-h-screen
        bg-gradient-to-br
        from-primary-50
        via-white
        to-blue-50
        flex
        items-center
        justify-center
        p-4
      "
    >
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link
            to="/"
            className="
              inline-flex
              items-center
              gap-2.5
              justify-center
            "
          >
            <div
              className="
                w-10
                h-10
                bg-primary-600
                rounded-xl
                flex
                items-center
                justify-center
              "
            >
              <Stethoscope
                size={20}
                className="text-white"
              />
            </div>

            <span
              className="
                text-2xl
                font-bold
                text-gray-900
                font-display
              "
            >
              MediCare
            </span>
          </Link>

          <h1
            className="
              text-2xl
              font-bold
              text-gray-900
              mt-6
              font-display
            "
          >
            Welcome back
          </h1>

          <p className="text-gray-500 mt-1">
            Sign in to your account
          </p>
        </div>

        {/* Registration Success Message */}
        {registered && (
          <div
            className="
              bg-green-50
              border
              border-green-200
              text-green-700
              px-4
              py-3
              rounded-xl
              mb-5
              text-sm
              text-center
            "
          >
            Registration successful!
            <br />
            A welcome email with your account details has been sent.
          </div>
        )}

        {/* Demo Buttons */}
        <div
          className="
            flex
            gap-2
            mb-5
            flex-wrap
          "
        >
          {[
            'admin',
            'doctor',
            'patient',
            'receptionist',
            'pharmacist',
            'lab-technician',
            'nurse',
            'accountant',
          ].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => fillDemo(role)}
              className="
                flex-1
                min-w-[80px]
                text-xs
                py-2
                border
                border-gray-200
                rounded-lg
                hover:bg-gray-50
                text-gray-600
                font-medium
                capitalize
                transition-colors
              "
            >
              Demo {role}
            </button>
          ))}
        </div>

        {/* Login Card */}
        <div className="card shadow-lg">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* Email */}
            <div>
              <label
                className="
                  block
                  text-sm
                  font-medium
                  text-gray-700
                  mb-1.5
                "
              >
                Email Address
              </label>

              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            {/* Password */}
            <div>
              <label
                className="
                  block
                  text-sm
                  font-medium
                  text-gray-700
                  mb-1.5
                "
              >
                Password
              </label>

              <div className="relative">
                <input
                  name="password"
                  type={
                    showPass
                      ? 'text'
                      : 'password'
                  }
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="input-field pr-10"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPass(!showPass)
                  }
                  className="
                    absolute
                    right-3
                    top-1/2
                    -translate-y-1/2
                    text-gray-400
                    hover:text-gray-600
                  "
                >
                  {showPass ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="
                btn-primary
                w-full
                flex
                items-center
                justify-center
                gap-2
                py-3
              "
            >
              {loading ? (
                <span
                  className="
                    w-5
                    h-5
                    border-2
                    border-white/30
                    border-t-white
                    rounded-full
                    animate-spin
                  "
                />
              ) : (
                <LogIn size={18} />
              )}

              {loading
                ? 'Signing in...'
                : 'Sign In'}
            </button>

          </form>
        </div>

        {/* Forgot Password */}
        <div className="text-right mt-3">
          <Link
            to="/forgot-password"
            className="
              text-sm
              text-primary-600
              hover:underline
            "
          >
            Forgot password?
          </Link>
        </div>

        {/* Register */}
        <p
          className="
            text-center
            text-sm
            text-gray-500
            mt-5
          "
        >
          Don't have an account?{' '}

          <Link
            to="/register"
            className="
              text-primary-600
              font-semibold
              hover:underline
            "
          >
            Create one
          </Link>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;