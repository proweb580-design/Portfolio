import { config } from '../data'

export default function Footer() {
  return (
    <footer className="relative z-10 py-8 text-center text-xs text-neutral-500">
      © {new Date().getFullYear()} {config.name}. Все права защищены.
    </footer>
  )
}
