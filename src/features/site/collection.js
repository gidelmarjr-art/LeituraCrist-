import { useMemo } from 'react'
import { useAppData } from '../../data/AppData'
import { houseFavorites } from '../../config/site'

const plain = (text) => text.trim().toLowerCase()

// Livros escolhidos em houseFavorites, na ordem da lista.
export const favoritesOf = (books) =>
  houseFavorites.map((title) => books.find((book) => plain(book.title) === plain(title))).filter(Boolean)

// Livros com o tema e o desenho da capa já resolvidos, na ordem em que vieram
// (mais recentes primeiro), e os temas que têm livros, do maior para o menor.
export function useCollection() {
  const { books, categories, status, error, reload } = useAppData()
  return useMemo(() => {
    const byId = new Map(categories.map((category) => [category.id, category]))
    const all = books.map((book, look) => {
      const category = byId.get(book.category_id)
      return { ...book, look, theme: category?.slug ?? 'outros', themeName: category?.name ?? book.custom_category ?? 'Outros temas' }
    })
    const themes = [...categories, { id: null, slug: 'outros', name: 'Outros temas' }]
      .map((category) => ({ ...category, books: all.filter((book) => book.theme === category.slug) }))
      .filter((theme) => theme.books.length)
      .sort((a, b) => b.books.length - a.books.length)
    return { books: all, themes, status, error, reload }
  }, [books, categories, status, error, reload])
}
