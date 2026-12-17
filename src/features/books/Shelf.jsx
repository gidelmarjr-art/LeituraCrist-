import { Link } from 'react-router-dom'
import { useAppData } from '../../data/AppData'
import { clothStyle } from '../../lib/books'

const MAX = 18

// A estante repete, para o mouse e o toque, os links da grade logo abaixo;
// por isso fica fora da leitura de tela e da navegação por teclado.
export default function Shelf({ books, results }) {
  const { categoryOf } = useAppData()
  const filtering = results.length < books.length
  const onShelf = books.length > MAX && filtering && results.length ? results : books
  const matches = new Set(results.map((book) => book.id))
  return (
    <div className="shelf" aria-hidden="true">
      {onShelf.slice(0, MAX).map((book, i) => (
        <Link
          key={book.id}
          to={`/livro/${book.id}`}
          tabIndex={-1}
          className={`spine ${matches.has(book.id) ? '' : 'spine-out'}`}
          style={{
            ...clothStyle(categoryOf(book)),
            // Altura conforme o título, com variação para parecer uma estante real.
            '--h': `${Math.min(330, 205 + book.title.length * 3 + ((i * 37) % 45))}px`,
            '--w': 48 + ((i * 23) % 26),
          }}
        >
          <span className="spine-title">{book.title}</span>
        </Link>
      ))}
    </div>
  )
}
