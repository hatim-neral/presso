/*
 * Liquid glass, adapted from liquid-glass-js by Armagan Amcalar (MIT)
 * https://github.com/dashersw/liquid-glass-js
 *
 * The refraction shader below is the library's own (container.js). What changed:
 * - The original samples a one-off html2canvas snapshot of the page, which cannot see
 *   WebGL. Here every glass samples a live, downscaled copy of the hero canvas, refreshed
 *   once per frame right after the hero renders (see GlassSource.capture).
 * - Canvases render at device pixel ratio; sizing follows a ResizeObserver.
 */

const VS = `
attribute vec2 a_position;
attribute vec2 a_texcoord;
varying vec2 v_texcoord;
void main() {
  gl_Position = vec4(a_position, 0, 1);
  v_texcoord = a_texcoord;
}`

const FS = `
precision mediump float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform vec2 u_textureSize;
uniform float u_blurRadius;
uniform float u_borderRadius;
uniform vec2 u_containerPosition;
uniform float u_edgeIntensity;
uniform float u_rimIntensity;
uniform float u_edgeDistance;
uniform float u_rimDistance;
uniform float u_cornerBoost;
uniform float u_rippleEffect;
uniform float u_tintOpacity;
varying vec2 v_texcoord;

float roundedRectDistance(vec2 coord, vec2 size, float radius) {
  vec2 center = size * 0.5;
  vec2 pixelCoord = coord * size;
  vec2 toCorner = abs(pixelCoord - center) - (center - radius);
  float outsideCorner = length(max(toCorner, 0.0));
  float insideCorner = min(max(toCorner.x, toCorner.y), 0.0);
  return (outsideCorner + insideCorner - radius);
}

float pillDistance(vec2 coord, vec2 size, float radius) {
  vec2 center = size * 0.5;
  vec2 pixelCoord = coord * size;
  vec2 capsuleStart = vec2(radius, center.y);
  vec2 capsuleEnd = vec2(size.x - radius, center.y);
  vec2 capsuleAxis = capsuleEnd - capsuleStart;
  float capsuleLength = length(capsuleAxis);
  if (capsuleLength > 0.0) {
    vec2 toPoint = pixelCoord - capsuleStart;
    float t = clamp(dot(toPoint, capsuleAxis) / dot(capsuleAxis, capsuleAxis), 0.0, 1.0);
    return length(pixelCoord - (capsuleStart + t * capsuleAxis)) - radius;
  }
  return length(pixelCoord - center) - radius;
}

bool isPill(vec2 size, float radius) {
  return abs(radius - size.y * 0.5) < 2.0 && size.x > size.y + 4.0;
}

void main() {
  vec2 coord = v_texcoord;
  vec2 containerSize = u_resolution;
  vec2 textureSize = u_textureSize;

  vec2 containerOffset = (coord - 0.5) * containerSize;
  vec2 pagePixel = u_containerPosition + containerOffset;
  vec2 textureCoord = pagePixel / textureSize;

  float distFromEdgeShape;
  vec2 shapeNormal;
  if (isPill(u_resolution, u_borderRadius)) {
    distFromEdgeShape = -pillDistance(coord, u_resolution, u_borderRadius);
    vec2 pixelCoord = coord * u_resolution;
    vec2 capsuleStart = vec2(u_borderRadius, 0.5 * u_resolution.y);
    vec2 capsuleEnd = vec2(u_resolution.x - u_borderRadius, 0.5 * u_resolution.y);
    vec2 capsuleAxis = capsuleEnd - capsuleStart;
    vec2 toPoint = pixelCoord - capsuleStart;
    float t = clamp(dot(toPoint, capsuleAxis) / dot(capsuleAxis, capsuleAxis), 0.0, 1.0);
    vec2 normalDir = pixelCoord - (capsuleStart + t * capsuleAxis);
    shapeNormal = length(normalDir) > 0.0 ? normalize(normalDir) : vec2(0.0, 1.0);
  } else {
    distFromEdgeShape = -roundedRectDistance(coord, u_resolution, u_borderRadius);
    shapeNormal = normalize(coord - vec2(0.5));
  }
  distFromEdgeShape = max(distFromEdgeShape, 0.0);

  float distFromEdge = distFromEdgeShape / min(u_resolution.x, u_resolution.y);
  float normalizedDistance = distFromEdge * min(u_resolution.x, u_resolution.y);
  float edgeIntensity = exp(-normalizedDistance * u_edgeDistance);
  float rimIntensity = exp(-normalizedDistance * u_rimDistance);
  float totalIntensity = edgeIntensity * u_edgeIntensity + rimIntensity * u_rimIntensity;
  vec2 baseRefraction = shapeNormal * totalIntensity;

  float cornerProximityX = min(coord.x, 1.0 - coord.x);
  float cornerProximityY = min(coord.y, 1.0 - coord.y);
  float cornerNormalized = max(cornerProximityX, cornerProximityY) * min(u_resolution.x, u_resolution.y);
  vec2 cornerRefraction = shapeNormal * exp(-cornerNormalized * 0.3) * u_cornerBoost;

  vec2 perpendicular = vec2(-shapeNormal.y, shapeNormal.x);
  float rippleEffect = sin(distFromEdge * 25.0) * u_rippleEffect * rimIntensity;
  textureCoord += baseRefraction + cornerRefraction + perpendicular * rippleEffect;

  vec4 color = vec4(0.0);
  vec2 texelSize = 1.0 / u_textureSize;
  float sigma = u_blurRadius / 2.0;
  vec2 blurStep = texelSize * sigma;
  float totalWeight = 0.0;
  for (float i = -6.0; i <= 6.0; i += 1.0) {
    for (float j = -6.0; j <= 6.0; j += 1.0) {
      float distance = length(vec2(i, j));
      if (distance > 6.0) continue;
      float weight = exp(-(distance * distance) / (2.0 * sigma * sigma));
      color += texture2D(u_image, textureCoord + vec2(i, j) * blurStep) * weight;
      totalWeight += weight;
    }
  }
  color /= totalWeight;

  vec3 gradientTint = mix(vec3(1.0), vec3(0.82, 0.78, 0.74), coord.y);
  color.rgb = mix(color.rgb, gradientTint, u_tintOpacity);

  // a soft specular lip along the top edge, as in the library's demo styling
  float lip = exp(-normalizedDistance * 0.9) * smoothstep(0.6, 0.0, coord.y);
  color.rgb += lip * 0.22;

  float maskDistance = isPill(u_resolution, u_borderRadius)
    ? pillDistance(coord, u_resolution, u_borderRadius)
    : roundedRectDistance(coord, u_resolution, u_borderRadius);
  float mask = 1.0 - smoothstep(-1.0, 1.0, maskDistance);
  gl_FragColor = vec4(color.rgb * mask, mask);
}`

