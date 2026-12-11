// Vercel Function: POST /api/contact — forwards the contact form to the owner's Telegram via a bot.
// Needs TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (see .env.example). In dev, vite.config.ts serves this same handler.

const LIMITS = { name: 100, message: 3000 }
// +998 90 123-45-67 and the like: digits with optional +, spaces, dashes, brackets
const phoneOk = (p: string) => p.length <= 30 && /^\+?[\d\s()-]+$/.test(p) && p.replace(/\D/g, '').length >= 9 && p.replace(/\D/g, '').length <= 15

const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

// shortcut: no rate limit, only a honeypot; add one (e.g. Vercel Firewall rule) if spam gets through
export async function POST(request: Request): Promise<Response> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) {
    console.error('contact: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set')
    return json(500, { ok: false, error: 'not_configured' })
  }

  const data = (await request.json().catch(() => null)) as Record<string, unknown> | null
  if (!data || typeof data !== 'object') return json(400, { ok: false, error: 'bad_json' })
  const str = (k: string) => (typeof data[k] === 'string' ? (data[k] as string).trim() : '')
  const name = str('name')
  const phone = str('phone')
  const message = str('message')

  // bots fill the hidden "website" field; pretend success so they don't retry
  if (str('website')) return json(200, { ok: true })
  if (!name || !message || name.length > LIMITS.name || message.length > LIMITS.message) return json(400, { ok: false, error: 'invalid' })
  if (!phoneOk(phone)) return json(400, { ok: false, error: 'invalid' })

  // plain text (no parse_mode): whatever the visitor typed is shown as is, nothing to escape
  const text = `📩 Новая заявка с сайта\n\nИмя: ${name}\nТелефон: ${phone}\n\n${message}`
  const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  }).catch(() => null)

  if (!tg?.ok) {
    console.error('contact: Telegram API error', tg?.status, await tg?.text().catch(() => ''))
    return json(502, { ok: false, error: 'telegram' })
  }
  return json(200, { ok: true })
}
