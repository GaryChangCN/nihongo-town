import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { start, move, streak, length, type Shift } from '../src/core/shift.ts'
import { phrase, shelf, maxItems, fragments, type Id } from '../src/core/words.ts'
import { decode } from '../src/web/platform.ts'

const fixed = () => 0
const add = (g: Shift, id: Id) => move(g, { type: 'add', id })
const deliver = (g: Shift) => move(g, { type: 'deliver' })
const next = (g: Shift) => move(g, { type: 'next' }, fixed)
function answer(g: Shift) {
  for (let i = 0; i < g.qty; i++) g = add(g, g.line[0])
  return deliver(g)
}
function roundtrip(g: Shift) {
  const save = { game: g, muted: true }
  const restored = decode(JSON.stringify(save))
  assert.deepEqual(restored, save)
  return restored.game
}
test('首单、空交付、容量、按位置移除', () => {
  const g = start()
  assert.equal(g.line[0], 'rice')
  assert.equal(g.qty, 1)
  assert.equal(deliver(g), g)
  const full = add(add(add(g, 'milk'), 'tea'), 'rice')
  assert.equal(add(full, 'milk'), full)
  assert.deepEqual(move(full, { type: 'remove', index: 1 }).basket, ['milk', 'rice'])
  assert.deepEqual(g.basket, [])
})
test('错品、错数量只扣一次，保留购物篮，隔一单复习', () => {
  let g = roundtrip(deliver(add(start(), 'apple')))
  assert.equal(g.phase, 'wrong')
  assert.deepEqual(g.basket, ['apple'])
  assert.equal(deliver(g), g)
  g = move(g, { type: 'remove', index: 0 })
  g = deliver(add(add(g, 'rice'), 'rice'))
  assert.equal(g.phase, 'wrong')
  assert.equal(g.progress.cards.rice?.misses, 1)
  g = deliver(move(g, { type: 'remove', index: 0 }))
  assert.equal(g.reward, 5)
  assert.equal(g.progress.cards.rice?.due, true)
  assert.equal(deliver(g), g)
  g = next(roundtrip(g))
  assert.notEqual(g.line[0], 'rice')
  assert.equal(g.qty, 2)
  g = next(answer(g))
  assert.equal(g.line[0], 'rice')
  assert.equal(g.qty, 3)
  g = answer(g)
  assert.deepEqual(g.progress.cards.rice, { level: 1, seen: 2, misses: 1, due: false })
})
test('末单错词带到下一班，结算与重玩不可重复领金币', () => {
  let g = start()
  for (let i = 1; i < length; i++) g = next(answer(g))
  const id = g.line[0]
  g = deliver(add(g, id === 'tea' ? 'rice' : 'tea'))
  g = answer(move(g, { type: 'remove', index: 0 }))
  assert.equal(g.progress.shifts, 1)
  g = roundtrip(next(g))
  assert.equal(g.phase, 'done')
  assert.equal(next(g), g)
  assert.equal(deliver(g), g)
  g = move(g, { type: 'restart' })
  assert.equal(g.progress.coins, 45)
  assert.equal(g.earned, 0)
  assert.equal(g.line[0], id)
})
test('任意同数量的混装不能通过', () => {
  const g = next(answer(start()))
  assert.equal(deliver(add(add(g, g.line[0]), 'rice')).phase, 'wrong')
})
test('连续 100 班全对，所有词覆盖，熟练度封顶，每次进度都可恢复', () => {
  let g = start(undefined, fixed)
  for (let i = 0; i < 100; i++) {
    for (let j = 0; j < length; j++) g = roundtrip(next(answer(g)))
    assert.equal(g.phase, 'done')
    g = move(g, { type: 'restart' }, fixed)
  }
  assert.equal(g.progress.shifts, 100)
  assert.equal(g.progress.coins, 5000)
  for (const id of shelf) assert.equal(g.progress.cards[id]?.level, 3)
})
test('拒绝异常存档和无效商品', () => {
  for (const game of [
    null,
    {},
    { ...start(), qty: 0 },
    { ...start(), basket: ['fake'] },
    { ...start(), line: [] },
  ]) {
    assert.throws(() => decode(JSON.stringify({ game, muted: false })))
  }
})
test('每个订单都有本地音频，量词读法与中文单位对应', () => {
  const clips = new Set()
  for (const id of shelf)
    for (let n = 1; n <= maxItems; n++) {
      const q = phrase(id, n)
      clips.add(q.clip)
      assert.ok(statSync('public/voice/' + q.clip).size > 8000)
      assert.ok(q.spoken.includes(q.reading))
    }
  assert.equal(clips.size, shelf.length * maxItems)
  assert.equal(phrase('tea', 2).translation, '请给我两瓶茶。')
  assert.equal(phrase('coffee', 3).reading, 'さんぼん')
  assert.equal(phrase('rice', 2).reading, 'ふたつ')
})

