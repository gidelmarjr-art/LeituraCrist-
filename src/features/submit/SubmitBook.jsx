import { useState } from 'react'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import BookStage from './BookStage'
import CatalogStatus from '../../components/CatalogStatus'
import { isDemo } from '../../data/api'
import { useAppData } from '../../data/AppData'
import { missingConfig } from '../../data/supabase'
import { usePageTitle } from '../../hooks/usePageTitle'
import { Form } from './BookForm'
import { libraryPath } from '../../config/site'

// Página única da fase atual: quem abre o link cadastra, sem login.
export default function SubmitBook() {
  return (
    <>
      {isDemo && import.meta.env.DEV && <p className="demo-bar">Modo demonstração: os cadastros ficam só neste navegador.</p>}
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
        : <Form heading="Qual livro você indica?"
            intro="Ajude alguém da igreja a encontrar a próxima leitura. Só título, autor e categoria são obrigatórios."
            onSaved={(book) => { setSaved(book); window.scrollTo(0, 0) }} />}
    </CatalogStatus>
  )
}

function Submitted({ book, onAgain }) {
  const { categoryOf } = useAppData()
  const category = categoryOf(book)
  return (
    <div className="split">
      <BookStage spin title="Indicação enviada" text="Obrigado! Vamos analisar o livro e, depois de aprovado, ele aparece na Biblioteca." book={book} category={category} />
      <div className="panels panels-center">
        <section className="panel a-up" style={{ '--d': '0.3s' }} role="status">
          <h2>{book.title}</h2>
          <p>{book.author}</p>
          <p className="hint">{category?.name ?? book.custom_category}</p>
          <p className="review-note">Aguardando análise</p>
          <div className="row">
            <button type="button" className="button" onClick={onAgain}>Indicar outro livro<Arrow /></button>
            <Link className="text-button" to={libraryPath}>Ir para a Biblioteca</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
