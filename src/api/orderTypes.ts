import type { z } from 'zod'
import type { createdCartSchema } from './schemas'

export type CreatedCart = z.infer<typeof createdCartSchema>
