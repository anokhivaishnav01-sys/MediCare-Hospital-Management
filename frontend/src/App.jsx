import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import ProtectedRoute from './routes/ProtectedRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

import ERPModulePage from './pages/admin/ERPModulePage';
import StaffManagement from './pages/admin/StaffManagement';
import AuditLogs from './pages/admin/AuditLogs';

import ClinicalModulePage from './pages/clinical/ClinicalModulePage';
import LabTestsPage from './pages/lab/LabTestsPage';
import PatientRecords from './pages/patient/PatientRecords';
import StaffDashboard from './pages/staff/StaffDashboard';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDoctors from './pages/admin/AdminDoctors';
import AdminPatients from './pages/admin/AdminPatients';
import AdminAppointments from './pages/admin/AdminAppointments';

import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorPatients from './pages/doctor/DoctorPatients';
import DoctorProfile from './pages/doctor/DoctorProfile';

import PatientDashboard from './pages/patient/PatientDashboard';
import PatientAppointments from './pages/patient/PatientAppointments';
import BookAppointment from './pages/patient/BookAppointment';
import PatientProfile from './pages/patient/PatientProfile';

const App = () => {
  const { loading, isInitialized, user } = useAuth();

  if (!isInitialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner
          size="lg"
          text="Loading MediCare..."
        />
      </div>
    );
  }

  const dashboardPath = user
    ? `/${user.role}/dashboard`
    : '/';

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />

      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={dashboardPath} replace />
          ) : (
            <LoginPage />
          )
        }
      />

      <Route
        path="/register"
        element={
          user ? (
            <Navigate to={dashboardPath} replace />
          ) : (
            <RegisterPage />
          )
        }
      />

      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />

      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      {/* Admin */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/doctors"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDoctors />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/patients"
        element={
          <ProtectedRoute
            allowedRoles={[
              'admin',
              'receptionist',
              'nurse',
            ]}
          >
            <AdminPatients />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/appointments"
        element={
          <ProtectedRoute
            allowedRoles={[
              'admin',
              'receptionist',
            ]}
          >
            <AdminAppointments />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/staff"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <StaffManagement />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/departments"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ERPModulePage type="departments" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/pharmacy"
        element={
          <ProtectedRoute
            allowedRoles={['admin', 'pharmacist']}
          >
            <ERPModulePage type="medicines" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/lab-tests"
        element={
          <ProtectedRoute
            allowedRoles={[
              'admin',
              'lab-technician',
            ]}
          >
            <LabTestsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/billing"
        element={
          <ProtectedRoute
            allowedRoles={['admin', 'accountant']}
          >
            <ERPModulePage type="invoices" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/beds"
        element={
          <ProtectedRoute
            allowedRoles={['admin', 'nurse']}
          >
            <ERPModulePage type="beds" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/admissions"
        element={
          <ProtectedRoute
            allowedRoles={[
              'admin',
              'doctor',
              'nurse',
            ]}
          >
            <ERPModulePage type="admissions" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AuditLogs />
          </ProtectedRoute>
        }
      />

      {/* Doctor */}
      <Route
        path="/doctor/dashboard"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/appointments"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorAppointments />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/patients"
        element={
          <ProtectedRoute
            allowedRoles={['doctor', 'nurse']}
          >
            <DoctorPatients />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/profile"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/visits"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <ClinicalModulePage type="visits" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/prescriptions"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <ClinicalModulePage type="prescriptions" />
          </ProtectedRoute>
        }
      />

      {/* Pharmacy Desk */}
      <Route
        path="/pharmacist/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={['pharmacist']}
          >
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pharmacist/prescriptions"
        element={
          <ProtectedRoute
            allowedRoles={['pharmacist']}
          >
            <ClinicalModulePage type="prescriptions" />
          </ProtectedRoute>
        }
      />

      {/* Laboratory */}
      <Route
        path="/lab-technician/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={['lab-technician']}
          >
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/lab-technician/lab-tests"
        element={
          <ProtectedRoute
            allowedRoles={['lab-technician']}
          >
            <LabTestsPage />
          </ProtectedRoute>
        }
      />

      {/* Other Staff */}
      <Route
        path="/receptionist/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={['receptionist']}
          >
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/nurse/dashboard"
        element={
          <ProtectedRoute allowedRoles={['nurse']}>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/accountant/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={['accountant']}
          >
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      {/* Patient */}
      <Route
        path="/patient/dashboard"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient/appointments"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientAppointments />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient/book"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <BookAppointment />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient/profile"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient/records"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientRecords />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  );
};

export default App;
