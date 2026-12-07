// React islands for the Astro pages. Each island takes only `lang` and reads its text from
// content.js, so the copy ships once in the JS bundle instead of being serialised per island.
import { useSyncExternalStore } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import { Experience, Work } from './components/Rows'
import { Background, Contact, Now } from './components/Sections'
import { content } from './content'
import { useTheme } from './theme'

// Shared "place lit on the map". Islands are separate React roots, but they share this module,
// so hovering a Work/Experience row still flies the map in the Hero island.
let active = null
const subs = new Set()
const setActive = (v) => {
  if (v !== active) {
    active = v
    for (const f of subs) f()
  }
}
const subscribe = (f) => {
  subs.add(f)
  return () => subs.delete(f)
}
const useActive = () =>
  useSyncExternalStore(
    subscribe,
    () => active,
    () => null,
  )

const C = (lang) => content[lang] || content.en

export function HeaderIsland({ lang, langHref }) {
  const [theme, toggle] = useTheme()
  return <Header c={C(lang)} lang={lang} langHref={langHref} theme={theme} onTheme={toggle} />
}

export function HeroIsland({ lang }) {
  return <Hero c={C(lang)} active={useActive()} onActive={setActive} />
}

export function WorkIsland({ lang }) {
  return <Work c={C(lang)} lang={lang} active={useActive()} onActive={setActive} />
}

export function ExperienceIsland({ lang }) {
  return <Experience c={C(lang)} active={useActive()} onActive={setActive} />
}

export function NowIsland({ lang }) {
  return <Now c={C(lang)} />
}

export function BackgroundIsland({ lang }) {
  return <Background c={C(lang)} />
}

export function ContactIsland({ lang }) {
  return <Contact c={C(lang)} lang={lang === 'ar' ? 'ar' : 'en'} />
}
