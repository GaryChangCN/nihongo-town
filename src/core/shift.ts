import { maxItems, shelf, type Id } from './words.ts'
import { reviewOrder, recordAttempt, type Progress } from './progress.ts'

export const length = 5
export type Support = 'guide' | 'word' | 'quantity' | 'translation' | 'book'
export interface Receipt {
  qty?: number
  id: Id
  result: 'independent' | 'assisted' | 'corrected'
}
export interface Challenge {
  target: Id
  options: Id[]
  choice?: Id
  text: boolean
}
export interface Shift {
  progress: Progress
  line: Id[]
  qty: number
  basket: Id[]
  served: number
  missed: (Id | null)[]
  reward: number
  earned: number
  phase: 'taking' | 'wrong' | 'correct' | 'done'
  help?: Support
  receipts: Receipt[]
  challenge?: Challenge
}
export type Move =
  | { type: 'add'; id: Id }
  | { type: 'remove'; index: number }
  | { type: 'help'; kind: Support }
  | { type: 'choose'; id: Id }
  | { type: 'deliver' | 'next' | 'restart' | 'showText' }

export function start(
  progress: Progress = { shifts: 0, coins: 0, cards: {} },
  random = Math.random,
): Shift {
  const ids = reviewOrder(shelf, progress, random)
  const first = !progress.shifts
  return {
    progress,
    // 先学两个词，换个数量回忆第一个，再引入瓶装量词。
    line: first ? ['rice', 'apple', 'rice', 'tea', 'apple'] : ids.slice(0, length),
    qty: 1,
    basket: [],
    served: 0,
    missed: Array(length).fill(null),
    reward: 0,
    earned: 0,
    phase: 'taking',
    receipts: [],
    ...(first ? { help: 'guide' as const } : {}),
  }
}

function shuffle(ids: Id[], random: () => number) {
  const out = [...ids]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function challengeFor(s: Shift, random: () => number): Challenge {
  const pool = shuffle([...new Set(s.receipts.map((item) => item.id))], random)
  // 老存档可能没有交付明细。只拿本班真正出现过的词做题。
  const rank = (id: Id) =>
    Number(!!s.progress.stamps?.includes(id)) * 2 - Number(!!s.progress.cards[id]?.due)
  const target = pool.sort((a, b) => rank(a) - rank(b))[0] ?? s.line[0]
  const others = [...new Set([...pool, ...shuffle(shelf, random)])].filter((id) => id !== target)
  return { target, options: shuffle([target, ...others.slice(0, 2)], random), text: false }
}

function bonus(s: Shift, m: Move, random: () => number): Shift {
  if (m.type === 'restart') return start(s.progress, random)
  const c = s.challenge
  if (!c || c.choice) return s
  if (m.type === 'showText') return { ...s, challenge: { ...c, text: true } }
  if (m.type !== 'choose' || !c.options.includes(m.id)) return s
  const progress = { ...s.progress }
  if (m.id === c.target) {
    progress.stamps = [...new Set([...(progress.stamps ?? []), m.id])]
  } else {
    const card = progress.cards[c.target]
    if (card) progress.cards = { ...progress.cards, [c.target]: { ...card, due: true } }
  }
  return { ...s, progress, challenge: { ...c, choice: m.id } }
}

export function streak(s: Shift) {
  let n = 0
  for (let i = s.receipts.length - 1; i >= 0 && s.receipts[i].result === 'independent'; i--) n++
  return n
}
function repeat({ line, receipts, progress: { cards } }: Shift) {
  if (receipts.some((item) => item.id === line[0])) return line
  if (line.slice(1).includes(line[0])) return line
  // 避免紧接着重复同一单。剩余空位不足时，待复习标记自动跨班。
  const slot = [2, 3, 4].find((i) => line[i] && !cards[line[i]]?.due)
  if (!slot) return line
  const copy = [...line]
  copy[slot] = line[0]
  return copy
}
export function move(s: Shift, m: Move, random = Math.random): Shift {
  if (s.phase === 'done') return bonus(s, m, random)
  if (s.phase === 'correct') {
    if (m.type !== 'next') return s
    if (s.served === length) return { ...s, phase: 'done', challenge: challengeFor(s, random) }
    let qty = !s.progress.shifts ? [1, 2, 3, 1, 1][s.served] : 1 + Math.floor(random() * maxItems)
    const earlier = s.receipts.find((r) => r.id === s.line[1])
    if (earlier?.qty === qty) qty = (qty % maxItems) + 1
    const next: Shift = { ...s, line: s.line.slice(1), qty, basket: [], reward: 0, phase: 'taking' }
    delete next.help
    return next
  }
  if (m.type === 'help') return s.help ? s : { ...s, help: m.kind }
  if (m.type === 'add' && s.basket.length < maxItems)
    return { ...s, basket: [...s.basket, m.id], phase: 'taking' }
  if (m.type === 'remove' && s.basket[m.index])
    return { ...s, basket: s.basket.filter((_, i) => i !== m.index), phase: 'taking' }
  if (m.type !== 'deliver' || !s.basket.length || s.phase === 'wrong') return s
  const id = s.line[0]
  const p = s.progress
  const clean = !s.missed[s.served]
  const ok = s.basket.length === s.qty && s.basket.every((item) => item === id)
  if (!ok) {
    if (!clean) return { ...s, phase: 'wrong' }
    const missed = [...s.missed]
    missed[s.served] = id
    return {
      ...s,
      phase: 'wrong',
      missed,
      line: repeat(s),
      progress: recordAttempt(p, id, 'miss'),
    }
  }
  const result = !clean ? 'corrected' : s.help ? 'assisted' : 'independent'
  const reward = clean ? 10 : 5
  const served = s.served + 1
  const progress = {
    ...recordAttempt(p, id, result === 'independent' ? 'correct' : result),
    shifts: p.shifts + Number(served === length),
    coins: p.coins + reward,
  }
  const line = result === 'assisted' ? repeat(s) : s.line
  return {
    ...s,
    line,
    served,
    reward,
    earned: s.earned + reward,
    phase: 'correct',
    progress,
    receipts: [...s.receipts, { id, qty: s.qty, result }],
  }
}

// 每班陈列八种，保证所有订单和已选商品都在架上。商品位置在同一班内稳定。
export function displayShelf(s: Shift) {
  const required = new Set([...s.receipts.map((r) => r.id), ...s.line, ...s.basket])
  const priority = [...required, ...shelf.filter((id) => !required.has(id))]
  return shelf.filter((id) => priority.slice(0, 8).includes(id))
}
