import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { libraryPath } from '../../lib/site'
import { usePageTitle } from '../../lib/usePageTitle'
import Arc from './Arc'
import { useCollection } from './collection'
import Journey from './Journey'
import Orbit from './Orbit'
import { Closing, Questions, Themes } from './Sections'
import Shell from './Shell'

// Intercala os livros com capa enviada e os de capa desenhada, começando pelos primeiros.
function interleave(books) {
  const covers = books.filter((book) => book.cover_url)
  const drawn = books.filter((book) => !book.cover_url)
  const mixed = []
  while (covers.length || drawn.length) mixed.push(...covers.splice(0, 1), ...drawn.splice(0, 1))
  return mixed
}

export default function Landing() {
  usePageTitle()
  const { books, themes, status, error, reload } = useCollection()
  const mixed = useMemo(() => interleave(books), [books])
  const ready = mixed.length > 0
  const links = [
    ...(ready ? [['#favoritos', 'Favoritos'], ['#como-funciona', 'Como funciona'], ['#temas', 'Temas']] : []),
    ['#perguntas', 'Perguntas'],
  ]

  return (
    <Shell
      links={links}
      middle={
        <nav aria-label="Principal">
          <Link to={libraryPath}>Biblioteca</Link>
          {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
      }
    >
      <Orbit books={mixed} themes={themes} total={books.length} />
      {status === 'error' && (
        <div className="wrap load-error" role="alert"><p>{error}</p><button type="button" className="cta" onClick={reload}>Tentar de novo</button></div>
      )}
      {ready && <Arc books={mixed} />}
      {ready && <Journey books={mixed} />}
      {ready && <Themes themes={themes} />}
      <Questions />
      <Closing books={mixed} />
    </Shell>
  )
}
