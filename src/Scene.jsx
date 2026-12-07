import { useEffect, useRef } from 'react'
import * as THREE from 'three'
// Places as [lon, lat] live in Hero.jsx so its readout can use them without loading this chunk.
import { HOME, places } from './components/Hero'
import { grid, mask } from './map'
import { finePointer } from './motion'
import { cssVar } from './theme'

export { places }

const K = 0.1
const COS = Math.cos((35 * Math.PI) / 180)
const toXY = ([lon, lat]) => new THREE.Vector3((lon - 20) * COS * K, (lat - 35) * K, 0)

// Camera framing. Focusing a place pans part of the way toward it and moves in a little.
const LOOK_Y = 0.05
const CAM_Y = -0.1
const PAN = 0.55
const ZOOM_IN = 0.84
// Exponential ease time constant: ~600ms to settle
const TAU = 0.15
const ARC_REST = 0.85
const ARC_ON = 1
const ARC_DIM = 0.2

function dotTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.beginPath()
  g.arc(16, 16, 14, 0, Math.PI * 2)
  g.fill()
  return new THREE.CanvasTexture(c)
}

// Set a material colour from a CSS custom property, keeping the old colour if the var is missing.
const paint = (mat, name) => {
  const v = cssVar(name)
  const col = mat.uniforms?.uColor.value || mat.color
  if (v) {
    try {
      col.set(v.length === 9 ? v.slice(0, 7) : v)
    } catch {}
  }
}

// Land dots. Each dot rises into place after a delay that grows with its distance from Benghazi,
// so the map assembles outward from home. Lighting a place sends a ripple out from it.
const DOT_VERT = `
  attribute float aDelay;
  uniform float uTime, uSize, uPulse;
  uniform vec2 uFocus;
  varying float vA, vW;
  void main() {
    float p = clamp((uTime - aDelay) / 0.9, 0.0, 1.0);
    p = 1.0 - pow(1.0 - p, 3.0);
    vec3 pos = position;
    pos.z += (1.0 - p) * 0.4;
    float age = uTime - uPulse;
    float d = distance(pos.xy, uFocus);
    float w = exp(-pow((d - age * 0.9) * 10.0, 2.0)) * exp(-age * 1.6) * step(0.0, age);
    pos.z += w * 0.05;
    vA = p;
    vW = w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * (1.0 + w * 0.7);
  }`
const DOT_FRAG = `
  uniform vec3 uColor, uAccent;
  uniform float uOpacity;
  varying float vA, vW;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    gl_FragColor = vec4(mix(uColor, uAccent, min(vW * 1.4, 1.0)), uOpacity * vA);
    #include <colorspace_fragment>
  }`

