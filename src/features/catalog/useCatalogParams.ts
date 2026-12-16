import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { CatalogQuery, SortOption } from '../../api/types'

const SORTS: SortOption[] = ['relevancia', 'precio-asc', 'precio-desc', 'calificacion']

function parseSort(value: string | null): SortOption {
  return SORTS.find((sort) => sort === value) ?? 'relevancia'
}

function parsePage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/** Búsqueda, categoría, orden y página viven en la URL (?q=&categoria=&orden=&pagina=). */
export function useCatalogParams() {
  const [params, setParams] = useSearchParams()

  const query: CatalogQuery = useMemo(
    () => ({
      q: (params.get('q') ?? '').trim(),
      category: params.get('categoria') ?? '',
      sort: parseSort(params.get('orden')),
      page: parsePage(params.get('pagina')),
    }),
    [params],
  )

  const update = useCallback(
    (changes: Partial<CatalogQuery>, options: { replace?: boolean } = {}) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          const apply = (key: string, value: string, empty: string) => {
            if (value === empty) next.delete(key)
            else next.set(key, value)
          }
          if (changes.q !== undefined) apply('q', changes.q.trim(), '')
          if (changes.category !== undefined) apply('categoria', changes.category, '')
          if (changes.sort !== undefined) apply('orden', changes.sort, 'relevancia')
          // Cualquier cambio de filtro vuelve a la primera página.
          const page = changes.page ?? 1
          apply('pagina', String(page), '1')
          return next
        },
        // Cambiar un filtro no lleva la página arriba (la paginación sí desplaza a la grilla).
        { replace: options.replace, preventScrollReset: true },
      )
    },
    [setParams],
  )

  return { query, update }
}
