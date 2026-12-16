import apple from '../assets/products/apple.webp'
import basketball from '../assets/products/basketball.webp'
import backpack from '../assets/products/white-faux-leather-backpack.webp'
import blender from '../assets/products/boxed-blender.webp'
import glasses from '../assets/products/black-sun-glasses.webp'
import lamp from '../assets/products/table-lamp.webp'
import lipstick from '../assets/products/red-lipstick.webp'
import plant from '../assets/products/house-showpiece-plant.webp'

/** Nombres en español para las categorías de DummyJSON. */
export const CATEGORY_LABELS: Record<string, string> = {
  beauty: 'Belleza',
  fragrances: 'Fragancias',
  furniture: 'Muebles',
  groceries: 'Mercado',
  'home-decoration': 'Decoración',
  'kitchen-accessories': 'Cocina',
  laptops: 'Portátiles',
  'mens-shirts': 'Camisas',
  'mens-shoes': 'Zapatos hombre',
  'mens-watches': 'Relojes hombre',
  'mobile-accessories': 'Accesorios móvil',
  motorcycle: 'Motos',
  'skin-care': 'Cuidado de piel',
  smartphones: 'Celulares',
  'sports-accessories': 'Deportes',
  sunglasses: 'Gafas de sol',
  tablets: 'Tabletas',
  tops: 'Blusas',
  vehicle: 'Vehículos',
  'womens-bags': 'Bolsos',
  'womens-dresses': 'Vestidos',
  'womens-jewellery': 'Joyería',
  'womens-shoes': 'Zapatos mujer',
  'womens-watches': 'Relojes mujer',
}

export const CATEGORY_IMAGES: Record<string, string> = {
  beauty: lipstick,
  groceries: apple,
  'sports-accessories': basketball,
  'womens-bags': backpack,
  'kitchen-accessories': blender,
  sunglasses: glasses,
  'home-decoration': plant,
}

export function categoryLabel(slug: string, fallback?: string): string {
  return CATEGORY_LABELS[slug] ?? fallback ?? slug
}

export const HERO_IMAGES = { apple, basketball, backpack, blender, glasses, lamp, lipstick, plant }
