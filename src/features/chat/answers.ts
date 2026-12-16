export interface Answer {
  id: string
  question: string
  answer: string
  /** Palabras que, escritas por el usuario, llevan a esta respuesta. */
  keywords: string[]
}

/** Respuestas preparadas de Bruma. No hay IA ni servidor: todo vive en el navegador. */
export const ANSWERS: Answer[] = [
  {
    id: 'pago',
    question: '¿Cómo puedo pagar?',
    answer:
      'Puedes elegir tarjeta, PSE o contraentrega en el checkout. Es una compra simulada: nunca te pedimos datos de tarjeta.',
    keywords: ['pago', 'pagar', 'tarjeta', 'pse', 'contraentrega', 'efectivo'],
  },
  {
    id: 'envio',
    question: '¿Cuánto tarda el envío?',
    answer:
      'En esta tienda de prueba el envío es simulado. En una tienda real te mostraríamos el tiempo según tu ciudad antes de confirmar.',
    keywords: ['envio', 'envío', 'tarda', 'llega', 'entrega', 'despacho'],
  },
  {
    id: 'buscar',
    question: '¿Cómo encuentro un producto?',
    answer:
      'Escribe en el buscador (también en español, como «lámpara» o «reloj»), elige una categoría o ordena por precio o calificación. Todo queda en la dirección para compartirlo.',
    keywords: ['buscar', 'busco', 'encontrar', 'categoria', 'categoría', 'filtro', 'ordenar'],
  },
  {
    id: 'carrito',
    question: '¿Mi carrito se guarda?',
    answer:
      'Sí: tu nube (el carrito) se guarda en este navegador. Puedes cerrar la pestaña y seguirá ahí cuando vuelvas.',
    keywords: ['carrito', 'guardar', 'guarda', 'nube', 'perder'],
  },
  {
    id: 'datos',
    question: '¿Qué hacen con mis datos?',
    answer:
      'No guardamos tus datos personales. Al confirmar solo se envían los productos y las cantidades; tu nombre y dirección no salen del navegador.',
    keywords: ['datos', 'privacidad', 'seguro', 'seguridad', 'informacion', 'información'],
  },
  {
    id: 'bruma',
    question: '¿Quién eres?',
    answer:
      '¡Soy Bruma, la nube de Nube Lite! Te acompaño mientras compras para que todo se sienta más ligero.',
    keywords: ['quien', 'quién', 'bruma', 'eres', 'nombre', 'hola'],
  },
]

const normalize = (text: string) =>
  text
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

/** Busca la respuesta cuyas palabras clave aparecen en lo que escribió el usuario. */
export function findAnswer(text: string): Answer | undefined {
  const words = normalize(text)
  return ANSWERS.find((item) => item.keywords.some((keyword) => words.includes(normalize(keyword))))
}
