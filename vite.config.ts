/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

/** Cabeceras de seguridad (las mismas que aplica vercel.json en producción). */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

export default defineConfig(({ mode }) => {
  // Variables solo de servidor: no llevan prefijo VITE_ y nunca llegan al navegador.
  const env = loadEnv(mode, process.cwd(), '')
  const api = env.API_UPSTREAM_URL ?? 'https://dummyjson.com'
  const cdn = env.CDN_UPSTREAM_URL ?? 'https://cdn.dummyjson.com'

  const proxy: Record<string, ProxyOptions> = {
    '/api': { target: api, changeOrigin: true, rewrite: (path) => path.replace(/^\/api/, '') },
    '/cdn': { target: cdn, changeOrigin: true, rewrite: (path) => path.replace(/^\/cdn/, '') },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy, headers: SECURITY_HEADERS },
    preview: { proxy, headers: SECURITY_HEADERS },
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
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  }
})
