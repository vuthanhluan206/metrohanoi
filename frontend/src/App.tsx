import { type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Admin Pages
import AdminLoginPage from './pages/admin/auth/AdminLoginPage';
import AdminDashboardPage from './pages/admin/dashboard/AdminDashboardPage';
import AdminTripsPage from './pages/admin/trips/AdminTripsPage';
import AdminScanQRPage from './pages/admin/gate/AdminScanQRPage';
import AdminReportsPage from './pages/admin/reports/AdminReportsPage';
import AdminPriorityPage from './pages/admin/priority/AdminPriorityPage';
import AdminLayout from './pages/admin/layout/AdminLayout';
import AdminTicketsPage from './pages/admin/tickets/AdminTicketsPage';
import AdminUsersPage from './pages/admin/users/AdminUsersPage';

// User Pages
import MobileLayout from './templates/MobileLayout';
import Home from './pages/user/home/HomePage';
import Tickets from './pages/user/tickets/TicketsPage';
import Stations from './pages/user/stations/StationsPage';
import QRPage from './pages/user/tickets/ActiveQRPage';
import Profile from './pages/user/profile/ProfilePage';
import Login from './pages/user/auth/LoginPage';
import Register from './pages/user/auth/RegisterPage';
import RegistrationHistory from './pages/user/priority/PriorityListPage';
import RegistrationFormPage from './pages/user/priority/PriorityFormPage';
import WalletPage from './pages/user/wallet/WalletPage';
import BuyTicketPage from './pages/user/tickets/BuyTicketPage';
import RelativesPage from './pages/user/relatives/RelativesPage';
import JourneyHistoryPage from './pages/user/journeys/JourneyHistoryPage';
import StationDetailPage from './pages/user/stations/StationDetailPage';

// --- COMPONENT BẢO VỆ ROUTE USER ---
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  // Thay đổi: Kiểm tra 'token' thay vì 'csrf_token'
  const isAuth = localStorage.getItem('token');
  if (!isAuth) {
    return <Navigate to="/user/login" replace />;
  }
  return <>{children}</>;
};

// --- COMPONENT BẢO VỆ ROUTE ADMIN ---
const AdminProtectedRoute = ({ children }: { children: ReactNode }) => {
  const userStr = localStorage.getItem('user');

  if (!userStr || !localStorage.getItem('token')) {
    return <Navigate to="/admin/login" replace />;
  }

  let isAdmin = false;
  try {
    const user = JSON.parse(userStr);
    isAdmin = Boolean(user && user.role === 'ADMIN' && user.login_context === 'admin');
  } catch (error) {
    console.error("Lỗi đọc dữ liệu user:", error);
  }

  return isAdmin ? <>{children}</> : <Navigate to="/admin/login" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/user" replace />} />
        {/* PUBLIC ROUTES */}
        <Route path="/user/login" element={<Login />} />
        <Route path="/user/register" element={<Register />} />

        {/* USER PROTECTED ROUTES */}
        <Route path="/user/registration/history" element={<ProtectedRoute><RegistrationHistory /></ProtectedRoute>} />
        <Route path="/user/registration/new" element={<ProtectedRoute><RegistrationFormPage /></ProtectedRoute>} />
        <Route path="/user/relatives" element={<ProtectedRoute><RelativesPage /></ProtectedRoute>} />
        <Route path="/user/journeys" element={<ProtectedRoute><JourneyHistoryPage /></ProtectedRoute>} />
        <Route path="/user/tickets/buy" element={<ProtectedRoute><BuyTicketPage /></ProtectedRoute>} />
        <Route path="/user/wallet" element={<ProtectedRoute><WalletPage /></ProtectedRoute>} />

        {/* ADMIN ROUTES */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="priority-applications" element={<AdminPriorityPage />} />
          <Route path="trips" element={<AdminTripsPage />} />
          <Route path="scan-qr" element={<AdminScanQRPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="tickets" element={<AdminTicketsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
        </Route>

        {/* CÁC TRANG USER CÓ THANH BOTTOM NAVIGATION */}
        <Route element={<ProtectedRoute><MobileLayout /></ProtectedRoute>}>
          <Route path="/user" element={<Home />} />
          <Route path="/user/tickets" element={<Tickets />} />
          <Route path="/user/qr" element={<QRPage />} />
          <Route path="/user/stations" element={<Stations />} />
          <Route path="/user/stations/detail" element={<StationDetailPage />} />
          <Route path="/user/profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
