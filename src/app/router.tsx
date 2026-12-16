import { createBrowserRouter, Navigate } from 'react-router-dom'
import { CatalogPage } from '../pages/CatalogPage'
import { Layout } from './Layout'
import { RouteError } from './RouteError'

// El catálogo carga de inmediato; el resto de páginas se divide en chunks bajo demanda.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <div className="min-h-dvh" aria-hidden="true" />,
    children: [
      { path: '/', element: <Navigate to="/productos" replace /> },
      { path: '/productos', element: <CatalogPage /> },
      {
        path: '/productos/:id',
        lazy: async () => ({ Component: (await import('../pages/ProductPage')).ProductPage }),
      },
      {
        path: '/carrito',
        lazy: async () => ({ Component: (await import('../pages/CartPage')).CartPage }),
      },
      {
        path: '/checkout',
        lazy: async () => ({ Component: (await import('../pages/CheckoutPage')).CheckoutPage }),
      },
      {
        path: '/checkout/confirmacion',
        lazy: async () => ({
          Component: (await import('../pages/ConfirmationPage')).ConfirmationPage,
        }),
      },
      {
        path: '/favoritos',
        lazy: async () => ({ Component: (await import('../pages/WishlistPage')).WishlistPage }),
      },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('../pages/NotFoundPage')).NotFoundPage }),
      },
    ],
  },
])
