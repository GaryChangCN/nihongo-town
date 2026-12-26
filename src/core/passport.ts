import { byLesson } from './course.ts'
import { stops, missions, type Mission } from './journey.ts'
import type { Study } from './study.ts'
export interface Checkpoint {
  version: number
  pos: number
  scores: ('pass' | 'miss' | 'help')[]
  hint?: boolean
  started: number
  practice?: boolean
  story?: boolean
}
export interface Visit {
  run?: Checkpoint
  tries: number
  dates: number[]
  oral?: boolean
  retryAfter?: number
}
export type Passport = Record<string, Visit>
export function validPassport(p: Passport) {
  const nat = (n: number) => Number.isSafeInteger(n) && n >= 0
  return Object.entries(p).every(([key, v]) => {
    const i = stops.findIndex((t) => t.key === key),
      r = v.run
    return (
      i !== -1 &&
      nat(v.tries) &&
      Array.isArray(v.dates) &&
      v.dates.length <= 3 &&
      v.dates.every(nat) &&
      (v.retryAfter === undefined || nat(v.retryAfter)) &&
      (!r ||
        (nat(r.started) &&
          (r.story === undefined || typeof r.story === 'boolean') &&
          nat(r.version) &&
          r.version < 3 &&
          nat(r.pos) &&
          r.pos <= missions[i][r.version].length &&
          Array.isArray(r.scores) &&
          r.scores.length <= missions[i][r.version].length &&
          (r.scores.length === r.pos || r.scores.length === r.pos + 1) &&
          r.scores.every((s) => ['pass', 'miss', 'help'].includes(s))))
    )
  })
}
export function visit(s: Study, i: number) {
  return s.passport?.[stops[i].key]
}
export function scheduled(v?: Visit) {
  if (!v?.dates.length || v.dates.length === 3) return Infinity
  // 首次独立通关后的次日和第七天，两个复测之间至少隔一天。
  return Math.max(v.dates[0] + (v.dates.length === 1 ? 1 : 7), v.dates.at(-1)! + 1, v.retryAfter ?? 0)
}
export function dueStops(s: Study, day: number) {
  return stops.flatMap((_, i) => (scheduled(visit(s, i)) <= day ? [i] : []))
}
export function nextStop(s: Study) {
  const pending = stops.findIndex((_, i) => visit(s, i)?.run)
  if (pending >= 0) return pending
  const active = stops.findIndex((t) => t.ids.includes(s.active ?? '') || t.ids.some((id) => s.runs[id]))
  if (active >= 0) return active
  const next = stops.findIndex(
    (t, i) => !visit(s, i)?.dates.length || t.ids.some((id) => s.best[id] === undefined),
  )
  if (next >= 0) return next
  const weak = stops.findIndex((t) => t.ids.some((id) => !qualified(s, id)))
  return weak >= 0 ? weak : stops.length - 1
}
export function qualified(s: Study, id: string) {
  if (s.awards?.courses[id]) return true
  const l = byLesson.get(id)!
  return (s.best[id] ?? -1) >= Math.ceil((l.shop ? 5 : l.items.length) * 0.8)
}
export function startVisit(s: Study, i: number, date: number) {
  const key = stops[i].key
  const v = ((s.passport ??= {})[key] ??= { dates: [], tries: 0 })
  if (!v.run) {
    const version = scheduled(v) <= date ? v.dates.length : v.dates.length ? (v.dates.length - 1) % 3 : 0
    v.run = {
      version,
      pos: 0,
      scores: [],
      started: date,
      practice: !!v.dates.length && scheduled(v) > date,
    }
  }
  return v.run
}
export function correctText(q: Mission, input: string) {
  const clean = (t: string) => t.normalize('NFKC').replace(/[。！？!?,、.\s]/gu, '')
  return clean(input) === clean(q.solution)
}
export function submitVisit(s: Study, i: number, input: string, day: number) {
  const v = visit(s, i),
    r = v?.run
  if (!v || !r || r.scores.length !== r.pos) return
  const q = missions[i][r.version][r.pos]
  if (!q) return
  const score = correctText(q, input) ? (r.hint ? 'help' : 'pass') : 'miss'
  r.scores.push(score)
  if (s.day !== day) {
    s.day = day
    s.today = 0
  }
  s.today++
  // 任务的错题回到对应基础课。选对一个情境选项不等同于学完那张词卡。
  if (score !== 'pass') {
    const old = s.records[q.item]
    s.records[q.item] = {
      right: old?.right ?? 0,
      attempts: (old?.attempts ?? 0) + 1,
      due: day,
      interval: 0,
    }
  }
  if (r.scores.length === missions[i][r.version].length) {
    v.tries++
    const due = r.version === v.dates.length && (!r.version || r.started >= scheduled(v))
    if (due && r.scores.every((n) => n === 'pass')) {
      v.dates.push(day)
      delete v.retryAfter
    } else if (due && r.version) v.retryAfter = day + 1
  }
  return score
}
export function forwardVisit(r: Checkpoint) {
  if (r.scores.length === r.pos + 1) {
    r.pos++
    delete r.hint
  }
}
