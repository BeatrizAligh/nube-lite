import { request } from './client'
import { toApiQuery } from '../lib/searchTerms'
import { categoriesSchema, productPageSchema, productSchema, categoryCoversSchema } from './schemas'
import type {
  CatalogQuery,
  CatalogResult,
  Category,
  Product,
  ProductPage,
  SortOption,
} from './types'

export const PAGE_SIZE = 12
export const MAX_QUERY = 60

const FIELDS =
  'title,description,price,discountPercentage,rating,stock,thumbnail,images,category,brand'

const SORT_PARAMS: Record<SortOption, { sortBy: string; order: 'asc' | 'desc' } | null> = {
  relevancia: null,
  'precio-asc': { sortBy: 'price', order: 'asc' },
  'precio-desc': { sortBy: 'price', order: 'desc' },
  calificacion: { sortBy: 'rating', order: 'desc' },
}

function sortLocally(products: Product[], sort: SortOption): Product[] {
  const params = SORT_PARAMS[sort]
  if (!params) return products
  const key = params.sortBy === 'price' ? 'price' : 'rating'
  const dir = params.order === 'asc' ? 1 : -1
  return [...products].sort((a, b) => (a[key] - b[key]) * dir)
}

function matches(product: Product, q: string): boolean {
  const needle = q.toLocaleLowerCase('es')
  return (
    product.title.toLocaleLowerCase('es').includes(needle) ||
    product.description.toLocaleLowerCase('es').includes(needle)
  )
}

/**
 * DummyJSON no permite combinar búsqueda y categoría en una sola petición.
 * - Sin categoría: /products o /products/search, paginado (limit/skip) y ordenado en el servidor.
 * - Solo categoría: /products/category/{slug}, también paginado y ordenado en el servidor.
 * - Categoría + búsqueda (no existe en la API): se trae la categoría completa (máx. ~30
 *   productos) y se filtra, ordena y pagina en el cliente.
 */
export async function fetchCatalog(
  query: CatalogQuery,
  signal?: AbortSignal,
): Promise<CatalogResult> {
  const { category, sort, page } = query
  // La búsqueda se limita y normaliza antes de salir hacia la API.
  // DummyJSON busca en inglés: se traducen las palabras comunes en español.
  const q = toApiQuery(query.q.slice(0, MAX_QUERY).trim())
  const skip = (page - 1) * PAGE_SIZE
  const params = new URLSearchParams()

  if (category && !q) {
    params.set('limit', String(PAGE_SIZE))
    params.set('skip', String(skip))
    params.set('select', FIELDS)
    const sortParams = SORT_PARAMS[sort]
    if (sortParams) {
      params.set('sortBy', sortParams.sortBy)
      params.set('order', sortParams.order)
    }
    const data = await request<ProductPage>(
      `/products/category/${encodeURIComponent(category)}?${params.toString()}`,
      { signal, schema: productPageSchema },
    )
    return {
      products: data.products,
      total: data.total,
      pages: Math.max(1, Math.ceil(data.total / PAGE_SIZE)),
    }
  }

  if (category) {
    params.set('limit', '0')
    const data = await request<ProductPage>(
      `/products/category/${encodeURIComponent(category)}?${params.toString()}`,
      { signal, schema: productPageSchema },
    )
    const filtered = sortLocally(
      q ? data.products.filter((p) => matches(p, q)) : data.products,
      sort,
    )
    return {
      products: filtered.slice(skip, skip + PAGE_SIZE),
      total: filtered.length,
      pages: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)),
    }
  }

  params.set('limit', String(PAGE_SIZE))
  params.set('skip', String(skip))
  params.set('select', FIELDS)
  const sortParams = SORT_PARAMS[sort]
  if (sortParams) {
    params.set('sortBy', sortParams.sortBy)
    params.set('order', sortParams.order)
  }
  const path = q ? `/products/search?q=${encodeURIComponent(q)}&` : '/products?'
  const data = await request<ProductPage>(`${path}${params.toString()}`, {
    signal,
    schema: productPageSchema,
  })
  return {
    products: data.products,
    total: data.total,
    pages: Math.max(1, Math.ceil(data.total / PAGE_SIZE)),
  }
}

export function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  return request<Category[]>('/products/categories', { signal, schema: categoriesSchema })
}

export function fetchProduct(id: number, signal?: AbortSignal): Promise<Product> {
  return request<Product>(`/products/${id}`, { signal, schema: productSchema })
}

/** Una miniatura por categoría (la primera de cada una), en una sola petición liviana. */
export async function fetchCategoryCovers(signal?: AbortSignal): Promise<Record<string, string>> {
  const data = await request(`/products?limit=0&select=category,thumbnail`, {
    signal,
    schema: categoryCoversSchema,
  })
  const covers: Record<string, string> = {}
  for (const product of data.products) {
    if (!covers[product.category] && product.thumbnail) covers[product.category] = product.thumbnail
  }
  return covers
}
