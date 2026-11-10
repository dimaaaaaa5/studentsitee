import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { usePersistentState } from '@/hooks/usePersistentState'
import { ActivityContext } from './contexts'

/**
 * The current student's participation: joined communities and projects, events they're
 * going to, liked posts, viewed announcements. Persisted locally until a backend exists.
 */
const EMPTY = []
const DEMO_JOINED = ['c2']
const DEMO_GOING = ['e1']

export function ActivityProvider({ children }) {
  const { user } = useAuth()
  // State is kept per account; the demo account starts with a little activity.
  const uid = user?.id ?? 'guest'
  const k = (name) => `lp:${uid}:${name}`
  const isDemo = uid === 'u-1'
  const [joined, setJoined] = usePersistentState(k('joined-communities'), isDemo ? DEMO_JOINED : EMPTY)
  const [going, setGoing] = usePersistentState(k('going-events'), isDemo ? DEMO_GOING : EMPTY)
  const [projects, setProjects] = usePersistentState(k('joined-projects'), EMPTY)
  const [liked, setLiked] = usePersistentState(k('liked-posts'), EMPTY)
  const [viewed, setViewed] = usePersistentState(k('viewed-announcements'), EMPTY)
  const [saved, setSaved] = usePersistentState(k('saved-resources'), EMPTY)
  const [reserved, setReserved] = usePersistentState(k('reserved-books'), EMPTY)
  const [favorites, setFavorites] = usePersistentState(k('favorite-listings'), EMPTY)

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
      toggleFavorite: toggle(setFavorites),
      markViewed: (id) => setViewed((ids) => (ids.includes(id) ? ids : [...ids, id])),
    }
  }, [setJoined, setGoing, setProjects, setLiked, setViewed, setSaved, setReserved, setFavorites])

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
      favoriteListings: favorites,
      isSaved: (id) => saved.includes(id),
      isReserved: (id) => reserved.includes(id),
      isFavorite: (id) => favorites.includes(id),
      ...actions,
    }),
    [joined, going, projects, liked, viewed, saved, reserved, favorites, actions],
  )

  return <ActivityContext value={value}>{children}</ActivityContext>
}
