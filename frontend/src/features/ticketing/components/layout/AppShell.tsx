import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { PAGE_META } from '../../config/navigation'
import { cx } from '../../lib/cx'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

const COLLAPSE_KEY = 'itsd.sidebar.collapsed'

export function AppShell() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(COLLAPSE_KEY) === '1'
    } catch {
      return false
    }
  })
  const meta = PAGE_META[location.pathname]

  useEffect(() => {
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  useEffect(() => {
    document.title = meta
      ? `${meta.title} · ITSD Admin Console`
      : 'ITSD Admin Console · City Government of Valencia'
  }, [meta])

  const toggleCollapse = () => {
    setCollapsed((value) => {
      const next = !value
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0')
      } catch {
        /* storage unavailable — keep session state only */
      }
      return next
    })
  }

  return (
    <div className={cx('app-shell', collapsed && 'is-sidebar-collapsed')}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Sidebar
        open={sidebarOpen}
        collapsed={collapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={toggleCollapse}
      />
      <div className="app-frame">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main id="main-content" className="app-content">
          <div className="app-content__inner">
            <Outlet />
          </div>
        </main>
        <footer className="app-footer">
          <p>City Government of Valencia · Information Technology Services Division</p>
          <p>For authorized ITSD personnel only · Internal administrative system</p>
        </footer>
      </div>
    </div>
  )
}
