// Liquid glass refraction for every glass surface (.glass, .glass-chip).
//
// Ported from Aceternity's LiquidGlass: a Snell's-law displacement map, drawn per surface size,
// bends whatever sits behind the surface through an SVG filter used as its backdrop-filter. The
// rim band bends the light; the flat middle stays clear. The material itself (fill, rim light,
// shadows) stays in glass.css; this only swaps the backdrop for the refracting one.
//
// Only Chromium can use url() in backdrop-filter. Safari, Firefox, reduced transparency and more
// contrast keep the frosted CSS glass untouched.
//
// The browser runs the SVG filter on every frame, and its cost grows with the surface's area:
// refracting the big panels took scrolling from 60 to 20-30 frames a second. So only the slim
// surfaces bend light (the header, the footer bar, the chips): they are what text slides under,
// where the bend shows best. The big panels keep the frosted glass.

const SURFACES = '.glass, .glass-chip'
/** Largest surface that refracts, in CSS px². The header (about 945 × 48) fits; a panel does not. */
const MAX_AREA = 60_000
/** Rim band that bends light, in px, per surface kind (capped at half the short side). */
const BEVEL = { panel: 22, chip: 12 }
/** Displacement strength in px. */
const SCALE = { panel: 34, chip: 18 }
/** Chromatic aberration spread in px. */
const ABERRATION = { panel: 5, chip: 3 }
/** Most map pixels drawn for one surface. */
const MAX_PIXELS = 600_000
const REBUILD_DELAY = 120

type Kind = keyof typeof BEVEL
type Surface = { kind: Kind; key: string; timer: number }

let host: SVGSVGElement | null = null
const surfaces = new WeakMap<Element, Surface>()
/** Filters shared by surfaces of the same size, shape and kind. */
const filters = new Map<string, Promise<string>>()
let serial = 0

if (supported()) start()

function supported() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return false
  if (matchMedia('(prefers-contrast: more)').matches) return false
  const ua = navigator.userAgent
  if (/Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua)) return false
  return CSS.supports('backdrop-filter', 'url(#x)') || CSS.supports('-webkit-backdrop-filter', 'url(#x)')
}

function start() {
  host = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  host.setAttribute('aria-hidden', 'true')
  host.setAttribute('width', '0')
  host.setAttribute('height', '0')
  host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
  document.body.append(host)

  const ro = new ResizeObserver((entries) => {
    for (const e of entries) schedule(e.target as HTMLElement)
  })
  const adopt = (el: Element) => {
    // React owns an island's markup: touching its attributes before hydration is a hydration
    // mismatch. Astro drops [ssr] once the island hydrates; the surface is adopted after that.
    if (surfaces.has(el) || el.closest('astro-island[ssr]')) return
    surfaces.set(el, { kind: el.matches('.glass-chip') ? 'chip' : 'panel', key: '', timer: 0 })
    ro.observe(el)
  }
  const scan = (root: ParentNode) => {
    if (root instanceof Element && root.matches(SURFACES)) adopt(root)
    for (const el of root.querySelectorAll(SURFACES)) adopt(el)
  }
  // The island hydrates in a transition that can yield, so wait until the page is idle.
  const later = (root: Element) =>
    'requestIdleCallback' in window
      ? requestIdleCallback(() => scan(root), { timeout: 600 })
      : setTimeout(() => scan(root), 300)
  scan(document)
  // Islands hydrate later and some lists render surfaces on demand.
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'attributes') later(r.target as Element)
      else for (const n of r.addedNodes) if (n instanceof Element) scan(n)
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['ssr'] })
}

/** Rebuild once the size settles; the old map stays on meanwhile, so there is no flash of frost. */
function schedule(el: HTMLElement) {
  const s = surfaces.get(el)
  if (!s) return
  clearTimeout(s.timer)
  s.timer = window.setTimeout(() => apply(el, s), s.key ? REBUILD_DELAY : 0)
}

