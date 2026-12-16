import { Link, NavLink } from 'react-router-dom'
import { CartButton } from './CartButton'
import { Isotype } from './Isotype'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-2 text-[15px] font-semibold transition-colors hover:bg-tinte ${isActive ? 'text-cobalto' : 'text-noche'}`

export function Header() {
  return (
    <header className="sticky top-3 z-40 px-3 sm:top-5 sm:px-6">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-full bg-white/90 pr-2 pl-4 shadow-[0_14px_40px_rgba(16,26,56,0.08)] backdrop-blur-md sm:h-[76px] sm:pr-3 sm:pl-6">
        <Link
          to="/productos"
          className="group flex min-w-[120px] items-center gap-2.5 rounded-full"
          aria-label="Nube Lite, ir al catálogo"
        >
          <Isotype className="h-6 w-10 text-cobalto transition-transform duration-500 ease-[var(--ease-spring)] group-hover:translate-x-1.5" />
          <span className="font-display text-[22px] font-black tracking-tight sm:text-[26px]">
            Nube Lite
          </span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          <NavLink to="/productos" end className={navClass}>
            Catálogo
          </NavLink>
          <NavLink
            to="/productos?orden=calificacion"
            className={() => navClass({ isActive: false })}
          >
            Mejor calificados
          </NavLink>
          <NavLink to="/carrito" className={navClass}>
            Carrito
          </NavLink>
        </nav>
        <CartButton />
      </div>
    </header>
  )
}
