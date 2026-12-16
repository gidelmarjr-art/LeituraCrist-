import { supabase } from './supabase'

const BUCKET = 'capas'
const PAGE = 1000 // limite padrão de linhas por consulta no Supabase
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

const AUTH_MESSAGES = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos antes de entrar.',
  user_already_exists: 'Já existe uma conta com este e-mail. Tente entrar.',
  email_exists: 'Já existe uma conta com este e-mail. Tente entrar.',
  weak_password: 'Escolha uma senha mais forte.',
  signup_disabled: 'A criação de contas está fechada. Peça um convite à liderança.',
  email_address_invalid: 'Este e-mail não parece válido.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Aguarde alguns minutos.',
}

function unwrap({ data, error }) {
  if (error) {
    console.error(error)
    throw new Error('Não foi possível falar com o acervo. Verifique a conexão e tente de novo.')
  }
  return data
}

function unwrapAuth({ data, error }) {
  if (error) throw new Error(AUTH_MESSAGES[error.code] ?? 'Não foi possível concluir. Tente de novo.')
  return data
}

async function listBooks() {
  const books = []
  for (;;) {
    const page = unwrap(
      await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false })
        .order('id')
        .range(books.length, books.length + PAGE - 1),
    )
    books.push(...page)
    if (page.length < PAGE) return books
  }
}

async function uploadCover(file, userId) {
  const path = `${userId}/${crypto.randomUUID()}.${EXTENSIONS[file.type]}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type })
  if (error) {
    console.error(error)
    throw new Error('Não foi possível enviar a capa. Tente outra imagem ou use um endereço.')
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

// Apaga a imagem se ela estiver no nosso bucket. Uma falha aqui só deixa um
// arquivo órfão, então não interrompe a ação principal.
async function removeCover(url) {
  const path = url?.split(`/storage/v1/object/public/${BUCKET}/`)[1]
  if (!path) return
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) console.warn('Capa antiga não removida:', error)
}

export const supabaseApi = {
  onUserChange(callback) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  },

  async signIn(email, password) {
    unwrapAuth(await supabase.auth.signInWithPassword({ email, password }))
  },

  // A chave do link privado é a senha da conta única usada pelo formulário.
  async signInWithKey(key) {
    const { error } = await supabase.auth.signInWithPassword({
      email: import.meta.env.VITE_FORM_EMAIL ?? '',
      password: key,
    })
    if (error?.code === 'invalid_credentials') throw new Error('Este link não vale mais. Peça um novo a quem enviou.')
    if (error) {
      console.error(error)
      throw new Error('Não foi possível abrir o formulário. Verifique a conexão e tente de novo.')
    }
  },

  // Devolve true quando a conta ainda precisa ser confirmada por e-mail.
  async signUp(email, password) {
    const data = unwrapAuth(
      await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/entrar` } }),
    )
    return !data.session
  },

  async signOut() {
    unwrapAuth(await supabase.auth.signOut({ scope: 'local' }))
  },

  async loadCatalog() {
    const [categories, books] = await Promise.all([
      supabase.from('categories').select('*').order('name').then(unwrap),
      listBooks(),
    ])
    return { categories, books }
  },

  async saveBook(values, { book, coverFile, user }) {
    const uploaded = coverFile ? await uploadCover(coverFile, user.id) : null
    const row = uploaded ? { ...values, cover_url: uploaded } : values
    let saved
    try {
      const query = book
        ? supabase.from('books').update(row).eq('id', book.id)
        : supabase.from('books').insert(row)
      saved = unwrap(await query.select().single())
    } catch (error) {
      if (uploaded) await removeCover(uploaded)
      throw error
    }
    if (book && book.cover_url !== saved.cover_url) await removeCover(book.cover_url)
    return saved
  },

  async deleteBook(book) {
    // A RLS não gera erro ao barrar uma exclusão: ela só não apaga nada.
    const deleted = unwrap(await supabase.from('books').delete().eq('id', book.id).select('id'))
    if (!deleted.length) throw new Error('Só quem cadastrou este livro pode excluí-lo.')
    await removeCover(book.cover_url)
  },
}
