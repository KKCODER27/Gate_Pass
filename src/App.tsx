import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import Layout from './components/Layout'
import AuthPage from './pages/AuthPage'
import { AppContext, initialState, useApp } from './data/store'
import type { AppState } from './data/store'
import type { Role, User } from './types'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const GateOperations = lazy(() => import('./pages/GateOperations'))
const VehiclesPage = lazy(() => import('./pages/VehiclePages').then(module => ({ default: module.VehiclesPage })))
const RegistrationsPage = lazy(() => import('./pages/VehiclePages').then(module => ({ default: module.RegistrationsPage })))
const VisitorsPage = lazy(() => import('./pages/VehiclePages').then(module => ({ default: module.VisitorsPage })))
const OverstayPage = lazy(() => import('./pages/SecurityPages').then(module => ({ default: module.OverstayPage })))
const RestrictionsPage = lazy(() => import('./pages/SecurityPages').then(module => ({ default: module.RestrictionsPage })))
const ViolationsPage = lazy(() => import('./pages/SecurityPages').then(module => ({ default: module.ViolationsPage })))
const AuditPage = lazy(() => import('./pages/AdminPages').then(module => ({ default: module.AuditPage })))
const DeanPage = lazy(() => import('./pages/AdminPages').then(module => ({ default: module.DeanPage })))
const EmergencyPage = lazy(() => import('./pages/AdminPages').then(module => ({ default: module.EmergencyPage })))
const NotificationsPage = lazy(() => import('./pages/AdminPages').then(module => ({ default: module.NotificationsPage })))
const ReportsPage = lazy(() => import('./pages/AdminPages').then(module => ({ default: module.ReportsPage })))
const UsersPage = lazy(() => import('./pages/AdminPages').then(module => ({ default: module.UsersPage })))

function ProtectedLayout() {
  const { currentUser } = useApp()
  return currentUser ? <Layout /> : <Navigate to="/login" replace />
}

function RoleRoute({ roles }: { roles: Role[] }) {
  const { currentUser } = useApp()
  if (!currentUser) return <Navigate to="/login" replace />
  if (!roles.includes(currentUser.role)) return <div className="unauthorized"><h1>Access unavailable</h1><p>This role does not have permission to view this page.</p></div>
  return <Outlet />
}

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('smartgate-prototype-v1')
      return saved ? JSON.parse(saved) as AppState : initialState
    } catch {
      return initialState
    }
  })
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem('smartgate-current-user')
    return saved ? JSON.parse(saved) as User : null
  })

  useEffect(() => { localStorage.setItem('smartgate-prototype-v1', JSON.stringify(state)) }, [state])

  function login(role: Role) {
    const user = initialState.users.find(candidate => candidate.role === role)
    if (!user) throw new Error(`No demonstration user configured for role "${role}"`)
    setCurrentUser(user)
    sessionStorage.setItem('smartgate-current-user', JSON.stringify(user))
  }

  function logout() {
    setCurrentUser(null)
    sessionStorage.removeItem('smartgate-current-user')
  }

  function addAudit(entry: Omit<AppState['audit'][number], 'id' | 'timestamp'>) {
    setState(previous => ({ ...previous, audit: [{ ...entry, id: `a${Date.now()}`, timestamp: new Date().toISOString() }, ...previous.audit] }))
  }

  function notify(title: string, message: string, type: AppState['notifications'][number]['type']) {
    setState(previous => ({ ...previous, notifications: [{ id: `n${Date.now()}`, title, message, type, read: false, timestamp: new Date().toISOString() }, ...previous.notifications] }))
  }

  return (
    <AppContext.Provider value={{ state, setState, currentUser, login, logout, addAudit, notify }}>
      <BrowserRouter>
        <Toaster position="top-right" richColors />
        <Suspense fallback={<main className="page-loading">Loading SmartGate…</main>}>
          <Routes>
            <Route path="/login" element={currentUser ? <Navigate to="/dashboard" replace /> : <AuthPage />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/" element={<RoleRoute roles={['guard','officer','admin','owner','dean']} />}>
                <Route path="dashboard" element={<Dashboard />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['guard','officer']} />}>
                <Route path="gate" element={<GateOperations />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['guard','officer','admin','owner']} />}>
                <Route path="vehicles" element={<VehiclesPage />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['officer','owner']} />}>
                <Route path="registrations" element={<RegistrationsPage />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['guard','officer','owner']} />}>
                <Route path="visitors" element={<VisitorsPage />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['guard','officer','dean']} />}>
                <Route path="overstay" element={<OverstayPage />} />
                <Route path="violations" element={<ViolationsPage />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['officer']} />}>
                <Route path="restrictions" element={<RestrictionsPage />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['officer','dean']} />}>
                <Route path="dean" element={<DeanPage />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['officer','admin','owner','dean']} />}>
                <Route path="reports" element={<ReportsPage />} />
              </Route>
              <Route path="/" element={<RoleRoute roles={['admin']} />}>
                <Route path="users" element={<UsersPage />} />
                <Route path="audit" element={<AuditPage />} />
                <Route path="emergency" element={<EmergencyPage />} />
              </Route>
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>
            <Route path="*" element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppContext.Provider>
  )
}
