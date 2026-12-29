import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Activity, Bell, CalendarClock, CarFront, ChevronDown, ClipboardCheck, DoorOpen, FileText, LayoutDashboard, LogOut, Search, ShieldAlert, ShieldCheck, Siren, UserCog, Users, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../data/store'
import type { Role } from '../types'

const navByRole: Record<Role, { label: string; to: string; icon: typeof LayoutDashboard }[]> = {
  guard: [
    { label:'Dashboard', to:'/dashboard', icon:LayoutDashboard },
    { label:'Gate Operations', to:'/gate', icon:DoorOpen },
    { label:'Vehicle Registry', to:'/vehicles', icon:CarFront },
    { label:'Visitor Management', to:'/visitors', icon:Users },
    { label:'Overstay Alerts', to:'/overstay', icon:CalendarClock },
    { label:'Incidents', to:'/violations', icon:ShieldAlert },
    { label:'Notifications', to:'/notifications', icon:Bell },
  ],
  officer: [
    { label:'Dashboard', to:'/dashboard', icon:LayoutDashboard },
    { label:'Gate Operations', to:'/gate', icon:DoorOpen },
    { label:'Registrations', to:'/registrations', icon:ClipboardCheck },
    { label:'Vehicles', to:'/vehicles', icon:CarFront },
    { label:'Visitors', to:'/visitors', icon:Users },
    { label:'Overstays', to:'/overstay', icon:CalendarClock },
    { label:'Violations', to:'/violations', icon:ShieldAlert },
    { label:'Restrictions', to:'/restrictions', icon:ShieldCheck },
    { label:'Dean Correspondence', to:'/dean', icon:FileText },
    { label:'Reports', to:'/reports', icon:Activity },
    { label:'Notifications', to:'/notifications', icon:Bell },
  ],
  admin: [
    { label:'Dashboard', to:'/dashboard', icon:LayoutDashboard },
    { label:'User Management', to:'/users', icon:UserCog },
    { label:'Reports', to:'/reports', icon:Activity },
    { label:'Audit Logs', to:'/audit', icon:Search },
    { label:'Emergency Operations', to:'/emergency', icon:Siren },
    { label:'Notifications', to:'/notifications', icon:Bell },
  ],
  owner: [
    { label:'My Dashboard', to:'/dashboard', icon:LayoutDashboard },
    { label:'My Vehicles', to:'/vehicles', icon:CarFront },
    { label:'Registration Requests', to:'/registrations', icon:ClipboardCheck },
    { label:'Visitor Invitations', to:'/visitors', icon:Users },
    { label:'Visit History', to:'/reports', icon:Activity },
    { label:'Notifications', to:'/notifications', icon:Bell },
  ],
  dean: [
    { label:'Dashboard', to:'/dashboard', icon:LayoutDashboard },
    { label:'Disciplinary Cases', to:'/dean', icon:ClipboardCheck },
    { label:'Incident Details', to:'/violations', icon:ShieldAlert },
    { label:'Reports', to:'/reports', icon:Activity },
  ],
}

export default function Layout() {
  const { currentUser, logout, state } = useApp()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  if (!currentUser) return null
  const nav = navByRole[currentUser.role]
  const unread = state.notifications.filter(n => !n.read).length

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={22} /></div>
          <div><strong>SmartGate</strong><span>Campus Security</span></div>
          <button className="mobile-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="main-nav">
          {nav.map(item => (
            <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          {state.lockdown && <div className="lockdown-pill"><Siren size={15} /> Emergency mode</div>}
          <button className="logout-button" onClick={handleLogout}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>
      {open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <div className="workspace">
        <header className="topbar">
          <button className="menu-button" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div className="gate-status"><span className="status-dot" /> Main Gate <b>Operational</b></div>
          <div className="topbar-actions">
            <button className="icon-button" onClick={() => navigate('/notifications')} aria-label="Notifications">
              <Bell size={19} />{unread > 0 && <span className="notification-count">{unread}</span>}
            </button>
            <div className="user-menu">
              <div className="avatar">{currentUser.name.split(' ').map(p => p[0]).slice(0,2).join('')}</div>
              <div className="user-meta"><strong>{currentUser.name}</strong><span>{currentUser.role}</span></div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>
        <main className="main-content"><Outlet /></main>
      </div>
    </div>
  )
}
