import { useCallback, useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './contexts'

const STORAGE_KEY = 'lp-theme'
const DEFAULT_THEME = 'dark' // the template is dark-first

function readInitialTheme() {
  const fromDom = document.documentElement.dataset.theme
  return fromDom === 'light' || fromDom === 'dark' ? fromDom : DEFAULT_THEME
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      getComputedStyle(root).getPropertyValue('--lp-bg').trim(),
    )
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* storage unavailable — theme still applies for this session */
    }
  }, [theme])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])
  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, toggleTheme])

  return <ThemeContext value={value}>{children}</ThemeContext>
}
