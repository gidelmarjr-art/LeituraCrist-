import { useMemo, useState } from 'react'
import Cover from '../../components/Cover'
import { api } from '../../data/api'
import { bookKey, filterBooks, normalize } from '../../lib/books'
import { ago } from './stats'

const TABS = [
  ['pendente', 'Aguardando'],
  ['aprovado', 'Aprovados'],
  ['recusado', 'Recusados'],
]
const DONE = { aprovado: 'aprovado e já aparece na Biblioteca', recusado: 'recusado e não aparece no site', pendente: 'voltou para a fila de análise' }

export default function Review({ books, categories, onChange }) {
  const [tab, setTab] = useState('pendente')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(null)
  const [notice, setNotice] = useState(null)

  const count = (status) => books.filter((b) => b.status === status).length
  const list = useMemo(() => {
    const found = filterBooks(books.filter((b) => b.status === tab), { query })
    // A fila anda da indicação mais antiga para a mais nova; as outras abas mostram as últimas decisões primeiro.
    const time = (b) => new Date(tab === 'pendente' ? b.created_at : b.reviewed_at ?? b.created_at).getTime()
    return found.sort((a, b) => (tab === 'pendente' ? time(a) - time(b) : time(b) - time(a)))
  }, [books, tab, query])

  async function move(book, status, undo = false) {
    setBusy(book.id)
    try {
      const saved = await api.setStatus(book, status)
      onChange(saved)
      setNotice(undo ? null : { book: saved, from: book.status })
    } catch (error) {
      setNotice({ error: error.message })
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="review">
      <div className="review-bar">
        <div className="review-tabs" role="tablist" aria-label="Situação">
          {TABS.map(([status, name]) => (
            <button key={status} type="button" role="tab" aria-selected={tab === status} onClick={() => { setTab(status); setNotice(null) }}>
              {name}<small>{count(status)}</small>
            </button>
          ))}
        </div>
        <input className="review-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por título ou autor" aria-label="Buscar por título ou autor" />
      </div>

      <div className="review-notice" role="status">
        {notice?.error && <p className="review-error">{notice.error}</p>}
        {notice?.book && (
          <p>
            <b>“{notice.book.title}”</b> foi {DONE[notice.book.status]}.
            <button type="button" className="dash-link" onClick={() => move(notice.book, notice.from, true)}>Desfazer</button>
          </p>
        )}
      </div>

      {list.length === 0 ? (
        <p className="dash-empty review-empty">
          {query ? 'Nenhum livro com essa busca.' : tab === 'pendente' ? 'Tudo em dia: nenhum livro aguardando análise.' : 'Nenhum livro aqui ainda.'}
        </p>
      ) : (
        <ul className="review-list">
          {list.map((book) => (
            <Card key={book.id} book={book} books={books} categories={categories} busy={busy === book.id} onMove={(status) => move(book, status)} />
          ))}
        </ul>
      )}
    </div>
  )
}

function Card({ book, books, categories, busy, onMove }) {
  const [open, setOpen] = useState(false)
  const category = categories.find((c) => c.id === book.category_id)
  // Avisa quando já existe um livro com o mesmo título (de outro autor ou escrito diferente).
  const twin = books.find((b) => b.id !== book.id && b.status !== 'recusado' && normalize(b.title) === normalize(book.title) && bookKey(b) !== bookKey(book))
  let host = null
  try { host = book.external_url && new URL(book.external_url).host.replace(/^www\./, '') } catch { /* link inválido */ }

  return (
    <li className="review-card">
      <div className="review-cover"><Cover book={book} category={category} /></div>
      <div className="review-body">
        <h3>{book.title}</h3>
        <p className="review-author">{book.author}</p>
        <dl className="review-facts">
          <div><dt>Tema</dt><dd>{category?.name ?? <>“{book.custom_category ?? 'sem tema'}” <span className="review-flag">tema novo</span></>}</dd></div>
          <div><dt>Enviado</dt><dd>{ago(book.created_at)}</dd></div>
          {book.reviewed_at && <div><dt>Decidido</dt><dd>{ago(book.reviewed_at)}</dd></div>}
          {host && <div><dt>Link</dt><dd><a href={book.external_url} target="_blank" rel="noreferrer noopener">{host}</a></dd></div>}
        </dl>
        {book.synopsis ? (
          <div className={`review-synopsis ${open ? 'open' : ''}`}>
            <p>{book.synopsis}</p>
            {book.synopsis.length > 280 && <button type="button" className="dash-link" onClick={() => setOpen(!open)}>{open ? 'Mostrar menos' : 'Ler a sinopse inteira'}</button>}
          </div>
        ) : <p className="review-missing">Sem sinopse.</p>}
        {!book.cover_url && <p className="review-missing">Sem capa: o site desenha uma com o título e o autor.</p>}
        {twin && <p className="review-warn">Já existe “{twin.title}”, de {twin.author}{twin.status === 'pendente' ? ', também na fila' : ''}. Confira se não é o mesmo livro.</p>}
        <div className="review-actions">
          {book.status !== 'aprovado' && <button type="button" className="dash-button" disabled={busy} onClick={() => onMove('aprovado')}>Aprovar</button>}
          {book.status !== 'recusado' && <button type="button" className="dash-button dash-button-quiet" disabled={busy} onClick={() => onMove('recusado')}>{book.status === 'aprovado' ? 'Tirar do site' : 'Recusar'}</button>}
          {book.status !== 'pendente' && <button type="button" className="dash-link" disabled={busy} onClick={() => onMove('pendente')}>Voltar para a fila</button>}
        </div>
      </div>
    </li>
  )
}
