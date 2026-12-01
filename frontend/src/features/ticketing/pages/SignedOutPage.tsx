import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react'
import { BrandMark } from '../components/layout/BrandMark'
import { useToast } from '../context/ToastContext'
import { NOW, formatTime } from '../data/format'

export function SignedOutPage() {
  const navigate = useNavigate()
  const { pushToast } = useToast()

  useEffect(() => {
    document.title = 'Signed out · ITSD Admin Console'
  }, [])

  return (
    <div className="signed-out">
      <header className="signed-out__header">
        <div className="signed-out__brand">
          <BrandMark size={38} />
          <div className="signed-out__brand-text">
            <span className="signed-out__brand-name">
              ITSD <span>Admin Console</span>
            </span>
            <span className="signed-out__brand-sub">City Government of Valencia</span>
          </div>
        </div>
        <span className="signed-out__division">Information Technology Services Division</span>
      </header>

      <main className="signed-out__main">
        <div className="signed-out__card">
          <span className="signed-out__icon" aria-hidden="true">
            <LockKeyhole size={26} strokeWidth={1.8} />
          </span>
          <p className="signed-out__eyebrow">Session ended</p>
          <h1 className="signed-out__title">You have been signed out</h1>
          <p className="signed-out__text">
            Your administrative session ended securely at {formatTime(NOW)}. Sign in with your
            ITSD administrator credentials to return to the console.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--md signed-out__button"
            onClick={() => {
              pushToast({
                title: 'Welcome back',
                description: 'Your ITSD administrative session is active.',
                variant: 'success',
              })
              navigate('/ticketing/dashboard')
            }}
          >
            <span>Sign in again</span>
            <ArrowRight size={16} />
          </button>
          <p className="signed-out__notice">
            <ShieldCheck size={14} />
            Authorized ITSD personnel only
          </p>
        </div>
      </main>

      <footer className="signed-out__footer">
        <p>Information Technology Services Division · City Government of Valencia, Bukidnon</p>
        <p>For assistance, contact the ITSD administrator on duty.</p>
      </footer>
    </div>
  )
}
