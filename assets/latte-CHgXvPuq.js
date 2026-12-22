var e=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB;
out vec4 o;
`,t={splat:`${e}
uniform sampler2D uTarget;
uniform float aspect, radius;
uniform vec3 color;
uniform vec2 point;
void main() {
  vec2 p = vUv - point;
  p.x *= aspect;
  vec3 s = exp(-dot(p, p) / radius) * color;
  o = vec4(texture(uTarget, vUv).xyz + s, 1.0);
}`,advect:`${e}
uniform sampler2D uVelocity, uSource;
uniform vec2 simTexel;
uniform float dt, dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * simTexel;
  o = texture(uSource, coord) / (1.0 + dissipation * dt);
}`,divergence:`${e}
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
}`,curl:`${e}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y, R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x, B = texture(uVelocity, vB).x;
  o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,vorticity:`${e}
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
}`,pressure:`${e}
uniform sampler2D uPressure, uDivergence;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4((L + R + B + T - texture(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
}`,gradient:`${e}
uniform sampler2D uPressure, uVelocity;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  vec2 v = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  o = vec4(v, 0.0, 1.0);
}`,scale:`${e}
uniform sampler2D uTarget;
uniform float value;
void main() { o = value * texture(uTarget, vUv); }`,logo:`${e}
uniform sampler2D uTarget, uLogo;
uniform vec4 rect;
uniform float amount;
void main() {
  vec2 lp = (vUv - rect.xy) / rect.zw;
  float a = 0.0;
  if (lp.x >= 0.0 && lp.x <= 1.0 && lp.y >= 0.0 && lp.y <= 1.0) a = texture(uLogo, vec2(lp.x, 1.0 - lp.y)).a;
  o = vec4(texture(uTarget, vUv).r + a * amount, 0.0, 0.0, 1.0);
}`,display:`${e}
uniform sampler2D uDye;
uniform vec2 dyeTexel, res;
uniform float time;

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

  // a window's reflection, soft, across the top of the cup
  vec2 w = (vUv - vec2(0.3, 0.86)) * asp;
  col += vec3(1.0, 0.95, 0.88) * 0.06 * exp(-dot(w * vec2(1.0, 3.0), w * vec2(1.0, 3.0)) * 3.0);

  // the cup's edge falls into shadow, deepest top and bottom where the words sit
  vec2 v = (vUv - 0.5) * asp;
  col *= 1.0 - 0.45 * smoothstep(0.3, 1.1, length(v));
  col *= mix(0.5, 1.0, smoothstep(0.0, 0.2, vUv.y)) * mix(0.55, 1.0, smoothstep(1.0, 0.86, vUv.y));

  // a touch of grain so it reads as a photo, not a gradient
  col += (hash(gl_FragCoord.xy + fract(time) * 100.0) - 0.5) * 0.018;
  o = vec4(col, 1.0);
}`},n=(e,t,n)=>({lw:e<700?e*.86:Math.min(e*.74,1240,t*.3*n),cy:t*(e<700?.38:.45)});function r(e,r,{reduced:i=!1,place:a=n}={}){let o=e.getContext(`webgl2`,{alpha:!1,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(!o)return null;o.getExtension(`EXT_color_buffer_float`),o.getExtension(`EXT_color_buffer_half_float`);let s=Math.min(window.innerWidth,window.innerHeight)<700||matchMedia(`(pointer: coarse)`).matches,c=(e,t)=>{let n=o.createShader(e);if(o.shaderSource(n,t),o.compileShader(n),!o.getShaderParameter(n,o.COMPILE_STATUS))throw Error(o.getShaderInfoLog(n)??`shader`);return n},l=c(o.VERTEX_SHADER,`#version 300 es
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
}`),u=e=>{let t=o.createProgram();if(o.attachShader(t,l),o.attachShader(t,c(o.FRAGMENT_SHADER,e)),o.bindAttribLocation(t,0,`aPos`),o.linkProgram(t),!o.getProgramParameter(t,o.LINK_STATUS))throw Error(o.getProgramInfoLog(t)??`link`);let n={},r=o.getProgramParameter(t,o.ACTIVE_UNIFORMS);for(let e=0;e<r;e++){let r=o.getActiveUniform(t,e).name;n[r]=o.getUniformLocation(t,r)}return{p:t,u:n}},d;try{d=Object.fromEntries(Object.entries(t).map(([e,t])=>[e,u(t)]))}catch(e){return console.warn(`latte: shaders failed`,e),null}let f=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,f),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),o.STATIC_DRAW);let p=o.createBuffer();o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,p),o.bufferData(o.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),o.STATIC_DRAW),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0),o.enableVertexAttribArray(0);let m=e=>{e?(o.viewport(0,0,e.w,e.h),o.bindFramebuffer(o.FRAMEBUFFER,e.fb)):(o.viewport(0,0,o.drawingBufferWidth,o.drawingBufferHeight),o.bindFramebuffer(o.FRAMEBUFFER,null)),o.drawElements(o.TRIANGLES,6,o.UNSIGNED_SHORT,0)},h=(e,t,n,r)=>{o.activeTexture(o.TEXTURE0);let i=o.createTexture();o.bindTexture(o.TEXTURE_2D,i),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texImage2D(o.TEXTURE_2D,0,n,e,t,0,r,o.HALF_FLOAT,null);let a=o.createFramebuffer();return o.bindFramebuffer(o.FRAMEBUFFER,a),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,i,0),o.viewport(0,0,e,t),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),{tex:i,fb:a,w:e,h:t}},g=(e,t,n,r)=>{let i={read:h(e,t,n,r),write:h(e,t,n,r),w:e,h:t,swap(){let e=i.read;i.read=i.write,i.write=e}};return i},_=e=>{o.deleteTexture(e.tex),o.deleteFramebuffer(e.fb)};{let e=h(4,4,o.RGBA16F,o.RGBA),t=o.checkFramebufferStatus(o.FRAMEBUFFER)===o.FRAMEBUFFER_COMPLETE;if(_(e),!t)return null}let v,y,b,x,S,C=t=>{let n=e.width,r=e.height;return n>r?[Math.round(t*n/r),t]:[t,Math.round(t*r/n)]},ee=()=>{for(let e of[v,y,b])e&&(_(e.read),_(e.write));for(let e of[x,S])e&&_(e);let[e,t]=C(128),[n,r]=C(s?640:1024);v=g(e,t,o.RGBA16F,o.RGBA),b=g(e,t,o.RGBA16F,o.RGBA),x=h(e,t,o.RGBA16F,o.RGBA),S=h(e,t,o.RGBA16F,o.RGBA),y=g(n,r,o.RGBA16F,o.RGBA)},w=o.createTexture(),T=!1,E=1,D=(e,t,n)=>{o.bindTexture(o.TEXTURE_2D,w),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,e),E=t/n,T=!0};if(typeof r==`string`){let e=new Image;e.onload=()=>D(e,e.naturalWidth,e.naturalHeight),e.src=r}else D(r,r.width,r.height);let O=()=>{let t=e.clientWidth,n=e.clientHeight,{lw:r,cy:i}=a(t,n,E),o=r/E;return[(t-r)/2/t,1-(i+o/2)/n,r/t,o/n]},k=(e,t)=>(o.useProgram(e.p),o.uniform2f(e.u.texel,t[0],t[1]),e.u),A=(e,t,n)=>{o.activeTexture(o.TEXTURE0+t),o.bindTexture(o.TEXTURE_2D,n),o.uniform1i(e,t)},j=(t,n,r,i,a,s)=>{let c=e.width/e.height,l=k(d.splat,[1/v.w,1/v.h]);A(l.uTarget,0,v.read.tex),o.uniform1f(l.aspect,c),o.uniform2f(l.point,t,n),o.uniform3f(l.color,r,i,0),o.uniform1f(l.radius,s),m(v.write),v.swap(),a>0&&(l=k(d.splat,[1/y.w,1/y.h]),A(l.uTarget,0,y.read.tex),o.uniform1f(l.aspect,c),o.uniform2f(l.point,t,n),o.uniform3f(l.color,a,0,0),o.uniform1f(l.radius,s*.55),m(y.write),y.swap())},te=e=>{let t=k(d.logo,[1/y.w,1/y.h]);A(t.uTarget,0,y.read.tex),A(t.uLogo,1,w),o.uniform4f(t.rect,...O()),o.uniform1f(t.amount,e),m(y.write),y.swap()},ne=()=>{for(let e of[v,y,b])for(let t of[e.read,e.write])o.bindFramebuffer(o.FRAMEBUFFER,t.fb),o.viewport(0,0,t.w,t.h),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT)},M=e=>{let t=[1/v.w,1/v.h],n=k(d.curl,t);A(n.uVelocity,0,v.read.tex),m(S),n=k(d.vorticity,t),A(n.uVelocity,0,v.read.tex),A(n.uCurl,1,S.tex),o.uniform1f(n.curl,12),o.uniform1f(n.dt,e),m(v.write),v.swap(),n=k(d.divergence,t),A(n.uVelocity,0,v.read.tex),m(x),n=k(d.scale,t),A(n.uTarget,0,b.read.tex),o.uniform1f(n.value,.8),m(b.write),b.swap(),n=k(d.pressure,t),A(n.uDivergence,1,x.tex);for(let e=0;e<20;e++)A(n.uPressure,0,b.read.tex),m(b.write),b.swap();n=k(d.gradient,t),A(n.uPressure,0,b.read.tex),A(n.uVelocity,1,v.read.tex),m(v.write),v.swap(),n=k(d.advect,t),A(n.uVelocity,0,v.read.tex),A(n.uSource,1,v.read.tex),o.uniform2f(n.simTexel,t[0],t[1]),o.uniform1f(n.dt,e),o.uniform1f(n.dissipation,1.6),m(v.write),v.swap(),n=k(d.advect,[1/y.w,1/y.h]),A(n.uVelocity,0,v.read.tex),A(n.uSource,1,y.read.tex),o.uniform2f(n.simTexel,t[0],t[1]),o.uniform1f(n.dt,e),o.uniform1f(n.dissipation,0),m(y.write),y.swap()},N=t=>{let n=k(d.display,[1/y.w,1/y.h]);A(n.uDye,0,y.read.tex),o.uniform2f(n.dyeTexel,1/y.w,1/y.h),o.uniform2f(n.res,e.width,e.height),o.uniform1f(n.time,t),m(null)},P=0,F=()=>{let t=Math.min(window.devicePixelRatio||1,s?1.5:2),n=Math.round(e.clientWidth*t),r=Math.round(e.clientHeight*t);if(!n||!r)return!1;let i=e.clientWidth!==P;return e.width=n,e.height=r,(i||!v)&&(P=e.clientWidth,ee(),q=0),!0},I=new Map,L=!1,R=null,z=performance.now(),B=(t,n)=>{let r=e.getBoundingClientRect();return{x:(t-r.left)/r.width,y:1-(n-r.top)/r.height,inside:t>=r.left&&t<=r.right&&n>=r.top&&n<=r.bottom}},V=(t,n,r,i,a=!1)=>{let o=B(n,r),s=I.get(t);if(I.set(t,{x:o.x,y:o.y}),!s||!o.inside||!v)return;let c=(o.x-s.x)*(e.width/e.height),l=o.y-s.y;if(Math.abs(c)+Math.abs(l)<4e-4)return;let u=a?900:i?3400:1800;j(o.x,o.y,c*u,l*u,i&&!a?.08:0,.0022),z=performance.now(),L||(L=!0,R?.())},H=!1,U=e=>{e.pointerType===`mouse`&&V(-1,e.clientX,e.clientY,H)},W=e=>{if(e.pointerType!==`mouse`||e.button!==0)return;H=!0;let t=B(e.clientX,e.clientY);t.inside&&v&&j(t.x,t.y,0,0,.35,.003)},G=()=>H=!1,K=e=>{for(let t of Array.from(e.changedTouches))e.type===`touchstart`?I.set(t.identifier,B(t.clientX,t.clientY)):e.type===`touchmove`?V(t.identifier,t.clientX,t.clientY,!0,!0):I.delete(t.identifier)};window.addEventListener(`pointermove`,U,{passive:!0}),window.addEventListener(`pointerdown`,W,{passive:!0}),window.addEventListener(`pointerup`,G,{passive:!0});for(let t of[`touchstart`,`touchmove`,`touchend`,`touchcancel`])e.addEventListener(t,K,{passive:!0});let q=0,J=!0,Y=0,X=performance.now(),Z=0,Q=performance.now(),$=t=>{if(Y=requestAnimationFrame($),!J){X=t;return}if(e.clientWidth!==P&&!F())return;let n=Math.min((t-X)/1e3,1/30);if(X=t,T&&q<1){let e=i?1-q:Math.min(n/1.6,1-q);te(e),q+=e}if(!i&&t>Z&&q>=1&&(L||t-Q>9e3)){Z=t+1800+Math.random()*1600;let e=t-z>4e3,n=Math.random()<.5,r=n?Math.random()<.5?.04:.96:.1+Math.random()*.8,i=n?.1+Math.random()*.8:Math.random()<.5?.05:.95,a=Math.random()*Math.PI*2,o=e?10:6;j(r,i,Math.cos(a)*o,Math.sin(a)*o,0,.02)}M(n),N((t-Q)/1e3)};return F(),Y=requestAnimationFrame($),{pourAgain(){v&&(ne(),q=0,z=performance.now())},setActive(e){J=e},onFirstStir(e){R=e},destroy(){cancelAnimationFrame(Y),window.removeEventListener(`pointermove`,U),window.removeEventListener(`pointerdown`,W),window.removeEventListener(`pointerup`,G);for(let t of[`touchstart`,`touchmove`,`touchend`,`touchcancel`])e.removeEventListener(t,K)}}}export{r as t};