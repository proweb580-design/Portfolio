export type Pose = { x: number; y: number; s: number; rx: number; ry: number }

/**
 * Key poses for progress 0..3 (hero / skills / projects / contact), measured from the reference frames.
 * x, y: offset of the keyboard centre from the viewport centre, as a fraction of viewport width / height.
 * s: size (1 ≈ fills the skills viewport). rx: tilt toward the camera (π/2 = top-down). ry: yaw around the keyboard's own vertical axis.
 */
export const DESKTOP: Pose[] = [
  { x: 0.2, y: 0.02, s: 0.56, rx: 1.25, ry: 0 },
  { x: 0, y: 0, s: 0.92, rx: 0.72, ry: -0.7 },
  { x: 0.06, y: 0.12, s: 0.72, rx: 0.75, ry: 1.08 },
  { x: 0.2, y: 0.04, s: 0.62, rx: 0.75, ry: 3.68 },
]
// narrow screens: centred, kept clear of the stacked text; same rotations so the cat lines up
export const MOBILE: Pose[] = [
  { x: 0, y: 0.335, s: 0.48, rx: 1.25, ry: 0 },
  { x: 0, y: -0.2, s: 1.15, rx: 0.72, ry: -0.7 },
  { x: 0, y: 0.2, s: 0.85, rx: 0.75, ry: 1.08 },
  { x: 0, y: 0.3, s: 0.6, rx: 0.75, ry: 3.68 },
]
// extra tumble per transition (scaled by sin(π·t)); the middle one passes edge-on like the fast-scroll frame
export const TUMBLE: [number, number, number][] = [
  [0.35, -0.5, 0.55],
  [-0.95, 0.35, 0.6],
  [-0.55, 0.5, -0.7],
]
