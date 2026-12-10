import * as THREE from 'three'
import { useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'

const AMBER = '#f0a03c'
const BONE = '#efe9df'

function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ---------- Muyassir: citation rings ---------- */
function MuyassirShape() {
  const ref = useRef()
  useFrame((s, d) => {
    if (ref.current) ref.current.rotation.y += d * 0.22
  })
  return (
    <group ref={ref}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} rotation={[Math.PI / 2 + i * 0.11, i * 0.42, 0]}>
          <torusGeometry args={[0.3 + i * 0.11, 0.0055, 6, 90]} />
          <meshBasicMaterial color={AMBER} transparent opacity={0.62 - i * 0.075} />
        </mesh>
      ))}
      <mesh>
        <icosahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial color="#fff6e6" emissive={AMBER} emissiveIntensity={2.4} roughness={0.4} />
      </mesh>
    </group>
  )
}

/* ---------- Trailmark: branching decision trail ---------- */
function TrailmarkShape() {
  const ref = useRef()
  const { segs, nodes } = useMemo(() => {
    const rnd = mulberry32(17)
    const segs = []
    const nodes = []
    const walk = (p, dir, len, depth) => {
      const end = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len]
      segs.push(...p, ...end)
      if (depth === 0) {
        nodes.push(end)
        return
      }
      for (let k = 0; k < 2; k++) {
        const nd = [dir[0] + (rnd() - 0.5) * 1.1, dir[1] + (rnd() - 0.5) * 0.7 + 0.35, dir[2] + (rnd() - 0.5) * 0.7]
        const l = Math.hypot(nd[0], nd[1], nd[2]) || 1
        walk(end, [nd[0] / l, nd[1] / l, nd[2] / l], len * 0.76, depth - 1)
      }
    }
    walk([0, -0.62, 0], [0, 1, 0], 0.62, 2)
    return { segs, nodes }
  }, [])

  useFrame((s, d) => {
    if (ref.current) ref.current.rotation.y += d * 0.16
  })

  return (
    <group ref={ref} position={[0, -0.05, 0]}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(segs), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={AMBER} transparent opacity={0.75} />
      </lineSegments>
      {nodes.map((n, i) => (
        <mesh key={i} position={n}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshBasicMaterial color="#fff2da" />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- MedLink: linked records ---------- */
function MedLinkShape() {
  const ref = useRef()
  useFrame((s, d) => {
    if (ref.current) {
      ref.current.rotation.y += d * 0.18
      ref.current.rotation.z += d * 0.05
    }
  })
  return (
    <group ref={ref}>
      <mesh>
        <torusGeometry args={[0.46, 0.011, 8, 90]} />
        <meshStandardMaterial color={BONE} emissive={AMBER} emissiveIntensity={0.55} metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0.5, 0]}>
        <torusGeometry args={[0.46, 0.011, 8, 90]} />
        <meshStandardMaterial color={BONE} emissive={AMBER} emissiveIntensity={0.55} metalness={0.9} roughness={0.22} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#fff2da" />
          </mesh>
        )
      })}
    </group>
  )
}

/* ---------- Clinic: records grid ---------- */
function ClinicShape() {
  const ref = useRef()
  useFrame((s, d) => {
    if (ref.current) ref.current.rotation.y += d * 0.2
  })
  return (
    <group ref={ref} position={[0, -0.15, 0]}>
      {Array.from({ length: 9 }).map((_, i) => {
        const x = ((i % 3) - 1) * 0.34
        const z = (Math.floor(i / 3) - 1) * 0.34
        const h = 0.28 + ((i * 7) % 5) * 0.16
        return (
          <mesh key={i} position={[x, h / 2, z]}>
            <boxGeometry args={[0.15, h, 0.15]} />
            <meshStandardMaterial
              color="#141821"
              metalness={0.8}
              roughness={0.3}
              emissive={AMBER}
              emissiveIntensity={0.35 + (i % 3) * 0.15}
            />
          </mesh>
        )
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[1.5, 1.5]} />
        <meshBasicMaterial color={AMBER} transparent opacity={0.06} />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(1.4, 0.001, 1.4)]} />
        <lineBasicMaterial color={AMBER} transparent opacity={0.3} />
      </lineSegments>
    </group>
  )
}

const SHAPES = {
  muyassir: MuyassirShape,
  trailmark: TrailmarkShape,
  medlink: MedLinkShape,
  clinic: ClinicShape
}

function ProjectObject({ project, position, active, hovered, onHover, onSelect }) {
  const group = useRef()
  const Shape = SHAPES[project.id]
  const isOn = active || hovered

  useFrame((state, delta) => {
    if (!group.current) return
    const target = isOn ? 1.18 : 1
    const s = group.current.scale.x + (target - group.current.scale.x) * Math.min(1, delta * 6)
    group.current.scale.setScalar(s)
    group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.7 + position[0]) * 0.05
    group.current.rotation.y += (state.pointer.x * 0.25 - group.current.rotation.y) * 0.02
  })

  return (
    <group ref={group} position={[position[0], position[1], position[2] || 0]}>
      <group
        onPointerOver={(e) => { e.stopPropagation(); onHover(project.id) }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => { e.stopPropagation(); onSelect(project.id) }}
      >
        <Shape />
      </group>
      <Html position={[0, -0.92, 0]} center zIndexRange={[8, 0]} style={{ pointerEvents: 'none' }}>
        <div className="obj-label" data-on={isOn ? '1' : '0'}>
          <span className="obj-name">{project.name}</span>
          <span className="obj-st">{project.status}</span>
        </div>
      </Html>
    </group>
  )
}

export default function WorkObjects({ projects, active, onSelect }) {
  const { size } = useThree()
  const [hovered, setHovered] = useState(null)

  const positions = useMemo(() => {
    const wide = size.width / Math.max(1, size.height) > 1.05
    if (wide) {
      return [
        [-4.7, 0.15, 0],
        [-1.6, -0.2, 0.4],
        [1.6, 0.2, -0.2],
        [4.7, -0.1, 0]
      ]
    }
    return [
      [-1.25, 1.15, 0],
      [1.25, 0.95, 0],
      [-1.25, -1.05, 0],
      [1.25, -1.3, 0]
    ]
  }, [size.width, size.height])

  return (
    <group position={[0, -20, 0]}>
      {projects.map((p, i) => (
        <ProjectObject
          key={p.id}
          project={p}
          position={positions[i]}
          active={active === p.id}
          hovered={hovered === p.id}
          onHover={setHovered}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}
