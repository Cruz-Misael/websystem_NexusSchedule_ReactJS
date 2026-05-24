import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

const LandingPage        = lazy(() => import('@/pages/client/LandingPage'))
const LoginPage          = lazy(() => import('@/pages/client/LoginPage'))
const RegisterPage       = lazy(() => import('@/pages/client/RegisterPage'))
const BookPage           = lazy(() => import('@/pages/client/BookPage'))
const MyAppointmentsPage = lazy(() => import('@/pages/client/MyAppointmentsPage'))
const ProfilePage        = lazy(() => import('@/pages/client/ProfilePage'))

const AdminDashboard     = lazy(() => import('@/pages/admin/DashboardPage'))
const AdminCalendar      = lazy(() => import('@/pages/admin/CalendarPage'))
const AdminAnalytics     = lazy(() => import('@/pages/admin/AnalyticsPage'))
const AdminClients       = lazy(() => import('@/pages/admin/ClientsPage'))
const AdminServices      = lazy(() => import('@/pages/admin/ServicesPage'))
const AdminAvailability  = lazy(() => import('@/pages/admin/AvailabilityPage'))
const AdminSettings      = lazy(() => import('@/pages/admin/SettingsPage'))
const AdminTeam          = lazy(() => import('@/pages/admin/TeamPage'))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function ClientRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <PageLoader />
  if (!user || !profile) return <Navigate to="/login" replace />
  if (profile.role === 'therapist') return <Navigate to="/admin" replace />
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <PageLoader />
  if (!user || !profile) return <Navigate to="/login" replace />
  if (profile.role !== 'therapist') return <Navigate to="/book" replace />
  return <>{children}</>
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <PageLoader />
  if (user && profile) {
    return <Navigate to={profile.role === 'therapist' ? '/admin' : '/book'} replace />
  }
  return <>{children}</>
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

          {/* Client */}
          <Route path="/book"            element={<ClientRoute><BookPage /></ClientRoute>} />
          <Route path="/my-appointments" element={<ClientRoute><MyAppointmentsPage /></ClientRoute>} />
          <Route path="/profile"         element={<ClientRoute><ProfilePage /></ClientRoute>} />

          {/* Admin */}
          <Route path="/admin"                 element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/calendar"        element={<AdminRoute><AdminCalendar /></AdminRoute>} />
          <Route path="/admin/analytics"       element={<AdminRoute><AdminAnalytics /></AdminRoute>} />
          <Route path="/admin/clients"         element={<AdminRoute><AdminClients /></AdminRoute>} />
          <Route path="/admin/services"        element={<AdminRoute><AdminServices /></AdminRoute>} />
          <Route path="/admin/availability"    element={<AdminRoute><AdminAvailability /></AdminRoute>} />
          <Route path="/admin/configuracoes"   element={<AdminRoute><AdminSettings /></AdminRoute>} />
          <Route path="/admin/team"            element={<AdminRoute><AdminTeam /></AdminRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
