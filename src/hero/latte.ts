/**
 * The home page's cup: a top-down espresso surface with the PRESSO mark poured on it in milk.
 * A small stable-fluids solver (WebGL2): the pointer stirs the coffee, pressing pours more milk,
 * and the milk (dye) swirls, marbles and slowly turns the cup into a latte.
 */

const INJECT_SECONDS = 1.6
/** how hard a degree of tilt pushes the milk */
const TILT = 2.4
/** how fast the milk settles back into the mark, per second, once the cup is left alone */
const HEAL = 0.55

const VS = `#version 300 es
precision highp float;
in vec2 aPos;
uniform vec2 texel;
out vec2 vUv, vL, vR, vT, vB;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(texel.x, 0.0);
  vR = vUv + vec2(texel.x, 0.0);
  vT = vUv + vec2(0.0, texel.y);
  vB = vUv - vec2(0.0, texel.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const head = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB;
out vec4 o;
`

const FS = {
  splat: `${head}
uniform sampler2D uTarget;
uniform float aspect, radius;
uniform vec3 color;
uniform vec2 point;
void main() {
  vec2 p = vUv - point;
  p.x *= aspect;
  vec3 s = exp(-dot(p, p) / radius) * color;
  o = vec4(texture(uTarget, vUv).xyz + s, 1.0);
}`,
  advect: `${head}
uniform sampler2D uVelocity, uSource;
uniform vec2 simTexel;
uniform float dt, dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * simTexel;
  o = texture(uSource, coord) / (1.0 + dissipation * dt);
}`,
  divergence: `${head}
uniform sampler2D uVelocity;
void main() {
  vec2 C = texture(uVelocity, vUv).xy;
  float L = texture(uVelocity, vL).x, R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y, B = texture(uVelocity, vB).y;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  curl: `${head}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y, R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x, B = texture(uVelocity, vB).x;
  o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity: `${head}
uniform sampler2D uVelocity, uCurl;
uniform float curl, dt;
void main() {
  float L = texture(uCurl, vL).x, R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x, B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  f /= length(f) + 0.0001;
  f *= curl * C;
  f.y *= -1.0;
  vec2 v = texture(uVelocity, vUv).xy + f * dt;
  o = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`,
  pressure: `${head}
uniform sampler2D uPressure, uDivergence;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4((L + R + B + T - texture(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `${head}
uniform sampler2D uPressure, uVelocity;
uniform vec4 wall; // the cup's inside: centre (uv), radius (in heights), aspect. radius 0: no cup
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  vec2 v = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  if (wall.z > 0.0) v *= 1.0 - smoothstep(wall.z * 0.96, wall.z, length((vUv - wall.xy) * vec2(wall.w, 1.0)));
  o = vec4(v, 0.0, 1.0);
}`,
  // milk is heavier than crema: tilt the phone and it slides downhill
  tilt: `${head}
uniform sampler2D uVelocity, uDye;
uniform vec2 g;
uniform float dt;
void main() {
  vec2 v = texture(uVelocity, vUv).xy + g * clamp(texture(uDye, vUv).r, 0.0, 1.0) * dt;
  o = vec4(v, 0.0, 1.0);
}`,
  // left alone, the milk settles back into the mark
  heal: `${head}
uniform sampler2D uTarget, uLogo;
uniform vec4 rect;
uniform float k;
void main() {
  vec2 lp = (vUv - rect.xy) / rect.zw;
  float a = 0.0;
  if (lp.x >= 0.0 && lp.x <= 1.0 && lp.y >= 0.0 && lp.y <= 1.0) a = texture(uLogo, vec2(lp.x, 1.0 - lp.y)).a;
  o = vec4(mix(texture(uTarget, vUv).r, a, k), 0.0, 0.0, 1.0);
}`,
  scale: `${head}
uniform sampler2D uTarget;
uniform float value;
void main() { o = value * texture(uTarget, vUv); }`,
  logo: `${head}
