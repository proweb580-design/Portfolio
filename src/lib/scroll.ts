import { SECTIONS } from '../store'

/**
 * Continuous section index for the viewport center: 0 = hero, 1 = skills, 2 = projects, 3 = contact.
 * 1.5 means the viewport center is halfway between the centers of skills and projects.
 * Reads the DOM every call (cheap: 5 rects), so it is always correct after resizes.
 */
export function getSectionProgress(): number {
  const mid = window.innerHeight / 2
  const centers = SECTIONS.map((id) => {
    const r = document.getElementById(id)?.getBoundingClientRect()
    // a page without these sections (resume.html) stays at progress 0
    return r ? r.top + r.height / 2 : Infinity
  })
  // services extend the hero: progress stays 0 (keyboard in its hero pose) until the last services screen
  const services = document.getElementById('services')?.getBoundingClientRect()
  if (services) centers[0] = services.bottom - mid
  if (mid <= centers[0]) return 0
  for (let i = 0; i < centers.length - 1; i++) {
    if (mid <= centers[i + 1]) return i + (mid - centers[i]) / (centers[i + 1] - centers[i] || 1)
  }
  return centers.length - 1
}

/** px the pinned services track has slid left (0 when services is a plain vertical list) */
export function getServicesShift(): number {
  const r = document.getElementById('services-track')?.getBoundingClientRect()
  return r ? Math.max(0, -r.left) : 0
}
