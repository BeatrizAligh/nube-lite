import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useDebouncedValue } from '../../lib/useDebouncedValue'

interface SearchBoxProps {
  value: string
  onSearch: (value: string) => void
}

const SUGGESTIONS = ['Mochila', 'Lámpara', 'Perfume', 'Reloj', 'Gafas']

/** Búsqueda con debounce de 350 ms. Sincroniza con la URL en ambos sentidos. */
export function SearchBox({ value, onSearch }: SearchBoxProps) {
  const [text, setText] = useState(value)
  const debounced = useDebouncedValue(text, 350)
  const lastSent = useRef(value)

  // La URL cambió desde fuera (atrás/adelante, limpiar filtros): reflejarlo en el campo.
  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value
      setText(value)
    }
  }, [value])

  useEffect(() => {
    const next = debounced.trim()
    if (next !== lastSent.current) {
      lastSent.current = next
      onSearch(next)
    }
  }, [debounced, onSearch])

  return (
    <div>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          lastSent.current = text.trim()
          onSearch(text.trim())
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
          onChange={(event) => setText(event.target.value)}
          placeholder="¿Qué se te antoja hoy?"
          autoComplete="off"
          className="h-16 w-full rounded-full bg-white pr-20 pl-7 text-lg shadow-[0_18px_44px_rgba(16,26,56,0.08)] transition-shadow outline-none placeholder:text-gris focus-visible:shadow-[0_0_0_3px_#2447EE,0_18px_44px_rgba(36,71,238,0.18)] sm:h-20 sm:pl-9 sm:text-[21px] [&::-webkit-search-cancel-button]:hidden"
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
              onClick={() => setText(suggestion)}
              className="rounded-full bg-tinte px-4 py-2 text-[15px] font-semibold transition-[transform,background-color,border-color,box-shadow,color] hover:-translate-y-0.5 hover:bg-[#dce3ff]"
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
