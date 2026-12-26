import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { lessons, byItem } from '../src/core/course.ts'
import { stops, mainLessons, missions, recordings, examples } from '../src/core/journey.ts'
import {
  correctText,
  visit,
  dueStops,
  scheduled,
  nextStop,
  forwardVisit,
  startVisit,
  submitVisit,
} from '../src/core/passport.ts'
import { fresh, validStudy, today, due, type Study } from '../src/core/study.ts'
import { decode } from '../src/web/platform.ts'
import { start } from '../src/core/shift.ts'
const day = today()
test('从启蒙到 A1 只走主线，所有课在 12 站各出现一次，假名和生活任务交替', () => {
  const target = lessons.filter((l) => l.stage === '启蒙' || l.stage === 'A1')
  assert.equal(new Set(stops.map((s) => s.key)).size, 12)
  assert.equal(mainLessons.length, target.length)
  assert.deepEqual(new Set(mainLessons), new Set(target))
  for (const t of stops) {
    assert.ok(t.oral && t.model && t.story && t.goal)
    assert.ok(t.ids.some((k) => k.startsWith('hira') || k.startsWith('kata')))
  }
})
test('三套任务都有听音和自主填写，题目回流到已学内容，词块足够且答案唯一', () => {
  const taught = new Set<string>()
  for (const [i, variants] of missions.entries()) {
    for (const id of stops[i].ids)
      for (const q of lessons.find((l) => l.id === id)!.items) taught.add(q.id)
    assert.equal(new Set(variants.map((v) => v.map((q) => q.solution).join())).size, 3)
    for (const set of variants) {
      assert.ok(set.some((q) => q.audio) && set.some((q) => q.tiles))
      for (const q of set) {
        assert.ok(q.task && q.cue && q.why && q.solution && byItem.has(q.item))
        assert.ok(taught.has(q.item), q.item)
        if (q.audio) assert.ok(statSync('public/voice/' + q.audio).size > 500)
        if (q.tiles) {
          let text = q.solution
          const left = q.tiles.slice()
          while (text) {
            const n = left.findIndex((t) => text.startsWith(t))
            assert.notEqual(n, -1, text)
            text = text.slice(left.splice(n, 1)[0].length)
          }
          assert.ok(left.length)
          assert.equal(correctText(q, '  ' + q.solution + '。'), true)
          assert.equal(correctText(q, q.solution + 'い'), false)
        } else {
          assert.equal(q.options.length, 3)
          assert.equal(q.options.filter((s) => correctText(q, s)).length, 1)
        }
      }
    }
  }
  for (const example of examples) assert.ok(statSync('public/voice/' + example.clip).size > 500)
  assert.equal(new Set(recordings.map((r) => r.clip)).size, recordings.length)
})
function round(s: Study, i: number, date: number, mode = 'pass') {
  const r = startVisit(s, i, date),
    qs = missions[i][r.version]
  for (const q of qs) {
    r.hint = mode === 'help'
    const result = submitVisit(s, i, mode === 'miss' ? 'wrong' : q.solution, date)
    assert.equal(result, mode)
    assert.equal(submitVisit(s, i, q.solution, date), undefined)
    assert.ok(validStudy(s))
    forwardVisit(r)
  }
  assert.equal(r.pos, qs.length)
  delete visit(s, i)!.run
  return r.version
}
test('首次通关、次日和第七天复测全程走完，提前刷题不解锁，跨章推荐正常', () => {
  const s = fresh()
  for (let i = 0; i < 12; i++) {
    assert.equal(nextStop(s), i)
    for (const id of stops[i].ids) s.best[id] = 5
    assert.equal(round(s, i, day), 0)
    assert.equal(round(s, i, day), 0)
    assert.equal(scheduled(visit(s, i)), day + 1)
  }
  assert.equal(dueStops(s, day + 1).length, 12)
  for (let i = 0; i < 12; i++) assert.equal(round(s, i, day + 1), 1)
  assert.deepEqual(dueStops(s, day + 6), [])
  for (let i = 0; i < 12; i++) assert.equal(round(s, i, day + 7), 2)
  assert.deepEqual(dueStops(s, day + 100), [])
  assert.equal(validStudy(s), true)
})
test('跟练不能获得章，隔天失误次日再测，过期复测也要跨日', () => {
  const s = fresh()
  round(s, 0, day, 'help')
  assert.equal(visit(s, 0)?.dates.length, 0)
  assert.ok(due(s, start().progress).length > 0)
  round(s, 0, day)
  round(s, 0, day + 9, 'miss')
  assert.equal(scheduled(visit(s, 0)), day + 10)
  round(s, 0, day + 10)
  assert.equal(scheduled(visit(s, 0)), day + 11)
  round(s, 0, day + 11)
  assert.deepEqual(visit(s, 0)?.dates, [day, day + 10, day + 11])
})
test('刷新后保留主线任务、提示和作答状态，正确解码旧档', () => {
  const s = fresh(),
    game = start()
  const run = startVisit(s, 7, day)
  run.hint = true
  submitVisit(s, 7, missions[7][0][0].solution, day)
  const save = decode(JSON.stringify({ study: s, game, muted: false }))
  assert.deepEqual(save.study, s)
  assert.equal(nextStop(save.study!), 7)
  assert.equal(startVisit(save.study!, 7, day).scores[0], 'help')
  run.version = 8
  assert.ok(!validStudy(s))
  assert.deepEqual(decode(JSON.stringify({ game, muted: true })), { game, muted: true })
})
