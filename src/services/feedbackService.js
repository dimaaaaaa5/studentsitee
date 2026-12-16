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

export async function getFeedback() {
  const entries = []
  const pageSize = 500
  // Fetch all pages so the totals include older feedback as well.
  while (true) {
    const rows = await run(
      supabase.from('feedback')
        .select('id, user_id, text, rating, created_at, author:profiles(first_name, last_name, email)')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(entries.length, entries.length + pageSize - 1),
    )
    for (const row of rows) {
      entries.push({
        id: row.id,
        author: row.author ? fullNameOf(row.author) : row.user_id ? 'Профіль недоступний' : 'Видалений користувач',
        rating: row.rating,
        date: row.created_at,
        text: row.text,
      })
    }
    if (rows.length < pageSize) return entries
  }
}
