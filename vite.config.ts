/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

/** Misma política que vercel.json. 'wasm-unsafe-eval' lo necesita el decodificador del visor 3D. */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

/** Cabeceras de seguridad (las mismas que aplica vercel.json en producción). */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

export default defineConfig(({ command, mode }) => {
  // Variables solo de servidor: no llevan prefijo VITE_ y nunca llegan al navegador.
  const env = loadEnv(mode, process.cwd(), '')
  const api = env.API_UPSTREAM_URL
  const cdn = env.CDN_UPSTREAM_URL
  // Solo el servidor local (dev/preview) necesita los destinos; en Vercel los define vercel.json.
  if (command === 'serve' && mode !== 'test' && (!api || !cdn)) {
    throw new Error('Faltan API_UPSTREAM_URL y CDN_UPSTREAM_URL en .env (ver .env.example).')
  }

  const proxy: Record<string, ProxyOptions> = {
    '/api': {
      target: api ?? '',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
    '/cdn': {
      target: cdn ?? '',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/cdn/, ''),
    },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy, headers: SECURITY_HEADERS },
    // En preview se aplica también la CSP de producción para poder probarla en local.
    preview: { proxy, headers: { ...SECURITY_HEADERS, 'Content-Security-Policy': CSP } },
    build: {
      sourcemap: false,
      // El único chunk sobre 500 kB es el visor 3D de Bruma (three.js + model-viewer),
      // que se carga bajo demanda y nunca bloquea la primera pintura.
      chunkSizeWarningLimit: 1100,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              { name: 'router', test: /node_modules[\\/](react-router|react-router-dom)[\\/]/ },
              {
                name: 'motion',
                test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/,
              },
              { name: 'data', test: /node_modules[\\/](@tanstack|zustand|zod)[\\/]/ },
            ],
          },
        },
      },
    },
    test: {
      include: ['src/**/*.test.{ts,tsx}'],
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  }
})
