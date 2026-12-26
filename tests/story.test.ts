import { test } from 'node:test'
import assert from 'node:assert/strict'
import { byItem, byLesson } from '../src/core/course.ts'
import { stops, missions } from '../src/core/journey.ts'
import { startVisit, submitVisit, forwardVisit, visit } from '../src/core/passport.ts'
import {
  startGame,
  prepareStoryRound,
  current,
  submit,
  select,
  solution,
  advanceGame,
} from '../src/core/play.ts'
import {
  chapter,
  scripts,
  nextBeat,
  pathAt,
  arrivals,
  departures,
  souvenirs,
  taskName,
  cues,
  request,
  replies,
} from '../src/core/story.ts'
import { begin, answer, advance, fresh, type Study } from '../src/core/study.ts'
import { decode } from '../src/web/platform.ts'
import { start } from '../src/core/shift.ts'

function restore(s: Study) {
  const save = decode(JSON.stringify({ game: start(), muted: false, study: s }))
  assert.ok(save.study)
  return save.study
}
function pass(s: Study, id: string) {
  const l = byLesson.get(id)!
  const run = begin(s, id, l.items)
  for (const _ of run.ids) {
    answer(s, id, true, 23)
    advance(s, id)
  }
  delete s.runs[id]
  delete s.active
}
test('12 站的任务、台词、纪念品都有对应内容，实战与课程交错覆盖', () => {
  assert.equal(new Set(souvenirs).size, 12)
  for (const [i, steps] of scripts.entries()) {
    assert.deepEqual(
      steps.filter((x) => typeof x === 'string'),
      stops[i].ids,
    )
    assert.deepEqual(
      steps.filter((x) => typeof x === 'number'),
      i === 5 ? [] : [1, 2, 3, 4, 5],
    )
    assert.ok(arrivals[i] && departures[i])
    for (const b of steps) {
      assert.ok(taskName(i, b))
      if (typeof b === 'number') assert.ok(cues[i][b - 1])
      else assert.ok(request(i, b))
    }
    const first = steps.findIndex((b) => typeof b === 'number' || b === 'shop')
    assert.ok(first >= 0 && first < steps.length - 1)
  }
  const scenarios = new Set<string>()
  for (const [id, line] of Object.entries(replies)) {
    const q = byItem.get(id)
    assert.ok(q && !q.parts && q.skill !== 'kana' && line)
    assert.ok(!scenarios.has(line))
    scenarios.add(line)
  }
})
test('从空档依次完成 147 步，每步刷新都回到正确的下一幕，结局须完整达标', () => {
  let s = fresh()
  let n = 0
  for (const [i, t] of stops.entries()) {
    for (const b of pathAt(i)) {
      assert.equal(chapter(s), i)
      assert.equal(nextBeat(s, i), b)
      n++
      if (typeof b === 'number') {
        const r = startGame(s, i)
        assert.equal(r.index, b - 1)
        prepareStoryRound(s, i, r)
        for (const k of solution(i, current(i, r))) assert.ok(select(i, r, k))
        assert.ok(submit(s, i, 23))
        advanceGame(r)
      } else if (b === 'shop') {
        s.best.shop = 3
        assert.equal(nextBeat(s, i), 'shop')
        s.best.shop = 4
      } else if (b === 'seal') {
        const r = startVisit(s, i, 23)
        r.story = true
        for (const q of missions[i][0]) {
          assert.equal(submitVisit(s, i, q.solution, 23), 'pass')
          forwardVisit(r)
        }
        delete visit(s, i)!.run
      } else pass(s, b)
      s = restore(s)
    }
    assert.deepEqual(visit(s, i)!.dates, [23], t.title)
    assert.equal(nextBeat(s, i), undefined)
  }
  assert.equal(n, 147)
  assert.equal(chapter(s), -1)
  assert.equal(s.today, 476) // 370 条课内题、55 条口令、51 步情境题。五单店员由真实班次单测覆盖。
})
test('第一站点气球后学五音，错音回到下一串，已听口令刷新不换题', () => {
  let s = fresh()
  const r = startGame(s, 0)
  for (const k of [0, 1]) select(0, r, k)
  submit(s, 0, 1)
  advanceGame(r)
  assert.equal(nextBeat(s, 0), 'hira0')
  s.best.hira0 = 3
  assert.equal(nextBeat(s, 0), 'hira0')
  s.best.hira0 = 4
  s.records['hira0-4'] = { attempts: 1, right: 0, due: 1, interval: 0 }
  assert.equal(nextBeat(s, 0), 2)
  prepareStoryRound(s, 0, r)
  assert.ok(current(0, r).target.includes(4))
  const card = current(0, r)
  s = restore(s)
  s.records = {}
  const resumed = startGame(s, 0)
  prepareStoryRound(s, 0, resumed)
  assert.equal(current(0, resumed), card)
  assert.equal(resumed.deck[2], 0)
})
test('自由练习与旧档共享成绩，课程印章不替代游戏，游戏也不替代课内学习', () => {
  const s = fresh()
  s.active = 'shop'
  s.passport = { gate: { dates: [22], tries: 1 } }
  s.best.hira0 = 5
  assert.equal(chapter(s), 0)
  assert.equal(nextBeat(s, 0), 1)
  s.arcade = { games: { 0: { best: 0, games: 1, pending: [1] } } }
  assert.equal(nextBeat(restore(s), 0), 'hello')
  pass(s, 'hello')
  assert.equal(chapter(restore(s)), 1)
  assert.deepEqual(s.passport.gate.dates, [22])
  assert.deepEqual(s.arcade.games[0].pending, [1])
})
