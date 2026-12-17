import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../data/api'

// Endereços que não contam: o painel e os antigos, que só redirecionam.
const SKIP = /^\/(painel|landing|livros|livro)(\/|$)/

// Conta cada página uma vez por visita (aba aberta).
export default function CountVisit() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'
    if (SKIP.test(path) || !/^\/[a-z0-9/-]{0,80}$/.test(path)) return
    try {
      const seen = JSON.parse(sessionStorage.getItem('visitas') ?? '[]')
      if (seen.includes(path)) return
      sessionStorage.setItem('visitas', JSON.stringify([...seen, path]))
    } catch { /* sem sessionStorage, conta mesmo assim */ }
    api.countView(path)
  }, [pathname])
  return null
}
