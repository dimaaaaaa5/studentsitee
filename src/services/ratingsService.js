import { supabase } from '@/lib/supabase'

/**
 * Повертає мапу середніх рейтингів:
 * { [targetId]: { avg: 4.5, count: 2 } }
 */
export async function getRatingsMap(targetType) {
  const { data, error } = await supabase
    .from('content_ratings')
    .select('target_id, rating')
    .eq('target_type', targetType)

  if (error || !data) return {}

  const stats = {}
  for (const row of data) {
    const id = String(row.target_id)
    if (!stats[id]) stats[id] = { sum: 0, count: 0 }
    stats[id].sum += row.rating
    stats[id].count += 1
  }

  const map = {}
  for (const [id, s] of Object.entries(stats)) {
    map[id] = { avg: s.sum / s.count, count: s.count }
  }
  return map
}

/**
 * Сортує масив карток за рейтингом (найвищі — зверху, без оцінок — знизу)
 */
export function sortByRating(items, ratingsMap) {
  return [...items].sort((a, b) => {
    const ra = ratingsMap[String(a.id)]?.avg ?? 0
    const rb = ratingsMap[String(b.id)]?.avg ?? 0
    if (rb !== ra) return rb - ra
    return (ratingsMap[String(b.id)]?.count ?? 0) - (ratingsMap[String(a.id)]?.count ?? 0)
  })
}