import type { ZodType } from 'zod'

/**
 * El navegador solo conoce una ruta propia (/api). El proxy (Vite en desarrollo,
 * rewrites de Vercel en producción) la reenvía al proveedor configurado en el servidor.
 */
const API_BASE: string | undefined = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('Falta VITE_API_BASE_URL en el archivo .env (ver .env.example).')
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions<T> {
  schema: ZodType<T>
  signal?: AbortSignal
  method?: 'GET' | 'POST'
  body?: unknown
}

/** Petición con validación de la respuesta: nunca se confía en datos externos sin revisarlos. */
export async function request<T>(path: string, options: RequestOptions<T>): Promise<T> {
  const { schema, signal, method = 'GET', body } = options
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    // Mensaje genérico: no se exponen rutas ni detalles del proveedor en la UI.
    throw new ApiError(response.status, 'No pudimos completar la solicitud.')
  }
  const parsed = schema.safeParse(await response.json())
  if (!parsed.success) {
    throw new ApiError(502, 'Recibimos datos inesperados.')
  }
  return parsed.data
}

/**
 * Las imágenes también pasan por una ruta propia (/cdn): cualquier URL absoluta de otro
 * origen se reescribe a /cdn + su ruta, sin nombrar al proveedor en el código.
 */
export function publicImage(url: string): string {
  try {
    const parsed = new URL(url, window.location.origin)
    if (parsed.origin === window.location.origin) return parsed.pathname
    return `/cdn${parsed.pathname}`
  } catch {
    return ''
  }
}
