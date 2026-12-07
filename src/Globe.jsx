import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { HOME, places } from './components/Hero'
import { cssVar } from './theme'
import { world, worldMask } from './world'

// A dotted Earth that turns to face Benghazi when it comes into view. Drag to spin it;
// let go and a spring brings it back home. It stops drawing once it has settled.
const RAD = Math.PI / 180
const sphere = ([lon, lat], r = 1) =>
  new THREE.Vector3(
    Math.cos(lat * RAD) * Math.sin(lon * RAD) * r,
    Math.sin(lat * RAD) * r,
    Math.cos(lat * RAD) * Math.cos(lon * RAD) * r,
  )

const VERT = `
  attribute float aDelay;
  uniform float uTime, uSize;
  varying float vA;
  void main() {
    float p = clamp((uTime - aDelay) / 0.7, 0.0, 1.0);
    p = 1.0 - pow(1.0 - p, 3.0);
    vec3 n = normalize(normalMatrix * position);
    float facing = n.z;
    vec3 pos = position * (1.0 + (1.0 - p) * 0.12);
    vA = p * mix(0.1, 1.0, smoothstep(-0.15, 0.55, facing));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * mix(0.55, 1.0, max(facing, 0.0));
  }`
const FRAG = `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    gl_FragColor = vec4(uColor, vA);
    #include <colorspace_fragment>
  }`

const colorOf = (name, fallback) => {
  const v = cssVar(name)
  return v ? (v.length === 9 ? v.slice(0, 7) : v) : fallback
}

// Spring for the return to home: slightly under-damped so it settles with a small overshoot.
const K = 22
const C = 2 * Math.sqrt(K) * 0.82
const START_YAW = -1.9

