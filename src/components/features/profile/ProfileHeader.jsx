import { GraduationCap, Presentation } from 'lucide-react'
import { Avatar, Badge, Card } from '@/components/ui'
import { tone as getTone } from '@/constants/theme'
import { formatStudyYear, getInstitute } from '@/constants/university'
import { cn } from '@/utils/cn'

/** Cover + avatar + name + study info + bio. `actions` render on the right. */
export function ProfileHeader({ profile: p, actions, online }) {
  const institute = getInstitute(p.institute)
  return (
    <Card as="header" padding="none" className="overflow-hidden">
      <div className={cn('relative h-28 bg-gradient-to-br sm:h-36', getTone(p.avatarTone ?? 'primary').gradient)} aria-hidden>
        <div className="absolute -top-12 right-12 size-48 rounded-full bg-white/10 blur-2xl" />
      </div>
      <div className="px-6 pb-6 sm:px-8">
        <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <Avatar name={p.fullName} src={p.avatarUrl} tone={p.avatarTone} size="xl" status={online === undefined ? undefined : online ? 'online' : 'offline'} className="[&>span:first-child]:size-24 [&>span:first-child]:text-3xl [&>span:first-child]:ring-4 [&>span:first-child]:ring-surface" />
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        <h1 className="mt-4 text-title">{p.fullName}</h1>
        <p className="mt-1 text-muted">{p.specialty || 'Спеціальність не вказано'}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge tone={p.isTeacher ? 'green' : 'violet'} icon={p.isTeacher ? Presentation : GraduationCap}>
            {p.isTeacher ? 'Викладач' : 'Студент'}
          </Badge>
          {institute && <Badge tone="primary">{institute.short}</Badge>}
          {!p.isTeacher && <Badge variant="outline">{formatStudyYear(p.year)}</Badge>}
          {p.group && <Badge variant="outline">{p.group}</Badge>}
        </div>
        {p.bio && <p className="mt-4 max-w-2xl leading-relaxed text-fg/90">{p.bio}</p>}
      </div>
    </Card>
  )
}
