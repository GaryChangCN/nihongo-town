import { validFriends } from './friends.ts'
import { validArcade } from './play.ts'
import { validStudy, type Study } from './study.ts'
import { shelf, maxItems, type Id } from './words.ts'
import { length, type Shift } from './shift.ts'

export interface Save {
  study?: Study
  game: Shift
  muted: boolean
}
const validId = (v: Id) => shelf.includes(v)
const count = (x: number) => Number.isSafeInteger(x) && x >= 0
export function decode(raw: string): Save {
  const data = JSON.parse(raw)
  const { game: g, muted, study }: Save = data
  if (data.progress) g.progress = data.progress
  if (
    typeof muted !== 'boolean' ||
    !['taking', 'wrong', 'correct', 'done'].includes(g.phase) ||
    !count(g.served) ||
    g.served > length ||
    (g.phase === 'done' && g.served !== length) ||
    (g.phase === 'correct' && !g.served) ||
    !count(g.qty) ||
    g.qty < 1 ||
    g.qty > maxItems ||
    !Array.isArray(g.line) ||
    !g.line.every(validId) ||
    !g.line.length ||
    g.line.length !== length - g.served + Number(['done', 'correct'].includes(g.phase)) ||
    !Array.isArray(g.basket) ||
    !g.basket.every(validId) ||
    g.basket.length > maxItems ||
    !Array.isArray(g.missed) ||
    g.missed.length > length ||
    !g.missed.every((id) => id === null || validId(id)) ||
    !count(g.earned) ||
    !count(g.reward) ||
    !count(g.progress.coins) ||
    !count(g.progress.shifts) ||
    !g.progress.cards ||
    typeof g.progress.cards !== 'object' ||
    Array.isArray(g.progress.cards) ||
    Object.values(g.progress.cards).some(
      (c) =>
        !c ||
        !count(c.level) ||
        c.level > 3 ||
        !count(c.seen) ||
        !count(c.misses) ||
        typeof c.due !== 'boolean',
    )
  )
    throw Error('存档格式异常')
  // v1 没有逐单记录，不推断旧订单是独立答对。
  g.receipts ??= []
  const c = g.challenge,
    stamps = g.progress.stamps
  if (
    !Array.isArray(g.receipts) ||
    g.receipts.length > g.served ||
    g.receipts.some(
      (r) =>
        !validId(r.id) ||
        (r.qty !== undefined && (!count(r.qty) || r.qty < 1 || r.qty > maxItems)) ||
        !['independent', 'assisted', 'corrected'].includes(r.result),
    ) ||
    (g.help !== undefined && !['guide', 'word', 'quantity', 'translation', 'book'].includes(g.help)) ||
    (stamps !== undefined &&
      (!Array.isArray(stamps) || !stamps.every(validId) || new Set(stamps).size !== stamps.length)) ||
    (c !== undefined &&
      (g.phase !== 'done' ||
        !Array.isArray(c.options) ||
        c.options.length !== 3 ||
        new Set(c.options).size !== 3 ||
        !c.options.every(validId) ||
        !c.options.includes(c.target) ||
        typeof c.text !== 'boolean' ||
        (c.choice !== undefined && !c.options.includes(c.choice))))
  )
    throw Error('学习记录格式异常')
  if (study) {
    if (study.friends !== undefined && !validFriends(study.friends)) delete study.friends
    try {
      if (study.arcade && !validArcade(study.arcade)) delete study.arcade
    } catch {
      delete study.arcade
    }
    try {
      if (validStudy(study)) return { game: g, muted, study }
    } catch {
      /* 保留有效的旧班次 */
    }
  }
  return { game: g, muted }
}
