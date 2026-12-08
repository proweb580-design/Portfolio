import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import './index.css'
import { config, resume, services } from './data'
import Starfield from './three/Starfield'

const label = 'text-xs font-bold uppercase tracking-[0.2em] text-neutral-500'
const chip = 'rounded-full border border-white/15 px-3 py-1 text-xs font-bold text-neutral-200'
const handle = (url: string) => '@' + url.split('/').filter(Boolean).pop()

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-9 break-inside-avoid">
      <h2 className={label}>{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Resume() {
  return (
    <>
      {/* the main page's starfield; same camera as three/Scene.tsx, which its spread is tuned for */}
      <div className="fixed inset-0 z-0 print:hidden" aria-hidden="true">
        <Canvas eventSource={document.getElementById('root')!} eventPrefix="client" dpr={[1, 2]} gl={{ alpha: true }} camera={{ fov: 30, position: [0, 0, 16] }}>
          <Starfield />
        </Canvas>
      </div>

    <main className="relative z-10 mx-auto max-w-3xl px-6 py-10 md:py-16 print:max-w-none print:p-0">
      <nav className="mb-8 flex items-center justify-between gap-3 print:hidden">
        <a href="/" className="text-sm font-bold text-neutral-400 transition hover:text-white">
          ← На сайт
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition hover:bg-neutral-200"
        >
          Скачать PDF
        </button>
      </nav>

      <article className="resume rounded-2xl border border-white/10 bg-[#0b0b10]/80 p-6 md:p-10 print:rounded-none print:border-0 print:p-0">
        <header className="border-b border-white/10 pb-8">
          <h1 className="font-display text-[clamp(2.25rem,6vw,3.5rem)] leading-none text-white">{resume.fullName}</h1>
          <p className="mt-4 text-lg font-bold text-neutral-200 md:text-xl">{resume.role}</p>
          <p className="mt-1 text-neutral-400">{resume.age} лет</p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-neutral-300">
            <li>
              Telegram:{' '}
              <a href={config.socials.telegram} className="font-bold text-white hover:underline">
                {handle(config.socials.telegram)}
              </a>
            </li>
            <li>
              Instagram:{' '}
              <a href={config.socials.instagram} className="font-bold text-white hover:underline">
                {handle(config.socials.instagram)}
              </a>
            </li>
          </ul>
        </header>

        <Section title="О себе">
          <p className="leading-relaxed text-neutral-300">{resume.about}</p>
        </Section>

        <Section title="Навыки">
          <dl className="space-y-4">
            {resume.skills.map((s) => (
              <div key={s.group} className="grid gap-2 sm:grid-cols-[11rem_1fr]">
                <dt className="pt-1 text-sm font-bold text-white">{s.group}</dt>
                <dd className="flex flex-wrap gap-2">
                  {s.items.map((i) => (
                    <span key={i} className={chip}>
                      {i}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Образование">
          <div className="grid gap-6 sm:grid-cols-[1fr_16rem] sm:items-start">
            <div>
              <p className="text-lg font-bold text-white">{resume.education.course}</p>
              <p className="mt-1 text-sm font-semibold text-neutral-300">{resume.education.place}</p>
              <p className="mt-1 text-sm text-neutral-400">{resume.education.period}</p>
              <p className="mt-3 text-neutral-300">{resume.education.note}</p>
            </div>
            <figure>
              <a
                href={resume.education.diploma}
                target="_blank"
                rel="noreferrer"
                className="group block overflow-hidden rounded-xl border border-white/15 transition hover:border-white/40"
              >
                <img
                  src={resume.education.diploma}
                  alt={`Диплом PROWEB об окончании курса «AI-разработчик», ${resume.fullName}`}
                  width={1200}
                  height={984}
                  className="w-full transition duration-300 group-hover:scale-[1.03]"
                />
              </a>
              <figcaption className="mt-2 text-xs text-neutral-500">
                Фото диплома<span className="print:hidden"> · нажмите, чтобы открыть</span>
              </figcaption>
            </figure>
          </div>
        </Section>

        <Section title="Чем могу помочь">
          <ul className="grid gap-3 sm:grid-cols-2">
            {services.map((s) => (
              <li key={s.title} className="rounded-xl border border-white/10 p-4">
                <p className="font-bold text-white">{s.title}</p>
                <p className="mt-1 text-sm text-neutral-400">{s.format.join(' · ')}</p>
              </li>
            ))}
          </ul>
        </Section>
      </article>
    </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Resume />
  </StrictMode>,
)
