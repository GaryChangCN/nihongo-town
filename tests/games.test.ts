import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { arcadeVoice, packs } from '../src/core/arcade.ts'
import { gloss, glossaryVoice } from '../src/core/gloss.ts'
import { byItem } from '../src/core/course.ts'
import { fresh, type Study } from '../src/core/study.ts'
import { start } from '../src/core/shift.ts'
import { decode } from '../src/web/platform.ts'
import {
  activeGames,
  current,
  labels,
  solution,
  guide,
  isRight,
  rollback,
  stars,
  pendingGames,
  select,
  submit,
  startGame,
  advanceGame,
  validArcade,
  type GameRun,
} from '../src/core/play.ts'
const restore = (study: Study) => decode(JSON.stringify({ study, game: start(), muted: false })).study!
function input(i: number, r: GameRun, steps: number[]) {
  for (const k of steps) assert.ok(select(i, r, k), current(i, r).clip + ' 输入 ' + k)
}
function solve(i: number, r: GameRun) {
  input(i, r, solution(i, current(i, r)))
  assert.ok(isRight(i, r), current(i, r).clip)
}
test('各站口令、复习项目和分段点读都能离线使用', () => {
  assert.equal(activeGames.length, 11)
  assert.equal(arcadeVoice.length, 148)
  const voice = [...arcadeVoice, ...glossaryVoice]
  assert.equal(new Set(voice.map((q) => q.clip)).size, voice.length)
  for (const q of voice) {
    assert.ok(q.jp && q.zh && q.spoken)
    assert.ok(statSync('public/voice/' + q.clip).size > 300, q.clip)
  }
  for (const i of activeGames) {
    const r = startGame(fresh(), i)
    for (const [id, q] of packs[i].entries()) {
      r.deck[0] = id
      assert.ok(byItem.has(q.word), q.word)
      assert.ok(gloss(i, r).length, q.jp)
      for (const term of gloss(i, r))
        assert.ok(statSync('public/voice/' + term.clip).size > 300, term.clip)
    }
  }
})
test('全部口令手动可解，逐步高亮也能到达同一目标', () => {
  for (const i of activeGames)
    for (const id of packs[i].keys()) {
      const s = fresh(),
        r = startGame(s, i)
      r.deck[0] = id
      solve(i, r)
      rollback(r, true)
      for (let n = 0; n < 32 && guide(i, r) !== '确认'; n++) {
        const step = labels[i].indexOf(guide(i, r))
        assert.notEqual(step, -1, current(i, r).clip)
        input(i, r, [step])
      }
      assert.equal(guide(i, r), '确认')
      assert.equal(submit(s, i, 1), 'guide')
      assert.equal(submit(s, i, 1), undefined)
      assert.deepEqual(s.records, {})
      assert.equal(s.today, 1)
    }
})
test('每站从带练到满星，保存后不会丢局或重复计分，游戏不替代课程达标', () => {
  let s = fresh()
  for (const i of activeGames) {
    for (let game = 0; game < 2; game++) {
      for (let round = 0; round < 5; round++) {
        const r = startGame(s, i)
        assert.equal(r.index, round)
        assert.equal(r.hint, !game && !round)
        solve(i, r)
        assert.equal(submit(s, i, 7), r.hint ? 'guide' : 'star')
        s = restore(s)
        const prev = startGame(s, i)
        assert.equal(prev.phase, 'solved')
        advanceGame(prev)
        assert.ok(validArcade(s.arcade!))
        if (round === 4) {
          assert.equal(prev.phase, 'done')
          assert.equal(stars(prev), 4 + game)
          assert.equal(s.arcade!.games[i].best, 4 + game)
        }
      }
    }
  }
  assert.equal(s.today, 110)
  assert.deepEqual(s.best, {})
  assert.deepEqual(pendingGames(s), [])
})
test('听错第二个音会记录该音，刷新可改，隔轮复现，独立通过解除待练', () => {
  let s = fresh(),
    r = startGame(s, 0)
  solve(0, r)
  submit(s, 0, 10)
  advanceGame(r)
  input(0, r, [3, 4])
  submit(s, 0, 10)
  assert.equal(s.records['hira0-2'].due, 10)
  assert.equal(s.records['hira0-3'], undefined)
  s = restore(s)
  r = startGame(s, 0)
  assert.equal(r.phase, 'wrong')
  rollback(r)
  input(0, r, [2])
  assert.equal(submit(s, 0, 11), 'fix')
  assert.deepEqual(r.deck.slice(0, 4), [0, 1, 0, 1])
  for (let j = 0; j < 2; j++) {
    advanceGame(r)
    solve(0, r)
    assert.equal(submit(s, 0, 11), 'star')
  }
  assert.deepEqual(pendingGames(s), [])
})
test('错误口令跨局重现，最后一题改对后不能变成独立成绩', () => {
  const s = fresh(),
    r = startGame(s, 8)
  for (let j = 0; j < 4; j++) {
    solve(8, r)
    submit(s, 8, 9)
    advanceGame(r)
  }
  const q = current(8, r)
  input(8, r, [q.target.at(-1) === 3 ? 4 : 3])
  submit(s, 8, 9)
  input(8, r, solution(8, q))
  assert.equal(submit(s, 8, 9), 'fix')
  advanceGame(r)
  const next = startGame(restore(s), 8)
  assert.equal(current(8, next), q)
  assert.equal(next.hint, false)
})
test('转向不能出界，零钱允许不同组合，灯笼能重新上色，明信片可改月份', () => {
  const s = fresh()
  let r = startGame(s, 7)
  input(7, r, [1])
  assert.equal(select(7, r, 1), false)
  r = startGame(s, 6)
  input(6, r, [0, 0, 1, 1])
  assert.ok(isRight(6, r))
  r = startGame(s, 11)
  assert.equal(select(11, r, 3), false)
  input(11, r, [2, 3, 4, 0, 3, 1, 5])
  assert.ok(isRight(11, r))
  r = startGame(s, 10)
  input(10, r, [1, 4, 6, 0])
  assert.ok(isRight(10, r))
})
test('损坏的游戏局单独隔离，旧课成绩与旧档保留', () => {
  const s = fresh()
  s.best.shop = 4
  assert.deepEqual(restore(s), s)
  startGame(s, 9).deck[0] = 1000
  const old = restore(s)
  assert.equal(old.arcade, undefined)
  assert.equal(old.best.shop, 4)
})
