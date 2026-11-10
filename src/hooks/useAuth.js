import { use } from 'react'
import { AuthContext } from '@/context/contexts'

export function useAuth() {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within its provider')
  return ctx
}
