import { useEffect, useRef, useState } from 'react'

const KEY = 'portfolio-theme'
const META = { light: '#f2f1ee', dark: '#1c1c1c' }

// The inline script in the layout sets data-theme before paint. This hook starts as 'light'
// so the server HTML and the first client render match, then reads the real theme on mount.
export function useTheme() {
  const [theme, setTheme] = useState('light')
  const ready = useRef(false)
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  }, [])
  useEffect(() => {
    // Skip the first run: it would overwrite the pre-paint theme with the placeholder
    if (!ready.current) { ready.current = true; return }
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[theme])
    window.dispatchEvent(new CustomEvent('themechange', { detail: theme }))
  }, [theme])
  const toggle = () => setTheme((t) => {
    const next = t === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(KEY, next) } catch {}
    return next
  })
  return [theme, toggle]
}

// Read a CSS custom property from :root. The map listens for 'themechange' and re-reads its colours.
export const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