uniform sampler2D uTarget, uLogo;
uniform vec4 rect;
uniform float amount;
void main() {
  vec2 lp = (vUv - rect.xy) / rect.zw;
  float a = 0.0;
  if (lp.x >= 0.0 && lp.x <= 1.0 && lp.y >= 0.0 && lp.y <= 1.0) a = texture(uLogo, vec2(lp.x, 1.0 - lp.y)).a;
  o = vec4(texture(uTarget, vUv).r + a * amount, 0.0, 0.0, 1.0);
}`,
  display: `${head}
uniform sampler2D uDye;
uniform vec2 dyeTexel, res;
uniform float time;
uniform vec3 cup; // centre and rim radius, in drawing-buffer px. radius 0: the coffee fills the screen

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; }
  return s;
}

// crema -> latte -> milk
vec3 ramp(float d, vec3 base) {
  d = clamp(d, 0.0, 1.0);
  vec3 c = base;
  c = mix(c, vec3(0.62, 0.40, 0.22), smoothstep(0.06, 0.45, d));
  c = mix(c, vec3(0.85, 0.70, 0.52), smoothstep(0.4, 0.76, d));
  c = mix(c, vec3(0.975, 0.945, 0.885), smoothstep(0.7, 1.0, d));
  return c;
}

// a stoneware cup and saucer seen from above, on a dark table. light from the top left.
const float LIQ = 0.86;   // the coffee's edge, as a share of the rim radius
vec3 inCup(vec3 coffee) {
  vec2 p = gl_FragCoord.xy - cup.xy;
  float R = cup.z;
  float s = length(p) / R;
  float aa = 1.5 / R;
  vec2 dir = p / max(length(p), 1e-3);
  float lit = dot(dir, normalize(vec2(-0.6, 0.8)));   // +1 on the side facing the light

  // the table: the page's espresso dark, with the saucer's shadow falling down and right
  vec3 col = vec3(0.07, 0.03, 0.018) * (0.9 + 0.2 * noise(gl_FragCoord.xy / R * vec2(1.5, 24.0)));
  col *= 1.0 - 0.6 * smoothstep(1.66, 1.36, length(p / R - vec2(0.07, -0.1)));

  // stoneware: warm white, a few iron specks
  vec3 clay = vec3(0.92, 0.875, 0.8);
  vec2 sc = p / (R * 0.03);
  vec2 cell = floor(sc);
  vec2 spot = cell + 0.2 + 0.6 * vec2(hash(cell), hash(cell + 7.1));
  float speck = step(0.8, hash(cell + 3.3)) * smoothstep(0.09, 0.04, length(sc - spot));
  clay *= 1.0 - 0.3 * speck;
  clay *= 0.97 + 0.06 * noise(p / R * 30.0);

  // the saucer: a flat well, a slope rising outward, a rounded lip
  float well = 1.0 - smoothstep(1.1, 1.18, s);
  float slope = smoothstep(1.1, 1.18, s) * (1.0 - smoothstep(1.34, 1.38, s));
  float lip = smoothstep(1.34, 1.38, s);
  float sauc = 0.78 * well + (0.8 - 0.16 * lit) * slope + (0.86 + 0.16 * lit) * lip;
  sauc += 0.35 * pow(max(lit, 0.0), 6.0) * exp(-pow((s - 1.4) / 0.012, 2.0));
  // the cup's own shadow on the saucer
  sauc *= 1.0 - 0.5 * smoothstep(1.2, 0.98, length(p / R - vec2(0.05, -0.075)));
  col = mix(col, clay * sauc, 1.0 - smoothstep(1.44 - aa, 1.44 + aa, s));
  col *= 1.0 - 0.25 * exp(-pow((s - 1.44) / 0.01, 2.0));

  // the cup: inner wall, then the rounded rim
  float wallShade = 0.72 - 0.26 * lit;
  float rimShade = 0.93 + 0.1 * lit;
  float cupShade = mix(wallShade, rimShade, smoothstep(0.9, 0.935, s));
  cupShade *= 1.0 - 0.3 * smoothstep(0.975, 1.0, s);
  cupShade += 0.4 * pow(max(lit, 0.0), 8.0) * exp(-pow((s - 0.958) / 0.011, 2.0));
  col = mix(col, clay * cupShade, 1.0 - smoothstep(1.0 - aa, 1.0 + aa, s));

  // the coffee: darker crema where it climbs the wall, the wall's shadow on the lit side,
  // and a bright meniscus on the far side
  float e = smoothstep(LIQ - 0.2, LIQ, s);
  coffee *= 1.0 - 0.38 * e * e;
  coffee *= 1.0 - 0.4 * smoothstep(LIQ - 0.09, LIQ, s) * max(lit, 0.0);
  coffee += vec3(1.0, 0.93, 0.82) * 0.22 * pow(max(-lit, 0.0), 2.0) * exp(-pow((s - LIQ + 0.006) / 0.005, 2.0));
  vec2 win = p / R - vec2(-0.32, 0.42);
  coffee += vec3(1.0, 0.95, 0.88) * 0.05 * exp(-dot(win * vec2(1.0, 2.6), win * vec2(1.0, 2.6)) * 6.0);
  return mix(col, coffee, 1.0 - smoothstep(LIQ - aa, LIQ + aa, s));
}

