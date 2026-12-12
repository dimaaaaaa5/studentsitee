import { supabase } from '@/lib/supabase'
import { run } from './api'

/** «Відгуки та ідеї» — table feedback (read by staff in Supabase). */
export const submitFeedback = (text) => run(supabase.from('feedback').insert({ text }))
