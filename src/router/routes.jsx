import { createBrowserRouter } from 'react-router-dom'
import { PageLoader } from '@/components/ui'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import RouteError from '@/pages/errors/RouteError'
import { GuestRoute, ProtectedRoute } from './ProtectedRoute'
import Diary from '@/pages/Diary'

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
              { path: 'announcements/new', handle: { title: 'Нове оголошення' }, lazy: page(() => import('@/pages/announcements/CreateAnnouncementPage')) },
              { path: 'announcements/:id', handle: { title: 'Оголошення' }, lazy: page(() => import('@/pages/announcements/AnnouncementDetailPage')) },
              { path: 'board', handle: { title: 'Студ-дошка' }, lazy: page(() => import('@/pages/board/BoardPage')) },
              { path: 'admin', handle: { title: 'Репорти' }, lazy: page(() => import('@/pages/admin/AdminPage')) },
              { path: 'admin/blacklist', handle: { title: 'Чорний список' }, lazy: page(() => import('@/pages/admin/BlacklistPage')) },
              { path: 'admin/feedback', handle: { title: 'Відгуки спільноти' }, lazy: page(() => import('@/pages/admin/FeedbackPage')) },
              { path: 'admin/reports', handle: { title: 'Скарги' }, lazy: page(() => import('@/pages/admin/ReportsPage')) },
              { path: 'messages', handle: { title: 'Повідомлення' }, lazy: page(() => import('@/pages/messages/MessagesPage')) },
              { path: 'messages/:conversationId', handle: { title: 'Повідомлення' }, lazy: page(() => import('@/pages/messages/MessagesPage')) },
              { path: 'study', handle: { title: 'Навчання' }, lazy: page(() => import('@/pages/study/StudyPage')) },
              { path: 'study/new', handle: { title: 'Новий матеріал' }, lazy: page(() => import('@/pages/study/CreateResourcePage')) },
              { path: 'study/:id', handle: { title: 'Навчання' }, lazy: page(() => import('@/pages/study/ResourceDetailPage')) },
              { path: 'projects', handle: { title: 'Проєкти' }, lazy: page(() => import('@/pages/projects/ProjectsPage')) },
              { path: 'projects/new', handle: { title: 'Новий проєкт' }, lazy: page(() => import('@/pages/projects/CreateProjectPage')) },
              { path: 'projects/:id', handle: { title: 'Проєкти' }, lazy: page(() => import('@/pages/projects/ProjectDetailPage')) },
              { path: 'events', handle: { title: 'Події' }, lazy: page(() => import('@/pages/events/EventsPage')) },
              { path: 'map', handle: { title: 'Навігатор' }, lazy: page(() => import('@/pages/CampusMap')) },
              { path: 'feedback', handle: { title: 'Відгуки та пропозиції' }, lazy: page(() => import('@/pages/feedback/FeedbackPage')) },
              { path: 'meet', handle: { title: 'Знайомства' }, lazy: page(() => import('@/pages/meet/MeetPage')) },
              { path: 'profile', handle: { title: 'Мій профіль' }, lazy: page(() => import('@/pages/profile/ProfilePage')) },
              { path: 'profile/edit', handle: { title: 'Редагування профілю' }, lazy: page(() => import('@/pages/profile/ProfileEditPage')) },
              { path: 'students/:id', handle: { title: 'Профіль студента' }, lazy: page(() => import('@/pages/profile/StudentProfilePage')) },
              { path: 'settings', handle: { title: 'Налаштування' }, lazy: page(() => import('@/pages/settings/SettingsPage')) },
              { path: 'diary', handle: { title: 'Електронний щоденник' }, element: <Diary /> },
              // Сторінка компонентів для розробників — лише в режимі розробки.
              ...(import.meta.env.DEV ? [{ path: 'ui-kit', handle: { title: 'UI Kit' }, lazy: page(() => import('@/pages/ui-kit/UiKitPage')) }] : []),
              { path: '*', handle: { title: 'Сторінку не знайдено' }, lazy: page(() => import('@/pages/errors/NotFoundPage')) },
            ],
          },
        ],
      },
    ],
  },
])
