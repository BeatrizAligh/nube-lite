// Aplica el tema antes del primer pintado (archivo propio: la CSP no permite scripts inline).
;(function () {
  var theme = null
  try {
    theme = localStorage.getItem('nube-lite-tema')
  } catch (e) {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme
})()

// Salida de emergencia: si la app no llega a montar (por ejemplo, falla una descarga),
// la pantalla de carga no se queda para siempre.
window.setTimeout(function () {
  var splash = document.getElementById('carga')
  if (splash) splash.remove()
}, 12000)
