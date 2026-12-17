import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../data/api'

// Conta cada página uma vez por visita (aba aberta). O painel não entra na conta.
export default function CountVisit() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'
    if (path.startsWith('/painel') || !/^\/[a-z0-9/-]{0,80}$/.test(path)) return
    try {
      const seen = JSON.parse(sessionStorage.getItem('visitas') ?? '[]')
      if (seen.includes(path)) return
      sessionStorage.setItem('visitas', JSON.stringify([...seen, path]))
    } catch { /* sem sessionStorage, conta mesmo assim */ }
    api.countView(path)
  }, [pathname])
  return null
}
