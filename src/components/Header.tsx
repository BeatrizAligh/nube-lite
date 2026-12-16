import { Link, NavLink } from 'react-router-dom'
import { ThemeToggle } from '../features/theme/ThemeToggle'
import { useWishlistStore } from '../features/wishlist/wishlistStore'
import { CartButton } from './CartButton'
import { Isotype } from './Isotype'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-2 text-[15px] font-semibold transition-colors hover:bg-tinte ${isActive ? 'text-cobalto' : 'text-tinta'}`

export function Header() {
  const wished = useWishlistStore((state) => state.items.length)
  return (
    <header className="sticky top-3 z-40 px-3 sm:top-5 sm:px-6">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-full bg-superficie/90 pr-2 pl-4 shadow-[0_14px_40px_rgba(16,26,56,0.08)] backdrop-blur-md sm:h-[76px] sm:pr-3 sm:pl-6">
        <Link
          to="/productos"
          className="group flex items-center gap-2.5 rounded-full"
          aria-label="Nube Lite, ir al catálogo"
        >
          <Isotype className="h-6 w-10 text-cobalto transition-transform duration-500 ease-[var(--ease-spring)] group-hover:translate-x-1.5" />
          <span className="hidden font-display text-[22px] font-black tracking-tight whitespace-nowrap min-[400px]:inline sm:text-[26px]">
            Nube Lite
          </span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 whitespace-nowrap lg:flex">
          <NavLink to="/productos" end className={navClass}>
            Catálogo
          </NavLink>
          <NavLink
            to="/productos?orden=calificacion"
            state={{ irAResultados: true }}
            className={() => navClass({ isActive: false })}
          >
            Mejor calificados
          </NavLink>
          <NavLink to="/carrito" className={navClass}>
            Carrito
          </NavLink>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <NavLink
            to="/favoritos"
            aria-label={`Favoritos, ${wished} ${wished === 1 ? 'producto' : 'productos'}`}
            className={({ isActive }) =>
              `relative grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-tinte ${isActive ? 'text-[#ef4f6b]' : ''}`
            }
          >
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z" />
            </svg>
            {wished > 0 ? (
              <span className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full bg-[#c92e50] px-1 text-[11px] leading-5 font-bold text-white">
                {wished}
              </span>
            ) : null}
          </NavLink>
          <CartButton />
        </div>
      </div>
    </header>
  )
}
