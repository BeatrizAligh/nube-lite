import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ANSWERS, findAnswer } from './answers'

interface Message {
  id: number
  from: 'bruma' | 'usuario'
  text: string
}

const GREETING =
  '¡Hola! Soy Bruma. Elige una pregunta o escríbeme algo corto, como «pago» o «envío».'
const FALLBACK =
  'Todavía no sé responder eso. Prueba con una de las preguntas de abajo o con palabras como «pago», «carrito» o «datos».'

/** Chat automático con respuestas preparadas (sin IA ni servidor). */
export function ChatBruma() {
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const [messages, setMessages] = useState<Message[]>([{ id: 0, from: 'bruma', text: GREETING }])
  const nextId = useRef(1)
  const listRef = useRef<HTMLOListElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const titleId = useId()

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const ask = (question: string, answer: string) => {
    setMessages((list) => [...list, { id: nextId.current++, from: 'usuario', text: question }])
    setTyping(true)
    window.setTimeout(() => {
      setTyping(false)
      setMessages((list) => [...list, { id: nextId.current++, from: 'bruma', text: answer }])
    }, 750)
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const question = text.trim().slice(0, 120)
    if (!question || typing) return
    setText('')
    ask(question, findAnswer(question)?.answer ?? FALLBACK)
  }

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open ? (
          <motion.section
            role="dialog"
            aria-labelledby={titleId}
            className="flex h-[min(520px,75dvh)] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden rounded-[28px] bg-superficie text-tinta shadow-[0_24px_60px_rgba(16,26,56,0.25)] ring-1 ring-linea"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            style={{ transformOrigin: 'bottom right' }}
          >
            <header className="flex items-center gap-3 bg-cobalto px-5 py-4 text-white">
              <img
                src="/bruma/bruma.webp"
                alt=""
                width={40}
                height={40}
                className="size-10 rounded-full bg-white/15 object-contain"
              />
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="font-display text-lg leading-tight font-black">
                  Pregúntale a Bruma
                </h2>
                <p className="text-xs text-white/85">Respuestas automáticas · tienda de prueba</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar el chat"
                className="grid size-9 place-items-center rounded-full bg-white/15 transition-transform hover:rotate-90"
              >
                ✕
              </button>
            </header>
            <ol
              data-lenis-prevent
              ref={listRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
              aria-live="polite"
            >
              {messages.map((message) => (
                <motion.li
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`max-w-[85%] rounded-[20px] px-4 py-2.5 text-[15px] leading-snug ${
                    message.from === 'bruma'
                      ? 'rounded-bl-md bg-tinte'
                      : 'ml-auto rounded-br-md bg-cobalto text-white'
                  }`}
                >
                  <span className="sr-only">{message.from === 'bruma' ? 'Bruma: ' : 'Tú: '}</span>
                  {message.text}
                </motion.li>
              ))}
              {typing ? (
                <li
                  className="w-fit rounded-[20px] rounded-bl-md bg-tinte px-4 py-3"
                  aria-label="Bruma está escribiendo"
                >
                  <span className="flex gap-1" aria-hidden="true">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        className="size-2 rounded-full bg-cobalto"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: dot * 0.12 }}
                      />
                    ))}
                  </span>
                </li>
              ) : null}
            </ol>
            <div
              className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]"
              role="group"
              aria-label="Preguntas frecuentes"
            >
              {ANSWERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={typing}
                  onClick={() => ask(item.question, item.answer)}
                  className="shrink-0 rounded-full bg-tinte px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-tinte-fuerte disabled:opacity-60"
                >
                  {item.question}
                </button>
              ))}
            </div>
            <form onSubmit={onSubmit} className="flex gap-2 border-t border-linea p-3">
              <label htmlFor="chat-bruma" className="sr-only">
                Escribe tu pregunta
              </label>
              <input
                id="chat-bruma"
                ref={inputRef}
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={120}
                autoComplete="off"
                placeholder="Escribe tu pregunta…"
                className="min-w-0 flex-1 rounded-full bg-blanco px-4 py-2.5 text-[15px] outline-none placeholder:text-gris focus-visible:ring-3 focus-visible:ring-cobalto"
              />
              <button
                type="submit"
                className="rounded-full bg-cobalto px-4 font-semibold text-white transition-colors hover:bg-cobalto-hondo"
              >
                Enviar
              </button>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>
      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? 'Cerrar el chat con Bruma' : 'Abrir el chat con Bruma'}
        className="relative grid size-16 place-items-center rounded-full bg-cobalto shadow-[0_14px_30px_rgba(36,71,238,0.45)]"
        whileHover={{ scale: 1.08, rotate: -6 }}
        whileTap={{ scale: 0.92 }}
      >
        <img
          src="/bruma/bruma.webp"
          alt=""
          width={52}
          height={52}
          className="size-[52px] object-contain"
        />
        {!open ? (
          <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-amarillo text-[11px] font-black text-noche">
            ?
          </span>
        ) : null}
      </motion.button>
    </div>
  )
}
