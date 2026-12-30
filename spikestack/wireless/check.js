'use strict'
const {compare} = require('./engine')
const assert = require('node:assert/strict')
const fixture = require('./fixture.json')
const reference = require('./results.json').viewer_control
const options = {rate:32,slots:3,loss:5}
const {streams,scores} = compare(fixture, options)
for (const [name,expected] of Object.entries(reference))
  for (const [k,value] of Object.entries(expected))
    assert.ok(Math.abs(scores[name][k]-value)<1e-10, name + ' ' + k)
assert.equal(streams.auto[0].mode, 'events')
assert.equal(streams.auto[48].mode, 'counts')
assert.deepEqual(streams, compare({...fixture,target:fixture.target.slice().reverse()},options).streams)
const change = {...fixture, sizes:fixture.sizes.map((v,i)=>i<45?v:400)}
assert.deepEqual(streams.auto.slice(0,96).map(x=>x.mode), compare(change, options).streams.auto.slice(0,96).map(x=>x.mode))
for (const rate of [8,16,24,32,64,1000]) for (const slots of [1,3,8]) for (const loss of [0,5,100]) {
  const all = compare(fixture,{rate,loss,slots})
  for (const q of Object.values(all.scores)) {
    assert.equal(q.ok+q.late+q.lost+q.full,384)
    if (loss===100) assert.equal(q.ok,0)
    if (rate===1000 && !loss) assert.equal(q.ok,384)
  }
  if (rate===16 && !loss) assert.equal(all.scores.counts.ok,384)
}
for (const rate of [0,1.5,Infinity]) assert.throws(()=>compare(fixture,{...options,rate}))
console.log('Python cross-check, feedback lag, target isolation and 54 link settings passed')
console.log(scores.auto)
