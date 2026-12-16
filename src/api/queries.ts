import { queryOptions } from '@tanstack/react-query'
import { fetchCatalog, fetchCategories, fetchCategoryCovers, fetchProduct } from './products'
import type { CatalogQuery } from './types'

export const catalogQuery = (query: CatalogQuery) =>
  queryOptions({
    queryKey: ['catalog', query] as const,
    queryFn: ({ signal }) => fetchCatalog(query, signal),
    // Se conservan los resultados anteriores solo al cambiar de página; con otro filtro
    // se muestra el skeleton para no ofrecer productos de la búsqueda anterior.
    placeholderData: (previous, previousQuery) => {
      const prev = previousQuery?.queryKey[1]
      return prev &&
        prev.q === query.q &&
        prev.category === query.category &&
        prev.sort === query.sort
        ? previous
        : undefined
    },
  })

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ['categories'],
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: Infinity,
  })

export const productQuery = (id: number) =>
  queryOptions({
    queryKey: ['product', id],
    queryFn: ({ signal }) => fetchProduct(id, signal),
    staleTime: 5 * 60_000,
  })

export const categoryCoversQuery = () =>
  queryOptions({
    queryKey: ['category-covers'],
    queryFn: ({ signal }) => fetchCategoryCovers(signal),
    staleTime: Infinity,
  })
