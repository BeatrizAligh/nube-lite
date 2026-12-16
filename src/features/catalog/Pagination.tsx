interface PaginationProps {
  page: number
  pages: number
  onChange: (page: number) => void
}

function pageList(page: number, pages: number): (number | 'gap')[] {
  const set = new Set([1, pages, page - 1, page, page + 1])
  const sorted = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)
  const result: (number | 'gap')[] = []
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && n - prev > 1) result.push('gap')
    result.push(n)
  })
  return result
}

const base =
  'grid h-12 min-w-12 place-items-center rounded-full px-4 font-semibold transition-[transform,background-color,border-color,box-shadow,color]'

export function Pagination({ page, pages, onChange }: PaginationProps) {
  if (pages <= 1) return null
  return (
    <nav aria-label="Paginación" className="mt-16 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        className={`${base} bg-superficie hover:bg-tinte disabled:text-gris-claro disabled:hover:bg-superficie`}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        Anterior
      </button>
      {pageList(page, pages).map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} className="px-1 text-gris" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Página ${item}`}
            className={`${base} ${item === page ? 'scale-110 bg-cobalto text-white shadow-[0_8px_18px_rgba(36,71,238,0.35)]' : 'bg-superficie hover:bg-tinte'}`}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className={`${base} bg-noche text-white hover:bg-cobalto disabled:bg-gris-claro`}
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
      >
        Siguiente
      </button>
    </nav>
  )
}
