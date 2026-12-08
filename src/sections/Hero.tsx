import { MotionConfig, motion } from 'framer-motion'
import { config } from '../data'
import Socials from '../components/Socials'
import { reveal, useScrolled } from '../components/motion'

export default function Hero() {
  const scrolled = useScrolled()
  return (
    <MotionConfig reducedMotion="user">
      <section id="hero" className="relative flex h-screen items-center">
        {/* left half only: the 3D keyboard owns the right half */}
        <div className="w-full px-6 text-center md:w-1/2 md:pl-12 md:pr-0 md:text-left lg:pl-20">
          <motion.p {...reveal(0)} className="mb-2 text-lg font-semibold text-neutral-400">
            Привет, я
          </motion.p>
          <motion.h1
            {...reveal(0.1)}
            className="font-display text-[clamp(4rem,9vw,9rem)] leading-[0.92] tracking-tight text-[#e5e5e5]"
          >
            {config.firstName}
            <br />
            {config.lastName}
          </motion.h1>
          <motion.div {...reveal(0.2)}>
            <p className="mt-6 text-lg font-bold text-neutral-200 md:text-xl">{config.role}</p>
            <p className="mx-auto mt-2 max-w-md text-neutral-400 md:mx-0">{config.tagline}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 md:justify-start">
              <a
                href={config.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:border-white hover:bg-white/5"
              >
                Резюме
              </a>
              <a href="#contact" className="rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition hover:bg-neutral-200">
                Нанять меня
              </a>
            </div>
            <Socials className="mt-8 justify-center md:justify-start" />
          </motion.div>
        </div>

        <a
          href="#services"
          aria-label="Прокрутить к услугам"
          className={`absolute bottom-8 left-1/2 -translate-x-1/2 transition-opacity duration-500 ${
            scrolled ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <span className="flex h-10 w-6 justify-center rounded-full border-2 border-white/80 pt-2">
            <span className="mouse-wheel block size-1.5 rounded-full bg-white" />
          </span>
        </a>
      </section>
    </MotionConfig>
  )
}
