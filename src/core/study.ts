import type { Friends } from './friends.ts'
import type { Arcade } from './play.ts'
import { validPassport, qualified, type Passport } from './passport.ts'
import { courseOrder, mainLessons } from './journey.ts'
import { validTrips, type Trips } from './trip.ts'
import { allItems, byLesson, byItem, type Item, type Lesson } from './course.ts'
import type { Progress } from './progress.ts'
export interface Review {
  right: number
  attempts: number
  interval: number
  due: number
}
export interface Run {
  ids: string[]
  pos: number
  hits: number
  result?: 'pass' | 'help' | 'miss'
  help?: boolean
  confusion?: string
}
export interface Study {
  awards?: { courses: Record<string, { score: number; total: number }>; stations: string[] }
  archived?: unknown[]
  passport?: Passport
  trips?: Trips
  friends?: Friends
  arcade?: Arcade
  target: number
  day: number
  today: number
  active?: string
  records: Record<string, Review>
  runs: Record<string, Run>
  best: Record<string, number>
  output: Record<string, boolean>
}
export function today(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
}
export function fresh(): Study {
  return { target: 10, day: today(), today: 0, records: {}, runs: {}, best: {}, output: {} }
}
export function validStudy(s: Study) {
  const natural = (n: number) => Number.isSafeInteger(n) && n >= 0
  const known = (id: string) => byLesson.has(id) || id === 'review'
  return (
    (!s.passport || validPassport(s.passport)) &&
    (!s.trips || validTrips(s.trips)) &&
    [5, 10, 15, 20].includes(s.target) &&
    natural(s.day) &&
    natural(s.today) &&
    (!s.active || known(s.active)) &&
    Object.entries(s.best).every(([id, n]) => byLesson.has(id) && natural(n) && n <= 5) &&
    Object.entries(s.output).every(([id, n]) => byLesson.has(id) && typeof n === 'boolean') &&
    Object.entries(s.records).every(
      ([id, r]) => byItem.has(id) && [r.due, r.interval, r.right, r.attempts].every(natural),
    ) &&
    Object.entries(s.runs).every(
      ([id, r]) =>
        known(id) &&
        Array.isArray(r.ids) &&
        r.ids.length > 0 &&
        r.ids.length <= 5 &&
        new Set(r.ids).size === r.ids.length &&
        r.ids.every(
          (key) =>
            byItem.has(key) && (id === 'review' || byLesson.get(id)?.items.some((i) => i.id === key)),
        ) &&
        natural(r.pos) &&
        r.pos <= r.ids.length &&
        natural(r.hits) &&
        r.hits <= r.pos + Number(r.result === 'pass') &&
        (!r.result || r.pos < r.ids.length) &&
        (!r.result || ['pass', 'help', 'miss'].includes(r.result)),
    )
  )
}
export function log(s: Study, id: string, independent: boolean, date = today()) {
  const prev = s.records[id]
  if (s.day !== date) {
    s.day = date
    s.today = 0
  }
  s.today++
  // 当天刷同一题不连续拉长间隔。
  const interval = !independent
    ? 0
    : prev && prev.due > date
      ? prev.interval
      : prev?.interval === 1
        ? 3
        : prev?.interval === 3
          ? 7
          : prev?.interval
            ? 14
            : 1
  s.records[id] = {
    attempts: (prev?.attempts ?? 0) + 1,
    right: (prev?.right ?? 0) + Number(independent),
    interval,
    due: independent && prev && prev.due > date ? prev.due : date + interval,
  }
}
const a1Items = new Set(mainLessons.flatMap((l) => l.items))
export function due(s: Study, p: Progress, date = today()) {
  const when = (i: Item) =>
    i.product && p.cards[i.product]?.due ? 0 : (s.records[i.id]?.due ?? Infinity)
  return allItems.filter((i) => a1Items.has(i) && when(i) <= date).sort((a, b) => when(a) - when(b))
}
export function shuffled<T>(input: T[], rng = Math.random) {
  const items = input.slice()
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }

  return items
}
export function begin(s: Study, id: string, items: Item[]) {
  if (id !== 'review') s.active = id
  return (s.runs[id] ??= { ids: shuffled(items.map((i) => i.id)), pos: 0, hits: 0 })
}
export function answer(s: Study, id: string, ok: boolean, date = today()) {
  const run = s.runs[id]
  if (!run || run.result || run.pos === run.ids.length) return
  run.result = !ok ? 'miss' : run.help ? 'help' : 'pass'
  if (run.result === 'pass') run.hits++
  const item = byItem.get(run.ids[run.pos])!
  log(s, item.id, run.result === 'pass', date)
  return item
}
export function advance(s: Study, id: string) {
  const run = s.runs[id]
  if (!run?.result) return
  run.pos++
  delete run.result
  delete run.help
  delete run.confusion
  if (run.pos === run.ids.length && id !== 'review') s.best[id] = Math.max(s.best[id] ?? 0, run.hits)
}
export function passed(s: Study, l: Lesson) {
  return qualified(s, l.id)
}
export const path = courseOrder
export function matches(item: Item, parts: string[]) {
  if (parts.join('') === item.jp) return true
  if (!item.parts || parts.length !== 3) return false
  const [a, b, c] = item.parts
  return (
    [
      'hobby-1',
      'plan-0',
      'day-1',
      'day-2',
      'invite-0',
      'clinic-0',
      'clinic-3',
      'count-0',
      'count-1',
      'count-3',
      'cafe-4',
    ].includes(item.id) && parts.join('') === b + a + c
  )
}
export function recommend(s: Study, options = path) {
  return (
    options.find((l) => l.id === s.active) ??
    options.find((l) => s.runs[l.id]) ??
    options.find((l) => !Object.hasOwn(s.best, l.id)) ??
    options.find((l) => !passed(s, l)) ??
    options[0]
  )
}
