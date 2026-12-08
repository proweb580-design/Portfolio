import { useEffect, useState } from 'react'
import { config } from '../data'
import { useScrolled } from './motion'

const nav = [
  { label: 'Услуги', href: '#services' },
  { label: 'Навыки', href: '#skills' },
  { label: 'Проекты', href: '#projects' },
  { label: 'Контакты', href: '#contact' },
]

export default function Header() {
  const scrolled = useScrolled()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const glass = scrolled || open
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        glass ? 'border-b border-white/10 bg-black/40 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <div className="flex h-16 items-center justify-between px-6 md:px-12 lg:px-20">
        <a href="#hero" className="flex items-center gap-3" aria-label={`${config.name}, наверх`}>
          <span className="grid size-9 place-items-center rounded-lg border border-white/20 font-display text-sm text-white">
            {config.firstName[0]}
            {config.lastName[0]}
          </span>
          <span className="hidden font-display text-sm tracking-wide text-neutral-200 sm:block">{config.name}</span>
        </a>

        <nav aria-label="Основное меню" className="hidden items-center gap-8 md:flex">
          {nav.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-semibold text-neutral-300 transition hover:text-white">
              {l.label}
            </a>
          ))}
          <a
            href={config.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-white px-5 py-2 text-sm font-bold text-black transition hover:bg-neutral-200"
          >
            Резюме
          </a>
        </nav>

        <button
          type="button"
          className="grid size-10 place-items-center rounded-lg border border-white/15 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 24 24" className="size-5 stroke-white" fill="none" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Мобильное меню" className="flex flex-col gap-1 border-t border-white/10 px-6 pb-6 pt-2 md:hidden">
          {nav.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 font-display text-lg text-neutral-200">
              {l.label}
            </a>
          ))}
          <a
            href={config.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 rounded-full bg-white px-5 py-3 text-center text-sm font-bold text-black"
          >
            Резюме
          </a>
        </nav>
      )}
    </header>
  )
}
