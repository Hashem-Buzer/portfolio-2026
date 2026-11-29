import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { grid, mask } from './map'

// Places Hashem has worked with, as [lon, lat].
export const places = {
  benghazi: [20.07, 32.12],
  tripoli: [13.19, 32.89],
  malta: [14.51, 35.9],
  italy: [12.5, 41.9],
  tunisia: [10.18, 36.8],
  egypt: [31.24, 30.04],
  turkey: [28.98, 41.01],
}
const HOME = 'benghazi'
const K = 0.1
const COS = Math.cos((35 * Math.PI) / 180)
const toXY = ([lon, lat]) => new THREE.Vector3((lon - 20) * COS * K, (lat - 35) * K, 0)

const NAVY = 0x1f3a5f
const TEAL = 0x2e86ab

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

// A tilted dot map of the Mediterranean, with arcs from Benghazi to each place.
export default function Scene({ labels, notes, active, onActive }) {
  const mount = useRef(null)
  const activeRef = useRef(active)
  activeRef.current = active
  // Set by the effect in reduced-motion mode, where there is no render loop
  const redrawRef = useRef(null)

  useEffect(() => { redrawRef.current?.() }, [active])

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
    const dGeo = new THREE.BufferGeometry()
    dGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    const dMat = new THREE.PointsMaterial({
      color: NAVY, size: 3 * dpr, sizeAttenuation: false,
      map: tex, transparent: true, opacity: 0.38, depthWrite: false,
    })
    map.add(new THREE.Points(dGeo, dMat))

    // Arcs from home
    const home = toXY(places[HOME])
    const SEG = 60
    const arcs = Object.entries(places)
      .filter(([id]) => id !== HOME)
      .map(([id, ll]) => {
        const end = toXY(ll)
        const mid = home.clone().lerp(end, 0.5)
        mid.z = home.distanceTo(end) * 0.45
        const pts = new THREE.QuadraticBezierCurve3(home, mid, end).getPoints(SEG)
        const geo = new THREE.BufferGeometry().setFromPoints(pts)
        const mat = new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: 0.85 })
        const line = new THREE.Line(geo, mat)
        geo.setDrawRange(0, reduce ? SEG + 1 : 0)
        map.add(line)
        return { id, pts, geo, mat }
      })

    // Place markers
    const mGeo = new THREE.BufferGeometry().setFromPoints(Object.values(places).map(toXY))
    const mMat = new THREE.PointsMaterial({ color: TEAL, size: 7 * dpr, sizeAttenuation: false, map: tex, alphaTest: 0.5 })
    map.add(new THREE.Points(mGeo, mMat))

    // Home ring that pulses
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.035, 0.045, 40),
      new THREE.MeshBasicMaterial({ color: NAVY, transparent: true })
    )
    ring.position.copy(home)
    map.add(ring)

    // A small light travelling along each arc
    const tGeo = new THREE.BufferGeometry()
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(arcs.length * 3), 3))
    const tMat = new THREE.PointsMaterial({ color: NAVY, size: 4 * dpr, sizeAttenuation: false, map: tex, alphaTest: 0.5 })
    map.add(new THREE.Points(tGeo, tMat))

    const labelEls = [...el.querySelectorAll('[data-place]')]
    const world = new THREE.Vector3()
    let w = 0, h = 0
    const placeLabels = () => {
      for (const n of labelEls) {
        world.copy(toXY(places[n.dataset.place]))
        map.localToWorld(world).project(camera)
        n.style.transform = `translate(${((world.x + 1) / 2) * w}px, ${((1 - world.y) / 2) * h}px)`
      }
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
      dMat.size = Math.max(1.4, 3 * unit)
      mMat.size = Math.max(5, 7 * unit)
      tMat.size = Math.max(3, 4 * unit)
      camera.aspect = w / h
      // Keep the whole map in view on narrow screens
      camera.position.set(0, -0.1, Math.max(3.9, 5.2 / camera.aspect))
      camera.lookAt(0, 0.05, 0)
      camera.updateProjectionMatrix()
      // setSize clears the canvas; without a loop, draw again here
      if (reduce) frame(10)
    }

    const mouse = { x: 0, y: 0 }
    const onMove = (e) => {
      mouse.x = e.clientX / window.innerWidth - 0.5
      mouse.y = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)

    const frame = (t) => {
      const act = activeRef.current
      arcs.forEach((a, i) => {
        // Draw each arc in turn, then keep it
        const p = reduce ? 1 : Math.min(Math.max((t - 0.4 - i * 0.18) / 0.9, 0), 1)
        a.geo.setDrawRange(0, Math.floor(p * SEG) + 1)
        const target = !act || act === a.id ? 0.85 : 0.12
        a.mat.opacity = reduce ? target : a.mat.opacity + (target - a.mat.opacity) * 0.12
        const k = Math.floor(((t * 0.35 + i * 0.37) % 1) * SEG)
        const q = p < 1 ? a.pts[0] : a.pts[k]
        tGeo.attributes.position.setXYZ(i, q.x, q.y, q.z)
      })
      tGeo.attributes.position.needsUpdate = true
      tMat.opacity = act ? 0 : 1
      const s = 1 + ((t * 0.6) % 1) * 1.6
      ring.scale.setScalar(s)
      ring.material.opacity = 1 - ((t * 0.6) % 1)
      map.rotation.z += (mouse.x * 0.12 - map.rotation.z) * 0.04
      map.rotation.x += (-0.62 + mouse.y * 0.08 - map.rotation.x) * 0.04
      renderer.render(scene, camera)
      placeLabels()
    }

    // Resize on any change to the canvas box, not only window resizes.
    // ResizeObserver also fires once on observe, which does the first size.
    const ro = new ResizeObserver(resize)
    ro.observe(canvasBox)

    // Animation time only moves on frames that are drawn, so the arcs
    // draw in when the map is first seen, not in a hidden tab.
    let raf, time = 0, last = 0
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
      last = now
      if (!visible || document.hidden || !w) return
      time += dt
      frame(time)
    }
    if (reduce) redrawRef.current = () => { if (w) frame(10) }
    else raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      redrawRef.current = null
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
      tex.dispose()
      renderer.dispose()
      canvasBox.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div ref={mount} className="map">
      <div className="map-canvas" />
      {Object.keys(places).map((id) => (
        <span key={id} data-place={id} className={`pin${id === HOME ? ' home' : ''}${active === id ? ' on' : ''}`}>
          <b
            tabIndex={0}
            role="img"
            aria-label={`${labels[id]}: ${notes[id]}`}
            onMouseEnter={() => onActive(id)}
            onMouseLeave={() => onActive(null)}
            onFocus={() => onActive(id)}
            onBlur={() => onActive(null)}
          >
            {labels[id]}
            <small>{notes[id]}</small>
          </b>
        </span>
      ))}
    </div>
  )
}
