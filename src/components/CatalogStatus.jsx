import { useAppData } from '../data/AppData'

// Mostra carregamento ou erro do acervo; com os livros prontos, mostra o conteúdo.
export default function CatalogStatus({ children }) {
  const { status, error, reload } = useAppData()
  if (status === 'loading') return <p className="wrap page" role="status">Abrindo o acervo…</p>
  if (status === 'error') {
    return (
      <div className="wrap page narrow" role="alert">
        <p>{error}</p>
        <button type="button" className="button" onClick={reload}>Tentar de novo</button>
      </div>
    )
  }
  return children
}
