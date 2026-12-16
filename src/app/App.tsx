import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { useSplash } from './useSplash'

/** Raíz: retira la pantalla de carga aunque una ruta falle (no depende del Layout). */
export function App() {
  useSplash()
  return <RouterProvider router={router} />
}
