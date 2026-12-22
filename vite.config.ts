import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// Pages serves static files. Put the policy before the first resource in the
// built document, leaving Vite's development scripts and hot reload alone.
const policy = [
  "default-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self' ws://localhost:8765",
  'media-src blob:',
  "worker-src 'none'",
].join('; ')

export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 0 },
  define: {
    'import.meta.env.PAGES_HOST': JSON.stringify(readFileSync('public/CNAME', 'utf8').trim()),
  },
  plugins: [
    react(),
    tailwind(),
    {
      name: 'pages-content-security-policy',
      apply: 'build',
      transformIndexHtml() {
        return [
          {
            tag: 'meta',
            attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
            injectTo: 'head-prepend',
          },
        ]
      },
    },
  ],
  optimizeDeps: { exclude: ['@mediapipe/tasks-vision'] },
})
