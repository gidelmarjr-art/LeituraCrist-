import './library.css'
import { useMemo, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { filterBooks, normalize } from '../../lib/books'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useCollection } from '../site/collection'
import Shell from '../site/Shell'
import BookTile from './BookTile'
import Picker from './Picker'
import SearchBox from './SearchBox'
import { submitPath } from '../../config/site'

const byText = (key) => (a, b) => normalize(a[key]).localeCompare(normalize(b[key]), 'pt-BR')
const ORDERS = {
  '': ['Mais recentes', null, 'Novos primeiro'],
  titulo: ['Título', byText('title'), 'A–Z'],
  autor: ['Autor', byText('author'), 'A–Z'],
}

export default function Library() {
  const sheet = useRef(null)
  const top = useRef(null)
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

  // No celular a lista de temas fica em uma folha; depois da escolha, volta ao início dos resultados.
  function pickInSheet(slug) {
    set('categoria', slug)
    sheet.current.close()
    if (top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView()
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
            <ThemeButtons total={books.length} themes={themes} theme={theme} onPick={(slug) => set('categoria', slug)} />
          </aside>
        )}

        <div className="library-results" ref={top}>
          {books.length > 0 && (
            <div className="library-bar">
              <p role="status">
                <b>{results.length === 1 ? '1 livro' : `${results.length} livros`}</b>
                {theme && ` em ${theme.name}`}{query.trim() && ` para “${query.trim()}”`}
              </p>
              <Picker
                label="Classificar por" value={order} onChange={(key) => set('ordem', key)}
                options={Object.entries(ORDERS).map(([key, [text, , hint]]) => [key, text, hint])}
              />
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
              <Link className="cta" to={submitPath}>Indicar o primeiro livro</Link>
            </div>
          )}
        </div>

        {books.length > 0 && (
          <div className="theme-float">
            <button type="button" className="cta" aria-haspopup="dialog" onClick={() => sheet.current.showModal()}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" /></svg>Temas
            </button>
          </div>
        )}
        <dialog className="theme-sheet" ref={sheet} aria-labelledby="folha-temas" onClick={(event) => event.target === sheet.current && sheet.current.close()}>
          <div className="library-themes">
            <div className="theme-sheet-head">
              <h2 id="folha-temas">Temas</h2>
              <button type="button" className="round" aria-label="Fechar" onClick={() => sheet.current.close()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
            </div>
            <ThemeButtons total={books.length} themes={themes} theme={theme} onPick={pickInSheet} />
          </div>
        </dialog>
      </div>
    </Shell>
  )
}

function ThemeButtons({ total, themes, theme, onPick }) {
  return (
    <div className="theme-buttons">
      <button type="button" aria-pressed={!theme} onClick={() => onPick('')}>Todos<small>{total}</small></button>
      {themes.map((t) => (
        <button key={t.slug} type="button" aria-pressed={t === theme} onClick={() => onPick(t === theme ? '' : t.slug)}>
          {t.name}<small>{t.books.length}</small>
        </button>
      ))}
    </div>
  )
}
