import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const host='https://linked.davidtphung.com'
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
try {
  const page=await browser.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>console.log('::warning::'+e.message.slice(0,120)))
  const session=await page.context().newCDPSession(page)
  let state=''
  session.on('Security.visibleSecurityStateChanged',({visibleSecurityState:s})=>{state=s.securityState})
  await session.send('Security.enable')
  await page.goto(host+'/case-study/#openbci')
  await page.getByText('3/3 intended · 0 extra').waitFor()
  await page.getByText('6.4 s',{exact:true}).waitFor()
  await page.locator('#openbci .case-cta').click()
  await page.waitForURL(host+'/#openbci')
  assert.equal(state,'secure')
  console.log('::notice title=Case studies::Both interactive charts loaded and opened secure kit setup.')
  // Approve loopback only for this exact origin on a fresh, disposable test runner.
  await page.context().grantPermissions(['local-network-access'],{origin:host})
  await page.getByRole('button',{name:'Connect bridge'}).click()
  await page.locator('dialog').getByText('Synthetic board · live').waitFor()
  const meter=page.locator('.kit-monitor')
  await meter.getByText(/frames\/s/).waitFor()
  assert.equal(await meter.locator('polyline').count(),4)
  assert.equal(state,'secure')
  console.log('::notice title=Live HTTPS bridge::'+state+' · '+(await meter.innerText()).replaceAll('\n',' '))
  await page.getByRole('button',{name:'Disconnect'}).click()
}finally{await browser.close()}
