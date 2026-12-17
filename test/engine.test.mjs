import test from 'node:test'
import assert from 'node:assert/strict'
import {courses} from '../site/courses.mjs'
import {encode, decode, initial, apply} from '../site/engine.mjs'

const solutions = {
  cancel: [1, 2, 1, 0, 2, 1, 1],
  popups: [1, 2, 0, 2, 1, 0, 1],
  checkout: [1, 0, 2, 3, 2, 1, 2]
}

for (const [id, course] of Object.entries(courses)) {
  const path = solutions[id]
  const pack = moves => encode(id, course, 0, moves.map((c,i) => [c, (i+1)*100]))
  const parse = data => decode(id, course, data)
  test(id + ' validates the full run and records mistakes', () => {
    const run = parse(pack([0, ...path]))
    assert.equal(run.errors, 1)
    assert.equal(run.marks.length, course.stages.length)
    assert.equal(run.ms, 100*(path.length+1))
    assert.equal(run.marks[0], 200)
    assert.equal(parse(pack(path)).errors, 0)
    assert.equal(apply(course, initial(course), -1), null)
  })
  test(id + ' rejects bad links, wrong courses and clocks, impossible plays and incomplete runs', () => {
    const good = pack(path)
    for (const bad of [null, '', good.repeat(151), good.replace(id, 'other'),
      good.replace('.1.0.', '.2.0.'), good.replace('.1.0.', '.1.9.'),
      pack(path.slice(1)), pack([...path,0]), pack([9,...path]), pack(Array(151).fill(0).concat(path)),
      good.replace('2s', 'zzzzz'), good.replace('5k','1'), good+'<>']) {
      assert.equal(parse(bad), null)
    }
  })
}

test('the recipe requires all six dismissals and the jammy time', () => {
  const c = courses.popups
  const s = solutions.popups.slice(0,6).reduce((state,i) => apply(c, state, i), initial(c))
  assert.equal(s.stage, 6)
  for (const wrong of [0,2]) assert.deepEqual(apply(c,s,wrong), {...s,errors:1})
  assert.equal(apply(c,s,1).stage,7)
  assert.equal(decode('popups',c,encode('cookies',c,0,solutions.popups.map((n,i) => [n,i+1]))),null)
})

test('saving while extras are selected does not advance', () => {
  const c = courses.checkout
  const s = apply(c, initial(c), 1)
  assert.deepEqual(apply(c, s, 3), {...s, errors: 1})
})

test('a replay accepts a changed label and plausible clock for the same legal choices', () => {
  const course = courses.cancel
  for (const player of [0, 1]) {
    const moves = solutions.cancel.map((choice,i) => [choice,(i+1)*(player+1)*100])
    const run = decode('cancel', course, encode('cancel',course,player,moves))
    assert.equal(run.player,player)
    assert.equal(run.ms,moves.at(-1)[1])
  }
})
