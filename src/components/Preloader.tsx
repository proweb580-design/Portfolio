import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { config } from '../data'
import { useStore } from '../store'

export default function Preloader() {
  const sceneReady = useStore((s) => s.sceneReady)
  const [timedOut, setTimedOut] = useState(false)
  const done = sceneReady || timedOut

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 5000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (done) return
    const html = document.documentElement
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = ''
    }
  }, [done])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          role="status"
          aria-label="Загрузка"
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-6 bg-bg"
          exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.25 } }}
        >
          <p className="font-display text-2xl tracking-wide text-[#e5e5e5] md:text-3xl">{config.name}</p>
          <div className="h-px w-48 overflow-hidden bg-white/15">
            {/* fake progress: eases towards 90% until the scene reports ready, then the exit fades it */}
            <motion.div
              className="h-full origin-left bg-white"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 0.9 }}
              exit={{ scaleX: 1, transition: { duration: 0.25 } }}
              transition={{ duration: 4, ease: 'easeOut' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
