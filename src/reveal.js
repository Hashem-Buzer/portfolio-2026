// Scroll reveal: a list keeps its normal layout, and its items rise in one after another as they
// scroll into view. Built on GSAP ScrollTrigger; only transform and opacity animate.
//
// Items already on screen when the island hydrates are left alone (no flash of hidden content),
// and with reduced motion nothing is hidden at all (gsap.matchMedia reverts everything).

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect } from 'react'

gsap.registerPlugin(ScrollTrigger)

const SHIFT = 24 // px an item rises as it appears

/**
 * Reveal the list's children one at a time as they scroll into view.
 * @param {import('react').RefObject<HTMLElement>} listRef the list whose children are the items
 * @param {unknown} key changes when the items change (a filter), so the reveal is rebuilt
 */
export function useReveal(listRef, key) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: key rebuilds the reveal when the items change
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const items = [...list.children].filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9)
      if (!items.length) return
      gsap.set(items, { opacity: 0, y: SHIFT })
      // Items that enter together (a fast scroll) still come in one after another, but quickly, so a
      // panel is never seen empty. Items scrolled past in one jump (a nav link) show at once.
      const show = (batch) =>
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.06, overwrite: true })
      ScrollTrigger.batch(items, {
        start: 'top 95%',
        once: true,
        onEnter: show,
        onLeave: show,
        onEnterBack: show,
      })
    })
    return () => mm.revert()
  }, [listRef, key])
}

/**
 * Scroll float, after React Bits' ScrollFloat: the title's letters (words in Arabic) float up out of
 * their line one after another, stretched tall and thin like drops, and settle into shape. Tied to the
 * scroll, so scrolling back sinks them again. Only transform and opacity change.
 * @param {import('react').RefObject<HTMLElement>} ref the element holding the .split-unit pieces
 */
export function useScrollFloat(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el.querySelectorAll('.split-unit'),
        { opacity: 0, yPercent: 120, scaleY: 2.3, scaleX: 0.7, transformOrigin: '50% 0%' },
        {
          opacity: 1,
          yPercent: 0,
          scaleY: 1,
          scaleX: 1,
          ease: 'back.inOut(2)',
          stagger: 0.03,
          // React Bits starts it below the fold; here it plays while the title is on screen
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 60%', scrub: 0.5 },
        },
      )
    })
    return () => mm.revert()
  }, [ref])
}

/**
 * Split paragraphs (SplitText.jsx): the words of each .split-read paragraph inside ref (or ref itself)
 * go from faint to full ink one by one as it scrolls up the screen, like a line being read.
 * Only opacity changes.
 * @param {import('react').RefObject<HTMLElement>} ref the paragraph, or a list of them
 */
export function useSplitRead(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const paras = el.matches('.split-read') ? [el] : [...el.querySelectorAll('.split-read')]
      for (const p of paras) {
        gsap.fromTo(
          p.querySelectorAll('.split-word'),
          { opacity: 0.18 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: p, start: 'top 92%', end: 'bottom 60%', scrub: 0.6 },
          },
        )
      }
    })
    return () => mm.revert()
  }, [ref])
}
