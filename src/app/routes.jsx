import { Navigate, Outlet, ScrollRestoration } from 'react-router-dom'
import { fullSite } from '../config/site'
import Login from '../features/auth/Login'
import RequireUser from '../features/auth/RequireUser'
import BookPage from '../features/books/BookPage'
import Catalog from '../features/books/Catalog'
import MyBooks from '../features/books/MyBooks'
import NotFound from '../features/books/NotFound'
import RegisteredBooks from '../features/books/RegisteredBooks'
import BookForm from '../features/submit/BookForm'
import SubmitBook from '../features/submit/SubmitBook'
import Layout from '../layouts/Layout'
import SimpleLayout from '../layouts/SimpleLayout'
import CountVisit from './CountVisit'

// Páginas grandes carregam sob demanda. O roteador baixa a página antes de
// trocar de tela, sem piscar em branco.
const page = (load) => ({ lazy: async () => ({ Component: (await load()).default }), HydrateFallback: () => null })

// Fase atual (ver config/site.js): formulário aberto em "/", apresentação,
// Biblioteca e Sobre para quem tem o endereço, e o painel em "/painel".
const formRoutes = [
  {
    element: <><Outlet /><ScrollRestoration /><CountVisit /></>,
    children: [
      { path: '/', element: <SubmitBook /> },
      { path: '/painel', ...page(() => import('../features/panel/Panel')) },
      { path: '/landing', ...page(() => import('../features/landing/Landing')) },
      { path: '/sobre', ...page(() => import('../features/about/About')) },
      { path: '/biblioteca', ...page(() => import('../features/library/Library')) },
      { path: '/biblioteca/:id', ...page(() => import('../features/library/LibraryBook')) },
      {
        element: <SimpleLayout />,
        children: [
          { path: '/livros', element: <RegisteredBooks /> },
          { path: '/livro/:id', element: <BookPage /> },
        ],
      },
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
