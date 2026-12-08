// All site content lives here: edit this file to make the portfolio yours.

export const config = {
  name: 'Ахат Арипов',
  firstName: 'Ахат',
  lastName: 'Арипов',
  role: 'AI-разработчик и веб-разработчик',
  /** hero: «Разрабатываю …» cycles through these */
  builds: ['сайты', 'лендинги', 'веб-приложения', 'CRM-системы', 'Telegram-ботов', 'AI-агентов'],
  tagline: 'Создаю сайты, лендинги и веб-приложения с помощью современных ИИ-инструментов.',
  resumeUrl: '/resume.html',
  socials: {
    github: 'https://github.com/',
    linkedin: 'https://www.linkedin.com/',
    telegram: 'https://t.me/Aripov_141',
    instagram: 'https://www.instagram.com/a.aripov.a/',
  },
}

/** /resume.html: only confirmed facts (diploma, PROWEB course program, age, contacts) */
export const resume = {
  fullName: 'Ахатбек Арипов',
  role: 'AI-разработчик · веб-разработчик',
  age: 18,
  about:
    'Создаю сайты, лендинги и веб-приложения с помощью современных ИИ-инструментов: от идеи и интерфейса до бэкенда, интеграций и запуска. Окончил на отлично 4-месячный курс «AI-разработчик» в PROWEB и защитил дипломный проект.',
  skills: [
    { group: 'Сайты и лендинги', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Tailwind CSS', 'Three.js'] },
    { group: 'Бэкенд и данные', items: ['Node.js', 'Supabase', 'Turso', 'REST API', 'WordPress'] },
    { group: 'ИИ-разработка', items: ['Claude Code', 'AI-агенты', 'MCP-серверы', 'AI-консультанты по базе знаний', 'Gemini', 'DeepSeek', 'Antigravity', 'Lovable', 'Replit', 'Base44'] },
    { group: 'Интеграции', items: ['Telegram-боты и Mini Apps', 'Онлайн-оплата: Stripe, Payme, Click', 'Google Sheets и Drive'] },
    { group: 'Инструменты', items: ['Git', 'GitHub', 'Vercel', 'ТЗ: PRD и SPEC'] },
  ],
  education: {
    place: 'Учебный центр PROWEB, Ташкент',
    course: 'Курс «AI-разработчик»',
    period: '2026 · 4 месяца, 32 практических занятия',
    note: 'Диплом за отличное прохождение курса и успешную защиту дипломной работы, вручён 30.11.2026.',
    /** photo under /public */
    diploma: '/diploma.webp',
  },
}

export type SkillId =
  | 'vue' | 'mongodb' | 'wordpress' | 'vercel'
  | 'react' | 'postgres' | 'firebase' | 'vim'
  | 'css' | 'express' | 'git' | 'aws'
  | 'html' | 'nodejs' | 'prettier' | 'nginx'
  | 'ts' | 'tailwind' | 'github' | 'docker'
  | 'js' | 'nextjs' | 'npm' | 'linux'

export type Skill = {
  id: SkillId
  label: string
  /** simple-icons slug (node_modules/simple-icons/icons/<slug>.svg); null → render `text` instead */
  icon: string | null
  /** short text drawn on the keycap when there is no icon (or the video shows text) */
  text?: string
  /** keycap body color */
  color: string
  /** logo color on the keycap */
  iconColor: string
  description: string
  /** physical keyboard key that presses this keycap */
  key: string
}

/**
 * 6 rows × 4 columns, exactly as the keyboard in the reference video
 * (row 0 = far edge, row 5 = near edge, col 0 = left).
 */
export const skillGrid: SkillId[][] = [
  ['vue', 'mongodb', 'wordpress', 'vercel'],
  ['react', 'postgres', 'firebase', 'vim'],
  ['css', 'express', 'git', 'aws'],
  ['html', 'nodejs', 'prettier', 'nginx'],
  ['ts', 'tailwind', 'github', 'docker'],
  ['js', 'nextjs', 'npm', 'linux'],
]

export const skills: Record<SkillId, Skill> = {
  vue: { id: 'vue', label: 'Vue.js', icon: 'vuedotjs', color: '#1f9d55', iconColor: '#ffffff', key: 'v', description: 'успокоительное для фронтенда. реактивный и расслабленный — просто кайф!' },
  mongodb: { id: 'mongodb', label: 'MongoDB', icon: 'mongodb', color: '#1e7d32', iconColor: '#ffffff', key: 'm', description: 'схемы? впервые слышу. документы до самого дна.' },
  wordpress: { id: 'wordpress', label: 'WordPress', icon: 'wordpress', color: '#1f8fe0', iconColor: '#ffffff', key: 'w', description: 'тихо держит на себе пол-интернета, пока никто не смотрит.' },
  vercel: { id: 'vercel', label: 'Vercel', icon: 'vercel', color: '#1c1c20', iconColor: '#ffffff', key: 'l', description: 'git push — и бум, уже в проде. деплои летят — брррр.' },
  react: { id: 'react', label: 'React', icon: 'react', color: '#17b3c4', iconColor: '#ffffff', key: 'r', description: 'компоненты внутри компонентов внутри компонентов. useEverything().' },
  postgres: { id: 'postgres', label: 'PostgreSQL', icon: 'postgresql', color: '#2f86d1', iconColor: '#ffffff', key: 'q', description: 'слон, который не забывает ни одной строки. ACID и гордится этим.' },
  firebase: { id: 'firebase', label: 'Firebase', icon: 'firebase', color: '#f2a516', iconColor: '#ffffff', key: 'f', description: 'бэкенд из коробки. взлетает быстро, только помни про vendor lock-in.' },
  vim: { id: 'vim', label: 'Vim', icon: 'vim', color: '#15893a', iconColor: '#ffffff', key: 'i', description: 'всё ещё пытаюсь выйти. спасите. :wq' },
  css: { id: 'css', label: 'CSS', icon: 'css', color: '#6a3bc7', iconColor: '#ffffff', key: 'c', description: 'центрирую div с 1996 года. это искусство, а не наука.' },
  express: { id: 'express', label: 'Express', icon: 'express', color: '#202024', iconColor: '#ffffff', key: 'e', description: 'минималистичный, без навязанных правил и всегда рядом, когда API нужен роут.' },
  git: { id: 'git', label: 'Git', icon: 'git', color: '#e5322d', iconColor: '#ffffff', key: 'g', description: 'машина времени для кода. делай force push с умом.' },
  aws: { id: 'aws', label: 'AWS', icon: null, text: 'aws', color: '#f08519', iconColor: '#ffffff', key: 'a', description: 'двести сервисов и счёт, который учит скромности.' },
  html: { id: 'html', label: 'HTML', icon: 'html5', color: '#e4422a', iconColor: '#ffffff', key: 'h', description: 'дедушка интернета, который до сих пор всё держит.' },
  nodejs: { id: 'nodejs', label: 'Node.js', icon: 'nodedotjs', color: '#2f8a3a', iconColor: '#ffffff', key: 'n', description: 'JavaScript сказал «смотри, как могу» и переехал на сервер.' },
  prettier: { id: 'prettier', label: 'Prettier', icon: 'prettier', color: '#1d1d22', iconColor: '#ffffff', key: 'p', description: 'заканчивает спор «табы или пробелы» ещё до его начала.' },
  nginx: { id: 'nginx', label: 'Nginx', icon: 'nginx', color: '#129645', iconColor: '#ffffff', key: 'x', description: 'король reverse proxy. десять тысяч соединений — и ни капли пота.' },
  ts: { id: 'ts', label: 'TypeScript', icon: null, text: 'TS', color: '#2d79c7', iconColor: '#ffffff', key: 't', description: 'JavaScript, который наконец читает документацию. any? только не при мне.' },
  tailwind: { id: 'tailwind', label: 'Tailwind', icon: 'tailwindcss', color: '#14b3b0', iconColor: '#ffffff', key: 'y', description: 'утилитарные классы рулят. больше не надо придумывать названия.' },
  github: { id: 'github', label: 'GitHub', icon: 'github', color: '#1d1d22', iconColor: '#ffffff', key: 'b', description: 'место, где пет-проекты собирают звёзды (и пыль).' },
  docker: { id: 'docker', label: 'Docker', icon: 'docker', color: '#1e9be6', iconColor: '#ffffff', key: 'd', description: '«у меня всё работает»? теперь работает у всех.' },
  js: { id: 'js', label: 'JavaScript', icon: null, text: 'JS', color: '#f0761b', iconColor: '#ffffff', key: 'j', description: 'правит вебом с ’95. странный, чудесный, повсюду.' },
  nextjs: { id: 'nextjs', label: 'Next.js', icon: 'nextdotjs', color: '#1d1d22', iconColor: '#ffffff', key: 'z', description: 'React с суперсилами: SSR, роутинг и кэширование из коробки.' },
  npm: { id: 'npm', label: 'npm', icon: 'npm', color: '#d6262b', iconColor: '#ffffff', key: 'k', description: 'node_modules тяжелее чёрной дыры, и мы это любим.' },
  linux: { id: 'linux', label: 'Linux', icon: 'linux', color: '#1d1d22', iconColor: '#ffffff', key: 'u', description: 'где sudo — образ жизни, а терминал — дом родной.' },
}

export type Project = {
  title: string
  tag: string
  description: string
  /** path under /public */
  image: string
  live?: string
  source?: string
  stack: SkillId[]
}

export const projects: Project[] = [
  { title: 'ИИ-оптимизатор Dockerfile', tag: 'ИИ и DevOps', description: 'Анализирует Dockerfile с помощью LLM и переписывает его в более компактные, быстрые и безопасные multi-stage сборки.', image: '/projects/dockerfile-optimizer.svg', live: '#', source: '#', stack: ['docker', 'nodejs', 'react'] },
  { title: 'CloudBank: полный DevOps-проект', tag: 'DevOps в банкинге и финансах', description: 'Сквозной CI/CD для банковского приложения: сборка, тесты, контейнеризация и деплой в Kubernetes с мониторингом.', image: '/projects/cloudbank-devops.svg', live: '#', source: '#', stack: ['docker', 'aws', 'linux', 'git'] },
  { title: 'Моё портфолио', tag: 'Портфолио', description: 'Этот сайт: интерактивное портфолио с 3D-клавиатурой на React Three Fiber.', image: '/projects/portfolio.svg', live: '#', source: '#', stack: ['react', 'ts', 'tailwind'] },
  { title: 'Умная парковка', tag: 'IoT', description: 'Ультразвуковые датчики и микроконтроллер в реальном времени отмечают свободные места на живой карте.', image: '/projects/smart-parking.svg', live: '#', source: '#', stack: ['js', 'nodejs', 'firebase'] },
  { title: 'Трекер откликов на вакансии', tag: 'Full stack', description: 'Канбан-доска для откликов на вакансии с напоминаниями, заметками и статистикой собеседований.', image: '/projects/job-tracker.svg', live: '#', source: '#', stack: ['nextjs', 'postgres', 'tailwind'] },
  { title: 'Лендинг для студии', tag: 'Веб-разработка', description: 'Смелый анимированный лендинг для креативной студии с идеальным баллом в Lighthouse.', image: '/projects/studio-landing.svg', live: '#', source: '#', stack: ['html', 'css', 'js'] },
]

export type Service = {
  title: string
  /** three steps of the flow diagram; the middle one is drawn with `icon` */
  flow: [string, string, string]
  icon: 'globe' | 'database' | 'send' | 'layers'
  tagline: string
  description: string
  format: string[]
}

export const services: Service[] = [
  {
    title: 'Сайты и веб-приложения',
    flow: ['Посетитель', 'Интерфейс', 'Заявка'],
    icon: 'globe',
    tagline: 'От первого клика к обращению',
    description: 'Помогаю клиенту быстро разобраться в предложении и сделать следующий шаг: оставить заявку, записаться или воспользоваться сервисом.',
    format: ['Лендинги', 'Корпоративные сайты', 'Личные кабинеты'],
  },
  {
    title: 'CRM и бизнес-системы',
    flow: ['Заявки', 'CRM', 'Команда'],
    icon: 'database',
    tagline: 'Вся работа в одной системе',
    description: 'Собираю данные, заявки и действия команды в понятный рабочий процесс. Связываю сайт и сервисы с CRM.',
    format: ['Клиенты', 'Заявки', 'Процессы', 'Интеграции'],
  },
  {
    title: 'Telegram-продукты',
    flow: ['Клиент', 'Бот / Mini App', 'CRM / сервис'],
    icon: 'send',
    tagline: 'Ваш сервис уже в Telegram',
    description: 'Создаю ботов и Mini Apps для заявок, записи и работы с клиентами. Подключаю нужные данные и бизнес-логику.',
    format: ['Telegram-боты', 'Mini Apps', 'Сервисы в мессенджере'],
  },
  {
    title: 'Решения под ключ',
    flow: ['Задача', 'Разработка', 'Запуск'],
    icon: 'layers',
    tagline: 'От задачи до работающего продукта',
    description: 'Соберу сайт, сервис и нужные интеграции в одно решение. До старта согласуем объём работ, этапы и критерии готовности.',
    format: ['Структура', 'Интерфейс', 'Интеграции', 'Запуск'],
  },
]
