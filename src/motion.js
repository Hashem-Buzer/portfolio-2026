import { useEffect, useState } from 'react'

export const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Pointer tilt and hover effects only make sense with a mouse or trackpad.
export const finePointer = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches

// Hours and minutes in Benghazi (Africa/Tripoli, UTC+2, no DST), Latin digits.
const fmtHM = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Tripoli',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

// null on the server and the first client render, so the static HTML and hydration match.
export function useLocalTime() {
  const [now, setNow] = useState(null)
  useEffect(() => {
    const tick = () => setNow(fmtHM.format(new Date()))
    tick()
    const id = setInterval(tick, 20000)
    return () => clearInterval(id)
  }, [])
  return now
}

// Springs for Motion (motion.dev). visualDuration is how long it looks like it takes; bounce is the
// overshoot. Glass things settle softly, with barely any overshoot; panels open without one.
/** @type {import('motion/react').Transition} */
export const springDrop = { type: 'spring', visualDuration: 0.34, bounce: 0.04 }
/** @type {import('motion/react').Transition} */
export const springPanel = { type: 'spring', visualDuration: 0.42, bounce: 0 }
