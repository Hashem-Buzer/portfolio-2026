// Water: the page is a still surface over the aurora (aurora.css), and the pointer swims through it.
//
// The pointer leaves a wake on the surface (ripples.js): waves that spread behind it and catch the
// light, so they show over the aurora and over bare ground. A small light rides on the surface under
// the pointer, and dim text near it brightens (glass.css, "spotlight"). The cursor is a drop of liquid
// that melts into the controls near it (goo.js), and small controls lean a little toward the pointer.
//
// Cost: a small GPU pass and two transforms per frame, and the loop stops as soon as the water is
// still. Without WebGL2 only the light is drawn, with no waves; with reduced motion there are no
// waves or goo. None of it starts until there is a mouse (see start()).

import { createGoo } from './goo'
import { createRipples } from './ripples'

const root = document.documentElement
const canvas = document.querySelector('.pools')
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
const still = matchMedia('(prefers-reduced-motion: reduce)')
// With waves, the ripple layer draws on .pools (over an empty colour canvas: only their light and
// shade show); without, the light is painted on .pools itself. Set up by start(), once there is a mouse.
let rip = null
let paint = null
let ctx = null

const SPOT = 160 // px radius of the light under the pointer
const SPOT_ALPHA = 0.42 // of --glass-light
const WAKE_R = 22 // px radius of the wake the pointer leaves
const WAKE = 0.015 // wave height per px the pointer moves in a frame
const WAKE_MAX = 0.45
// how strongly the waves catch the light and throw shade, per theme
const LOOK = { light: { light: 0.12, shade: 0.06 }, dark: { light: 0.06, shade: 0.1 } }
const DIM = '.label:not(a, button, :has(a, button)), .row-meta, .row-place, .row-points li, .bg-items li, .contact-url'

let w = 0
let h = 0
let spotColor = ''
let spotRGB = [255, 255, 255]
let spotA = 0.4
let dirty = true // the colour moved since it was last handed to the ripple layer
let dark = false

function readColors() {
  const cs = getComputedStyle(root)
  spotColor = cs.getPropertyValue('--glass-light').trim() || 'rgb(255 255 255 / 0.4)'
  const m = spotColor.match(/rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)/)
  if (m) {
    spotRGB = [+m[1], +m[2], +m[3]]
    spotA = +m[4]
  }
  dark = root.dataset.theme === 'dark'
}

// One canvas pixel per CSS pixel: a smaller canvas scaled up shows the gradients' dither as squares.
function layout() {
  // the page without its scrollbar, which is what the fixed canvas covers
  w = root.clientWidth
  h = root.clientHeight
  paint.width = w
  paint.height = h
  if (rip) rip.resize(w, h)
  dirty = true
}

// pointer (raw) and where it was last frame, the light (eased), how lit it is
let px = -1
let py = -1
let lastX = -1
let lastY = -1
let sx = -1
let sy = -1
let on = 0
let inside = false
let raf = 0
const lit = new Set()

function draw() {
  ctx.clearRect(0, 0, w, h)
  // with waves the light is drawn by the ripple layer, on top of them
  if (!rip && on > 0.01 && sx >= 0) {
    ctx.globalAlpha = on * SPOT_ALPHA
    const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, SPOT)
    grad.addColorStop(0, spotColor)
    grad.addColorStop(1, 'rgb(255 255 255 / 0)')
    ctx.fillStyle = grad
    ctx.fillRect(sx - SPOT, sy - SPOT, SPOT * 2, SPOT * 2)
    ctx.globalAlpha = 1
  }
}

// Dim text near the light lifts to full ink; text the light has left goes back.
function lightText() {
  const reach = SPOT + 60
  const now = new Set()
  if (on > 0.01) {
    const els = [...document.querySelectorAll(DIM)]
    const boxes = els.map((el) => el.getBoundingClientRect())
    els.forEach((el, i) => {
      const b = boxes[i]
      if (sx < b.left - reach || sx > b.right + reach || sy < b.top - reach || sy > b.bottom + reach) return
      now.add(el)
      el.style.setProperty('--tx', `${sx - b.left}px`)
      el.style.setProperty('--ty', `${sy - b.top}px`)
    })
  }
  for (const el of lit) {
    if (!now.has(el)) {
      el.style.removeProperty('--tx')
      el.style.removeProperty('--ty')
    }
  }
  lit.clear()
  for (const el of now) lit.add(el)
}

