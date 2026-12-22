import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import CustomerLayout from './layouts/CustomerLayout.jsx';
import MenuPage from './pages/customer/MenuPage.jsx';
import StoreClosedPage from './pages/customer/StoreClosedPage.jsx';
import DataPemesanPage from './pages/customer/DataPemesanPage.jsx';
import CheckoutPage from './pages/customer/CheckoutPage.jsx';
import OrderStatusPage from './pages/customer/OrderStatusPage.jsx';
import { useAuth } from './hooks/useAuth.js';
import { ROLES } from './lib/constants.js';

const StaffLayout = lazy(() => import('./layouts/StaffLayout.jsx'));
const StaffLoginPage = lazy(() => import('./pages/staff/StaffLoginPage.jsx'));
const OrdersPage = lazy(() => import('./pages/staff/OrdersPage.jsx'));
const PosPage = lazy(() => import('./pages/staff/PosPage.jsx'));
const StaffStockPage = lazy(() => import('./pages/staff/StaffStockPage.jsx'));

const AdminLayout = lazy(() => import('./layouts/AdminLayout.jsx'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage.jsx'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage.jsx'));
const StockProductPage = lazy(() => import('./pages/admin/StockProductPage.jsx'));
const ReportsPage = lazy(() => import('./pages/admin/ReportsPage.jsx'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage.jsx'));

const NotFoundPage = lazy(() => import('./pages/shared/NotFoundPage.jsx'));

function RoleRoute({ role, redirectTo, children }) {
  const { user } = useAuth();
  if (!user || user.role !== role) {
    return <Navigate to={redirectTo} replace />;
  }
  return children;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-muted">Memuat...</div>}>
      <Routes>
        {/* Area Pelanggan (E.11: masuk bundle awal) */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<MenuPage />} />
          <Route path="/tutup" element={<StoreClosedPage />} />
          <Route path="/data-pemesan" element={<DataPemesanPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/pesanan/:token" element={<OrderStatusPage />} />
        </Route>

        {/* Area Staff (lazy loading) */}
        <Route path="/staff/login" element={<StaffLoginPage />} />
        <Route
          path="/staff"
          element={
            <RoleRoute role={ROLES.STAFF} redirectTo="/staff/login">
              <StaffLayout />
            </RoleRoute>
          }
        >
          <Route index element={<Navigate to="/staff/pesanan" replace />} />
          <Route path="pesanan" element={<OrdersPage />} />
          <Route path="kasir" element={<PosPage />} />
          <Route path="stok" element={<StaffStockPage />} />
        </Route>

        {/* Area Admin (lazy loading) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <RoleRoute role={ROLES.ADMIN} redirectTo="/admin/login">
              <AdminLayout />
            </RoleRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="stok-produk" element={<StockProductPage />} />
          <Route path="laporan" element={<ReportsPage />} />
          <Route path="pengaturan" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
