import { Canvas, createPortal, useFrame, useLoader, useThree } from '@react-three/fiber'
import { ShaderGradient } from '@shadergradient/react'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { glassRegistry } from '../glass/liquidGlass'
import { logoLayout } from './layout'
import { fragmentShader, vertexShader } from './logoShader'

// ShaderGradientCanvas applies this patch for newer three versions; we use our own <Canvas>.
const chunks = THREE.ShaderChunk as Record<string, string>
for (const k of ['uv2_pars_vertex', 'uv2_vertex', 'uv2_pars_fragment', 'encodings_fragment']) chunks[k] = ''

const TEX_PER_LOGO = 3072 / 2100
const BUILD_SECONDS = 6

// dev only: ?p=0.5 freezes the build at that progress, for reviewing stills
const debugP = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('p') ?? NaN) : NaN

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type SceneProps = {
  runId: number
  pointer: React.RefObject<{ x: number; y: number; inside: boolean; fine: boolean }>
  onBuilt: () => void
}

function Scene({ runId, pointer, onBuilt }: SceneProps) {
  const { gl, size, viewport, scene, camera } = useThree()
  const field = useLoader(THREE.TextureLoader, `${import.meta.env.BASE_URL}img/logo-field.png`)
  const reduced = useMemo(() => prefersReducedMotion(), [])

  const gradScene = useMemo(() => new THREE.Scene(), [])
  const gradCam = useMemo(() => {
    const c = new THREE.PerspectiveCamera(45, 1, 0.1, 1000)
    c.position.set(0, 0, 5)
    return c
  }, [])
  const fbo = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true })
    rt.texture.wrapS = rt.texture.wrapT = THREE.MirroredRepeatWrapping
    return rt
  }, [])
  useEffect(() => () => fbo.dispose(), [fbo])

  useEffect(() => {
    field.minFilter = THREE.LinearFilter
    field.magFilter = THREE.LinearFilter
    field.generateMipmaps = false
    field.colorSpace = THREE.NoColorSpace
    field.needsUpdate = true
  }, [field])

  const uniforms = useMemo(
    () => ({
      uGrad: { value: fbo.texture },
      uField: { value: field },
      uRes: { value: new THREE.Vector2() },
      uTexRect: { value: new THREE.Vector4() },
      uLogoH: { value: 1 },
      uTmax: { value: 3 },
      uP: { value: 0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(-1e4, -1e4) },
      uHover: { value: 0 },
    }),
    [fbo, field],
  )

  // built by hand so the uniforms object stays the one we mutate every frame
  const material = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false }),
    [uniforms],
  )
  useEffect(() => () => material.dispose(), [material])

  // geometry follows the viewport
  useEffect(() => {
    const dpr = viewport.dpr
    const { width: w, height: h } = size
    const { logoW, logoH, cy } = logoLayout(w, h)
    const texW = logoW * TEX_PER_LOGO
    uniforms.uRes.value.set(w * dpr, h * dpr)
    uniforms.uTexRect.value.set((w / 2) * dpr, (h - cy) * dpr, texW * dpr, (texW / 2) * dpr)
    uniforms.uLogoH.value = logoH * dpr
    const dx = Math.max(0, w / 2 - logoW / 2)
    const dy = Math.max(cy - logoH / 2, h - cy - logoH / 2)
    uniforms.uTmax.value = Math.hypot(dx, dy) / logoH + 1.4
    fbo.setSize(Math.ceil(w * dpr * 0.5), Math.ceil(h * dpr * 0.5))
    gradCam.aspect = w / h
    gradCam.updateProjectionMatrix()
  }, [size, viewport.dpr, uniforms, fbo, gradCam])

  const start = useRef<number | null>(null)
  const built = useRef(false)
  useEffect(() => {
    start.current = null
    built.current = false
  }, [runId])

  useFrame((state, delta) => {
    const now = state.clock.elapsedTime
    if (start.current === null) start.current = now
    const p = !Number.isNaN(debugP) ? debugP : reduced ? 1 : Math.min(1, (now - start.current) / BUILD_SECONDS)
    uniforms.uP.value = p
    uniforms.uTime.value = now
    if (p >= 1 && !built.current) {
      built.current = true
      onBuilt()
    }

    const ptr = pointer.current
    const dpr = viewport.dpr
    const want = p >= 1 && ptr.inside && ptr.fine ? 1 : 0
    uniforms.uHover.value += (want - uniforms.uHover.value) * Math.min(1, delta * 4)
    if (ptr.inside) {
      const m = uniforms.uMouse.value
      const tx = ptr.x * dpr
      const ty = (size.height - ptr.y) * dpr
      m.x += (tx - m.x) * Math.min(1, delta * 10)
      m.y += (ty - m.y) * Math.min(1, delta * 10)
    }

    gl.setRenderTarget(fbo)
    gl.render(gradScene, gradCam)
    gl.setRenderTarget(null)
    gl.render(scene, camera)
    glassRegistry.tick(gl.domElement)
  }, 1)

  return (
    <>
      {createPortal(
        <ShaderGradient
          control="props"
          type="plane"
          animate={reduced ? 'off' : 'on'}
          uTime={0}
          uSpeed={0.22}
          uStrength={2.8}
          uDensity={1.5}
          uFrequency={5.5}
          uAmplitude={1}
          color1="#c8662a"
          color2="#2b130b"
          color3="#e9c497"
          brightness={1.15}
          reflection={0.1}
          cAzimuthAngle={180}
          cPolarAngle={90}
          cDistance={3.2}
          cameraZoom={1}
          positionX={-1.4}
          positionY={0}
          positionZ={0}
          rotationX={0}
          rotationY={10}
          rotationZ={50}
          lightType="3d"
          grain="off"
          enableTransition={false}
        />,
        gradScene,
        { camera: gradCam },
      )}
      <mesh frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <primitive object={material} attach="material" />
      </mesh>
    </>
  )
}

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

type HeroCanvasProps = { runId: number; onBuilt: () => void; heroRef: React.RefObject<HTMLElement | null> }

export function HeroCanvas({ runId, onBuilt, heroRef }: HeroCanvasProps) {
  const [webgl] = useState(hasWebGL)
  const [visible, setVisible] = useState(true)
  const pointer = useRef({ x: 0, y: 0, inside: false, fine: false })

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 })
    io.observe(hero)
    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect()
      pointer.current.x = e.clientX - r.left
      pointer.current.y = e.clientY - r.top
      pointer.current.inside = true
      pointer.current.fine = e.pointerType === 'mouse'
    }
    const leave = () => (pointer.current.inside = false)
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', leave)
    return () => {
      io.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
    }
  }, [heroRef])

  useEffect(() => {
    if (!webgl) onBuilt()
  }, [webgl, onBuilt])

  if (!webgl) {
    return (
      <div className="hero-fallback" aria-hidden="true">
        <img src={`${import.meta.env.BASE_URL}img/presso-wordmark.png`} alt="" />
      </div>
    )
  }

  return (
    <Canvas
      className="hero-canvas"
      // camera-controls inside ShaderGradient listens on the canvas; keep it from taking the page's scroll
      style={{ pointerEvents: 'none' }}
      dpr={[1, 1.75]}
      linear
      flat
      frameloop={visible ? 'always' : 'never'}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor(new THREE.Color().setRGB(251 / 255, 240 / 255, 220 / 255, THREE.LinearSRGBColorSpace))}
    >
      <Suspense fallback={null}>
        <Scene runId={runId} pointer={pointer} onBuilt={onBuilt} />
      </Suspense>
    </Canvas>
  )
}
