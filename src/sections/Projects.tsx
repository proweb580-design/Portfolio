import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import { projects, skills, type Project } from '../data'
import { reveal } from '../components/motion'

export default function Projects() {
  const [open, setOpen] = useState<Project | null>(null)
  const close = useCallback(() => setOpen(null), [])

  return (
    <MotionConfig reducedMotion="user">
      <section id="projects" className="relative min-h-[130vh] px-6 pb-48 pt-24 md:px-10">
        <motion.h2
          {...reveal()}
          className="metal-text text-center font-display text-[clamp(2.5rem,5.5vw,4.5rem)] leading-none"
        >
          Проекты
        </motion.h2>

        {/* upper part of the viewport belongs to the 3D keyboard + cat */}
        <ul className="mx-auto mt-[40vh] grid max-w-7xl gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-[50vh] lg:grid-cols-3">
          {projects.map((p, i) => (
            <motion.li key={p.title} {...reveal((i % 3) * 0.1)}>
              <Card project={p} onOpen={() => setOpen(p)} />
            </motion.li>
          ))}
        </ul>

        {/* portal: <main> is its own stacking context below the fixed header */}
        {createPortal(<AnimatePresence>{open && <Modal project={open} onClose={close} />}</AnimatePresence>, document.body)}
      </section>
    </MotionConfig>
  )
}

function Card({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const reduce = useReducedMotion()

  // tilt via CSS variables: no React re-render per pointer move
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`)
    el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`)
  }
  const onLeave = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
  }

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group block w-full overflow-hidden rounded-xl border border-white/10 bg-black/40 text-left backdrop-blur-[2px] transition-[transform,box-shadow,border-color] duration-300 [transform:perspective(900px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] hover:border-white/25 hover:shadow-[0_18px_60px_-15px_rgba(255,255,255,0.22)] hover:[transform:perspective(900px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))_translateY(-8px)] motion-reduce:transition-none"
    >
      <div className="relative aspect-[16/10]">
        <img src={project.image} alt="" loading="lazy" className="size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 via-35% to-transparent" />
        <div className="absolute inset-x-4 bottom-4">
          <h3 className="font-display text-lg leading-tight text-white md:text-xl">{project.title}</h3>
          <span className="mt-2 inline-block rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-black">{project.tag}</span>
        </div>
      </div>
    </button>
  )
}

function Modal({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    const html = document.documentElement
    html.style.overflow = 'hidden'
    dialog.current?.querySelector<HTMLElement>('button')?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !dialog.current) return
      // focus trap-lite: wrap Tab between first and last focusable
      const items = dialog.current.querySelectorAll<HTMLElement>('a[href], button')
      const first = items[0]
      const last = items[items.length - 1]
      const target = e.shiftKey ? (document.activeElement === first ? last : null) : document.activeElement === last ? first : null
      if (target) {
        e.preventDefault()
        target.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      html.style.overflow = ''
      prevFocus?.focus()
    }
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-panel text-left shadow-2xl"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-black/60 text-white hover:bg-black"
        >
          <svg viewBox="0 0 24 24" className="size-4 stroke-current" fill="none" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <img src={project.image} alt={`Скриншот проекта «${project.title}»`} className="aspect-[16/10] w-full object-cover" />
        <div className="p-6 md:p-8">
          <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-black">{project.tag}</span>
          <h3 id="project-title" className="mt-3 font-display text-2xl text-white md:text-3xl">
            {project.title}
          </h3>
          <p className="mt-3 text-neutral-300">{project.description}</p>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Стек технологий">
            {project.stack.map((id) => (
              <li
                key={id}
                className="rounded-full px-3 py-1 text-xs font-bold text-white ring-1 ring-white/15"
                style={{ backgroundColor: skills[id].color }}
              >
                {skills[id].label}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer" className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black hover:bg-neutral-200">
                Демо ↗
              </a>
            )}
            {project.source && (
              <a href={project.source} target="_blank" rel="noreferrer" className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white hover:border-white">
                Код ↗
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
