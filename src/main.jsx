import '@fontsource-variable/literata'
import '@fontsource-variable/public-sans'
import './styles/global.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { routes } from './app/routes'
import { AppDataProvider } from './data/AppData'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppDataProvider>
      <RouterProvider router={createBrowserRouter(routes)} />
    </AppDataProvider>
  </StrictMode>,
)
