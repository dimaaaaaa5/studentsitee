import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authService from '@/services/authService'
import { AuthContext } from './contexts'

/**
 * Single source of truth for authentication. Pages call these actions instead of the
 * service directly, so swapping the local demo for a real API touches only authService.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(authService.getSessionUser)

  // Keep tabs in sync (logout in one tab logs out the others).
  useEffect(() => authService.onSessionChange(setUser), [])

  const login = useCallback(async (credentials) => {
    const u = await authService.login(credentials)
    setUser(u)
    return u
  }, [])

  const loginDemo = useCallback(async () => {
    const u = await authService.loginDemo()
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

  const userId = user?.id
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
      loginDemo,
      logout,
      updateProfile,
      completeRegistration,
      requestCode: authService.requestCode,
      verifyCode: authService.verifyCode,
      resetPassword: authService.resetPassword,
      changePassword: (data) => authService.changePassword(userId, data),
      clearAccountData: () => authService.clearAccountData(userId),
    }),
    [user, userId, login, loginDemo, logout, updateProfile, completeRegistration],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