// The colour through the water, with the light on top. Only hands the colour over when it changed.
function show() {
  if (!rip) return
  const light = on > 0.01 && sx >= 0
  rip.render(paint, dirty, LOOK[dark ? 'dark' : 'light'], {
    x: sx,
    y: sy,
    r: SPOT,
    rgb: spotRGB,
    a: light ? on * SPOT_ALPHA * spotA : 0,
  })
  dirty = false
}

function step(now) {
  raf = 0
  const calm = still.matches
  const vx = inside && lastX >= 0 ? px - lastX : 0
  const vy = inside && lastY >= 0 ? py - lastY : 0
  lastX = px
  lastY = py

  // the wake: a ridge along the pointer's path this frame, which spreads out as waves
  if (rip && inside && !calm && (vx || vy)) {
    const strength = Math.min(WAKE_MAX, Math.hypot(vx, vy) * WAKE)
    rip.drop(px - vx, py - vy, px, py, WAKE_R, strength)
  }
  if (rip) rip.advance(now || performance.now())

  // the light follows with a little drag, and fades in and out with the pointer
  if (sx < 0 || calm) {
    sx = px
    sy = py
  }
  sx += (px - sx) * 0.24
  sy += (py - sy) * 0.24
  on += ((inside ? 1 : 0) - on) * 0.12

  if (!rip) draw()
  show()
  lightText()
  // before cling(): goo reads the elements' boxes, cling then moves them
  const gooing = goo
    ? goo.frame({
        x: px,
        y: py,
        vx,
        vy,
        inside,
        down: cursor.classList.contains('is-down'),
        hidden: cursor.classList.contains('is-native'),
      })
    : false
  if (!calm) {
    cling()
    sway()
  }

  const moving = Math.abs(px - sx) + Math.abs(py - sy) > 0.3 || Math.abs((inside ? 1 : 0) - on) > 0.01
  if (rip?.busy || gooing || moving || vx || vy || clinging.size || swaying.size) queue()
}

function queue() {
  if (!raf) raf = requestAnimationFrame(step)
}

// ---------- The cursor: a drop of ink, swelling into a lens over things you can use ----------
const POINTY = 'a, button, [role="switch"], summary, label[for], select'
const NATIVE = '.globe' // keep the hand for dragging the globe
let cursor = null
let goo = null // the liquid between the cursor and the elements near it (goo.js)
let cx = -1
let cy = -1
let craf = 0

function placeCursor() {
  craf = 0
  cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
}

function setupCursor() {
  cursor = document.createElement('div')
  cursor.className = 'cursor'
  cursor.setAttribute('aria-hidden', 'true')
  cursor.append(document.createElement('span'))
  document.body.append(cursor)
  root.classList.add('has-cursor')
  // the drop's droplets and snaps fall into the same water the pointer stirs
  if (!still.matches) goo = createGoo({ splash: (x, y, r, s) => rip?.drop(x, y, x, y, r, s) })
  document.addEventListener('pointerover', (e) => {
    const t = e.target instanceof Element ? e.target : null
    cursor.classList.toggle('is-pointy', !!t?.closest(POINTY))
    const c = t?.closest(CLING)
    if (c && !still.matches) {
      clingTo(c)
      queue()
    }
    const s = t?.closest(SWAY)
    if (s && !still.matches && !swaying.has(s)) {
      swaying.set(s, { x: 0, y: 0 })
      queue()
    }
    cursor.classList.toggle('is-native', !!t?.closest(NATIVE))
  })
  document.addEventListener('pointerdown', () => {
    cursor.classList.add('is-down')
    queue()
  })
  document.addEventListener('pointerup', () => {
    cursor.classList.remove('is-down')
    queue()
  })
}

// ---------- Clinging controls: small things you can use lean a little toward the pointer ----------
// Only small controls (big ones, like a whole row, would make the page swim). Moved with the CSS
// translate property, so it adds to any transform an animation sets.
const CLING = 'a, button, [role="switch"]'
const CLING_MAX = 240 // px: wider or taller controls are left alone
const CLING_PULL = 0.12 // share of the pointer's offset from the centre
const CLING_REACH = 12 // px around the control that still pulls it
const CLING_LIMIT = 3 // px it moves at most
const CLING_EASE = 0.18 // share of the way it moves each frame: it glides, never overshoots
const clinging = new Map() // element -> { x, y }

function clingTo(el) {
  if (clinging.has(el)) return
  const b = el.getBoundingClientRect()
  if (b.width > CLING_MAX || b.height > CLING_MAX) return
  clinging.set(el, { x: 0, y: 0 })
}

