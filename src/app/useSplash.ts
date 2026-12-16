import { useEffect } from 'react'

/** Retira la pantalla de carga cuando el Layout ya está montado, tras un mínimo de 5 s. */
export function useSplash() {
  useEffect(() => {
    const splash = document.getElementById('carga')
    if (!splash) return
    const wait = Math.max(0, 5000 - performance.now())
    const hide = window.setTimeout(() => {
      splash.classList.add('fuera')
      window.setTimeout(() => splash.remove(), 600)
    }, wait)
    return () => window.clearTimeout(hide)
  }, [])
}
