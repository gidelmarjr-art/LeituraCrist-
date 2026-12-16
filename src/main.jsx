import '@fontsource-variable/literata'
import '@fontsource-variable/public-sans'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout'
import RequireUser from './components/RequireUser'
import { AppDataProvider } from './lib/AppData'
import BookForm from './pages/BookForm'
import BookPage from './pages/BookPage'
import Catalog from './pages/Catalog'
import Login from './pages/Login'
import MyBooks from './pages/MyBooks'
import NotFound from './pages/NotFound'
import SubmitBook from './pages/SubmitBook'

// Fase atual: o site é só o formulário de cadastro. VITE_CATALOGO=true liga o
// acervo público, o login e as demais telas.
const formOnly = [
  { path: '/', element: <SubmitBook /> },
  { path: '*', element: <Navigate to="/" replace /> },
]

const fullSite = [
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

const router = createBrowserRouter(import.meta.env.VITE_CATALOGO === 'true' ? fullSite : formOnly)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppDataProvider>
      <RouterProvider router={router} />
    </AppDataProvider>
  </StrictMode>,
)
