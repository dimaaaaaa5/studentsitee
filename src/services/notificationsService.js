import { NOTIFICATIONS } from '@/data/notifications'
import { respond } from './api'

// Сповіщення поточного студента. З базою даних: таблиця notifications (+ Realtime для нових).
export const getNotifications = () => respond(NOTIFICATIONS, 300)
