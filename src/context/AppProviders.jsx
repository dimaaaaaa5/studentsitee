import { ActivityProvider } from './ActivityProvider'
import { AuthProvider } from './AuthProvider'
import { NotificationsProvider } from './NotificationsProvider'
import { ThemeProvider } from './ThemeProvider'
import { UIProvider } from './UIProvider'

export function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UIProvider>
          <NotificationsProvider>
            <ActivityProvider>{children}</ActivityProvider>
          </NotificationsProvider>
        </UIProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
