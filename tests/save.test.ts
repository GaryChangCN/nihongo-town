import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { start } from '../src/core/shift.ts'
import { fresh, today, log, due } from '../src/core/study.ts'
import { scripts, chapter } from '../src/core/story.ts'
import { people, meetings } from '../src/core/neighbors.ts'
import { stops, missions, mainLessons } from '../src/core/journey.ts'
import { packs } from '../src/core/arcade.ts'
import { byLesson } from '../src/core/course.ts'
import { beginTalk, speakBack, leaveTalk, practiceTalks } from '../src/core/friends.ts'
import { qualified } from '../src/core/passport.ts'
import { startGame } from '../src/core/play.ts'
import { vault, pack, unpack } from '../src/core/save.ts'
const old = JSON.parse(readFileSync(new URL('./legacy08.json', import.meta.url), 'utf8'))
test('首发对照表锁定旧索引、题号、对话与考点，重排必须先提供迁移', () => {
  for (const [id, items] of Object.entries(old.courses))
    assert.deepEqual(Object.fromEntries(byLesson.get(id)!.items.map((x) => [x.id, x.jp])), items)
  assert.deepEqual(
    stops.map(({ key }, i) => ({
      key,
      beats: scripts[i],
      cards: packs[i].map((q) => [q.clip, q.jp, q.target]),
      meeting: [
        people[meetings[i].who].jp,
        meetings[i].ask.clip,
        ...meetings[i].answer.map((x) => x.clip),
      ],
      checks: missions[i].map((v) => v.map((t) => [t.item, t.solution])),
    })),
    old.stations,
  )
})
const data = () => ({ game: start(), muted: false, study: fresh() })
const key = 'nihongo-town:v2',
  legacy = 'nihongo-town:v1'
