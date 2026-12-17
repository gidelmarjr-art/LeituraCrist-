import { Navigate, Outlet, ScrollRestoration, useLocation, useParams } from 'react-router-dom'
import { bookPath, fullSite, libraryPath, submitPath } from '../config/site'
import Login from '../features/auth/Login'
import RequireUser from '../features/auth/RequireUser'
import BookPage from '../features/books/BookPage'
import Catalog from '../features/books/Catalog'
import MyBooks from '../features/books/MyBooks'
import NotFound from '../features/books/NotFound'
import BookForm from '../features/submit/BookForm'
import SubmitBook from '../features/submit/SubmitBook'
import Layout from '../layouts/Layout'
import CountVisit from './CountVisit'

// Páginas grandes carregam sob demanda. O roteador baixa a página antes de
// trocar de tela, sem piscar em branco.
const page = (load) => ({ lazy: async () => ({ Component: (await load()).default }), HydrateFallback: () => null })

// Endereço antigo que leva ao novo, mantendo a busca e a seção (#favoritos...).
function Moved({ to }) {
  const { search, hash } = useLocation()
  const { id } = useParams()
  return <Navigate to={{ pathname: typeof to === 'function' ? to(id) : to, search, hash }} replace />
}

// Fase atual (ver config/site.js): apresentação em "/", formulário em "/indicar",
// Biblioteca, Sobre e o painel. Os endereços antigos continuam funcionando.
const formRoutes = [
  {
    element: <><Outlet /><ScrollRestoration /><CountVisit /></>,
    children: [
      { path: '/', ...page(() => import('../features/landing/Landing')) },
      { path: submitPath, element: <SubmitBook /> },
      { path: '/sobre', ...page(() => import('../features/about/About')) },
      { path: libraryPath, ...page(() => import('../features/library/Library')) },
      { path: `${libraryPath}/:id`, ...page(() => import('../features/library/LibraryBook')) },
      { path: '/painel', ...page(() => import('../features/panel/Panel')) },
      { path: '/landing', element: <Moved to="/" /> },
      { path: '/livros', element: <Moved to={libraryPath} /> },
      { path: '/livro/:id', element: <Moved to={bookPath} /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

// Acervo completo com login (VITE_CATALOGO=true).
const fullRoutes = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Catalog /> },
      { path: '/livro/:id', element: <BookPage /> },
      { path: '/entrar', element: <Login /> },
      {
        element: <RequireUser />,
        children: [
          { path: '/novo', element: <BookForm key="novo" /> },
          { path: '/livro/:id/editar', element: <BookForm key="editar" /> },
          { path: '/meus-cadastros', element: <MyBooks /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]

export const routes = fullSite ? fullRoutes : formRoutes
