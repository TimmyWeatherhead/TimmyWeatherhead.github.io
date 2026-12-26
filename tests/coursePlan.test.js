import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSubject } from '../src/domain/subject.js'
import { ROOM_FOR_A_NAME, drawCoursePlan } from '../src/domain/coursePlan.js'

const subjectsOf = (counts) =>
  counts.map((courseCount, i) => createSubject({ id: `s${i}`, name: `S${i}`, courseCount }))
const TODAY = [59, 76, 32, 48, 53, 30, 43, 95]
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`)

const FRAMES = {
  'small phone': { width: 288, height: 290 },
  phone: { width: 328, height: 380 },
  'phone lying down': { width: 608, height: 180 },
  tablet: { width: 730, height: 720 },
  desktop: { width: 1180, height: 470 },
}

for (const [name, frame] of Object.entries(FRAMES)) {
  test(`${name}: each area is proportional to the number of courses`, () => {
    const plan = drawCoursePlan(subjectsOf(TODAY), frame)
    const total = TODAY.reduce((a, b) => a + b)
    for (const { subject, width, height } of plan) {
      close(width * height, subject.courseCount / total)
    }
  })

  test(`${name}: the cells fill the frame without overlapping`, () => {
    const plan = drawCoursePlan(subjectsOf(TODAY), frame)
    close(plan.reduce((sum, c) => sum + c.width * c.height, 0), 1)
    plan.forEach((a, i) => {
      assert.ok(a.left >= 0 && a.top >= 0 && a.left + a.width < 1 + 1e-9 && a.top + a.height < 1 + 1e-9)
      for (const b of plan.slice(i + 1)) {
        const apart =
          a.left + a.width <= b.left + 1e-9 || b.left + b.width <= a.left + 1e-9 ||
          a.top + a.height <= b.top + 1e-9 || b.top + b.height <= a.top + 1e-9
        assert.ok(apart, `${a.subject.id} covers ${b.subject.id}`)
      }
    })
  })

  test(`${name}: every subject of today has room for its name`, () => {
    for (const { subject, width, height } of drawCoursePlan(subjectsOf(TODAY), frame)) {
      assert.ok(width * frame.width >= ROOM_FOR_A_NAME.width, `${subject.id} is too narrow`)
      assert.ok(height * frame.height >= ROOM_FOR_A_NAME.height, `${subject.id} is too low`)
    }
  })
}

test('the largest subject comes first', () => {
  const plan = drawCoursePlan(subjectsOf(TODAY), FRAMES.desktop)
  assert.deepEqual(plan.map((c) => c.subject.courseCount), [...TODAY].sort((a, b) => b - a))
})

test('a subject without any course is left out', () => {
  assert.equal(drawCoursePlan(subjectsOf([5, 0, 2]), FRAMES.desktop).length, 2)
})

test('no course at all gives an empty plan', () => {
  assert.deepEqual(drawCoursePlan([], FRAMES.desktop), [])
})

test('one more subject still gets its place, and a long list stays quick', () => {
  assert.equal(drawCoursePlan(subjectsOf([...TODAY, 25]), FRAMES.phone).length, 9)
  const started = performance.now()
  assert.equal(drawCoursePlan(subjectsOf(Array(40).fill(10)), FRAMES.desktop).length, 40)
  assert.ok(performance.now() - started < 500)
})
