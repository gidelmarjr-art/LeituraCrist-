import './library.css'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import { isHttpUrl, normalize } from '../../lib/books'
import { libraryPath } from '../../lib/site'
import { usePageTitle } from '../../lib/usePageTitle'
import { useCollection } from '../landing/collection'
import Face, { useSpine } from '../landing/Face'
import Shell from '../landing/Shell'
import BookTile from './BookTile'
import SearchBox from './SearchBox'

const dateOf = (value) => new Date(value).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

export default function LibraryBook() {
  const { id } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { books, status, error, reload } = useCollection()
  const book = books.find((b) => b.id === id)
  usePageTitle(book?.title ?? 'Biblioteca')

  return (
    <Shell middle={<SearchBox onSubmit={(text) => navigate(text ? `${libraryPath}?busca=${encodeURIComponent(text)}` : libraryPath)} />}>
      <div className="wrap volume-page">
        <Link className="volume-back" to={`${libraryPath}${state?.from ?? ''}`} viewTransition><Arrow />Biblioteca</Link>
        {book && <Volume key={id} book={book} books={books} />}
        {!book && status === 'loading' && <p role="status">Abrindo o livro…</p>}
        {!book && status === 'error' && (
          <div className="library-empty" role="alert">
            <p>{error}</p>
            <button type="button" className="cta" onClick={reload}>Tentar de novo</button>
          </div>
        )}
        {!book && status === 'ready' && (
          <div className="library-empty">
            <h1>Livro não encontrado</h1>
            <p>Ele pode ter saído da biblioteca, ou o endereço está incompleto.</p>
            <Link className="cta" to={libraryPath}>Ver todos os livros</Link>
          </div>
        )}
      </div>
    </Shell>
  )
}

function Volume({ book, books }) {
  const spine = useSpine(book)
  const others = books.filter((b) => b.id !== book.id)
  const author = normalize(book.author)
  const sameAuthor = others.filter((b) => normalize(b.author) === author).slice(0, 5)
  const sameTheme = others.filter((b) => b.themeName === book.themeName && !sameAuthor.includes(b)).slice(0, 5)

  return (
    <>
      <article className="volume">
        <div className="volume-stage" style={spine}>
          <div className="volume-cover" aria-hidden="true" style={{ viewTransitionName: 'capa' }}><Face book={book} /></div>
        </div>
        <div className="volume-text">
          <h1>{book.title}</h1>
          <p className="volume-author">de <Link to={`${libraryPath}?busca=${encodeURIComponent(book.author)}`}>{book.author}</Link></p>
          <h2>Sinopse</h2>
          <p className="volume-synopsis">{book.synopsis?.trim() || 'Este livro ainda não tem sinopse.'}</p>
          <dl>
            <div><dt>Tema</dt><dd><Link to={`${libraryPath}?categoria=${book.theme}`}>{book.themeName}</Link></dd></div>
            <div><dt>Autor</dt><dd>{book.author}</dd></div>
            {book.created_at && <div><dt>Na biblioteca desde</dt><dd>{dateOf(book.created_at)}</dd></div>}
          </dl>
          {isHttpUrl(book.external_url) && (
            <a className="cta" href={book.external_url} target="_blank" rel="noopener noreferrer">
              Saber mais sobre o livro<Arrow /><span className="sr-only"> (abre em nova aba)</span>
            </a>
          )}
        </div>
      </article>
      <More title={`Mais de ${book.author}`} books={sameAuthor} />
      <More title={`Mais em ${book.themeName}`} books={sameTheme} />
    </>
  )
}

function More({ title, books }) {
  if (!books.length) return null
  return (
    <section className="more">
      <h2>{title}</h2>
      <ul className="tiles">{books.map((book, i) => <li key={book.id}><BookTile book={book} delay={i * 0.05} /></li>)}</ul>
    </section>
  )
}
