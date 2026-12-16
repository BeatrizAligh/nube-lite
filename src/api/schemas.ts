import { z } from 'zod'
import { publicImage } from './client'

const image = z.string().transform(publicImage)

export const reviewSchema = z.object({
  rating: z.number(),
  comment: z.string(),
  date: z.string(),
  reviewerName: z.string(),
})

export const productSchema = z.object({
  id: z.number().int(),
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
  total: z.number().int(),
  skip: z.number().int(),
  limit: z.number().int(),
})

export const categoriesSchema = z.array(z.object({ slug: z.string(), name: z.string() }))

export const createdCartSchema = z.object({
  id: z.number().int(),
  total: z.number(),
  discountedTotal: z.number(),
  totalProducts: z.number().int(),
  totalQuantity: z.number().int(),
})

export const categoryCoversSchema = z.object({
  products: z.array(z.object({ category: z.string(), thumbnail: image })),
})
