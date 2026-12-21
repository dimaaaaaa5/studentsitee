import { useState } from 'react'
import { ReportButton } from '@/components/features/board/ReportDialog'
import { CalendarDays, Check, Clock, MapPin, Trash2, UserRound, Users } from 'lucide-react'
import { Badge, Button, ConfirmDialog } from '@/components/ui'
import { usePreview } from '@/hooks/usePreview'
import { useAuth } from '@/hooks/useAuth'
import { deleteEvent } from '@/services/eventsService'
import { CoverArt } from '@/components/widgets/CoverArt'
import { MetaList } from '@/components/widgets/MetaList'
import { EVENT_TYPES } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { formatLongDate, formatTime } from '@/utils/date'
import { plural } from '@/utils/format'

export function EventPreview({ item }) {
  const { isGoing, toggleEvent } = useActivity()
  const type = EVENT_TYPES[item.type]
  const going = isGoing(item.id)
  const [now] = useState(() => Date.now())
  const [confirm, setConfirm] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const { closePreview } = usePreview()
  const { user } = useAuth()
  const isOwner = Boolean(item.ownerId) && item.ownerId === user?.id
  // Автор видаляє свою подію, адміністрація — будь-яку.
  const canDelete = isOwner || Boolean(user?.isStaff)
  const isPast = new Date(item.startsAt).getTime() < now
  const isDeadline = item.type === 'deadline'
  const attendees = item.attendees + (going ? 1 : 0)

  return (
    <article>
      <CoverArt tone={type.tone} icon={type.icon} badge={type.label} className="h-40">
        <Badge tone="primary" variant="solid" className="absolute top-3 right-14">
          {formatTime(item.startsAt)}
        </Badge>
      </CoverArt>
      <div className="p-6">
        <h2 className="text-heading sm:text-2xl">{item.title}</h2>
        <MetaList
          className="mt-4"
          items={[
            { icon: CalendarDays, label: formatLongDate(item.startsAt) },
            { icon: Clock, label: formatTime(item.startsAt) },
            { icon: MapPin, label: item.location },
            { icon: UserRound, label: `Організатор: ${item.organizer}` },
            !isDeadline && { icon: Users, label: `${attendees} ${plural(attendees, ['учасник', 'учасники', 'учасників'])}` },
          ]}
        />
        <p className="mt-5 leading-relaxed text-fg/90">{item.description}</p>
        {!isDeadline && !isPast && !isOwner && (
          <Button
            className="mt-6"
            variant={going ? 'secondary' : 'primary'}
            leftIcon={going ? Check : undefined}
            onClick={() => toggleEvent(item.id)}
            aria-pressed={going}
          >
            {going ? 'Ви йдете · Скасувати' : 'Я піду'}
          </Button>
        )}
        {isPast && <p className="mt-6 text-sm text-subtle">Подія вже відбулася.</p>}
        <ReportButton kind="event" item={item} className="mt-3" />
        {canDelete && (
          <>
            <Button variant="ghost" leftIcon={Trash2} onClick={() => setConfirm(true)} className="mt-3 ml-2 text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
              Видалити подію
            </Button>
            <ConfirmDialog
              open={confirm}
              onClose={() => {
                setConfirm(false)
                setDeleteError('')
              }}
              onConfirm={async () => {
                try {
                  await deleteEvent(item.id)
                  setConfirm(false)
                  closePreview()
                } catch (err) {
                  setDeleteError(err.message)
                }
              }}
              title="Видалити подію?"
              description={
                isOwner
                  ? `«${item.title}» зникне з календаря.`
                  : `«${item.title}» зникне з календаря для всіх. Ті, хто збирався піти, отримають сповіщення про скасування.`
              }
            >
              {deleteError && (
                <p role="alert" className="text-sm text-danger-fg">
                  {deleteError}
                </p>
              )}
            </ConfirmDialog>
          </>
        )}
      </div>
    </article>
  )
}
