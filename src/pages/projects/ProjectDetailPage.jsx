import { useEffect, useState } from 'react'
import { CalendarDays, Clock, Crown, FolderKanban, LogOut, Search, Trash2, UserPlus, Users } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackLink, ContentWithAside } from '@/components/layout'
import { MemberList } from '@/components/features/projects/MemberList'
import { ReportButton } from '@/components/features/board/ReportDialog'
import { Badge, Button, Card, ConfirmDialog, EmptyState, Select, Skeleton } from '@/components/ui'
import { MetaList } from '@/components/widgets/MetaList'
import { tone as getTone } from '@/constants/theme'
import { PROJECT_STATUS } from '@/constants/projects'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useAuth } from '@/hooks/useAuth'
import { useNotifications } from '@/hooks/useNotifications'
import { useStore } from '@/hooks/useStore'
import { deleteMyProject, getProject, projectsStore, updateMyProject } from '@/services/projectsService'
import { cn } from '@/utils/cn'
import { formatDayMonth, formatRelative } from '@/utils/date'
import { plural } from '@/utils/format'
import ContentRating from '@/components/ContentRating'

const STATUS_OPTIONS = Object.entries(PROJECT_STATUS).map(([value, s]) => ({ value, label: s.label }))

function OwnerControls({ project }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select label="Статус" options={STATUS_OPTIONS} value={project.status} onChange={(status) => updateMyProject(project.id, { status })} />
      <Button variant="ghost" leftIcon={Trash2} onClick={() => setConfirmOpen(true)} className="text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
        Видалити
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          deleteMyProject(project.id)
          navigate('/projects', { replace: true })
        }}
        title="Видалити проєкт?"
        description={`«${project.title}» буде видалено без можливості відновлення.`}
      >
        <p className="text-sm text-muted">Учасники більше не бачитимуть цей проєкт.</p>
      </ConfirmDialog>
    </div>
  )
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { markTargetRead } = useNotifications()
  const stored = useStore(projectsStore).find((p) => p.id === id)
  const { data, loading, error } = useAsync(() => getProject(id), id)
  const { isProjectMember, toggleProject } = useActivity()

  // Projects created in this browser come live from the store (status edits, deletion).
  const project = stored ?? (data?.ownerId ? undefined : data)
  const fullName = user.fullName
  useDocumentTitle(project?.title)

  useEffect(() => {
    if (project) markTargetRead('project', project.id)
  }, [project, markTargetRead])

  if (loading && !stored) {
    return (
      <>
        <BackLink to="/projects">Проєкти</BackLink>
        <Skeleton className="h-72 rounded-card" />
      </>
    )
  }

  if (!project || error) {
    return (
      <>
        <BackLink to="/projects">Проєкти</BackLink>
        <Card padding="none">
          <EmptyState
            icon={FolderKanban}
            title="Проєкт не знайдено"
            description="Можливо, його видалили або посилання застаріло."
            action={
              <Button as={Link} to="/projects">
                До всіх проєктів
              </Button>
            }
          />
        </Card>
      </>
    )
  }

  const status = PROJECT_STATUS[project.status]
  const isOwner = Boolean(project.ownerId) && project.ownerId === user.id
  const isMember = !isOwner && isProjectMember(project.id)
  const members = isMember ? [...project.members, { userId: user.id, name: fullName, role: 'Учасник' }] : project.members
  const isFull = members.length >= project.maxMembers
  const canJoin = !isOwner && !isMember && project.status !== 'done' && !isFull

  const joinAction = isOwner ? null : isMember ? (
    <Button variant="secondary" leftIcon={LogOut} onClick={() => toggleProject(project.id)}>
      Вийти з проєкту
    </Button>
  ) : (
    <Button leftIcon={UserPlus} disabled={!canJoin} onClick={() => toggleProject(project.id)}>
      {project.status === 'done' ? 'Проєкт завершено' : isFull ? 'Команда укомплектована' : 'Приєднатися до проєкту'}
    </Button>
  )

  const aside = (
    <>
      <Card as="section" aria-label="Команда" className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-heading">Команда</h2>
          <span className="text-sm font-semibold text-muted tabular-nums">
            {members.length}/{project.maxMembers}
          </span>
        </div>
        <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={members.length} aria-valuemax={project.maxMembers} aria-label="Заповненість команди">
          <div className={cn('h-full rounded-full bg-gradient-to-r transition-[width] duration-500', getTone(project.tone).gradient)} style={{ width: `${Math.min(100, (members.length / project.maxMembers) * 100)}%` }} />
        </div>
        <MemberList members={members} currentUser={user} />
      </Card>
      <Card className="p-5">
        <h2 className="mb-3 text-heading">Інформація</h2>
        <MetaList
          items={[
            { icon: CalendarDays, label: `Створено ${formatDayMonth(project.createdAt)}` },
            { icon: Clock, label: `Оновлено ${formatRelative(project.updatedAt)}` },
            { icon: Users, label: `До ${project.maxMembers} ${plural(project.maxMembers, ['учасника', 'учасників', 'учасників'])}` },
          ]}
        />
      </Card>
    </>
  )

  return (
    <>
      <BackLink to="/projects">Проєкти</BackLink>
      <ContentWithAside aside={aside}>
        <div className="flex flex-col gap-5">
          {/* Без overflow-hidden: інакше список «Статус» обрізається краєм картки. */}
          <Card as="header" padding="none">
            <div className={cn('h-2 rounded-t-card bg-gradient-to-r', getTone(project.tone).gradient)} aria-hidden />
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={status.tone} dot>
                  {status.label}
                </Badge>
                {isOwner && (
                  <Badge tone="amber" icon={Crown}>
                    Мій проєкт
                  </Badge>
                )}
                {isMember && <Badge tone="primary">Ви в команді</Badge>}
              </div>
              <h1 className="mt-4 text-title break-words">{project.title}</h1>
              <p className="mt-3 text-lg leading-relaxed break-words text-muted">{project.description}</p>
              <div className="mt-6">
                {isOwner ? <OwnerControls project={project} /> : joinAction}
                <ReportButton key={project.id} kind="project" item={project} />
              </div>
              <div className="mt-6 border-t border-line pt-4">
                <ContentRating targetType="project" targetId={project.id} targetTitle={project.title} />
              </div>
            </div>
          </Card>

          {project.details.length > 0 && (
            <Card as="section" aria-label="Про проєкт" className="p-6 sm:p-8">
              <h2 className="mb-3 text-heading">Про проєкт</h2>
              <div className="space-y-3 leading-relaxed break-words text-fg/90">
                {project.details.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Card>
          )}

          <Card as="section" aria-label="Навички та ролі" className="grid gap-6 p-6 sm:p-8 @2xl:grid-cols-2">
            <div>
              <h2 className="mb-3 text-heading">Потрібні навички</h2>
              <ul className="flex flex-wrap gap-2">
                {project.skills.map((s) => (
                  <li key={s}>
                    <Badge tone={project.tone} size="lg">
                      {s}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-3 text-heading">Шукаємо</h2>
              {project.lookingFor.length > 0 && project.status !== 'done' ? (
                <ul className="flex flex-wrap gap-2">
                  {project.lookingFor.map((r) => (
                    <li key={r}>
                      <Badge variant="outline" size="lg" icon={Search}>
                        {r}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Команда зараз не шукає нових учасників.</p>
              )}
            </div>
          </Card>
        </div>
      </ContentWithAside>
    </>
  )
}