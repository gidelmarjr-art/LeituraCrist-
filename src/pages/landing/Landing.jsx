import '@fontsource-variable/schibsted-grotesk'
import './landing.css'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import { useAppData } from '../../lib/AppData'
import { catalogPath } from '../../lib/site'
import { usePageTitle } from '../../lib/usePageTitle'
import Arc from './Arc'
import Journey from './Journey'
import { isStill } from './motion'
import Orbit from './Orbit'
import { Closing, Questions, Themes } from './Sections'

// Links internos deslizam até a seção e levam o foco junto.
function glide(event) {
  const link = event.target.closest('a[href^="#"]')
  const target = link && document.getElementById(link.hash.slice(1))
  if (!target) return
  event.preventDefault()
  target.tabIndex = -1
  target.focus({ preventScroll: true })
  target.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' })
}

// Os livros com capa vêm primeiro, intercalados com os de capa desenhada.
function prepare(books, categories) {
  const byId = new Map(categories.map((category) => [category.id, category]))
  let look = 0
  const all = books.map((book) => {
    const category = byId.get(book.category_id)
    return { ...book, look: look++, theme: category?.slug ?? 'outros', themeName: category?.name ?? book.custom_category ?? 'Outros temas' }
  })
  const covers = all.filter((book) => book.cover_url)
  const drawn = all.filter((book) => !book.cover_url)
  const mixed = []
  while (covers.length || drawn.length) mixed.push(...covers.splice(0, 1), ...drawn.splice(0, 1))

  const themes = [...categories, { id: null, slug: 'outros', name: 'Outros temas' }]
    .map((category) => ({ ...category, books: mixed.filter((book) => book.theme === category.slug) }))
    .filter((theme) => theme.books.length)
    .sort((a, b) => b.books.length - a.books.length)
  return { mixed, themes }
}

export default function Landing() {
  usePageTitle()
  const { books, categories, status, error, reload } = useAppData()
  const { mixed, themes } = useMemo(() => prepare(books, categories), [books, categories])
  const ready = mixed.length > 0

  return (
    <div className="landing" onClick={glide}>
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <header className="top">
        <div className="wrap">
          <Link to="/landing" className="brand">
            <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" /><path d="M16 10.5C13.5 8.8 10.500 8.400 7.500 8.800v13c3-.4 6 0 8.500 1.700 2.500-1.700 5.500-2.100 8.500-1.700v-13c-3-.4-6 0-8.500 1.700zm0 0v13" /></svg>
            Leitura em Cristo
          </Link>
          <nav aria-label="Principal">
            {ready && <a href="#favoritos">Favoritos</a>}
            {ready && <a href="#como-funciona">Como funciona</a>}
            {ready && <a href="#temas">Temas</a>}
            <a href="#perguntas">Perguntas</a>
          </nav>
          <Link className="cta cta-quiet" to="/">Indicar um livro<Arrow /></Link>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <Orbit books={mixed} themes={themes} total={books.length} />
        {status === 'error' && (
          <div className="wrap load-error" role="alert"><p>{error}</p><button type="button" className="cta" onClick={reload}>Tentar de novo</button></div>
        )}
        {ready && <Arc books={mixed} />}
        {ready && <Journey books={mixed} />}
        {ready && <Themes themes={themes} />}
        <Questions />
        <Closing books={mixed} />
      </main>
      <footer className="bottom">
        <div className="wrap">
          <p className="brand">Leitura em Cristo</p>
          <nav aria-label="Rodapé">
            <Link to={catalogPath}>Livros cadastrados</Link>
            <Link to="/">Indicar um livro</Link>
            <a href="#perguntas">Perguntas</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