/** A shared, downscaled copy of the hero canvas that every glass samples. */
export class GlassSource {
  canvas = document.createElement('canvas')
  ctx = this.canvas.getContext('2d', { alpha: false })!
  /** css size of the captured area */
  cssW = 1
  cssH = 1
  /** top-left of the captured area in viewport css px */
  left = 0
  top = 0
  version = 0
  scale = 0.5

  capture(src: HTMLCanvasElement) {
    const rect = src.getBoundingClientRect()
    if (rect.bottom < 0 || rect.width === 0) return false
    const w = Math.max(1, Math.round(rect.width * this.scale))
    const h = Math.max(1, Math.round(rect.height * this.scale))
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
    }
    this.ctx.drawImage(src, 0, 0, w, h)
    this.cssW = rect.width
    this.cssH = rect.height
    this.left = rect.left
    this.top = rect.top
    this.version++
    return true
  }
}

type Refs = {
  gl: WebGLRenderingContext
  tex: WebGLTexture
  u: Record<string, WebGLUniformLocation | null>
}

export type GlassOptions = {
  /** 0–1 white tint over the refracted image */
  tint?: number
  /** corner radius in css px; 'pill' = half the height */
  radius?: number | 'pill'
}

export class LiquidGlass {
  el: HTMLElement
  canvas: HTMLCanvasElement
  opts: Required<GlassOptions>
  refs: Refs | null = null
  w = 0
  h = 0
  radius = 0
  ro: ResizeObserver

