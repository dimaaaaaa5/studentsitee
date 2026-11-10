import { useMemo } from 'react'
import { Bookmark, CalendarDays, FolderKanban, Pencil, Sparkles, Store, Users } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { ContentWithAside } from '@/components/layout'
import { ProfileDetails } from '@/components/features/profile/ProfileDetails'
import { ProfileHeader } from '@/components/features/profile/ProfileHeader'
import { Button, Card } from '@/components/ui'
import { AccentListItem } from '@/components/widgets/AccentListItem'
import { SectionCard } from '@/components/widgets/SectionCard'
import { COMMUNITIES } from '@/data/communities'
import { useActivity } from '@/hooks/useActivity'
import { useAuth } from '@/hooks/useAuth'
import { useOpenItem } from '@/hooks/useOpenItem'
import { useStore } from '@/hooks/useStore'
import { marketStore } from '@/services/marketService'
import { projectsStore } from '@/services/projectsService'

const COMPLETENESS_FIELDS = ['department', 'specialty', 'group', 'bio', 'skills', 'interests']

export default function ProfilePage() {
  const { user } = useAuth()
  const { state } = useLocation()
  const { joinedCommunities, goingEvents, joinedProjects, savedResources } = useActivity()
  const open = useOpenItem()
  const myProjects = useStore(projectsStore).filter((p) => p.ownerId === user.id)
  const myListings = useStore(marketStore).filter((l) => l.ownerId === user.id)

  const communities = useMemo(() => COMMUNITIES.filter((c) => joinedCommunities.includes(c.id)), [joinedCommunities])
  const missing = COMPLETENESS_FIELDS.filter((f) => (Array.isArray(user[f]) ? user[f].length === 0 : !user[f]))
  const completeness = Math.round(((COMPLETENESS_FIELDS.length - missing.length) / COMPLETENESS_FIELDS.length) * 100)

  const stats = [
    { icon: Users, label: 'Спільноти', value: joinedCommunities.length, to: '/communities?mine=1' },
    { icon: CalendarDays, label: 'Події', value: goingEvents.length, to: '/events?mine=1' },
    { icon: FolderKanban, label: 'Проєкти', value: joinedProjects.length + myProjects.length, to: '/projects?mine=1' },
    { icon: Bookmark, label: 'Збережені', value: savedResources.length, to: '/study?saved=1' },
    { icon: Store, label: 'Оголошення', value: myListings.length, to: '/market?scope=mine' },
  ]

  const aside = (
    <>
      {completeness < 100 && (
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-amber-fg" aria-hidden />
            <h2 className="text-heading">Профіль заповнено на {completeness}%</h2>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100} aria-label="Заповненість профілю">
            <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${completeness}%` }} />
          </div>
          <p className="mt-3 text-sm text-muted">Додайте кафедру, навички та інтереси — так однодумцям буде легше вас знайти.</p>
          <Button as={Link} to="/profile/edit" size="sm" variant="soft" className="mt-3">
            Заповнити профіль
          </Button>
        </Card>
      )}
      <Card as="section" aria-label="Активність" className="p-5">
        <h2 className="mb-3 text-heading">Активність</h2>
        <ul className="-mx-2 flex flex-col">
          {stats.map(({ icon: Icon, label, value, to }) => (
            <li key={label}>
              <Link to={to} className="flex items-center gap-3 rounded-control px-2 py-2.5 transition-colors hover:bg-surface-2">
                <Icon className="size-4 text-link" aria-hidden />
                <span className="flex-1 font-medium">{label}</span>
                <span className="font-bold tabular-nums">{value}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
      {communities.length > 0 && (
        <SectionCard title="Мої спільноти" to="/communities?mine=1">
          <ul className="-mx-2 flex flex-col gap-1">
            {communities.map((c) => (
              <AccentListItem key={c.id} tone={c.tone} title={c.name} onClick={() => open('community', c.id)} />
            ))}
          </ul>
        </SectionCard>
      )}
    </>
  )

  return (
    <ContentWithAside aside={aside}>
      <div className="flex flex-col gap-5">
        {state?.message && (
          <p role="status" className="rounded-control border border-success/40 bg-success/10 px-4 py-3 text-sm text-success animate-fade-up">
            {state.message}
          </p>
        )}
        <ProfileHeader
          profile={user}
          actions={
            <Button as={Link} to="/profile/edit" variant="secondary" leftIcon={Pencil}>
              Редагувати профіль
            </Button>
          }
        />
        <ProfileDetails profile={user} />
        <p className="text-xs text-subtle">
          Пошта {user.email} видима лише вам. Дані профілю зберігаються локально в цьому браузері (демоверсія).
        </p>
      </div>
    </ContentWithAside>
  )
}
