import * as THREE from 'three'
import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing'
import NameParticles from './NameParticles.jsx'
import StackSlabs from './StackSlabs.jsx'
import WorkObjects from './WorkObjects.jsx'
import { Glows, Dust, Globe, ContactRing } from './Extras.jsx'
import { scrollState, smoothstep, clamp } from './scrollState.js'

const KEYS = [
  { pos: [0, 0, 11.2], look: [0, 0, 0] },
  { pos: [3.7, -5.2, 9.8], look: [0, -9.7, 0] },
  { pos: [0, -19.4, 10.8], look: [0, -20, 0] },
  { pos: [0, -29.4, 10.4], look: [0, -30, 0] },
  { pos: [0, -39.5, 10.8], look: [0, -40, 0] }
]

function CameraRig() {
  const { camera, size } = useThree()
  const cur = useRef({ pos: new THREE.Vector3(0, 0, 11.2), look: new THREE.Vector3(0, 0, 0) })

  useFrame((state, delta) => {
    const f = clamp(scrollState.f, 0, KEYS.length - 1)
    const i = Math.min(KEYS.length - 2, Math.floor(f))
    const t = smoothstep(0, 1, f - i)
    const a = KEYS[i]
    const b = KEYS[i + 1]

    const isNarrow = size.width / Math.max(1, size.height) < 1.05
    const narrow = isNarrow ? 1.3 : 1
    const px = (a.pos[0] + (b.pos[0] - a.pos[0]) * t) * (narrow > 1 ? 1.2 : 1)
    const py = a.pos[1] + (b.pos[1] - a.pos[1]) * t
    const pz = (a.pos[2] + (b.pos[2] - a.pos[2]) * t) * narrow
    const lx = a.look[0] + (b.look[0] - a.look[0]) * t
    const ly = a.look[1] + (b.look[1] - a.look[1]) * t - (isNarrow ? 1.75 : 0)
    const lz = a.look[2] + (b.look[2] - a.look[2]) * t

    const k = Math.min(1, delta * 3.2)
    cur.current.pos.x += (px + scrollState.mx * 0.55 - cur.current.pos.x) * k
    cur.current.pos.y += (py - scrollState.my * 0.35 - cur.current.pos.y) * k
    cur.current.pos.z += (pz - cur.current.pos.z) * k
    cur.current.look.x += (lx - cur.current.look.x) * k
    cur.current.look.y += (ly - cur.current.look.y) * k
    cur.current.look.z += (lz - cur.current.look.z) * k

    camera.position.copy(cur.current.pos)
    camera.lookAt(cur.current.look)
  })
  return null
}

export default function Scene({ projects, active, onSelect, onHoverLayer }) {
  return (
    <Canvas
      className="scene"
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 11.2], fov: 45, near: 0.1, far: 140 }}
    >
      <color attach="background" args={['#07080b']} />
      <fog attach="fog" args={['#07080b', 17, 46]} />

      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 7, 9]} intensity={1.1} color="#ffd9a8" />
      <pointLight position={[-7, 3, 7]} intensity={55} color="#5f7cff" distance={40} decay={2} />
      <pointLight position={[7, -6, 8]} intensity={35} color="#f0a03c" distance={34} decay={2} />

      <CameraRig />
      <Glows />
      <Dust />
      <NameParticles />
      <StackSlabs onHoverLayer={onHoverLayer} />
      <WorkObjects projects={projects} active={active} onSelect={onSelect} />
      <Globe />
      <ContactRing />

      <EffectComposer disableNormalPass multisampling={0}>
        <Bloom intensity={0.55} luminanceThreshold={0.34} luminanceSmoothing={0.28} mipmapBlur radius={0.55} />
        <Noise opacity={0.025} premultiply />
        <Vignette offset={0.28} darkness={0.72} />
      </EffectComposer>
    </Canvas>
  )
}
