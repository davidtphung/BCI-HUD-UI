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
  "media-src 'self' blob:",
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
        'recorder/index.html',
        'live/index.html',
        'datasets/index.html',
        'channels/index.html',
        'kit/index.html',
        'preview/index.html',
        'videos/index.html',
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
      // Preserve old shared links without publishing the source documents on Pages.
      generateBundle() {
        const bookmarks = {
          'portfolio.pdf': '/preview/?file=portfolio',
          'return/Return.fig': '/preview/?file=return',
          'return/Return-Case-Study.pdf': '/preview/?file=case',
          'return/Return-Research.pdf': '/preview/?file=research',
          'return/Return-Session.xlsx': '/preview/?file=session',
          'return/Return.blend': '/return/?view=3d#product',
          'return/Return-Studio.zip': '/return/#previews',
        }
        for (const [path, target] of Object.entries(bookmarks)) {
          this.emitFile({
            type: 'asset',
            fileName: path + '/index.html',
            source: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'"><meta http-equiv="refresh" content="0;url=${target}"><title>Project preview</title><a href="${target}">Open preview</a></html>`,
          })
        }
      },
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
