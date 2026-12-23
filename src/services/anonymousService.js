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

/** Id старости групи (або null). */
export async function getGroupStarosta(conversationId) {
  const rows = await run(supabase.from('conversations').select('starosta_id').eq('id', conversationId).limit(1))
  return rows[0]?.starosta_id ?? null
}

/** Призначити старосту (userId = null — зняти). Лише автор групи або адміністрація. */
export const setGroupStarosta = (conversationId, userId) =>
  run(supabase.rpc('set_group_starosta', { p_conversation: conversationId, p_user: userId }))
