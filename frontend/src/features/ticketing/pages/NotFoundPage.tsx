import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Compass, LayoutDashboard } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="notfound-page">
      <Card className="notfound-card">
        <span className="notfound-card__icon" aria-hidden="true">
          <Compass size={28} strokeWidth={1.8} />
        </span>
        <p className="notfound-card__eyebrow">Error 404</p>
        <h1 className="notfound-card__title">Page not found</h1>
        <p className="notfound-card__text">
          The page you are looking for does not exist or may have been moved. Administrative
          records remain accessible from the main navigation.
        </p>
        <div className="notfound-card__actions">
          <Button icon={LayoutDashboard} onClick={() => navigate('/ticketing/dashboard')}>
            Return to dashboard
          </Button>
          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Go back
          </Button>
        </div>
      </Card>
    </div>
  )
}
