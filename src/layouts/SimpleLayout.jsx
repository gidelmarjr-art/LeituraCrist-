import { Link, Outlet } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle'

// Cabeçalho das páginas de consulta enquanto o site é só o formulário.
export default function SimpleLayout() {
  return (
    <>
      <header className="site-header">
        <div className="wrap site-header-row">
          <Link to="/livros" className="wordmark">Leitura em Cristo</Link>
          <nav aria-label="Principal"><Link to="/">Indicar um livro</Link><ThemeToggle className="theme-toggle-light" /></nav>
        </div>
      </header>
      <main><Outlet /></main>
    </>
  )
}
