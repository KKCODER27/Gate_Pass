import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import { AppContext, initialState } from './data/store'
import type { AppState } from './data/store'
import type { Role, User } from './types'
import { useApp } from './data/store'

function RequireUser({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp()
  return currentUser ? <>{children}</> : <Navigate to="/login" replace />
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
        <Routes>
          <Route path="/login" element={currentUser ? <Navigate to="/dashboard" replace /> : <AuthPage />} />
          <Route path="/dashboard" element={<RequireUser><Dashboard /></RequireUser>} />
          <Route path="/" element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />} />
          <Route path="*" element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </BrowserRouter>
    </AppContext.Provider>
  )
}
