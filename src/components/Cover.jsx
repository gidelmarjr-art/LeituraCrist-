import { useEffect, useState } from 'react'
import { clothStyle } from '../lib/books'

// Sem imagem (ou se ela não carregar), desenha uma encadernação na cor da categoria.
export default function Cover({ book, category }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [book.cover_url])

  if (book.cover_url && !failed) {
    return (
      <span className="cover">
        <img src={book.cover_url} alt={`Capa de ${book.title}`} loading="lazy" onError={() => setFailed(true)} />
      </span>
    )
  }
  return (
    <span className="cover cover-cloth" style={clothStyle(category)} aria-hidden="true">
      <span className="cover-title">{book.title || 'Título do livro'}</span>
      <span className="cover-author">{book.author || 'Autor'}</span>
    </span>
  )
}
