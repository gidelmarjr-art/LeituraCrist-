// Contas do painel. Tudo sai das listas carregadas: livros e visitas por dia.
const DAY = 864e5
const months = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

// Dia no fuso do navegador, no formato do banco (AAAA-MM-DD).
export const dayKey = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const fromKey = (key) => new Date(`${key}T12:00:00`)
const short = (key) => months.format(fromKey(key)).replace(/\.$/, '').replace(' de ', ' ')

function lastDays(count, end = new Date()) {
  return Array.from({ length: count }, (_, i) => dayKey(end.getTime() - (count - 1 - i) * DAY))
}

export function visitsByDay(views, count = 30) {
  const total = new Map()
  for (const v of views) total.set(v.day, (total.get(v.day) ?? 0) + v.views)
  return lastDays(count).map((key) => ({ key, label: short(key), long: weekday.format(fromKey(key)), value: total.get(key) ?? 0 }))
}

// Soma das visitas em um intervalo de dias contado a partir de hoje (0 = hoje).
export function visitsBetween(views, fromDaysAgo, toDaysAgo) {
  const keys = new Set(lastDays(toDaysAgo - fromDaysAgo, new Date(Date.now() - fromDaysAgo * DAY)))
  return views.reduce((sum, v) => sum + (keys.has(v.day) ? v.views : 0), 0)
}

export function sentBetween(books, fromDaysAgo, toDaysAgo) {
  const now = Date.now()
  return books.filter((b) => {
    const age = (now - new Date(b.created_at)) / DAY
    return age >= fromDaysAgo && age < toDaysAgo
  }).length
}

// Indicações por semana (começando na segunda-feira), das mais antigas às atuais.
export function sentByWeek(books, count = 12) {
  const today = fromKey(dayKey(new Date()))
  const monday = new Date(today.getTime() - ((today.getDay() + 6) % 7) * DAY)
  const weeks = Array.from({ length: count }, (_, i) => {
    const start = new Date(monday.getTime() - (count - 1 - i) * 7 * DAY)
    const end = new Date(start.getTime() + 6 * DAY)
    return { key: dayKey(start), start, value: 0, label: short(dayKey(start)), long: `Semana de ${short(dayKey(start))} a ${short(dayKey(end))}` }
  })
  for (const book of books) {
    const time = fromKey(dayKey(book.created_at)).getTime()
    const week = weeks.findLast((w) => w.start.getTime() <= time)
    if (week && time < week.start.getTime() + 7 * DAY) week.value += 1
  }
  return weeks
}

export function byTheme(books, categories) {
  const count = new Map()
  for (const book of books) {
    const key = book.category_id ?? 'outra'
    count.set(key, (count.get(key) ?? 0) + 1)
  }
  return [...count].map(([id, value]) => ({
    id, value, name: categories.find((c) => c.id === id)?.name ?? 'Outras categorias',
  })).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'pt-BR'))
}

const PAGES = {
  '/': 'Formulário de indicação', '/landing': 'Apresentação', '/biblioteca': 'Biblioteca',
  '/sobre': 'Sobre', '/livros': 'Livros cadastrados',
}
const bookId = (path) => path.match(/^\/(?:biblioteca|livro)\/([0-9a-f-]{36})$/)?.[1]

// Páginas e livros mais abertos nos últimos `days` dias.
export function topViews(views, books, days = 30) {
  const keys = new Set(lastDays(days))
  const pages = new Map()
  const opened = new Map()
  for (const v of views) {
    if (!keys.has(v.day)) continue
    const id = bookId(v.path)
    if (id) opened.set(id, (opened.get(id) ?? 0) + v.views)
    else pages.set(v.path, (pages.get(v.path) ?? 0) + v.views)
  }
  const byValue = (a, b) => b.value - a.value
  return {
    pages: [...pages].map(([path, value]) => ({ key: path, name: PAGES[path] ?? path, value })).sort(byValue),
    books: [...opened].map(([id, value]) => ({ key: id, book: books.find((b) => b.id === id), value }))
      .filter((row) => row.book).sort(byValue),
  }
}

export function ago(date) {
  const days = Math.round((new Date(date) - Date.now()) / DAY)
  if (days > -1) {
    const hours = Math.round((new Date(date) - Date.now()) / 36e5)
    return hours > -1 ? 'agora há pouco' : relative.format(hours, 'hour')
  }
  return days > -30 ? relative.format(days, 'day') : months.format(new Date(date))
}

// Variação em porcentagem; null quando não há base para comparar.
export const change = (now, before) => (before ? Math.round(((now - before) / before) * 100) : null)
