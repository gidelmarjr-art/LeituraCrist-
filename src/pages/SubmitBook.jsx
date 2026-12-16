import { useState } from 'react'
import CatalogStatus from '../components/CatalogStatus'
import Cover from '../components/Cover'
import { isDemo } from '../lib/api'
import { useAppData } from '../lib/AppData'
import { missingConfig } from '../lib/supabase'
import { usePageTitle } from '../lib/usePageTitle'
import { Form } from './BookForm'

// Página única da fase atual: quem abre o link cadastra, sem login.
export default function SubmitBook() {
  return (
    <>
      {isDemo && import.meta.env.DEV && <p className="demo-bar">Modo demonstração: os cadastros ficam só neste navegador.</p>}
      <header className="site-header">
        <div className="wrap site-header-row"><span className="wordmark">Leitura em Cristo</span></div>
      </header>
      <main><SubmitForm /></main>
    </>
  )
}

function SubmitForm() {
  const [saved, setSaved] = useState(null)
  usePageTitle('Cadastrar livro')

  // No site publicado, sem Supabase nada seria guardado: melhor não abrir.
  if (isDemo && import.meta.env.PROD) {
    return (
      <div className="wrap page narrow" role="alert">
        <h1>Formulário indisponível</h1>
        <p>O site ainda não está ligado ao banco de dados. Falta configurar: {missingConfig.join(' e ')}.</p>
      </div>
    )
  }
  return (
    <CatalogStatus>
      {saved
        ? <Submitted book={saved} onAgain={() => setSaved(null)} />
        : <Form onSaved={(book) => { setSaved(book); window.scrollTo(0, 0) }} />}
    </CatalogStatus>
  )
}

function Submitted({ book, onAgain }) {
  const { categoryOf } = useAppData()
  return (
    <div className="wrap page narrow submitted">
      <div role="status">
        <h1>Livro cadastrado</h1>
        <p className="form-intro">“{book.title}” já está guardado. Obrigado pela indicação!</p>
      </div>
      <Cover book={book} category={categoryOf(book)} />
      <button type="button" className="button" onClick={onAgain}>Cadastrar outro livro</button>
    </div>
  )
}