test('新手首班先带做，再换数量回忆，独立连对才加星', () => {
  let g = answer(start())
  assert.equal(g.receipts[0].result, 'assisted')
  assert.equal(g.progress.cards.rice?.level, 0)
  assert.equal(streak(g), 0)
  g = answer(next(g))
  assert.equal(streak(g), 1)
  g = answer(next(g))
  assert.equal(streak(g), 2)
  assert.equal(g.progress.cards.rice?.level, 1)
  g = next(answer(next(g)))
  assert.equal(g.line[0], 'apple')
  assert.equal(g.qty, 1)
})
test('查词、量词、手册或翻译均保留金币，不凭提示升级，刷新不能取消跟练', () => {
  for (const kind of ['word', 'quantity', 'book', 'translation'] as const) {
    const g = answer(roundtrip(move(next(answer(start())), { type: 'help', kind })))
    assert.equal(g.earned, 20)
    assert.equal(streak(g), 0)
    assert.equal(g.progress.cards.apple?.level, 0)
    assert.ok(g.progress.cards.apple?.due)
  }
})
function finish() {
  let g = start()
  for (let i = 0; i < length; i++) g = next(answer(g))
  return roundtrip(g)
}
test('加赛仅考本班出现的词，选项不重复，文字辅助和印章跨刷新保留', () => {
  let g = finish()
  const { target, options } = g.challenge!
  assert.ok(g.receipts.some((r) => r.id === target))
  assert.equal(new Set(options).size, 3)
  assert.ok(options.includes(target))
  g = roundtrip(move(g, { type: 'showText' }))
  assert.equal(g.challenge?.text, true)
  g = roundtrip(move(g, { type: 'choose', id: target }))
  assert.deepEqual(g.progress.stamps, [target])
  assert.equal(g.progress.coins, 50)
  assert.equal(move(g, { type: 'choose', id: target }), g)
  assert.deepEqual(move(g, { type: 'restart' }).progress.stamps, [target])
})
test('加赛选错不扣金币，不得补选，下班再练', () => {
  let g = finish()
  const { target, options } = g.challenge!
  g = roundtrip(move(g, { type: 'choose', id: options.find((id) => id !== target)! }))
  assert.equal(g.progress.cards[target]?.due, true)
  assert.equal(g.progress.coins, 50)
  assert.equal(move(g, { type: 'choose', id: target }), g)
  assert.equal(move(g, { type: 'restart' }).line[0], target)
})
test('旧版中途存档恢复原订单、篮子和进度，不追认独立答对', () => {
  const g = add(next(answer(start())), 'apple')
  const raw = JSON.stringify({ game: { ...g, receipts: undefined }, muted: false })
  const restored = decode(raw).game
  assert.deepEqual(restored, { ...g, receipts: [] })
  assert.equal(deliver(add(restored, 'apple')).phase, 'correct')
})
test('全部分词语音可用，包含商品、量词、礼貌请求', () => {
  assert.equal(new Set(fragments.map((f) => f.clip)).size, shelf.length + 7)
  for (const { clip } of fragments) assert.ok(statSync('public/voice/' + clip).size > 2000)
})
test('整班翻译也至少遇到三个词，同一词最多两次且变换数量', () => {
  let g = start({ shifts: 3, coins: 0, cards: {} }, fixed)
  for (let n = 0; n < length; n++) g = next(answer(move(g, { type: 'help', kind: 'translation' })))
  const ids = new Set(g.receipts.map((r) => r.id))
  assert.ok(ids.size >= 3)
  assert.equal(g.earned, 50)
  for (const id of ids) {
    const items = g.receipts.filter((r) => r.id === id)
    assert.ok(items.length <= 2)
    assert.equal(new Set(items.map((r) => r.qty)).size, items.length)
    assert.equal(g.progress.cards[id]?.level, 0)
  }
})
