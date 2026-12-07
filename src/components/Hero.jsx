import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { SplitWords } from './SplitText'
import './Hero.css'

const Scene = lazy(() => import('../Scene'))

// Places Hashem has worked with, as [lon, lat]. Kept here (not in Scene.jsx) so other islands
// can use them without pulling the lazy three.js chunk into the main bundle.
export const places = {
  benghazi: [20.07, 32.12],
  tripoli: [13.19, 32.89],
  malta: [14.51, 35.9],
  italy: [12.5, 41.9],
  tunisia: [10.18, 36.8],
  egypt: [31.24, 30.04],
  turkey: [28.98, 41.01],
}
export const HOME = 'benghazi'

// If WebGL or the map chunk fails, show an empty map box instead of a blank page.
class MapBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <div className="map" /> : this.props.children
  }
}

// Entrance: kicker, then each word of the name rises out of its line, then the lead word by word.
// Pure CSS on the server-rendered HTML, so it plays at first paint, before hydration.
export default function Hero({ c, active, onActive }) {
  // The map is client-only: Astro renders this island on the server first, and three.js needs a canvas
  // and it waits for the HB intro to finish (Intro.astro), so loading three.js doesn't stutter the intro.
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const go = () => setMounted(true)
    const root = document.documentElement
    // After a language switch the new page is fading in (base.css): let the fade finish first.
    if (root.classList.contains('lang-switched')) {
      const t = setTimeout(go, 600)
      return () => clearTimeout(t)
    }
    if (!root.classList.contains('intro-on')) return go()
    addEventListener('hb-intro-done', go, { once: true })
    return () => removeEventListener('hb-intro-done', go)
  }, [])
  const words = c.name.split(' ')

  // Keep each word of the name on one line: if a word is wider than its line (user text-spacing
  // styles, a narrow column), scale the name down just enough via --hero-fit. Stays 1 otherwise.
  const nameRef = useRef(null)
  useEffect(() => {
    const h1 = nameRef.current
    if (!h1 || typeof ResizeObserver === 'undefined') return
    let fit = 1
    const check = () => {
      let next = 1
      for (const line of h1.querySelectorAll('.hero-line')) {
        const word = line.firstElementChild
        if (word?.offsetWidth > 0 && line.clientWidth > 0)
          next = Math.min(next, (fit * line.clientWidth) / word.offsetWidth)
      }
      next = Math.min(1, Math.floor(next * 1000) / 1000)
      if (Math.abs(next - fit) < 0.002) return
      fit = next
      if (fit < 1) h1.style.setProperty('--hero-fit', String(fit))
      else h1.style.removeProperty('--hero-fit')
    }
    const ro = new ResizeObserver(check)
    ro.observe(h1)
    for (const w of h1.querySelectorAll('.hero-word')) ro.observe(w)
    check()
    return () => ro.disconnect()
  }, [])

  return (
    <section className="hero">
      <div className="hero-text">
        <p className="label hero-kicker">{c.kicker}</p>
        <h1 ref={nameRef} className="hero-name" aria-label={c.name}>
          {words.map((w, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the words of a fixed name, never reordered
            <span key={i} className="hero-line" aria-hidden="true">
              <span className="hero-word" style={{ '--i': i }}>
                {w}
              </span>
            </span>
          ))}
        </h1>
        <p className="hero-lead">
          <SplitWords text={c.intro} />
        </p>
      </div>

      <figure className="hero-map glass">
        <MapBoundary>
          {mounted ? (
            <Suspense fallback={<div className="map" />}>
              <Scene labels={c.places} notes={c.notes} active={active} onActive={onActive} />
            </Suspense>
          ) : (
            <div className="map" />
          )}
        </MapBoundary>
        <figcaption className="label hero-caption">{c.mapNote}</figcaption>
      </figure>
    </section>
  )
}
