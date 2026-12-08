import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { MotionConfig, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { config, services, type Service } from '../data'
import { reveal } from '../components/motion'

const icons: Record<Service['icon'], ReactNode> = {
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3z" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" />
      <path d="M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5" />
    </>
  ),
  send: <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3z" />,
  layers: <path d="M12 3 3 7.5l9 4.5 9-4.5L12 3zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5" />,
}

const label = 'text-xs font-bold uppercase tracking-[0.2em] text-neutral-500'
const num = (n: number) => String(n).padStart(2, '0')

// pinned horizontal track only where there is room and the visitor accepts motion; otherwise a vertical list
const WIDE = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

function useMedia(query: string) {
  const [match, setMatch] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

export default function Services() {
  const wide = useMedia(WIDE)
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [travel, setTravel] = useState(0)
  const travelPx = useMotionValue(0)

  // how far the track slides so the last card stops at the right padding; the section is that much taller than the screen
  useLayoutEffect(() => {
    const t = track.current
    const measure = () => {
      const d = wide && t ? Math.max(0, t.offsetWidth - document.documentElement.clientWidth) : 0
      setTravel(d)
      travelPx.set(d)
    }
    measure()
    if (!wide || !t) return
    const ro = new ResizeObserver(measure)
    ro.observe(t)
    return () => ro.disconnect()
  }, [wide, travelPx])

  // scrolling down through the pinned section moves the track left 1:1; the spring adds the inertia seen in the reference
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  const x = useTransform(() => -smooth.get() * travelPx.get())

  return (
    <MotionConfig reducedMotion="user">
      {/* mobile: the hero-pose keyboard sits at the top of the screen, so a fading backdrop slides over it */}
      <section
        ref={section}
        id="services"
        style={wide ? { height: `calc(100vh + ${travel}px)` } : undefined}
        className={wide ? 'relative' : 'relative pb-16 pt-24 max-md:bg-[linear-gradient(to_bottom,transparent,var(--color-bg)_6rem)]'}
      >
        <div className={wide ? 'sticky top-0 flex h-screen items-center overflow-hidden pt-16' : undefined}>
          {/* the 3D keyboard rides this track too (getServicesShift in lib/scroll.ts) */}
          <motion.div
            ref={track}
            id="services-track"
            style={{ x }}
            className={wide ? 'flex w-max gap-[6vw] pl-20 pr-[5vw]' : 'w-full px-6 md:w-1/2 md:pl-12 md:pr-8 lg:pl-20'}
          >
            {/* first screen mirrors the hero: text on the left, the keyboard on the right */}
            <div className={wide ? 'flex w-[calc(90vw-5rem)] shrink-0 flex-col justify-center' : undefined}>
              <div className={wide ? 'max-w-[38vw]' : undefined}>
                <motion.h2
                  {...reveal()}
                  className="metal-text text-center font-display text-[clamp(2.5rem,5.5vw,4.5rem)] leading-none md:text-left"
                >
                  УСЛУГИ
                </motion.h2>
                <motion.p {...reveal(0.1)} className="mt-3 text-center text-neutral-400 md:text-left">
                  Беру задачу целиком: от идеи и интерфейса до интеграций и запуска.
                </motion.p>
                {wide && (
                  <motion.p {...reveal(0.2)} className={`mt-10 ${label}`}>
                    Листайте дальше <span aria-hidden="true">→</span>
                  </motion.p>
                )}
              </div>
            </div>

            <ol className={wide ? 'flex gap-[6vw]' : 'mt-12 space-y-8'}>
              {services.map((s, i) => (
                <li key={s.title} className={wide ? 'flex w-[60vw] max-w-[56rem] shrink-0' : undefined}>
                  <Card service={s} n={i + 1} wide={wide} />
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}

function Card({ service: s, n, wide }: { service: Service; n: number; wide: boolean }) {
  const cta = `${config.socials.telegram}?text=${encodeURIComponent(`Привет! Хочу обсудить задачу: ${s.title}`)}`
  return (
    <article className="w-full rounded-2xl border border-white/10 bg-[#0b0b10]/80 p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 md:p-8">
      <p className={label}>{num(n)} / Направление</p>
      <h3 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-white">{s.title}</h3>

      <div className="relative mt-8 max-w-xl">
        <div aria-hidden="true" className="absolute inset-x-6 top-6 h-px bg-linear-to-r from-white/15 via-accent/70 to-white/15" />
        <ol className="relative grid grid-cols-3" aria-label="Как это работает">
          {s.flow.map((step, i) => (
            <li key={step} className={`flex flex-col gap-2 ${['items-start text-left', 'items-center text-center', 'items-end text-right'][i]}`}>
              <span
                className={`grid size-12 place-items-center rounded-full border bg-[#0b0b10] text-xs font-bold ${
                  i === 1 ? 'border-accent text-white shadow-[0_0_28px_-6px_var(--color-accent)]' : 'border-white/20 text-neutral-400'
                }`}
              >
                {i === 1 ? (
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {icons[s.icon]}
                  </svg>
                ) : (
                  num(i + 1)
                )}
              </span>
              <span className="text-xs font-semibold text-neutral-300">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* as in the reference: the lower half brightens and settles once the card slides into view */}
      <motion.div
        initial={{ opacity: 0.35, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-white/10 pb-6">
          <p className="text-lg font-bold leading-snug text-white md:text-xl">{s.tagline}</p>
          <a
            href={cta}
            target="_blank"
            rel="noreferrer"
            aria-label={`Обсудить задачу «${s.title}» в Telegram`}
            className="group inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white transition hover:border-white hover:bg-white/5"
          >
            Обсудить задачу
            <span aria-hidden="true" className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              ↗
            </span>
          </a>
        </div>

        <dl className={wide ? 'mt-6 grid grid-cols-[3fr_2fr] gap-8' : 'mt-6 space-y-5'}>
          <div>
            <dt className={label}>Что делаю</dt>
            <dd className="mt-2 text-neutral-300">{s.description}</dd>
          </div>
          <div>
            <dt className={label}>Формат</dt>
            <dd className="mt-3 flex flex-wrap gap-2">
              {s.format.map((f) => (
                <span key={f} className="rounded-full px-3 py-1 text-xs font-bold text-neutral-200 ring-1 ring-white/15">
                  {f}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      </motion.div>
    </article>
  )
}
