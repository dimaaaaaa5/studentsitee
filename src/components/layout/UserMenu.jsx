import { ChevronDown, LogOut, Settings, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar, Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui'
import { formatStudyYear, getInstitute } from '@/constants/university'
import { useAuth } from '@/hooks/useAuth'

/** Avatar button + profile dropdown. */
export function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null
  const fullName = user.fullName

  const go = (close, to) => {
    close()
    navigate(to)
  }

  return (
    <Dropdown
      align="end"
      width="w-64"
      trigger={(props, open) => (
        <button
          type="button"
          {...props}
          aria-label="Меню профілю"
          className="flex items-center gap-2 rounded-full p-0.5 pr-1 transition-colors hover:bg-surface-2 sm:pr-2"
        >
          <Avatar name={fullName} src={user.avatarUrl} tone={user.avatarTone} size="sm" />
          <ChevronDown className={`hidden size-4 text-muted transition-transform sm:block ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <div className="flex items-center gap-3 px-3 py-2.5">
            <Avatar name={fullName} src={user.avatarUrl} tone={user.avatarTone} size="md" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{fullName}</p>
              <p className="truncate text-xs text-muted">
                {[getInstitute(user.institute)?.short, formatStudyYear(user.year), user.group].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>
          <DropdownSeparator />
          <DropdownItem icon={User} onSelect={() => go(close, '/profile')}>
            Мій профіль
          </DropdownItem>
          <DropdownItem icon={Settings} onSelect={() => go(close, '/settings')}>
            Налаштування
          </DropdownItem>
          <DropdownSeparator />
          <DropdownItem
            icon={LogOut}
            danger
            onSelect={async () => {
              close()
              await logout()
              navigate('/login', { replace: true })
            }}
          >
            Вийти
          </DropdownItem>
        </>
      )}
    </Dropdown>
  )
}
