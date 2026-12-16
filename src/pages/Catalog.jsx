import { Link, useSearchParams } from 'react-router-dom'
import BookGrid from '../components/BookGrid'
import CatalogStatus from '../components/CatalogStatus'
import Shelf from '../components/Shelf'
import { useAppData } from '../lib/AppData'
import { filterBooks } from '../lib/books'
import { usePageTitle } from '../lib/usePageTitle'

export default function Catalog() {
  usePageTitle()
  const { books, categories } = useAppData()
  // Busca e filtro ficam na URL: dá para compartilhar e voltar sem perder.
  const [params, setParams] = useSearchParams()
  const query = params.get('busca') ?? ''
  const category = categories.find((c) => c.slug === params.get('categoria'))
  const results = filterBooks(books, { query, categoryId: category?.id })

  function setFilter(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <section className="hero">
        <div className="wrap hero-text">
          <h1>Qual livro ler agora?</h1>
          <div>
            <p>Livros cristãos indicados por pessoas da igreja, para quem está começando na fé ou não sabe o que ler a seguir.</p>
            <label htmlFor="busca">Buscar por título ou autor</label>
            <input id="busca" type="search" value={query} autoComplete="off"
              onChange={(e) => setFilter('busca', e.target.value)} />
          </div>
        </div>
        <div className="wrap"><Shelf books={books} results={results} /></div>
      </section>

      <CatalogStatus>
        <section className="wrap page" aria-labelledby="acervo">
          <div className="filters" role="group" aria-label="Filtrar por categoria">
            <button type="button" aria-pressed={!category} onClick={() => setFilter('categoria', '')}>Todas</button>
            {categories.map((c) => (
              <button key={c.id} type="button" aria-pressed={c === category}
                onClick={() => setFilter('categoria', c === category ? '' : c.slug)}>
                {c.name}
              </button>
            ))}
          </div>
          <div className="section-head">
            <h2 id="acervo">{category?.name ?? 'Todo o acervo'}</h2>
            <p role="status">{results.length === 1 ? '1 livro' : `${results.length} livros`}</p>
          </div>
          {results.length > 0 && <BookGrid books={results} />}
          {results.length === 0 && books.length > 0 && (
            <div className="empty">
              <p>Nenhum livro encontrado{query && ` para “${query}”`}{category && ` em ${category.name}`}.</p>
              <button type="button" className="button" onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>
                Ver todo o acervo
              </button>
            </div>
          )}
          {books.length === 0 && (
            <div className="empty">
              <p>O acervo ainda está vazio.</p>
              <Link className="button" to="/novo">Cadastrar o primeiro livro</Link>
            </div>
          )}
        </section>
      </CatalogStatus>
    </>
  )
}
