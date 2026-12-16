import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { Bruma } from '../components/Bruma'
import { BrumaPeek } from '../components/BrumaPeek'
import { PageIris } from '../components/PageIris'
import { ParallaxSky } from '../components/ParallaxSky'
import { ChatBruma } from '../features/chat/ChatBruma'
import { DemoPanel } from '../features/demo/DemoPanel'
import { CloudDivider } from '../components/CloudDivider'
import { Reveal } from '../components/Reveal'
import { useSmoothScroll } from './useSmoothScroll'
import { FlyLayer } from '../components/FlyLayer'
import { Header } from '../components/Header'
import { Isotype } from '../components/Isotype'
import { CartDrawer } from '../features/cart/CartDrawer'

function Footer() {
  return (
    <>
      <div className="mt-10">
        <CloudDivider tone="oscuro" />
      </div>
      <footer className="relative overflow-hidden bg-noche text-white">
        <Reveal className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[1fr_auto]">
          <div>
            <div className="flex items-center gap-3">
              <Isotype className="h-8 w-14 text-amarillo" />
              <span className="font-display text-3xl font-black">Nube Lite</span>
            </div>
            <p className="mt-6 font-display text-3xl font-black sm:text-[44px] sm:leading-[1.1]">
              Comprar se siente más ligero.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-[#c9cee4]">
              <li>🔒 Sin datos de tarjeta ni contraseñas</li>
              <li>☁️ Tu carrito se guarda solo en tu navegador</li>
              <li>✓ Datos de la API validados antes de mostrarse</li>
            </ul>
            <p className="mt-6 text-sm text-[#9aa1bd]">
              Tienda ficticia para una prueba técnica. Productos y precios de DummyJSON.
            </p>
            <div className="mt-4">
              <DemoPanel />
            </div>
          </div>
          <Bruma still pose="saludo" className="mx-auto w-40 md:w-52" />
        </Reveal>
      </footer>
    </>
  )
}

export function Layout() {
  useSmoothScroll()
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-dvh flex-col">
      <ParallaxSky />
      <a
        href="#contenido"
        className="sr-only rounded-full bg-noche px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90]"
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" className="min-h-dvh flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <FlyLayer />
      <BrumaPeek />
      <PageIris />
      {/* En carrito y checkout el chat no compite con las acciones de compra. */}
      {!/^\/(carrito|checkout)/.test(pathname) ? <ChatBruma /> : null}
      <Toaster
        position="top-center"
        offset={96}
        mobileOffset={{ top: 88, left: 16, right: 16 }}
        toastOptions={{
          classNames: {
            toast:
              '!rounded-full !bg-noche !text-white !border-0 !shadow-[0_16px_36px_rgba(16,26,56,0.3)] !px-5 !font-sans',
            description: '!text-[#c9cee4]',
            actionButton: '!rounded-full !bg-amarillo !text-noche !font-bold !px-4 !h-9',
          },
        }}
      />
      {/* En una carga directa la clave es siempre "default": se usa la ruta para no heredar el scroll de otra página. */}
      <ScrollRestoration
        getKey={(location) => (location.key === 'default' ? location.pathname : location.key)}
      />
    </div>
  )
}
