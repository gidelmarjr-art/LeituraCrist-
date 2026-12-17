import BookList from './BookList'
import CatalogStatus from '../../components/CatalogStatus'
import { useBookFilter } from '../../hooks/useBookFilter'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function RegisteredBooks() {
  usePageTitle('Livros cadastrados')
  const filter = useBookFilter()
  return (
    <CatalogStatus>
      <div className="wrap page">
        <div className="list-head">
          <h1>Livros cadastrados</h1>
          <div className="field">
            <label htmlFor="busca">Buscar por título ou autor</label>
            <input id="busca" type="search" value={filter.query} autoComplete="off"
              onChange={(e) => filter.setFilter('busca', e.target.value)} />
          </div>
        </div>
        <BookList filter={filter} />
      </div>
    </CatalogStatus>
  )
}
