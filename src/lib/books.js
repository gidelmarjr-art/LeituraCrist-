// Cor do "tecido" da encadernação por categoria: [fundo, texto].
const CLOTH = {
  'para-recem-convertidos': ['#ece7d6', '#1b2a23'],
  'doutrina-basica': ['#2b6b7a', '#ffffff'],
  devocional: ['#b9c9b0', '#1b2a23'],
  apologetica: ['#8c3432', '#ffffff'],
  ficcao: ['#4a5a8c', '#ffffff'],
  literatura: ['#c9764a', '#1b2a23'],
  'familia-e-casamento': ['#d0a044', '#1b2a23'],
  juventude: ['#79ac72', '#14211b'],
  biografias: ['#6b4c3d', '#ffffff'],
}

export function clothStyle(category) {
  const [background, color] = CLOTH[category?.slug] ?? ['#7d8881', '#101a15']
  return { '--cloth': background, '--cloth-ink': color }
}

export const LEVELS = { iniciante: 'Iniciante', intermediario: 'Intermediário' }

export const normalize = (text) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

// Mesmo livro = mesmo título e autor, sem contar acentos, maiúsculas, espaços e
// pontuação. O banco aplica a mesma regra (função book_key).
export const bookKey = ({ title, author }) =>
  [title, author].map((text) => normalize(text).replace(/[^a-z0-9]/g, '')).join('|')

// Cada palavra da busca precisa aparecer no título ou no autor, sem diferenciar acentos.
export function filterBooks(books, { query, categoryId }) {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  return books.filter((book) => {
    if (categoryId && book.category_id !== categoryId) return false
    const text = normalize(`${book.title} ${book.author}`)
    return words.every((word) => text.includes(word))
  })
}

export function isHttpUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}
