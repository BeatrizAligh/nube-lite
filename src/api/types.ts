export interface Review {
  rating: number
  comment: string
  date: string
  reviewerName: string
  reviewerEmail: string
}

export interface Product {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand?: string
  thumbnail: string
  images: string[]
  reviews?: Review[]
}

export interface ProductPage {
  products: Product[]
  total: number
  skip: number
  limit: number
}

export interface Category {
  slug: string
  name: string
  url: string
}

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

export interface CreatedCart {
  id: number
  total: number
  discountedTotal: number
  totalProducts: number
  totalQuantity: number
}
