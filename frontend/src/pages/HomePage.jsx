import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import {
  Calendar, Shield, Users, Clock, Stethoscope, Heart, Activity,
  ArrowRight, CheckCircle, Star, MapPin, GraduationCap, Briefcase,
} from 'lucide-react';

const features = [
  { icon: Calendar, title: 'Easy Appointment Booking', desc: 'Schedule appointments with top specialists in seconds, from any device.', color: 'blue' },
  { icon: Shield, title: 'Secure & Private', desc: 'Your medical data is protected with enterprise-grade security and encryption.', color: 'green' },
  { icon: Users, title: 'Expert Doctors', desc: 'Access a network of verified, experienced medical professionals.', color: 'purple' },
  { icon: Clock, title: '24/7 Access', desc: 'Manage your health records and appointments anytime, anywhere.', color: 'yellow' },
  { icon: Activity, title: 'Health Analytics', desc: 'Track your health journey with insightful dashboards and reports.', color: 'teal' },
  { icon: Heart, title: 'Patient-Centered', desc: 'Everything designed to put patients first with a seamless experience.', color: 'red' },
];

const stats = [
  { value: '10,000+', label: 'Patients Served' },
  { value: '500+', label: 'Expert Doctors' },
  { value: '50+', label: 'Specializations' },
  { value: '99.9%', label: 'Uptime' },
];

// Sample doctors for the public Doctors section
const sampleDoctors = [
  { name: 'Dr. Sarah Johnson', specialization: 'Cardiologist', experience: 12, rating: 4.9, patients: 1800, qualification: 'MBBS, MD (Cardiology)', color: 'blue' },
  { name: 'Dr. Raj Patel', specialization: 'Neurologist', experience: 9, rating: 4.8, patients: 1400, qualification: 'MBBS, DM (Neurology)', color: 'purple' },
  { name: 'Dr. Emily Chen', specialization: 'Pediatrician', experience: 7, rating: 4.9, patients: 2200, qualification: 'MBBS, MD (Pediatrics)', color: 'teal' },
  { name: 'Dr. Ahmed Khan', specialization: 'Orthopedic Surgeon', experience: 15, rating: 4.7, patients: 1600, qualification: 'MBBS, MS (Ortho)', color: 'green' },
  { name: 'Dr. Priya Sharma', specialization: 'Dermatologist', experience: 6, rating: 4.8, patients: 900, qualification: 'MBBS, MD (Dermatology)', color: 'pink' },
  { name: 'Dr. James Wilson', specialization: 'General Physician', experience: 10, rating: 4.6, patients: 3100, qualification: 'MBBS, MD', color: 'yellow' },
];

const colorMap = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600',
  purple: 'bg-purple-50 text-purple-600',
  yellow: 'bg-yellow-50 text-yellow-600',
  teal: 'bg-teal-50 text-teal-600',
  red: 'bg-red-50 text-red-600',
  pink: 'bg-pink-50 text-pink-600',
};

