import { useEffect, useState } from 'react'
import { AlarmClock, CalendarDays, Check, Eye, Link2, MapPin, Megaphone, Pin, Send, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackLink, ContentWithAside } from '@/components/layout'
import { Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, Skeleton } from '@/components/ui'
import { AccentListItem } from '@/components/widgets/AccentListItem'
import { CoverArt } from '@/components/widgets/CoverArt'
import { MetaList } from '@/components/widgets/MetaList'
import { SectionCard } from '@/components/widgets/SectionCard'
import { ANNOUNCEMENT_CATEGORIES } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useOpenItem } from '@/hooks/useOpenItem'
import { useNotifications } from '@/hooks/useNotifications'
import { deleteAnnouncement, getAnnouncement, getRelatedAnnouncements } from '@/services/announcementsService'
import { formatDayMonth, formatLongDate, formatShortDate, formatTime } from '@/utils/date'
import { formatCount, plural } from '@/utils/format'
import ContentRating from '@/components/ContentRating'

/** Staff can delete announcements. */
function DeleteAnnouncement({ item }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  return (
    <>
      <Button variant="ghost" leftIcon={Trash2} onClick={() => setOpen(true)} className="text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
        Видалити оголошення
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={async () => {
          try {
            await deleteAnnouncement(item.id)
            navigate('/announcements', { replace: true })
          } catch (err) {
            setError(err.message)
          }
        }}
        title="Видалити оголошення?"
        description={`«${item.title}» буде видалено без можливості відновлення.`}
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

function CopyLinkButton() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked — nothing to do */
    }
  }
  return (
    <Button variant="secondary" size="sm" leftIcon={copied ? Check : Link2} onClick={copy} aria-live="polite">
      {copied ? 'Скопійовано' : 'Копіювати посилання'}
    </Button>
  )
}

function Related({ item }) {
  const { data, loading } = useAsync(() => getRelatedAnnouncements(item), item.id)
  const open = useOpenItem()
  if (!loading && data.length === 0) return null
  return (
    <SectionCard title="Схожі оголошення" to={`/announcements?category=${item.category}`}>
      {loading ? (
        <Skeleton className="h-24" />
      ) : (
        <ul className="-mx-2 flex flex-col gap-1">
          {data.map((a) => (
            <AccentListItem
              key={a.id}
              tone={ANNOUNCEMENT_CATEGORIES[a.category].tone}
              title={a.title}
              meta={formatShortDate(a.publishedAt)}
              onClick={() => open('announcement', a.id)}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  )
}

function DetailSkeleton() {
  return (
    <Card padding="none" className="overflow-hidden" aria-busy="true">
      <Skeleton className="h-52 rounded-none" />
      <div className="space-y-4 p-6 sm:p-8">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </Card>
  )
}

export default function AnnouncementDetailPage() {
  const { id } = useParams()
  const { data: item, loading, error } = useAsync(() => getAnnouncement(id), id)
  const { markViewed, isViewed } = useActivity()
  const { user } = useAuth()
  const { markTargetRead } = useNotifications()
  useDocumentTitle(item?.title)
  const [now] = useState(() => Date.now())

  // Count the view once per student (mock view counter).
  useEffect(() => {
    if (item) markViewed(item.id)
  }, [item, markViewed])

  useEffect(() => {
    if (item) markTargetRead('announcement', item.id)
  }, [item, markTargetRead])

  if (loading) {
    return (
      <>
        <BackLink to="/announcements">Оголошення</BackLink>
        <DetailSkeleton />
      </>
    )
  }

  if (error) {
    return (
      <>
        <BackLink to="/announcements">Оголошення</BackLink>
        <Card padding="none">
          <EmptyState
            icon={Megaphone}
            title="Оголошення не знайдено"
            description="Можливо, його видалили або посилання застаріло."
            action={
              <Button as={Link} to="/announcements">
                До всіх оголошень
              </Button>
            }
          />
        </Card>
      </>
    )
  }

  const cat = ANNOUNCEMENT_CATEGORIES[item.category]
  const views = item.views + (isViewed(item.id) ? 1 : 0)
  const deadlinePassed = item.deadline && new Date(item.deadline).getTime() < now

  const aside = (
    <>
      <Card className="p-5">
        <h2 className="mb-3 text-heading">Деталі</h2>
        <MetaList
          items={[
            { icon: CalendarDays, label: `Опубліковано ${formatDayMonth(item.publishedAt)} о ${formatTime(item.publishedAt)}` },
            { icon: Eye, label: `${formatCount(views)} ${plural(views, ['перегляд', 'перегляди', 'переглядів'])}` },
            item.deadline && { icon: AlarmClock, label: `Дедлайн: ${formatLongDate(item.deadline)}, ${formatTime(item.deadline)}` },
            item.location && { icon: MapPin, label: item.location },
            item.contact && { icon: Send, label: `Контакт: ${item.contact}` },
          ]}
        />
        <div className="mt-5 flex flex-col items-start gap-2">
          <CopyLinkButton />
          {user.isStaff && <DeleteAnnouncement item={item} />}
        </div>
      </Card>
      <Related item={item} />
    </>
  )

  return (
    <>
      <BackLink to="/announcements">Оголошення</BackLink>
      <ContentWithAside aside={aside}>
        <Card as="article" padding="none" className="overflow-hidden">
          <CoverArt tone={cat.tone} icon={cat.icon} badge={cat.label} className="h-44 sm:h-52">
            {item.pinned && (
              <Badge variant="overlay" icon={Pin} className="absolute top-3 right-3">
                Закріплено
              </Badge>
            )}
          </CoverArt>
          <div className="p-6 sm:p-8">
            <h1 className="text-title">{item.title}</h1>

            <div className="mt-5 flex items-center gap-3">
              <Avatar name={item.author.name} size="md" tone={item.author.type === 'student' ? undefined : cat.tone} />
              <div className="min-w-0">
                <p className="font-semibold">
                  {item.ownerId && item.ownerId !== user.id ? (
                    <Link to={`/students/${item.ownerId}`} className="hover:underline">
                      {item.author.name}
                    </Link>
                  ) : (
                    item.author.name
                  )}
                </p>
                <p className="text-sm text-muted">
                  {item.author.role} · <time dateTime={item.publishedAt}>{formatShortDate(item.publishedAt)}</time>
                </p>
              </div>
            </div>

            {item.deadline && (
              <div
                className={`mt-6 flex items-center gap-3 rounded-control border px-4 py-3 text-sm ${deadlinePassed ? 'border-line text-muted' : 'border-amber/40 bg-amber/10 text-amber-fg'}`}
              >
                <AlarmClock className="size-5 shrink-0" aria-hidden />
                {deadlinePassed ? 'Термін подання завершився' : `Дедлайн: ${formatLongDate(item.deadline)}, ${formatTime(item.deadline)}`}
              </div>
            )}

            <div className="mt-6 space-y-4 text-[1.0625rem] leading-relaxed text-fg/90">
              {item.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-6 border-t border-line pt-4">
              <ContentRating targetType="announcement" targetId={item.id} targetTitle={item.title} />
            </div>
          </div>
        </Card>
      </ContentWithAside>
    </>
  )
}