function memory() {
  const db = new Map<string, string>()
  return {
    db,
    get: (k: string) => db.get(k) ?? null,
    set: (k: string, v: string) => {
      db.set(k, v)
    },
  }
}
test('0.8 半途档升级一次，0.8 再写不污染主档，失效单题单独归档', () => {
  const store = memory(),
    d = data(),
    s = d.study
  s.best = { retired: 3, hira7: 3 }
  log(s, 'hello-1', false)
  log(s, 'gone', true)
  log(s, 'invite-0', false)
  beginTalk(s, 0)
  speakBack(s, 0, 1, today())
  startGame(s, 0)
  startGame(s, 1).deck[1] = 200
  const { progress, ...game } = d.game
  const raw = JSON.stringify({ ...d, game, progress })
  store.set(legacy, raw)
  const a = vault(store).read().study!
  assert.equal(store.get(legacy), raw)
  assert.equal(a.archived?.length, 3)
  assert.equal(a.friends?.runs[0].pick, 1)
  assert.ok(a.arcade?.games[0].run)
  assert.equal(a.arcade?.games[1].run, undefined)
  assert.deepEqual(
    due(a, progress).map((i) => i.id),
    ['hello-1'],
  )
  assert.ok(a.records['invite-0'])
  assert.deepEqual(a.awards?.courses.hira7, { score: 3, total: 3 })
  store.set(legacy, JSON.stringify(data()))
  const b = vault(store).read()
  assert.deepEqual(JSON.parse(pack(b)), JSON.parse(pack({ ...d, study: a })))
})
test('通关与历史分母独立于后续加题，重启不重发，坏单站不拖垮其他站', () => {
  const d = data(),
    s = d.study
  for (const l of mainLessons) s.best[l.id] = l.items.length || 5
  for (const [i, t] of stops.entries()) {
    ;(s.passport ??= {})[t.key] = { tries: 1, dates: [today()] }
    if (i !== 5) {
      startGame(s, i)
      s.arcade!.games[i].games++
    }
  }
  const raw = pack(d)
  const next = JSON.parse(raw)
  next.study.passport.gate.run = { version: -1 }
  next.study.awards.courses.hira7 = { score: 3, total: 3 }
  const a = unpack(JSON.stringify(next)).study!
  const l = byLesson.get('hira7')!
  l.items.push(l.items[0], l.items[1])
  try {
    assert.equal(qualified(a, l.id), true)
    assert.equal(chapter(a), -1)
  } finally {
    l.items.splice(-2)
  }
  assert.equal(a.passport?.gate.dates.length, 1)
  assert.equal(unpack(pack({ ...d, study: a })).study?.awards?.stations.length, 12)
})
test('识别未来格式只读，写入失败和双开冲突保留原始数据', () => {
  const store = memory(),
    unknown = JSON.stringify({ ...data(), schema: 3 })
  store.set(key, unknown)
  const app = vault(store)
  assert.throws(() => app.read())
  assert.equal(app.write(data()), false)
  assert.throws(() => app.restore(pack(data()), data()))
  assert.equal(store.get(key), unknown)
  const original = pack(data())
  store.set(key, original)
  const b = vault(store),
    c = vault(store),
    d = b.read()
  c.read()
  d.muted = true
  const full = vault({
    ...store,
    set: () => {
      throw Error('quota')
    },
  })
  full.read()
  assert.equal(full.write(d), false)
  assert.equal(store.get(key), original)
  assert.ok(b.write(d))
  assert.equal(c.write(data()), false)
  assert.equal(store.get(key), pack(d))
  assert.equal(b.snapshot('previous'), original)
})
test('恢复后可以再撤销，损坏的原档允许经确认恢复', () => {
  const store = memory(),
    app = vault(store),
    d = app.read()
  const alt = data()
  alt.game.progress.coins = 30
  app.restore(pack(alt), d)
  assert.equal(app.read().game.progress.coins, 30)
  assert.equal(app.snapshot('undo'), pack(d))
  store.set(key, '{')
  assert.throws(() => app.read())
  assert.ok(!app.write(d))
  app.restore(pack(alt), d)
  assert.equal(app.read().game.progress.coins, 30)
})
test('跟练后立即再聊，次日独立回应后移出队列', () => {
  const s = fresh(),
    day = today()
  for (const [i, d] of [day, day, day + 1].entries()) {
    const r = beginTalk(s, 0)
    r.step = 'choose'
    speakBack(s, 0, 0, d)
    if (!i) speakBack(s, 0, 1, d)
    speakBack(s, 0, 0, d)
    leaveTalk(s, 0)
    assert.deepEqual(practiceTalks(s, d), i === 0 ? [0] : [])
    assert.deepEqual(practiceTalks(s, d + 1), i === 2 ? [] : [0])
  }
})
test('0.8 首次升级也按旧题数发奖，坏商品卡不影响金币和课程', () => {
  const d = data(),
    l = byLesson.get('hira7')!
  d.game.progress.coins = 45
  d.game.progress.cards.tea = { level: 99, misses: 0, seen: 2, due: true }
  d.study.best.hira7 = 3
  l.items.push(l.items[1], l.items[2])
  try {
    const save = unpack(JSON.stringify(d))
    assert.equal(save.game.progress.coins, 45)
    assert.equal(save.game.progress.cards.tea, undefined)
    assert.deepEqual(save.study?.awards?.courses.hira7, { score: 3, total: 3 })
    assert.equal(qualified(save.study!, l.id), true)
  } finally {
    l.items.splice(-2)
  }
})

test('只有居民需要复习时，摘要仅显示对话数', async () => {
  const { reviewSummary } = await import('../src/core/reviews.ts')
  const s = fresh()
  assert.equal(reviewSummary(s, 0), '')
  beginTalk(s, 0)
  speakBack(s, 0, 1, today())
  speakBack(s, 0, 2, today())
  speakBack(s, 0, 0, today())
  assert.equal(reviewSummary(s, 0), '1 段对话')
})
