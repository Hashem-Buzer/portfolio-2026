// Goo: the cursor is a drop of liquid that melts into the small controls it comes near, like the
// gooey menus and search fields this is modelled on.
//
// The drop and the controls are drawn as solid shapes in one colour and merged through a blur and an
// alpha threshold (the "goo" filter), so shapes that come close flow into one. Near a control (a link,
// a button, a chip, the theme switch) the liquid floods it from the side the pointer comes from, and a
// neck of liquid joins it to the drop. Pull away and the neck stretches thinner until it snaps, and the
// flood drains back out of the control toward where the pointer left. Moving fast, the drop stretches
// into a short tail behind it.
//
// The quieter parts of the page feel it too, a little and more slowly: near the edge of a card or a
// divider, the edge swells into a low ridge of liquid where the pointer is closest, lifted toward the
// drop, and a thin thread joins them. Nothing floods there; the ridge grows and drains gently.
//
// Big words (the name, section titles, row titles) take the liquid too: the letters the drop touches
// get a thin skin of it, following their shapes, so they read in reverse, and the skin melts into the drop.
//
// The drop and the water (ripples.js) are one liquid: its tail is a damped spring, so it wobbles and
// settles the way the waves do; moving fast it sheds droplets that slow, shrink and fall back into the
// water as small ripples; and a control the liquid takes or lets go of splashes the water there.
//
// The layer is drawn white and blended with "difference" (glass.css), so the liquid shows as the
// inverse of whatever is under it: dark on the light theme, light on the dark one, and the words of a
// flooded control stay readable. Only the box around the shapes is filtered and redrawn.
// Needs canvas filters (ctx.filter); createGoo returns null without them.

const BLUR = 6 // px the shapes are blurred by before the threshold merges them
const CURSOR_R = 8 // px, the drop at the pointer
const GROW = 4 // px circles are drawn larger, as the threshold eats into small round shapes
const DOWN = 0.7 // the drop shrinks to this on press
const REACH = 26 // px from a control's edge where the liquid reaches for it
const HOLD = 2.1 // the neck holds until the pointer is this many reaches away, then snaps
const SPRING = 0.16 // pull of the drop's tail toward the drop each frame
const WOBBLE = 0.7 // share of its speed the tail keeps each frame: it overshoots a little, then settles
const TAIL_MAX = 34 // px the tail may trail behind, so it never tears off
const FLING = 12 // px per frame: faster than this the drop sheds droplets
const DROPS = 18 // droplets in flight at most
const MAX_SIZE = [340, 120] // px: controls wider or taller than this are left alone
const MIN_HIT = 28 // px: tiny controls (the + of a row) are flooded as a round drop this wide
// everything you can click; a control that holds smaller ones (the work filter, a row) gives way to them
const SEL =
  '.glass-chip, .theme-switch, .lang-btn, .header-link, .header-mark, .contact-url, .contact-out, ' +
  '.work-filter-item, .row-sign, a[href], button, [role="switch"], [role="tab"], summary'
