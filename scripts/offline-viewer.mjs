import { createHash } from 'node:crypto'
import { build } from 'esbuild'
const source = (text) => "'sha256-" + createHash('sha256').update(text).digest('base64') + "'"
export async function viewer(page = 'datasets') {
  if (!['channels', 'datasets'].includes(page)) throw Error('Unknown offline lab')
  const title = page === 'channels' ? 'Channel lab' : 'Signal datasets'
  const buildResult = await build({
    entryPoints: ['src/' + page + '/main.tsx'],
    bundle: true,
    minify: true,
    write: false,
    outdir: 'viewer',
    target: 'es2022',
    platform: 'browser',
    format: 'iife',
    jsx: 'automatic',
    loader: { '.woff2': 'dataurl' },
    define: {
      'process.env.NODE_ENV': '"production"',
      'import.meta.env': JSON.stringify({ PAGES_HOST: 'linked.davidtphung.com', BASE_URL: './' }),
    },
    legalComments: 'none',
  })
  const get = (ext) => buildResult.outputFiles.find((f) => f.path.endsWith(ext)).text
  const js = get('.js')
  const css = get('.css')
  const csp = [
    "default-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    'font-src data:',
    'media-src blob:',
    'script-src ' + source(js),
    'style-src ' + source(css),
  ].join('; ')
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="referrer" content="no-referrer"><meta name="signal-lab-offline" content="true">',
    '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
    '<title>' + title + ' · Telepathy Studio · Offline</title>',
    '<style>' +
      css +
      '</style></head><body><div id="root"></div><script>' +
      js +
      '</script></body></html>',
  ].join('\n')
}
