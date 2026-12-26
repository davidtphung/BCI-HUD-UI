import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// Pages serves static files. Put the policy before the first resource in the
// built document, leaving Vite's development scripts and hot reload alone.
const host = readFileSync('public/CNAME', 'utf8').trim()
const redirect = `if(location.protocol==="http:"&&location.host===${JSON.stringify(host)}){const url=new URL(location.href);url.protocol="https:";location.replace(url.href)}`
const hash = createHash('sha256').update(redirect).digest('base64')
const policy = [
  "default-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  `script-src 'self' 'wasm-unsafe-eval' 'sha256-${hash}'`,
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self' ws://localhost:8765",
  'media-src blob:',
  "worker-src 'none'",
].join('; ')

export default defineConfig({
  base: './',
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {
      input: [
        'index.html',
        'case-study/index.html',
        'usability/index.html',
        'return/index.html',
        'return/play/index.html',
      ],
    },
  },
  define: {
    'import.meta.env.PAGES_HOST': JSON.stringify(host),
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
          { tag: 'script', children: redirect, injectTo: 'head-prepend' },
        ]
      },
    },
  ],
  optimizeDeps: { exclude: ['@mediapipe/tasks-vision'] },
})
