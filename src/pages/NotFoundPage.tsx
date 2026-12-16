import { Link } from 'react-router-dom'
import { Bruma } from '../components/Bruma'

export function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <p className="font-display text-[120px] leading-none font-black text-cobalto sm:text-[160px]">
        404
      </p>
      <Bruma still pose="explora" className="-mt-6 w-40" />
      <h1 className="mt-4 text-3xl sm:text-4xl">Este producto se fue volando</h1>
      <p className="mt-3 text-gris">
        Puede que el enlace esté mal escrito o que el producto ya no exista.
      </p>
      <Link
        to="/productos"
        className="mt-8 rounded-full bg-noche px-7 py-4 font-semibold text-white transition-transform hover:-translate-y-0.5"
      >
        Ir al catálogo
      </Link>
    </section>
  )
}
