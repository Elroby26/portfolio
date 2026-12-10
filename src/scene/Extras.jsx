import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

function radialTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(240,160,60,0.55)')
  g.addColorStop(0.45, 'rgba(240,160,60,0.12)')
  g.addColorStop(1, 'rgba(240,160,60,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function Glows() {
  const tex = useMemo(() => radialTexture(), [])
  return (
    <group>
      {[0, -10, -20, -30, -40].map((y, i) => (
        <mesh key={y} position={[0, y, -7]} scale={i === 0 ? 1 : 0.85}>
          <planeGeometry args={[22, 15]} />
          <meshBasicMaterial map={tex} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  )
}

export function Dust({ count = 1500 }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30
      pos[i * 3 + 1] = 12 - Math.random() * 58
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [count])

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.03) * 0.05
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.4
    }
  })

  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <pointsMaterial color="#efe9df" size={0.02} sizeAttenuation transparent opacity={0.22} depthWrite={false} />
    </points>
  )
}

export function Globe() {
  const group = useRef()
  const marker = useRef()
  const R = 1.75

  const geo = useMemo(() => {
    const n = 2200
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = i * 2.399963229728653
      pos[i * 3] = Math.cos(theta) * r * R
      pos[i * 3 + 1] = y * R
      pos[i * 3 + 2] = Math.sin(theta) * r * R
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])

  const egypt = useMemo(() => {
    const lat = 31.03
    const lon = 30.47
    const phi = ((90 - lat) * Math.PI) / 180
    const theta = ((lon + 180) * Math.PI) / 180
    return [-R * Math.sin(phi) * Math.cos(theta), R * Math.cos(phi), R * Math.sin(phi) * Math.sin(theta)]
  }, [])

  useFrame((state, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.07
    if (marker.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.25
      marker.current.scale.setScalar(s)
    }
  })

  return (
    <group ref={group} position={[0, -30, 0]}>
      <points geometry={geo} frustumCulled={false}>
        <pointsMaterial color="#efe9df" size={0.016} sizeAttenuation transparent opacity={0.42} depthWrite={false} />
      </points>
      <mesh position={egypt}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color="#f0a03c" />
      </mesh>
      <mesh ref={marker} position={egypt}>
        <ringGeometry args={[0.07, 0.085, 32]} />
        <meshBasicMaterial color="#f0a03c" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

export function ContactRing() {
  const ref = useRef()
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.z += delta * 0.12
      ref.current.rotation.x = 0.5 + Math.sin(state.clock.elapsedTime * 0.3) * 0.08
    }
  })
  return (
    <group ref={ref} position={[0, -40, 0]}>
      <mesh>
        <torusGeometry args={[2.6, 0.004, 6, 200]} />
        <meshBasicMaterial color="#f0a03c" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[0.6, 0, 0]}>
        <torusGeometry args={[3.2, 0.003, 6, 200]} />
        <meshBasicMaterial color="#efe9df" transparent opacity={0.18} />
      </mesh>
    </group>
  )
}
