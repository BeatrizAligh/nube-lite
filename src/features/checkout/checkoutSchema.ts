import { z } from 'zod'

/** Texto sin caracteres de control ni etiquetas HTML. */
const safeText = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Escribe tu ${label}.`)
    .min(min, `Tu ${label} es muy corto.`)
    .max(max, `Tu ${label} es muy largo.`)
    .refine((value) => !/[<>]/.test(value), 'Usa solo letras, números y signos comunes.')

export const PAYMENT_METHODS = [
  { value: 'tarjeta', label: 'Tarjeta', hint: 'Solo la eliges: no pedimos datos' },
  { value: 'pse', label: 'PSE', hint: 'Débito desde tu banco' },
  { value: 'contraentrega', label: 'Contraentrega', hint: 'Pagas al recibir' },
] as const

export const checkoutSchema = z.object({
  nombre: safeText('nombre', 3, 80),
  correo: z
    .string()
    .trim()
    .min(1, 'Escribe tu correo.')
    .max(120, 'Tu correo es muy largo.')
    .email('Revisa el formato del correo (ej. ana@correo.com).'),
  telefono: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .pipe(
      z
        .string()
        .min(1, 'Escribe tu teléfono.')
        .regex(/^\d{10}$/, 'Escribe un celular de 10 dígitos.'),
    ),
  direccion: safeText('dirección', 6, 120),
  ciudad: safeText('ciudad', 3, 60),
  pago: z.enum(['tarjeta', 'pse', 'contraentrega'], { message: 'Elige cómo quieres pagar.' }),
})

export type CheckoutInput = z.input<typeof checkoutSchema>
export type CheckoutData = z.output<typeof checkoutSchema>
