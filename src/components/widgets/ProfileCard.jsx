import { Link } from 'react-router-dom'
import { Avatar, Card } from '@/components/ui'
import { formatStudyYear } from '@/constants/university'
import { cn } from '@/utils/cn'

/** Student summary: avatar, name, year + specialty, and optional stats row. */
export function ProfileCard({ user, stats = [], className }) {
  const fullName = user.fullName ?? `${user.firstName} ${user.lastName}`

  return (
    <Card className={cn('p-5', className)}>
      <Link to="/profile" className="group flex items-center gap-4 rounded-control">
        <Avatar name={fullName} src={user.avatarUrl} tone={user.avatarTone} size="lg" />
        <div className="min-w-0">
          <p className="text-lg leading-tight font-bold transition-colors group-hover:text-link">{fullName}</p>
          <p className="mt-1 text-sm text-muted">
            {formatStudyYear(user.year)}{user.specialty ? `, ${user.specialty}` : ''}
          </p>
        </div>
      </Link>
      {stats.length > 0 && (
        <dl className="mt-5 grid grid-cols-3 divide-x divide-line rounded-control border border-line bg-field/50">
          {stats.map((s) => (
            <div key={s.label} className="px-2 py-2.5 text-center">
              <dd className="text-lg font-bold">{s.value}</dd>
              <dt className="text-xs text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </Card>
  )
}
