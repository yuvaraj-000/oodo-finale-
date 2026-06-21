import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/common/ProtectedRoute';
import AppLayout from '../layouts/AppLayout';

// Feature imports
import LoginPage from '../features/auth/LoginPage';
import AccessDeniedPage from '../features/auth/AccessDeniedPage';
import DashboardPage from '../features/dashboard/DashboardPage';
import ProductsPage from '../features/products/ProductsPage';
import ProductDetailPage from '../features/products/ProductDetailPage';
import BillOfMaterialsPage from '../features/billOfMaterials/BillOfMaterialsPage';
import BillOfMaterialsDetailPage from '../features/billOfMaterials/BillOfMaterialsDetailPage';
import ManufacturingPage from '../features/manufacturing/ManufacturingPage';
import ManufacturingDetailPage from '../features/manufacturing/ManufacturingDetailPage';
import SalesOrdersPage from '../features/sales/SalesOrdersPage';
import SalesOrderDetailPage from '../features/sales/SalesOrderDetailPage';
import PurchaseOrdersPage from '../features/purchase/PurchaseOrdersPage';
import PurchaseOrderDetailPage from '../features/purchase/PurchaseOrderDetailPage';
import IndustrialPrecisionPage from '../features/reports/IndustrialPrecisionPage';
import UserManagementPage from '../features/users/UserManagementPage';
import AuditLogsPage from '../features/auditLogs/AuditLogsPage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/access-denied" element={<AccessDeniedPage />} />
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:id" element={<ProductDetailPage />} />
          <Route path="bom" element={<BillOfMaterialsPage />} />
          <Route path="bom/:id" element={<BillOfMaterialsDetailPage />} />
          <Route path="manufacturing" element={<ManufacturingPage />} />
          <Route path="manufacturing/:id" element={<ManufacturingDetailPage />} />
          <Route path="sales" element={<SalesOrdersPage />} />
          <Route path="sales/:id" element={<SalesOrderDetailPage />} />
          <Route path="purchase" element={<PurchaseOrdersPage />} />
          <Route path="purchase/:id" element={<PurchaseOrderDetailPage />} />
          <Route path="design-system" element={<ProtectedRoute adminOnly><IndustrialPrecisionPage /></ProtectedRoute>} />
          <Route path="users" element={<ProtectedRoute adminOnly><UserManagementPage /></ProtectedRoute>} />
          <Route path="audit-logs" element={<ProtectedRoute adminOnly><AuditLogsPage /></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
