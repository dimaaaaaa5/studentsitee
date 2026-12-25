import { requireUserId } from '@/services/authService'
import { supabase } from '@/lib/supabase'
import { run } from './api'

export async function getContentRatings(type, ids) {
  if (ids.length === 0) return new Map()

  const rows = await run(supabase.rpc('get_content_ratings', { p_target_type: type, p_target_ids: ids }))
  return new Map(
    rows.map((row) => [
      row.target_id,
      {
        ratingAverage: Number(row.average_rating),
        ratingCount: Number(row.rating_count),
        myRating: row.my_rating == null ? null : Number(row.my_rating),
      },
    ]),
  )
}

export async function rateContent(type, id, rating) {
  requireUserId()
  await run(supabase.rpc('rate_content', { p_target_type: type, p_target_id: id, p_rating: rating }))
  return (await getContentRatings(type, [id])).get(id)
}
