import { useRef, useState } from 'react'
import { useAppData } from '../../data/AppData'

export default function DeleteBook({ book, onDeleted }) {
  const { deleteBook } = useAppData()
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await deleteBook(book)
      onDeleted?.()
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className="text-button danger" onClick={() => dialog.current.showModal()}
        aria-label={`Excluir ${book.title}`}>
        Excluir
      </button>
      <dialog ref={dialog} aria-label="Excluir livro">
        <p className="dialog-title">Excluir “{book.title}”?</p>
        <p>O livro sai do acervo para todos. Não dá para desfazer.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="row">
          <button type="button" className="button button-danger" onClick={confirm} disabled={busy}>
            {busy ? 'Excluindo…' : 'Excluir livro'}
          </button>
          <button type="button" className="text-button" onClick={() => dialog.current.close()}>Cancelar</button>
        </div>
      </dialog>
    </>
  )
}
