import { useState } from 'react'
import { BookOpen, Bookmark, BookmarkCheck, CalendarDays, Download, ExternalLink, FileText, GraduationCap, Layers, Lock, MapPin, Star, Trash2, UserRound } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackLink, ContentWithAside } from '@/components/layout'
import { ResourceAvailability } from '@/components/features/study/ResourceAvailability'
import { Badge, Button, Card, ConfirmDialog, EmptyState, Skeleton } from '@/components/ui'
import { AccentListItem } from '@/components/widgets/AccentListItem'
import { MetaList } from '@/components/widgets/MetaList'
import { SectionCard } from '@/components/widgets/SectionCard'
import { RESOURCE_TYPES, SUBJECTS } from '@/constants/categories'
import { tone as getTone } from '@/constants/theme'
import { formatStudyYear } from '@/constants/university'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useOpenItem } from '@/hooks/useOpenItem'
import { deleteResource, downloadOutline, getRelatedResources, getResource } from '@/services/resourcesService'
import { cn } from '@/utils/cn'
import { formatDayMonth } from '@/utils/date'
import { formatCount } from '@/utils/format'

/** The main action depends on the resource type: reserve / download / open externally. */
function PrimaryAction({ resource: r }) {
  const { isReserved, toggleReserved } = useActivity()

  if (r.type === 'programming' || (r.url && !r.filePath)) {
    if (!r.url) return null
    return (
      <Button as="a" href={r.url} target="_blank" rel="noopener noreferrer" rightIcon={ExternalLink}>
        Відкрити ресурс
      </Button>
    )
  }
  if (r.type === 'textbook') {
    const reserved = isReserved(r.id)
    const noCopies = r.copies.available === 0 && !reserved
    return (
      <div className="flex flex-col gap-1.5">
        <Button variant={reserved ? 'secondary' : 'primary'} leftIcon={BookOpen} disabled={noCopies} onClick={() => toggleReserved(r.id)} aria-pressed={reserved}>
          {reserved ? 'Скасувати бронювання' : noCopies ? 'Немає в наявності' : 'Забронювати примірник'}
        </Button>
        {reserved && <p className="text-xs text-green-fg">Заброньовано на 3 дні. Заберіть у бібліотеці зі студентським квитком.</p>}
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-1.5">
      <Button leftIcon={Download} onClick={() => downloadOutline(r)}>
        {r.filePath ? 'Завантажити файл' : 'Завантажити зміст (.md)'}
      </Button>
    </div>
  )
}

/** Private materials — the author; public ones — staff only. */
function DeleteResource({ resource: r }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  return (
    <>
      <Button variant="ghost" leftIcon={Trash2} onClick={() => setOpen(true)} className="text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
        Видалити
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={async () => {
          try {
            await deleteResource(r)
            navigate('/study', { replace: true })
          } catch (err) {
            setError(err.message)
          }
        }}
        title="Видалити матеріал?"
        description={r.visibility === 'public' ? `«${r.title}» зникне в усіх студентів.` : `«${r.title}» буде видалено разом із файлом.`}
      >
        {error && (
          <p role="alert" className="text-sm text-danger-fg">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </>
  )
}

function Related({ resource }) {
  const { data, loading } = useAsync(() => getRelatedResources(resource), resource.id)
  const open = useOpenItem()
  if (!loading && data.length === 0) return null
  return (
    <SectionCard title="Схожі матеріали" to={`/study?subject=${resource.subject}`}>
      {loading ? (
        <Skeleton className="h-28" />
      ) : (
        <ul className="-mx-2 flex flex-col gap-1">
          {data.map((r) => (
            <AccentListItem key={r.id} tone={RESOURCE_TYPES[r.type].tone} title={r.title} meta={`${RESOURCE_TYPES[r.type].single} · ${formatStudyYear(r.course)}`} onClick={() => open('resource', r.id)} />
          ))}
        </ul>
      )}
    </SectionCard>
  )
}

export default function ResourceDetailPage() {
  const { id } = useParams()
  const { data: r, loading, error } = useAsync(() => getResource(id), id)
  const { isSaved, toggleSavedResource, isReserved } = useActivity()
  const { user } = useAuth()
  useDocumentTitle(r?.title)

  if (loading) {
    return (
      <>
        <BackLink to="/study">Навчання</BackLink>
        <Skeleton className="h-72 rounded-card" />
      </>
    )
  }
  if (error) {
    return (
      <>
        <BackLink to="/study">Навчання</BackLink>
        <Card padding="none">
          <EmptyState
            icon={BookOpen}
            title="Матеріал не знайдено"
            action={
              <Button as={Link} to="/study">
                До всіх матеріалів
              </Button>
            }
          />
        </Card>
      </>
    )
  }

  const type = RESOURCE_TYPES[r.type]
  const Icon = type.icon
  const saved = isSaved(r.id)
  const canDelete = r.visibility === 'private' ? r.ownerId === user.id : user.isStaff

  const aside = (
    <>
      <Card className="p-5">
        <h2 className="mb-3 text-heading">Деталі</h2>
        <MetaList
          items={[
            (r.author || r.authorInfo) && { icon: UserRound, label: [r.author, r.authorInfo].filter(Boolean).join(' — ') },
            { icon: GraduationCap, label: `${SUBJECTS[r.subject].label}, ${formatStudyYear(r.course)}` },
            r.format && { icon: FileText, label: r.pages ? `${r.format}, ${r.pages} с.` : r.format },
            r.level && { icon: Layers, label: `Рівень: ${r.level}` },
            r.shelf && { icon: MapPin, label: r.shelf },
            r.downloads && { icon: Download, label: `${formatCount(r.downloads)} завантажень` },
            { icon: CalendarDays, label: `Оновлено ${formatDayMonth(r.updatedAt)}` },
          ]}
        />
      </Card>
      <Related resource={r} />
    </>
  )

  return (
    <>
      <BackLink to="/study">Навчання</BackLink>
      <ContentWithAside aside={aside}>
        <div className="flex flex-col gap-5">
          <Card as="header" padding="none" className="overflow-hidden">
            <div className={cn('h-2 bg-gradient-to-r', getTone(type.tone).gradient)} aria-hidden />
            <div className="flex flex-col gap-5 p-6 sm:flex-row sm:p-8">
              <span className={cn('flex size-20 shrink-0 items-center justify-center rounded-card bg-gradient-to-br text-white', getTone(type.tone).gradient)}>
                <Icon className="size-9" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={type.tone}>{type.single}</Badge>
                  <Badge variant="outline">{SUBJECTS[r.subject].label}</Badge>
                  <Badge variant="outline">{formatStudyYear(r.course)}</Badge>
                  {r.visibility === 'private' && (
                    <Badge variant="outline" icon={Lock}>
                      Лише для вас
                    </Badge>
                  )}
                  {r.rating > 0 && (
                    <span className="flex items-center gap-1 text-sm font-semibold text-amber-fg">
                      <Star className="size-4 fill-current" aria-hidden />
                      {r.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <h1 className="mt-3 text-title">{r.title}</h1>
                {(r.author || r.authorInfo) && <p className="mt-1.5 text-muted">{[r.author, r.authorInfo].filter(Boolean).join(' · ')}</p>}
                <ResourceAvailability resource={r} reserved={isReserved(r.id)} className="mt-3 text-sm" />
                <div className="mt-5 flex flex-wrap items-start gap-2">
                  <PrimaryAction resource={r} />
                  <Button variant="secondary" leftIcon={saved ? BookmarkCheck : Bookmark} onClick={() => toggleSavedResource(r.id)} aria-pressed={saved}>
                    {saved ? 'Збережено' : 'Зберегти'}
                  </Button>
                  {canDelete && <DeleteResource resource={r} />}
                </div>
              </div>
            </div>
          </Card>

          <Card as="section" aria-label="Опис" className="p-6 sm:p-8">
            <h2 className="mb-3 text-heading">Опис</h2>
            <p className="leading-relaxed whitespace-pre-line text-fg/90">{r.description || 'Опису немає.'}</p>
            {r.toc.length > 0 && <h2 className="mt-6 mb-3 text-heading">Зміст</h2>}
            <ol className="flex flex-col gap-2">
              {r.toc.map((item, i) => (
                <li key={item} className="flex items-start gap-3 rounded-control bg-field/40 px-4 py-2.5">
                  <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold', getTone(type.tone).soft)}>{i + 1}</span>
                  <span className="text-sm leading-relaxed">{item}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </ContentWithAside>
    </>
  )
}
