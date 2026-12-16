/**
 * DummyJSON solo busca en inglés. Las palabras en español más comunes se traducen antes
 * de consultar la API (sin tildes, singular), así «lámparas» encuentra «lamp».
 */
const TERMS: Record<string, string> = {
  lampara: 'lamp',
  mochila: 'backpack',
  bolso: 'bag',
  cartera: 'bag',
  perfume: 'perfume',
  fragancia: 'perfume',
  reloj: 'watch',
  gafa: 'sunglasses',
  lente: 'sunglasses',
  labial: 'lipstick',
  pintalabio: 'lipstick',
  rimel: 'mascara',
  pestanina: 'mascara',
  esmalte: 'nail polish',
  crema: 'cream',
  telefono: 'phone',
  celular: 'phone',
  movil: 'phone',
  portatil: 'laptop',
  computador: 'laptop',
  tableta: 'tablet',
  zapato: 'shoes',
  tenis: 'shoes',
  camisa: 'shirt',
  vestido: 'dress',
  blusa: 'top',
  silla: 'chair',
  cama: 'bed',
  sofa: 'sofa',
  mesa: 'table',
  espejo: 'mirror',
  planta: 'plant',
  manzana: 'apple',
  fruta: 'fruit',
  carne: 'meat',
  leche: 'milk',
  licuadora: 'blender',
  cuchillo: 'knife',
  sarten: 'pan',
  balon: 'ball',
  pelota: 'ball',
  bicicleta: 'bike',
  moto: 'motorcycle',
  carro: 'car',
  auto: 'car',
  audifono: 'headphones',
  cargador: 'charger',
  anillo: 'ring',
  collar: 'necklace',
  arete: 'earrings',
}

const normalize = (word: string) =>
  word
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

function singular(word: string): string {
  if (word.endsWith('es') && TERMS[word.slice(0, -2)]) return word.slice(0, -2)
  if (word.endsWith('s') && TERMS[word.slice(0, -1)]) return word.slice(0, -1)
  return word
}

export function toApiQuery(query: string): string {
  return query
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const word = singular(normalize(raw))
      return TERMS[word] ?? raw
    })
    .join(' ')
}
