import { z } from 'zod'
import { publicImage } from './client'

/** Rutas de imagen permitidas en la app (las de la API pasan por /cdn). */
export const SAFE_IMAGE = /^\/(cdn\/product-images|assets|bruma)\/[\w./-]+$/

const image = z.string().transform(publicImage)

export const reviewSchema = z.object({
  rating: z.number().min(0).max(5),
  comment: z.string(),
  date: z.string(),
  reviewerName: z.string(),
})

export const productSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  description: z.string().default(''),
  category: z.string().default(''),
  price: z.number().nonnegative(),
  discountPercentage: z.number().min(0).max(100).default(0),
  rating: z.number().min(0).max(5).default(0),
  stock: z.number().int().nonnegative().default(0),
  brand: z.string().optional(),
  thumbnail: image,
  images: z.array(image).default([]),
  reviews: z.array(reviewSchema).optional(),
})

export const productPageSchema = z.object({
  products: z.array(productSchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int(),
  limit: z.number().int(),
})

export const categoriesSchema = z.array(z.object({ slug: z.string(), name: z.string() }))

export const createdCartSchema = z.object({
  id: z.number().int().positive(),
  total: z.number().nonnegative(),
  discountedTotal: z.number().nonnegative(),
  totalProducts: z.number().int().nonnegative(),
  totalQuantity: z.number().int().nonnegative(),
})

export const categoryCoversSchema = z.object({
  products: z.array(z.object({ category: z.string(), thumbnail: image })),
})
