import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { easing } from 'maath'
import * as THREE from 'three'
import { skillGrid, skills } from '../data'
import { useStore } from '../store'
import { getSectionProgress, getServicesShift } from '../lib/scroll'
import { canvasTexture, createKeycapGeometry, drawKeycap, TEXT_FONT } from './assets'
import { thock } from './sound'
import { clamp01, reducedMotion, smoothstep } from './motion'
import BongoCat from './BongoCat'
import { DESKTOP, MOBILE, TUMBLE } from './poses'

const PITCH = 1
const PRESS_DEPTH = -0.14
// contact section: random (and hovered) caps pop off their switch, tumble in the air and snap back in
const GRAVITY = 18
const back = (k: number) => 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2

type KeyState = { y: number; v: number; hover: boolean; until: number; ext: number; ev: number; tx: number; tz: number }

export default function Keyboard() {
  const gl = useThree((s) => s.gl)
  const clock = useThree((s) => s.clock)
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const keyGroups = useRef<(THREE.Group | null)[]>([])
  const keyMeshes = useRef<(THREE.Mesh | null)[]>([])

  const list = useMemo(() => skillGrid.flatMap((row, r) => row.map((id, c) => ({ skill: skills[id], r, c }))), [])
  const keys = useMemo<KeyState[]>(() => list.map(() => ({ y: 0, v: 0, hover: false, until: 0, ext: 0, ev: 0, tx: 0, tz: 0 })), [list])
  const live = useMemo(() => ({ progress: 0, raise: false, spin: 0, frames: 0, t0: Infinity, nextPop: 0 }), [])

  const assets = useMemo(() => {
    const geometry = createKeycapGeometry()
    // the switch left in the plate when a cap pops off: dark housing plus a red cross stem
    const housing = new THREE.BoxGeometry(0.56, 0.22, 0.56).translate(0, 0.11, 0)
    const cross = new THREE.BoxGeometry(0.26, 0.12, 0.07).translate(0, 0.28, 0)
    const housingMat = new THREE.MeshStandardMaterial({ color: '#1c1c22', roughness: 0.6 })
    const crossMat = new THREE.MeshStandardMaterial({ color: '#d6334a', roughness: 0.4 })
    const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy())
    const items = list.map(({ skill }) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 256
      const ctx = canvas.getContext('2d')!
      drawKeycap(ctx, skill)
      const map = canvasTexture(canvas, aniso)
      const material = new THREE.MeshPhysicalMaterial({ map, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 })
      return { ctx, map, material }
    })
    const plate = new THREE.MeshPhysicalMaterial({
      color: '#121216',
      roughness: 0.45,
      metalness: 0.2,
      clearcoat: 0.5,
      clearcoatRoughness: 0.3,
    })
    return { geometry, housing, cross, housingMat, crossMat, items, plate }
  }, [gl, list])

  useEffect(() => {
    let alive = true
    // text keys were drawn with a fallback font; redraw once the display font is available
    document.fonts
      ?.load(`64px ${TEXT_FONT}`)
      .then(() => {
        if (!alive) return
        list.forEach(({ skill }, i) => {
          drawKeycap(assets.items[i].ctx, skill)
          assets.items[i].map.needsUpdate = true
        })
      })
      .catch(() => {})
    return () => {
      alive = false
      assets.geometry.dispose()
      assets.housing.dispose()
      assets.cross.dispose()
      assets.housingMat.dispose()
      assets.crossMat.dispose()
      assets.plate.dispose()
      for (const it of assets.items) {
        it.map.dispose()
        it.material.dispose()
      }
      document.body.style.cursor = ''
    }
  }, [assets, list])

  const press = useCallback((i: number, hold = 0.16) => {
    keys[i].until = clock.elapsedTime + hold
  }, [keys, clock])

  // physical keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      const el = e.target as HTMLElement | null
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      // physical key (KeyV → v), so it works on a Russian layout too
      const k = e.code.replace(/^(Key|Digit)/, '').toLowerCase()
      if (!/^[a-z0-9]$/.test(k)) return
      let i = list.findIndex((x) => x.skill.key === k)
      if (i < 0) i = Math.floor(Math.random() * list.length)
      press(i)
      useStore.getState().setActiveSkill(list[i].skill.id)
      thock()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [list, press])

  // throw a seated cap up off its switch with a random tumble
  const launch = (s: KeyState) => {
    if (s.ext > 0.01) return
    s.ev = 5 + Math.random() * 1.5
    s.tx = (Math.random() - 0.5) * 1.4
    s.tz = (Math.random() - 0.5) * 1.4
  }

  const onOver = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    keys[i].hover = true
    if (live.raise) launch(keys[i])
    document.body.style.cursor = 'pointer'
    useStore.getState().setActiveSkill(list[i].skill.id)
  }
  const onOut = (i: number) => () => {
    keys[i].hover = false
    if (!keys.some((k) => k.hover)) document.body.style.cursor = ''
  }
  const onClick = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    press(i, 0.2)
    useStore.getState().setActiveSkill(list[i].skill.id)
    thock()
  }

  const target = useMemo(() => ({ pos: new THREE.Vector3(), rot: [0, 0, 0] as [number, number, number] }), [])

  useFrame((state, delta) => {
    const o = outer.current
    const g = inner.current
    if (!o || !g) return
    const dt = Math.min(delta, 1 / 20)
    const t = state.clock.elapsedTime

    // report ready after the first frame with textures has been drawn; start the intro as the preloader fades
    if (++live.frames === 2) {
      useStore.getState().setSceneReady()
      live.t0 = reducedMotion ? -Infinity : t + 0.45
    }

    // --- scroll choreography ---
    const p = Math.min(3, Math.max(0, getSectionProgress()))
    live.progress = p
    const P = state.size.width < 768 ? MOBILE : DESKTOP
    const seg = Math.min(2, Math.floor(p))
    // dwell near each section, move in between; the projects pose is held longer so the cat never shows mid-tumble
    const [e0, e1] = seg === 1 ? [0.05, 0.7] : seg === 2 ? [0.3, 0.95] : [0.1, 0.9]
    const e = smoothstep(e0, e1, p - seg)
    const a = P[seg], b = P[seg + 1]
    const mix = (u: number, v: number) => u + (v - u) * e
    const bump = reducedMotion ? 0 : Math.sin(Math.PI * e)
    const tb = TUMBLE[seg]
    const { width: W, height: H } = state.viewport
    const unit = Math.min(H / 8.6, W / 9)
    const hero = 1 - smoothstep(0, 0.6, p)
    const contact = smoothstep(2.4, 3, p)
    if (!reducedMotion && contact > 0.95) live.spin = ((live.spin + dt * 0.25 + Math.PI) % (Math.PI * 2)) - Math.PI

    const bob = reducedMotion ? 0 : Math.sin(t * 1.3) * 0.07 * unit * hero
    target.pos.set(mix(a.x, b.x) * W, mix(a.y, b.y) * H + bob, 0)
    // services: ride the pinned horizontal track out to the left, then fly back in on the way to skills
    const ride = seg === 0 ? Math.min(getServicesShift(), state.size.width) * (1 - e) : 0
    target.pos.x -= (ride * W) / state.size.width
    target.rot[0] = mix(a.rx, b.rx) + tb[0] * bump
    target.rot[1] = mix(a.ry, b.ry) + tb[1] * bump + live.spin * contact
    target.rot[2] = tb[2] * bump

    // first frame snaps into the pose of wherever the page was loaded
    const snap = live.frames === 1 ? 0 : 1
    const smooth = (reducedMotion ? 0.1 : 0.35) * snap
    easing.damp3(o.position, target.pos, smooth, dt)
    easing.damp3(o.scale, mix(a.s, b.s) * unit, smooth, dt)
    // small tilt toward the mouse in the hero (world axes, so it reads the same at any pose)
    const tilt = reducedMotion ? 0 : hero
    easing.dampE(o.rotation, [-state.pointer.y * 0.16 * tilt, state.pointer.x * 0.22 * tilt, 0], 0.3, dt)
    easing.dampE(g.rotation, target.rot, (reducedMotion ? 0.12 : 0.4) * snap, dt)

    const raise = (live.raise = contact > 0.5)
    if (raise && !reducedMotion && t > live.nextPop) {
      launch(keys[Math.floor(Math.random() * keys.length)])
      live.nextPop = t + 1.2 + Math.random() * 1.8
    }

    // --- keys: intro pop + springy press ---
    for (let i = 0; i < list.length; i++) {
      const kg = keyGroups.current[i]
      const km = keyMeshes.current[i]
      if (!kg || !km) continue
      const k = clamp01((t - live.t0 - 0.045 * (list[i].r + list[i].c)) / 0.55)
      kg.scale.setScalar(Math.max(0.0001, back(k)))
      kg.visible = k > 0
      const s = keys[i]
      const goal = (s.hover && !raise) || t < s.until ? PRESS_DEPTH : 0
      // fixed 1/120 s substeps: the stiff spring blows up with explicit steps at low frame rates
      for (let n = Math.ceil(dt * 120), h = dt / n; n > 0; n--) {
        s.v += ((goal - s.y) * 900 - s.v * 26) * h
        s.y += s.v * h
        // cap flight: gravity, then it lands back on its switch with a small bounce that also pushes the switch down
        s.ev -= GRAVITY * h
        s.ext += s.ev * h
        if (s.ext < 0) {
          s.ext = 0
          if (s.ev < -1.2) {
            s.v += s.ev * 0.7
            s.ev *= -0.28
          } else s.ev = 0
        }
      }
      km.position.y = s.y + s.ext + (1 - k) ** 3 * 1.6
      // tumble grows with height, so the cap always lands flat
      km.rotation.set(s.ext * s.tx, 0, s.ext * s.tz)
    }
  })

  return (
    <group ref={outer}>
      <group ref={inner}>
        <RoundedBox args={[4 * PITCH + 0.62, 0.36, 6 * PITCH + 0.62]} radius={0.16} smoothness={4} position-y={-0.18} material={assets.plate} />
        {list.map(({ skill, r, c }, i) => (
          <group
            key={skill.id}
            position={[(c - 1.5) * PITCH, 0, (r - 2.5) * PITCH]}
            ref={(el) => {
              keyGroups.current[i] = el
            }}
          >
            <mesh
              ref={(el) => {
                keyMeshes.current[i] = el
              }}
              geometry={assets.geometry}
              material={assets.items[i].material}
              onPointerOver={onOver(i)}
              onPointerOut={onOut(i)}
              onClick={onClick(i)}
            />
            <mesh geometry={assets.housing} material={assets.housingMat} />
            <mesh geometry={assets.cross} material={assets.crossMat} />
            <mesh geometry={assets.cross} material={assets.crossMat} rotation-y={Math.PI / 2} />
          </group>
        ))}
        <BongoCat live={live} press={press} pose={DESKTOP[2]} />
      </group>
    </group>
  )
}
