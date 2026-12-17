import '@fontsource-variable/literata'
import '@fontsource-variable/public-sans'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration } from 'react-router-dom'
import CountVisit from './components/CountVisit'
import Layout from './components/Layout'
import RequireUser from './components/RequireUser'
import SimpleLayout from './components/SimpleLayout'
import { AppDataProvider } from './lib/AppData'
import { fullSite } from './lib/site'
import BookForm from './pages/BookForm'
import BookPage from './pages/BookPage'
import Catalog from './pages/Catalog'
import Login from './pages/Login'
import MyBooks from './pages/MyBooks'
import NotFound from './pages/NotFound'
import RegisteredBooks from './pages/RegisteredBooks'
import SubmitBook from './pages/SubmitBook'

// Apresentação e Biblioteca, por enquanto só para quem digita o endereço.
// O roteador baixa a página antes de trocar de tela, sem piscar em branco.
const page = (load) => ({ lazy: async () => ({ Component: (await load()).default }), HydrateFallback: () => null })

// Fase atual: formulário aberto e lista de livros cadastrados (ver lib/site.js).
const formRoutes = [
  {
    element: <><Outlet /><ScrollRestoration /><CountVisit /></>,
    children: [
      { path: '/', element: <SubmitBook /> },
      { path: '/painel', ...page(() => import('./pages/panel/Panel')) },
      { path: '/landing', ...page(() => import('./pages/landing/Landing')) },
      { path: '/sobre', ...page(() => import('./pages/about/About')) },
      { path: '/biblioteca', ...page(() => import('./pages/library/Library')) },
      { path: '/biblioteca/:id', ...page(() => import('./pages/library/LibraryBook')) },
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

const router = createBrowserRouter(fullSite ? fullRoutes : formRoutes)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppDataProvider>
      <RouterProvider router={router} />
    </AppDataProvider>
  </StrictMode>,
)
