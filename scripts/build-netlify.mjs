// Build para subir a Netlify arrastrando dist/ (Netlify Drop): agrega _redirects y _headers.
import { cpSync } from 'node:fs'

cpSync('deploy/netlify', 'dist', { recursive: true })
console.log('dist/ listo para Netlify (incluye _redirects y _headers).')
