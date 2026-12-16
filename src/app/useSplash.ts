import { useEffect } from 'react'

/** Retira la pantalla de carga cuando la app ya montó, tras un mínimo de 5 s (decisión de marca). */
export function useSplash() {
  useEffect(() => {
    const splash = document.getElementById('carga')
    if (!splash) return
    let removeTimer = 0
    const wait = Math.max(0, 5000 - performance.now())
    const hideTimer = window.setTimeout(() => {
      splash.classList.add('fuera')
      removeTimer = window.setTimeout(() => splash.remove(), 600)
    }, wait)
    return () => {
      window.clearTimeout(hideTimer)
      window.clearTimeout(removeTimer)
    }
  }, [])
}
