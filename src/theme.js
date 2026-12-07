import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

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
    if (!ready.current) {
      ready.current = true
      return
    }
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[theme])
    window.dispatchEvent(new CustomEvent('themechange', { detail: theme }))
  }, [theme])
  const current = useRef(theme)
  current.current = theme
  const toggle = () => {
    const next = current.current === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(KEY, next)
    } catch {}
    const apply = () => {
      document.documentElement.dataset.theme = next
      flushSync(() => setTheme(next))
    }
    spread(apply, next === 'dark')
  }
  return [theme, toggle]
}

// The theme switch is a circle at the switch (a view transition). Going dark, the dark grows out
// of the switch over the light; going light, the dark shrinks back into it, so the two directions
// mirror each other. Without view transitions, or with reduced motion, it switches at once.
const SPREAD_MS = 800
function spread(apply, grow) {
  const root = document.documentElement
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply()
    return
  }
  const b = document.querySelector('.theme-switch')?.getBoundingClientRect()
  const x = b ? b.left + b.width / 2 : innerWidth / 2
  const y = b ? b.top + b.height / 2 : 0
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const small = `circle(0px at ${x}px ${y}px)`
  const full = `circle(${r}px at ${x}px ${y}px)`
  // colours switch at once inside the transition (no colour fades in the new picture);
  // theme-shrinking puts the old picture on top so it can close over the new one (base.css)
  root.classList.add('theme-spreading')
  root.classList.toggle('theme-shrinking', !grow)
  const t = document.startViewTransition(apply)
  let circle
  t.ready
    .then(() => {
      circle = root.animate(
        { clipPath: grow ? [small, full] : [full, small] },
        {
          duration: SPREAD_MS,
          easing: 'cubic-bezier(.65, 0, .35, 1)',
          fill: 'forwards',
          pseudoElement: grow ? '::view-transition-new(root)' : '::view-transition-old(root)',
        },
      )
    })
    .catch(() => {})
  // The circle holds its end (fill: forwards) so nothing flashes before the pictures go, but it is
  // tied to the root, not to this transition: left on, it would clip the next switch's pictures.
  t.finished.finally(() => {
    circle?.cancel()
    root.classList.remove('theme-spreading', 'theme-shrinking')
  })
}

// Read a CSS custom property from :root. The map listens for 'themechange' and re-reads its colours.
export const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
