import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { PAGE_META } from '../../config/navigation'

export function TicketingLayout() {
  const location = useLocation()
  const previousTitleRef = useRef<string | null>(null)
  const meta = PAGE_META[location.pathname] ?? {
    title: 'Page not found',
    breadcrumb: 'Administration',
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  useEffect(() => {
    if (previousTitleRef.current === null) {
      previousTitleRef.current = document.title
    }
    document.title = meta
      ? `${meta.title} · ITSD Ticketing`
      : 'ITSD Ticketing · City Government of Valencia'
  }, [meta])

  useEffect(() => {
    return () => {
      if (previousTitleRef.current !== null) {
        document.title = previousTitleRef.current
      }
    }
  }, [])

  return (
    <div className="ticketing-app ticketing-workspace">
      <div className="ticketing-workspace__body">
        <Outlet />
      </div>

      <footer className="app-footer no-print">
        <p>City Government of Valencia · ITSD</p>
        <p>Internal administrative system</p>
      </footer>
    </div>
  )
}
