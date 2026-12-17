import './library.css'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { filterBooks, normalize } from '../../lib/books'
import { usePageTitle } from '../../lib/usePageTitle'
import { useCollection } from '../landing/collection'
import Shell from '../landing/Shell'
import BookTile from './BookTile'
import SearchBox from './SearchBox'

const byText = (key) => (a, b) => normalize(a[key]).localeCompare(normalize(b[key]), 'pt-BR')
const ORDERS = {
  '': ['Mais recentes', null],
  titulo: ['Título, de A a Z', byText('title')],
  autor: ['Autor, de A a Z', byText('author')],
}

export default function Library() {
  usePageTitle('Biblioteca')
  const { books, themes, status, error, reload } = useCollection()
  // Busca, tema e ordem ficam no endereço: dá para compartilhar e voltar sem perder.
  const [params, setParams] = useSearchParams()
  const query = params.get('busca') ?? ''
  const order = ORDERS[params.get('ordem')] ? params.get('ordem') : ''
  const theme = themes.find((t) => t.slug === params.get('categoria'))

  const results = useMemo(() => {
    const found = filterBooks(theme ? theme.books : books, { query })
    const compare = ORDERS[order][1]
    return compare ? [...found].sort(compare) : found
  }, [books, theme, query, order])

  const options = { replace: true, preventScrollReset: true }
  function set(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, options)
  }

  const loading = status === 'loading' && books.length === 0
  return (
    <Shell middle={<SearchBox value={query} onChange={(value) => set('busca', value)} />}>
      <div className="wrap library">
        <div className="library-head">
          <h1>Biblioteca</h1>
          <p>Todos os livros indicados até agora. Clique em um para ler a sinopse.</p>
        </div>

        {books.length > 0 && (
          <aside className="library-themes" aria-label="Filtrar por tema">
            <h2>Temas</h2>
            <div>
              <button type="button" aria-pressed={!theme} onClick={() => set('categoria', '')}>Todos<small>{books.length}</small></button>
              {themes.map((t) => (
                <button key={t.slug} type="button" aria-pressed={t === theme} onClick={() => set('categoria', t === theme ? '' : t.slug)}>
                  {t.name}<small>{t.books.length}</small>
                </button>
              ))}
            </div>
          </aside>
        )}

        <div className="library-results">
          {books.length > 0 && (
            <div className="library-bar">
              <p role="status">
                <b>{results.length === 1 ? '1 livro' : `${results.length} livros`}</b>
                {theme && ` em ${theme.name}`}{query.trim() && ` para “${query.trim()}”`}
              </p>
              <label>
                Classificar por
                <select value={order} onChange={(event) => set('ordem', event.target.value)}>
                  {Object.entries(ORDERS).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </label>
            </div>
          )}

          {loading && (
            <div role="status">
              <span className="sr-only">Abrindo a biblioteca…</span>
              <ul className="tiles" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <li key={i} className="tile-wait" />)}</ul>
            </div>
          )}
          {status === 'error' && (
            <div className="library-empty" role="alert">
              <p>{error}</p>
              <button type="button" className="cta" onClick={reload}>Tentar de novo</button>
            </div>
          )}
          {results.length > 0 && (
            <ul className="tiles">
              {results.map((book, i) => <li key={book.id}><BookTile book={book} delay={(i % 5) * 0.05} /></li>)}
            </ul>
          )}
          {books.length > 0 && results.length === 0 && (
            <div className="library-empty">
              <p>Nenhum livro encontrado{query.trim() && ` para “${query.trim()}”`}{theme && ` em ${theme.name}`}. Confira a escrita ou veja a lista completa.</p>
              <button type="button" className="cta" onClick={() => setParams({}, options)}>Ver todos os livros</button>
            </div>
          )}
          {status === 'ready' && books.length === 0 && (
            <div className="library-empty">
              <p>A biblioteca ainda está vazia.</p>
              <Link className="cta" to="/">Indicar o primeiro livro</Link>
            </div>
          )}
        </div>
      </div>
    </Shell>
  )
}
