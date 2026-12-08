import * as THREE from 'three'
import {
  siCss, siDocker, siExpress, siFirebase, siGit, siGithub, siHtml5, siLinux, siMongodb, siNextdotjs, siNginx,
  siNodedotjs, siNpm, siPostgresql, siPrettier, siReact, siTailwindcss, siVercel, siVim, siVuedotjs, siWordpress,
} from 'simple-icons'
import type { Skill } from '../data'

// shortcut: named imports keep the 5 MB simple-icons index out of the bundle; add an import here when data.ts gets a new slug
// (unknown slugs fall back to drawing skill.text / label)
const ICONS: Record<string, string> = Object.fromEntries(
  [siCss, siDocker, siExpress, siFirebase, siGit, siGithub, siHtml5, siLinux, siMongodb, siNextdotjs, siNginx,
    siNodedotjs, siNpm, siPostgresql, siPrettier, siReact, siTailwindcss, siVercel, siVim, siVuedotjs, siWordpress,
  ].map((i) => [i.slug, i.path]),
)

/** keycap top height (local units, key pitch = 1) */
export const KEY_TOP = 0.555

/**
 * Sculpted keycap: rounded-rect rings lofted from a wide base to a narrower, rounded top, closed by a top fan.
 * UVs are a planar top-down projection, so the logo texture lands on the top face and the sides show its border colour.
 * The logo "up" points to local -X, matching the video (logos read sideways in the top-down hero view).
 */
export const createKeycapGeometry = () =>
  loft(
    [
      [0, 0.455, 0.08],
      [0.34, 0.428, 0.1],
      [0.47, 0.402, 0.13],
      [0.53, 0.378, 0.14],
      [KEY_TOP, 0.34, 0.13],
    ],
    true,
  )

function loft(rings: [y: number, half: number, radius: number][], dish: boolean) {
  const SEG = 5
  const per = 4 * (SEG + 1)
  const pos: number[] = []
  for (const [y, h, r] of rings) {
    for (let c = 0; c < 4; c++) {
      const cx = (c === 0 || c === 3 ? 1 : -1) * (h - r)
      const cz = (c < 2 ? 1 : -1) * (h - r)
      for (let s = 0; s <= SEG; s++) {
        const a = ((c + s / SEG) * Math.PI) / 2
        pos.push(cx + r * Math.cos(a), y, cz + r * Math.sin(a))
      }
    }
  }
  const idx: number[] = []
  for (let k = 0; k < rings.length - 1; k++) {
    for (let j = 0; j < per; j++) {
      const a = k * per + j, b = k * per + ((j + 1) % per)
      const c = b + per, d = a + per
      idx.push(a, c, b, a, d, c)
    }
  }
  if (dish) {
    const top = pos.length / 3
    pos.push(0, KEY_TOP - 0.008, 0) // slight dish
    const last = (rings.length - 1) * per
    for (let j = 0; j < per; j++) idx.push(top, last + ((j + 1) % per), last + j)
  }

  const uv: number[] = []
  for (let i = 0; i < pos.length; i += 3) uv.push(0.5 - pos[i + 2] / 0.92, 0.5 - pos[i] / 0.92)

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export const TEXT_FONT = '"Archivo Black", "Arial Black", sans-serif'

/** keycap texture: body colour everywhere, logo (or heavy text) in the middle */
export function drawKeycap(ctx: CanvasRenderingContext2D, skill: Skill) {
  const S = ctx.canvas.width
  ctx.fillStyle = skill.color
  ctx.fillRect(0, 0, S, S)
  ctx.fillStyle = skill.iconColor
  const path = skill.icon ? ICONS[skill.icon] : undefined
  if (path) {
    const k = (S * 0.42) / 24
    ctx.save()
    ctx.translate(S / 2 - 12 * k, S / 2 - 12 * k)
    ctx.scale(k, k)
    ctx.fill(new Path2D(path))
    ctx.restore()
  } else {
    const text = skill.text ?? skill.label
    ctx.font = `${Math.round(S * (text.length > 2 ? 0.2 : 0.26))}px ${TEXT_FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, S / 2, S / 2 + S * 0.015, S * 0.62)
  }
}

export function canvasTexture(canvas: HTMLCanvasElement, anisotropy = 8) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = anisotropy
  return t
}

const INK = '#1b1b1f'
const FUR = '#f5f5f7'
const PINK = '#f5a9bd'

/** original simple "bongo" cat: white loaf with pointy ears, dot eyes, w-mouth, pink cheeks; bottom fades out */
export function drawCat() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 384
  const x = c.getContext('2d')!
  x.lineJoin = 'round'
  x.lineCap = 'round'

  x.beginPath()
  x.moveTo(36, 384)
  x.quadraticCurveTo(40, 190, 78, 150)
  x.lineTo(112, 34)
  x.lineTo(196, 108)
  x.quadraticCurveTo(256, 92, 316, 108)
  x.lineTo(400, 34)
  x.lineTo(434, 150)
  x.quadraticCurveTo(472, 190, 476, 384)
  x.closePath()
  x.fillStyle = FUR
  x.fill()
  x.strokeStyle = INK
  x.lineWidth = 7
  x.stroke()

  x.fillStyle = PINK
  for (const s of [1, -1]) {
    x.save()
    if (s < 0) {
      x.translate(512, 0)
      x.scale(-1, 1)
    }
    x.beginPath()
    x.moveTo(117, 66)
    x.lineTo(170, 110)
    x.lineTo(96, 140)
    x.closePath()
    x.fill()
    x.globalAlpha = 0.75
    x.beginPath()
    x.ellipse(160, 250, 24, 14, 0, 0, Math.PI * 2)
    x.fill()
    x.restore()
  }

  x.fillStyle = INK
  for (const ex of [204, 308]) {
    x.beginPath()
    x.arc(ex, 206, 13, 0, Math.PI * 2)
    x.fill()
  }
  x.strokeStyle = INK
  x.lineWidth = 6
  x.beginPath()
  x.arc(243, 232, 13, 0, Math.PI)
  x.moveTo(282, 232)
  x.arc(269, 232, 13, 0, Math.PI)
  x.stroke()

  // fade the flat bottom so no hard edge shows past the keyboard
  x.globalCompositeOperation = 'destination-in'
  const g = x.createLinearGradient(0, 270, 0, 384)
  g.addColorStop(0, '#000')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 384)
  return canvasTexture(c, 1)
}

/** white paw with pink toe beans */
export function drawPaw() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')!
  x.beginPath()
  x.ellipse(128, 132, 88, 104, 0, 0, Math.PI * 2)
  x.fillStyle = FUR
  x.fill()
  x.lineWidth = 8
  x.strokeStyle = INK
  x.stroke()
  x.fillStyle = PINK
  x.beginPath()
  x.ellipse(128, 160, 36, 30, 0, 0, Math.PI * 2)
  x.fill()
  for (const [px, py] of [[78, 98], [128, 72], [178, 98]]) {
    x.beginPath()
    x.ellipse(px, py, 17, 21, 0, 0, Math.PI * 2)
    x.fill()
  }
  return canvasTexture(c, 1)
}
