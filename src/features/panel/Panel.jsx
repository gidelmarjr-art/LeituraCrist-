import '@fontsource-variable/schibsted-grotesk'
import './panel.css'
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ThemeToggle from '../../components/ThemeToggle'
import { api, isDemo } from '../../data/api'
import { useAppData } from '../../data/AppData'
import { usePageTitle } from '../../hooks/usePageTitle'
import Overview from './Overview'
import Review from './Review'

// Painel separado do site: estatísticas e análise das indicações.
// Só entra quem tem conta e está na tabela public.admins.
export default function Panel() {
  usePageTitle('Painel')
  const { user } = useAppData()
  const [admin, setAdmin] = useState()

  useEffect(() => {
    setAdmin(undefined)
    if (!user) return
    let live = true
    api.isAdmin().then((yes) => live && setAdmin(yes), () => live && setAdmin(false))
    return () => { live = false }
  }, [user])

  if (isDemo && import.meta.env.PROD) return <Frame><Message title="Painel indisponível" text="O site ainda não está ligado ao banco de dados." /></Frame>
  if (user === undefined || (user && admin === undefined)) return <Frame><p className="dash-wait">Carregando…</p></Frame>
  if (!user) return <Frame><SignIn /></Frame>
  if (!admin) {
    return (
      <Frame user={user}>
        <Message title="Esta conta não tem acesso" text="O painel é só para quem cuida do acervo. Se esta conta deveria entrar, ela precisa ser liberada no Supabase." />
      </Frame>
    )
  }
  return <Dashboard user={user} />
}

function Frame({ user, tabs, children }) {
  return (
    <div className="dash">
      <header className="dash-top">
        <Link to="/painel" className="dash-brand">
          <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" /><path d="M16 10.5C13.5 8.8 10.5 8.4 7.5 8.8v13c3-.4 6 0 8.5 1.7 2.5-1.7 5.5-2.1 8.5-1.7v-13c-3-.4-6 0-8.5 1.7zm0 0v13" /></svg>
          Leitura em Cristo <span>Painel</span>
        </Link>
        {tabs}
        <div className="dash-top-end">
          <Link className="dash-link" to="/landing" target="_blank">Ver o site</Link>
          <ThemeToggle />
          {user && <button type="button" className="dash-button dash-button-quiet" onClick={() => api.signOut().catch((e) => alert(e.message))}>Sair</button>}
        </div>
      </header>
      <main className="dash-main" id="conteudo" tabIndex={-1}>{children}</main>
    </div>
  )
}

function Message({ title, text }) {
  return (
    <div className="dash-box">
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  )
}

function SignIn() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await api.signIn(form.get('email').trim(), form.get('senha'))
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }
  return (
    <form className="dash-box dash-signin" onSubmit={submit}>
      <h1>Entrar no painel</h1>
      <p>Use a conta de administrador do Leitura em Cristo.</p>
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" type="email" autoComplete="username" required />
      <label htmlFor="senha">Senha</label>
      <input id="senha" name="senha" type="password" autoComplete="current-password" required />
      {error && <p className="review-error" role="alert">{error}</p>}
      <button type="submit" className="dash-button" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
    </form>
  )
}

function Dashboard({ user }) {
  const { reload } = useAppData()
  const [params] = useSearchParams()
  const tab = params.get('aba') === 'analise' ? 'analise' : 'geral'
  const [data, setData] = useState({ status: 'loading' })

  const load = useCallback(async () => {
    setData((d) => ({ ...d, status: d.books ? 'ready' : 'loading' }))
    try {
      setData({ status: 'ready', ...(await api.loadPanel()) })
    } catch (error) {
      setData({ status: 'error', error: error.message })
    }
  }, [])
  useEffect(() => { load() }, [load])

  // Mantém a lista do painel e a do site em dia depois de cada decisão.
  const changed = useCallback((saved) => {
    setData((d) => ({ ...d, books: d.books.map((b) => (b.id === saved.id ? saved : b)) }))
    reload()
  }, [reload])

  const waiting = data.books?.filter((b) => b.status === 'pendente').length ?? 0
  const tabs = (
    <nav className="dash-tabs" aria-label="Painel">
      <Link to="?" aria-current={tab === 'geral' ? 'page' : undefined}>Visão geral</Link>
      <Link to="?aba=analise" aria-current={tab === 'analise' ? 'page' : undefined}>
        Análise{waiting > 0 && <small>{waiting}</small>}
      </Link>
    </nav>
  )

  return (
    <Frame user={user} tabs={tabs}>
      <div className="dash-head">
        <h1>{tab === 'geral' ? 'Visão geral' : 'Análise das indicações'}</h1>
        <p>{tab === 'geral' ? 'Como o site está sendo usado e como anda o acervo.' : 'Aprove o que pode ir para a Biblioteca. Nada aparece no site antes disso.'}</p>
        <button type="button" className="dash-link" onClick={load}>Atualizar</button>
      </div>
      {data.status === 'loading' && <p className="dash-wait">Carregando os dados…</p>}
      {data.status === 'error' && <div className="dash-box" role="alert"><p>{data.error}</p><button type="button" className="dash-button" onClick={load}>Tentar de novo</button></div>}
      {data.status === 'ready' && (tab === 'geral'
        ? <Overview {...data} />
        : <Review books={data.books} categories={data.categories} onChange={changed} />)}
    </Frame>
  )
}
