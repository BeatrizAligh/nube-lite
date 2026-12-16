import type { z } from 'zod'
import type { categoriesSchema, productPageSchema, productSchema, reviewSchema } from './schemas'

export type Review = z.infer<typeof reviewSchema>
export type Product = z.infer<typeof productSchema>
export type ProductPage = z.infer<typeof productPageSchema>
export type Category = z.infer<typeof categoriesSchema>[number]

export type SortOption = 'relevancia' | 'precio-asc' | 'precio-desc' | 'calificacion'

export interface CatalogQuery {
  q: string
  category: string
  sort: SortOption
  page: number
}

export interface CatalogResult {
  products: Product[]
  total: number
  pages: number
}

export interface OrderLine {
  id: number
  quantity: number
}

export type { CreatedCart } from './orderTypes'
