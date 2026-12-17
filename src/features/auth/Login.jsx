import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, isDemo } from '../../data/api'
import { useAppData } from '../../data/AppData'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function Login() {
  const { user } = useAppData()
  const { state } = useLocation()
  const [creating, setCreating] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = creating ? 'Criar conta de colaborador' : 'Entrar'
  usePageTitle(title)

  if (user) return <Navigate to={state?.from ?? '/meus-cadastros'} replace />

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = form.get('email').trim()
    setBusy(true)
    setError('')
    try {
      if (creating) {
        if (await api.signUp(email, form.get('password'))) setConfirmEmail(email)
      } else {
        await api.signIn(email, form.get('password'))
      }
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  if (confirmEmail) {
    return (
      <div className="wrap page narrow" role="status">
        <h1>Confirme seu e-mail</h1>
        <p>Enviamos um link para {confirmEmail}. Abra-o para ativar sua conta. Se você já tinha uma conta com este e-mail, basta entrar.</p>
        <button type="button" className="text-button" onClick={() => { setConfirmEmail(''); setCreating(false) }}>Ir para a entrada</button>
      </div>
    )
  }

  return (
    <div className="wrap page narrow">
      <h1>{title}</h1>
      <p>A conta é só para quem cadastra livros. Para consultar o acervo, não precisa entrar.</p>
      {isDemo && <p className="note">Na demonstração, use qualquer e-mail e uma senha inventada. A senha não é guardada.</p>}
      <form className="form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="password">Senha</label>
          <input id="password" name="password" type="password" required minLength={creating ? 8 : undefined}
            autoComplete={creating ? 'new-password' : 'current-password'}
            aria-describedby={creating ? 'password-hint' : undefined} />
          {creating && <p className="hint" id="password-hint">Pelo menos 8 caracteres.</p>}
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="row">
          <button className="button" disabled={busy}>{busy ? 'Aguarde…' : creating ? 'Criar conta' : 'Entrar'}</button>
          <button type="button" className="text-button" onClick={() => { setCreating(!creating); setError('') }}>
            {creating ? 'Já tenho conta' : 'Criar uma conta'}
          </button>
        </div>
      </form>
    </div>
  )
}
