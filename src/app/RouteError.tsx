import { Link } from 'react-router-dom'
import { Isotype } from '../components/Isotype'

/** Pantalla de error de la app: nunca muestra trazas ni detalles internos al usuario. */
export function RouteError() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Isotype className="h-16 w-28 animate-drift text-[#d5d9e6]" />
      <h1 className="text-4xl">Algo se nubló</h1>
      <p className="max-w-sm text-gris">
        Tuvimos un problema inesperado. Vuelve a intentarlo en un momento.
      </p>
      <Link
        to="/productos"
        reloadDocument
        className="mt-2 rounded-full bg-cobalto px-6 py-3 font-semibold text-white"
      >
        Volver al catálogo
      </Link>
    </main>
  )
}
