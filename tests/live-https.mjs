import { readFile } from 'node:fs/promises'
import { resolveCname } from 'node:dns/promises'
import { get } from 'node:https'
import { once } from 'node:events'
import assert from 'node:assert/strict'

const domain = 'linked.davidtphung.com'
const origin = 'https://' + domain
assert.equal((await readFile('public/CNAME', 'utf8')).trim(), domain)
const pages = ['/', '/case-study/', '/usability/', '/return/', '/return/play/']
const assets = [
  '/portfolio.pdf',
  '/return/instrument.glb',
  '/return/Return-Case-Study.pdf',
  '/return/Return-Research.pdf',
  '/return/Return-Session.xlsx',
  '/return/Return.fig',
  '/return/Return.blend',
  '/return/Return-Studio.zip',
]
const errors = []
const check = async (label, task) => {
  try {
    await task()
    console.log('PASS', label)
  } catch (e) {
    errors.push(label)
    console.log('FAIL', label, e.cause?.code ?? e.code ?? '', e.message)
  }
}
console.log('CNAME', await resolveCname(domain).catch((e) => e.code))
await check('Certificate', async () => {
  const [res] = await once(
    get(origin, { method: 'HEAD', signal: AbortSignal.timeout(15000) }),
    'response',
  )
  const certificate = res.socket.getPeerCertificate()
  console.log(
    'TLS',
    res.socket.getProtocol(),
    'issuer',
    certificate.issuer.CN,
    'expiry',
    certificate.valid_to,
  )
  res.resume()
  assert.equal(res.socket.authorized, true)
})
for (const path of pages.concat(assets)) {
  const url = origin + path
  await check('HTTPS ' + path, async () => {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(60000) })
    assert.equal(response.status, 200)
    const data = Buffer.from(await response.arrayBuffer())
    if (pages.includes(path)) {
      assert.match(data.toString(), /Content-Security-Policy/i)
      assert.match(data.toString(), /<script[^>]+src=/i)
    } else {
      assert.ok(data.equals(await readFile('public' + path)), 'Different bytes from release')
    }
  })
  const query = path === '/return/' ? '?view=3d' : ''
  await check('HTTP redirect ' + path, async () => {
    const response = await fetch('http://' + domain + path + query, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
    })
    console.log('HTTP status', response.status)
    assert.ok([301, 302, 307, 308].includes(response.status), 'Missing server redirect')
    assert.equal(response.headers.get('location'), url + query)
  })
}
if (errors.length) {
  console.log('Unverified or failed checks', errors)
  process.exitCode = 1
}
