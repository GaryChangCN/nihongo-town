import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { lessons, byLesson, allItems, byItem, stages } from '../src/core/course.ts'
import {
  begin,
  answer,
  advance,
  fresh,
  due,
  recommend,
  passed,
  path,
  log,
  today,
  validStudy,
  matches,
} from '../src/core/study.ts'
import { start, displayShelf } from '../src/core/shift.ts'
import { shelf } from '../src/core/words.ts'
import { recordAttempt } from '../src/core/progress.ts'
import { dialogue, newTrip, orderKey, turns, submitTrip, type Trips } from '../src/core/trip.ts'
import { decode } from '../src/web/platform.ts'

test('路线完整，题目 ID、选项、词卡与本地语音相符', () => {
  assert.equal(new Set(path).size, lessons.length)
  assert.equal(path.length, lessons.length)
  assert.equal(byLesson.size, lessons.length)
  assert.equal(byItem.size, allItems.length)
  for (const [stage] of stages) assert.ok(path.some((l) => l.stage === stage))
  for (const l of path) {
    if (l.shop) continue
    assert.ok(l.task && l.sample && l.items.length >= 3 && l.items.length <= 5)
    assert.equal(new Set(l.items.map((i) => i.zh)).size, l.items.length)
    assert.equal(new Set(l.items.map((i) => i.jp)).size, l.items.length)
    for (const i of l.items) if (i.parts) assert.ok(matches(i, i.parts))
  }
  for (const i of [...allItems, ...dialogue]) assert.ok(statSync('public/voice/' + i.clip).size > 500)
  assert.deepEqual(
    allItems.filter((i) => i.product).map((i) => i.product),
    shelf,
  )
})
test('中途刷新保留提示，重复提交不加分，五题独立四题达标', () => {
  const s = fresh(),
    l = recommend(s)
  assert.equal(l.id, 'hira0')
  const r = begin(s, l.id, l.items)
  r.help = true
  answer(s, l.id, true)
  assert.equal(answer(s, l.id, true), undefined)
  assert.equal(r.result, 'help')
  assert.equal(s.today, 1)
  assert.deepEqual(decode(JSON.stringify({ game: start(), study: s, muted: false })).study, s)
  advance(s, l.id)
  assert.equal(begin(s, l.id, l.items), r)
  for (let i = 1; i < 5; i++) {
    answer(s, l.id, true)
    advance(s, l.id)
  }
  assert.equal(s.best[l.id], 4)
  assert.ok(passed(s, l))
  delete s.active
  delete s.runs[l.id]
  assert.equal(recommend(s).id, 'hello')
  assert.equal(due(s, start().progress).length, 1)
  assert.ok(validStudy(s))
})
test('复习不覆盖当前课；答错或看提示后即时返回，连续同日答对不延长间隔', () => {
  const s = fresh(),
    p = start().progress,
    key = 'hello-0'
  s.active = 'meet'
  let d = 1000
  log(s, key, false, d)
  assert.equal(due(s, p, d)[0].id, key)
  begin(s, 'review', due(s, p, d))
  assert.equal(s.active, 'meet')
  for (const interval of [1, 3, 7, 14, 14]) {
    log(s, key, true, d)
    log(s, key, true, d)
    assert.equal(s.records[key].due, d + interval)
    assert.equal(due(s, p, d).length, 0)
    d += interval
    assert.equal(due(s, p, d)[0].id, key)
  }
  log(s, key, false, d)
  assert.equal(s.today, 1)
  assert.equal(s.records[key].interval, 0)
  assert.equal(today(new Date(2025, 2, 1)) - today(new Date(2025, 1, 28)), 1)
})
test('词卡和班次共用同一复习条目，复习后清除订单待练状态', () => {
  const s = fresh(),
    p = recordAttempt(start().progress, 'water', 'miss')
  assert.equal(due(s, p)[0].id, 'item-water')
  log(s, 'item-water', false)
  assert.equal(due(s, p).length, 1)
  log(s, 'item-water', true)
  assert.equal(due(s, recordAttempt(p, 'water', 'correct')).length, 0)
})
test('各课走完后存档有效，损坏的学习数据不覆盖旧金币', () => {
  const s = fresh(),
    { progress, ...game } = start()
  progress.coins = 150
  for (const l of path) {
    if (l.shop) continue
    const r = begin(s, l.id, l.items)
    while (r.pos < r.ids.length) {
      answer(s, l.id, false)
      advance(s, l.id)
    }
    assert.equal(passed(s, l), false)
  }
  const save = () => decode(JSON.stringify({ study: s, game, progress, muted: true }))
  assert.deepEqual(save().study, s)
  s.runs.hello.ids = ['hira0-1']
  assert.equal(save().study, undefined)
  assert.equal(save().game.progress.coins, 150)
})
test('货架轮换显示八种，始终能取到整班商品', () => {
  for (let i = 0; i < shelf.length; i++) {
    const g = start()
    g.line = [...shelf.slice(i), ...shelf].slice(0, 5)
    const slots = displayShelf(g)
    assert.equal(new Set(slots).size, 8)
    assert.ok(g.line.every((id) => slots.includes(id)))
  }
})
test('拼句接受自然的状语换位，拒绝错误结尾', () => {
  const i = byItem.get('day-1')!
  assert.ok(matches(i, ['学校へ', 'バスで', '行きます。']))
  assert.ok(!matches(i, ['行きます。', '学校へ', 'バスで']))
})
test('换角色购物需要不同日期、不同订单、全程无翻译才算复测通过', () => {
  const r: Trips = {}
  const play = (seed: number, d: number, help = false, wrong = false) => {
    r.current = newTrip(undefined, () => seed)
    r.current.help = help
    for (const q of turns(r.current)) {
      assert.equal(new Set(q.options).size, 3)
      assert.equal(new Set(q.choices).size, 3)
      for (const clip of [q.voice, q.model]) assert.ok(statSync('public/voice/' + clip).size > 500)
      submitTrip(r, wrong ? 1 : 0, d)
    }
    assert.ok(validStudy({ ...fresh(), trips: r }))
    submitTrip(r, 0, d)
    assert.equal(r.current.answers.length, 3)
  }
  play(0.1, 20, true)
  play(0.1, 20, false, true)
  assert.equal(r.firstDay, undefined)
  play(0.1, 20)
  assert.equal(r.firstDay, 20)
  play(0.6, 20)
  play(0.1, 21)
  assert.ok(!r.confirmed)
  play(0.85, 21)
  assert.ok(r.confirmed)
  assert.notEqual(orderKey(newTrip(r.firstOrder, () => 0.1)), r.firstOrder)
})
