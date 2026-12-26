import { met } from './friends.ts'
import {
  numberItem,
  colors,
  coins,
  foods,
  drinks,
  gear,
  mail,
  objects,
  roomNames,
  sides,
  turns,
  packs,
  type Card,
} from './arcade.ts'
import type { Study } from './study.ts'
export type Rating = 'star' | 'guide' | 'fix'
export interface GameRun {
  prepared?: number
  deck: number[]
  index: number
  actions: number[]
  ratings: Rating[]
  hint: boolean
  missed: boolean
  phase: 'playing' | 'wrong' | 'solved' | 'done'
}
export interface GameRecord {
  games: number
  best: number
  pending: number[]
  run?: GameRun
}
export interface Arcade {
  games: Record<number, GameRecord>
  last?: number
  listen?: boolean
}
export const count = 5
export const labels: string[][] = [
  [...'あいうえお'],
  [...'0123456789'],
  roomNames,
  foods,
  ['时针 −1', '时针 +1', '时针 +3', '切换半点'],
  [],
  coins.map((n) => n + ' 円'),
  turns,
  [...drinks, '堂食', '外带'],
  gear,
  mail,
  [...colors.map((c) => c + '色'), ...sides.map((s) => s + '灯笼')],
]

export const limits = [4, 4, 2, 2, 32, 0, 9, 3, 4, 2, 3, 32]
export function pendingGames(s: Study) {
  return activeGames.filter((i) => s.arcade?.games[i]?.pending.length)
}
export const activeGames = packs.flatMap((p, i) => (p.length ? [i] : []))
const indexOk = (i: number, k: number) => Number.isInteger(k) && !!packs[i]?.[k]
export function validArcade(a: Arcade) {
  const bounded = (n: number, max: number) => Number.isSafeInteger(n) && n >= 0 && n <= max
  return (
    !Array.isArray(a.games) &&
    typeof a.games === 'object' &&
    (a.listen === undefined || typeof a.listen === 'boolean') &&
    (a.last === undefined || activeGames.includes(a.last)) &&
    Object.entries(a.games).every(([key, v]) => {
      const i = Number(key),
        r = v.run
      return (
        String(i) === key &&
        activeGames.includes(i) &&
        bounded(v.games, Number.MAX_SAFE_INTEGER) &&
        bounded(v.best, count) &&
        Array.isArray(v.pending) &&
        v.pending.every((k) => indexOk(i, k)) &&
        (!r ||
          (typeof r.hint === 'boolean' &&
            typeof r.missed === 'boolean' &&
            bounded(r.index, 4) &&
            Array.isArray(r.deck) &&
            r.deck.length === count &&
            r.deck.every((k) => indexOk(i, k)) &&
            ['playing', 'wrong', 'solved', 'done'].includes(r.phase) &&
            (r.phase !== 'done' || r.index === 4) &&
            Array.isArray(r.actions) &&
            r.actions.length <= limits[i] &&
            r.actions.every((k) => bounded(k, labels[i].length - 1)) &&
            Array.isArray(r.ratings) &&
            r.ratings.length === r.index + Number(r.phase === 'solved' || r.phase === 'done') &&
            r.ratings.every((t) => ['star', 'guide', 'fix'].includes(t))))
      )
    })
  )
}
export function startGame(s: Study, i: number, rng = Math.random) {
  if (!activeGames.includes(i)) throw Error('未知地点')
  const book: Arcade = (s.arcade ??= { games: {} })
  book.last = i
  const record: GameRecord = (book.games[i] ??= { games: 0, best: 0, pending: [] })
  if (record.run && record.run.phase !== 'done') return record.run
  const ids = packs[i].map((_, j) => j)
  for (let j = ids.length - 1; j > 0; j--) {
    const k = Math.floor(rng() * (j + 1))
    ;[ids[j], ids[k]] = [ids[k], ids[j]]
  }
  const guided = !record.games
  const deck = guided
    ? [0, 1, ...ids.filter((n) => n > 1).sort((x, y) => Math.floor(x / 5) - Math.floor(y / 5))]
    : [...new Set([...record.pending, ...ids])]
  // 初次体验后段引入较长口令。
  if (guided) {
    for (const [n, id] of [2, 3, 4].entries()) {
      const at = deck.findIndex((k, j) => j >= id && k >= Math.floor((packs[i].length * (n + 1)) / 4))
      if (at >= 0) [deck[id], deck[at]] = [deck[at], deck[id]]
    }
  }
  const run: GameRun = {
    deck: deck.slice(0, count),
    index: 0,
    ratings: [],
    phase: 'playing',
    missed: false,
    hint: guided,
    actions: [],
  }
  record.run = run
  return run
}
export const current = (i: number, r: GameRun) => packs[i][r.deck[r.index]]
export function pathFor(actions: number[]) {
  let x = 0,
    y = 0,
    dir = 0
  const path = [{ x, y, dir }]
  for (const a of actions) {
    dir = (dir + [0, 1, 3][a]) % 4
    x += [0, 1, 0, -1][dir]
    y += [1, 0, -1, 0][dir]
    path.push({ x, y, dir })
  }
  return path
}
export const money = (actions: number[]) => actions.reduce((sum, k) => sum + coins[k], 0)
export function clockFace(actions: number[]) {
  let h = 0,
    m = 0
  for (const k of actions) {
    if (k === 3) m = 1 - m
    else h = (h + [11, 1, 3][k]) % 12
  }
  return h * 2 + m
}
export function lanterns(actions: number[]) {
  let paint = -1
  const lamps = [-1, -1, -1]
  for (const n of actions) {
    if (n < 3) paint = n
    else lamps[n - 3] = paint
  }
  return { paint, lamps }
}
export function choices(i: number, r: GameRun) {
  const a = r.actions
  if (i === 4) return [clockFace(a)]
  if (i === 6) return [money(a)]
  if (i === 11) return lanterns(a).lamps
  if (i === 3 || i === 8 || i === 9 || i === 10) return [...a].sort((x, y) => x - y)
  return a
}
export function isRight(i: number, r: GameRun) {
  const goal = current(i, r).target.slice()
  if (i === 3 || i === 9) goal.sort((x, y) => x - y)
  return choices(i, r).join() === goal.join()
}
export function select(i: number, r: GameRun, k: number) {
  if (r.phase === 'solved' || r.phase === 'done' || labels[i][k] === undefined) return false
  const a = r.actions,
    limit = [0, 1, 2, 7].includes(i) ? current(i, r).target.length : limits[i]
  if (i === 7) {
    const { x, y } = pathFor([...a, k]).at(-1)!
    if (Math.abs(x) > 2 || y < 0 || y > 3) return false
  }
  if (i === 11 && k >= 3 && lanterns(a).paint < 0) return false
  if (i === 11 && k < 3 && a.length && a.at(-1)! < 3) a.pop()
  if ([3, 9].includes(i) && a.includes(k)) {
    a.splice(a.indexOf(k), 1)
  } else {
    if (i === 10 || (i === 8 && k >= 3)) {
      const same = (n: number) =>
        i === 8 ? n >= 3 : (n < 2 ? 0 : n < 6 ? 1 : 2) === (k < 2 ? 0 : k < 6 ? 1 : 2)
      const prev = a.findIndex(same)
      if (prev !== -1) a.splice(prev, 1)
    }
    if (a.length >= limit || (i === 8 && k < 3 && a.filter((x) => x < 3).length >= 3)) return false
    a.push(k)
  }
  r.phase = 'playing'
  return true
}
export function rollback(r: GameRun, all = false) {
  if (r.phase === 'solved' || r.phase === 'done') return
  if (all) r.actions = []
  else r.actions.pop()
  r.phase = 'playing'
}
export function stars(r: GameRun) {
  return r.ratings.filter((t) => t === 'star').length
}
export function submit(s: Study, i: number, date: number) {
  const v = s.arcade!.games[i],
    r = v.run!
  if (r.phase !== 'playing' || !r.actions.length) return
  const id = r.deck[r.index],
    q = current(i, r)
  if (!isRight(i, r)) {
    r.phase = 'wrong'
    if (!r.missed) {
      r.missed = true
      remember(s, i, v, id, q, date)
    }
    return
  }
  const rating = r.missed ? 'fix' : r.hint ? 'guide' : 'star'
  if (s.day !== date) {
    s.day = date
    s.today = 0
  }
  s.today++
  if (rating === 'star') v.pending = v.pending.filter((n) => n !== id)
  if (rating === 'guide' && !v.pending.includes(id)) v.pending.push(id)
  if (rating !== 'star' && r.deck.indexOf(id) === r.index) {
    const at = r.deck.findIndex((n, j) => j >= r.index + 2 && !v.pending.includes(n))
    if (at >= 0) r.deck[at] = id
  }
  r.ratings.push(rating)
  r.phase = 'solved'
  if (r.index === count - 1) {
    v.games++
    v.best = Math.max(v.best, stars(r))
  }
  return rating
}
function remember(s: Study, i: number, v: GameRecord, id: number, q: Card, day: number) {
  if (!v.pending.includes(id)) v.pending.push(id)
  // 只有能定位到对应课内项目的误操作，才改动该词的复习时间。
  const a = v.run!.actions
  const j = q.target.findIndex((value, n) => value !== a[n])
  let word: string | undefined
  if (i === 0) word = 'hira0-' + q.target[j]
  if (i === 1) word = numberItem(q.target[j])
  if (i === 2) word = 'locate-' + q.target[j]
  if (i === 3)
    word = ['item-rice', 'item-bread', 'item-apple', 'like-2', 'like-0', 'item-milk'][
      q.target.find((k) => !a.includes(k))!
    ]
  if (i === 4 && [4, 8, 15].includes(q.target[0])) word = q.word
  if (i === 6 && (q.prop || [300, 500, 800, 1000, 1200].includes(q.target[0]))) word = q.word
  if (i === 7) word = 'turn-' + q.target[j]
  if (i === 8 && !a.includes(q.target.at(-1)!)) word = q.target.at(-1) === 4 ? 'cafe-3' : 'cafe-2'
  if (i === 9 && !a.includes(q.target[0])) word = q.word
  if (i === 10 && !a.includes(q.target[1]) && (q.target[1] <= 3 || q.target[1] === 4 + q.target[0]))
    word = q.word
  if (!word) return
  const old = s.records[word]
  s.records[word] = { attempts: (old?.attempts ?? 0) + 1, right: old?.right ?? 0, due: day, interval: 0 }
}
export function advanceGame(r: GameRun) {
  if (r.phase !== 'solved') return
  if (r.index === count - 1) {
    r.phase = 'done'
    return
  }
  r.phase = 'playing'
  r.index++
  r.actions = []
  r.hint = false
  r.missed = false
}
// 把带练步骤与判定共用同一份题目数据，避免提示与动作错位。
export function solution(i: number, q: Card) {
  const n = q.target[0]
  if (i === 4) {
    const h = Math.floor(n / 2),
      seq =
        h >= 10
          ? Array<number>(12 - h).fill(0)
          : [...Array<number>(Math.floor(h / 3)).fill(2), ...Array<number>(h % 3).fill(1)]
    return n % 2 ? [...seq, 3] : seq
  }
  if (i === 6) {
    let left = n
    const steps: number[] = []
    for (let k = 3; k >= 0; k--)
      while (left >= coins[k]) {
        steps.push(k)
        left -= coins[k]
      }
    return steps
  }
  if (i === 11) return q.target.flatMap((x, j) => [x, j + 3])
  return q.target
}
export function guide(i: number, r: GameRun) {
  if (isRight(i, r)) return '确认'
  const goal = solution(i, current(i, r))
  if (i === 10) return labels[i][goal.find((k) => !r.actions.includes(k))!]
  if (i === 8 && r.actions.some((k) => k >= 3) && !r.actions.includes(goal.at(-1)!))
    return labels[i][goal.at(-1)!]
  if (i === 3 || i === 9 || i === 8) {
    const need = goal.slice()
    for (const k of r.actions) {
      const n = need.indexOf(k)
      if (n === -1) return i === 8 ? '撤回' : labels[i][k]
      need.splice(n, 1)
    }
    return labels[i][need[0]]
  }
  if (i === 6) {
    const diff = current(i, r).target[0] - money(r.actions)
    return diff < 0 || r.actions.length >= limits[i]
      ? '撤回'
      : labels[i][coins.filter((c) => c <= diff).length - 1]
  }
  if ((i === 11 || i === 4) && r.actions.length >= limits[i]) return '撤回'
  if (i === 11) {
    const { paint, lamps } = lanterns(r.actions),
      target = current(i, r).target
    const next = lamps.findIndex((n, j) => n !== target[j])
    return labels[i][paint === target[next] ? 3 + next : target[next]]
  }
  if (i === 4) {
    const t = clockFace(r.actions),
      n = current(i, r).target[0]
    const diff = (Math.floor(n / 2) - Math.floor(t / 2) + 12) % 12
    return labels[i][!diff ? 3 : diff >= 10 ? 0 : diff >= 3 ? 2 : 1]
  }
  return r.actions.some((n, j) => n !== goal[j]) ? '撤回' : labels[i][goal[r.actions.length]]
}
export function describe(i: number, r: GameRun) {
  const a = r.actions,
    q = current(i, r)
  if (i === 4) {
    const t = clockFace(a)
    return (Math.floor(t / 2) || 12) + ':' + (t % 2 ? '30' : '00')
  }
  if (i === 6) return '已付 ' + money(a) + ' 円'
  if (i === 11) {
    const { lamps, paint } = lanterns(a)
    return '颜料 ' + (colors[paint] ?? '未选') + '　·　' + lamps.map((x) => colors[x] ?? '○').join('　')
  }
  if (i === 2)
    return [...q.prop!].map((n, j) => objects[+n] + ' → ' + (roomNames[a[j]] ?? '？')).join('　')
  if (i === 8)
    return (
      (a
        .filter((k) => k < 3)
        .map((k) => drinks[k])
        .join('、') || '空杯架') +
      '　·　' +
      (labels[i][a.find((k) => k >= 3) ?? -1] ?? '待选用餐方式')
    )
  const arr = (i === 10 ? choices(i, r) : a).map((k) => labels[i][k])
  if ([0, 1, 7].includes(i)) while (arr.length < q.target.length) arr.push('＿')
  return (
    arr.join(i === 7 ? ' → ' : '　') ||
    ['', '', '', '空餐盒', '', '', '', '', '', '空背包', '等待盖章'][i]
  )
}

