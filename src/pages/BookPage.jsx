import { Link, useNavigate, useParams } from 'react-router-dom'
import BookGrid from '../components/BookGrid'
import CatalogStatus from '../components/CatalogStatus'
import Cover from '../components/Cover'
import DeleteBook from '../components/DeleteBook'
import { useAppData } from '../lib/AppData'
import { isHttpUrl, LEVELS } from '../lib/books'
import { catalogPath } from '../lib/site'
import { usePageTitle } from '../lib/usePageTitle'
import NotFound from './NotFound'

export default function BookPage() {
  const { id } = useParams()
  const { books } = useAppData()
  const book = books.find((b) => b.id === id)
  return <CatalogStatus>{book ? <Book key={id} book={book} /> : <NotFound />}</CatalogStatus>
}

function Book({ book }) {
  const { books, categoryOf, canEdit } = useAppData()
  const navigate = useNavigate()
  const category = categoryOf(book)
  const related = category
    ? books.filter((b) => b.category_id === category.id && b.id !== book.id).slice(0, 5)
    : []
  usePageTitle(book.title)

  return (
    <div className="wrap page">
      <article className="book">
        <Cover book={book} category={category} />
        <div className="book-info">
          <h1>{book.title}</h1>
          <p className="book-byline">{book.author}</p>
          <dl>
            {category && (
              <div><dt>Categoria</dt><dd><Link to={`${catalogPath}?categoria=${category.slug}`}>{category.name}</Link></dd></div>
            )}
            {!category && book.custom_category && <div><dt>Categoria</dt><dd>{book.custom_category}</dd></div>}
            {book.level && <div><dt>Nível de leitura</dt><dd>{LEVELS[book.level]}</dd></div>}
          </dl>
          <p className="synopsis">{book.synopsis || 'Este livro ainda não tem sinopse.'}</p>
          {isHttpUrl(book.external_url) && (
            <a className="button" href={book.external_url} target="_blank" rel="noopener noreferrer">
              Onde encontrar<span className="sr-only"> (abre em nova aba)</span>
            </a>
          )}
          {canEdit(book) && (
            <div className="row owner-actions">
              <Link className="text-button" to={`/livro/${book.id}/editar`}>Editar</Link>
              <DeleteBook book={book} onDeleted={() => navigate('/meus-cadastros', { replace: true })} />
            </div>
          )}
        </div>
      </article>
      {related.length > 0 && (
        <section className="related">
          <h2>Mais em {category.name}</h2>
          <BookGrid books={related} />
        </section>
      )}
    </div>
  )
}