// the quiet parts: boxes (cards, titles) and hairlines (drawn along an element's top edge)
const SOFT_BOX = '.glass, .bg-head'
const SOFT_LINE = '.sec, .row + .row, .now-item + .now-item, .contact-links li + li'
const SOFT_REACH = 40 // px from the edge where the ridge starts to gather
const SOFT_BEAD = 5 // px, the ridge at its highest
const SOFT_SPREAD = 34 // px along the edge the ridge runs each way
const SOFT_LIFT = 4 // px the ridge rises toward the drop
const SOFT_EASE = 0.07 // share of the way the ridge grows or drains each frame: slower than a flood
// big words the liquid coats
const TEXT = '.hero-name, .sec-title, .row-title'
const TEXT_MIN = 18 // px font size: smaller text is left alone
const COAT = 0.02 // of the font size: how far the coat reaches past the letters' edges (a thin skin)
const COAT_MIN = 1 // px
const TEXT_EASE = 0.08

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// splash(x, y, radius, strength): drops a ripple into the water there (water.js), if there is water.
export function createGoo({ splash = () => {} } = {}) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx || !('filter' in ctx)) return null
  const shapes = document.createElement('canvas')
  const sctx = shapes.getContext('2d')
  const words = document.createElement('canvas') // the coated letters, before they join the shapes
  const wctx = words.getContext('2d')

  // the filter: blur the shapes together, then keep only where enough of them overlap, at full alpha
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'
  svg.innerHTML = `<filter id="goo" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
    <feGaussianBlur stdDeviation="${BLUR}"/>
    <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 22 -10"/></filter>`
  document.body.append(svg)

  canvas.className = 'goo'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)

  let dpr = 1
  let w = 0
  let h = 0
  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1)
    // the page without its scrollbar, which is what the fixed canvas covers
    w = document.documentElement.clientWidth
    h = document.documentElement.clientHeight
    canvas.width = shapes.width = words.width = Math.round(w * dpr)
    canvas.height = shapes.height = words.height = Math.round(h * dpr)
    box = null
    fonts = new WeakMap() // font sizes follow the viewport
  }

  // the controls on screen, with their corner radius
  const visible = new Set()
  const radii = new WeakMap()
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)
  })
  const seen = new WeakSet()
  const soft = new Map() // quiet element -> 'box' | 'line'
  const texts = new Map() // big words -> their words and letters, found when first needed
  function collect() {
    for (const el of document.querySelectorAll(TEXT)) {
      if (seen.has(el)) continue
      seen.add(el)
      texts.set(el, null)
      io.observe(el)
    }
    for (const el of document.querySelectorAll(SEL)) {
      if (seen.has(el) || el.querySelector(SEL)) continue
      seen.add(el)
      io.observe(el)
    }
    for (const [sel, kind] of [
      [SOFT_BOX, 'box'],
      [SOFT_LINE, 'line'],
    ]) {
      for (const el of document.querySelectorAll(sel)) {
        if (seen.has(el) || el.matches(SEL)) continue
        seen.add(el)
        soft.set(el, kind)
        io.observe(el)
      }
    }
  }
  collect()
  // islands hydrate and panels open after this runs: look again now and then
  setTimeout(collect, 1500)
  setTimeout(collect, 4000)

  let gx = -1 // the drop's tail
  let gy = -1
  let tvx = 0 // and how fast it moves
  let tvy = 0
  let cr = CURSOR_R
  let box = null // what was drawn last frame, in canvas px
  const floods = new Map() // control -> { s, qx, qy, d, b, r, on, was }
  const beads = new Map() // quiet element -> { s, t, qx, qy, tx, ty, b, kind }
  const drops = [] // droplets shed by a fast drop: { x, y, vx, vy, r }
  let ts = 0 // how much the coat is on the words near the drop
  let tr = 30 // px, how far round the drop it reaches (follows the words' size)
  let fonts = new WeakMap() // element holding words -> how to draw them

  // The words and letters of a big heading, each with the text node it is in. The screen-reader copy
  // of the text is skipped: only what is drawn on screen.
  function partsOf(el) {
    let p = texts.get(el)
    if (p && (!p.length || p[0].n.isConnected)) return p
    p = []
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const host = n.parentElement
      if (!host || host.closest('.sr-only')) continue
      for (const m of n.data.matchAll(/\S+/g)) p.push({ n, a: m.index, b: m.index + m[0].length, t: m[0], host })
    }
    texts.set(el, p)
    return p
  }

  function fontOf(el) {
    let f = fonts.get(el)
    if (f) return f
    const cs = getComputedStyle(el)
    const size = Number.parseFloat(cs.fontSize) || 16
    f = {
      font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
      ls: cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing,
      dir: cs.direction === 'rtl' ? 'rtl' : 'ltr',
      upper: cs.textTransform === 'uppercase',
      size,
    }
    wctx.font = f.font
    const m = wctx.measureText('Hg')
    f.asc = m.fontBoundingBoxAscent || size * 0.8
    f.desc = m.fontBoundingBoxDescent || size * 0.2
    fonts.set(el, f)
    return f
  }

  const range = document.createRange()
  // Draws the coat: the words near (x, y) filled and outlined thick, faded out round the drop, then
  // handed to the shapes. Returns how far out it drew, or 0.
  function coat(x, y, reach) {
    const x0 = Math.max(0, x - reach)
    const y0 = Math.max(0, y - reach)
    const x1 = Math.min(w, x + reach)
    const y1 = Math.min(h, y + reach)
    if (x1 <= x0 || y1 <= y0) return 0
    wctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    wctx.clearRect(x0, y0, x1 - x0, y1 - y0)
    wctx.fillStyle = wctx.strokeStyle = '#fff'
    wctx.lineJoin = 'round'
    wctx.textAlign = 'left'
    let any = false
    for (const el of visible) {
      if (!texts.has(el)) continue
      const eb = el.getBoundingClientRect()
      if (eb.right < x0 || eb.left > x1 || eb.bottom < y0 || eb.top > y1) continue
      for (const p of partsOf(el)) {
        range.setStart(p.n, p.a)
        range.setEnd(p.n, p.b)
        const r = range.getBoundingClientRect()
        if (!r.width || r.right < x0 || r.left > x1 || r.bottom < y0 || r.top > y1) continue
        const f = fontOf(p.host)
        if (f.size < TEXT_MIN) continue
        wctx.font = f.font
        wctx.letterSpacing = f.ls
        wctx.direction = f.dir
        wctx.lineWidth = Math.max(COAT_MIN, f.size * COAT) * 2
        // the baseline, scaled with the box if the word is mid-animation
        const by = r.top + (r.height * f.asc) / (f.asc + f.desc)
        const t = f.upper ? p.t.toUpperCase() : p.t
        wctx.fillText(t, r.left, by)
        wctx.strokeText(t, r.left, by)
        any = true
      }
    }
    if (!any) return 0
    // fade it out round the drop: the threshold then rounds off where it ends
    wctx.globalCompositeOperation = 'destination-in'
    const g = wctx.createRadialGradient(x, y, 0, x, y, reach)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.3, '#fff')
    g.addColorStop(0.65, 'rgb(255 255 255 / 0.5)')
    g.addColorStop(1, 'rgb(255 255 255 / 0)')
    wctx.fillStyle = g
    wctx.fillRect(x0, y0, x1 - x0, y1 - y0)
    wctx.globalCompositeOperation = 'source-over'
    const sx = Math.floor(x0 * dpr)
    const sy = Math.floor(y0 * dpr)
    const sw = Math.min(words.width, Math.ceil(x1 * dpr)) - sx
    const sh = Math.min(words.height, Math.ceil(y1 * dpr)) - sy
    sctx.save()
    sctx.setTransform(1, 0, 0, 1, 0, 0)
    sctx.drawImage(words, sx, sy, sw, sh, sx, sy, sw, sh)
    sctx.restore()
    return reach
  }

  // A control's box; a tiny one is grown to a round drop around its centre.
  function boxOf(el) {
    const b = el.getBoundingClientRect()
    if (!b.width || !b.height || (b.width >= MIN_HIT && b.height >= MIN_HIT)) return b
    const x = b.left + b.width / 2
    const y = b.top + b.height / 2
    const m = MIN_HIT / 2
    return { left: x - m, top: y - m, right: x + m, bottom: y + m, width: MIN_HIT, height: MIN_HIT, tiny: true }
  }

  // A quiet element's edge: its box, or the hairline along its top.
  function softBox(el, kind) {
    const b = el.getBoundingClientRect()
    if (kind === 'box') return b
    return { left: b.left, top: b.top, right: b.right, bottom: b.top + 1, width: b.width, height: 1 }
  }

  // The point on a box's edge nearest to (x, y), from outside or in, how far it is, and the edge's
  // direction there.
  function edge(b, r, x, y) {
    const n = nearest(b, r, x, y)
    if (n.d > 0) {
      const d = Math.hypot(x - n.x, y - n.y) || 1
      return { x: n.x, y: n.y, d: n.d, tx: -(y - n.y) / d, ty: (x - n.x) / d }
    }
    const sides = [
      [x - b.left, b.left, y, 0, 1],
      [b.right - x, b.right, y, 0, 1],
      [y - b.top, x, b.top, 1, 0],
      [b.bottom - y, x, b.bottom, 1, 0],
    ]
    let e = sides[0]
    for (const c of sides) if (c[0] < e[0]) e = c
    return { x: e[1], y: e[2], d: e[0], tx: e[3], ty: e[4] }
  }

  // The point of a rounded box nearest to (x, y), and how far outside it is (0 inside).
  function nearest(b, r, x, y) {
    const cx = clamp(x, b.left + r, b.right - r)
    const cy = clamp(y, b.top + r, b.bottom - r)
    const dx = x - cx
    const dy = y - cy
    const d = Math.hypot(dx, dy)
    if (d > r) return { x: cx + (dx / d) * r, y: cy + (dy / d) * r, d: d - r }
    return { x, y, d: 0 }
  }

  function radiusOf(el, b, pill = true) {
    if (b.tiny) return b.height / 2
    let r = radii.get(el)
    if (r === undefined) {
      r = Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
      radii.set(el, r)
    }
    // links without a box of their own get a soft pill around their words
    return Math.min(r || (pill ? b.height / 2 : 0), b.width / 2, b.height / 2)
  }

  function circle(x, y, r) {
    if (r <= 0.5) return
    sctx.moveTo(x + r + GROW, y)
    sctx.arc(x, y, r + GROW, 0, Math.PI * 2)
  }

  // One frame. state: { x, y, vx, vy, inside, down, hidden }. Returns true while anything moves.
  function frame(st) {
    // zooming changes the pixel ratio without a resize event
    if (
      Math.min(2, devicePixelRatio || 1) !== dpr ||
      document.documentElement.clientWidth !== w ||
      document.documentElement.clientHeight !== h
    )
      resize()
    const show = st.inside && !st.hidden
    if (gx < 0 || !show) {
      gx = st.x
      gy = st.y
      tvx = tvy = 0
    }
    // the tail: a damped spring behind the drop
    tvx = (tvx + (st.x - gx) * SPRING) * WOBBLE
    tvy = (tvy + (st.y - gy) * SPRING) * WOBBLE
    gx += tvx
    gy += tvy
    const lag = Math.hypot(st.x - gx, st.y - gy)
    if (lag > TAIL_MAX) {
      gx = st.x + ((gx - st.x) * TAIL_MAX) / lag
      gy = st.y + ((gy - st.y) * TAIL_MAX) / lag
    }

    // the big words near the drop, and how far round it the coat reaches
    let wordsNear = false
    if (show) {
      for (const el of visible) {
        if (!texts.has(el)) continue
        const size = fontOf(el).size
        if (size < TEXT_MIN) continue
        const b = el.getBoundingClientRect()
        const m = size * 0.5
        if (st.x < b.left - m || st.x > b.right + m || st.y < b.top - m || st.y > b.bottom + m) continue
        wordsNear = true
        // only the letters the drop itself touches: a little past its edge, more for bigger letters
        tr += (clamp(CURSOR_R * 2 + size * 0.25, 22, 44) - tr) * 0.1
        break
      }
    }
    ts += ((wordsNear ? 1 : 0) - ts) * TEXT_EASE

    const goal = CURSOR_R * (st.down ? DOWN : 1) * (1 + 0.15 * ts)
    cr += (goal - cr) * 0.25

    // droplets: shed from the tail when the drop moves fast, keeping a little of its speed
    const speed = Math.hypot(st.vx, st.vy)
    if (show && speed > FLING && drops.length < DROPS && Math.random() < (speed - FLING) / 40) {
      const side = (Math.random() * 2 - 1) * 2.5
      drops.push({
        x: gx,
        y: gy,
        r: cr * (0.35 + Math.random() * 0.25),
        vx: st.vx * 0.3 - (st.vy / speed) * side,
        vy: st.vy * 0.3 + (st.vx / speed) * side,
      })
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]
      d.x += d.vx
      d.y += d.vy
      d.vx *= 0.88
      d.vy *= 0.88
      d.r *= 0.955
      // it falls back into the water
      if (d.r < 1.5) {
        splash(d.x, d.y, 14, 0.08)
        drops.splice(i, 1)
      }
    }

    // the control the liquid reaches for: the nearest one in reach (held longer once it has it)
    let best = null
    if (show) {
      for (const el of visible) {
        if (soft.has(el) || texts.has(el)) continue
        const b = boxOf(el)
        if (!b.width || !b.height || b.width > MAX_SIZE[0] || b.height > MAX_SIZE[1]) continue
        const held = floods.get(el)?.on ? REACH * HOLD : REACH
        if (st.x < b.left - held || st.x > b.right + held || st.y < b.top - held || st.y > b.bottom + held) continue
        const r = radiusOf(el, b)
        const n = nearest(b, r, st.x, st.y)
        if (n.d > held) continue
        if (!best || n.d < best.n.d) best = { el, b, r, n }
      }
    }
    if (best) {
      let f = floods.get(best.el)
      if (!f) {
        f = { s: 0 }
        floods.set(best.el, f)
      }
      Object.assign(f, { qx: best.n.x, qy: best.n.y, d: best.n.d, b: best.b, r: best.r })
    }
    let busy =
      Math.abs(goal - cr) > 0.05 ||
      Math.abs(st.x - gx) + Math.abs(st.y - gy) > 0.3 ||
      Math.abs(tvx) + Math.abs(tvy) > 0.05 ||
      drops.length > 0 ||
      Math.abs((wordsNear ? 1 : 0) - ts) > 0.005
    for (const [el, f] of floods) {
      f.on = best?.el === el
      // the water feels the liquid take a control, and splashes harder when the neck snaps
      if (f.on && !f.was) splash(f.qx, f.qy, 14, 0.1)
      else if (!f.on && f.was && show) splash(f.qx, f.qy, 18, 0.18)
      f.was = f.on
      if (!f.on) {
        // the control may have moved (scrolling): keep the flood on it
        const b = boxOf(el)
        f.qx += b.left - f.b.left
        f.qy += b.top - f.b.top
        f.b = b
      }
      const to = f.on ? 1 : 0
      // floods in quickly, drains a little slower
      f.s += (to - f.s) * (f.on ? 0.2 : 0.14)
      if (!f.on && f.s < 0.01) floods.delete(el)
      else if (Math.abs(to - f.s) > 0.005) busy = true
    }

    // the quiet edge nearest the pointer, while no control has the liquid
    let near = null
    if (show && !best) {
      for (const el of visible) {
        const kind = soft.get(el)
        if (!kind) continue
        const b = softBox(el, kind)
        if (
          !b.width ||
          st.x < b.left - SOFT_REACH ||
          st.x > b.right + SOFT_REACH ||
          st.y < b.top - SOFT_REACH ||
          st.y > b.bottom + SOFT_REACH
        )
          continue
        const q = edge(b, kind === 'box' ? radiusOf(el, b, false) : 0, st.x, st.y)
        if (q.d < SOFT_REACH && (!near || q.d < near.q.d)) near = { el, kind, b, q }
      }
    }
    if (near) {
      let f = beads.get(near.el)
      if (!f) {
        f = { s: 0 }
        beads.set(near.el, f)
      }
      const k = 1 - near.q.d / SOFT_REACH
      Object.assign(f, {
        t: k * k * (3 - 2 * k),
        qx: near.q.x,
        qy: near.q.y,
        tx: near.q.tx,
        ty: near.q.ty,
        b: near.b,
        kind: near.kind,
      })
    }
    for (const [el, f] of beads) {
      if (near?.el !== el) {
        f.t = 0
        // keep a draining bead on its edge while the page scrolls
        const b = softBox(el, f.kind)
        f.qx += b.left - f.b.left
        f.qy += b.top - f.b.top
        f.b = b
      }
      f.s += (f.t - f.s) * SOFT_EASE
      if (!f.t && f.s < 0.01) beads.delete(el)
      else if (Math.abs(f.t - f.s) > 0.003) busy = true
    }

    // draw the shapes
    let x0 = Number.POSITIVE_INFINITY
    let y0 = Number.POSITIVE_INFINITY
    let x1 = Number.NEGATIVE_INFINITY
    let y1 = Number.NEGATIVE_INFINITY
    const grow = (x, y, r) => {
      x0 = Math.min(x0, x - r)
      y0 = Math.min(y0, y - r)
      x1 = Math.max(x1, x + r)
      y1 = Math.max(y1, y + r)
    }
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    sctx.clearRect(0, 0, w, h)
    sctx.fillStyle = '#fff'
    const crisp = [] // the flooded parts drawn again after the filter, so the control keeps its corners
    if (show) {
      sctx.beginPath()
      // the drop, stretched toward where it was
      circle(st.x, st.y, cr)
      circle((st.x + gx) / 2, (st.y + gy) / 2, cr * 0.8)
      circle(gx, gy, cr * 0.6)
      grow(st.x, st.y, cr)
      grow(gx, gy, cr)
      sctx.fill()
    }
    if (show && drops.length) {
      sctx.beginPath()
      for (const d of drops) {
        circle(d.x, d.y, d.r)
        grow(d.x, d.y, d.r + GROW)
      }
      sctx.fill()
    }
    // the coat on the big words, round the drop
    if (show && ts > 0.01) {
      const reach = coat(st.x, st.y, tr * (0.5 + 0.5 * ts))
      if (reach) grow(st.x, st.y, reach)
    }
    for (const f of beads.values()) {
      const s = f.s
      // a low ridge along the edge, highest where the pointer is closest and lifted toward the drop
      const br = SOFT_BEAD * s
      const dx = show ? st.x - f.qx : 0
      const dy = show ? st.y - f.qy : 0
      const dl = Math.hypot(dx, dy) || 1
      sctx.beginPath()
      for (let i = -4; i <= 4; i++) {
        const k = i / 4
        const bell = Math.exp(-k * k * 2.6)
        const lift = SOFT_LIFT * s * bell
        circle(
          f.qx + f.tx * k * SOFT_SPREAD * (0.5 + 0.5 * s) + (dx / dl) * lift,
          f.qy + f.ty * k * SOFT_SPREAD * (0.5 + 0.5 * s) + (dy / dl) * lift,
          br * bell,
        )
      }
      grow(f.qx, f.qy, SOFT_SPREAD + br + GROW)
      // the thread to the drop, thinnest in the middle
      if (show) {
        const dx = f.qx - st.x
        const dy = f.qy - st.y
        const n = Math.ceil(Math.hypot(dx, dy) / 3)
        for (let i = 1; i < n; i++) {
          const k = i / n
          circle(st.x + dx * k, st.y + dy * k, cr * 0.5 * s * (1 - Math.sin(k * Math.PI) * 0.5))
        }
      }
      sctx.fill()
    }
    for (const f of floods.values()) {
      const s = f.s
      const b = f.b
      // the flood: the control's shape, grown out of the point where the liquid enters it
      const e = 1 - (1 - s) ** 3
      const left = f.qx + (b.left - f.qx) * e
      const top = f.qy + (b.top - f.qy) * e
      const fw = b.width * e
      const fh = b.height * e
      const fr = Math.min(f.r, fw / 2, fh / 2)
      sctx.beginPath()
      sctx.roundRect(left, top, fw, fh, fr)
      grow(left, top, 0)
      grow(left + fw, top + fh, 0)
      if (!show) {
        sctx.fill()
        continue
      }
      // the neck: from the drop to where it enters the control, thinnest in the middle, and thinner the
      // further it is stretched; it snaps once the pointer is out of reach
      const dx = f.qx - st.x
      const dy = f.qy - st.y
      const len = Math.hypot(dx, dy)
      const stretch = clamp(f.d / (REACH * HOLD), 0, 1)
      const n = Math.ceil(len / 2.5)
      for (let i = 1; i < n; i++) {
        const k = i / n
        const r = (cr + GROW) * (1 - Math.sin(k * Math.PI) * (0.3 + 0.5 * stretch)) * (f.on ? 1 : s * s)
        circle(st.x + dx * k, st.y + dy * k, r - GROW)
      }
      sctx.fill()
      if (e > 0.98) crisp.push([b.left, b.top, b.width, b.height, f.r])
    }

    // hand the shapes over through the filter, only inside the box that changed
    const pad = BLUR * 3 + 2
    const now =
      x1 > x0
        ? [
            Math.floor((x0 - pad) * dpr),
            Math.floor((y0 - pad) * dpr),
            Math.ceil((x1 + pad) * dpr),
            Math.ceil((y1 + pad) * dpr),
          ]
        : null
    if (box) ctx.clearRect(box[0], box[1], box[2] - box[0], box[3] - box[1])
    if (now) {
      const bx = Math.max(0, now[0])
      const by = Math.max(0, now[1])
      const bw = Math.min(canvas.width, now[2]) - bx
      const bh = Math.min(canvas.height, now[3]) - by
      if (bw > 0 && bh > 0) {
        ctx.filter = 'url(#goo)'
        ctx.drawImage(shapes, bx, by, bw, bh, bx, by, bw, bh)
        ctx.filter = 'none'
        if (crisp.length) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          ctx.fillStyle = '#fff'
          ctx.beginPath()
          for (const c of crisp) ctx.roundRect(...c)
          ctx.fill()
          ctx.setTransform(1, 0, 0, 1, 0, 0)
        }
      }
    }
    box = now
    return busy
  }

  resize()
  addEventListener('resize', resize)
  document.documentElement.classList.add('has-goo')

  return { frame }
}
