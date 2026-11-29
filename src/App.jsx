import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { content, links } from './content'

const Scene = lazy(() => import('./Scene'))
const LANG_KEY = 'portfolio-lang'

function readLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    return content[saved] ? saved : 'en'
  } catch {
    return 'en'
  }
}

// If WebGL or the map chunk fails, show an empty map box instead of a blank page.
class MapBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <div className="map" /> : this.props.children }
}

function Section({ title, children, id }) {
  return (
    <section className="sec" id={id}>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  )
}

export default function App() {
  const [lang, setLang] = useState(readLang)
  const [active, setActive] = useState(null)
  const [copyState, setCopyState] = useState('idle') // idle | copied | failed
  const copyTimer = useRef(0)
  const c = content[lang]

  // Layout effect so the direction is set before the browser paints
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = c.dir
    try { localStorage.setItem(LANG_KEY, lang) } catch {}
  }, [lang, c.dir])

  useEffect(() => () => clearTimeout(copyTimer.current), [])

  const copy = async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(links.email)
      ok = true
    } catch {}
    clearTimeout(copyTimer.current)
    setCopyState(ok ? 'copied' : 'failed')
    copyTimer.current = setTimeout(() => setCopyState('idle'), ok ? 1600 : 3000)
  }

  // Hovering a row lights up its place on the map
  const trace = (place) => place && {
    onMouseEnter: () => setActive(place),
    onMouseLeave: () => setActive(null),
    className: 'traced',
  }

  const ext = { target: '_blank', rel: 'noreferrer' }
  const copyLabel = copyState === 'copied' ? c.copied : copyState === 'failed' ? c.copyFailed : c.copy

  return (
    <div className="page">
      <header className="top">
        <span className="mark">HB</span>
        <nav>
          <a href={`mailto:${links.email}`}>Email</a>
          <a href={links.linkedin} {...ext}>LinkedIn</a>
          <a href={links.github} {...ext}>GitHub</a>
          <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>{c.switchTo}</button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-text">
            <p className="kicker">{c.kicker}</p>
            <h1>{c.name}</h1>
            <p className="intro">{c.intro}</p>
            <p className="intro2">{c.intro2}</p>
          </div>
          <figure className="hero-map">
            <MapBoundary>
              <Suspense fallback={<div className="map" />}>
                <Scene labels={c.places} notes={c.notes} active={active} onActive={setActive} />
              </Suspense>
            </MapBoundary>
            <figcaption>{c.mapNote}</figcaption>
          </figure>
        </section>

        <Section title={c.nowTitle}>
          <ul className="now">{c.now.map((n) => <li key={n}>{n}</li>)}</ul>
        </Section>

        <Section title={c.workTitle} id="work">
          <ul className="rows work">
            {c.work.map((w) => (
              <li key={w.t} {...trace(w.place)}>
                <h3>{w.t}</h3>
                <p>{w.d}</p>
                <span className="meta">{w.m}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={c.expTitle}>
          <ul className="rows exp">
            {c.exp.map((e) => (
              <li key={e.r + e.o} {...trace(e.place)}>
                <span className="meta">{e.w}</span>
                <h3>{e.r}</h3>
                <p>{e.o}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={c.bgTitle}>
          <div className="bg">
            {c.bg.map((b) => (
              <div key={b.h}>
                <h3>{b.h}</h3>
                <ul>{b.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
        </Section>

        <Section title={c.contactTitle} id="contact">
          <p className="contact-text">{c.contactText}</p>
          <p className="email">
            <a href={`mailto:${links.email}`} dir="ltr">{links.email}</a>
            <button onClick={copy} aria-live="polite">{copyLabel}</button>
          </p>
        </Section>
      </main>

      <footer className="foot">
        <span>© {new Date().getFullYear()} {c.name}</span>
        <span>{c.footer}</span>
      </footer>
    </div>
  )
}
