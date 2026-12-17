import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import BookStage from './BookStage'
import CatalogStatus from '../../components/CatalogStatus'
import { useAppData } from '../../data/AppData'
import { bookKey, clothStyle, isHttpUrl, normalize } from '../../lib/books'
import { usePageTitle } from '../../hooks/usePageTitle'
import NotFound from '../books/NotFound'
import { bookPath } from '../../config/site'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE = 3 * 1024 * 1024
const FIELDS = ['title', 'author', 'synopsis', 'category_id', 'custom_category', 'cover_url', 'external_url']
const OTHER = 'outra'

export default function BookForm() {
  const { id } = useParams()
  const { books, canEdit } = useAppData()
  const book = id && books.find((b) => b.id === id)

  let content = <Form book={book} />
  if (id && !book) content = <NotFound />
  else if (id && !canEdit(book)) {
    content = (
      <div className="wrap page narrow">
        <h1>Edição não permitida</h1>
        <p>Só quem cadastrou “{book.title}” pode editá-lo.</p>
        <Link className="button" to={`/livro/${book.id}`}>Voltar ao livro</Link>
      </div>
    )
  }
  return <CatalogStatus>{content}</CatalogStatus>
}

function validate(values, hasFile) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Informe o título.'
  if (!values.author.trim()) errors.author = 'Informe o autor.'
  if (!values.category_id) errors.category_id = 'Escolha uma categoria.'
  if (values.category_id === OTHER && !values.custom_category.trim()) errors.custom_category = 'Escreva a categoria.'
  // "data:" só existe no modo demonstração, quando a capa já foi enviada antes.
  const cover = values.cover_url.trim()
  if (!hasFile && cover && !isHttpUrl(cover) && !cover.startsWith('data:image/')) {
    errors.cover_url = 'Use um endereço completo, começando com https://'
  }
  if (values.external_url.trim() && !isHttpUrl(values.external_url.trim())) {
    errors.external_url = 'Use um endereço completo, começando com https://'
  }
  return errors
}

