import test from 'node:test'
import assert from 'node:assert/strict'
import { eras, webGrid } from '../src/eras/eras'
import { nearest } from '../src/engine/SpringAndIntentEngine'
test('every target is selectable across five eras and WebGrid', () => {
  for (const era of [...eras, webGrid])
    for (const width of [330, 900]) {
      const layout = era.layout(width, 380, 5)
      layout.forEach((target, i) => assert.ok(era.onIntent(nearest(target, layout), i)))
    }
})
