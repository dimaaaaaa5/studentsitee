import { ContentWithAside } from '@/components/layout'
import { EventsCalendarWidget } from '@/components/features/dashboard/EventsCalendarWidget'
import { ImportantNotifications } from '@/components/features/dashboard/ImportantNotifications'
import { LatestAnnouncements } from '@/components/features/dashboard/LatestAnnouncements'
import { PopularCommunities } from '@/components/features/dashboard/PopularCommunities'
import { QuickLinks } from '@/components/features/dashboard/QuickLinks'
import { RecentProjects } from '@/components/features/dashboard/RecentProjects'
import { UpcomingEvents } from '@/components/features/dashboard/UpcomingEvents'
import { WelcomeBanner } from '@/components/features/dashboard/WelcomeBanner'
import { FeedbackForm } from '@/components/widgets/FeedbackForm'
import { ProfileCard } from '@/components/widgets/ProfileCard'
import { RankedList } from '@/components/widgets/RankedList'
import { POPULAR_TOPICS } from '@/data/topics'
import { useActivity } from '@/hooks/useActivity'
import { useAuth } from '@/hooks/useAuth'
import { useNotifications } from '@/hooks/useNotifications'
import { useStore } from '@/hooks/useStore'
import { eventsStore } from '@/services/eventsService'
import { projectsStore } from '@/services/projectsService'
import { EVENTS } from '@/data/events'
import { isToday } from '@/utils/date'

export default function HomePage() {
  const { user } = useAuth()
  const { unreadCount } = useNotifications()
  const { joinedCommunities, goingEvents, joinedProjects } = useActivity()
  const myProjects = useStore(projectsStore)
  const myEvents = useStore(eventsStore)
  const eventsToday = [...myEvents, ...EVENTS].filter((e) => isToday(e.startsAt)).length

  const aside = (
    <>
      <ProfileCard
        user={user}
        stats={[
          { label: 'Спільноти', value: joinedCommunities.length },
          { label: 'Події', value: goingEvents.length },
          { label: 'Проєкти', value: joinedProjects.length + myProjects.filter((p) => p.ownerId === user.id).length },
        ]}
      />
      <RankedList title="Популярні теми" items={POPULAR_TOPICS} />
      <EventsCalendarWidget />
      <FeedbackForm />
    </>
  )

  return (
    <ContentWithAside aside={aside}>
      <div className="flex flex-col gap-5">
        <WelcomeBanner name={user.firstNameVocative ?? user.firstName} eventsToday={eventsToday} unread={unreadCount} />
        <QuickLinks />
        <div className="grid gap-5 @xl:grid-cols-2">
          <LatestAnnouncements />
          <PopularCommunities />
        </div>
        <div className="grid gap-5 @xl:grid-cols-2">
          <UpcomingEvents />
          <ImportantNotifications />
        </div>
        <RecentProjects />
      </div>
    </ContentWithAside>
  )
}
