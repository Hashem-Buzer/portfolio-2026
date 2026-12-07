import { ArrowUpLeft, ArrowUpRight, Check, Copy, FileText } from 'lucide-react'
import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { links } from '../content'
import { roles } from '../data/roles'
import { useLocalTime } from '../motion'
import { useReveal, useSplitRead } from '../reveal'
import SectionHead from './SectionHead'
import { SplitWords } from './SplitText'
import './Sections.css'

const Globe = lazy(() => import('../Globe'))

class GlobeBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <div className="globe" /> : this.props.children
  }
}

// Strip the scheme for display: linkedin.com/in/...
const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, '')

// Clipboard API first, then a hidden-textarea fallback for older or insecure contexts.
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function Now({ c }) {
  const listRef = useRef(null)
  useReveal(listRef)
  useSplitRead(listRef)
  return (
    <section className="sec" id="now" aria-labelledby="now-title">
      <SectionHead title={c.nowTitle} id="now-title" />
      <div className="sec-body">
        <ul ref={listRef} className="now-list glass">
          {c.now.map((item) => (
            <li className="now-item split-read" key={item}>
              <SplitWords text={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Background({ c }) {
  const gridRef = useRef(null)
  useReveal(gridRef)
  return (
    <section className="sec" id="background" aria-labelledby="background-title">
      <SectionHead title={c.bgTitle} id="background-title" />
      <div className="sec-body">
        <div ref={gridRef} className="bg-grid">
          {c.bg.map((group) => (
            <div className="bg-cell glass" key={group.h}>
              <h3 className="label bg-head">{group.h}</h3>
              <ul className="bg-items">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact({ c, lang }) {
  const [copy, setCopy] = useState('idle') // idle | copied | failed
  const copyTimer = useRef(0)
  const leadRef = useRef(null)
  useSplitRead(leadRef)
  useEffect(() => () => clearTimeout(copyTimer.current), [])
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const time = useLocalTime()

  // live region text, kept apart from the button state so a repeat click is announced again
  const [announce, setAnnounce] = useState('')
  const announceTimer = useRef(0)
  useEffect(() => () => clearTimeout(announceTimer.current), [])

  const onCopy = async () => {
    const ok = await copyText(links.email)
    clearTimeout(copyTimer.current)
    clearTimeout(announceTimer.current)
    setCopy(ok ? 'copied' : 'failed')
    copyTimer.current = setTimeout(() => setCopy('idle'), ok ? 2000 : 4000)
    // empty the region first, then fill it a moment later: screen readers skip a text that did not change
    setAnnounce('')
    announceTimer.current = setTimeout(() => setAnnounce(ok ? `${c.emailLabel}: ${c.ui.copiedAt}` : c.copyFailed), 100)
  }

  // the arrow points outward, the way the line reads: up-right in English, up-left in Arabic
  const Out = c.dir === 'rtl' ? ArrowUpLeft : ArrowUpRight
  const cvBase = `${import.meta.env.BASE_URL.replace(/\/$/, '')}${lang === 'ar' ? '/ar' : ''}/resume/`

  return (
    <section className="sec" id="contact" aria-labelledby="contact-title">
      <SectionHead title={c.contactTitle} id="contact-title" />
      {/* one glass panel for the whole section, like Now and Work: details beside the globe */}
      <div className="sec-body contact glass">
        <div className="contact-main">
          <p className="contact-lead split-read" ref={leadRef}>
            <SplitWords text={c.contactText} />
          </p>
          <ul className="contact-links">
            {/* same row as the others; Copy takes the arrow's place at the end */}
            <li className="contact-email-item">
              <a href={`mailto:${links.email}`}>
                <span>{c.emailLabel}</span>
                <bdi dir="ltr" className="contact-url">
                  {links.email}
                </bdi>
              </a>
              <button type="button" className="contact-copy label glass-chip" onClick={onCopy} data-state={copy}>
                {/* keyed so each state swaps in with its own short entrance */}
                <span key={copy} className="contact-copy-text">
                  {copy === 'copied' ? <Check size="1em" aria-hidden="true" /> : <Copy size="1em" aria-hidden="true" />}
                  {copy === 'copied' ? c.ui.copiedAt : c.ui.copyCode}
                </span>
              </button>
            </li>
            <li>
              {/* wa.me opens WhatsApp (app or web) with the first message already typed */}
              <a
                href={`https://wa.me/${links.whatsapp}?text=${encodeURIComponent(c.waHello)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>WhatsApp</span>
                <bdi dir="ltr" className="contact-url">
                  {links.whatsappShown}
                </bdi>
                <span className="contact-out" aria-hidden="true">
                  <Out size="1em" />
                </span>
              </a>
            </li>
            <li>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
                <span>LinkedIn</span>
                <bdi dir="ltr" className="contact-url">
                  {bare(links.linkedin)}
                </bdi>
                <span className="contact-out" aria-hidden="true">
                  <Out size="1em" />
                </span>
              </a>
            </li>
            <li>
              <a href={links.github} target="_blank" rel="noopener noreferrer">
                <span>GitHub</span>
                <bdi dir="ltr" className="contact-url">
                  {bare(links.github)}
                </bdi>
                <span className="contact-out" aria-hidden="true">
                  <Out size="1em" />
                </span>
              </a>
            </li>
          </ul>
          {copy === 'failed' && <p className="contact-note">{c.copyFailed}</p>}
          <span className="sr-only" aria-live="polite">
            {announce}
          </span>
          {/* Résumé by need: one page per role, built from the same data as this site */}
          <nav className="contact-cv" aria-labelledby="contact-cv-title">
            <h3 className="label contact-cv-title" id="contact-cv-title">
              <FileText size="1em" aria-hidden="true" />
              {c.cvTitle}
            </h3>
            <ul className="contact-cv-roles">
              {roles.map((r) => (
                <li key={r.slug}>
                  <a className="glass-chip" href={`${cvBase}${r.slug}/`} target="_blank" rel="noopener">
                    {r.title[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <figure className="contact-globe">
          <GlobeBoundary>
            {mounted ? (
              <Suspense fallback={<div className="globe" />}>
                <Globe />
              </Suspense>
            ) : (
              <div className="globe" />
            )}
          </GlobeBoundary>
          <figcaption className="label contact-where">
            <span>{c.places.benghazi}</span>
            <bdi dir="ltr" className="contact-coord">
              32.12°N 20.07°E
            </bdi>
            <span>
              {c.localTime}{' '}
              <bdi dir="ltr" className="contact-time">
                {time ?? '--:--'}
              </bdi>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
