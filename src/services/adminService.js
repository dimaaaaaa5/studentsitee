/** Moderator / admin tools. The database checks the role in every function. */
import { supabase } from '@/lib/supabase'
import { run } from './api'
import { PROFILE_COLUMNS, toProfile } from './authService'

export const getBlockedStudents = async () =>
  (await run(supabase.from('profiles').select(PROFILE_COLUMNS).not('blocked_at', 'is', null).order('blocked_at', { ascending: false }))).map(toProfile)

export const blockUser = (userId, reason) => run(supabase.rpc('block_user', { p_user: userId, p_reason: reason?.trim() || null }))

export const unblockUser = (userId) => run(supabase.rpc('unblock_user', { p_user: userId }))
