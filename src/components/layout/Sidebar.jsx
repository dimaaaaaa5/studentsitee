/* oxlint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click is a mouse shortcut; Esc and the close button cover keyboard users */
import { useEffect } from 'react'
import { MessagesSquare, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { IconButton } from '@/components/ui'
import { AnonymousChatWidget } from '@/components/widgets/AnonymousChatWidget'
import { MAIN_NAV } from '@/constants/navigation'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { useMessages } from '@/hooks/useMessages'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useUI } from '@/hooks/useUI'
import { cn } from '@/utils/cn'
import { Logo } from './Logo'
import { NavItem } from './NavItem'

function SidebarNav({ collapsed = false, onNavigate, footer }) {
  const { unread } = useMessages()
  const BADGES = { '/messages': unread }
  return (
    <nav aria-label="Головна навігація" className={cn('panel flex flex-col gap-1 p-3', collapsed && 'p-2')}>
      {MAIN_NAV.map((item) => (
        <NavItem
          key={item.to}
          to={item.to}
          end={item.end}
          icon={item.icon}
          badge={BADGES[item.to]}
          collapsed={collapsed}
          onNavigate={onNavigate}
        >
          {item.label}
        </NavItem>
      ))}
      {footer}
    </nav>
  )
}

/**
 * Left sidebar.
 *  - ≥ lg: sticky column; can be collapsed to an icon rail (persisted).
 *  - < lg: slide-in drawer controlled by UIContext (opened from header / bottom bar).
 */
export function Sidebar() {
  const { isSidebarOpen, closeSidebar, isSidebarCollapsed: collapsed, toggleSidebarCollapsed } = useUI()
  const { pathname } = useLocation()
  // Render either the desktop column or the mobile drawer — never both — so widgets mount once.
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  useEffect(() => {
    closeSidebar()
  }, [pathname, closeSidebar])
  useLockBodyScroll(isSidebarOpen)
  useEscapeKey(closeSidebar, isSidebarOpen)

  const collapseToggle = (
    <button
      type="button"
      onClick={toggleSidebarCollapsed}
      aria-expanded={!collapsed}
      title={collapsed ? 'Розгорнути панель' : 'Згорнути панель'}
      className={cn(
        'mt-1 flex h-10 items-center gap-3 rounded-control border-t border-line px-4 pt-1 text-sm text-subtle transition-colors hover:text-fg',
        collapsed && 'justify-center px-0',
      )}
    >
      {collapsed ? <PanelLeftOpen className="size-5" aria-hidden /> : <PanelLeftClose className="size-5" aria-hidden />}
      {collapsed ? <span className="sr-only">Розгорнути панель</span> : 'Згорнути панель'}
    </button>
  )

  if (isDesktop) {
    return (
      <aside
        className={cn(
          'sticky top-header hidden h-[calc(100dvh-var(--spacing-header))] shrink-0 flex-col gap-4 py-4 pl-4 lg:flex',
          'transition-[width] duration-300 ease-smooth',
          collapsed ? 'w-sidebar-collapsed' : 'w-sidebar',
        )}
      >
        <SidebarNav collapsed={collapsed} footer={collapseToggle} />
        {collapsed ? (
          <IconButton
            icon={MessagesSquare}
            label="Анонімний чат — розгорнути панель"
            size="lg"
            onClick={toggleSidebarCollapsed}
            className="mx-auto border-violet/40 bg-violet/15 text-violet-fg hover:bg-violet/25"
          />
        ) : (
          <AnonymousChatWidget className="min-h-64 flex-1" />
        )}
      </aside>
    )
  }

  return (
    <div className={cn('fixed inset-0 z-50 lg:hidden', !isSidebarOpen && 'pointer-events-none')} aria-hidden={!isSidebarOpen}>
      <div
        className={cn('absolute inset-0 bg-overlay backdrop-blur-sm transition-opacity duration-300', isSidebarOpen ? 'opacity-100' : 'opacity-0')}
        onClick={closeSidebar}
      />
      <aside
        className={cn(
          'absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col gap-4 overflow-y-auto border-r border-line bg-bg-elevated p-4 transition-transform duration-300 ease-smooth',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        inert={!isSidebarOpen}
      >
        <div className="flex items-center justify-between">
          <Logo />
          <IconButton icon={X} label="Закрити меню" variant="ghost" onClick={closeSidebar} />
        </div>
        <SidebarNav onNavigate={closeSidebar} />
        <AnonymousChatWidget className="h-80 shrink-0" />
      </aside>
    </div>
  )
}
