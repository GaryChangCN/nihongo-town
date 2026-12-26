import { meetings, memories, moments, same, tastes, type Line } from './neighbors.ts'
import type { Study } from './study.ts'

export interface Memory {
  place: number
  pick: number
  day: number
  times: number
  recalled?: boolean
  practice: boolean
}
export interface Talk {
  prior?: Memory
  pick?: number
  step: 'recall' | 'choose' | 'reply' | 'done'
  wrong?: number
  help: boolean
  slow: boolean
  order: number[]
}
export interface Friends {
  // 每个地点保留最新一次相遇，居民可以回忆在不同地点做过的事。
  history: Memory[]
  runs: Record<number, Talk>
}
const validPlace = (i: number) => Number.isInteger(i) && i >= 0 && i < meetings.length
const validChoice = (n: number) => n === 0 || n === 1
const validMemo = (m: Memory) =>
  !!m &&
  validPlace(m.place) &&
  validChoice(m.pick) &&
  Number.isSafeInteger(m.times) &&
  m.times > 0 &&
  Number.isSafeInteger(m.day) &&
  m.day >= 0 &&
  m.day <= 1000000 &&
  (m.recalled === undefined || typeof m.recalled === 'boolean') &&
  typeof m.practice === 'boolean'
export function validFriends(f: Friends) {
  try {
    return (
      Array.isArray(f.history) &&
      f.history.every(validMemo) &&
      new Set(f.history.map((m) => m.place)).size === f.history.length &&
      !!f.runs &&
      typeof f.runs === 'object' &&
      !Array.isArray(f.runs) &&
      Object.entries(f.runs).every(([key, r]) => {
        const i = Number(key)
        return (
          validPlace(i) &&
          String(i) === key &&
          r &&
          typeof r.slow === 'boolean' &&
          typeof r.help === 'boolean' &&
          (r.prior === undefined ||
            (validMemo(r.prior) && meetings[i].who === meetings[r.prior.place].who)) &&
          (r.wrong === undefined || (r.step === 'reply' && [1, 2].includes(r.wrong))) &&
          Array.isArray(r.order) &&
          r.order.length === 3 &&
          [0, 1, 2].every((k) => r.order.includes(k)) &&
          (r.step === 'choose' || (r.step === 'recall' && !!r.prior)
            ? r.pick === undefined
            : (r.step === 'reply' ||
                (r.step === 'done' && f.history.some((m) => m.place === i && m.pick === r.pick))) &&
              validChoice(r.pick!))
        )
      })
    )
  } catch {
    return false
  }
}
export function memoriesOf(s: Study, who: number) {
  return s.friends?.history.filter((m) => meetings[m.place].who === who) ?? []
}
export function met(s: Study, i: number) {
  return s.friends?.history.find((m) => m.place === i)
}
export function needsTalk(s: Study, i: number) {
  return !met(s, i) || s.friends?.runs[i]?.step === 'done'
}
export function beginTalk(s: Study, i: number, rng = Math.random) {
  if (!validPlace(i)) throw Error('找不到居民')
  const f = (s.friends ??= { history: [], runs: {} })
  if (f.runs[i]) return f.runs[i]
  const prior = memoriesOf(s, meetings[i].who)[0]
  const order = [0, 1, 2]
  for (let j = 2; j > 0; j--) {
    const n = Math.floor(rng() * (j + 1))
    ;[order[n], order[j]] = [order[j], order[n]]
  }
  const run: Talk = { prior, order, step: prior ? 'recall' : 'choose', help: false, slow: false }
  f.runs[i] = run
  return run
}
export function nowSaying(i: number, r: Talk) {
  const m = meetings[i]
  if (r.step === 'recall') return memories[m.who][r.prior!.pick]
  if (r.step === 'choose') return m.ask
  if (r.step === 'reply') return m.answer[r.pick!]
  return m.end
}
export function lines(i: number, r: Talk): Line[] {
  const m = meetings[i]
  if (r.step === 'choose') return tastes[m.who].map((l, k) => (r.prior?.pick === k ? same[m.who] : l))
  if (r.step === 'reply') return m.responses
  return []
}
export function sharedMoment(s: Study, i: number) {
  const game = s.arcade?.games[i]
  if (!met(s, i)) return
  if (i === 5 ? s.best.shop !== undefined : game?.games || (i === 0 && game?.run?.ratings.length))
    return moments[i]
}
// 只在当前情境匹配已知说法，保留模型句供跟读。
const alternatives: Record<string, string[]> = {
  'ありがとうございます。': [
    'ありがとう',
    'どうもありがとう',
    'どうもありがとうございます',
    '有難う',
    '有難うございます',
  ],
  'おかえりなさい。': ['おかえり', 'お帰りなさい'],
  'おはようございます。': ['おはよう'],
  'はい、お願いします。': ['お願いします', 'おねがいします'],
  'いいえ、いりません。': ['いりません', '要りません', 'いいえ要りません', '大丈夫です'],
  'いいですね。': ['いいね', 'はいぜひ', 'ぜひ', 'ぜひお願いします'],
  '店内でお願いします。': ['店内で', 'てんないで', 'ここで', '店内でおねがいします'],
  '持ち帰りでお願いします。': ['持ち帰りで', 'もちかえりで', 'テイクアウトで'],
  '現金でお願いします。': ['現金で', 'げんきんで', '現金でおねがいします'],
  '水をください。': [
    '水ください',
    'みずください',
    '水をお願いします',
    '水お願いします',
    'みずをおねがいします',
    'お水をください',
    'お水ください',
  ],
  '紅茶をください。': [
    '紅茶ください',
    'こうちゃください',
    '紅茶をお願いします',
    '紅茶お願いします',
    'こうちゃをおねがいします',
  ],
  '何時ですか。': ['何時', 'なんじ', '何時からですか', 'なんじからですか'],
  '左です。': ['左', 'ひだり', '左にあります', 'ひだりにあります'],
  'どこですか。': ['どこ', 'どこにありますか'],
}
export function recognize(i: number, r: Talk, text: string) {
  const normalize = (v: string) =>
    v
      .normalize('NFKC')
      .replace(/[ァ-ヶ]/gu, (k) => String.fromCharCode(k.charCodeAt(0) - 96))
      .replace(/[。！、!,.？?\s]/gu, '')
  const q = normalize(text)
  const is = (l: Line) => [l.jp, l.spoken, ...(alternatives[l.jp] ?? [])].some((v) => normalize(v) === q)
  const match = lines(i, r).findIndex(is)
  if (match < 0 && r.step === 'choose') return tastes[meetings[i].who].findIndex(is)
  return match
}
export function speakBack(s: Study, i: number, n: number, day: number) {
  const f = s.friends!,
    r = f.runs[i]
  if (!r || !Number.isInteger(n) || !lines(i, r)[n]) return
  if (r.step === 'choose') {
    r.pick = n
    r.step = 'reply'
    return 'chosen'
  }
  if (n !== 0) {
    r.wrong = n
    r.help = true
    return 'retry'
  }
  delete r.wrong
  const prev = met(s, i)
  const times = (prev?.times ?? 0) + 1
  const recalled = !r.help && prev && (prev.recalled || day > prev.day)
  f.history = [
    { place: i, day, times, pick: r.pick!, practice: r.help, ...(recalled ? { recalled: true } : {}) },
    ...f.history.filter((m) => m.place !== i),
  ]
  r.step = 'done'
  return 'finished'
}
export function leaveTalk(s: Study, i: number) {
  if (s.friends?.runs[i]?.step === 'done') delete s.friends.runs[i]
}

// 曾借助提示的回应，或隔天还没独立说过第二次的回应。
export function practiceTalks(s: Study, day: number) {
  return (s.friends?.history ?? [])
    .filter((m) => m.practice || (!m.recalled && day > m.day))
    .map((m) => m.place)
}
