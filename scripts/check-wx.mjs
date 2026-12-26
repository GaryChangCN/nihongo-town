// 对最终 game.js 做无 DOM 的触摸回放，模拟 API 和字体测量，不能代替微信真机。
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { byItem, byLesson } from '../src/core/course.ts'
import { chapter, nextBeat, replies } from '../src/core/story.ts'
import { labels, current, solution } from '../src/core/play.ts'
import { lines } from '../src/core/friends.ts'
import { missions, stops } from '../src/core/journey.ts'
import { titles } from '../src/core/arcade.ts'
import { words } from '../src/core/words.ts'
import { voices } from './voices.mjs'
import { unpack } from '../src/core/save.ts'
const db = new Map(),
  loaded = new Set(),
  files = new Set()
let texts = [],
  taps = 0,
  begin,
  end,
  hide
const noop = () => {}
const wx = {
  getWindowInfo: () => ({ windowWidth: 375, windowHeight: 920, pixelRatio: 2, statusBarHeight: 24 }),
  createCanvas() {
    const ctx = {
      fillRect(x, y, w, h) {
        if (w === 375 && h === 920) texts = []
      },
      fillText(t, x, y) {
        texts.push([t, x, y])
      },
      measureText: (t) => ({ width: [...t].length * 15 }),
      clearRect: noop,
      scale: noop,
      drawImage: noop,
      save: noop,
      restore: noop,
      translate: noop,
      rotate: noop,
    }
    return { getContext: () => ctx }
  },
  getStorageSync: (k) => db.get(k),
  setStorageSync: (k, v) => db.set(k, v),
  createInnerAudioContext: () => ({
    stop: noop,
    onError: noop,
    play() {
      assert.ok(existsSync('dist-wx/' + this.src), this.src)
      files.add(this.src)
    },
  }),
  loadSubpackage: ({ name, success }) => {
    assert.ok(existsSync('dist-wx/' + name + '/game.js'))
    loaded.add(name)
    success()
  },
  onTouchStart: (cb) => (begin = cb),
  onTouchMove: noop,
  onTouchEnd: (cb) => (end = cb),
  onTouchCancel: noop,
  onHide: (cb) => (hide = cb),
}
const js = readFileSync('dist-wx/game.js', 'utf8')
const launch = () => runInNewContext(js, { wx })
const state = () => JSON.parse(db.get('nihongo-town:v2'))
function tap(label) {
  const btn =
    texts.findLast(([t]) => t === label) ??
    texts.findLast(([t]) => t && (label.startsWith(t) || t.startsWith(label)))
  assert.ok(btn, '缺少按钮 ' + label + ' ' + texts.map((x) => x[0]).join('|'))
  const [, clientX, clientY] = btn
  begin({ touches: [{ clientX, clientY }] })
  end()
  taps++
}
const has = (label) => texts.some(([t]) => t === label)
launch()
tap('继续故事')
tap(lines(0, state().study.friends.runs[0])[0].jp)
hide()
launch()
tap('继续故事')
assert.equal(state().study.friends.runs[0].step, 'reply')
const counters = [0, 0, 0, 0]
for (let n = 0; n < 1800; n++) {
  const { game: g, study: s } = state()
  if (has('12 站的灯笼都亮了！')) break
  const basic = [
    '收下回忆',
    '接着聊',
    '下一题',
    '完成练习',
    '下一位',
    '下一步',
    '收好印章',
    '继续故事',
    '继续',
    '开始挑战',
  ].find(has)
  if (basic) {
    tap(basic)
    continue
  }
  const i = chapter(s)
  const talk = s.friends?.runs[i]
  if (talk) {
    tap(lines(i, talk)[0].jp)
    continue
  }
  const beat = nextBeat(s, i)
  if (beat === 'shop') {
    for (let k = 0; k < g.qty; k++) {
      const w = words[g.line[0]]
      tap(w.jp + ' · ' + w.zh)
    }
    tap('交付')
    counters[1]++
    continue
  }
  if (typeof beat === 'number') {
    const r = s.arcade.games[i].run
    for (const k of solution(i, current(i, r))) tap(labels[i][k])
    tap(titles[i][2])
    counters[0]++
    continue
  }
  if (beat === 'seal') {
    const r = s.passport[stops[i].key].run,
      q = missions[i][r.version][r.pos]
    if (!q) {
      console.log(r, texts)
      break
    }
    if (q.tiles) {
      let left = q.solution
      for (const t of q.tiles) {
        if (!left) break
        tap(t)
        left = left.slice(t.length)
      }
      tap('提交 · ')
    } else tap(q.solution)
    counters[3]++
    continue
  }
  const r = s.runs[beat]
  const item = byItem.get(r.ids[r.pos])
  if (item.parts) {
    for (const t of item.parts) tap(t)
    tap('提交 · ')
  } else tap(item.skill === 'kana' || replies[item.id] ? item.jp : item.zh)
  counters[2]++
  if (!byLesson.has(beat)) throw Error(beat)
}
assert.ok(has('12 站的灯笼都亮了！'), texts.map((v) => v[0]).join(' '))
assert.deepEqual(counters, [55, 5, 370, 51])
const s = unpack(db.get('nihongo-town:v2')).study
assert.equal(s.awards.stations.length, 12)
assert.equal(s.friends.history.length, 12)
assert.equal(s.archived, undefined)
assert.equal(loaded.size, 5)
assert.ok(
  voices.every(
    (f) => ['voice', ...loaded].filter((g) => existsSync('dist-wx/' + g + '/' + f)).length === 1,
  ),
)
hide()
launch()
assert.ok(has('重温樱花节'))
console.log('小游戏模拟回放通过', { taps, counters, files: files.size, subpackages: loaded.size })
