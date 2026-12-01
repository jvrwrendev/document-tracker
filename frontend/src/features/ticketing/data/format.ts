export const NOW = new Date('2026-12-01T10:42:00+08:00')
export const TIME_ZONE = 'Asia/Manila'

const dateFmt = new Intl.DateTimeFormat('en-PH', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: TIME_ZONE,
})

const dateShortFmt = new Intl.DateTimeFormat('en-PH', {
  month: 'short',
  day: 'numeric',
  timeZone: TIME_ZONE,
})

const dateTimeFmt = new Intl.DateTimeFormat('en-PH', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

const timeFmt = new Intl.DateTimeFormat('en-PH', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

const fullDateFmt = new Intl.DateTimeFormat('en-PH', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: TIME_ZONE,
})

export function formatDate(iso: string | Date): string {
  return dateFmt.format(typeof iso === 'string' ? new Date(iso) : iso)
}

export function formatDateShort(iso: string | Date): string {
  return dateShortFmt.format(typeof iso === 'string' ? new Date(iso) : iso)
}

export function formatDateTime(iso: string | Date): string {
  return dateTimeFmt.format(typeof iso === 'string' ? new Date(iso) : iso)
}

export function formatTime(iso: string | Date): string {
  return timeFmt.format(typeof iso === 'string' ? new Date(iso) : iso)
}

export function formatFullDate(iso: string | Date = NOW): string {
  return fullDateFmt.format(typeof iso === 'string' ? new Date(iso) : iso)
}

export function formatRelative(iso: string): string {
  const diffMs = NOW.getTime() - new Date(iso).getTime()
  const minutes = Math.max(0, Math.round(diffMs / 60000))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.round(days / 7)
  if (weeks < 5) return `${weeks}w ago`
  return formatDate(iso)
}

export function daysOverdue(dueAt: string): number {
  const diff = NOW.getTime() - new Date(dueAt).getTime()
  return Math.max(0, Math.floor(diff / 86400000))
}

export function isOverdue(dueAt: string): boolean {
  return new Date(dueAt).getTime() < NOW.getTime()
}

export function addDays(iso: string, days: number, hour = 9, minute = 0): string {
  const base = new Date(iso)
  const manila = new Date(base.getTime() + 8 * 3600 * 1000)
  manila.setUTCDate(manila.getUTCDate() + days)
  manila.setUTCHours(hour - 8, minute, 0, 0)
  return manila.toISOString()
}

export function addHours(iso: string, hours: number): string {
  return new Date(new Date(iso).getTime() + hours * 3600 * 1000).toISOString()
}

export function manilaMonthKey(iso: string): string {
  const shifted = new Date(new Date(iso).getTime() + 8 * 3600 * 1000)
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}`
}

export function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .split(' ')
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ')
}

export function initialsOf(name: string): string {
  const parts = name
    .replace(/(Dr\.|Engr\.|Atty\.|Hon\.|Mr\.|Ms\.)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'IT'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function peso(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(amount)
}
