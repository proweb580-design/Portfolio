import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { drawCat, drawPaw, KEY_TOP } from './assets'
import { smoothstep } from './motion'
import type { Pose } from './poses'

type Props = {
  live: { progress: number }
  press: (i: number, hold?: number) => void
  /** keyboard pose in the projects section: the cat faces the camera in that pose */
  pose: Pose
}

// keyboard-local anchor behind the far column (col 3, local +X) — the column the paws tap
const ANCHOR = new THREE.Vector3(2.5, 0.3, 0.45)
const PAW_KEYS = [
  [0, 1, 2],
  [3, 4, 5],
].map((rows) => rows.map((r) => r * 4 + 3))
const PAW_ROWS = [1, 4]

/** Lives inside the keyboard group, so it follows every pose; visible around progress 2. */
export default function BongoCat({ live, press, pose }: Props) {
  const group = useRef<THREE.Group>(null)
  const paws = useRef<(THREE.Mesh | null)[]>([])
  const taps = useRef([0, 0])

  const cat = useMemo(() => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.rx, pose.ry, 0))
    // paw rest positions in cat space (x right, y up, z toward the camera in the projects pose)
    const pawBase = PAW_ROWS.map((r) =>
      new THREE.Vector3(1.5, KEY_TOP, r - 2.5).sub(ANCHOR).applyQuaternion(q).add(new THREE.Vector3(0, 0.3, 0.6)),
    )
    const body = new THREE.MeshBasicMaterial({ map: drawCat(), transparent: true, depthWrite: false, toneMapped: false })
    const paw = new THREE.MeshBasicMaterial({
      map: drawPaw(),
      side: THREE.DoubleSide, // the right paw is mirrored with a negative scale
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    })
    const plane = new THREE.PlaneGeometry(1, 1)
    const bodyPos = new THREE.Vector3((pawBase[0].x + pawBase[1].x) / 2 + 0.55, (pawBase[0].y + pawBase[1].y) / 2 + 0.95, -0.8)
    return { quaternion: q.clone().invert(), pawBase, body, paw, plane, bodyPos }
  }, [pose])

  useEffect(
    () => () => {
      cat.body.map?.dispose()
      cat.paw.map?.dispose()
      cat.body.dispose()
      cat.paw.dispose()
      cat.plane.dispose()
    },
    [cat],
  )

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const p = live.progress
    // only while the keyboard holds the projects pose (see the dwell in Keyboard.tsx)
    const c = smoothstep(1.6, 1.72, p) * (1 - smoothstep(2.3, 2.42, p))
    g.visible = c > 0.002
    if (!g.visible) return
    g.scale.setScalar(0.6 + 0.4 * c)
    cat.body.opacity = cat.paw.opacity = c

    const t = state.clock.elapsedTime
    for (let j = 0; j < 2; j++) {
      // each paw taps twice a second, half a beat apart: 4 taps/s in total
      const ph = t * 2 + j * 0.5
      const lift = (0.5 + 0.5 * Math.cos(ph * Math.PI * 2)) ** 0.6
      const n = Math.floor(ph + 0.5)
      if (n !== taps.current[j]) {
        taps.current[j] = n
        if (c > 0.5) press(PAW_KEYS[j][Math.floor(Math.random() * 3)], 0.1)
      }
      const m = paws.current[j]
      if (m) m.position.set(cat.pawBase[j].x, cat.pawBase[j].y + lift * 0.32, cat.pawBase[j].z)
    }
  })

  return (
    <group ref={group} position={ANCHOR} quaternion={cat.quaternion} visible={false}>
      <mesh geometry={cat.plane} material={cat.body} position={cat.bodyPos} scale={[5, 3.75, 1]} />
      {[0, 1].map((j) => (
        <mesh
          key={j}
          ref={(el) => {
            paws.current[j] = el
          }}
          geometry={cat.plane}
          material={cat.paw}
          scale={[j ? -0.74 : 0.74, 0.74, 1]}
          renderOrder={3}
        />
      ))}
    </group>
  )
}
