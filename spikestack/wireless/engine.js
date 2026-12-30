'use strict'
// Integer bit-time service. An erasure consumes wire time. A full FIFO does not.
const radio = (() => {
  const names = ['events', 'counts', 'latent']
  function outcomes(row, config, plan) {
    const {rate, slots, loss} = config
    if (!Number.isInteger(rate) || rate < 1 || rate > 1000 ||
        !Number.isInteger(slots) || slots < 1 || slots > 8 ||
        !Number.isInteger(loss) || loss < 0 || loss > 100) throw Error('Invalid capacity or queue')
    const busy = []
    return row.sizes.map((size, i) => {
      const mode = plan[i]
      const bytes = mode === 'events' ? size : mode === 'counts' ? 30 : 16
      const start = i * 15 * rate
      while (busy.length && busy[0] <= start) busy.shift()
      if (busy.length >= slots) return {mode, bytes, state:'full', ms:null}
      const stop = (busy.length ? busy[busy.length - 1] : start) + bytes * 8
      busy.push(stop)
      const ticks = stop - start
      const state = ticks > row.deadline * rate ? 'late' : row.erasure_pct[i] < loss ? 'lost' : 'ok'
      return {mode, bytes, state, ms:ticks / rate}
    })
  }
  // Three shadow queues. Exclude bins that could still be awaiting feedback.
  function adapt(streams) {
    let mode = 'events'
    return streams.events.map((_, i) => {
      if (i && i % 48 === 0) {
        mode = names.find(k => streams[k].slice(i-48,i-3)
          .filter(x => x.state === 'ok').length >= 41) || 'latent'
      }
      return mode
    })
  }
  function score(row, frames) {
    const totals = {ok:0, lost:0, late:0, full:0}
    const target = row.target
    const center = [0,1].map(d => target.reduce((s,v) => s + v[d],0)/target.length)
    const estimates = target.map(() => row.bias.slice())
    let bytes = 0, sse = 0, sst = 0
    const delays = []
    frames.forEach((f,i) => {
      totals[f.state]++
      bytes += f.bytes
      if (f.ms !== null) delays.push(f.ms)
      if (f.state === 'ok') {
        const v = (f.mode === 'latent' ? row.latent : row.vector)[i]
        const p = estimates[Math.floor(i/row.bins)]
        p[0] += v[0]
        p[1] += v[1]
      }
    })
    estimates.forEach((p,i) => {
      for (let d=0; d<2; d++) {
        sse += (p[d] - target[i][d]) ** 2
        sst += (target[i][d] - center[d]) ** 2
      }
    })
    delays.sort((a,b)=>a-b)
    return { ...totals, delivered:totals.ok/frames.length, rate:bytes*8/(frames.length*15),
      p95_ms:delays[Math.ceil(delays.length*.95)-1], r2:1-sse/sst }
  }
  function compare(row, config) {
    const streams = {}
    for (const key of names)
      streams[key] = outcomes(row, config, row.sizes.map(()=>key))
    streams.auto = outcomes(row, config, adapt(streams))
    const scores = {}
    for (const key of [...names,'auto']) scores[key] = score(row, streams[key])
    return {streams, scores}
  }
  return {compare}
})()
if (typeof module !== 'undefined') module.exports = radio
