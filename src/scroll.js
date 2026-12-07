// Smooth scrolling: the wheel glides to where it is going over one second, easing out (expo), like the
// page-transition demos this follows. Native scrolling underneath (Lenis), so the sticky header,
// anchors and scroll-driven animations keep working. Off for reduced motion and for touch, which
// already scrolls smoothly.

import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const root = document.documentElement
  new Lenis({
    duration: 1,
    easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
    autoRaf: true,
    // in-page links glide too, and stop below the sticky header (scroll-padding-top, glass.css)
    anchors: { offset: -(Number.parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) },
  })
}
