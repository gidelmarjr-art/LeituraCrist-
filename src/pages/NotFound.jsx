import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'

export default function NotFound() {
  usePageTitle('Não encontrado')
  return (
    <div className="wrap page narrow">
      <h1>Não encontramos esta página</h1>
      <p>O livro pode ter sido removido ou o endereço está incompleto.</p>
      <Link className="button" to="/">Ver o acervo</Link>
    </div>
  )
}
