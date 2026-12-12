import { MessageSquare, UserRound } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackLink } from '@/components/layout'
import { ProfileDetails } from '@/components/features/profile/ProfileDetails'
import { ProfileHeader } from '@/components/features/profile/ProfileHeader'
import { Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMessages } from '@/hooks/useMessages'
import { useOnline } from '@/hooks/useOnline'
import { openDirectConversation } from '@/services/messagesService'
import { getStudent } from '@/services/studentsService'

/** Public profile of another student. */
export default function StudentProfilePage() {
  const { id } = useParams()
  const { data: student, loading, error } = useAsync(() => getStudent(id), id)
  const { store } = useMessages()
  const online = useOnline(id)
  const navigate = useNavigate()
  useDocumentTitle(student?.fullName)

  if (loading) return <Skeleton className="h-80 rounded-card" />
  if (error) {
    return (
      <Card padding="none">
        <EmptyState
          icon={UserRound}
          title="Студента не знайдено"
          action={
            <Button as={Link} to="/messages">
              До повідомлень
            </Button>
          }
        />
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <BackLink to="/messages">Повідомлення</BackLink>
      <ProfileHeader
        profile={student}
        online={online}
        actions={
          <Button leftIcon={MessageSquare} onClick={async () => navigate(`/messages/${await openDirectConversation(store, student.id)}`)}>
            Написати повідомлення
          </Button>
        }
      />
      <ProfileDetails profile={student} />
    </div>
  )
}
