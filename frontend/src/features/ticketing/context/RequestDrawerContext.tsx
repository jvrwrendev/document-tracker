import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { RequestDetailDrawer } from '../components/requests/RequestDetailDrawer'

interface RequestDrawerContextValue {
  openRequest: (requestId: string) => void
  closeRequest: () => void
}

const RequestDrawerContext = createContext<RequestDrawerContextValue | null>(null)

export function RequestDrawerProvider({ children }: { children: ReactNode }) {
  const [requestId, setRequestId] = useState<string | null>(null)

  const openRequest = useCallback((id: string) => setRequestId(id), [])
  const closeRequest = useCallback(() => setRequestId(null), [])
  const value = useMemo(() => ({ openRequest, closeRequest }), [openRequest, closeRequest])

  return (
    <RequestDrawerContext.Provider value={value}>
      {children}
      <RequestDetailDrawer requestId={requestId} onClose={closeRequest} />
    </RequestDrawerContext.Provider>
  )
}

export function useRequestDrawer(): RequestDrawerContextValue {
  const context = useContext(RequestDrawerContext)
  if (!context) throw new Error('useRequestDrawer must be used within RequestDrawerProvider')
  return context
}