function cling() {
  const lim = (v) => Math.max(-CLING_LIMIT, Math.min(CLING_LIMIT, v))
  for (const [el, m] of clinging) {
    const b = el.getBoundingClientRect()
    // the box without the current pull, so the pull does not feed on itself
    const left = b.left - m.x
    const top = b.top - m.y
    let tx = 0
    let ty = 0
    if (
      inside &&
      px > left - CLING_REACH &&
      px < left + b.width + CLING_REACH &&
      py > top - CLING_REACH &&
      py < top + b.height + CLING_REACH
    ) {
      tx = lim((px - left - b.width / 2) * CLING_PULL)
      ty = lim((py - top - b.height / 2) * CLING_PULL)
    }
    m.x += (tx - m.x) * CLING_EASE
    m.y += (ty - m.y) * CLING_EASE
    if (!tx && !ty && Math.abs(m.x) + Math.abs(m.y) < 0.05) {
      el.style.removeProperty('translate')
      clinging.delete(el)
    } else {
      el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`
    }
  }
}

// ---------- Swaying cards: a card the pointer is over drifts a little after it, like glass afloat ----------
// Slower and smaller than the controls' lean, and it settles back when the pointer leaves.
const SWAY = '.sec .glass'
const SWAY_MAX = 2.5 // px at the card's edge
const SWAY_EASE = 0.06
const swaying = new Map() // card -> { x, y }

function sway() {
  for (const [el, m] of swaying) {
    const b = el.getBoundingClientRect()
    const left = b.left - m.x
    const top = b.top - m.y
    let tx = 0
    let ty = 0
    if (inside && px > left && px < left + b.width && py > top && py < top + b.height) {
      tx = ((px - left) / b.width - 0.5) * 2 * SWAY_MAX
      ty = ((py - top) / b.height - 0.5) * 2 * SWAY_MAX
    }
    m.x += (tx - m.x) * SWAY_EASE
    m.y += (ty - m.y) * SWAY_EASE
    if (!tx && !ty && Math.abs(m.x) + Math.abs(m.y) < 0.05) {
      el.style.removeProperty('translate')
      swaying.delete(el)
    } else {
      el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`
    }
  }
}

// ---------- Wiring ----------
function onMove(e) {
  // a finger on a touch screen: the drop and the light step aside until the mouse comes back
  if (e.pointerType === 'touch') {
    if (inside) {
      inside = false
      cursor.classList.remove('is-in')
      queue()
    }
    return
  }
  px = e.clientX
  py = e.clientY
  if (!inside) {
    inside = true
    lastX = px
    lastY = py
    cursor.classList.add('is-in')
  }
  cx = px
  cy = py
  if (!craf) craf = requestAnimationFrame(placeCursor)
  queue()
}

function start() {
  rip = still.matches ? null : createRipples(canvas)
  paint = rip ? document.createElement('canvas') : canvas
  ctx = paint.getContext('2d')
  if (!ctx) return false
  readColors()
  layout()
  canvas.classList.add('is-live')
  draw()
  show()

  addEventListener('resize', () => {
    layout()
    draw()
    show()
    queue()
  })
  // theme switch: the light's colour and the waves' look change
  new MutationObserver(() => {
    readColors()
    draw()
    show()
    queue()
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] })

  setupCursor()
  document.addEventListener('pointermove', onMove, { passive: true })
  root.addEventListener('pointerleave', () => {
    inside = false
    cursor.classList.remove('is-in')
    queue()
  })
  // scrolling moves text and elements under a still pointer: re-light the text, and with goo let the
  // liquid follow the elements. Without goo only the text: the colour canvas is fixed, so it is not
  // redrawn (a running step lights the text anyway).
  let lraf = 0
  addEventListener(
    'scroll',
    () => {
      if (goo) queue()
      else if (!raf && !lraf)
        lraf = requestAnimationFrame(() => {
          lraf = 0
          lightText()
        })
    },
    { passive: true },
  )
  return true
}

// Starts at once with a fine pointer. Some screens (touch laptops, some embedded browsers) report a
// coarse pointer even with a mouse attached, so otherwise the first real mouse move starts it.
if (canvas) {
  if (fine) start()
  else {
    const wake = (e) => {
      if (e.pointerType !== 'mouse') return
      document.removeEventListener('pointermove', wake)
      if (start()) onMove(e)
    }
    document.addEventListener('pointermove', wake, { passive: true })
  }
}
