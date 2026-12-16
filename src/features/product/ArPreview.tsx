import { motion } from 'motion/react'
import { toast } from 'sonner'
import type { Product } from '../../api/types'

type Mode = 'probador' | 'espacio' | 'vista360'

const BEAUTY = new Set(['beauty', 'skin-care', 'fragrances'])
const SPACE = new Set(['furniture', 'home-decoration', 'kitchen-accessories'])

const COPY: Record<Mode, { title: string; text: string; cta: string }> = {
  probador: {
    title: 'Probador virtual',
    text: 'Mira cómo te queda el tono con la cámara de tu celular antes de comprarlo.',
    cta: 'Avísame cuando esté listo',
  },
  espacio: {
    title: 'Velo en tu espacio',
    text: 'Pon el producto a escala real en tu casa con realidad aumentada.',
    cta: 'Avísame cuando esté listo',
  },
  vista360: {
    title: 'Vista 360°',
    text: 'Gíralo y acércate a cada detalle como si lo tuvieras en la mano.',
    cta: 'Avísame cuando esté listo',
  },
}

/** Adelanto de una función futura de realidad aumentada, según el tipo de producto. */
export function ArPreview({ product }: { product: Product }) {
  const mode: Mode = BEAUTY.has(product.category)
    ? 'probador'
    : SPACE.has(product.category)
      ? 'espacio'
      : 'vista360'
  const copy = COPY[mode]

  return (
    <section
      aria-labelledby="ar-titulo"
      className="mt-24 grid items-center gap-10 overflow-hidden rounded-[40px] bg-noche p-6 text-white sm:p-10 md:grid-cols-2"
    >
      <div>
        <p className="inline-block rounded-full bg-amarillo px-3.5 py-1.5 text-sm font-bold text-noche">
          Próximamente · Realidad aumentada
        </p>
        <h2 id="ar-titulo" className="mt-4 text-3xl text-white sm:text-[40px]">
          {copy.title}
        </h2>
        <p className="mt-3 max-w-md text-[#c9cee4]">{copy.text}</p>
        <button
          type="button"
          onClick={() => toast('¡Listo! Te avisaremos cuando llegue (simulado).')}
          className="mt-7 rounded-full bg-cobalto px-6 py-3 font-semibold text-white transition-colors hover:bg-cobalto-hondo"
        >
          {copy.cta}
        </button>
      </div>

      {/* Visor simulado: marco de cámara, escaneo y el producto en escena. */}
      <div
        aria-hidden="true"
        className={`relative mx-auto aspect-[4/5] w-full max-w-[340px] overflow-hidden rounded-[36px] ring-8 ring-white/10 ${
          mode === 'espacio'
            ? 'bg-[linear-gradient(180deg,#e9e2d6_0%,#e9e2d6_58%,#c9b89e_58%,#b8a487_100%)]'
            : mode === 'probador'
              ? 'bg-[radial-gradient(circle_at_50%_38%,#f4d5c4_0%,#e8b9a3_34%,#2a3566_35%,#1a2452_100%)]'
              : 'bg-[radial-gradient(circle_at_50%_45%,#2a3a85_0%,#101a38_70%)]'
        }`}
      >
        {[
          'top-4 left-4 border-t-4 border-l-4',
          'top-4 right-4 border-t-4 border-r-4',
          'bottom-4 left-4 border-b-4 border-l-4',
          'bottom-4 right-4 border-r-4 border-b-4',
        ].map((corner) => (
          <span key={corner} className={`absolute size-8 rounded-md border-white/80 ${corner}`} />
        ))}
        <motion.span
          className="absolute inset-x-6 h-0.5 bg-amarillo shadow-[0_0_18px_4px_rgba(245,239,157,0.7)]"
          initial={{ top: '12%' }}
          animate={{ top: ['12%', '86%', '12%'] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.img
          src={product.thumbnail}
          alt=""
          className={`absolute left-1/2 -translate-x-1/2 object-contain drop-shadow-[0_18px_16px_rgba(0,0,0,0.35)] ${
            mode === 'espacio'
              ? 'bottom-[18%] w-[62%]'
              : mode === 'probador'
                ? 'right-[8%] bottom-[10%] left-auto w-[34%] translate-x-0 rotate-[-14deg]'
                : 'top-1/2 w-[64%] -translate-y-1/2'
          }`}
          animate={mode === 'vista360' ? { rotateY: [0, 360] } : { y: [0, -8, 0] }}
          transition={
            mode === 'vista360'
              ? { duration: 6, repeat: Infinity, ease: 'linear' }
              : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
          }
        />
        <span className="absolute top-6 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold text-white">
          {mode === 'probador'
            ? 'Cámara frontal'
            : mode === 'espacio'
              ? 'Detectando el piso…'
              : 'Arrastra para girar'}
        </span>
      </div>
    </section>
  )
}
