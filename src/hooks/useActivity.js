import { use } from 'react'
import { ActivityContext } from '@/context/contexts'

export function useActivity() {
  const ctx = use(ActivityContext)
  if (!ctx) throw new Error('useActivity must be used within its provider')
  return ctx
}
