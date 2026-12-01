import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Eye,
  PackageCheck,
  ShieldCheck,
  Undo2,
  UserPlus,
  XCircle,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Activity, ActivityTone } from '../../data/types'
import { formatRelative } from '../../data/format'
import { Card, CardHeader } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'

const TONE_ICONS: Record<ActivityTone, LucideIcon> = {
  approve: CheckCircle2,
  reject: XCircle,
  assign: UserPlus,
  schedule: CalendarClock,
  release: PackageCheck,
  return: Undo2,
  verify: ShieldCheck,
  update: Building2,
  review: Eye,
}

export function RecentActivities({
  activities,
  loading,
}: {
  activities: Activity[]
  loading: boolean
}) {
  const visible = activities.slice(0, 5)

  return (
    <Card className="activities-card">
      <CardHeader
        title="Recent administrative activity"
        subtitle="Audit-tracked actions across ITSD operations."
        actions={
          <Link to="/ticketing/audit-logs" className="text-link">
            Audit logs
            <ArrowRight size={14} />
          </Link>
        }
      />
      {loading ? (
        <div className="activity-list" aria-busy="true">
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="activity-item" key={index}>
              <Skeleton width={28} height={28} radius={8} />
              <div className="activity-item__skeleton">
                <Skeleton width="88%" height={11} />
                <Skeleton width="56%" height={9} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <ol className="activity-list">
          {visible.map((activity) => {
            const Icon = TONE_ICONS[activity.tone]
            const action = activity.action.charAt(0).toLowerCase() + activity.action.slice(1)
            return (
              <li className="activity-item" key={activity.id}>
                <span className={`activity-item__icon activity-item__icon--${activity.tone}`} aria-hidden="true">
                  <Icon size={14} strokeWidth={2} />
                </span>
                <div className="activity-item__content">
                  <p className="activity-item__text">
                    <strong>{activity.actor}</strong> {action}
                  </p>
                  <p className="activity-item__meta">
                    <span className="activity-item__record">{activity.record}</span>
                    <span className="activity-item__module">{activity.module}</span>
                    <span>{formatRelative(activity.timestamp)}</span>
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <p className="activities-card__note">
        Administrative decisions are retained for accountability and cannot be edited.
      </p>
    </Card>
  )
}
