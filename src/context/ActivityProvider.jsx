import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { getMyActivity, registerView, setActivity } from '@/services/activityService'
import { ActivityContext } from './contexts'

/**
 * The current student's participation: joined communities and projects, events they're
 * going to, liked posts, viewed announcements, saved materials, reserved books.
 * Loaded from the database; changes show at once and are saved in the background.
 */
const EMPTY = { joined: [], going: [], projects: [], liked: [], viewed: [], saved: [], reserved: [] }

export function ActivityProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [state, setState] = useState({ userId: null, sets: EMPTY })
  // Дані іншого акаунта (після виходу) не показуємо.
  const sets = state.userId === userId ? state.sets : EMPTY

  useEffect(() => {
    if (!userId) return
    let active = true
    getMyActivity()
      .then((loaded) => active && setState({ userId, sets: loaded }))
      .catch((err) => console.error(err))
    return () => {
      active = false
    }
  }, [userId])

  // Перечитати з бази (наприклад, база сама додала студента в створену ним спільноту).
  const reloadActivity = useCallback(
    () =>
      getMyActivity()
        .then((loaded) => setState({ userId, sets: loaded }))
        .catch((err) => console.error(err)),
    [userId],
  )

  const change = useCallback(
    (kind, id, on) =>
      setState((s) => {
        const cur = s.userId === userId ? s.sets : EMPTY
        return { userId, sets: { ...cur, [kind]: on ? [...cur[kind], id] : cur[kind].filter((x) => x !== id) } }
      }),
    [userId],
  )

  const toggle = useCallback(
    (kind) => (id) => {
      const on = !sets[kind].includes(id)
      change(kind, id, on)
      // Не вдалося зберегти (наприклад, команда вже заповнена) — повертаємо як було.
      setActivity(kind, id, on).catch((err) => {
        console.error(err)
        change(kind, id, !on)
      })
    },
    [sets, change],
  )

  const markViewed = useCallback(
    (id) => {
      if (sets.viewed.includes(id)) return
      change('viewed', id, true)
      registerView(id).catch((err) => console.error(err))
    },
    [sets, change],
  )

  const value = useMemo(
    () => ({
      joinedCommunities: sets.joined,
      goingEvents: sets.going,
      joinedProjects: sets.projects,
      isJoined: (id) => sets.joined.includes(id),
      isGoing: (id) => sets.going.includes(id),
      isProjectMember: (id) => sets.projects.includes(id),
      isLiked: (id) => sets.liked.includes(id),
      isViewed: (id) => sets.viewed.includes(id),
      savedResources: sets.saved,
      isSaved: (id) => sets.saved.includes(id),
      isReserved: (id) => sets.reserved.includes(id),
      toggleCommunity: toggle('joined'),
      toggleEvent: toggle('going'),
      toggleProject: toggle('projects'),
      toggleLike: toggle('liked'),
      toggleSavedResource: toggle('saved'),
      toggleReserved: toggle('reserved'),
      markViewed,
      reloadActivity,
    }),
    [sets, toggle, markViewed, reloadActivity],
  )

  return <ActivityContext value={value}>{children}</ActivityContext>
}
