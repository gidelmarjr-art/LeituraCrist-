import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router-dom'
import { api, isDemo } from '../data/api'
import { useAppData } from '../data/AppData'
import ThemeToggle from '../components/ThemeToggle'

export default function Layout() {
  const { user } = useAppData()
  return (
    <>
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      {isDemo && (
        <p className="demo-bar">Modo demonstração: os cadastros ficam só neste navegador.</p>
      )}
      <header className="site-header">
        <div className="wrap site-header-row">
          <Link to="/" className="wordmark">Leitura em Cristo</Link>
          <nav aria-label="Principal">
            <NavLink to="/" end>Acervo</NavLink>
            {user && <NavLink to="/meus-cadastros">Meus cadastros</NavLink>}
            {user && <NavLink to="/novo">Novo livro</NavLink>}
            {user && <button type="button" onClick={() => api.signOut().catch((e) => alert(e.message))}>Sair</button>}
            {user === null && <NavLink to="/entrar">Entrar</NavLink>}
            <ThemeToggle className="theme-toggle-light" />
          </nav>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}><Outlet /></main>
      <footer className="site-footer">
        <div className="wrap">
          <p className="footer-name">Leitura em Cristo</p>
          <p>Um acervo de indicações feito por pessoas da igreja. <Link to="/novo">Indique um livro</Link></p>
        </div>
      </footer>
      <ScrollRestoration />
    </>
  )
}
