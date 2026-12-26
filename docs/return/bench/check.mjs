#!/usr/bin/env node
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { createRouter } from './router.mjs'

// Each fixture starts a fresh session. Times are in ms relative to the first send.
const at = (time, type, key, id) => [time, { type, key, id }]
const stage = (time, key = 'C') => at(time, 'stage', key)
const send = time => at(time, 'send')
const contact = (time, id = 1, key = 'C') => at(time, 'contact', key, id)
const strike = (id, key, time) => ({ type: 'strike', id, key, sentAt: time + 100 })
const match = (id, key) => ({ type: 'matched', id, key })
const tap = id => ({ type: 'tap', id, ms: 35 })
const first = [stage(-100), send(0)]
const sent = strike(1, 'C', 0)
const matched = match(1, 'C')
const accepted = [sent, matched, tap(1)]
const timeout = { type: 'timeout' }
const faulted = [sent, timeout]
const expire = at(800, 'tick')
const reset = at(900, 'reset')
const again = [stage(950), send(1000)]
const second = strike(2, 'C', 1000)
const recovery = [...first, expire, reset, ...again]
const rows = ['scenario,touch_enabled,final_state,strike_requests,matched_contacts,tap_requests,timeouts,result']

function check(name, events, state, expected, touch = true) {
  const step = createRouter(touch ? { touch: true } : {})
  const effects = []
  let result
  for (const [ms, event] of events) {
    result = step(ms + 100, event)
    effects.push(...result.effects)
    for (const effect of result.effects) {
      if (effect.type === 'strike') assert.equal(event.type, 'send', name)
      if (effect.type === 'tap') assert.equal(event.type, 'contact', name)
    }
  }
  assert.deepEqual({ state: result.state, effects }, { state, effects: expected }, name)
  const counts = ['strike','matched','tap','timeout'].map(t => effects.filter(e => e.type === t).length)
  rows.push([name, touch ? 'yes' : 'no', state, ...counts, 'PASS'].join(','))
}

check('Stage silently', [stage(0)], 'staged', [])
check('Cancel before send', [stage(0), at(40,'cancel'), send(80)], 'ready', [])
check('Park discards choice and blocks new choices', [stage(0), at(1,'park'), ...again, at(1200,'resume'), send(1300)], 'ready', [])
check('Change C to E before send', [stage(-100), stage(-50,'E'), send(0)], 'waiting', [strike(1,'E',0)])
check('No feedback on send alone', first, 'waiting', [sent])
check('Touch defaults off', [...first, contact(100)], 'ready', [sent, matched], false)
check('Contact at 799 ms', [...first, contact(799)], 'ready', accepted)
check('Contact at 800 ms without timer', [...first, contact(800)], 'fault', faulted)
check('Contact at 801 ms without timer', [...first, contact(801)], 'fault', faulted)
check('Wrong key then silence', [...first, contact(100,1,'G'), expire], 'fault', faulted)
check('Wrong ID then silence', [...first, contact(100,2), expire], 'fault', faulted)
check('Wrong key then timely correct match', [...first, contact(90,1,'E'), contact(120)], 'ready', accepted)
check('Duplicate contact yields one tap', [...first, contact(120), contact(130)], 'ready', accepted)
check('No queued strike during wait', [...first, stage(50,'E'), send(75), contact(120), send(150)], 'ready', accepted)
check('Timeout locks play until reset', [...first, expire, ...again, at(1800,'resume'), contact(1900), send(2000)], 'fault', faulted)
check('Reset during wait cannot clear pending', [...first, at(20,'reset'), stage(50), send(60), contact(100)], 'ready', accepted)
check('Cancel cannot retract issued note', [...first, at(30,'cancel'), contact(100)], 'ready', accepted)
check('Park during wait suppresses touch', [...first, at(30,'park'), at(40,'resume'), contact(100), ...again], 'parked', [sent, matched])
check('Reset permits fresh ID only', [...recovery, contact(1100,2)], 'ready', [...faulted, second, match(2,'C'), tap(2)])
check('Old same-key contact after reset', [...recovery, contact(1100,1), at(1800,'tick')], 'fault', [...faulted, second, timeout])

writeFileSync(new URL('./results.csv', import.meta.url), rows.join('\n') + '\n')
console.log((rows.length - 1) + ' software scenarios passed. Wrote results.csv')
