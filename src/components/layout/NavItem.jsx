import { NavLink } from 'react-router-dom'
import { cn } from '@/utils/cn'

/** Sidebar link — filled blue pill when active, as in the template. Icon-only when `collapsed`. */
export function NavItem({ to, end, icon: Icon, badge, collapsed = false, children, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      title={collapsed ? children : undefined}
      aria-label={collapsed ? `${children}${badge > 0 ? `, ${badge} непрочитаних` : ''}` : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex h-12 items-center gap-3 rounded-control px-3.5 text-base font-medium',
          'transition-[background-color,color,box-shadow,padding] duration-200',
          collapsed && 'justify-center px-0',
          isActive
            ? 'bg-primary font-bold text-primary-fg shadow-[0_10px_24px_-12px_var(--lp-primary)]'
            : 'text-muted hover:bg-surface-2 hover:text-fg',
        )
      }
    >
      {Icon && <Icon className="size-5 shrink-0 transition-transform duration-200 group-hover:scale-110" aria-hidden />}
      {!collapsed && <span className="truncate">{children}</span>}
      {badge > 0 && (
        <span
          className={cn(
            'flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[0.6875rem] font-bold text-white',
            collapsed ? 'absolute top-1.5 right-2.5' : 'ml-auto',
          )}
          role="img"
          aria-label={`${badge} непрочитаних`}
        >
          {collapsed && badge > 10 ? '10+' : badge}
        </span>
      )}
    </NavLink>
  )
}
