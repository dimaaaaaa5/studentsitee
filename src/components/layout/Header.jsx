import { useState } from 'react'
import { MessageSquare, Menu, Moon, Search, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import { IconButton, Modal } from '@/components/ui'
import { useMessages } from '@/hooks/useMessages'
import { useTheme } from '@/hooks/useTheme'
import { useUI } from '@/hooks/useUI'
import { GlobalSearch } from './GlobalSearch'
import { Logo } from './Logo'
import { NotificationsMenu } from './NotificationsMenu'
import { UserMenu } from './UserMenu'

export function Header() {
  const { theme, toggleTheme } = useTheme()
  const { openSidebar } = useUI()
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const { unread } = useMessages()

  return (
    <header className="sticky top-0 z-30 h-header border-b border-line bg-bg-elevated/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-content items-center gap-2 px-4 sm:gap-3 sm:px-6">
        <IconButton icon={Menu} label="Відкрити меню" variant="ghost" className="-ml-2 hidden sm:inline-flex lg:hidden" onClick={openSidebar} />
        <Logo className="min-w-0 lg:w-[calc(var(--spacing-sidebar)-1.5rem)] lg:shrink-0" />

        <GlobalSearch className="ml-4 hidden max-w-xl flex-1 md:block" />

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <IconButton icon={Search} label="Пошук" className="md:hidden" onClick={() => setMobileSearchOpen(true)} />
          <IconButton
            as={Link}
            to="/messages"
            icon={MessageSquare}
            label={unread ? `Повідомлення: ${unread} непрочитаних` : 'Повідомлення'}
            count={unread}
            className="hidden sm:inline-flex"
          />
          <NotificationsMenu />
          <IconButton
            icon={theme === 'dark' ? Sun : Moon}
            label={theme === 'dark' ? 'Світла тема' : 'Темна тема'}
            onClick={toggleTheme}
            // На телефоні тема перемикається в «Налаштуваннях» — так шапка вміщається в екран.
            className="hidden sm:inline-flex"
          />
          <UserMenu />
        </div>
      </div>

      <Modal open={mobileSearchOpen} onClose={() => setMobileSearchOpen(false)} title="Пошук" size="lg">
        <GlobalSearch autoFocus onDone={() => setMobileSearchOpen(false)} />
      </Modal>
    </header>
  )
}
