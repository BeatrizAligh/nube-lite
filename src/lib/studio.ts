/**
 * Fotos de estudio (generadas a partir de las fotos de la API y retocadas con iluminación
 * de producto). Solo existen para algunos productos; el resto usa la miniatura de la API.
 */
const files = import.meta.glob<string>('../assets/estudio/*.webp', {
  eager: true,
  import: 'default',
})
const byName = (name: string) => files[`../assets/estudio/${name}.webp`]

const STUDIO: Record<number, string | undefined> = {
  4: byName('red-lipstick'),
  16: byName('apple'),
  45: byName('house-showpiece-plant'),
  47: byName('table-lamp'),
  51: byName('boxed-blender'),
  140: byName('basketball'),
  154: byName('black-sun-glasses'),
  175: byName('white-faux-leather-backpack'),
}

export function studioPhoto(id: number): string | undefined {
  return STUDIO[id]
}

/** Producto destacado del catálogo («favorito de la semana»). */
export const FEATURED_ID = 175

/**
 * Categorías de siluetas altas o compactas: su foto puede salir de la tarjeta sin tapar
 * nada. Las anchas o planas (muebles, portátiles, gafas, autos, ropa) se quedan dentro.
 */
export const POP_CATEGORIES = new Set([
  'beauty',
  'fragrances',
  'skin-care',
  'home-decoration',
  'kitchen-accessories',
  'sports-accessories',
  'groceries',
  'womens-bags',
  'smartphones',
  'mobile-accessories',
])
