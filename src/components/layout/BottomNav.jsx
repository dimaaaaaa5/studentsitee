import { NavLink } from 'react-router-dom'
import { BOTTOM_NAV } from '@/constants/navigation'
import { useUI } from '@/hooks/useUI'
import { cn } from '@/utils/cn'

const itemClasses = 'flex flex-1 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors'

/** Mobile tab bar (< lg). The last item opens the full sidebar drawer. */
export function BottomNav() {
  const { openSidebar, isSidebarOpen } = useUI()

  return (
    <nav
      aria-label="Швидка навігація"
      className="fixed inset-x-0 bottom-0 z-30 flex h-bottom-nav border-t border-line bg-bg-elevated/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      {BOTTOM_NAV.map(({ to, end, label, icon: Icon, action }) =>
        action === 'menu' ? (
          <button
            key={label}
            type="button"
            onClick={openSidebar}
            aria-expanded={isSidebarOpen}
            className={cn(itemClasses, 'text-muted hover:text-fg')}
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </button>
        ) : (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => cn(itemClasses, isActive ? 'text-link' : 'text-muted hover:text-fg')}
          >
            {({ isActive }) => (
              <>
                <span className={cn('flex h-7 w-12 items-center justify-center rounded-full transition-colors', isActive && 'bg-primary/15')}>
                  <Icon className="size-5" aria-hidden />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ),
      )}
    </nav>
  )
}
