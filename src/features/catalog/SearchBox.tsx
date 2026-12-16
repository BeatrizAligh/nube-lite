import { motion } from 'motion/react'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'

export interface SearchControl {
  /** Toma la búsqueda pendiente (si la hay) para aplicarla junto con otro filtro. */
  takePending: () => string | null
  /** Descarta la búsqueda pendiente. */
  cancel: () => void
}

interface SearchBoxProps {
  value: string
  onSearch: (value: string) => void
  control?: Ref<SearchControl>
}

const DEBOUNCE_MS = 350
const SUGGESTIONS = ['Mochila', 'Lámpara', 'Perfume', 'Reloj', 'Gafas']

/** Búsqueda con debounce de 350 ms. Sincroniza con la URL en ambos sentidos. */
export function SearchBox({ value, onSearch, control }: SearchBoxProps) {
  const [text, setText] = useState(value)
  const lastSent = useRef(value)
  const timer = useRef<number | undefined>(undefined)

  // La URL cambió desde fuera (atrás/adelante, limpiar filtros): se cancela la búsqueda
  // pendiente para que nunca reescriba la URL con un término anterior.
  useEffect(() => {
    if (value !== lastSent.current) {
      window.clearTimeout(timer.current)
      lastSent.current = value
      setText(value)
    }
  }, [value])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = (next: string) => {
    window.clearTimeout(timer.current)
    const trimmed = next.trim()
    if (trimmed === lastSent.current) return
    lastSent.current = trimmed
    onSearch(trimmed)
  }

  // Un filtro elegido mientras se escribe no compite con la búsqueda pendiente:
  // la categoría la aplica primero (flush) y «Todo» la descarta (cancel).
  useImperativeHandle(control, () => ({
    takePending: () => {
      if (timer.current === undefined) return null
      window.clearTimeout(timer.current)
      timer.current = undefined
      const trimmed = text.trim()
      if (trimmed === lastSent.current) return null
      lastSent.current = trimmed
      return trimmed
    },
    cancel: () => {
      window.clearTimeout(timer.current)
      timer.current = undefined
      lastSent.current = ''
      setText('')
    },
  }))

  const type = (next: string) => {
    setText(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      timer.current = undefined
      send(next)
    }, DEBOUNCE_MS)
  }

  return (
    <div>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          send(text)
        }}
        className="relative max-w-[720px]"
      >
        <label htmlFor="buscar" className="sr-only">
          Buscar productos
        </label>
        <input
          id="buscar"
          type="search"
          value={text}
          onChange={(event) => type(event.target.value)}
          placeholder="¿Qué se te antoja hoy?"
          autoComplete="off"
          className="h-16 w-full rounded-full bg-superficie pr-20 pl-7 text-lg shadow-[0_18px_44px_rgba(16,26,56,0.08)] transition-shadow outline-none placeholder:text-gris focus-visible:shadow-[0_0_0_3px_#2447EE,0_18px_44px_rgba(36,71,238,0.18)] sm:h-20 sm:pl-9 sm:text-[21px] [&::-webkit-search-cancel-button]:hidden"
        />
        <motion.button
          type="submit"
          aria-label="Buscar"
          whileHover={{ scale: 1.08, rotate: -8 }}
          whileTap={{ scale: 0.9 }}
          className="absolute top-2 right-2 grid size-12 place-items-center rounded-full bg-cobalto text-white sm:top-2.5 sm:right-2.5 sm:size-[60px]"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m20 20-4.5-4.5" />
          </svg>
        </motion.button>
      </form>
      <ul className="mt-5 flex flex-wrap gap-2.5" aria-label="Búsquedas sugeridas">
        {SUGGESTIONS.map((suggestion) => (
          <li key={suggestion}>
            <button
              type="button"
              onClick={() => {
                setText(suggestion)
                send(suggestion)
              }}
              className="rounded-full bg-tinte px-4 py-2 text-[15px] font-semibold transition-[transform,background-color,border-color,box-shadow,color] hover:-translate-y-0.5 hover:bg-tinte-fuerte"
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
