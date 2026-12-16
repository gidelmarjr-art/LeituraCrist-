import BookList from '../components/BookList'
import CatalogStatus from '../components/CatalogStatus'
import Shelf from '../components/Shelf'
import { useAppData } from '../lib/AppData'
import { useBookFilter } from '../lib/useBookFilter'
import { usePageTitle } from '../lib/usePageTitle'

export default function Catalog() {
  usePageTitle()
  const { books } = useAppData()
  const filter = useBookFilter()

  return (
    <>
      <section className="hero">
        <div className="wrap hero-text">
          <h1>Qual livro ler agora?</h1>
          <div>
            <p>Livros cristãos indicados por pessoas da igreja, para quem está começando na fé ou não sabe o que ler a seguir.</p>
            <label htmlFor="busca">Buscar por título ou autor</label>
            <input id="busca" type="search" value={filter.query} autoComplete="off"
              onChange={(e) => filter.setFilter('busca', e.target.value)} />
          </div>
        </div>
        <div className="wrap"><Shelf books={books} results={filter.results} /></div>
      </section>
      <CatalogStatus>
        <section className="wrap page" aria-labelledby="acervo"><BookList filter={filter} /></section>
      </CatalogStatus>
    </>
  )
}
