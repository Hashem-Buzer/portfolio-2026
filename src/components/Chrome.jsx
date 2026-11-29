import './Chrome.css'

export function Header({ c, lang, langHref, theme, onTheme }) {
  const target = lang === 'en' ? 'ar' : 'en'
  const dark = theme === 'dark'
  return (
    <header className="page header" id="top">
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
        <a className="header-btn lang-btn" href={langHref} lang={target} hrefLang={target}>
          {c.switchTo}
        </a>
        <button
          type="button"
          className="header-btn theme-toggle"
          aria-pressed={dark}
          aria-label={c.themeDark}
          title={c.themeLabel}
          onClick={onTheme}
        >
          <span className="theme-track" aria-hidden="true"><span className="theme-thumb" /></span>
          <span className="theme-text" aria-hidden="true">{dark ? c.themeDark : c.themeLight}</span>
        </button>
      </div>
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
