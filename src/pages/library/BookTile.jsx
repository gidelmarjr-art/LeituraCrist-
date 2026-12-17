import { Link, useLocation, useViewTransitionState } from 'react-router-dom'
import { houseFavorites, libraryPath } from '../../lib/site'
import { normalize } from '../../lib/books'
import Face from '../landing/Face'
import Reveal from '../landing/Reveal'

const favorites = new Set(houseFavorites.map(normalize))

// Capa, título e autor. Ao clicar, a capa voa até a página do livro.
export default function BookTile({ book, delay = 0 }) {
  const { pathname, search, state } = useLocation()
  const to = `${libraryPath}/${book.id}`
  const flying = useViewTransitionState(to)
  // Leva junto os filtros da grade, para o botão de voltar devolver a mesma lista.
  const from = pathname === libraryPath ? search : state?.from
  return (
    <Reveal className="rise" delay={delay}>
      <Link className="tile" to={to} state={{ from }} viewTransition>
        <span className="tile-cover">
          <span className="tile-book" aria-hidden="true" style={flying ? { viewTransitionName: 'capa' } : undefined}><Face book={book} /></span>
          {favorites.has(normalize(book.title)) && <b>Favorito da casa</b>}
        </span>
        <span className="tile-title">{book.title}</span>
        <span className="tile-author">{book.author}</span>
        <span className="tile-theme">{book.themeName}</span>
      </Link>
    </Reveal>
  )
}
