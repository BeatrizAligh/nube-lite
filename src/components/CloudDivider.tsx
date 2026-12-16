/**
 * Separador de nubes que se desplaza lento entre secciones: dos capas a distinta velocidad.
 * Puramente decorativo; con movimiento reducido queda quieto.
 */
function Band({ className, flip = false }: { className: string; flip?: boolean }) {
  // Dos copias idénticas de 1200 px para un ciclo continuo (se mueve -50%).
  const bumps = Array.from({ length: 20 }, (_, i) => i)
  const tile = (offset: number) =>
    bumps.map((i) => (
      <circle
        key={`${offset}-${i}`}
        cx={offset + i * 60 + 30}
        cy={flip ? 22 : 58}
        r={i % 3 === 0 ? 40 : i % 3 === 1 ? 30 : 34}
      />
    ))
  return (
    <svg
      viewBox="0 0 2400 80"
      preserveAspectRatio="none"
      className={`absolute inset-y-0 left-0 h-full w-[200%] min-w-[1680px] fill-current sm:min-w-[2400px] ${className}`}
    >
      {tile(0)}
      {tile(1200)}
      <rect x="0" y={flip ? 0 : 58} width="2400" height="22" />
    </svg>
  )
}

export function CloudDivider({ tone = 'claro' }: { tone?: 'claro' | 'oscuro' }) {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-14 overflow-hidden sm:h-20">
      {tone === 'claro' ? (
        <>
          <Band className="animate-[nubes_60s_linear_infinite] text-tinte" />
          <Band className="top-3 animate-[nubes_38s_linear_infinite_reverse] text-tinte-fuerte opacity-70" />
        </>
      ) : (
        <>
          <Band className="animate-[nubes_55s_linear_infinite] text-cobalto opacity-25" />
          <Band className="top-3 animate-[nubes_35s_linear_infinite_reverse] text-noche" />
        </>
      )}
    </div>
  )
}
