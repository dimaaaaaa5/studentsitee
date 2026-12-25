import { Check, Crown, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ReportButton } from '@/components/features/board/ReportDialog'
import { Avatar, Badge, Card } from '@/components/ui'
import { tone } from '@/constants/theme'
import { PROJECT_STATUS } from '@/constants/projects'
import { useAuth } from '@/hooks/useAuth'
import { ContentRating } from '@/components/widgets/ContentRating'
import { cn } from '@/utils/cn'
import { plural } from '@/utils/format'

/**
 * Project card: status, title, description, required skills, team avatars, open roles.
 * Navigates to the project page (`to`); with `to` omitted it renders as a static preview.
 */
export function ProjectCard({ project: p, isMember = false, linkState, to = `/projects/${p.id}` }) {
  const status = PROJECT_STATUS[p.status]
  const { user } = useAuth()
  const isOwner = Boolean(p.ownerId) && p.ownerId === user?.id
  // Поточного студента в project.members немає — додаємо, якщо він у команді.
  const memberCount = p.members.length + (isMember ? 1 : 0)

  return (
    <Card as="article" padding="none" interactive={Boolean(to)} className="group relative flex h-full flex-col overflow-hidden">
      <span className={cn('h-1.5 w-full bg-gradient-to-r', tone(p.tone).gradient)} aria-hidden />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={status.tone} size="sm" dot>
            {status.label}
          </Badge>
          {isOwner ? (
            <Badge tone="amber" size="sm" icon={Crown}>
              Мій проєкт
            </Badge>
          ) : (
            isMember && (
              <Badge tone="primary" size="sm" icon={Check}>
                Ви в команді
              </Badge>
            )
          )}
        </div>
        <h3 className="mt-3 text-lg font-bold break-words transition-colors group-hover:text-link">
          {to ? (
            <Link to={to} state={linkState} className="after:absolute after:inset-0 after:content-['']">
              {p.title || 'Назва проєкту'}
            </Link>
          ) : (
            p.title || 'Назва проєкту'
          )}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed break-words text-muted">{p.description || 'Короткий опис проєкту'}</p>
        {to && <ContentRating type="project" id={p.id} ratingAverage={p.ratingAverage} ratingCount={p.ratingCount} myRating={p.myRating} />}
        {p.skills.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Потрібні навички">
            {p.skills.slice(0, 5).map((s) => (
              <li key={s}>
                <Badge variant="outline" size="sm">
                  {s}
                </Badge>
              </li>
            ))}
            {p.skills.length > 5 && <li className="text-xs text-subtle">+{p.skills.length - 5}</li>}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="flex items-center gap-2">
            <span className="flex -space-x-2">
              {p.members.slice(0, 4).map((m, i) => (
                <Avatar key={m.userId ?? `${i}-${m.name}`} name={m.name} src={m.avatarUrl} tone={m.avatarTone} size="xs" className="rounded-full ring-2 ring-surface" />
              ))}
            </span>
            <span className="text-xs text-muted">
              {memberCount}/{p.maxMembers} {plural(p.maxMembers, ['учасник', 'учасники', 'учасників'])}
            </span>
          </span>
          {p.lookingFor.length > 0 && p.status !== 'done' && (
            <span className="flex min-w-0 items-center gap-1 truncate text-xs text-muted" title="Шукають">
              <Search className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{p.lookingFor.join(', ')}</span>
            </span>
          )}
        </div>
        {to && <ReportButton kind="project" item={p} className="relative mt-2 self-end" compact />}
      </div>
    </Card>
  )
}
