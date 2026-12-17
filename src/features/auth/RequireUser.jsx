import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppData } from '../../data/AppData'

export default function RequireUser() {
  const { user } = useAppData()
  const { pathname } = useLocation()
  if (user === undefined) return <p className="wrap page" role="status">Verificando seu acesso…</p>
  if (!user) return <Navigate to="/entrar" replace state={{ from: pathname }} />
  return <Outlet />
}
