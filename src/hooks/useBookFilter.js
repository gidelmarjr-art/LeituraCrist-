import { useSearchParams } from 'react-router-dom'
import { useAppData } from '../data/AppData'
import { filterBooks } from '../lib/books'

// Busca e filtro ficam na URL: dá para compartilhar e voltar sem perder.
export function useBookFilter() {
  const { books, categories } = useAppData()
  const [params, setParams] = useSearchParams()
  const options = { replace: true, preventScrollReset: true }
  const query = params.get('busca') ?? ''
  const category = categories.find((c) => c.slug === params.get('categoria'))

  return {
    query,
    category,
    results: filterBooks(books, { query, categoryId: category?.id }),
    clear: () => setParams({}, options),
    setFilter(key, value) {
      const next = new URLSearchParams(params)
      if (value) next.set(key, value)
      else next.delete(key)
      setParams(next, options)
    },
  }
}
