import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index";
import RegisterPage from "./pages/RegisterPage";
import NotificationsPage from "./pages/NotificationsPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
// Admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersPage from "./pages/admin/UsersPage";
import DoctorsPage from "./pages/admin/DoctorsPage";
import ReceptionistsPage from "./pages/admin/ReceptionistsPage";
import DepartmentsPage from "./pages/admin/DepartmentsPage";
import AdminAppointmentsPage from "./pages/admin/AdminAppointmentsPage";
import AdminBillingPage from "./pages/admin/AdminBillingPage";
import ReportsPage from "./pages/admin/ReportsPage";
import SettingsPage from "./pages/admin/SettingsPage";
import LeavesPage from "./pages/LeavesPage";
// Doctor
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorAppointmentsPage from "./pages/doctor/DoctorAppointmentsPage";
import DoctorSlotsPage from "./pages/doctor/DoctorSlotsPage";
import DoctorPatientsPage from "./pages/doctor/DoctorPatientsPage";
import DoctorRecordsPage from "./pages/doctor/DoctorRecordsPage";
import DoctorPrescriptionsPage from "./pages/doctor/DoctorPrescriptionsPage";
import DoctorMessagesPage from "./pages/doctor/DoctorMessagesPage";
// Receptionist
import ReceptionistDashboard from "./pages/receptionist/ReceptionistDashboard";
import AppointmentsPage from "./pages/receptionist/AppointmentsPage";
import BillingPage from "./pages/receptionist/BillingPage";
import PatientsPage from "./pages/receptionist/PatientsPage";
// Patient
import PatientDashboard from "./pages/patient/PatientDashboard";
import BookAppointmentPage from "./pages/patient/BookAppointmentPage";
import PatientAppointmentsPage from "./pages/patient/PatientAppointmentsPage";
import PatientHistoryPage from "./pages/patient/PatientHistoryPage";
import PatientPrescriptionsPage from "./pages/patient/PatientPrescriptionsPage";
import PatientBillsPage from "./pages/patient/PatientBillsPage";
import PatientMessagesPage from "./pages/patient/PatientMessagesPage";
import PatientProfilePage from "./pages/patient/PatientProfilePage";
import HomePage from "./pages/HomePage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ForcePasswordChangePage from "./pages/ForcePasswordChangePage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: string[] }) {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  if (user && !allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role}`} replace />;
  }
  
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to={`/${user?.role}`} replace /> : <Index />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={`/${user?.role}`} replace /> : <RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/force-password-change" element={<ForcePasswordChangePage />} />
      <Route path="/notifications" element={<ProtectedRoute allowedRoles={['admin','doctor','receptionist','patient']}><NotificationsPage /></ProtectedRoute>} />
      
      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><UsersPage /></ProtectedRoute>} />
      <Route path="/admin/doctors" element={<ProtectedRoute allowedRoles={['admin']}><DoctorsPage /></ProtectedRoute>} />
      <Route path="/admin/receptionists" element={<ProtectedRoute allowedRoles={['admin']}><ReceptionistsPage /></ProtectedRoute>} />
      <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={['admin']}><DepartmentsPage /></ProtectedRoute>} />
      <Route path="/admin/appointments" element={<ProtectedRoute allowedRoles={['admin']}><AdminAppointmentsPage /></ProtectedRoute>} />
      <Route path="/admin/billing" element={<ProtectedRoute allowedRoles={['admin']}><AdminBillingPage /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><ReportsPage /></ProtectedRoute>} />
      <Route path="/admin/leaves" element={<ProtectedRoute allowedRoles={['admin']}><LeavesPage /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><SettingsPage /></ProtectedRoute>} />
      <Route path="/doctor/settings" element={<ProtectedRoute allowedRoles={['doctor']}><SettingsPage /></ProtectedRoute>} />
      <Route path="/receptionist/settings" element={<ProtectedRoute allowedRoles={['receptionist']}><SettingsPage /></ProtectedRoute>} />
      <Route path="/patient/settings" element={<ProtectedRoute allowedRoles={['patient']}><SettingsPage /></ProtectedRoute>} />
      
      {/* Doctor Routes */}
      <Route path="/doctor" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
      <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAppointmentsPage /></ProtectedRoute>} />
      <Route path="/doctor/schedule" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAppointmentsPage /></ProtectedRoute>} />
      <Route path="/doctor/slots" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorSlotsPage /></ProtectedRoute>} />
      <Route path="/doctor/patients" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorPatientsPage /></ProtectedRoute>} />
      <Route path="/doctor/records" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorRecordsPage /></ProtectedRoute>} />
      <Route path="/doctor/prescriptions" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorPrescriptionsPage /></ProtectedRoute>} />
      <Route path="/doctor/messages" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorMessagesPage /></ProtectedRoute>} />
      <Route path="/doctor/leaves" element={<ProtectedRoute allowedRoles={['doctor']}><LeavesPage /></ProtectedRoute>} />
      
      {/* Receptionist Routes */}
      <Route path="/receptionist" element={<ProtectedRoute allowedRoles={['receptionist']}><ReceptionistDashboard /></ProtectedRoute>} />
      <Route path="/receptionist/register" element={<ProtectedRoute allowedRoles={['receptionist']}><PatientsPage /></ProtectedRoute>} />
      <Route path="/receptionist/appointments" element={<ProtectedRoute allowedRoles={['receptionist']}><AppointmentsPage /></ProtectedRoute>} />
      <Route path="/receptionist/billing" element={<ProtectedRoute allowedRoles={['receptionist']}><BillingPage /></ProtectedRoute>} />
      <Route path="/receptionist/patients" element={<ProtectedRoute allowedRoles={['receptionist']}><PatientsPage /></ProtectedRoute>} />
      <Route path="/receptionist/leaves" element={<ProtectedRoute allowedRoles={['receptionist']}><LeavesPage /></ProtectedRoute>} />
      
      {/* Patient Routes */}
      <Route path="/patient" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
      <Route path="/patient/profile" element={<ProtectedRoute allowedRoles={['patient']}><PatientProfilePage /></ProtectedRoute>} />
      <Route path="/patient/book" element={<ProtectedRoute allowedRoles={['patient']}><BookAppointmentPage /></ProtectedRoute>} />
      <Route path="/patient/appointments" element={<ProtectedRoute allowedRoles={['patient']}><PatientAppointmentsPage /></ProtectedRoute>} />
      <Route path="/patient/history" element={<ProtectedRoute allowedRoles={['patient']}><PatientHistoryPage /></ProtectedRoute>} />
      <Route path="/patient/prescriptions" element={<ProtectedRoute allowedRoles={['patient']}><PatientPrescriptionsPage /></ProtectedRoute>} />
      <Route path="/patient/bills" element={<ProtectedRoute allowedRoles={['patient']}><PatientBillsPage /></ProtectedRoute>} />
      <Route path="/patient/messages" element={<ProtectedRoute allowedRoles={['patient']}><PatientMessagesPage /></ProtectedRoute>} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
