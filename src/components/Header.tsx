import { Switch } from '@base-ui/react/switch'
import { Moon, Sun } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import type { content } from '../content'
import { HB_B, HB_H, HB_VIEWBOX } from './hb-mark'
import './Chrome.css'

type Lang = 'en' | 'ar'

interface Props {
  /** The page's copy, content.en or content.ar. */
  c: (typeof content)[Lang]
  lang: Lang
  /** The same page in the other language. */
  langHref: string
  theme: 'light' | 'dark'
  /** Flips light and dark (useTheme in theme.js). */
  onTheme: () => void
}

// Floating glass bar: the page scrolls under it, so it stays light and never takes a fixed strip.
// It is a React island because the theme switch is interactive; the footer is static Astro.
export default function Header({ c, lang, langHref, theme, onTheme }: Props) {
  const target: Lang = lang === 'en' ? 'ar' : 'en'
  const dark = theme === 'dark'
  return (
    // No id="top" here: the bar is sticky, so as a target it is always "in view" and the page never
    // moves. #top is an empty div at the start of the page (Page.astro).
    <header className="header-bar">
      <div className="page">
        <div className="header glass">
          <div className="header-id">
            <a className="header-mark" href="#top" aria-label={c.name}>
              {/* same monogram the starting screen draws */}
              <svg viewBox={HB_VIEWBOX} aria-hidden="true">
                <path d={HB_H} />
                <path d={HB_B} fillRule="evenodd" />
              </svg>
            </a>
          </div>
          <nav className="header-nav label" aria-label={c.ui.nav}>
            <a className="header-link" href="#work">
              {c.ui.navWork}
            </a>
            <a className="header-link" href="#experience">
              {c.ui.navExp}
            </a>
            <a className="header-link" href="#contact">
              {c.ui.navContact}
            </a>
          </nav>
          <div className="header-controls label">
            {/* shadcn button styles on a plain link: it navigates, so it must stay an <a> with no role="button". */}
            <a
              href={langHref}
              lang={target}
              hrefLang={target}
              onClick={(e) => {
                // A plain click only (not a new tab): the other language should feel like the same
                // page. Skip the HB intro there, and land on the section being read, not the top.
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                try {
                  sessionStorage.setItem('hb-lang-switch', '1')
                } catch {}
                const line = (document.querySelector('.header-bar')?.getBoundingClientRect().bottom ?? 0) + 24
                let here = ''
                for (const s of document.querySelectorAll<HTMLElement>('main .sec[id]')) {
                  if (s.getBoundingClientRect().top <= line) here = s.id
                }
                e.currentTarget.href = here ? `${langHref}#${here}` : langHref
              }}
              className={buttonVariants({ variant: 'outline', size: 'xs', className: 'lang-btn' })}
            >
              {c.switchTo}
            </a>
            {/* Base UI Switch (the primitive under shadcn's): role="switch" with aria-checked, and
                aria-label names it "Dark theme". The thumb shows the theme now on: sun or moon. */}
            <Switch.Root className="theme-switch" checked={dark} onCheckedChange={onTheme} aria-label={c.themeDark}>
              <Switch.Thumb className="theme-switch-thumb">
                <Sun className="theme-switch-icon" data-hidden={dark ? '' : undefined} aria-hidden="true" />
                <Moon
                  className="theme-switch-icon theme-switch-icon--moon"
                  data-hidden={dark ? undefined : ''}
                  aria-hidden="true"
                />
              </Switch.Thumb>
            </Switch.Root>
          </div>
        </div>
      </div>
    </header>
  )
}
