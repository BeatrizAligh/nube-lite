import { Link } from 'react-router-dom'
import { Bruma } from '../components/Bruma'
import { ProductCard } from '../features/catalog/ProductCard'
import { useWishlistStore } from '../features/wishlist/wishlistStore'

export function WishlistPage() {
  const items = useWishlistStore((state) => state.items)

  return (
    <section
      className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6"
      aria-labelledby="favoritos-titulo"
    >
      <h1 id="favoritos-titulo" className="font-display text-4xl font-black sm:text-5xl">
        Tus favoritos
      </h1>
      <p className="mt-2 text-gris">
        {items.length === 0
          ? 'Guarda lo que te guste con el corazón y vuelve cuando quieras.'
          : `${items.length} ${items.length === 1 ? 'producto guardado' : 'productos guardados'} en este navegador.`}
      </p>

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center">
          <Bruma still pose="explora" className="w-44" />
          <Link
            to="/productos"
            className="mt-6 rounded-full bg-cobalto px-7 py-4 font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            Explorar el catálogo
          </Link>
        </div>
      ) : (
        <div className="mt-14 grid grid-cols-1 gap-x-3 gap-y-10 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-16 lg:grid-cols-4">
          {items.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </section>
  )
}