async function apply(el: HTMLElement, s: Surface) {
  const w = Math.round(el.offsetWidth)
  const h = Math.round(el.offsetHeight)
  if (w < 4 || h < 4) return
  if (w * h > MAX_AREA) {
    // Grew too big to refract smoothly: back to the frosted glass from the stylesheet.
    if (s.key) {
      s.key = ''
      el.style.removeProperty('backdrop-filter')
      el.style.removeProperty('-webkit-backdrop-filter')
      delete el.dataset.refract
    }
    return
  }
  const cs = getComputedStyle(el)
  const radius = Math.min(Number.parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2)
  const key = `${s.kind}:${w}x${h}:${Math.round(radius)}`
  if (key === s.key) return
  s.key = key

  let filter = filters.get(key)
  if (!filter) {
    filter = build(w, h, radius, s.kind)
    filters.set(key, filter)
  }
  const id = await filter
  if (s.key !== key) return // resized again while the map was drawn
  // The frost after the bend: how much the glass still clouds what it shows (glass.css tokens).
  const frost = cs.getPropertyValue('--glass-frost').trim() || '3px'
  const value = `url(#${id}) blur(${frost}) saturate(var(--glass-sat))`
  el.style.setProperty('backdrop-filter', value)
  el.style.setProperty('-webkit-backdrop-filter', value)
  el.dataset.refract = 'true'
}

async function build(w: number, h: number, radius: number, kind: Kind) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (w * h)))
  const url = await mapUrl({
    width: w,
    height: h,
    radius,
    bevelDepth: Math.min(BEVEL[kind], Math.min(w, h) / 2),
    dpr: Math.max(dpr, 0.5),
  })
  // Decode the map before the filter attaches.
  await new Promise<void>((resolve) => {
    const img = new Image()
    img.onload = img.onerror = () => resolve()
    img.src = url
  })
  const id = `lg-${(serial++).toString(36)}`
  const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  wrap.innerHTML = filterMarkup({
    id,
    mapUrl: url,
    width: w,
    height: h,
    scale: SCALE[kind],
    aberration: ABERRATION[kind],
  })
  host?.append(wrap.firstElementChild as SVGFilterElement)
  return id
}

/* ---------------------------------------------------------------------------
 * Displacement map
 * R = horizontal bend, G = vertical bend, B = rim specular, A = shape mask.
 * Neutral grey (128) means zero displacement.
 * ------------------------------------------------------------------------- */

type MapOptions = { width: number; height: number; radius: number; bevelDepth: number; dpr: number }

/** Signed distance to a rounded box centred at the origin. <0 inside. */
function sdRoundedBox(px: number, py: number, halfW: number, halfH: number, r: number) {
  const qx = Math.abs(px) - halfW + r
  const qy = Math.abs(py) - halfH + r
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
  const inside = Math.min(Math.max(qx, qy), 0)
  return inside + outside - r
}

/** Squircle-dome slope → Snell's-law bend. `x` = 0 at the rim, 1 at centre. */
function bendFromDepth(x: number) {
  const u = 1 - Math.min(1, Math.max(0, x))
  const denom = (1 - u ** 4) ** 0.75
  if (denom < 1e-6) return 0
  const thetaI = Math.atan(Math.min(u ** 3 / denom, 8))
  const sinT = Math.sin(thetaI) / 1.5
  if (sinT >= 1) return Math.sin(thetaI)
  return Math.sin(thetaI - Math.asin(sinT))
}

/** φ(d) = ∫ bend along the distance from the rim. */
function phiTable(bevelPx: number) {
  const n = Math.max(1, Math.ceil(bevelPx))
  const phi = new Float32Array(n + 1)
  for (let d = 1; d <= n; d++) phi[d] = phi[d - 1] + bendFromDepth(d / n)
  return phi
}

function samplePhi(phi: Float32Array, depth: number) {
  const max = phi.length - 1
  if (depth <= 0) return phi[0]
  if (depth >= max) return phi[max]
  const i = Math.floor(depth)
  const f = depth - i
  return phi[i] * (1 - f) + phi[i + 1] * f
}

