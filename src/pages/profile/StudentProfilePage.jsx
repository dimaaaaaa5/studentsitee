import { useState } from 'react'
import { Ban, MessageSquare, ShieldBan, UserRound } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackLink } from '@/components/layout'
import { BlockUserDialog } from '@/components/features/admin/BlockUserDialog'
import { ProfileDetails } from '@/components/features/profile/ProfileDetails'
import { ProfileHeader } from '@/components/features/profile/ProfileHeader'
import { Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMessages } from '@/hooks/useMessages'
import { useOnline } from '@/hooks/useOnline'
import { unblockUser } from '@/services/adminService'
import { openDirectConversation } from '@/services/messagesService'
import { getStudent } from '@/services/studentsService'

/** Public profile of another student. A blocked profile shows only «Профіль заблоковано». */
export default function StudentProfilePage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [version, setVersion] = useState(0)
  const { data: student, loading, error } = useAsync(() => getStudent(id), `${id}:${version}`)
  const { store } = useMessages()
  const online = useOnline(id)
  const navigate = useNavigate()
  const [blockOpen, setBlockOpen] = useState(false)
  const [actionError, setActionError] = useState('')
  useDocumentTitle(student?.blockedAt ? 'Профіль заблоковано' : student?.fullName)

  if (loading) return <Skeleton className="h-80 rounded-card" />
  if (error) {
    return (
      <Card padding="none">
        <EmptyState
          icon={UserRound}
          title="Профіль видалено або не знайдено"
          action={
            <Button as={Link} to="/messages">
              До повідомлень
            </Button>
          }
        />
      </Card>
    )
  }

  const reload = () => setVersion((v) => v + 1)
  const canModerate = user.isStaff && student.role === 'student'

  if (student.blockedAt) {
    return (
      <div className="flex flex-col gap-5">
        <BackLink to="/messages">Повідомлення</BackLink>
        <Card padding="none">
          <EmptyState
            icon={Ban}
            title="Профіль заблоковано"
            description={
              user.isStaff
                ? `${student.fullName} · ${student.email}${student.blockedReason ? ` · Причина: ${student.blockedReason}` : ''}`
                : 'Адміністрація заблокувала цей профіль.'
            }
            action={
              canModerate && (
                <Button
                  variant="secondary"
                  leftIcon={ShieldBan}
                  onClick={async () => {
                    try {
                      await unblockUser(student.id)
                      reload()
                    } catch (err) {
                      setActionError(err.message)
                    }
                  }}
                >
                  Розблокувати
                </Button>
              )
            }
          />
        </Card>
        {actionError && (
          <p role="alert" className="text-sm text-danger-fg">
            {actionError}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <BackLink to="/messages">Повідомлення</BackLink>
      <ProfileHeader
        profile={student}
        online={online}
        actions={
          <>
            <Button
              leftIcon={MessageSquare}
              onClick={async () => {
                try {
                  navigate(`/messages/${await openDirectConversation(store, student.id)}`)
                } catch (err) {
                  setActionError(err.message)
                }
              }}
            >
              Написати повідомлення
            </Button>
            {canModerate && (
              <Button variant="ghost" leftIcon={Ban} onClick={() => setBlockOpen(true)} className="text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
                Заблокувати
              </Button>
            )}
          </>
        }
      />
      {actionError && (
        <p role="alert" className="text-sm text-danger-fg">
          {actionError}
        </p>
      )}
      <ProfileDetails profile={student} />
      {canModerate && <BlockUserDialog student={student} open={blockOpen} onClose={() => setBlockOpen(false)} onBlocked={reload} />}
    </div>
  )
}
