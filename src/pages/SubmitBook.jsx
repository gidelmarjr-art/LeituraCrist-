import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import CatalogStatus from '../components/CatalogStatus'
import Cover from '../components/Cover'
import { api, isDemo } from '../lib/api'
import { useAppData } from '../lib/AppData'
import { usePageTitle } from '../lib/usePageTitle'
import { Form } from './BookForm'

// Página única da fase atual: abre com o link privado (/#chave=...) e só cadastra.
export default function SubmitBook() {
  return (
    <>
      {isDemo && <p className="demo-bar">Modo demonstração: os cadastros ficam só neste navegador.</p>}
      <header className="site-header">
        <div className="wrap site-header-row"><span className="wordmark">Leitura em Cristo</span></div>
      </header>
      <main><PrivateForm /></main>
    </>
  )
}

function PrivateForm() {
  const { user } = useAppData()
  const { hash } = useLocation()
  const key = new URLSearchParams(hash.slice(1)).get('chave')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(null)
  usePageTitle('Cadastrar livro')

  useEffect(() => {
    if (user !== null || (!key && !isDemo)) return
    setError('')
    api.signInWithKey(key).catch((e) => setError(e.message))
  }, [user, key])

  if (user === null && (error || (!key && !isDemo))) {
    return (
      <div className="wrap page narrow" role="alert">
        <h1>Não foi possível abrir</h1>
        <p>{error || 'Este formulário é privado. Abra pelo link completo que você recebeu.'}</p>
      </div>
    )
  }
  if (!user) return <p className="wrap page" role="status">Abrindo o formulário…</p>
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
