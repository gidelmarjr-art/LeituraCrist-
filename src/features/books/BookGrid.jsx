import { Link } from 'react-router-dom'
import { useAppData } from '../../data/AppData'
import Cover from '../../components/Cover'

export default function BookGrid({ books, actions }) {
  const { categoryOf } = useAppData()
  return (
    <ul className="book-grid">
      {books.map((book) => (
        <li key={book.id}>
          <Link to={`/livro/${book.id}`} className="book-link">
            <Cover book={book} category={categoryOf(book)} />
            <span className="book-title">{book.title}</span>
            <span className="book-author">{book.author}</span>
          </Link>
          {actions?.(book)}
        </li>
      ))}
    </ul>
  )
}
