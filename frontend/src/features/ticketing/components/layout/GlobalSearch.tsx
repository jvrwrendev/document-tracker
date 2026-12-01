import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  Boxes,
  Building2,
  CornerDownLeft,
  HardHat,
  Search,
  X,
} from 'lucide-react'
import { NAV_ITEMS, SERVICE_TYPE_META } from '../../config/navigation'
import { useAppData } from '../../context/AppDataContext'
import { useRequestDrawer } from '../../context/RequestDrawerContext'
import type { LucideIcon } from 'lucide-react'

interface SearchResult {
  key: string
  group: string
  title: string
  meta: string
  icon: LucideIcon
  action: () => void
}

export function GlobalSearch() {
  const { state } = useAppData()
  const { openRequest } = useRequestDrawer()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(true)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus())
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    setQuery('')
    setActiveIndex(0)
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const results = useMemo<SearchResult[]>(() => {
    const needle = query.trim().toLowerCase()
    const items: SearchResult[] = []

    const go = (path: string) => () => {
      setOpen(false)
      navigate(path)
    }

    if (!needle) {
      NAV_ITEMS.slice(0, 5).forEach((item) => {
        const Icon = item.icon
        items.push({
          key: `nav-${item.to}`,
          group: 'Go to',
          title: item.label,
          meta: 'Admin module',
          icon: Icon,
          action: go(item.to),
        })
      })
      ;[...state.requests]
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
        .slice(0, 3)
        .forEach((request) => {
          items.push({
            key: `recent-${request.id}`,
            group: 'Recent requests',
            title: request.summary,
            meta: `${request.ticketNumber} · ${request.officeName}`,
            icon: SERVICE_TYPE_META[request.type].icon,
            action: () => {
              setOpen(false)
              openRequest(request.id)
            },
          })
        })
      return items
    }

    const requestMatches = state.requests
      .filter((request) =>
        [request.ticketNumber, request.requesterName, request.officeName, request.summary, request.type]
          .join(' ')
          .toLowerCase()
          .includes(needle),
      )
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      .slice(0, 4)

    requestMatches.forEach((request) => {
      items.push({
        key: request.id,
        group: 'Service requests',
        title: `${request.ticketNumber} · ${request.summary}`,
        meta: `${request.requesterName} · ${request.officeName}`,
        icon: SERVICE_TYPE_META[request.type].icon,
        action: () => {
          setOpen(false)
          openRequest(request.id)
        },
      })
    })

    state.offices
      .filter((office) =>
        [office.name, office.code, office.representative].join(' ').toLowerCase().includes(needle),
      )
      .slice(0, 2)
      .forEach((office) => {
        items.push({
          key: office.code,
          group: 'Offices',
          title: office.name,
          meta: `${office.code} · ${office.representative}`,
          icon: Building2,
          action: go('/ticketing/offices'),
        })
      })

    state.technicians
      .filter((technician) =>
        [technician.name, technician.position, technician.specialization.join(' ')]
          .join(' ')
          .toLowerCase()
          .includes(needle),
      )
      .slice(0, 2)
      .forEach((technician) => {
        items.push({
          key: technician.id,
          group: 'Technicians',
          title: technician.name,
          meta: technician.position,
          icon: HardHat,
          action: go('/ticketing/technicians'),
        })
      })

    state.equipment
      .filter((item) =>
        [item.name, item.tagNumber, item.brand, item.category].join(' ').toLowerCase().includes(needle),
      )
      .slice(0, 2)
      .forEach((item) => {
        items.push({
          key: item.id,
          group: 'Equipment',
          title: `${item.name} · ${item.tagNumber}`,
          meta: `${item.category} · ${item.status}`,
          icon: Boxes,
          action: go('/ticketing/equipment-inventory'),
        })
      })

    NAV_ITEMS.filter((item) => item.label.toLowerCase().includes(needle))
      .slice(0, 2)
      .forEach((item) => {
        items.push({
          key: `nav-match-${item.to}`,
          group: 'Pages',
          title: item.label,
          meta: 'Admin module',
          icon: item.icon,
          action: go(item.to),
        })
      })

    return items
  }, [query, state.requests, state.offices, state.technicians, state.equipment, navigate, openRequest])

  const activeResult = results[Math.min(activeIndex, Math.max(0, results.length - 1))]
  const grouped = results.reduce<Record<string, SearchResult[]>>((acc, result) => {
    acc[result.group] = acc[result.group] ?? []
    acc[result.group].push(result)
    return acc
  }, {})

  let runningIndex = -1

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (results.length === 0 ? 0 : (index + 1) % results.length))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) =>
        results.length === 0 ? 0 : (index - 1 + results.length) % results.length,
      )
    } else if (event.key === 'Enter' && activeResult) {
      event.preventDefault()
      activeResult.action()
    }
  }

  return (
    <>
      <button
        type="button"
        className="header-search-trigger"
        onClick={() => setOpen(true)}
        aria-label="Open global search"
      >
        <Search size={16} strokeWidth={2} aria-hidden="true" />
        <span className="header-search-trigger__text">Search requests, offices…</span>
        <kbd className="header-search-trigger__kbd">Ctrl K</kbd>
      </button>

      {open
        ? createPortal(
            <div className="ticketing-app">
              <div
                className="command-backdrop"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setOpen(false)
                }}
              >
              <div className="command" role="dialog" aria-modal="true" aria-label="Global search">
                <div className="command__search">
                  <Search size={19} strokeWidth={2} aria-hidden="true" />
                  <input
                    ref={inputRef}
                    type="text"
                    className="command__input"
                    placeholder="Search ticket number, requester, office, equipment…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleKeyDown}
                    aria-controls="global-search-results"
                    aria-activedescendant={activeResult ? `search-result-${activeResult.key}` : undefined}
                  />
                  <button
                    type="button"
                    className="command__close"
                    onClick={() => setOpen(false)}
                    aria-label="Close search"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="command__body" id="global-search-results" role="listbox">
                  {results.length === 0 ? (
                    <div className="command__empty">
                      <span className="command__empty-icon">
                        <Search size={20} />
                      </span>
                      <p className="command__empty-title">No matches found</p>
                      <p className="command__empty-text">
                        Try a ticket number such as SR-2026-1057, a requester name, or an office.
                      </p>
                    </div>
                  ) : (
                    Object.entries(grouped).map(([group, groupResults]) => (
                      <div className="command__group" key={group}>
                        <p className="command__group-label">{group}</p>
                        {groupResults.map((result) => {
                          runningIndex += 1
                          const index = runningIndex
                          const Icon = result.icon
                          return (
                            <button
                              key={result.key}
                              id={`search-result-${result.key}`}
                              type="button"
                              role="option"
                              aria-selected={index === activeIndex}
                              className={`command__result${index === activeIndex ? ' is-active' : ''}`}
                              onMouseEnter={() => setActiveIndex(index)}
                              onClick={result.action}
                            >
                              <span className="command__result-icon">
                                <Icon size={16} strokeWidth={1.9} />
                              </span>
                              <span className="command__result-text">
                                <span className="command__result-title">{result.title}</span>
                                <span className="command__result-meta">{result.meta}</span>
                              </span>
                              <span className="command__result-enter">
                                <CornerDownLeft size={13} />
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    ))
                  )}
                </div>

                <footer className="command__footer">
                  <span>
                    <kbd>↑</kbd>
                    <kbd>↓</kbd> to navigate
                  </span>
                  <span>
                    <kbd>↵</kbd> to open
                  </span>
                  <span>
                    <kbd>esc</kbd> to close
                  </span>
                  <span className="command__footer-count">
                    {query ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'ITSD administrative records'}
                  </span>
                </footer>
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
