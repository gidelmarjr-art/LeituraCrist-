import { Link } from 'react-router-dom'
import BookGrid from '../components/BookGrid'
import CatalogStatus from '../components/CatalogStatus'
import DeleteBook from '../components/DeleteBook'
import { useAppData } from '../lib/AppData'
import { usePageTitle } from '../lib/usePageTitle'

export default function MyBooks() {
  usePageTitle('Meus cadastros')
  const { books, canEdit } = useAppData()
  const mine = books.filter(canEdit)
  return (
    <CatalogStatus>
      <div className="wrap page">
        <div className="section-head">
          <h1>Meus cadastros</h1>
          {mine.length > 0 && <Link className="button" to="/novo">Novo livro</Link>}
        </div>
        {mine.length > 0 ? (
          <BookGrid books={mine} actions={(book) => (
            <div className="row">
              <Link className="text-button" to={`/livro/${book.id}/editar`} aria-label={`Editar ${book.title}`}>Editar</Link>
              <DeleteBook book={book} />
            </div>
          )} />
        ) : (
          <div className="empty">
            <p>Você ainda não cadastrou nenhum livro. Comece por um que tenha marcado a sua caminhada.</p>
            <Link className="button" to="/novo">Cadastrar um livro</Link>
          </div>
        )}
      </div>
    </CatalogStatus>
  )
}
