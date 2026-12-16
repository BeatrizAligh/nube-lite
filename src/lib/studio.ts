/**
 * Fotos de estudio (generadas a partir de las fotos de la API y retocadas con iluminación
 * de producto). Solo existen para algunos productos; el resto usa la miniatura de la API.
 */
const files = import.meta.glob<string>('../assets/estudio/*.webp', {
  eager: true,
  import: 'default',
})
const byName = (name: string) => files[`../assets/estudio/${name}.webp`]

const NAMES: Record<number, string> = {
  4: 'red-lipstick',
  16: 'apple',
  45: 'house-showpiece-plant',
  47: 'table-lamp',
  51: 'boxed-blender',
  140: 'basketball',
  154: 'black-sun-glasses',
  175: 'white-faux-leather-backpack',
}

/**
 * Foto de estudio del producto. `small` (600 px) para tarjetas y miniaturas;
 * la grande (1000 px) para el detalle y el favorito de la semana.
 */
export function studioPhoto(id: number, size: 'large' | 'small' = 'large'): string | undefined {
  const name = NAMES[id]
  if (!name) return undefined
  return byName(size === 'small' ? `${name}-600` : name)
}

/** Producto destacado del catálogo («favorito de la semana»). */
export const FEATURED_ID = 175
