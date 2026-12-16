// Modo demonstração: mesma interface do supabaseApi, gravando no navegador.
import { mockBooks, mockCategories } from './mockData'

const BOOKS = 'leitura-em-cristo:livros'
const USER = 'leitura-em-cristo:usuario'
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

  async signInWithKey() {
    await demoApi.signIn('formulario@demonstracao')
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
      books: read(BOOKS, mockBooks),
    }
  },

  async saveBook(values, { book, coverFile, user }) {
    const row = coverFile ? { ...values, cover_url: await toDataUrl(coverFile) } : values
    const books = read(BOOKS, mockBooks)
    const now = new Date().toISOString()
    const saved = book
      ? { ...book, ...row, updated_at: now }
      : { ...row, id: crypto.randomUUID(), created_by: user.id, created_at: now, updated_at: now }
    writeBooks(book ? books.map((b) => (b.id === book.id ? saved : b)) : [saved, ...books])
    return saved
  },

  async deleteBook(book) {
    writeBooks(read(BOOKS, mockBooks).filter((b) => b.id !== book.id))
  },
}