function mapData(opts: MapOptions) {
  const gain = 1.35
  const light = { x: -0.55, y: -0.85 }
  const lightLen = Math.hypot(light.x, light.y)
  const lx = light.x / lightLen
  const ly = light.y / lightLen

  const W = Math.max(1, Math.round(opts.width * opts.dpr))
  const H = Math.max(1, Math.round(opts.height * opts.dpr))
  const halfW = W / 2
  const halfH = H / 2
  const r = Math.min(opts.radius * opts.dpr, halfW, halfH)
  const bevel = Math.max(1, opts.bevelDepth * opts.dpr)
  const phi = phiTable(bevel)

  // Height field over the shape, then displace along its gradient.
  const dist = new Float32Array(W * H)
  const field = new Float32Array(W * H)
  for (let y = 0; y < H; y++) {
    const py = y - halfH + 0.5
    for (let x = 0; x < W; x++) {
      const d = sdRoundedBox(x - halfW + 0.5, py, halfW, halfH, r)
      dist[y * W + x] = d
      field[y * W + x] = d > 0 ? 0 : samplePhi(phi, Math.min(bevel, -d))
    }
  }

  const data = new Uint8ClampedArray(W * H * 4)
  for (let y = 0; y < H; y++) {
    const py = y - halfH + 0.5
    for (let x = 0; x < W; x++) {
      const px = x - halfW + 0.5
      const i = (y * W + x) << 2
      const d = dist[y * W + x]

      if (d > 0) {
        data[i] = data[i + 1] = data[i + 2] = 128
        data[i + 3] = 0
        continue
      }
      // Past the rim band the field is flat: no bend, no specular.
      if (d < -bevel - 2) {
        data[i] = data[i + 1] = 128
        data[i + 3] = 255
        continue
      }

      const x0 = Math.max(0, x - 1)
      const x1 = Math.min(W - 1, x + 1)
      const y0 = Math.max(0, y - 1)
      const y1 = Math.min(H - 1, y + 1)
      const dPhiX = (field[y * W + x1] - field[y * W + x0]) / (x1 - x0 || 1)
      const dPhiY = (field[y1 * W + x] - field[y0 * W + x]) / (y1 - y0 || 1)

      // Cap so the rim compresses but never folds over itself.
      const dx = Math.max(-1, Math.min(1, dPhiX * gain))
      const dy = Math.max(-1, Math.min(1, dPhiY * gain))

      let specular = 0
      if (d >= -bevel) {
        const gx = sdRoundedBox(px + 1, py, halfW, halfH, r) - sdRoundedBox(px - 1, py, halfW, halfH, r)
        const gy = sdRoundedBox(px, py + 1, halfW, halfH, r) - sdRoundedBox(px, py - 1, halfW, halfH, r)
        const len = Math.hypot(gx, gy) || 1
        const dot = (gx / len) * lx + (gy / len) * ly
        const rim = 1 - Math.min(1, -d / bevel)
        specular = (Math.max(0, dot) + Math.max(0, -dot) * 0.35) * rim
      }

      data[i] = 128 + dx * 127
      data[i + 1] = 128 + dy * 127
      data[i + 2] = Math.round(specular * 255)
      data[i + 3] = 255
    }
  }
  return { data, width: W, height: H }
}

/** PNG blob URL for feImage (WebKit rejects data: URIs inside feImage). */
async function mapUrl(opts: MapOptions) {
  const { data, width, height } = mapData(opts)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2d context unavailable')
  ctx.putImageData(new ImageData(data, width, height), 0, 0)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Failed to encode displacement map')
  return URL.createObjectURL(blob)
}

/* ---------------------------------------------------------------------------
 * SVG filter
 * ------------------------------------------------------------------------- */

type FilterOptions = { id: string; mapUrl: string; width: number; height: number; scale: number; aberration: number }

function filterMarkup({ id, mapUrl, width, height, scale, aberration }: FilterOptions) {
  const pad = Math.ceil(scale + aberration + 4)
  const px = (pad / Math.max(1, width)) * 100
  const py = (pad / Math.max(1, height)) * 100
  const region = `x="-${px.toFixed(3)}%" y="-${py.toFixed(3)}%" width="${(100 + 2 * px).toFixed(3)}%" height="${(100 + 2 * py).toFixed(3)}%"`

  // Pixel-sized map matched to the surface; % units wash out the rim bend.
  const map = `<feImage href="${mapUrl}" x="0" y="0" width="${width}" height="${height}" result="map" preserveAspectRatio="none"/>`
  const displace = (s: number, result: string) =>
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="${result}"/>`

  // One pass without aberration, so no screen-blend seams.
  const body =
    aberration <= 0
      ? displace(scale, 'rgb')
      : `${displace(scale + aberration, 'dispR')}
  <feColorMatrix in="dispR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
  ${displace(scale, 'dispG')}
  <feColorMatrix in="dispG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
  ${displace(Math.max(0, scale - aberration), 'dispB')}
  <feColorMatrix in="dispB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
  <feBlend in="red" in2="green" mode="screen" result="rg"/>
  <feBlend in="rg" in2="blue" mode="screen" result="rgb"/>`

  return `<filter id="${id}" color-interpolation-filters="sRGB" ${region}>${map}${body}</filter>`
}

// A module with no exports: Page.astro imports it for its side effect once the page is idle.
export {}
