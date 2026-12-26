import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import {
  chatVoice,
  people,
  meetings,
  memories,
  tastes,
  same,
  reactions,
  moments,
} from '../src/core/neighbors.ts'
import {
  beginTalk,
  lines,
  met,
  nowSaying,
  needsTalk,
  speakBack,
  leaveTalk,
  recognize,
  memoriesOf,
  validFriends,
  sharedMoment,
} from '../src/core/friends.ts'
import {
  prepareStoryRound,
  advanceGame,
  startGame,
  select,
  solution,
  submit,
  current,
} from '../src/core/play.ts'
import { fresh, type Study } from '../src/core/study.ts'
import { start } from '../src/core/shift.ts'
import { decode } from '../src/web/platform.ts'

function reload(s: Study) {
  const result = decode(JSON.stringify({ study: s, game: start(), muted: false }))
  assert.ok(result.study)
  return result.study
}
function finish(s: Study, i: number, pick: number) {
  const r = beginTalk(s, i)
  if (r.step === 'recall') r.step = 'choose'
  assert.equal(speakBack(s, i, pick, 100), 'chosen')
  assert.equal(speakBack(s, i, 0, 100), 'finished')
  leaveTalk(s, i)
}
test('12 站各有两种喜好和两种改口接话，台词有独立本地音频', () => {
  assert.equal(meetings.length, 12)
  assert.equal(new Set(chatVoice.map((l) => l.clip)).size, chatVoice.length)
  for (const l of chatVoice) {
    assert.ok(l.jp && l.zh && l.latin && l.spoken && existsSync('public/voice/' + l.clip), l.jp)
  }
  for (const [i, m] of meetings.entries()) {
    assert.ok(moments[i] && m.goal && m.scene && m.tip)
    assert.equal(reactions[i].length, 2)
    assert.equal(new Set(m.responses.map((l) => l.jp)).size, 3)
    for (const pick of [0, 1]) {
      const s = fresh(),
        r = beginTalk(s, i)
      assert.equal(nowSaying(i, r), m.ask)
      assert.equal(recognize(i, r, tastes[m.who][pick].spoken), pick)
      speakBack(s, i, pick, 20)
      assert.equal(nowSaying(i, r), m.answer[pick])
      for (const j of [1, 2]) {
        assert.equal(recognize(i, r, m.responses[j].jp), j)
        assert.equal(speakBack(s, i, j, 20), 'retry')
        assert.equal(met(s, i), undefined)
        assert.equal(reload(s).friends!.runs[i].wrong, j)
      }
      assert.equal(speakBack(s, i, 0, 20), 'finished')
      assert.equal(nowSaying(i, r), m.end)
      assert.equal(met(s, i)?.practice, true)
      assert.equal(speakBack(s, i, 0, 20), undefined)
      assert.equal(met(reload(s), i)?.times, 1)
    }
  }
})
test('跨站记忆按居民分开。重访能保持或改变选择，每次提交只记一次', () => {
  let s = fresh()
  for (const [i, m] of meetings.entries()) {
    const last = memoriesOf(s, m.who)[0]
    assert.ok(needsTalk(s, i))
    const r = beginTalk(s, i)
    assert.equal(r.prior, last)
    if (last) {
      assert.equal(nowSaying(i, r), memories[m.who][last.pick])
      r.step = 'choose'
      assert.equal(lines(i, r)[last.pick], same[m.who])
    }
    finish(s, i, i % 2)
    s = reload(s)
    assert.ok(!needsTalk(s, i))
    assert.equal(memoriesOf(s, m.who)[0].pick, i % 2)
  }
  for (const [j] of people.entries()) assert.equal(memoriesOf(s, j).length, 3)
  finish(s, 0, 1)
  const r = beginTalk(s, 5)
  assert.equal(nowSaying(5, r), memories[0][1])
  assert.equal(met(s, 0)?.times, 2)
  assert.equal(s.friends?.history.length, 12)
  assert.ok(!needsTalk(s, 5), '手帐内的重温不阻塞原主线')
})
test('可以输入常用简短回复、假名和标点，未匹配的内容不保留', () => {
  const s = fresh(),
    r = beginTalk(s, 0)
  assert.equal(recognize(0, r, ' 紅茶お願いします！'), 0)
  assert.equal(recognize(0, r, 'ミズヲクダサイ'), 1)
  speakBack(s, 0, 0, 50)
  assert.equal(recognize(0, r, 'ありがとう！'), 0)
  assert.equal(recognize(0, r, '明天早上去散步'), -1)
  assert.ok(!JSON.stringify(s).includes('散步'))
  assert.equal(recognize(0, r, 'ただいま'), 2)
})
test('未完成的相遇能恢复，损坏的居民数据不会冲掉旧成绩', () => {
  let s = fresh()
  s.best.shop = 4
  s = reload(s)
  assert.ok(!s.friends)
  finish(s, 0, 1)
  const t = beginTalk(s, 8)
  t.step = 'choose'
  speakBack(s, 8, 0, 20)
  s = reload(s)
  assert.deepEqual(beginTalk(s, 8), t)
  assert.ok(validFriends(s.friends!))
  s.friends!.runs[8].order = [0, 1, 1]
  const repaired = reload(s)
  assert.equal(repaired.friends, undefined)
  assert.equal(repaired.best.shop, 4)
})
test('小麦只提起已实际发生的游戏，第一次放飞就能触发', () => {
  const s = fresh()
  finish(s, 0, 1)
  assert.equal(sharedMoment(s, 0), undefined)
  const r = startGame(s, 0)
  for (const k of solution(0, current(0, r))) select(0, r, k)
  submit(s, 0, 1)
  assert.equal(sharedMoment(reload(s), 0), moments[0])
  finish(s, 5, 1)
  assert.equal(sharedMoment(s, 5), undefined)
  s.best.shop = 2
  assert.equal(sharedMoment(s, 5), moments[5])
})
test('早餐、店内饮料和会场左灯笼遵守约定，保留第一轮跟练的复现和已开始的订单', () => {
  for (const i of [3, 8, 11])
    for (const pick of [0, 1]) {
      const s = fresh()
      finish(s, i, pick)
      const r = startGame(s, i, () => 0.5)
      prepareStoryRound(s, i, r)
      for (const k of solution(i, current(i, r))) select(i, r, k)
      assert.equal(submit(s, i, 1), 'guide')
      advanceGame(r)
      prepareStoryRound(s, i, r)
      const q = current(i, r)
      assert.equal(q.target[0], pick + Number(i === 8))
      if (i === 8) assert.equal(q.target.at(-1), 3)
      assert.equal(r.deck[2], r.deck[0])
      finish(s, i, 1 - pick)
      prepareStoryRound(s, i, r)
      assert.equal(q, current(i, r))
      assert.deepEqual(reload(s).arcade?.games[i].run, r)
    }
})
