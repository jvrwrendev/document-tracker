import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ITSD Admin Console error boundary:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback">
          <div className="error-fallback__card" role="alert">
            <span className="error-fallback__icon" aria-hidden="true">
              <AlertTriangle size={26} />
            </span>
            <p className="error-fallback__eyebrow">Unexpected error</p>
            <h1 className="error-fallback__title">The console encountered a problem</h1>
            <p className="error-fallback__text">
              No administrative records were changed. Reload the console to continue. If the issue
              persists, contact the ITSD system administrator.
            </p>
            <button
              type="button"
              className="btn btn--primary btn--md"
              onClick={() => window.location.reload()}
            >
              <RefreshCw size={16} />
              <span>Reload console</span>
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
