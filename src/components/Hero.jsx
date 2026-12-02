import { Component, lazy, Suspense, useEffect, useState } from 'react'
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
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <div className="map" /> : this.props.children }
}

// Entrance: kicker, then each word of the name rises out of its line, then the lead.
// Pure CSS on the server-rendered HTML, so it plays at first paint, before hydration.
export default function Hero({ c, active, onActive }) {
  // The map is client-only: Astro renders this island on the server first, and three.js needs a canvas
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const words = c.name.split(' ')

  return (
    <section className="hero">
      <div className="hero-text">
        <p className="label hero-kicker">{c.kicker}</p>
        <h1 className="hero-name" aria-label={c.name}>
          {words.map((w, i) => (
            <span key={i} className="hero-line" aria-hidden="true">
              <span className="hero-word" style={{ '--i': i }}>{w}</span>
            </span>
          ))}
        </h1>
        <p className="hero-lead">{c.intro}</p>
      </div>

      <figure className="hero-map glass">
        <MapBoundary>
          {mounted ? (
            <Suspense fallback={<div className="map" />}>
              <Scene labels={c.places} notes={c.notes} active={active} onActive={onActive} />
            </Suspense>
          ) : <div className="map" />}
        </MapBoundary>
        <figcaption className="label hero-caption">{c.mapNote}</figcaption>
      </figure>
    </section>
  )
}
