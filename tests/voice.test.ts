import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { voicePlayer } from '../src/web/voicePlayer.ts'
import { letterAt, readingFor, rows } from '../src/core/reading.ts'
import { byLesson } from '../src/core/course.ts'
import { packs } from '../src/core/arcade.ts'

function player() {
  const log: string[] = []
  const track: Parameters<typeof voicePlayer>[0] = {
    currentTime: 0,
    src: '',
    onended: null,
    onerror: null,
    defaultPlaybackRate: 1,
    playbackRate: 1,
    play() {
      log.push(this.src)
      return Promise.resolve()
    },
    pause() {},
  }
  const end = () => {
    assert.ok(track.onended)
    Reflect.apply(track.onended, track, [new Event('ended')])
  }
  return { ...voicePlayer(track, (f) => f), log, track, end }
}
test('两套假名共用整行和单字示范，高亮跟随当前播放时间', () => {
  assert.equal(rows.length, 15)
  for (const [i, row] of rows.entries()) {
    const hira = byLesson.get('hira' + i)!.items,
      kata = byLesson.get('kata' + i)!.items
    assert.equal(readingFor('kata' + i), row)
    assert.equal(readingFor('hira' + i), row)
    assert.equal(hira.map((k) => k.spoken).join(''), row.spoken)
    assert.ok(statSync('public/voice/' + row.clip).size > 7000)
    for (const [j, k] of hira.entries()) {
      assert.equal(k.spoken, kata[j].spoken)
      assert.deepEqual(
        readFileSync('public/voice/' + k.clip),
        readFileSync('public/voice/' + kata[j].clip),
      )
      assert.equal(letterAt(row, row.offset + (j + 0.5) * row.beat), j)
    }
    assert.equal(letterAt(row, 0), 0)
    assert.equal(letterAt(row, 10), hira.length - 1)
  }
  assert.equal(readingFor('hello'), undefined)
})
test('气球按实际目标连读，逐音之间不再放逗号', () => {
  for (const q of packs[0]) {
    assert.equal(q.spoken, q.target.map((k) => 'あいうえお'[k]).join(''))
  }
})
test('读题中点气球或密码键，示范完整播放且不积压按键音', async () => {
  for (const [guide, tap] of [
    ['play-0-1.mp3', 'hira0-2.mp3'],
    ['play-1-0.mp3', 'digits-1.mp3'],
  ]) {
    const p = player()
    let ended = 0
    const playing = p.speak(guide, 0.72, () => ended++)
    await p.speak(tap)
    assert.deepEqual(p.log, [guide])
    assert.equal(p.track.playbackRate, 0.72)
    p.end()
    await playing
    assert.equal(ended, 1)
    assert.deepEqual(p.log, [guide])
  }
})
test('连点整行的五张卡片逐个读完，切场后不会续播旧队列', async () => {
  const p = player()
  const sequence = ['row-0.mp3', ...byLesson.get('hira0')!.items.map((k) => k.clip)]
  const playing = sequence.map((f) => p.speak(f))
  for (let i = 0; i < sequence.length; i++) {
    assert.deepEqual(p.log, sequence.slice(0, i + 1))
    p.end()
  }
  await Promise.all(playing)
  const old = [p.speak(sequence[1]), p.speak(sequence[2])]
  p.stop()
  await Promise.all(old)
  assert.equal(p.track.onended, null)
  assert.equal(p.log.at(-1), sequence[1])
})
test('切换对话或离开后取消旧接话，重听可以正常接下一句', async () => {
  const p = player()
  let n = 0
  const action = () => n++
  const first = p.speak('talk-ask0.mp3', 1, action)
  const second = p.speak('talk-ask0.mp3', 0.76, action)
  p.end()
  await Promise.all([first, second])
  assert.equal(n, 1)
  const third = p.speak('talk-thanks.mp3', 1, action)
  p.stop()
  await third
  assert.equal(n, 1)
})
