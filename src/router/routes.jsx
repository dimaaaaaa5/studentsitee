import { createBrowserRouter } from 'react-router-dom'
import { PageLoader } from '@/components/ui'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import RouteError from '@/pages/errors/RouteError'
import { GuestRoute, ProtectedRoute } from './ProtectedRoute'

// Code-split each page: the chunk loads on first navigation.
const page = (importer) => () => importer().then((m) => ({ Component: m.default }))

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    HydrateFallback: PageLoader,
    children: [
      {
        element: <GuestRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: 'login', handle: { title: 'Вхід' }, lazy: page(() => import('@/pages/auth/LoginPage')) },
              { path: 'register', handle: { title: 'Реєстрація' }, lazy: page(() => import('@/pages/auth/RegisterPage')) },
              { path: 'forgot-password', handle: { title: 'Відновлення пароля' }, lazy: page(() => import('@/pages/auth/ForgotPasswordPage')) },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, handle: { title: 'Головна' }, lazy: page(() => import('@/pages/home/HomePage')) },
              { path: 'announcements', handle: { title: 'Оголошення' }, lazy: page(() => import('@/pages/announcements/AnnouncementsPage')) },
              { path: 'announcements/:id', handle: { title: 'Оголошення' }, lazy: page(() => import('@/pages/announcements/AnnouncementDetailPage')) },
              { path: 'messages', handle: { title: 'Повідомлення' }, lazy: page(() => import('@/pages/messages/MessagesPage')) },
              { path: 'messages/:conversationId', handle: { title: 'Повідомлення' }, lazy: page(() => import('@/pages/messages/MessagesPage')) },
              { path: 'anonymous', handle: { title: 'Анонімний чат' }, lazy: page(() => import('@/pages/anonymous/AnonymousChatPage')) },
              { path: 'study', handle: { title: 'Навчання' }, lazy: page(() => import('@/pages/study/StudyPage')) },
              { path: 'study/:id', handle: { title: 'Навчання' }, lazy: page(() => import('@/pages/study/ResourceDetailPage')) },
              { path: 'projects', handle: { title: 'Проєкти' }, lazy: page(() => import('@/pages/projects/ProjectsPage')) },
              { path: 'projects/new', handle: { title: 'Новий проєкт' }, lazy: page(() => import('@/pages/projects/CreateProjectPage')) },
              { path: 'projects/:id', handle: { title: 'Проєкти' }, lazy: page(() => import('@/pages/projects/ProjectDetailPage')) },
              { path: 'communities', handle: { title: 'Спільноти' }, lazy: page(() => import('@/pages/communities/CommunitiesPage')) },
              { path: 'communities/:id', handle: { title: 'Спільноти' }, lazy: page(() => import('@/pages/communities/CommunityDetailPage')) },
              { path: 'events', handle: { title: 'Події' }, lazy: page(() => import('@/pages/events/EventsPage')) },
              { path: 'market', handle: { title: 'Ринок' }, lazy: page(() => import('@/pages/market/MarketPage')) },
              { path: 'market/new', handle: { title: 'Нове оголошення' }, lazy: page(() => import('@/pages/market/CreateListingPage')) },
              { path: 'market/:id', handle: { title: 'Ринок' }, lazy: page(() => import('@/pages/market/ListingDetailPage')) },
              { path: 'meet', handle: { title: 'Знайомства' }, lazy: page(() => import('@/pages/meet/MeetPage')) },
              { path: 'profile', handle: { title: 'Мій профіль' }, lazy: page(() => import('@/pages/profile/ProfilePage')) },
              { path: 'profile/edit', handle: { title: 'Редагування профілю' }, lazy: page(() => import('@/pages/profile/ProfileEditPage')) },
              { path: 'students/:id', handle: { title: 'Профіль студента' }, lazy: page(() => import('@/pages/profile/StudentProfilePage')) },
              { path: 'settings', handle: { title: 'Налаштування' }, lazy: page(() => import('@/pages/settings/SettingsPage')) },
              { path: 'ui-kit', handle: { title: 'UI Kit' }, lazy: page(() => import('@/pages/ui-kit/UiKitPage')) },
              { path: '*', handle: { title: 'Сторінку не знайдено' }, lazy: page(() => import('@/pages/errors/NotFoundPage')) },
            ],
          },
        ],
      },
    ],
  },
])
