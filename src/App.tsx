import { useEffect } from 'react'
import Scene from './three/Scene'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Header from './components/Header'
import Footer from './components/Footer'
import Hero from './sections/Hero'
import Services from './sections/Services'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Contact from './sections/Contact'
import { SECTIONS, useStore } from './store'
import { getSectionProgress } from './lib/scroll'

export default function App() {
  useEffect(() => {
    const onScroll = () => useStore.getState().setSection(SECTIONS[Math.round(getSectionProgress())])
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      <Preloader />
      <Cursor />
      {/* fixed 3D layer; receives pointer events from #root so HTML on top does not block hover */}
      <div className="fixed inset-0 z-0">
        <Scene />
      </div>
      <Header />
      <main className="relative z-10">
        <Hero />
        <Services />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
