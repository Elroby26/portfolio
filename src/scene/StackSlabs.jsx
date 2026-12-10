import * as THREE from 'three'
import { useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { scrollState, smoothstep } from './scrollState.js'

const LABELS = ['01 Interface', '02 Server', '03 Data', '04 Tooling']

const gridVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const gridFrag = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    vec2 g = abs(fract(vUv * vec2(26.0, 14.0)) - 0.5);
    float line = smoothstep(0.46, 0.5, max(g.x, g.y));
    float d = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float border = smoothstep(0.028, 0.0, d);
    float a = line * 0.3 + border * 0.85;
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`

function Slab({ index, hovered, onHover }) {
  const ref = useRef()
  const baseY = (index - 1.5) * 1.0
  const spreadRef = useRef(0)

  const gridMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: gridVert,
        fragmentShader: gridFrag,
        uniforms: {
          uColor: { value: new THREE.Color('#f0a03c') },
          uOpacity: { value: 0.28 }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }),
    []
  )

  useFrame((state, delta) => {
    const f = scrollState.f
    const near = smoothstep(0.45, 0.95, f) * (1 - smoothstep(1.35, 1.9, f))
    spreadRef.current += (near - spreadRef.current) * Math.min(1, delta * 4)
    const s = spreadRef.current

    const target = baseY * (0.45 + s * 1.35) + (hovered ? 0.3 : 0)
    if (ref.current) {
      ref.current.position.y += (target - ref.current.position.y) * Math.min(1, delta * 5)
      ref.current.position.x = Math.sin(state.clock.elapsedTime * 0.5 + index) * 0.04
    }
    gridMat.uniforms.uOpacity.value += ((hovered ? 0.8 : 0.26) - gridMat.uniforms.uOpacity.value) * 0.1
  })

  return (
    <group ref={ref} position={[0, baseY, 0]}>
      <mesh
        onPointerOver={(e) => { e.stopPropagation(); onHover(index) }}
        onPointerOut={() => onHover(-1)}
      >
        <boxGeometry args={[6.4, 0.07, 3.5]} />
        <meshStandardMaterial
          color="#11151d"
          metalness={0.85}
          roughness={0.28}
          transparent
          opacity={0.72}
          emissive="#f0a03c"
          emissiveIntensity={hovered ? 0.14 : 0.03}
        />
      </mesh>

      <mesh position={[0, 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]} material={gridMat}>
        <planeGeometry args={[6.4, 3.5]} />
      </mesh>

      <lineSegments position={[0, 0.02, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(6.4, 0.07, 3.5)]} />
        <lineBasicMaterial color="#f0a03c" transparent opacity={hovered ? 0.9 : 0.34} />
      </lineSegments>

      <Html position={[0, 0.14, 1.98]} center zIndexRange={[8, 0]} style={{ pointerEvents: 'none' }}>
        <div className="slab-label" data-on={hovered ? '1' : '0'}>
          {LABELS[index]}
        </div>
      </Html>
    </group>
  )
}

export default function StackSlabs({ onHoverLayer }) {
  const group = useRef()
  const { size } = useThree()
  const [hovered, setHovered] = useState(-1)

  useFrame((state) => {
    const f = scrollState.f
    const near = smoothstep(0.45, 0.95, f) * (1 - smoothstep(1.35, 1.9, f))
    if (group.current) {
      const aspect = size.width / Math.max(1, size.height)
      const targetScale = Math.min(1, Math.max(0.5, aspect / 1.35))
      group.current.scale.setScalar(group.current.scale.x + (targetScale - group.current.scale.x) * 0.08)
      group.current.rotation.y = -0.6 + Math.sin(state.clock.elapsedTime * 0.12) * 0.035 + scrollState.mx * 0.05
      group.current.rotation.x = 0.05 + scrollState.my * 0.02
      group.current.position.y = -10 - (1 - near) * 0.5
    }
  })

  const handleHover = (i) => {
    setHovered(i)
    if (onHoverLayer) onHoverLayer(i)
  }

  return (
    <group ref={group} position={[0, -10, 0]}>
      {[0, 1, 2, 3].map((i) => (
        <Slab key={i} index={i} hovered={hovered === i} onHover={handleHover} />
      ))}
    </group>
  )
}
