/** Анонімні запитання групи. Автор у базі не зберігається. */
import { supabase } from '@/lib/supabase'
import { run } from './api'

export const getAnonymousQuestions = (conversationId) =>
  run(
    supabase
      .from('anonymous_questions')
      .select('id, text, created_at')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .limit(100),
  )

export const askAnonymousQuestion = (conversationId, text) =>
  run(supabase.rpc('ask_anonymous_question', { p_conversation: conversationId, p_text: text.trim() }))

/** Чи має користувач тег «староста». */
export async function getIsStarosta(userId) {
  const rows = await run(supabase.from('starostas').select('user_id').eq('user_id', userId).limit(1))
  return rows.length > 0
}
