import { useCallback, useMemo, useState } from 'react'
import { usePersistentState } from '@/hooks/usePersistentState'
import { UIContext } from './contexts'

/** Global UI state: mobile drawer + collapsed desktop sidebar (persisted). */
export function UIProvider({ children }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setSidebarCollapsed] = usePersistentState('lp-sidebar-collapsed', false)

  const openSidebar = useCallback(() => setSidebarOpen(true), [])
  const closeSidebar = useCallback(() => setSidebarOpen(false), [])
  const toggleSidebarCollapsed = useCallback(() => setSidebarCollapsed((c) => !c), [setSidebarCollapsed])

  const value = useMemo(
    () => ({ isSidebarOpen, openSidebar, closeSidebar, isSidebarCollapsed, setSidebarCollapsed, toggleSidebarCollapsed }),
    [isSidebarOpen, openSidebar, closeSidebar, isSidebarCollapsed, setSidebarCollapsed, toggleSidebarCollapsed],
  )

  return <UIContext value={value}>{children}</UIContext>
}
