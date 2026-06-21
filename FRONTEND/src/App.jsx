import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { ThemeProvider } from './lib/ThemeContext.jsx'
import { ERPProvider } from './lib/ERPStore.jsx'
import AppLayout from './layouts/AppLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Products from './pages/Products.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Sales from './pages/Sales.jsx'
import SalesOrderDetail from './pages/SalesOrderDetail.jsx'
import Purchase from './pages/Purchase.jsx'
import PurchaseOrderDetail from './pages/PurchaseOrderDetail.jsx'
import Manufacturing from './pages/Manufacturing.jsx'
import ManufacturingOrderDetail from './pages/ManufacturingOrderDetail.jsx'
import BOM from './pages/BOM.jsx'
import BOMDetail from './pages/BOMDetail.jsx'
import Users from './pages/Users.jsx'
import Logs from './pages/Logs.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <ERPProvider>
      <ThemeProvider>
        <BrowserRouter>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<AppLayout />}>
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="products" element={<Products />} />
                  <Route path="products/:id" element={<ProductDetail />} />
                  <Route path="sales" element={<Sales />} />
                  <Route path="sales/:id" element={<SalesOrderDetail />} />
                  <Route path="purchase" element={<Purchase />} />
                  <Route path="purchase/:id" element={<PurchaseOrderDetail />} />
                  <Route path="manufacturing" element={<Manufacturing />} />
                  <Route path="manufacturing/:id" element={<ManufacturingOrderDetail />} />
                  <Route path="bom" element={<BOM />} />
                  <Route path="bom/:id" element={<BOMDetail />} />
                  <Route path="users" element={<Users />} />
                  <Route path="logs" element={<Logs />} />
                  <Route path="settings" element={<Settings />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AnimatePresence>
        </BrowserRouter>
      </ThemeProvider>
    </ERPProvider>
  )
}
