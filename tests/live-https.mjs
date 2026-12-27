import { readFile } from 'node:fs/promises'
import { resolveCname, resolve4, resolve6, resolveNs, resolveCaa } from 'node:dns/promises'
import { get } from 'node:https'
import { once } from 'node:events'
import assert from 'node:assert/strict'

const domain = 'linked.davidtphung.com'
const origin = 'https://' + domain
assert.equal((await readFile('public/CNAME', 'utf8')).trim(), domain)
const pages = [
  '/',
  '/case-study/',
  '/usability/',
  '/recorder/',
  '/channels/',
  '/datasets/',
  '/live/',
  '/kit/',
  '/videos/',
  '/return/',
  '/return/play/',
  '/preview/',
  '/preview/?file=return',
  '/preview/?file=studio',
  '/preview/?file=case',
  '/preview/?file=research',
  '/preview/?file=session',
  '/preview/?file=portfolio',
]
const assets = ['/return/instrument.glb', '/frames/studio-2.webp', '/frames/return-1.webp', '/kit/Ganglion-Mac-Quick-Start.pdf', '/kit/SHA256.txt']
function note(label, ...values) {
  const message = values.join(' ').replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')
  console.log('::notice title=' + label + '::' + message)
}
const errors = [],
  passes = []
const check = async (label, task) => {
  try {
    await task()
    passes.push(label)
    console.log('PASS', label)
  } catch (e) {
    errors.push(label)
    if (errors.length <= 3)
      note(
        'Request failed',
        label,
        e.cause?.code ?? e.code ?? '',
        e.cause?.message ?? e.message.slice(0, 200),
      )
  }
}
const zone = 'davidtphung.com'
for (const [type, query] of [
  ['NS', resolveNs(zone)],
  ['CNAME', resolveCname(domain)],
  ['A', resolve4(domain)],
  ['AAAA', resolve6(domain)],
  ['CAA for parent', resolveCaa(zone)],
]) {
  query.then((values) => console.log(type, JSON.stringify(values))).catch((e) => console.log(type, e.code))
}
for (const ip of await resolve4(domain)) {
  await check('Certificate ' + ip, async () => {
    const [res] = await once(get(origin, {
      method: 'HEAD', agent: false, signal: AbortSignal.timeout(9000),
      family: 4, lookup: (_, opts, done) => done(null, ip, 4),
    }), 'response')
    const cert = res.socket.getPeerCertificate(true)
    res.resume()
    assert.equal(res.socket.authorized, true)
    console.log('Valid TLS chain', ip, cert.subject.CN, cert.issuer.CN, cert.issuerCertificate.issuer.CN, cert.fingerprint256)
  })
}
await check('Certificate', async () => {
  const [res] = await once(
    get(origin, { method: 'HEAD', signal: AbortSignal.timeout(15000) }),
    'response',
  )
  const certificate = res.socket.getPeerCertificate()
  note(
    'TLS',
    res.socket.getProtocol(),
    certificate.subjectaltname,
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
    assert.equal(response.status, 200, 'HTTPS status ' + response.status)
    const data = Buffer.from(await response.arrayBuffer())
    if (pages.includes(path)) {
      assert.match(data.toString(), /Content-Security-Policy/i)
      assert.match(data.toString(), /<script[^>]+src=/i)
    } else {
      assert.ok(data.equals(await readFile('published' + path)), 'Different bytes from release')
    }
  })
  const query = path === '/return/' ? '?view=3d' : ''
  await check('HTTP redirect ' + path, async () => {
    const response = await fetch('http://' + domain + path + query, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
    })
    console.log('HTTP status', response.status)
    assert.ok(
      [301, 302, 307, 308].includes(response.status),
      'HTTP ' + response.status + ' without server redirect',
    )
    assert.equal(response.headers.get('location'), url + query)
  })
}
note('Passed checks', passes.join(' | ') || 'None')
if (errors.length) {
  note('Failed checks', errors.join(' | '))
  console.log('Unverified or failed checks', errors)
  process.exitCode = 1
}
