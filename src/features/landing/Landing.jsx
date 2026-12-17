import './landing.css'
import { useMemo } from 'react'
import { usePageTitle } from '../../hooks/usePageTitle'
import AboutPeek from './AboutPeek'
import Arc from './Arc'
import { useCollection } from '../site/collection'
import Doors from './Doors'
import Journey from './Journey'
import NavSpy from '../site/NavSpy'
import Orbit from './Orbit'
import { Closing, Questions } from './Sections'
import Shell from '../site/Shell'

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
    ...(ready ? [['#favoritos', 'Favoritos'], ['#biblioteca', 'Biblioteca'], ['#como-funciona', 'Como funciona']] : []),
    ['#sobre', 'Sobre'],
    ['#perguntas', 'Perguntas'],
  ]

  return (
    <Shell
      links={links}
      middle={<NavSpy links={links} />}
    >
      <Orbit books={mixed} themes={themes} total={books.length} />
      {status === 'error' && (
        <div className="wrap load-error" role="alert"><p>{error}</p><button type="button" className="cta" onClick={reload}>Tentar de novo</button></div>
      )}
      {ready && <Arc books={mixed} />}
      {ready && <Doors books={mixed} themes={themes} />}
      {ready && <Journey books={mixed} />}
      <AboutPeek books={mixed} />
      <Questions />
      <Closing books={mixed} />
    </Shell>
  )
}