// 只在首次翻到新口令时选题，优先带回上一段学习中没听清的音。
// 不改带做或已排好的复习，也不改变刷新前已经听到的口令。
export function prepareStoryRound(s: Study, i: number, r: GameRun) {
  if (r.prepared === r.index || r.actions.length || r.phase !== 'playing' || r.hint || r.missed) return
  r.prepared = r.index
  const { deck, index } = r
  if (s.arcade!.games[i].games || deck.indexOf(deck[index]) !== index) return
  const weak = (id: string) => s.records[id]?.interval === 0
  const used = deck.slice(0, index)
  // 第二轮用餐桌、咖啡和灯笼映射刚才约定的实物，不改已有的跟练复现。
  const choice = met(s, i)?.pick
  if (choice !== undefined && index === 1 && [3, 8, 11].includes(i)) {
    const target = i === 8 ? [9, 2][choice] : [5, 1][choice]
    const old = deck.indexOf(target)
    if (old > index) deck[old] = deck[index]
    deck[index] = target
    return
  }
  const match = packs[i].findIndex(
    (q, id) =>
      !used.includes(id) &&
      (i === 0 || i === 1
        ? q.target.length === current(i, r).target.length &&
          q.target.some((k) => weak(i === 0 ? 'hira0-' + k : numberItem(k)))
        : weak(q.word)),
  )
  if (match < 0) return
  const from = deck.indexOf(match)
  if (from > index) deck[from] = deck[index]
  deck[index] = match
}