export default function Globe() {
  const mount = useRef(null)

  useEffect(() => {
    const el = mount.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio, 2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(dpr)
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20)
    camera.position.set(0, 0, 1.12 / Math.sin(15 * RAD))
    camera.lookAt(0, 0, 0)

    // tilt (outer) brings Benghazi's latitude near the centre; spin (inner) brings its longitude round
    const [homeLon, homeLat] = places[HOME]
    const tilt = new THREE.Group()
    const spin = new THREE.Group()
    tilt.add(spin)
    scene.add(tilt)
    const baseTilt = (homeLat - 14) * RAD
    const baseSpin = -homeLon * RAD

    // Land dots on a Fibonacci sphere, kept where the world mask says land
    const bits = Uint8Array.from(atob(worldMask), (ch) => ch.charCodeAt(0))
    const homeV = sphere(places[HOME])
    const pos = []
    const delay = []
    const N = 9000
    const GOLD = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N
      const lat = Math.asin(y) / RAD
      const lon = (((((i * GOLD) / RAD) % 360) + 360) % 360) - 180
      const r = Math.min(world.rows - 1, Math.floor((lat + 90) / world.step))
      const c = Math.min(world.cols - 1, Math.floor((lon + 180) / world.step))
      const k = r * world.cols + c
      if (!(bits[k >> 3] & (1 << (k & 7)))) continue
      const v = sphere([lon, lat])
      pos.push(v.x, v.y, v.z)
      // dots nearest home appear first
      delay.push(0.1 + (1 - v.dot(homeV)) * 0.55)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setAttribute('aDelay', new THREE.Float32BufferAttribute(delay, 1))
    const dMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: reduce ? 100 : 0 },
        uSize: { value: 2.4 * dpr },
        uColor: { value: new THREE.Color(0x999999) },
      },
    })
    spin.add(new THREE.Points(geo, dMat))

    // Arcs from home to each place, lifted off the surface
    const SEG = 40
    const arcMat = new THREE.LineBasicMaterial({ color: 0xff6a1f, transparent: true, opacity: 0.95 })
    const arcs = Object.entries(places)
      .filter(([id]) => id !== HOME)
      .map(([, ll]) => {
        const b = sphere(ll)
        const ang = homeV.angleTo(b)
        const pts = []
        for (let s = 0; s <= SEG; s++) {
          const t = s / SEG
          const q = new THREE.Vector3().copy(homeV).lerp(b, t).normalize()
          pts.push(q.multiplyScalar(1 + Math.sin(Math.PI * t) * ang * 0.35))
        }
        const g = new THREE.BufferGeometry().setFromPoints(pts)
        g.setDrawRange(0, reduce ? SEG + 1 : 0)
        spin.add(new THREE.Line(g, arcMat))
        return g
      })

    // Place markers, home a little larger
    const dot = (() => {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 32
      const g = cv.getContext('2d')
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(16, 16, 14, 0, Math.PI * 2)
      g.fill()
      return new THREE.CanvasTexture(cv)
    })()
    const mMat = new THREE.PointsMaterial({
      color: 0xff6a1f,
      size: 4 * dpr,
      sizeAttenuation: false,
      map: dot,
      alphaTest: 0.5,
    })
    const mGeo = new THREE.BufferGeometry().setFromPoints(
      Object.entries(places)
        .filter(([id]) => id !== HOME)
        .map(([, ll]) => sphere(ll, 1.002)),
    )
    spin.add(new THREE.Points(mGeo, mMat))
    const hMat = new THREE.PointsMaterial({
      color: 0xff6a1f,
      size: 8 * dpr,
      sizeAttenuation: false,
      map: dot,
      alphaTest: 0.5,
    })
    spin.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints([sphere(places[HOME], 1.004)]), hMat))

    // Silhouette: a hairline circle that stays facing the camera. Under perspective the sphere's
    // visible edge sits nearer the camera than z=0, so a radius-1 circle at z=0 draws inside it and
    // edge dots poke out. Scale it to the true silhouette: d / sqrt(d² - 1).
    const camD = camera.position.z
    const outline = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 129 }, (_, i) => {
          const a = (i / 128) * Math.PI * 2
          return new THREE.Vector3(Math.cos(a), Math.sin(a), 0)
        }),
      ),
      new THREE.LineBasicMaterial({ color: 0x999999, transparent: true, opacity: 0.35 }),
    )
    outline.scale.setScalar(camD / Math.sqrt(camD * camD - 1))
    scene.add(outline)

    const applyColors = () => {
      dMat.uniforms.uColor.value.set(colorOf('--muted', '#888888'))
      const accent = colorOf('--accent', '#ff6a1f')
      arcMat.color.set(accent)
      mMat.color.set(accent)
      hMat.color.set(accent)
      outline.material.color.set(colorOf('--rule-strong', '#888888'))
    }
    applyColors()

    // Motion state
    let yaw = reduce ? 0 : START_YAW
    let yawV = 0
    let pitch = 0
    let pitchV = 0
    let time = reduce ? 100 : 0
    let dragging = false
    const place = () => {
      spin.rotation.y = baseSpin + yaw
      tilt.rotation.x = baseTilt + pitch
    }
    const draw = () => {
      place()
      renderer.render(scene, camera)
    }

    let size = 0
    const resize = () => {
      const s = el.clientWidth
      if (!s || s === size) return
      size = s
      renderer.setSize(s, s, false)
      dMat.uniforms.uSize.value = Math.max(1.6, 2.4 * Math.min(1, s / 420)) * dpr
      draw()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    // Drag: horizontal spins, vertical tips a little. Touch keeps vertical page scroll (touch-action: pan-y).
    let lastX = 0
    let lastY = 0
    let lastT = 0
    const down = (e) => {
      dragging = true
      el.setPointerCapture(e.pointerId)
      lastX = e.clientX
      lastY = e.clientY
      lastT = performance.now()
      yawV = pitchV = 0
      el.classList.add('is-dragging')
      wake()
    }
    const move = (e) => {
      if (!dragging) return
      const now = performance.now()
      const dt = Math.max((now - lastT) / 1000, 1 / 240)
      const dx = (e.clientX - lastX) * (3 / size)
      const dy = (e.clientY - lastY) * (3 / size)
      yaw += dx
      pitch = Math.max(-0.6, Math.min(0.6, pitch + dy))
      // smoothed release velocity
      yawV = yawV * 0.6 + (dx / dt) * 0.4
      pitchV = pitchV * 0.6 + (dy / dt) * 0.4
      lastX = e.clientX
      lastY = e.clientY
      lastT = now
      if (reduce) draw()
    }
    const up = () => {
      if (!dragging) return
      dragging = false
      el.classList.remove('is-dragging')
      if (reduce) {
        yawV = pitchV = 0
        return
      }
      wake()
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)

    const onTheme = () => {
      applyColors()
      draw()
    }
    window.addEventListener('themechange', onTheme)
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    scheme.addEventListener?.('change', onTheme)

    // The loop only runs while something is moving and the globe is on screen.
    const ARCS_END = 1.9 + (arcs.length - 1) * 0.12
    let visible = false
    let raf = 0
    let last = 0
    const settled = () =>
      !dragging &&
      time > ARCS_END &&
      Math.abs(yaw) < 1e-4 &&
      Math.abs(yawV) < 1e-4 &&
      Math.abs(pitch) < 1e-4 &&
      Math.abs(pitchV) < 1e-4
    const step = (now) => {
      raf = 0
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 0
      last = now
      if (!visible || document.hidden) {
        last = 0
        return
      }
      time += dt
      dMat.uniforms.uTime.value = time
      arcs.forEach((g, i) => {
        const p = Math.min(Math.max((time - 1.2 - i * 0.12) / 0.7, 0), 1)
        g.setDrawRange(0, Math.floor(p * SEG) + 1)
      })
      if (!dragging) {
        yawV += (-K * yaw - C * yawV) * dt
        yaw += yawV * dt
        pitchV += (-K * pitch - C * pitchV) * dt
        pitch += pitchV * dt
      }
      draw()
      if (settled()) {
        yaw = pitch = yawV = pitchV = 0
        draw()
        last = 0
        return
      }
      raf = requestAnimationFrame(step)
    }
    const wake = () => {
      if (!reduce && !raf) raf = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    const onVis = () => {
      if (!document.hidden) wake()
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      window.removeEventListener('themechange', onTheme)
      scheme.removeEventListener?.('change', onTheme)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      dot.dispose()
      renderer.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mount} className="globe" aria-hidden="true" />
}
