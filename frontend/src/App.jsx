import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './components/layout/AppLayout'
import { LoginPage, RegisterPage } from './pages/auth/AuthPages'
import DashboardPage   from './pages/dashboard/DashboardPage'
import IncomePage      from './pages/income/IncomePage'
import ExpensePage     from './pages/expense/ExpensePage'
import BudgetPage      from './pages/budget/BudgetPage'
import SavingsPage     from './pages/savings/SavingsPage'
import BillsPage       from './pages/bills/BillsPage'
import AnalyticsPage   from './pages/analytics/AnalyticsPage'
import ProfilePage     from './pages/profile/ProfilePage'
import { LoadingSpinner } from './components/common'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner /></div>
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner /></div>
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Guest routes */}
          <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

          {/* Protected routes */}
          <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard"  element={<DashboardPage />} />
            <Route path="income"     element={<IncomePage />} />
            <Route path="expenses"   element={<ExpensePage />} />
            <Route path="budgets"    element={<BudgetPage />} />
            <Route path="savings"    element={<SavingsPage />} />
            <Route path="bills"      element={<BillsPage />} />
            <Route path="analytics"  element={<AnalyticsPage />} />
            <Route path="profile"    element={<ProfilePage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
