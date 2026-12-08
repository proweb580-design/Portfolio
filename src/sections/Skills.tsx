import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { skills } from '../data'
import { useStore } from '../store'
import { reveal } from '../components/motion'

export default function Skills() {
  const active = useStore((s) => (s.section === 'skills' ? s.activeSkill : null))
  const skill = active ? skills[active] : null

  return (
    <MotionConfig reducedMotion="user">
      <section id="skills" className="relative min-h-screen px-6 pt-24 text-center md:pt-28">
        <motion.h2 {...reveal()} className="metal-text font-display text-[clamp(2.5rem,5.5vw,4.5rem)] leading-none">
          НАВЫКИ
        </motion.h2>
        <p className="mt-2 text-xs font-bold text-neutral-300">(подсказка: нажмите любую клавишу)</p>

        {/* rotated to sit along the isometric keyboard; unrotated under the heading on mobile */}
        <div className="mx-auto mt-6 min-h-40 max-w-sm md:absolute md:left-[5%] md:top-[30%] md:mt-0 md:max-w-none md:-rotate-30 md:text-left">
          <AnimatePresence mode="wait">
            {skill && (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
              >
                <h3 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-none text-white">{skill.label}</h3>
                <p className="mt-3 max-w-[22rem] text-[clamp(1.1rem,1.6vw,1.3rem)] font-bold leading-snug text-neutral-200 max-md:mx-auto">
                  {skill.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </MotionConfig>
  )
}
