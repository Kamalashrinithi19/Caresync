import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import ProtectedRoute from './components/ProtectedRoute';
import PatientLayout from './components/layout/PatientLayout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';

// Import Patient Pages
import Overview from './pages/patient/Overview';
import Profile from './pages/patient/Profile';
import Vitals from './pages/patient/Vitals';
import Medications from './pages/patient/Medications';
import Reports from './pages/patient/Reports';
import RiskAnalysis from './pages/patient/RiskAnalysis';
import Doctors from './pages/patient/Doctors';
import CalendarPage from './pages/patient/Calendar';

// Import Doctor Pages
import DoctorLayout from './components/layout/DoctorLayout';
import MyPatients from './pages/doctor/MyPatients';
import AddPatient from './pages/doctor/AddPatient';
import PatientDetail from './pages/doctor/PatientDetail';
import { DoctorSchedule, DoctorReports, DoctorMLInfo } from './pages/doctor/Placeholders';

const DashboardRedirect: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  
  if (user.role === 'DOCTOR') return <Navigate to="/doctor" replace />;
  if (user.role === 'PATIENT') return <Navigate to="/patient/overview" replace />;
  
  return <Navigate to="/login" replace />;
};

const RoleRedirect: React.FC<{ patientPath: string; doctorPath: string }> = ({ patientPath, doctorPath }) => {
  const { user, isAuthenticated } = useAuthStore();
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'DOCTOR' ? doctorPath : patientPath} replace />;
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Patient Dashboard with Layout */}
        <Route 
          path="/patient" 
          element={
            <ProtectedRoute allowedRoles={['PATIENT']}>
              <PatientLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<Overview />} />
          <Route path="profile" element={<Profile />} />
          <Route path="vitals" element={<Vitals />} />
          <Route path="medications" element={<Medications />} />
          <Route path="reports" element={<Reports />} />
          <Route path="risk" element={<RiskAnalysis />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="calendar" element={<CalendarPage />} />
        </Route>

        {/* Doctor Dashboard Routes */}
        <Route path="/doctor" element={<ProtectedRoute allowedRoles={['DOCTOR']}><DoctorLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/doctor/patients" replace />} />
          <Route path="patients" element={<MyPatients />} />
          <Route path="patients/:patientId" element={<PatientDetail />} />
          <Route path="add-patient" element={<AddPatient />} />
          <Route path="schedule" element={<DoctorSchedule />} />
          <Route path="reports" element={<DoctorReports />} />
          <Route path="ml-info" element={<DoctorMLInfo />} />
          <Route path="ml-insights" element={<DoctorMLInfo />} />
        </Route>
        
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="/patients" element={<RoleRedirect patientPath="/patient/doctors" doctorPath="/doctor/patients" />} />
        <Route path="/vitals" element={<RoleRedirect patientPath="/patient/vitals" doctorPath="/doctor/patients" />} />
        <Route path="/reports" element={<RoleRedirect patientPath="/patient/reports" doctorPath="/doctor/reports" />} />
        <Route path="/medications" element={<RoleRedirect patientPath="/patient/medications" doctorPath="/doctor/patients" />} />
        <Route path="/calendar" element={<RoleRedirect patientPath="/patient/calendar" doctorPath="/doctor/schedule" />} />
        <Route path="/predictions" element={<RoleRedirect patientPath="/patient/risk" doctorPath="/doctor/ml-info" />} />
        <Route path="/profile" element={<RoleRedirect patientPath="/patient/profile" doctorPath="/doctor/patients" />} />
        <Route path="/appointments" element={<RoleRedirect patientPath="/patient/medications" doctorPath="/doctor/schedule" />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default App;
