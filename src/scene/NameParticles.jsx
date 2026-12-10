import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { sampleGlyphPoints } from './sampleText.js'
import { scrollState, smoothstep } from './scrollState.js'

const COUNT = 30000

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uT;
  uniform float uDisperse;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute vec3 aDir;
  attribute float aRand;
  varying float vAlpha;
  varying float vMix;
  varying float vY;

  void main() {
    float t = clamp(uT * 1.7 - aRand * 0.7, 0.0, 1.0);
    t = smoothstep(0.0, 1.0, t);
    vec3 p = mix(aPosA, aPosB, t);

    float swirl = sin(t * 3.14159265);
    p += aDir * swirl * (0.35 + aRand * 1.1);

    p.x += sin(uTime * 0.32 + aRand * 22.0) * 0.028;
    p.y += cos(uTime * 0.26 + aRand * 19.0) * 0.03;
    p.z += sin(uTime * 0.21 + aRand * 13.0) * 0.05;

    p += aDir * uDisperse * (2.0 + aRand * 7.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = uSize * (0.55 + aRand * 1.5) * uPixelRatio;
    gl_PointSize = size * (11.0 / max(0.001, -mv.z));

    vAlpha = (0.34 + aRand * 0.66) * (1.0 - uDisperse * 0.85);
    vMix = aRand;
    vY = p.y;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vAlpha;
  varying float vMix;
  varying float vY;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.02, d);
    a = pow(a, 1.5);
    vec3 col = mix(uColorA, uColorB, smoothstep(-1.6, 1.5, vY) * 0.85 + vMix * 0.15);
    gl_FragColor = vec4(col, a * vAlpha * 0.92);
  }
`

export default function NameParticles() {
  const points = useRef()
  const group = useRef()
  const scaleRef = useRef(1)
  const { size, gl } = useThree()

  const narrow = size.width / Math.max(1, size.height) < 1.05

  const { geometry, material } = useMemo(() => {
    const en = sampleGlyphPoints({
      text: narrow ? ['AHMED', 'ELROBY'] : 'AHMED ELROBY',
      family: '"Space Grotesk", sans-serif',
      weight: 700,
      width: narrow ? 1100 : 1800,
      height: narrow ? 760 : 400,
      step: 2,
      worldWidth: narrow ? 9.4 : 11.4
    })
    const ar = sampleGlyphPoints({
      text: narrow ? ['أحمد', 'الروبي'] : 'أحمد الروبي',
      family: '"IBM Plex Sans Arabic", sans-serif',
      weight: 700,
      width: narrow ? 1100 : 1800,
      height: narrow ? 820 : 460,
      step: 2,
      worldWidth: narrow ? 8.8 : 10.6
    })

    const n = COUNT
    const posA = new Float32Array(n * 3)
    const posB = new Float32Array(n * 3)
    const dir = new Float32Array(n * 3)
    const rand = new Float32Array(n)

    const take = (src, jitter) => {
      const count = src.length / 3
      const k = Math.floor(Math.random() * count) * 3
      return [
        src[k] + (Math.random() - 0.5) * jitter,
        src[k + 1] + (Math.random() - 0.5) * jitter,
        src[k + 2] + (Math.random() - 0.5) * jitter
      ]
    }

    for (let i = 0; i < n; i++) {
      const a = take(en.positions, en.jitter)
      const b = take(ar.positions, ar.jitter)
      posA[i * 3] = a[0]
      posA[i * 3 + 1] = a[1]
      posA[i * 3 + 2] = a[2]
      posB[i * 3] = b[0]
      posB[i * 3 + 1] = b[1]
      posB[i * 3 + 2] = b[2]

      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      dir[i * 3] = Math.sin(phi) * Math.cos(theta)
      dir[i * 3 + 1] = Math.sin(phi) * Math.sin(theta)
      dir[i * 3 + 2] = Math.cos(phi)
      rand[i] = Math.random()
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(posA.slice(), 3))
    geo.setAttribute('aPosA', new THREE.BufferAttribute(posA, 3))
    geo.setAttribute('aPosB', new THREE.BufferAttribute(posB, 3))
    geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))

    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uT: { value: 0 },
        uDisperse: { value: 0 },
        uSize: { value: 1.55 },
        uPixelRatio: { value: 1 },
        uColorA: { value: new THREE.Color('#f0a03c') },
        uColorB: { value: new THREE.Color('#fff3dd') }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    })

    return { geometry: geo, material: mat }
  }, [narrow])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    material.uniforms.uTime.value = t
    material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2)

    const target = scrollState.lang === 'ar' ? 1 : 0
    material.uniforms.uT.value += (target - material.uniforms.uT.value) * Math.min(1, delta * 3.2)

    const disp = smoothstep(0.03, 0.5, scrollState.f)
    material.uniforms.uDisperse.value += (disp - material.uniforms.uDisperse.value) * 0.08

    const aspect = size.width / Math.max(1, size.height)
    const camZ = 11.2 * (aspect < 1.05 ? 1.3 : 1)
    const visibleW = 2 * camZ * Math.tan((45 * Math.PI) / 360) * aspect
    const targetScale = Math.min(1, (visibleW * 0.9) / 11.4)
    scaleRef.current += (targetScale - scaleRef.current) * Math.min(1, delta * 6)
    if (group.current) {
      group.current.scale.setScalar(scaleRef.current)
      group.current.rotation.y += (scrollState.mx * 0.16 - group.current.rotation.y) * 0.04
      group.current.rotation.x += (-scrollState.my * 0.1 - group.current.rotation.x) * 0.04
      group.current.position.z = -scrollState.f * 0.8
    }
  })

  return (
    <group ref={group}>
      <points ref={points} geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
