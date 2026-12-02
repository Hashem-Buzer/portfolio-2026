import { buttonVariants } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import './Chrome.css'

export function Header({ c, lang, langHref, theme, onTheme }) {
  const target = lang === 'en' ? 'ar' : 'en'
  const dark = theme === 'dark'
  return (
    // Floating glass bar: the page scrolls under it, so it stays light and never takes a fixed strip.
    <header className="header-bar" id="top">
    <div className="page"><div className="header glass glass--live">
      <div className="header-id">
        <a className="header-mark" href="#top" aria-label={c.name}>HB</a>
        <span className="header-status label">
          <span className="status-dot" aria-hidden="true" />
          <span className="header-status-text">{c.status}</span>
        </span>
      </div>
      <nav className="header-nav label" aria-label={c.ui.nav}>
        <a className="header-link" href="#work">{c.ui.navWork}</a>
        <a className="header-link" href="#experience">{c.ui.navExp}</a>
        <a className="header-link" href="#contact">{c.ui.navContact}</a>
      </nav>
      <div className="header-controls label">
        {/* shadcn button styles on a plain link: it navigates, so it must stay an <a> with no role="button". */}
        <a
          href={langHref}
          lang={target}
          hrefLang={target}
          className={buttonVariants({ variant: 'outline', size: 'xs', className: 'lang-btn' })}
        >
          {c.switchTo}
        </a>
        {/* shadcn Switch: role="switch" with aria-checked; the label text is its accessible name. */}
        <label className="theme-switch">
          <Switch checked={dark} onCheckedChange={onTheme} />
          <span>{c.themeDark}</span>
        </label>
      </div>
    </div></div>
    </header>
  )
}

export function Footer({ c }) {
  return (
    <footer className="footer">
      <div className="page footer-in label">
        <span>© <bdi dir="ltr">{new Date().getFullYear()}</bdi> {c.name}</span>
        <span className="footer-note">{c.footer}</span>
        <a className="footer-top" href="#top">
          <span className="footer-glyph" aria-hidden="true">↑</span>
          <span>{c.ui.backTop}</span>
        </a>
      </div>
    </footer>
  )
}
