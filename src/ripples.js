// Ripples: a water surface over the page's colour (water.js).
//
// A small height field (one cell per CELL px) runs the wave equation on the GPU. The pointer drops a
// wake into it along its path, so the waves spread out behind it, cross and fade, like a finger drawn
// through a pond. The colour canvas is then drawn through that surface: bent where it slopes (the
// colour under it shifts, as through moving water) and lit or shaded by the slope, so the waves show on
// bare water as well as on the colour. The light under the pointer is drawn here too, on top.
//
// Needs WebGL2 with renderable half-float textures; createRipples returns null without them, and the
// colour is then drawn straight onto the page (water.js) without waves.

const CELL = 4 // px per cell of the surface
const DAMPING = 0.975 // per step: waves die out in about 2.5 seconds
const HZ = 60 // simulation steps per second, whatever the screen's refresh rate
const REFRACT = 8 // px the colour is bent where the surface is steepest
const QUIET = 4 * HZ // steps after the last drop before the surface counts as flat

const VERT = `#version 300 es
in vec2 p;
out vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`

// One step of the wave equation: each cell is pulled toward the average of its neighbours.
const UPDATE = `#version 300 es
precision highp float;
uniform sampler2D state;
uniform vec2 texel;
uniform float damping;
in vec2 uv;
out vec4 o;
void main() {
  vec4 s = texture(state, uv);
  float avg = (texture(state, uv - vec2(texel.x, 0.0)).r + texture(state, uv + vec2(texel.x, 0.0)).r
    + texture(state, uv - vec2(0.0, texel.y)).r + texture(state, uv + vec2(0.0, texel.y)).r) * 0.25;
  s.g += (avg - s.r) * 2.0;
  s.g *= damping;
  s.r += s.g;
  o = s;
}`

// A drop along a segment (the pointer's path this frame), in cells: a smooth rounded ridge.
const DROP = `#version 300 es
precision highp float;
uniform sampler2D state;
uniform vec2 texel;
uniform vec2 a;
uniform vec2 b;
uniform float radius;
uniform float strength;
in vec2 uv;
out vec4 o;
void main() {
  vec4 s = texture(state, uv);
  vec2 q = gl_FragCoord.xy;
  vec2 ab = b - a;
  float t = clamp(dot(q - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
  float k = max(0.0, 1.0 - distance(q, a + ab * t) / radius);
  s.r += (0.5 - cos(k * 3.14159265) * 0.5) * strength;
  o = s;
}`

// The page's colour seen through the surface, then the light and shade of the waves, then the spot.
// Everything is premultiplied alpha.
const RENDER = `#version 300 es
precision highp float;
uniform sampler2D state;
uniform sampler2D color;
uniform vec2 texel;
uniform vec2 pixel;
uniform float refract;
uniform float light;
uniform float shade;
uniform vec2 spot;
uniform float spotR;
uniform vec4 spotC;
in vec2 uv;
out vec4 o;
void main() {
  vec2 slope = vec2(
    texture(state, uv + vec2(texel.x, 0.0)).r - texture(state, uv - vec2(texel.x, 0.0)).r,
    texture(state, uv + vec2(0.0, texel.y)).r - texture(state, uv - vec2(0.0, texel.y)).r);
  vec4 c = texture(color, uv - slope * refract * pixel);
  // light from the top left: slopes facing it brighten, slopes facing away darken
  float l = dot(-slope, vec2(-0.6, 0.8));
  float hi = clamp(l * light, 0.0, 0.6);
  float sh = clamp(-l * shade, 0.0, 0.6);
  c = c * (1.0 - hi) + vec4(vec3(hi), hi);
  c = c * (1.0 - sh) + vec4(0.0, 0.0, 0.0, sh);
  float sa = spotC.a * max(0.0, 1.0 - distance(gl_FragCoord.xy, spot) / spotR);
  o = c * (1.0 - sa) + vec4(spotC.rgb * sa, sa);
}`

function supported() {
  const gl = document.createElement('canvas').getContext('webgl2')
  const ok = !!gl && !!gl.getExtension('EXT_color_buffer_float')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return ok
}

