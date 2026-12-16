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
