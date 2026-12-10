import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { sampleGlyphPoints } from './sampleText.js'
import { scrollState } from './scrollState.js'

const COUNT = 26000
const STACK_Y = -10
const WORK_Y = -20
const CONTACT_Y = -40

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uLang;
  uniform float uStage;
  uniform float uIntro;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uMouse;
  attribute vec3 aNameA;
  attribute vec3 aNameB;
  attribute vec3 aStack;
  attribute vec3 aWork;
  attribute vec3 aContact;
  attribute vec3 aDir;
  attribute float aRand;
  varying float vAlpha;
  varying float vMix;
  varying float vY;

  float ease(float t){ return t * t * (3.0 - 2.0 * t); }

  void main() {
    vec3 namePos = mix(aNameA, aNameB, ease(uLang));
    float w1 = ease(clamp(uStage, 0.0, 1.0));
    float w2 = ease(clamp(uStage - 1.0, 0.0, 1.0));
    float w3 = ease(clamp(uStage - 2.0, 0.0, 1.0));

    vec3 p = namePos;
    p = mix(p, aStack, w1);
    p = mix(p, aWork, w2);
    p = mix(p, aContact, w3);

    float travel = w1 * (1.0 - w1) * 4.0 + w2 * (1.0 - w2) * 4.0 + w3 * (1.0 - w3) * 4.0;
    p += aDir * travel * (0.5 + aRand * 2.2);

    p.x += sin(uTime * 0.32 + aRand * 22.0) * 0.026;
    p.y += cos(uTime * 0.26 + aRand * 19.0) * 0.028;
    p.z += sin(uTime * 0.21 + aRand * 13.0) * 0.045;

    vec3 toMouse = p - uMouse;
    float md = length(toMouse);
    float push = smoothstep(2.6, 0.0, md);
    p += normalize(toMouse + 0.0001) * push * push * (1.4 + aRand * 1.2);

    float introT = ease(clamp((uIntro - aRand * 0.18) / 0.82, 0.0, 1.0));
    p.z -= (1.0 - introT) * (4.5 + aRand * 9.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = uSize * (0.55 + aRand * 1.5) * uPixelRatio;
    gl_PointSize = size * (11.0 / max(0.001, -mv.z));

    float flight = max(max(w1 * (1.0 - w1), w2 * (1.0 - w2)), w3 * (1.0 - w3)) * 4.0;
    vAlpha = (0.34 + aRand * 0.66) * introT * (1.0 - 0.62 * flight);
    vMix = aRand;
    vY = p.y - (aStack.y * w1);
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

function fillFrom(src, jitter, out, offset, n, step) {
  const count = src.length / 3
  if (count === 0) {
    for (let i = 0; i < n; i++) {
      out[offset + i * 3] = 0
      out[offset + i * 3 + 1] = 0
      out[offset + i * 3 + 2] = 0
    }
    return
  }
  for (let i = 0; i < n; i++) {
    const k = Math.floor(Math.random() * count) * 3
    out[offset + i * 3] = src[k] + (Math.random() - 0.5) * jitter
    out[offset + i * 3 + 1] = src[k + 1] + (Math.random() - 0.5) * jitter
    out[offset + i * 3 + 2] = src[k + 2] + (Math.random() - 0.5) * jitter
  }
}

export default function NameParticles() {
  const group = useRef()
  const scaleRef = useRef(1)
  const introRef = useRef(0)
  const { size, gl, camera } = useThree()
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

    // stage 1: four floating sheets where the stack lives
    const stack = []
    for (let layer = 0; layer < 4; layer++) {
      const y = STACK_Y + (layer - 1.5) * 1.35
      const per = 2600
      for (let i = 0; i < per; i++) {
        const u = Math.random() - 0.5
        const v = Math.random() - 0.5
        stack.push(u * 6.2, y + (Math.random() - 0.5) * 0.06, v * 3.4)
      }
    }

    // stage 2: one ring cloud per project
    const work = []
    const xs = narrow ? [-1.3, 1.3, -1.3, 1.3] : [-4.7, -1.6, 1.6, 4.7]
    const ys = narrow ? [1.1, 0.9, -1.1, -1.3] : [0.15, -0.2, 0.2, -0.1]
    for (let c = 0; c < 4; c++) {
      for (let i = 0; i < 2800; i++) {
        const a = Math.random() * Math.PI * 2
        const r = 0.42 + Math.random() * 0.5
        work.push(xs[c] + Math.cos(a) * r, WORK_Y + ys[c] + Math.sin(a) * r * 0.75, (Math.random() - 0.5) * 0.5)
      }
    }

    // stage 3: the contact mark
    const at = sampleGlyphPoints({
      text: '@',
      family: '"Space Grotesk", sans-serif',
      weight: 700,
      width: 900,
      height: 900,
      step: 2,
      worldWidth: 4.6
    })
    const contact = []
    for (let i = 0; i < at.positions.length / 3; i++) {
      contact.push(at.positions[i * 3], at.positions[i * 3 + 1] + CONTACT_Y, at.positions[i * 3 + 2])
    }

    const n = COUNT
    const nameA = new Float32Array(n * 3)
    const nameB = new Float32Array(n * 3)
    const stackArr = new Float32Array(n * 3)
    const workArr = new Float32Array(n * 3)
    const contactArr = new Float32Array(n * 3)
    const dir = new Float32Array(n * 3)
    const rand = new Float32Array(n)

    fillFrom(en.positions, en.jitter, nameA, 0, n)
    fillFrom(ar.positions, ar.jitter, nameB, 0, n)
    fillFrom(stack, 0.05, stackArr, 0, n)
    fillFrom(work, 0.04, workArr, 0, n)
    fillFrom(contact, 0.04, contactArr, 0, n)

    for (let i = 0; i < n; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      dir[i * 3] = Math.sin(phi) * Math.cos(theta)
      dir[i * 3 + 1] = Math.sin(phi) * Math.sin(theta)
      dir[i * 3 + 2] = Math.cos(phi)
      rand[i] = Math.random()
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(nameA.slice(), 3))
    geo.setAttribute('aNameA', new THREE.BufferAttribute(nameA, 3))
    geo.setAttribute('aNameB', new THREE.BufferAttribute(nameB, 3))
    geo.setAttribute('aStack', new THREE.BufferAttribute(stackArr, 3))
    geo.setAttribute('aWork', new THREE.BufferAttribute(workArr, 3))
    geo.setAttribute('aContact', new THREE.BufferAttribute(contactArr, 3))
    geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))

    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uLang: { value: 0 },
        uStage: { value: 0 },
        uIntro: { value: 0 },
        uSize: { value: narrow ? 1.7 : 1.55 },
        uPixelRatio: { value: 1 },
        uMouse: { value: new THREE.Vector3(0, 0, 4) },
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
    const d = Math.min(delta, 0.05)
    material.uniforms.uTime.value = state.clock.elapsedTime
    material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2)

    const langTarget = scrollState.lang === 'ar' ? 1 : 0
    material.uniforms.uLang.value += (langTarget - material.uniforms.uLang.value) * Math.min(1, d * 3.2)

    const stageTarget = Math.min(3, Math.max(0, scrollState.f))
    material.uniforms.uStage.value += (stageTarget - material.uniforms.uStage.value) * Math.min(1, d * 2.6)

    introRef.current += d * 1.9
    if (introRef.current >= 1 && !scrollState.introDone) scrollState.introDone = true
    material.uniforms.uIntro.value = Math.min(1, introRef.current)

    const aspect = size.width / Math.max(1, size.height)
    const camZ = 11.2 * (aspect < 1.05 ? 1.3 : 1)
    const visibleW = 2 * camZ * Math.tan((45 * Math.PI) / 360) * aspect
    const targetScale = Math.min(1, (visibleW * 0.9) / 11.4)
    scaleRef.current += (targetScale - scaleRef.current) * Math.min(1, d * 6)
    if (group.current) group.current.scale.setScalar(scaleRef.current)

    const stage = material.uniforms.uStage.value
    const stageY = stage < 1 ? 0 : stage < 2 ? STACK_Y : stage < 3 ? WORK_Y : CONTACT_Y
    const halfH = camZ * Math.tan((45 * Math.PI) / 360)
    material.uniforms.uMouse.value.set(
      state.pointer.x * visibleW * 0.5,
      stageY + state.pointer.y * halfH,
      1.5
    )
  })

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
