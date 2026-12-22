/*
 * The "gradient builds into the logo" pass.
 *
 * Inputs: the live ShaderGradient frame (uGrad) and a baked logo field (uField):
 *   R outside distance, G inside distance, B coverage, A bevel.
 * The bevel channel and the stripe/refraction routine in liquidSheen() come from
 * paper-design/liquid-logo (PolyForm Shield 1.0.0, https://github.com/paper-design/liquid-logo):
 * the same Poisson-solved bevel and colour-channel stripe logic, recoloured for PRESSO red.
 */

export const vertexShader = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

export const fragmentShader = /* glsl */ `
precision highp float;

uniform sampler2D uGrad;
uniform sampler2D uField;
uniform vec2 uRes;
uniform vec4 uTexRect;   // centre xy + size of the field texture, drawing-buffer px, y up
uniform float uLogoH;    // logo height in drawing-buffer px
uniform float uTmax;     // starting threshold, in logo heights (covers the viewport)
uniform float uP;        // 0 -> 1 build progress
uniform float uTime;
uniform vec2 uMouse;     // drawing-buffer px, y up
uniform float uHover;    // 0..1

#define TEXW 3072.0
#define TEXH 1536.0
#define LOGOW 2100.0
#define LOGOH 451.0
#define DOUT 1155.0
#define DIN 90.0
#define PI 3.14159265358979323846

const vec3 CREAM = vec3(251.0, 240.0, 220.0) / 255.0;
const vec3 RED   = vec3(216.0, 38.0, 30.0) / 255.0;
const vec3 CREMA = vec3(236.0, 196.0, 146.0) / 255.0;

// --- simplex noise (as used in liquid-logo) ---
vec3 mod289(vec3 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec2 mod289(vec2 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec3 permute(vec3 x) { return mod289(((x * 34.) + 1.) * x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1., 0.) : vec2(0., 1.);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.);
  m = m * m; m = m * m;
  vec3 x = 2. * fract(p * C.www) - 1.;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130. * dot(m, g);
}

// interleaved gradient noise: patternless at any resolution, unlike the sin() hash
float hash(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

// soft 9-tap sample of the gradient: melts the plane's triangle facets into a creamy pour
vec3 sampleGrad(vec2 uv) {
  vec2 r = 7.0 / uRes;
  vec3 c = texture2D(uGrad, uv).rgb * 0.2;
  c += texture2D(uGrad, uv + vec2(r.x, 0.0)).rgb * 0.1;
  c += texture2D(uGrad, uv - vec2(r.x, 0.0)).rgb * 0.1;
  c += texture2D(uGrad, uv + vec2(0.0, r.y)).rgb * 0.1;
  c += texture2D(uGrad, uv - vec2(0.0, r.y)).rgb * 0.1;
  c += texture2D(uGrad, uv + r * 0.7).rgb * 0.1;
  c += texture2D(uGrad, uv - r * 0.7).rgb * 0.1;
  c += texture2D(uGrad, uv + vec2(r.x, -r.y) * 0.7).rgb * 0.1;
  c += texture2D(uGrad, uv + vec2(-r.x, r.y) * 0.7).rgb * 0.1;
  return c;
}

vec2 rotate(vec2 uv, float th) { return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv; }

// --- liquid-logo colour-channel stripes ---
const float PATTERN_BLUR = 0.005;
float channel(float c1, float c2, float stripe_p, vec3 w, float extra_blur, float b) {
  float ch = c2;
  float blur = PATTERN_BLUR + extra_blur;
  ch = mix(ch, c1, smoothstep(.0, blur, stripe_p));
  float border = w[0];
  ch = mix(ch, c2, smoothstep(border - blur, border + blur, stripe_p));
  b = smoothstep(.2, .8, b);
  border = w[0] + .4 * (1. - b) * w[1];
  ch = mix(ch, c1, smoothstep(border - blur, border + blur, stripe_p));
  border = w[0] + .5 * (1. - b) * w[1];
  ch = mix(ch, c2, smoothstep(border - blur, border + blur, stripe_p));
  border = w[0] + w[1];
  ch = mix(ch, c1, smoothstep(border - blur, border + blur, stripe_p));
  float gradient_t = (stripe_p - w[0] - w[1]) / w[2];
  float gradient = mix(c1, c2, smoothstep(0., 1., gradient_t));
  ch = mix(ch, gradient, smoothstep(border - blur, border + blur, stripe_p));
  return ch;
}

vec3 liquidSheen(vec2 uv, float edge, float t, vec3 color1, vec3 color2) {
  const float patternScale = 2.0;
  const float refraction = 0.015;
  const float liquid = 0.07;
  float diagonal = uv.x - uv.y;
  vec2 grad_uv = uv - .5;
  float dist = length(grad_uv + vec2(0., .2 * diagonal));
  grad_uv = rotate(grad_uv, (.25 - .2 * diagonal) * PI);
  float bulge = 1. - pow(1.8 * dist, 1.2);
  bulge *= pow(max(uv.y, 0.0), .3);
  float cycle_width = patternScale;
  float thin1 = .12 / cycle_width * (1. - .4 * bulge);
  float thin2 = .07 / cycle_width * (1. + .4 * bulge);
  float wide = (1. - thin1 - thin2);
  float noise = snoise(uv - t);
  edge += (1. - edge) * liquid * noise;
  float refr = clamp(1. - bulge, 0., 1.);
  float dir = grad_uv.x + diagonal;
  dir -= 2. * noise * diagonal * (smoothstep(0., 1., edge) * smoothstep(1., 0., edge));
  bulge *= clamp(pow(max(uv.y, 0.0), .1), .3, 1.);
  dir *= (.1 + (1.1 - edge) * bulge);
  dir *= smoothstep(1., .7, edge);
  dir += .18 * (smoothstep(.1, .2, uv.y) * smoothstep(.4, .2, uv.y));
  dir += .03 * (smoothstep(.1, .2, 1. - uv.y) * smoothstep(.4, .2, 1. - uv.y));
  dir *= (.5 + .5 * pow(max(uv.y, 0.0), 2.));
  dir *= cycle_width;
  dir -= t;
  float refr_r = refr + .03 * bulge * noise;
  float refr_b = 1.3 * refr;
  refr_r += 5. * (smoothstep(-.1, .2, uv.y) * smoothstep(.5, .1, uv.y)) * (smoothstep(.4, .6, bulge) * smoothstep(1., .4, bulge));
  refr_r -= diagonal;
  refr_b += (smoothstep(0., .4, uv.y) * smoothstep(.8, .1, uv.y)) * (smoothstep(.4, .6, bulge) * smoothstep(.8, .4, bulge));
  refr_b -= .2 * edge;
  refr_r *= refraction;
  refr_b *= refraction;
  vec3 w = vec3(cycle_width * thin1, cycle_width * thin2, wide);
  w[1] -= .02 * smoothstep(.0, 1., edge + bulge);
  float r = channel(color1.r, color2.r, mod(dir + refr_r, 1.), w, 0.02 + .03 * refraction * bulge, bulge);
  float g = channel(color1.g, color2.g, mod(dir, 1.), w, 0.01 / (1. - diagonal), bulge);
  float b = channel(color1.b, color2.b, mod(dir - refr_b, 1.), w, .01, bulge);
  return vec3(r, g, b);
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 uv = fc / uRes;

  // --- where are we relative to the logo? ---
  vec2 tuv = (fc - uTexRect.xy) / uTexRect.zw + 0.5;
  vec4 f = texture2D(uField, clamp(tuv, 0.0, 1.0));
  float pxPerTex = uTexRect.z / TEXW;
  vec2 boxOut = max(abs(tuv - 0.5) - 0.5, 0.0) * uTexRect.zw;
  float dOut = f.r * DOUT * pxPerTex + length(boxOut);
  float dIn = f.g * DIN * pxPerTex;
  float s = (dOut - dIn) / uLogoH;         // signed distance in logo heights, + outside
  float cover = (tuv.x < 0.0 || tuv.x > 1.0 || tuv.y < 0.0 || tuv.y > 1.0) ? 0.0 : f.b;
  float bevel = f.a;

  float t = uTime;
  vec2 q = fc / uLogoH;
  float n = snoise(q * 0.45 + vec2(0.0, t * 0.22)) * 0.7
          + snoise(q * 1.2 - vec2(t * 0.3, 0.0)) * 0.3;

  // --- phases ---
  float close = smoothstep(0.2, 0.8, uP);              // cream closes in on the letters
  float settle = smoothstep(0.80, 0.97, uP);             // edges lock to the crisp wordmark
  float fill = smoothstep(0.66, 1.0, uP);                // red floods the letters, rim first

  float T = uTmax * pow(1.0 - close, 2.2);
  float amp = mix(0.55, 0.0, smoothstep(0.3, 1.0, close));
  float edge = s + n * amp - T;
  float aa = mix(5.0, 1.25, close) / uLogoH;
  float inside = 1.0 - smoothstep(-aa, aa, edge);
  inside = mix(inside, cover, settle);

  // --- the coffee: gather the whole gradient into the letters as they form ---
  vec2 c = uTexRect.xy / uRes;
  float k = mix(1.0, 1.75, close);
  vec2 gUV = c + (uv - c) * k;
  gUV += vec2(n, -n) * 0.035 * (1.0 - close);
  vec3 grad = sampleGrad(gUV);

  // crema: a pale rim where espresso meets the cream
  float bw = mix(0.35, 0.06, close);
  float crema = smoothstep(-bw, 0.0, edge) * (1.0 - settle);
  vec3 coffee = mix(grad, CREMA, crema * 0.8);

  // --- the letters: red floods in from the rim, then the liquid-logo sheen ---
  float front = mix(1.12, -0.2, fill);
  float red = smoothstep(front - 0.1, front + 0.1, bevel + n * 0.06) * cover;

  vec2 luv = (tuv - 0.5) * vec2(TEXW / LOGOW, TEXH / LOGOH) + 0.5;
  vec2 suv = vec2(luv.x * 1.25 - 0.12, 1.0 - luv.y);
  vec3 sheen = liquidSheen(suv, bevel, uTime * 0.3, vec3(1.0, 0.80, 0.70), vec3(0.42, 0.03, 0.02));
  // keep the mark flat brand red; only the bright liquid glints travel across it
  float glint = smoothstep(0.66, 0.97, dot(sheen, vec3(0.299, 0.587, 0.114))) * smoothstep(0.98, 0.6, bevel);
  vec3 letter = mix(RED, vec3(1.0, 0.86, 0.78), glint * 0.28);

  // pointer: espresso shows through the letters around the cursor
  float md = length(fc - uMouse) / uLogoH;
  float mdn = md + n * 0.12;
  float hov = uHover * (1.0 - smoothstep(0.45, 0.95, mdn)) * cover;
  float ring = uHover * smoothstep(0.35, 0.7, mdn) * (1.0 - smoothstep(0.7, 1.0, mdn)) * cover;
  vec3 lit = mix(grad * 1.35, CREMA, 0.18);
  letter = mix(letter, lit, hov * 0.92);
  letter = mix(letter, CREMA, ring * 0.55);

  vec3 col = mix(coffee, letter, red);
  col = mix(CREAM, col, inside);
  col += (hash(fc + fract(t)) - 0.5) * 0.022;
  gl_FragColor = vec4(col, 1.0);
}`
