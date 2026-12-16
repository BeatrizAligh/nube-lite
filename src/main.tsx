import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './app/router'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
})

const root = document.getElementById('root')
if (!root) throw new Error('No se encontró el elemento #root')

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
      </MotionConfig>
    </QueryClientProvider>
  </StrictMode>,
)

// Retira la pantalla de carga cuando la app ya pintó (mínimo ~0,7 s para que no parpadee).
const splash = document.getElementById('carga')
if (splash) {
  const wait = Math.max(0, 700 - performance.now())
  window.setTimeout(() => {
    splash.classList.add('fuera')
    window.setTimeout(() => splash.remove(), 600)
  }, wait)
}
