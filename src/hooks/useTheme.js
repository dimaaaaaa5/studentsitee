import { use } from 'react'
import { ThemeContext } from '@/context/contexts'

export function useTheme() {
  const ctx = use(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within its provider')
  return ctx
}
