import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authService from '@/services/authService'
import { startPresence, stopPresence } from '@/services/presenceService'
import { AuthContext } from './contexts'

/**
 * Single source of truth for authentication. Pages call these actions instead of the
 * service directly.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  // Сесія зберігається в браузері, але профіль треба завантажити з бази.
  useEffect(() => {
    let active = true
    authService.getSessionUser().then((u) => {
      if (!active) return
      setUser(u)
      setReady(true)
    })
    const unsubscribe = authService.onSessionChange(setUser)
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  // Позначка «в мережі» для інших студентів, поки сайт відкритий.
  const userId = user?.id
  useEffect(() => {
    if (!userId) return
    startPresence(userId)
    return stopPresence
  }, [userId])

  const login = useCallback(async (credentials) => {
    const u = await authService.login(credentials)
    setUser(u)
    return u
  }, [])

  const completeRegistration = useCallback(async (data) => {
    const u = await authService.completeRegistration(data)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const updateProfile = useCallback(
    async (patch) => {
      const u = await authService.updateProfile(userId, patch)
      setUser(u)
      return u
    },
    [userId],
  )

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
      updateProfile,
      completeRegistration,
      requestCode: authService.requestCode,
      verifyCode: authService.verifyCode,
      resetPassword: authService.resetPassword,
      changePassword: (data) => authService.changePassword(userId, data),
    }),
    [user, userId, login, logout, updateProfile, completeRegistration],
  )

  // Поки не відомо, чи студент увійшов, нічого не показуємо (це частки секунди).
  if (!ready) return null
  return <AuthContext value={value}>{children}</AuthContext>
}
