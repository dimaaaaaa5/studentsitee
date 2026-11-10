import { use } from 'react'
import { UIContext } from '@/context/contexts'

export function useUI() {
  const ctx = use(UIContext)
  if (!ctx) throw new Error('useUI must be used within its provider')
  return ctx
}
