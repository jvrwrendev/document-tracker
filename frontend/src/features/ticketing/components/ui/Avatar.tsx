import { cx } from '../../lib/cx'

export function Avatar({
  initials,
  size = 34,
  tone = 'navy',
  className,
}: {
  initials: string
  size?: number
  tone?: 'navy' | 'slate' | 'light'
  className?: string
}) {
  return (
    <span
      className={cx('avatar', `avatar--${tone}`, className)}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.34)) }}
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}
