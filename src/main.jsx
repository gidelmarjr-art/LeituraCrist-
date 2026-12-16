import '@fontsource-variable/literata'
import '@fontsource-variable/public-sans'
import './styles.css'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration } from 'react-router-dom'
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

// Página de apresentação, por enquanto só para quem digita /landing.
const Landing = lazy(() => import('./pages/landing/Landing'))

// Fase atual: formulário aberto e lista de livros cadastrados (ver lib/site.js).
const formRoutes = [
  {
    element: <><Outlet /><ScrollRestoration /></>,
    children: [
      { path: '/', element: <SubmitBook /> },
      { path: '/landing', element: <Suspense fallback={null}><Landing /></Suspense> },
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