// onSaved é usado pela página que tem só o formulário.
export function Form({ book, onSaved, heading, intro }) {
  const { books, categories, saveBook } = useAppData()
  const navigate = useNavigate()
  const [values, setValues] = useState(() => ({
    ...Object.fromEntries(FIELDS.map((f) => [f, book?.[f] ?? ''])),
    ...(book?.custom_category && { category_id: OTHER }),
  }))
  const [file, setFile] = useState(null)
  const [fileUrl, setFileUrl] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const title = heading ?? (book ? 'Editar livro' : 'Novo livro')
  usePageTitle(title)

  useEffect(() => {
    if (!file) {
      setFileUrl('')
      return
    }
    const url = URL.createObjectURL(file)
    setFileUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const set = (field) => (event) => {
    setValues({ ...values, [field]: event.target.value })
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
  }

  function chooseFile(event) {
    const chosen = event.target.files[0]
    event.target.value = ''
    if (!chosen) return
    let problem
    if (!IMAGE_TYPES.includes(chosen.type)) problem = 'Use uma imagem JPG, PNG ou WebP.'
    else if (chosen.size > MAX_IMAGE) problem = 'A imagem passa de 3 MB. Escolha uma menor.'
    setErrors({ ...errors, file: problem, cover_url: undefined })
    if (!problem) setFile(chosen)
  }

  function removeCover() {
    setFile(null)
    setValues({ ...values, cover_url: '' })
  }

  const others = books.filter((b) => b.id !== book?.id)
  const sameBook = values.title.trim() && values.author.trim() && others.find((b) => bookKey(b) === bookKey(values))
  const sameTitle = values.title.trim() && others.find((b) => normalize(b.title) === normalize(values.title))

  async function submit(event) {
    event.preventDefault()
    if (sameBook) return document.getElementById('title').focus()
    const found = validate(values, Boolean(file))
    setErrors(found)
    const [first] = Object.keys(found)
    if (first) return document.getElementById(first).focus()

    setBusy(true)
    try {
      // Campos vazios viram null, como no banco.
      const row = Object.fromEntries(Object.entries(values).map(([f, value]) => [f, value.trim() || null]))
      if (values.category_id === OTHER) {
        // Se a pessoa escreveu uma categoria que já existe na lista, usa a da lista.
        const known = categories.find((c) => normalize(c.name) === normalize(values.custom_category))
        row.category_id = known?.id ?? null
        if (known) row.custom_category = null
      } else {
        row.custom_category = null
      }
      const saved = await saveBook(row, { book, coverFile: file })
      if (onSaved) onSaved(saved)
      else navigate(`/livro/${saved.id}`, { replace: true })
    } catch (e) {
      setErrors({ form: e.message })
      setBusy(false)
    }
  }

  const field = (name, hint) => ({
    id: name,
    value: values[name],
    onChange: set(name),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': [hint && `${name}-hint`, errors[name] && `${name}-error`].filter(Boolean).join(' ') || undefined,
  })
  const errorOf = (name) =>
    errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>

  const customCategories = [...new Set(books.map((b) => b.custom_category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  const embeddedCover = values.cover_url.startsWith('data:')
  const preview = { ...values, cover_url: fileUrl || values.cover_url }

  return (
    <div className="split">
      <BookStage
        title={title}
        text={intro ?? 'Veja ao lado como o livro vai aparecer enquanto você preenche.'}
        book={preview}
        category={categories.find((c) => c.id === values.category_id)}
      />
      <form className="panels" onSubmit={submit} noValidate>
        <section className="panel a-up" style={{ '--d': '0.1s' }}>
          <h2>O livro</h2>
          <div className="field">
            <label htmlFor="title">Título</label>
            <input {...field('title')} maxLength={200} autoComplete="off" required />
            {errorOf('title')}
            <div role="status">
              {sameBook && (
                <p className="field-error">
                  Este livro já está cadastrado. <Link to={bookPath(sameBook.id)} target="_blank">Ver o livro</Link>
                </p>
              )}
              {!sameBook && sameTitle && <p className="hint">Já temos “{sameTitle.title}”, de {sameTitle.author}. Se for o mesmo livro, não precisa cadastrar de novo.</p>}
            </div>
          </div>
          <div className="field">
            <label htmlFor="author">Autor</label>
            <input {...field('author')} maxLength={200} autoComplete="off" required />
            {errorOf('author')}
          </div>
        </section>

        <fieldset className="panel a-up" style={{ '--d': '0.2s' }} aria-describedby={errors.category_id && 'category_id-error'}>
          <legend>Categoria</legend>
          <div className="chips">
            {[...categories, { id: OTHER, name: 'Outra' }].map((c, i) => (
              <label key={c.id} className="chip" style={clothStyle(c)}>
                <input type="radio" name="category_id" value={c.id} id={i === 0 ? 'category_id' : undefined}
                  checked={values.category_id === c.id} onChange={set('category_id')} required />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
          {errorOf('category_id')}
          {values.category_id === OTHER && (
            <div className="field a-up">
              <label htmlFor="custom_category">Qual categoria?</label>
              <input {...field('custom_category')} list="custom-categories" maxLength={60} autoComplete="off" required />
              <datalist id="custom-categories">
                {customCategories.map((name) => <option key={name} value={name} />)}
              </datalist>
              {errorOf('custom_category')}
            </div>
          )}
        </fieldset>

        <section className="panel a-up" style={{ '--d': '0.3s' }}>
          <h2>Mais detalhes <small>opcional</small></h2>
          <div className="field">
            <label htmlFor="synopsis">Sinopse</label>
            <textarea {...field('synopsis', true)} rows={5} maxLength={5000} />
            <p className="hint" id="synopsis-hint">Conte do que o livro trata e para quem você o indica.</p>
          </div>
          <div className="field">
            <label htmlFor="external_url">Onde comprar ou ler</label>
            <input {...field('external_url')} type="url" placeholder="https://" />
            {errorOf('external_url')}
          </div>
        </section>

        <section className="panel a-up" style={{ '--d': '0.4s' }}>
          <h2>Capa <small>opcional</small></h2>
          <div className="field">
            <div className="upload">
              <label htmlFor="file">{file ? 'Trocar imagem' : 'Escolher imagem da capa'}</label>
              <p className="hint" id="file-hint">{file ? file.name : 'JPG, PNG ou WebP de até 3 MB. Sem imagem, a capa usa a cor da categoria.'}</p>
              <input id="file" type="file" accept={IMAGE_TYPES.join(',')} onChange={chooseFile}
                aria-describedby={`file-hint${errors.file ? ' file-error' : ''}`} aria-invalid={Boolean(errors.file)} />
            </div>
            {errorOf('file')}
          </div>
          {!file && !embeddedCover && (
            <div className="field">
              <label htmlFor="cover_url">Ou endereço da imagem</label>
              <input {...field('cover_url')} type="url" placeholder="https://" />
              {errorOf('cover_url')}
            </div>
          )}
          {(file || values.cover_url) && (
            <button type="button" className="text-button" onClick={removeCover}>Remover capa</button>
          )}
        </section>

        <div className="submit a-up" style={{ '--d': '0.5s' }}>
          {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
          <div className="row">
            <button className="button" disabled={busy}>
              {busy ? 'Salvando…' : book ? 'Salvar alterações' : 'Adicionar ao acervo'}
              <Arrow />
            </button>
            {!onSaved && <Link className="text-button" to={book ? `/livro/${book.id}` : '/'}>Cancelar</Link>}
          </div>
        </div>
      </form>
    </div>
  )
}