const avatarColors = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  purple: 'bg-purple-500',
  yellow: 'bg-yellow-500',
  teal: 'bg-teal-500',
  pink: 'bg-pink-500',
};

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-28 pb-20 px-4 bg-gradient-to-br from-primary-50 via-white to-blue-50">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            <Activity size={14} />
            <span>Modern Healthcare Management</span>
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 font-display leading-tight mb-6">
            Your Health,{' '}
            <span className="text-primary-600">Managed</span>
            <br />
            Effortlessly
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            A comprehensive hospital management platform connecting patients, doctors, and administrators in one seamless experience.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link to={`/${user.role}/dashboard`} className="btn-primary text-base px-8 py-3.5 inline-flex items-center gap-2">
                Go to Dashboard <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary text-base px-8 py-3.5 inline-flex items-center gap-2">
                  Get Started Free <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn-secondary text-base px-8 py-3.5">
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-2 mt-8 text-sm text-gray-500">
            <div className="flex -space-x-2">
              {['S', 'R', 'A', 'K'].map((n, i) => (
                <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-white ${['bg-blue-500','bg-green-500','bg-purple-500','bg-teal-500'][i]}`}>{n}</div>
              ))}
            </div>
            <span>Trusted by <strong className="text-gray-700">500+</strong> healthcare professionals</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-4xl font-bold text-white font-display">{value}</p>
                <p className="text-primary-200 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-gray-900 font-display mb-4">Everything You Need</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">Powerful tools for every stakeholder in the healthcare ecosystem.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
                <div className={`${colorMap[color]} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors Section — FIX: was missing, navbar linked to #doctors but section didn't exist */}
      <section id="doctors" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <Stethoscope size={14} />
              <span>Our Medical Team</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 font-display mb-4">Meet Our Expert Doctors</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Board-certified specialists with years of experience dedicated to your health.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sampleDoctors.map((doc) => (
              <div key={doc.name} className="card hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col">
                {/* Avatar + name */}
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-14 h-14 rounded-2xl ${avatarColors[doc.color]} flex items-center justify-center text-white font-bold text-lg flex-shrink-0`}>
                    {doc.name.split(' ').filter(w => w !== 'Dr.').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{doc.name}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${colorMap[doc.color]}`}>
                      {doc.specialization}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4 flex-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <GraduationCap size={14} className="text-gray-400 flex-shrink-0" />
                    <span>{doc.qualification}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Briefcase size={14} className="text-gray-400 flex-shrink-0" />
                    <span>{doc.experience} years experience</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Users size={14} className="text-gray-400 flex-shrink-0" />
                    <span>{doc.patients.toLocaleString()}+ patients</span>
                  </div>
                </div>

                {/* Rating + CTA */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-semibold text-gray-700">{doc.rating}</span>
                    <span className="text-xs text-gray-400">/ 5.0</span>
                  </div>
                  <Link to="/register" className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1">
                    Book Now <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/register" className="btn-primary inline-flex items-center gap-2">
              View All Doctors <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-gray-900 font-display mb-4">How It Works</h2>
            <p className="text-gray-500 text-lg">Get started in 3 simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Account', desc: 'Register as a patient or doctor in under 2 minutes.' },
              { step: '02', title: 'Find Your Doctor', desc: 'Browse specialists by department, availability, and rating.' },
              { step: '03', title: 'Book & Manage', desc: 'Schedule appointments and manage your health journey.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="text-6xl font-bold text-primary-100 font-display mb-4">{step}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section — FIX: was missing, navbar linked to #about but section didn't exist */}
      <section id="about" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            {/* Left — Text */}
            <div>
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <Heart size={14} />
                <span>About MediCare</span>
              </div>
              <h2 className="text-4xl font-bold text-gray-900 font-display mb-6">
                Healthcare Reimagined for the Digital Age
              </h2>
              <p className="text-gray-500 text-lg leading-relaxed mb-6">
                MediCare is a comprehensive hospital management platform built to bridge the gap between patients and healthcare providers. We believe quality healthcare should be accessible, transparent, and stress-free.
              </p>
              <p className="text-gray-500 leading-relaxed mb-8">
                Our platform streamlines appointment scheduling, medical records management, doctor-patient communication, and administrative workflows — all in one secure, HIPAA-compliant system.
              </p>
              <div className="space-y-3">
                {[
                  'End-to-end encrypted patient data',
                  'Real-time appointment management',
                  'Multi-role access: Admin, Doctor, Patient',
                  'Instant notifications and reminders',
                ].map((point) => (
                  <div key={point} className="flex items-center gap-3">
                    <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                    <span className="text-gray-700 font-medium">{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Cards */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Users, label: 'Patients', value: '10,000+', color: 'blue', desc: 'active patients on platform' },
                { icon: Stethoscope, label: 'Doctors', value: '500+', color: 'purple', desc: 'verified specialists' },
                { icon: Calendar, label: 'Appointments', value: '50,000+', color: 'teal', desc: 'booked successfully' },
                { icon: Star, label: 'Rating', value: '4.9 / 5', color: 'yellow', desc: 'average patient rating' },
              ].map(({ icon: Icon, label, value, color, desc }) => (
                <div key={label} className="card flex flex-col items-start gap-3">
                  <div className={`${colorMap[color]} w-10 h-10 rounded-xl flex items-center justify-center`}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 font-display">{value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white font-display mb-4">Ready to Transform Healthcare?</h2>
          <p className="text-primary-200 text-lg mb-8">Join thousands of patients and healthcare professionals using MediCare today.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-3.5 rounded-xl hover:bg-primary-50 transition-colors text-base shadow-lg">
            Get Started Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
              <Stethoscope size={14} className="text-white" />
            </div>
            <span className="text-white font-bold font-display">MediCare</span>
          </div>
          <p className="text-sm">© 2024 MediCare Hospital Management System. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
