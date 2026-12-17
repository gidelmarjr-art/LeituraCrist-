// Modo demonstração: mesma interface do supabaseApi, gravando no navegador.
import { mockBooks, mockCategories } from './mockData'

const BOOKS = 'leitura-em-cristo:livros'
const USER = 'leitura-em-cristo:usuario'
const VIEWS = 'leitura-em-cristo:visitas'
// Livros de exemplo não têm situação: contam como aprovados.
const approved = (book) => (book.status ?? 'aprovado') === 'aprovado'
const listeners = new Set()

const read = (key, fallback) => JSON.parse(localStorage.getItem(key)) ?? fallback

function writeBooks(books) {
  try {
    localStorage.setItem(BOOKS, JSON.stringify(books))
  } catch {
    throw new Error('O navegador ficou sem espaço para a demonstração. Use uma capa menor ou um endereço.')
  }
}

function setUser(user) {
  localStorage.setItem(USER, JSON.stringify(user))
  listeners.forEach((listener) => listener(user))
}

const toDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
    reader.readAsDataURL(file)
  })

export const demoApi = {
  onUserChange(callback) {
    listeners.add(callback)
    callback(read(USER, null))
    return () => listeners.delete(callback)
  },

  // Qualquer e-mail entra; a senha não é conferida nem guardada.
  async signIn(email) {
    const normalized = email.trim().toLowerCase()
    setUser({ id: `demo:${normalized}`, email: normalized })
  },

  async signUp(email) {
    await demoApi.signIn(email)
    return false
  },

  async signOut() {
    setUser(null)
  },

  async loadCatalog() {
    return {
      categories: [...mockCategories].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      books: read(BOOKS, mockBooks).filter(approved),
    }
  },

  countView(path) {
    const views = read(VIEWS, {})
    const key = `${new Date().toISOString().slice(0, 10)}|${path}`
    views[key] = (views[key] ?? 0) + 1
    localStorage.setItem(VIEWS, JSON.stringify(views))
  },

  // Na demonstração qualquer conta entra no painel.
  async isAdmin() {
    return true
  },

  async loadPanel() {
    const views = Object.entries(read(VIEWS, {})).map(([key, total]) => {
      const [day, path] = key.split('|')
      return { day, path, views: total }
    })
    const books = read(BOOKS, mockBooks).map((b) => ({ ...b, status: b.status ?? 'aprovado' }))
    return { ...(await demoApi.loadCatalog()), books, views }
  },

  async setStatus(book, status) {
    const saved = { ...book, status, reviewed_at: new Date().toISOString() }
    writeBooks(read(BOOKS, mockBooks).map((b) => (b.id === book.id ? saved : b)))
    return saved
  },

  async saveBook(values, { book, coverFile, user }) {
    const row = coverFile ? { ...values, cover_url: await toDataUrl(coverFile) } : values
    const books = read(BOOKS, mockBooks)
    const now = new Date().toISOString()
    const saved = book
      ? { ...book, ...row, updated_at: now }
      : { ...row, status: 'pendente', id: crypto.randomUUID(), created_by: user?.id ?? null, created_at: now, updated_at: now }
    writeBooks(book ? books.map((b) => (b.id === book.id ? saved : b)) : [saved, ...books])
    return saved
  },

  async deleteBook(book) {
    writeBooks(read(BOOKS, mockBooks).filter((b) => b.id !== book.id))
  },
}
