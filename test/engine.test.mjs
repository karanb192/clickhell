import test from 'node:test'
import assert from 'node:assert/strict'
import {courses} from '../site/courses.mjs'
import {encode, decode, initial, apply} from '../site/engine.mjs'

const solutions = {
  cancel: [1, 2, 1, 0, 2, 1, 1],
  cookies: [2, 0, 1, 2, 3, 1, 0, 1, 2, 3, 0],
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
test('saving while ad cookies are enabled does not advance', () => {
  const c = courses.cookies
  const s = apply(c, initial(c), 2)
  assert.deepEqual(apply(c, s, 3), {...s, errors: 1})
})
