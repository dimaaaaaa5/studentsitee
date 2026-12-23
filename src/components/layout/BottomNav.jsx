import { NavLink } from 'react-router-dom'
import { BOTTOM_NAV } from '@/constants/navigation'
import { useNavigationBadges } from '@/hooks/useNavigationBadges'
import { useUI } from '@/hooks/useUI'
import { cn } from '@/utils/cn'

const itemClasses = 'flex flex-1 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors'

/** Mobile tab bar (< lg). The last item opens the full sidebar drawer. */
export function BottomNav() {
  const { openSidebar, isSidebarOpen } = useUI()
  const badges = useNavigationBadges()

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
            {({ isActive }) => {
              const badge = badges[to] ?? 0
              return (
                <>
                  <span className={cn('relative flex h-7 w-12 items-center justify-center rounded-full transition-colors', isActive && 'bg-primary/15')}>
                    <Icon className="size-5" aria-hidden />
                    {badge > 0 && (
                      <span
                        className="absolute -top-1 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[0.5625rem] font-bold text-white ring-2 ring-bg-elevated"
                        role="img"
                        aria-label={`${badge} непрочитаних`}
                      >
                        {badge > 10 ? '10+' : badge}
                      </span>
                    )}
                  </span>
                  {label}
                </>
              )
            }}
          </NavLink>
        ),
      )}
    </nav>
  )
}
