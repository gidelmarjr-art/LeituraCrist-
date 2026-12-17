import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import ThemeToggle from '../../components/ThemeToggle'
import { libraryPath, submitPath } from '../../config/site'
import { useActive } from './NavSpy'

const PAGES = [['/', 'Início'], [libraryPath, 'Biblioteca'], ['/sobre', 'Sobre']]

// Menu em tela cheia para telas em que os links do topo não cabem. Nas páginas
// com seções, mostra também os atalhos delas.
export default function MobileMenu({ links = [] }) {
  const dialog = useRef(null)
  const { pathname } = useLocation()
  const sections = links.filter(([href]) => href.startsWith('#') && !['#biblioteca', '#sobre'].includes(href))
  const active = useActive(links)

  // Se a janela ficar larga, o menu do topo volta e este se fecha.
  useEffect(() => {
    const wide = matchMedia('(min-width: 1181px)')
    const close = () => wide.matches && dialog.current.close()
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  return (
    <>
      <button type="button" className="menu-open" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        Menu<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500h16M4 15.500h16" /></svg>
      </button>
      <dialog className="menu" ref={dialog} aria-label="Menu" onClick={(event) => event.target.closest('a') && dialog.current.close()}>
        <div className="menu-head">
          <span className="menu-title">Leitura em Cristo</span>
          <ThemeToggle className="theme-toggle-light" />
          <button type="button" className="menu-close" onClick={() => dialog.current.close()}>
            Fechar<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <nav className="menu-pages" aria-label="Páginas">
          {PAGES.map(([href, label], i) => (
            <Link key={href} to={href} aria-current={href === pathname ? 'page' : undefined} style={{ '--i': i }}>{label}</Link>
          ))}
        </nav>
        {sections.length > 0 && (
          <nav className="menu-sections" aria-labelledby="menu-secoes">
            <h2 id="menu-secoes">Nesta página</h2>
            {sections.map(([href, label]) => <a key={href} href={href} aria-current={href === active ? 'location' : undefined}>{label}</a>)}
          </nav>
        )}
        <Link className="cta cta-light" to={submitPath}>Indicar um livro<Arrow /></Link>
      </dialog>
    </>
  )
}