// A tilted dot map of the Mediterranean, with arcs from Benghazi to each place.
export default function Scene({ labels, notes, active, onActive }) {
  const mount = useRef(null)
  const activeRef = useRef(active)
  activeRef.current = active
  // Set by the effect in reduced-motion mode, where there is no render loop
  const redrawRef = useRef(null)

  // Set by the effect: re-measures pin tag widths for edge flipping
  const measureRef = useRef(null)

  useEffect(() => {
    measureRef.current?.()
    redrawRef.current?.()
  }, [active, labels])

  useEffect(() => {
    const el = mount.current
    const canvasBox = el.querySelector('.map-canvas')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio, 2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(dpr)
    canvasBox.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
    const map = new THREE.Group()
    map.rotation.x = -0.62
    scene.add(map)

    // Land dots from the bitmask
    const bits = Uint8Array.from(atob(mask), (ch) => ch.charCodeAt(0))
    const pos = []
    for (let r = 0; r < grid.rows; r++)
      for (let c = 0; c < grid.cols; c++) {
        const i = r * grid.cols + c
        if (bits[i >> 3] & (1 << (i & 7))) {
          const v = toXY([grid.lon0 + c * grid.step, grid.lat0 + r * grid.step])
          pos.push(v.x, v.y, 0)
        }
      }
    const tex = dotTexture()
    const home = toXY(places[HOME])
    const delay = []
    for (let i = 0; i < pos.length; i += 3) {
      const d = Math.hypot(pos[i] - home.x, pos[i + 1] - home.y)
      // a little jitter keeps the wavefront from looking like a perfect circle
      const j = Math.sin(pos[i] * 91.7 + pos[i + 1] * 47.3) * 0.5 + 0.5
      delay.push(0.15 + d * 0.55 + j * 0.12)
    }
    const dGeo = new THREE.BufferGeometry()
    dGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    dGeo.setAttribute('aDelay', new THREE.Float32BufferAttribute(delay, 1))
    // --map-dot is already a muted tone per theme, so it is drawn nearly opaque
    const dMat = new THREE.ShaderMaterial({
      vertexShader: DOT_VERT,
      fragmentShader: DOT_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: reduce ? 100 : 0 },
        uSize: { value: 3 * dpr },
        uPulse: { value: -100 },
        uFocus: { value: new THREE.Vector2() },
        uOpacity: { value: 0.9 },
        uColor: { value: new THREE.Color(0x999999) },
        uAccent: { value: new THREE.Color(0xff6a1f) },
      },
    })
    map.add(new THREE.Points(dGeo, dMat))

    // Arcs from home
    const SEG = 60
    const arcs = Object.entries(places)
      .filter(([id]) => id !== HOME)
      .map(([id, ll]) => {
        const end = toXY(ll)
        const mid = home.clone().lerp(end, 0.5)
        mid.z = home.distanceTo(end) * 0.45
        const pts = new THREE.QuadraticBezierCurve3(home, mid, end).getPoints(SEG)
        const geo = new THREE.BufferGeometry().setFromPoints(pts)
        const mat = new THREE.LineBasicMaterial({ color: 0xff6a1f, transparent: true, opacity: ARC_REST })
        const line = new THREE.Line(geo, mat)
        geo.setDrawRange(0, reduce ? SEG + 1 : 0)
        map.add(line)
        return { id, pts, geo, mat }
      })

    // Place markers
    const mGeo = new THREE.BufferGeometry().setFromPoints(Object.values(places).map(toXY))
    const mMat = new THREE.PointsMaterial({
      color: 0xff6a1f,
      size: 7 * dpr,
      sizeAttenuation: false,
      map: tex,
      alphaTest: 0.5,
    })
    map.add(new THREE.Points(mGeo, mMat))

    // Home ring that pulses
    const rMat = new THREE.MeshBasicMaterial({ color: 0xff6a1f, transparent: true })
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.045, 40), rMat)
    ring.position.copy(home)
    map.add(ring)

    // A small light travelling along each arc, in ink so it reads against the accent line
    const tGeo = new THREE.BufferGeometry()
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(arcs.length * 3), 3))
    const tMat = new THREE.PointsMaterial({
      color: 0x1a1a1a,
      size: 4 * dpr,
      sizeAttenuation: false,
      map: tex,
      alphaTest: 0.5,
      transparent: true,
    })
    map.add(new THREE.Points(tGeo, tMat))

    const applyColors = () => {
      paint(dMat, '--map-dot')
      try {
        dMat.uniforms.uAccent.value.set(cssVar('--accent') || '#ff6a1f')
      } catch {}
      paint(mMat, '--accent')
      paint(rMat, '--accent')
      paint(tMat, '--ink')
      for (const a of arcs) paint(a.mat, '--accent')
    }
    applyColors()

    const labelEls = [...el.querySelectorAll('[data-place]')]
    const world = new THREE.Vector3()
    let w = 0
    let h = 0
    // Tag widths and page direction, read only when something changes (resize, place, language,
    // fonts), never per frame. The tag sits to the reading-end side of its pin; if it would not
    // fit there and the other side has more room, .flip moves it across.
    const GAP = 8 + 4
    let rtl = false
    const tagW = new Map()
    const measure = () => {
      rtl = document.documentElement.dir === 'rtl'
      for (const n of labelEls) tagW.set(n, n.firstElementChild?.offsetWidth || 0)
    }
    measureRef.current = measure
    measure()
    document.fonts?.ready.then(() => {
      if (measureRef.current === measure) measure()
    })
    const placeLabels = () => {
      for (const n of labelEls) {
        world.copy(toXY(places[n.dataset.place]))
        map.localToWorld(world).project(camera)
        const x = ((world.x + 1) / 2) * w
        n.style.transform = `translate(${x}px, ${((1 - world.y) / 2) * h}px)`
        const room = rtl ? x - GAP : w - x - GAP
        const other = rtl ? w - x - GAP : x - GAP
        const flip = tagW.get(n) > room && other > room
        if (flip !== n.classList.contains('flip')) n.classList.toggle('flip', flip)
      }
    }

    // Camera focus: current and default framing. Focus is a world-space offset; z scales distance.
    let baseZ = 4
    const focus = new THREE.Vector3(0, 0, 1)
    const goal = new THREE.Vector3()
    const applyCamera = () => {
      camera.position.set(focus.x, CAM_Y + focus.y, baseZ * focus.z)
      camera.lookAt(focus.x, LOOK_Y + focus.y, 0)
    }

    let lastAct = null
    const frame = (t, dt) => {
      const act = activeRef.current
      dMat.uniforms.uTime.value = reduce ? 100 : t
      if (act !== lastAct) {
        lastAct = act
        if (act && places[act] && !reduce) {
          const f = toXY(places[act])
          dMat.uniforms.uFocus.value.set(f.x, f.y)
          dMat.uniforms.uPulse.value = t
        }
      }
      // k = 1 means jump straight to the target (reduced motion, or a redraw)
      const k = reduce || dt == null ? 1 : 1 - Math.exp(-dt / TAU)

      // Ease the framing toward the active place, or back to the default
      if (act && places[act]) {
        world.copy(toXY(places[act]))
        map.localToWorld(world)
        goal.set(world.x * PAN, (world.y - LOOK_Y) * PAN, ZOOM_IN)
      } else goal.set(0, 0, 1)
      focus.lerp(goal, k)
      applyCamera()

      arcs.forEach((a, i) => {
        // Draw each arc in turn, then keep it
        const p = reduce ? 1 : Math.min(Math.max((t - 1.1 - i * 0.16) / 0.9, 0), 1)
        a.geo.setDrawRange(0, Math.floor(p * SEG) + 1)
        const target = !act || act === HOME ? ARC_REST : act === a.id ? ARC_ON : ARC_DIM
        a.mat.opacity += (target - a.mat.opacity) * k
        const s = Math.floor(((t * 0.35 + i * 0.37) % 1) * SEG)
        const q = p < 1 ? a.pts[0] : a.pts[s]
        tGeo.attributes.position.setXYZ(i, q.x, q.y, q.z)
      })
      tGeo.attributes.position.needsUpdate = true
      tMat.opacity += ((act || reduce ? 0 : 1) - tMat.opacity) * k
      tMat.visible = tMat.opacity > 0.02
      const s = 1 + ((t * 0.6) % 1) * 1.6
      ring.scale.setScalar(reduce ? 1.4 : s)
      rMat.opacity = reduce ? 0.6 : 1 - ((t * 0.6) % 1)
      if (tilt) {
        map.rotation.z += (mouse.x * 0.12 - map.rotation.z) * 0.04
        map.rotation.x += (-0.62 + mouse.y * 0.08 - map.rotation.x) * 0.04
      }
      renderer.render(scene, camera)
      placeLabels()
    }

    const resize = () => {
      const nw = canvasBox.clientWidth
      const nh = canvasBox.clientHeight
      if (!nw || !nh || (nw === w && nh === h)) return
      w = nw
      h = nh
      renderer.setSize(w, h, false)
      // Dots scale with the map so small screens stay airy
      const unit = Math.min(1, w / 640) * dpr
      dMat.uniforms.uSize.value = Math.max(1.4, 3 * unit)
      mMat.size = Math.max(5, 7 * unit)
      tMat.size = Math.max(3, 4 * unit)
      camera.aspect = w / h
      // Keep the whole map in view on narrow screens
      baseZ = Math.max(3.9, 5.2 / camera.aspect)
      applyCamera()
      camera.updateProjectionMatrix()
      measure()
      // setSize clears the canvas; without a loop, draw again here
      if (reduce) frame(10)
    }

    const mouse = { x: 0, y: 0 }
    // Some screens report touch even with a mouse attached: a real mouse move turns the tilt on.
    let tilt = !reduce && finePointer()
    const onMove = (e) => {
      if (!tilt && !reduce && e.pointerType === 'mouse') tilt = true
      mouse.x = e.clientX / window.innerWidth - 0.5
      mouse.y = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    // Theme: the toggle fires 'themechange'; the OS scheme can also change under us
    const onTheme = () => {
      applyColors()
      if (reduce && w) frame(10)
    }
    window.addEventListener('themechange', onTheme)
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    scheme.addEventListener?.('change', onTheme)

    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(el)

    // Resize on any change to the canvas box, not only window resizes.
    // ResizeObserver also fires once on observe, which does the first size.
    const ro = new ResizeObserver(resize)
    ro.observe(canvasBox)

    // Animation time only moves on frames that are drawn, so the arcs
    // draw in when the map is first seen, not in a hidden tab.
    let raf
    let time = 0
    let last = 0
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
      last = now
      if (!visible || document.hidden || !w) return
      time += dt
      frame(time, dt)
    }
    if (reduce)
      redrawRef.current = () => {
        if (w) frame(10)
      }
    else raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      redrawRef.current = null
      measureRef.current = null
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('themechange', onTheme)
      scheme.removeEventListener?.('change', onTheme)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      tex.dispose()
      renderer.dispose()
      canvasBox.removeChild(renderer.domElement)
    }
  }, [])

  // Hovering a pin zooms the camera, which moves the pin out from under the cursor.
  // So a pin only sets the place; it is cleared when the pointer leaves the whole map,
  // and only if the map (not a Work/Experience row) set it.
  const fromMap = useRef(false)
  const pick = (id) => {
    fromMap.current = true
    onActive(id)
  }
  const release = () => {
    if (fromMap.current) {
      fromMap.current = false
      onActive(null)
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: pointer-only cleanup; keyboard users get the same release on blur
    <div ref={mount} className="map" onMouseLeave={release}>
      <div className="map-canvas" />
      {Object.keys(places).map((id) => (
        <span
          key={id}
          data-place={id}
          style={{ '--n': Object.keys(places).indexOf(id) }}
          className={`pin${id === HOME ? ' home' : ''}${active === id ? ' on' : ''}`}
        >
          <b
            className="pin-tag"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: each pin is focusable so keyboard users can read its note
            tabIndex={0}
            role="img"
            aria-label={`${labels[id]}: ${notes[id]}`}
            onMouseEnter={() => pick(id)}
            onFocus={() => pick(id)}
            onBlur={release}
          >
            <span className="pin-name">{labels[id]}</span>
            <small>{notes[id]}</small>
          </b>
        </span>
      ))}
    </div>
  )
}
