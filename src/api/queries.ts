import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { fetchCatalog, fetchCategories, fetchProduct } from './products'
import type { CatalogQuery } from './types'

export const catalogQuery = (query: CatalogQuery) =>
  queryOptions({
    queryKey: ['catalog', query],
    queryFn: ({ signal }) => fetchCatalog(query, signal),
    placeholderData: keepPreviousData,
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
