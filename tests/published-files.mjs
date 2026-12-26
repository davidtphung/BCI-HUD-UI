// Check public delivery against the trusted gh-pages checkout. Never run code
// from an insecure response. This test cannot stand in for the HTTPS check.
import { readFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const root = resolve('published')
const host = (await readFile(resolve(root, 'CNAME'), 'utf8')).trim()
assert.equal(host, 'linked.davidtphung.com')
const queue = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => resolve(entry.parentPath, entry.name).slice(root.length))
  .filter((path) => !path.startsWith('/.') && path !== '/CNAME')
const total = queue.length
const failures = []
let trusted = 0,
  clear = 0,
  references = 0
const checks = {}
async function validate(path) {
  const expected = await readFile(resolve(root, '.' + path))
  const page = path.endsWith('/index.html')
  const url = 'http://' + host + (page ? path.slice(0, -10) : path)
  const options = { redirect: 'manual', signal: AbortSignal.timeout(30000) }
  let response = await fetch(url, options)
  let secure = false
  if ([301, 302, 307, 308].includes(response.status)) {
    const target = url.replace('http:', 'https:')
    assert.equal(response.headers.get('location'), target)
    response = await fetch(target, options)
    secure = true
  }
  assert.equal(response.status, 200)
  const bytes = Buffer.from(await response.arrayBuffer())
  assert.ok(bytes.equals(expected), 'File mismatch')
  if (secure) trusted++
  else clear++
  if (page || path.startsWith('/return/') || path === '/portfolio.pdf') checks[path] = bytes.length
}
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const path = queue.pop()
      try {
        await validate(path)
      } catch (e) {
        failures.push(path + ' ' + (e.cause?.code ?? e.code ?? 'failed'))
      }
    }
  }),
)
// The Spring Lab design file is served from GitHub, separately from Pages.
const figma = 'docs/design/Telepathy-Studio.fig'
const response = await fetch('https://raw.githubusercontent.com/davidtphung/BCI-HUD-UI/claw/' + figma, {
  signal: AbortSignal.timeout(30000),
})
if (response.ok && Buffer.from(await response.arrayBuffer()).equals(await readFile(figma))) references++
else failures.push(figma)
console.log(
  '::notice title=Content integrity::' +
    total +
    ' Pages files checked. ' +
    trusted +
    ' via HTTPS redirect, ' +
    clear +
    ' via HTTP only. Separate Telepathy Figma verified ' +
    references +
    '/1.',
)
console.log('::notice title=Matching files in bytes::' + JSON.stringify(checks))
if (failures.length) {
  console.log('::error title=Delivery mismatch::' + failures.join(' | '))
  process.exitCode = 1
}
