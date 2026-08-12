import { BarChart3, LayoutDashboard, LogOut, Menu, Users, Waypoints, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'wouter'
import { useAuth } from '../auth/AuthContext'
import { roleLabels } from '../lib/format'

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const [location] = useLocation()
  const [open, setOpen] = useState(false)
  const links = [
    { to: '/', label: 'Обзор', icon: LayoutDashboard },
    { to: '/leads', label: 'Лиды', icon: Waypoints },
    ...(user?.role !== 'manager' ? [{ to: '/managers', label: 'Менеджеры', icon: Users }] : []),
    { to: '/statistics', label: 'Статистика', icon: BarChart3 },
  ]
  return <div className="app-shell">
    <aside className={open ? 'sidebar sidebar-open' : 'sidebar'}>
      <div className="brand"><span className="brand-mark">L</span><span>LeadFlow</span></div>
      <button className="mobile-close" onClick={() => setOpen(false)}><X size={20} /></button>
      <nav>{links.map(({ to, label, icon: Icon }) =>
        <Link key={to} href={to} className={location === to ? 'active' : ''} onClick={() => setOpen(false)}><Icon size={19} />{label}</Link>
      )}</nav>
      <div className="sidebar-user">
        <span className="avatar">{user?.full_name.slice(0, 1).toUpperCase()}</span>
        <div><strong>{user?.full_name}</strong><small>{user && roleLabels[user.role]}</small></div>
        <button onClick={logout} title="Выйти"><LogOut size={18} /></button>
      </div>
    </aside>
    {open && <div className="scrim" onClick={() => setOpen(false)} />}
    <main className="main"><button className="mobile-menu" onClick={() => setOpen(true)}><Menu /></button>{children}</main>
  </div>
}