  constructor(el: HTMLElement, opts: GlassOptions = {}) {
    this.el = el
    this.opts = { tint: 0.18, radius: 'pill', ...opts }
    this.canvas = document.createElement('canvas')
    this.canvas.className = 'glass-canvas'
    this.canvas.setAttribute('aria-hidden', 'true')
    el.prepend(this.canvas)
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(el)
    this.init()
    this.resize()
  }

  private init() {
    const gl = this.canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true })
    if (!gl) return
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = (data: number[], name: string) => {
      const b = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(prog, name)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    }
    buf([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1], 'a_position')
    buf([0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0], 'a_texcoord')

    const names = [
      'u_image', 'u_resolution', 'u_textureSize', 'u_blurRadius', 'u_borderRadius',
      'u_containerPosition', 'u_edgeIntensity', 'u_rimIntensity', 'u_edgeDistance',
      'u_rimDistance', 'u_cornerBoost', 'u_rippleEffect', 'u_tintOpacity',
    ]
    const u: Refs['u'] = {}
    for (const n of names) u[n] = gl.getUniformLocation(prog, n)

    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

    // the library's default control values
    gl.uniform1i(u.u_image, 0)
    gl.uniform1f(u.u_blurRadius, 5.0)
    gl.uniform1f(u.u_edgeIntensity, 0.01)
    gl.uniform1f(u.u_rimIntensity, 0.05)
    gl.uniform1f(u.u_edgeDistance, 0.15)
    gl.uniform1f(u.u_rimDistance, 0.8)
    gl.uniform1f(u.u_cornerBoost, 0.02)
    gl.uniform1f(u.u_rippleEffect, 0.1)
    gl.uniform1f(u.u_tintOpacity, this.opts.tint)
    gl.clearColor(0, 0, 0, 0)
    this.refs = { gl, tex, u }
  }

  resize() {
    const r = this.el.getBoundingClientRect()
    this.w = Math.ceil(r.width)
    this.h = Math.ceil(r.height)
    this.radius = this.opts.radius === 'pill' ? this.h / 2 : this.opts.radius
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.max(1, Math.round(this.w * dpr))
    this.canvas.height = Math.max(1, Math.round(this.h * dpr))
    this.canvas.style.borderRadius = this.radius + 'px'
    if (!this.refs) return
    const { gl, u } = this.refs
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.uniform2f(u.u_resolution, this.w, this.h)
    gl.uniform1f(u.u_borderRadius, this.radius)
  }

  render(src: GlassSource) {
    if (!this.refs || this.w === 0) return
    const r = this.el.getBoundingClientRect()
    if (r.bottom < 0 || r.top > window.innerHeight) return
    const { gl, tex, u } = this.refs
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src.canvas)
    gl.uniform2f(u.u_textureSize, src.cssW, src.cssH)
    gl.uniform2f(
      u.u_containerPosition,
      r.left + r.width / 2 - src.left,
      r.top + r.height / 2 - src.top,
    )
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  destroy() {
    this.ro.disconnect()
    this.canvas.remove()
    this.refs?.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

/** One source, many glasses: the hero calls tick() after each frame it draws. */
export const glassRegistry = {
  source: null as GlassSource | null,
  glasses: new Set<LiquidGlass>(),
  tick(heroCanvas: HTMLCanvasElement) {
    if (this.glasses.size === 0) return
    this.source ??= new GlassSource()
    if (!this.source.capture(heroCanvas)) return
    for (const g of this.glasses) g.render(this.source)
  },
}
