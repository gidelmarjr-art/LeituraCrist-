import { Link } from 'react-router-dom'
import { useAppData } from '../../data/AppData'
import { fullSite } from '../../config/site'
import BookGrid from './BookGrid'

// Filtro por categoria, contagem e grade. Recebe o resultado de useBookFilter.
export default function BookList({ filter }) {
  const { books, categories } = useAppData()
  const { query, category, results, setFilter, clear } = filter
  return (
    <>
      <div className="filters" role="group" aria-label="Filtrar por categoria">
        <button type="button" aria-pressed={!category} onClick={() => setFilter('categoria', '')}>Todas</button>
        {categories.map((c) => (
          <button key={c.id} type="button" aria-pressed={c === category}
            onClick={() => setFilter('categoria', c === category ? '' : c.slug)}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="section-head">
        <h2 id="acervo">{category?.name ?? 'Todos os livros'}</h2>
        <p role="status">{results.length === 1 ? '1 livro' : `${results.length} livros`}</p>
      </div>
      {results.length > 0 && <BookGrid books={results} />}
      {results.length === 0 && books.length > 0 && (
        <div className="empty">
          <p>Nenhum livro encontrado{query && ` para “${query}”`}{category && ` em ${category.name}`}.</p>
          <button type="button" className="button" onClick={clear}>Ver todos os livros</button>
        </div>
      )}
      {books.length === 0 && (
        <div className="empty">
          <p>Ainda não há livros cadastrados.</p>
          <Link className="button" to={fullSite ? '/novo' : '/'}>Cadastrar o primeiro livro</Link>
        </div>
      )}
    </>
  )
}
