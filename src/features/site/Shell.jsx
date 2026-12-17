import '@fontsource-variable/schibsted-grotesk'
import './site.css'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import ThemeToggle from '../../components/ThemeToggle'
import Footer from './Footer'
import MobileMenu from './MobileMenu'
import { isStill } from './motion'
import { submitPath } from '../../config/site'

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

// Topo e rodapé comuns à landing e à Biblioteca. `middle` é o centro do topo e
// `links` são os atalhos da coluna "Nesta página" do rodapé.
export default function Shell({ middle, links, children }) {
  return (
    <div className="landing" id="inicio" onClick={glide}>
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <header className="top">
        <div className="wrap">
          <Link to="/" className="brand">
            <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" /><path d="M16 10.5C13.5 8.8 10.500 8.400 7.500 8.800v13c3-.4 6 0 8.500 1.700 2.500-1.700 5.500-2.100 8.500-1.700v-13c-3-.4-6 0-8.500 1.700zm0 0v13" /></svg>
            Leitura em Cristo
          </Link>
          {middle}
          <div className="top-end">
            <Link className="cta cta-quiet" to={submitPath}>Indicar um livro<Arrow /></Link>
            <ThemeToggle />
            <MobileMenu links={links} />
          </div>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>{children}</main>
      <Footer links={links} />
    </div>
  )
}
