import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getSectionProgress } from '../lib/scroll'
import { reducedMotion } from './motion'

const COUNT = 1400

const vertexShader = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPx;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.6 + 0.4 * sin(uTime * (0.6 + aSeed * 2.4) + aSeed * 40.0);
    vAlpha = (0.2 + 0.8 * fract(aSeed * 7.13)) * tw;
    gl_PointSize = (1.0 + fract(aSeed * 3.1) + 1.4 * step(0.94, fract(aSeed * 13.7))) * uPx;
  }
`
const fragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vec3(1.0), smoothstep(0.5, 0.1, d) * vAlpha);
  }
`

/** sparse twinkling points spread in depth; drifts slowly and parallaxes with scroll and mouse */
export default function Starfield() {
  const group = useRef<THREE.Group>(null)
  const [geometry, material] = useMemo(() => {
    const pos = new Float32Array(COUNT * 3)
    const seed = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      // uniform on screen at every depth: spread grows with distance from the camera (z = 16, fov 30)
      const d = 8 + Math.random() * 60
      const h = d * 0.27
      pos[i * 3] = (Math.random() * 2 - 1) * h * 2.4
      pos[i * 3 + 1] = (Math.random() * 2 - 1) * h * 1.8
      pos[i * 3 + 2] = 16 - d
      seed[i] = Math.random()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { uTime: { value: 0 }, uPx: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return [g, m] as const
  }, [])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    material.uniforms.uTime.value = state.clock.elapsedTime
    material.uniforms.uPx.value = state.viewport.dpr
    const k = 1 - Math.exp(-3 * dt)
    g.position.x += (-state.pointer.x * 0.6 - g.position.x) * k
    g.position.y += (getSectionProgress() * 2.2 - state.pointer.y * 0.4 - g.position.y) * k
    if (!reducedMotion) g.rotation.z += dt * 0.004
  })

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
