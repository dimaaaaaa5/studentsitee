import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { usePersistentState } from '@/hooks/usePersistentState'
import { ActivityContext } from './contexts'

/**
 * The current student's participation: joined communities and projects, events they're
 * going to, liked posts, viewed announcements. Persisted locally until a backend exists.
 */
const EMPTY = []

export function ActivityProvider({ children }) {
  const { user } = useAuth()
  // State is kept per account.
  const uid = user?.id ?? 'guest'
  const k = (name) => `lp:${uid}:${name}`
  const [joined, setJoined] = usePersistentState(k('joined-communities'), EMPTY)
  const [going, setGoing] = usePersistentState(k('going-events'), EMPTY)
  const [projects, setProjects] = usePersistentState(k('joined-projects'), EMPTY)
  const [liked, setLiked] = usePersistentState(k('liked-posts'), EMPTY)
  const [viewed, setViewed] = usePersistentState(k('viewed-announcements'), EMPTY)
  const [saved, setSaved] = usePersistentState(k('saved-resources'), EMPTY)
  const [reserved, setReserved] = usePersistentState(k('reserved-books'), EMPTY)

  // State setters are stable, so the actions are created once.
  const actions = useMemo(() => {
    const toggle = (setter) => (id) => setter((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))
    return {
      toggleCommunity: toggle(setJoined),
      toggleEvent: toggle(setGoing),
      toggleProject: toggle(setProjects),
      toggleLike: toggle(setLiked),
      toggleSavedResource: toggle(setSaved),
      toggleReserved: toggle(setReserved),
      markViewed: (id) => setViewed((ids) => (ids.includes(id) ? ids : [...ids, id])),
    }
  }, [setJoined, setGoing, setProjects, setLiked, setViewed, setSaved, setReserved])

  const value = useMemo(
    () => ({
      joinedCommunities: joined,
      goingEvents: going,
      joinedProjects: projects,
      isJoined: (id) => joined.includes(id),
      isGoing: (id) => going.includes(id),
      isProjectMember: (id) => projects.includes(id),
      isLiked: (id) => liked.includes(id),
      isViewed: (id) => viewed.includes(id),
      savedResources: saved,
      isSaved: (id) => saved.includes(id),
      isReserved: (id) => reserved.includes(id),
      ...actions,
    }),
    [joined, going, projects, liked, viewed, saved, reserved, actions],
  )

  return <ActivityContext value={value}>{children}</ActivityContext>
}
