import { Navigate, Route, Routes } from 'react-router-dom'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/dashboard.css'
import './styles/pages.css'
import './styles/operations.css'
import { AppDataProvider } from './context/AppDataContext'
import { ToastProvider } from './context/ToastContext'
import { RequestDrawerProvider } from './context/RequestDrawerContext'
import { ErrorBoundary } from './components/layout/ErrorBoundary'
import { TicketingLayout } from './components/layout/TicketingLayout'
import { ROUTES } from './config/navigation'
import { AuditLogsPage } from './pages/AuditLogsPage'
import { CctvReviewPage } from './pages/CctvReviewPage'
import { DashboardPage } from './pages/DashboardPage'
import { EquipmentBorrowingPage } from './pages/EquipmentBorrowingPage'
import { EquipmentInventoryPage } from './pages/EquipmentInventoryPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { OfficesPage } from './pages/OfficesPage'
import { RepairManagementPage } from './pages/RepairManagementPage'
import { ReportsPage } from './pages/ReportsPage'
import { ServiceRequestsPage } from './pages/ServiceRequestsPage'
import { SystemSettingsPage } from './pages/SystemSettingsPage'
import { TechniciansPage } from './pages/TechniciansPage'

function TicketingRoutes() {
  return (
    <Routes>
      <Route element={<TicketingLayout />}>
        <Route index element={<Navigate to={ROUTES.dashboard} replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="service-requests" element={<ServiceRequestsPage />} />
        <Route path="repair-management" element={<RepairManagementPage />} />
        <Route path="cctv-review" element={<CctvReviewPage />} />
        <Route path="equipment-borrowing" element={<EquipmentBorrowingPage />} />
        <Route path="equipment-inventory" element={<EquipmentInventoryPage />} />
        <Route path="technicians" element={<TechniciansPage />} />
        <Route path="offices" element={<OfficesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="audit-logs" element={<AuditLogsPage />} />
        <Route path="settings" element={<SystemSettingsPage />} />
        {/* Backward-compatible redirects for legacy ticketing routes */}
        <Route path="borrow-slips" element={<Navigate to={ROUTES.borrowing} replace />} />
        <Route path="account" element={<Navigate to={ROUTES.settings} replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export function TicketingApp() {
  return (
    <ErrorBoundary>
      <AppDataProvider>
        <ToastProvider>
          <RequestDrawerProvider>
            <TicketingRoutes />
          </RequestDrawerProvider>
        </ToastProvider>
      </AppDataProvider>
    </ErrorBoundary>
  )
}

export default TicketingApp
