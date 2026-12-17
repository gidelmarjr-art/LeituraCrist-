import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from './api'

const AppData = createContext(null)
export const useAppData = () => useContext(AppData)

export function AppDataProvider({ children }) {
  // undefined = ainda verificando a sessão; null = visitante.
  const [user, setUser] = useState(undefined)
  const [catalog, setCatalog] = useState({ status: 'loading', books: [], categories: [] })

  useEffect(() => api.onUserChange(setUser), [])

  const reload = useCallback(async () => {
    setCatalog((current) => ({ ...current, status: 'loading' }))
    try {
      setCatalog({ status: 'ready', ...(await api.loadCatalog()) })
    } catch (error) {
      setCatalog((current) => ({ ...current, status: 'error', error: error.message }))
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const value = useMemo(() => {
    const byId = new Map(catalog.categories.map((category) => [category.id, category]))
    return {
      ...catalog,
      user,
      reload,
      categoryOf: (book) => byId.get(book.category_id),
      canEdit: (book) => Boolean(user && book.created_by === user.id),
      async saveBook(values, options) {
        const saved = await api.saveBook(values, { ...options, user })
        setCatalog((current) => ({
          ...current,
          books: options.book
            ? current.books.map((b) => (b.id === saved.id ? saved : b))
            : saved.status === 'pendente' ? current.books : [saved, ...current.books],
        }))
        return saved
      },
      async deleteBook(book) {
        await api.deleteBook(book)
        setCatalog((current) => ({ ...current, books: current.books.filter((b) => b.id !== book.id) }))
      },
    }
  }, [catalog, user, reload])

  return <AppData.Provider value={value}>{children}</AppData.Provider>
}
