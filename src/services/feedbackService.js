import { supabase } from '@/lib/supabase'
import { fullNameOf, run } from './api'

/** «Відгуки та ідеї» — table feedback (read by staff in Supabase). */
export const submitFeedback = (text) => run(supabase.from('feedback').insert({ text }))

export function isValidRatedFeedback(rating, text) {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5 &&
    typeof text === 'string' && [...text.trim()].length >= 10 && text.length <= 1000
}

export async function submitRatedFeedback({ rating, text }) {
  if (!isValidRatedFeedback(rating, text)) {
    throw new Error('Вибери оцінку від 1 до 5 і введи від 10 до 1000 символів.')
  }
  return run(supabase.from('feedback').insert({ rating, text: text.trim() }))
}

export const FEEDBACK_STATUSES = [
  { value: 'new', label: 'Новий', tone: 'primary' },
  { value: 'under_review', label: 'На розгляді', tone: 'orange' },
  { value: 'resolved', label: 'Опрацьований', tone: 'green' },
]

const FIELDS = 'id, text, rating, created_at, status, reply, replied_at'
const STAFF_FIELDS = `${FIELDS}, user_id, author:profiles(first_name, last_name, email)`

export const getFeedback = () => listFeedback()

export async function getMyFeedback(userId) {
  if (!userId) throw new Error('Потрібно увійти в обліковий запис.')
  return listFeedback(userId)
}

function authorName(row) {
  if (row.author) return fullNameOf(row.author)
  return row.user_id ? 'Профіль недоступний' : 'Видалений користувач'
}

async function listFeedback(userId) {
  const entries = []
  const pageSize = 500
  // Fetch all pages so the totals include older feedback as well.
  while (true) {
    const query = supabase.from('feedback').select(userId ? FIELDS : STAFF_FIELDS)
    // Навіть працівник на сторінці «Мої відгуки» має бачити лише власні записи.
    if (userId) query.eq('user_id', userId)
    const rows = await run(
      query
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(entries.length, entries.length + pageSize - 1),
    )
    for (const row of rows) {
      entries.push({
        id: row.id,
        author: userId ? null : authorName(row),
        rating: row.rating,
        date: row.created_at,
        text: row.text,
        status: row.status,
        reply: row.reply,
        repliedAt: row.replied_at,
      })
    }
    if (rows.length < pageSize) return entries
  }
}

export async function updateFeedback(entry, { status, reply }) {
  if (!FEEDBACK_STATUSES.some((option) => option.value === status)) {
    throw new Error('Виберіть статус відгуку.')
  }
  const changes = {}
  if (status !== entry.status) changes.status = status
  const trimmed = reply.trim()
  if (trimmed !== (entry.reply ?? '')) {
    if (!trimmed) throw new Error('Відповідь не може бути порожньою.')
    changes.reply = trimmed
  }
  if (!Object.keys(changes).length) throw new Error('Немає змін для збереження.')

  // Не перезаписуємо зміни, які вже вніс інший працівник.
  const query = supabase.from('feedback').update(changes).eq('id', entry.id).eq('status', entry.status)
  if (entry.repliedAt) query.eq('replied_at', entry.repliedAt)
  else query.is('replied_at', null)

  const row = await run(query.select('id, status, reply, replied_at').maybeSingle())
  if (!row || row.id !== entry.id) {
    throw new Error('Зміни не збережено. Відгук змінився або недоступний. Оновіть список.')
  }
  return { ...entry, status: row.status, reply: row.reply, repliedAt: row.replied_at }
}

/** Staff only (the database checks it). */
export async function deleteFeedback(id) {
  const deleted = await run(supabase.from('feedback').delete().eq('id', id).select('id'))
  if (!deleted.length) throw new Error('Не вдалося видалити відгук. Можливо, його вже видалено.')
}
