import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { config } from '../data'
import Socials from '../components/Socials'
import { reveal } from '../components/motion'

type Field = 'name' | 'phone' | 'message'
type Errors = Partial<Record<Field, string>>

// +998 90 123-45-67 and the like: digits with optional +, spaces, dashes, brackets
const phoneOk = (p: string) => p.length <= 30 && /^\+?[\d\s()-]+$/.test(p) && p.replace(/\D/g, '').length >= 9 && p.replace(/\D/g, '').length <= 15

function validate(v: Record<Field, string>): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = 'Пожалуйста, укажите имя.'
  if (!v.phone.trim()) e.phone = 'Пожалуйста, укажите номер телефона.'
  else if (!phoneOk(v.phone.trim())) e.phone = 'Похоже, в номере ошибка.'
  if (!v.message.trim()) e.message = 'Пожалуйста, напишите пару слов.'
  return e
}

const field = 'w-full rounded-md bg-[#111] px-3 py-2.5 text-sm text-white placeholder:text-neutral-500 outline-none transition focus:ring-2 focus:ring-accent/40'
const input = `${field} border border-white/10 focus:border-accent`

export default function Contact() {
  const [values, setValues] = useState<Record<Field, string>>({ name: '', phone: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [toast, setToast] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const set = (f: Field) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [f]: e.target.value }))
    if (errors[f]) setErrors((er) => ({ ...er, [f]: undefined }))
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sending) return
    const errs = validate(values)
    setErrors(errs)
    const first = (Object.keys(errs) as Field[])[0]
    if (first) {
      document.getElementById(`contact-${first}`)?.focus()
      return
    }

    setSending(true)
    try {
      const website = new FormData(e.currentTarget).get('website') ?? ''
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...values, website }),
      })
      if (!r.ok) throw new Error(String(r.status))
      setValues({ name: '', phone: '', message: '' })
      setToast('Заявка отправлена! Скоро отвечу.')
    } catch {
      setToast('Не получилось отправить. Напишите мне в Telegram.')
    } finally {
      setSending(false)
    }
  }

  const err = (f: Field) =>
    errors[f] && (
      <p id={`contact-${f}-error`} className="mt-1.5 text-xs font-semibold text-red-400">
        {errors[f]}
      </p>
    )
  const aria = (f: Field) => ({ 'aria-invalid': !!errors[f], 'aria-describedby': errors[f] ? `contact-${f}-error` : undefined })

  return (
    <MotionConfig reducedMotion="user">
      <section id="contact" className="relative min-h-screen px-6 pb-32 pt-24 md:px-10">
        <motion.h2
          {...reveal()}
          className="metal-text text-center font-display text-[clamp(2.5rem,6vw,5rem)] leading-[0.95]"
        >
          ПОРАБОТАЕМ
          <br />
          ВМЕСТЕ
        </motion.h2>

        <motion.div {...reveal(0.1)} className="mt-14 w-full md:w-1/2 md:pl-2 lg:pl-10">
          <h3 className="font-display text-3xl text-white">Связаться со мной</h3>
          <p className="mt-2 text-sm font-semibold text-neutral-400">
            Напишите мне в Telegram{' '}
            <a href={config.socials.telegram} target="_blank" rel="noreferrer" className="font-bold text-white underline-offset-2 hover:underline">
              {config.socials.telegram.replace('https://t.me/', '@')}
            </a>{' '}
            или оставьте сообщение здесь.
          </p>

          <form noValidate onSubmit={onSubmit} className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-sm font-bold text-white">
                  Имя
                </label>
                <input id="contact-name" name="name" autoComplete="name" required maxLength={100} placeholder="Ваше имя" value={values.name} onChange={set('name')} className={input} {...aria('name')} />
                {err('name')}
              </div>
              <div>
                <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-bold text-white">
                  Телефон
                </label>
                <input id="contact-phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} placeholder="+998 90 123-45-67" value={values.phone} onChange={set('phone')} className={input} {...aria('phone')} />
                {err('phone')}
              </div>
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-1.5 block text-sm font-bold text-white">
                Сообщение
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                required
                maxLength={3000}
                placeholder="Расскажите о своём проекте…"
                value={values.message}
                onChange={set('message')}
                className={`${input} resize-y`}
                {...aria('message')}
              />
              {err('message')}
            </div>
            {/* honeypot: hidden from people, bots fill it in */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={sending}
                className="group flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition hover:bg-white/5 disabled:opacity-60"
              >
                {sending ? 'Отправляю…' : 'Отправить'}
                <span aria-hidden="true" className="transition group-hover:translate-x-1">
                  ›
                </span>
              </button>
            </div>
          </form>
        </motion.div>

        <Socials className="absolute inset-x-0 bottom-10 justify-center" />

        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
          <AnimatePresence>
            {toast && (
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                className="rounded-full border border-white/15 bg-panel px-5 py-2.5 text-sm font-semibold text-white shadow-xl"
              >
                {toast}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </section>
    </MotionConfig>
  )
}