export function createRipples(canvas) {
  if (!supported()) return null
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
  if (!gl) return null

  let w = 0
  let h = 0
  let sw = 0
  let sh = 0
  let progs = null
  let quad = null
  let states = []
  let fbos = []
  let cur = 0
  let colorTex = null
  let quiet = 0 // steps left until the surface is flat
  let acc = 0 // time not yet simulated, in steps
  let last = 0
  let lost = false

  function compile(type, src) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }

  function program(frag) {
    const p = gl.createProgram()
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag))
    gl.bindAttribLocation(p, 0, 'p')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    const u = {}
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i).name
      u[name] = gl.getUniformLocation(p, name)
    }
    return { p, u }
  }

  function texture(filter) {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  }

  function init() {
    gl.getExtension('EXT_color_buffer_float')
    progs = { update: program(UPDATE), drop: program(DROP), render: program(RENDER) }
    quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    colorTex = texture(gl.LINEAR)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    states = []
    fbos = []
    if (w) resize(w, h)
  }

  function resize(width, height) {
    w = width
    h = height
    canvas.width = w
    canvas.height = h
    sw = Math.max(2, Math.ceil(w / CELL))
    sh = Math.max(2, Math.ceil(h / CELL))
    for (const t of states) gl.deleteTexture(t)
    for (const f of fbos) gl.deleteFramebuffer(f)
    states = []
    fbos = []
    for (let i = 0; i < 2; i++) {
      const t = texture(gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, sw, sh, 0, gl.RGBA, gl.HALF_FLOAT, null)
      const f = gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER, f)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      states.push(t)
      fbos.push(f)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    cur = 0
    quiet = 0
  }

  // Runs a program over the whole surface, from the current state into the other one.
  function pass(prog, set) {
    // biome-ignore lint/correctness/useHookAtTopLevel: WebGL useProgram, not a React hook
    gl.useProgram(prog.p)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbos[1 - cur])
    gl.viewport(0, 0, sw, sh)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, states[cur])
    gl.uniform1i(prog.u.state, 0)
    gl.uniform2f(prog.u.texel, 1 / sw, 1 / sh)
    set(prog.u)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    cur = 1 - cur
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    lost = true
  })
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false
    init()
  })

  try {
    init()
  } catch {
    return null
  }

  return {
    resize,

    // A wake from (x0, y0) to (x1, y1), in CSS px from the top left. radius in px.
    drop(x0, y0, x1, y1, radius, strength) {
      if (lost || !states.length) return
      pass(progs.drop, (u) => {
        gl.uniform2f(u.a, x0 / CELL, (h - y0) / CELL)
        gl.uniform2f(u.b, x1 / CELL, (h - y1) / CELL)
        gl.uniform1f(u.radius, Math.max(1, radius / CELL))
        gl.uniform1f(u.strength, strength)
      })
      quiet = QUIET
    },

    // Moves the waves on by the time since the last call, in fixed steps (at most 4 per frame).
    advance(now) {
      if (lost || !states.length) return
      if (!last || now - last > 250) last = now - 1000 / HZ
      acc += ((now - last) * HZ) / 1000
      last = now
      let n = Math.min(4, Math.floor(acc))
      acc -= Math.floor(acc)
      while (n-- > 0 && quiet > 0) {
        pass(progs.update, (u) => gl.uniform1f(u.damping, DAMPING))
        quiet--
      }
    },

    // True while waves are still moving (the caller keeps the frame loop running).
    get busy() {
      return quiet > 0
    },

    // Draws the colour canvas through the surface. upload: the colour canvas changed since last time.
    // look: { light, shade } strength of the waves' light and shade; spot: { x, y, r, rgb, a }.
    render(source, upload, look, spot) {
      if (lost || !states.length) return
      if (!quiet) last = 0
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, colorTex)
      if (upload) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      const { p, u } = progs.render
      // biome-ignore lint/correctness/useHookAtTopLevel: WebGL useProgram, not a React hook
      gl.useProgram(p)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, w, h)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, states[cur])
      gl.uniform1i(u.state, 0)
      gl.uniform1i(u.color, 1)
      gl.uniform2f(u.texel, 1 / sw, 1 / sh)
      gl.uniform2f(u.pixel, 1 / w, 1 / h)
      gl.uniform1f(u.refract, REFRACT)
      gl.uniform1f(u.light, look.light)
      gl.uniform1f(u.shade, look.shade)
      gl.uniform2f(u.spot, spot.x, h - spot.y)
      gl.uniform1f(u.spotR, spot.r)
      gl.uniform4f(u.spotC, spot.rgb[0] / 255, spot.rgb[1] / 255, spot.rgb[2] / 255, spot.a)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
  }
}
