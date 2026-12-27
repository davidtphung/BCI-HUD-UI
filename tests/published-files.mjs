// Verify HTTPS content independently of the HTTP redirect policy.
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
let trusted = 0
const checks = {}
async function validate(path) {
  if (!['/kit/Telepathy-Ganglion-Mac.zip', '/kit/Ganglion-Mac-Quick-Start.pdf'].includes(path))
    assert.doesNotMatch(path, /\.(fig|zip|xlsx|pdf|blend)$/i)
  const expected = await readFile(resolve(root, '.' + path))
  const page = path.endsWith('/index.html')
  const url = 'https://' + host + (page ? path.slice(0, -10) : path)
  const options = { redirect: 'manual', signal: AbortSignal.timeout(30000) }
  const response = await fetch(url, options)
  assert.equal(response.status, 200, 'Status ' + response.status)
  const bytes = Buffer.from(await response.arrayBuffer())
  assert.ok(bytes.equals(expected), 'File mismatch')
  trusted++
  if (page || path.startsWith('/return/') || path.startsWith('/kit/')) checks[path] = bytes.length
}
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const path = queue.pop()
      try {
        await validate(path)
      } catch (e) {
        console.log('Retrying', path, e.message)
        try {
          await validate(path)
        } catch (retry) {
          failures.push(path + ' ' + (retry.cause?.code ?? retry.message.split('\n')[0]))
        }
      }
    }
  }),
)
console.log(
  '::notice title=Content integrity::' +
    total +
    ' Pages files checked. ' +
    trusted +
    ' matched over HTTPS. No original project files in the deployment.',
)
console.log('::notice title=Matching files in bytes::' + JSON.stringify(checks))
if (failures.length) {
  console.log('::error title=Delivery mismatch::' + failures.join(' | '))
  process.exitCode = 1
}