void main() {
  float d = texture(uDye, vUv).r;
  float dl = texture(uDye, vUv - vec2(dyeTexel.x, 0.0)).r;
  float dr = texture(uDye, vUv + vec2(dyeTexel.x, 0.0)).r;
  float dt = texture(uDye, vUv + vec2(0.0, dyeTexel.y)).r;
  float db = texture(uDye, vUv - vec2(0.0, dyeTexel.y)).r;

  vec2 asp = vec2(res.x / res.y, 1.0);
  vec2 q = vUv * asp;

  // crema: golden-brown, with the slow tiger-striped mottle of a fresh shot
  float m = fbm(q * 4.5 + vec2(time * 0.012, -time * 0.008));
  vec2 sq = mat2(0.8, -0.6, 0.6, 0.8) * q;
  float stripe = fbm(vec2(sq.x * 2.2, sq.y * 13.0) + m * 2.6);
  float tone = smoothstep(0.25, 0.8, m * 0.55 + stripe * 0.6);
  vec3 base = mix(vec3(0.2, 0.085, 0.035), vec3(0.5, 0.27, 0.12), tone);
  base += vec3(0.05, 0.03, 0.01) * smoothstep(0.6, 0.9, fbm(q * 22.0 + m));
  vec3 col = ramp(d, base);

  // microfoam: the milk is never perfectly smooth
  col *= 1.0 - 0.04 * noise(q * 160.0) * smoothstep(0.55, 1.0, d);

  // the milk sits a hair above the coffee: light it like a glossy surface
  vec3 n = normalize(vec3((dl - dr) * 2.2, (db - dt) * 2.2, 1.0));
  vec3 l = normalize(vec3(-0.45, 0.55, 1.0));
  col *= 0.86 + 0.2 * clamp(dot(n, l), 0.0, 1.0);
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
  col += pow(max(dot(n, h), 0.0), 90.0) * 0.18 * smoothstep(0.002, 0.05, length(n.xy));

  if (cup.z <= 0.0) {
    // a window's reflection, soft, across the top of the cup
    vec2 w = (vUv - vec2(0.3, 0.86)) * asp;
    col += vec3(1.0, 0.95, 0.88) * 0.06 * exp(-dot(w * vec2(1.0, 3.0), w * vec2(1.0, 3.0)) * 3.0);

    // the cup's edge falls into shadow, deepest top and bottom where the words sit
    vec2 v = (vUv - 0.5) * asp;
    col *= 1.0 - 0.45 * smoothstep(0.3, 1.1, length(v));
    col *= mix(0.5, 1.0, smoothstep(0.0, 0.2, vUv.y)) * mix(0.55, 1.0, smoothstep(1.0, 0.86, vUv.y));
  } else {
    // up close the crema is full of tiny bubbles
    float b = noise(gl_FragCoord.xy / cup.z * 90.0) * noise(gl_FragCoord.xy / cup.z * 47.0 + 3.0);
    col *= 1.0 - 0.12 * smoothstep(0.2, 0.6, b) * (1.0 - smoothstep(0.3, 0.8, d));
    col = inCup(col);
  }

  // a touch of grain so it reads as a photo, not a gradient
  col += (hash(gl_FragCoord.xy + fract(time) * 100.0) - 0.5) * 0.018;
  o = vec4(col, 1.0);
}`,
}

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
type FBO = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number }
type Double = { read: FBO; write: FBO; swap(): void; w: number; h: number }

export type Latte = { pourAgain(): void; destroy(): void; setActive(on: boolean): void; onFirstStir(cb: () => void): void }

/**
 * Where the milk mark sits: its width and the height of its centre, in css px, for a canvas this size.
 * With `cup`, the coffee is drawn in a cup and saucer (centre and rim radius, css px) instead of filling the canvas.
 */
export type Place = (w: number, h: number, aspect: number) => { lw: number; cy: number; cup?: { cx: number; cy: number; r: number } }

/** the coffee's edge, as a share of the cup's rim radius (LIQ in the shader) */
const LIQ = 0.86

/**
 * The home page's logo. On a wide screen the coffee fills it, the mark big and a little above the middle.
 * On a tall one (a phone) a full-bleed band of brown is mostly empty, so it becomes a cup seen from above,
 * nearly as wide as the screen, with the mark across the coffee.
 */
export const placeLogo: Place = (w, h, aspect) => {
  if (w / h < 0.9) {
    const r = Math.min(w * 0.52, h * 0.34)
    const cy = h * 0.45
    return { lw: Math.min(r * LIQ * 1.8, 0.94 * 2 * r * LIQ * Math.cos(Math.atan(1 / aspect))), cy, cup: { cx: w / 2, cy, r } }
  }
  return { lw: Math.min(w * 0.74, 1240, h * 0.3 * aspect), cy: h * 0.45 }
}

/**
 * Pour a mark in milk and let people stir it.
 * `source` is an image URL (the wordmark) or a canvas with white text drawn on it (a page title).
 */
export function createLatte(
  canvas: HTMLCanvasElement,
  source: string | HTMLCanvasElement,
  { reduced = false, place = placeLogo }: { reduced?: boolean; place?: Place } = {},
): Latte | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false })
  if (!gl) return null
  gl.getExtension('EXT_color_buffer_float')
  gl.getExtension('EXT_color_buffer_half_float')
  const mobile = Math.min(window.innerWidth, window.innerHeight) < 700 || matchMedia('(pointer: coarse)').matches

  // ---- programs ----
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    return s
  }
  const vs = compile(gl.VERTEX_SHADER, VS)
  const make = (src: string): Prog => {
    const p = gl.createProgram()!
    gl.attachShader(p, vs)
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, src))
    gl.bindAttribLocation(p, 0, 'aPos')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link')
    const u: Prog['u'] = {}
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i)!.name
      u[name] = gl.getUniformLocation(p, name)
    }
    return { p, u }
  }
  let P: Record<keyof typeof FS, Prog>
  try {
    P = Object.fromEntries(Object.entries(FS).map(([k, s]) => [k, make(s)])) as Record<keyof typeof FS, Prog>
  } catch (e) {
    console.warn('latte: shaders failed', e)
    return null
  }

  // one full-screen triangle pair
  const vb = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vb)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  const ib = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)

  const blit = (target: FBO | null) => {
    if (target) {
      gl.viewport(0, 0, target.w, target.h)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb)
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }

  // ---- render targets ----
  const fbo = (w: number, h: number, internal: number, format: number): FBO => {
    gl.activeTexture(gl.TEXTURE0)
    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.HALF_FLOAT, null)
    const fb = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    return { tex, fb, w, h }
  }
  const double = (w: number, h: number, internal: number, format: number): Double => {
    const d = {
      read: fbo(w, h, internal, format),
      write: fbo(w, h, internal, format),
      w,
      h,
      swap() {
        const t = d.read
        d.read = d.write
        d.write = t
      },
    }
    return d
  }
  const free = (f: FBO) => {
    gl.deleteTexture(f.tex)
    gl.deleteFramebuffer(f.fb)
  }

  // probe: can we render to half floats here?
  {
    const t = fbo(4, 4, gl.RGBA16F, gl.RGBA)
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
    free(t)
    if (!ok) return null
  }

  let velocity: Double, dye: Double, pressure: Double, divergence: FBO, curl: FBO
  const size = (short: number) => {
    const w = canvas.width,
      h = canvas.height
    return w > h ? [Math.round((short * w) / h), short] : [short, Math.round((short * h) / w)]
  }
  const allocate = () => {
    for (const d of [velocity, dye, pressure]) if (d) (free(d.read), free(d.write))
    for (const f of [divergence, curl]) if (f) free(f)
    const [sw, sh] = size(128)
    const [dw, dh] = size(mobile ? 640 : 1024)
    velocity = double(sw, sh, gl.RGBA16F, gl.RGBA)
    pressure = double(sw, sh, gl.RGBA16F, gl.RGBA)
    divergence = fbo(sw, sh, gl.RGBA16F, gl.RGBA)
    curl = fbo(sw, sh, gl.RGBA16F, gl.RGBA)
    dye = double(dw, dh, gl.RGBA16F, gl.RGBA)
  }

  // ---- the logo, as a texture ----
  const logoTex = gl.createTexture()!
  let logoReady = false
  let aspect = 1
  const upload = (src: TexImageSource, w: number, h: number) => {
    gl.bindTexture(gl.TEXTURE_2D, logoTex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
    aspect = w / h
    logoReady = true
  }
  if (typeof source === 'string') {
    const img = new Image()
    img.onload = () => upload(img, img.naturalWidth, img.naturalHeight)
    img.src = source
  } else {
    upload(source, source.width, source.height)
  }

  /** where the milk logo goes, in uv (origin bottom-left) */
  const logoRect = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const { lw, cy } = place(w, h, aspect)
    const lh = lw / aspect
    return [(w - lw) / 2 / w, 1 - (cy + lh / 2) / h, lw / w, lh / h]
  }
  /** the cup, if there is one: centre in uv, coffee radius in canvas heights, and rim radius in css px */
  const cupGeom = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const c = place(w, h, aspect).cup
    if (!c) return null
    return { x: c.cx / w, y: 1 - c.cy / h, liq: (c.r * LIQ) / h, cx: c.cx, cy: c.cy, r: c.r }
  }

  // ---- steps ----
  const use = (p: Prog, texel: [number, number]) => {
    gl.useProgram(p.p)
    gl.uniform2f(p.u.texel, texel[0], texel[1])
    return p.u
  }
  const bind = (loc: WebGLUniformLocation | null, unit: number, tex: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.uniform1i(loc, unit)
  }

  const splat = (x: number, y: number, dx: number, dy: number, milk: number, radius: number) => {
    const aspect = canvas.width / canvas.height
    let u = use(P.splat, [1 / velocity.w, 1 / velocity.h])
    bind(u.uTarget, 0, velocity.read.tex)
    gl.uniform1f(u.aspect, aspect)
    gl.uniform2f(u.point, x, y)
    gl.uniform3f(u.color, dx, dy, 0)
    gl.uniform1f(u.radius, radius)
    blit(velocity.write)
    velocity.swap()
    if (milk > 0) {
      u = use(P.splat, [1 / dye.w, 1 / dye.h])
      bind(u.uTarget, 0, dye.read.tex)
      gl.uniform1f(u.aspect, aspect)
      gl.uniform2f(u.point, x, y)
      gl.uniform3f(u.color, milk, 0, 0)
      gl.uniform1f(u.radius, radius * 0.55)
      blit(dye.write)
      dye.swap()
    }
  }

  const addLogo = (amount: number) => {
    const u = use(P.logo, [1 / dye.w, 1 / dye.h])
    bind(u.uTarget, 0, dye.read.tex)
    bind(u.uLogo, 1, logoTex)
    gl.uniform4f(u.rect, ...(logoRect() as [number, number, number, number]))
    gl.uniform1f(u.amount, amount)
    blit(dye.write)
    dye.swap()
  }

  const heal = (k: number) => {
    const u = use(P.heal, [1 / dye.w, 1 / dye.h])
    bind(u.uTarget, 0, dye.read.tex)
    bind(u.uLogo, 1, logoTex)
    gl.uniform4f(u.rect, ...(logoRect() as [number, number, number, number]))
    gl.uniform1f(u.k, k)
    blit(dye.write)
    dye.swap()
  }

  const clearAll = () => {
    for (const d of [velocity, dye, pressure])
      for (const f of [d.read, d.write]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb)
        gl.viewport(0, 0, f.w, f.h)
        gl.clearColor(0, 0, 0, 1)
        gl.clear(gl.COLOR_BUFFER_BIT)
      }
  }

  const step = (dt: number) => {
    const st: [number, number] = [1 / velocity.w, 1 / velocity.h]
    let u = use(P.curl, st)
    bind(u.uVelocity, 0, velocity.read.tex)
    blit(curl)

    u = use(P.vorticity, st)
    bind(u.uVelocity, 0, velocity.read.tex)
    bind(u.uCurl, 1, curl.tex)
    gl.uniform1f(u.curl, 12)
    gl.uniform1f(u.dt, dt)
    blit(velocity.write)
    velocity.swap()

    if (tiltG[0] || tiltG[1]) {
      u = use(P.tilt, st)
      bind(u.uVelocity, 0, velocity.read.tex)
      bind(u.uDye, 1, dye.read.tex)
      gl.uniform2f(u.g, tiltG[0], tiltG[1])
      gl.uniform1f(u.dt, dt)
      blit(velocity.write)
      velocity.swap()
    }

    u = use(P.divergence, st)
    bind(u.uVelocity, 0, velocity.read.tex)
    blit(divergence)

    u = use(P.scale, st)
    bind(u.uTarget, 0, pressure.read.tex)
    gl.uniform1f(u.value, 0.8)
    blit(pressure.write)
    pressure.swap()

    u = use(P.pressure, st)
    bind(u.uDivergence, 1, divergence.tex)
    for (let i = 0; i < 20; i++) {
      bind(u.uPressure, 0, pressure.read.tex)
      blit(pressure.write)
      pressure.swap()
    }

    u = use(P.gradient, st)
    bind(u.uPressure, 0, pressure.read.tex)
    bind(u.uVelocity, 1, velocity.read.tex)
    const g = cupGeom()
    gl.uniform4f(u.wall, g?.x ?? 0, g?.y ?? 0, g?.liq ?? 0, canvas.width / canvas.height)
    blit(velocity.write)
    velocity.swap()

    u = use(P.advect, st)
    bind(u.uVelocity, 0, velocity.read.tex)
    bind(u.uSource, 1, velocity.read.tex)
    gl.uniform2f(u.simTexel, st[0], st[1])
    gl.uniform1f(u.dt, dt)
    gl.uniform1f(u.dissipation, 1.6)
    blit(velocity.write)
    velocity.swap()

    u = use(P.advect, [1 / dye.w, 1 / dye.h])
    bind(u.uVelocity, 0, velocity.read.tex)
    bind(u.uSource, 1, dye.read.tex)
    gl.uniform2f(u.simTexel, st[0], st[1])
    gl.uniform1f(u.dt, dt)
    gl.uniform1f(u.dissipation, 0.0)
    blit(dye.write)
    dye.swap()
  }

  const draw = (time: number) => {
    const u = use(P.display, [1 / dye.w, 1 / dye.h])
    bind(u.uDye, 0, dye.read.tex)
    gl.uniform2f(u.dyeTexel, 1 / dye.w, 1 / dye.h)
    gl.uniform2f(u.res, canvas.width, canvas.height)
    gl.uniform1f(u.time, time)
    const g = cupGeom()
    const k = canvas.width / canvas.clientWidth
    gl.uniform3f(u.cup, (g?.cx ?? 0) * k, canvas.height - (g?.cy ?? 0) * k, (g?.r ?? 0) * k)
    blit(null)
  }

  // ---- sizing ----
  let lastW = 0
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2)
    const w = Math.round(canvas.clientWidth * dpr),
      h = Math.round(canvas.clientHeight * dpr)
    if (!w || !h) return false
    const widthChanged = canvas.clientWidth !== lastW
    canvas.width = w
    canvas.height = h
    // a phone's address bar showing or hiding changes only the height: keep the cup as it is
    if (widthChanged || !velocity) {
      lastW = canvas.clientWidth
      allocate()
      injected = 0
    }
    return true
  }

  // ---- input ----
  const pointers = new Map<number, { x: number; y: number }>()
  let stirred = false
  let firstStir: (() => void) | null = null
  let idleSince = performance.now()
  const toUv = (cx: number, cy: number) => {
    const r = canvas.getBoundingClientRect()
    return { x: (cx - r.left) / r.width, y: 1 - (cy - r.top) / r.height, inside: cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom }
  }
  const move = (id: number, cx: number, cy: number, pressed: boolean, touchy = false) => {
    const p = toUv(cx, cy)
    const prev = pointers.get(id)
    pointers.set(id, { x: p.x, y: p.y })
    if (!prev || !p.inside || !velocity) return
    const dx = (p.x - prev.x) * (canvas.width / canvas.height),
      dy = p.y - prev.y
    if (Math.abs(dx) + Math.abs(dy) < 0.0004) return
    const force = touchy ? 900 : pressed ? 3400 : 1800
    splat(p.x, p.y, dx * force, dy * force, pressed && !touchy ? 0.08 : 0, 0.0022)
    idleSince = performance.now()
    if (!stirred) {
      stirred = true
      firstStir?.()
    }
  }
  // tilt: the resting angle follows slowly, so a tilt sloshes the milk and holding still lets it settle
  const tiltG: [number, number] = [0, 0]
  let angle: [number, number] | null = null
  let rest: [number, number] | null = null
  const onOrient = (e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null || reduced) return
    angle = (screen.orientation?.angle ?? 0) === 0 ? [e.beta, e.gamma] : null
    if (angle && !rest) rest = [angle[0], angle[1]]
  }
  const tilt = (dt: number, now: number) => {
    if (!angle || !rest) return void (tiltG[0] = tiltG[1] = 0)
    const f = 1 - Math.exp(-dt / 1.6)
    rest[0] += (angle[0] - rest[0]) * f
    rest[1] += (angle[1] - rest[1]) * f
    const clamp = (v: number) => Math.max(-35, Math.min(35, v))
    const tb = clamp(angle[0] - rest[0]),
      tg = clamp(angle[1] - rest[1])
    tiltG[0] = tg * TILT
    tiltG[1] = -tb * TILT
    if (Math.abs(tb) + Math.abs(tg) > 4 && injected >= 1) {
      idleSince = now
      if (!stirred) {
        stirred = true
        firstStir?.()
      }
    }
  }
  window.addEventListener('deviceorientation', onOrient)
  // iOS asks first, and only from a tap: ask on the first touch of the coffee
  let asked = false
  const askTilt = () => {
    if (asked) return
    asked = true
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
    D.requestPermission?.().catch(() => {})
  }
  canvas.addEventListener('touchend', askTilt, { passive: true })

  let mouseDown = false
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') move(-1, e.clientX, e.clientY, mouseDown)
  }
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    mouseDown = true
    const p = toUv(e.clientX, e.clientY)
    if (p.inside && velocity) splat(p.x, p.y, 0, 0, 0.35, 0.003)
  }
  const onPointerUp = () => (mouseDown = false)
  // touch: listen passively, so a swipe still scrolls the page and stirs the cup on its way
  const onTouch = (e: TouchEvent) => {
    for (const t of Array.from(e.changedTouches)) {
      if (e.type === 'touchstart') pointers.set(t.identifier, toUv(t.clientX, t.clientY))
      else if (e.type === 'touchmove') move(t.identifier, t.clientX, t.clientY, true, true)
      else pointers.delete(t.identifier)
    }
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp, { passive: true })
  for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) canvas.addEventListener(t, onTouch, { passive: true })

  // ---- loop ----
  let injected = 0
  let active = true
  let raf = 0
  let last = performance.now()
  let nextDrift = 0
  const start = performance.now()

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (!active) {
      last = now
      return
    }
    if (canvas.clientWidth !== lastW && !resize()) return
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now

    // the milk goes in: the mark blooms from crema to white
    if (logoReady && injected < 1) {
      const a = reduced ? 1 - injected : Math.min(dt / INJECT_SECONDS, 1 - injected)
      addLogo(a)
      injected += a
    }

    // left alone, the cup drifts a little, like a drink just set down
    if (!reduced && now > nextDrift && injected >= 1 && (stirred || now - start > 9000)) {
      nextDrift = now + 1800 + Math.random() * 1600
      const quiet = now - idleSince > 4000
      const edge = Math.random() < 0.5
      let x = edge ? (Math.random() < 0.5 ? 0.04 : 0.96) : 0.1 + Math.random() * 0.8
      let y = edge ? 0.1 + Math.random() * 0.8 : Math.random() < 0.5 ? 0.05 : 0.95
      const g = cupGeom()
      if (g) {
        const a = Math.random() * Math.PI * 2,
          rr = g.liq * (0.55 + Math.random() * 0.35)
        x = g.x + (Math.cos(a) * rr) / (canvas.width / canvas.height)
        y = g.y + Math.sin(a) * rr
      }
      const ang = Math.random() * Math.PI * 2
      const f = quiet ? 10 : 6
      splat(x, y, Math.cos(ang) * f, Math.sin(ang) * f, 0, 0.02)
    }

    tilt(dt, now)

    // left alone for a moment, the milk drifts back into the mark
    if (logoReady && injected >= 1) {
      const idle = now - idleSince
      const ramp = Math.min(Math.max((idle - 1800) / 2500, 0), 1)
      if (ramp > 0) heal(Math.min(HEAL * ramp * dt, 1))
    }

    step(dt)
    draw((now - start) / 1000)
  }

  if (!resize()) {
    // laid out later: the loop sizes it on its first frame
  }
  raf = requestAnimationFrame(frame)

  return {
    pourAgain() {
      if (!velocity) return
      clearAll()
      injected = 0
      idleSince = performance.now()
    },
    setActive(on: boolean) {
      active = on
    },
    onFirstStir(cb) {
      firstStir = cb
    },
    destroy() {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) canvas.removeEventListener(t, onTouch)
      window.removeEventListener('deviceorientation', onOrient)
      canvas.removeEventListener('touchend', askTilt)
    },
  }
}
