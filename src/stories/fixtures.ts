import type { Product } from '../api/types'
import { HERO_IMAGES } from '../lib/categories'

/** Producto de ejemplo con imagen local: las historias no dependen de la API. */
export const sampleProduct: Product = {
  id: 9001,
  title: 'Mochila Nube para el día a día',
  description: 'Ligera, resistente y con bolsillo para portátil.',
  category: 'womens-bags',
  price: 49.99,
  discountPercentage: 15,
  rating: 4.6,
  stock: 8,
  brand: 'Nube Lite',
  thumbnail: HERO_IMAGES.backpack,
  images: [HERO_IMAGES.backpack],
  reviews: [],
}
