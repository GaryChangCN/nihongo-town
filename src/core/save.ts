import { decode, type Save } from './legacy.ts'
import { validArcade } from './play.ts'
import { validFriends } from './friends.ts'
import { validPassport } from './passport.ts'
import { stops, mainLessons } from './journey.ts'
import { nextBeat } from './story.ts'
import { fresh, validStudy, type Study } from './study.ts'
import { shelf, type Id } from './words.ts'
import { start } from './shift.ts'
import { byLesson } from './course.ts'

class Incompatible extends Error {}
const version = { product: 'nihongo-town', schema: 2, content: 'a1.1', route: 'sakura.1' }
export const maxSize = 1024 * 1024
const object = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v)
const safe = (test: () => boolean) => {
  try {
    return test()
  } catch {
    return false
  }
}
const nat = (v: number) => Number.isSafeInteger(v) && v >= 0
const idOk = (id: string) => /^[a-zA-Z0-9-]{1,64}$/.test(id) && !Object.hasOwn(Object.prototype, id)
// 首次发奖时锁定成绩和分母。存档读写都可运行，重复执行不增加奖励。
export function rememberAwards(s: Study) {
  const a = (s.awards ??= { courses: {}, stations: [] })
  for (const l of mainLessons) {
    const total = l.shop ? 5 : l.items.length,
      score = s.best[l.id]
    if (!a.courses[l.id] && score >= Math.ceil(total * 0.8) && score <= total)
      a.courses[l.id] = { score, total }
  }
  stops.forEach(({ key }, i) => {
    if (!a.stations.includes(key) && nextBeat(s, i) === undefined) a.stations.push(key)
  })
}
// 0.8 无分母字段。冻结当时的课程长度，避免用今后的题数推导旧成绩。
const originalTotals: Record<string, number> = {
  hira0: 5,
  hira1: 5,
  hira2: 5,
  hira3: 5,
  hira4: 5,
  hira5: 5,
  hira6: 5,
  hira7: 3,
  hira8: 5,
  hira9: 3,
  hira10: 5,
  hira11: 5,
  hira12: 5,
  hira13: 5,
  hira14: 5,
  kata0: 5,
  kata1: 5,
  kata2: 5,
  kata3: 5,
  kata4: 5,
  kata5: 5,
  kata6: 5,
  kata7: 3,
  kata8: 5,
  kata9: 3,
  kata10: 5,
  kata11: 5,
  kata12: 5,
  kata13: 5,
  kata14: 5,
  hello: 5,
  sounds: 5,
  meet: 5,
  repair: 4,
  food: 4,
  drink: 4,
  count: 4,
  shop: 5,
  lunch: 4,
  more: 4,
  pay: 5,
  price: 4,
  cafe: 5,
  where: 4,
  sign: 4,
  day: 4,
  invite: 4,
  train: 4,
  clinic: 4,
  errand: 4,
  notice: 4,
  past: 4,
  travel: 4,
  opinion: 3,
  debate: 3,
  coord: 3,
  nuance: 3,
  synthesis: 3,
  bye: 4,
  profile: 5,
  family: 5,
  digits: 5,
  numbers: 5,
  forms: 5,
  room: 5,
  locate: 4,
  home: 5,
  twenty: 5,
  like: 5,
  meal: 5,
  rhythm: 5,
  clock: 5,
  week: 5,
  work: 5,
  borrow: 5,
  counter: 4,
  checkout: 4,
  buy: 5,
  labels: 5,
  ride: 5,
  platform: 5,
  turn: 5,
  menu: 5,
  request: 5,
  hobby: 5,
  plan: 5,
  weather: 4,
  dates: 5,
  weekend: 4,
  wish: 4,
  festival: 5,
  message: 5,
}
function repair(source: Study, legacy: boolean) {
  const s = fresh()
  const archive = (key: string, value: unknown) => {
    ;(s.archived ??= []).push({ key, value })
  }
  if (Array.isArray(source.archived)) s.archived = source.archived
  for (const field of ['target', 'day', 'today', 'active', 'trips'] as const) {
    const v = source[field]
    if (v === undefined) continue
    if (safe(() => validStudy({ ...fresh(), [field]: v })) && (field !== 'trips' || object(v)))
      Object.assign(s, { [field]: v })
    else archive(field, v)
  }
  for (const field of ['best', 'records', 'runs', 'output'] as const) {
    for (const [id, v] of Object.entries(source[field] ?? {})) {
      if (
        safe(() => validStudy({ ...fresh(), [field]: { [id]: v } })) &&
        !(
          field === 'runs' &&
          id === 'review' &&
          source.runs[id].ids.some((k) => !mainLessons.some((l) => l.items.some((x) => x.id === k)))
        ) &&
        !(field === 'best' && source.best[id] > (byLesson.get(id)?.items.length || 5))
      )
        Object.assign(s[field], { [id]: v })
      else archive(field + '.' + id, v)
    }
  }
  const a = source.arcade
  if (a) {
    s.arcade = { games: {} }
    if (validArcade({ games: {}, last: a.last, listen: a.listen })) {
      s.arcade.last = a.last
      s.arcade.listen = a.listen
    }
    for (const [key, v] of Object.entries(a.games ?? {})) {
      const check = () => safe(() => validArcade({ games: { [key]: v } }))
      if (!check() && v?.run) {
        archive('game.run.' + key, v.run)
        delete v.run
      }
      if (check()) s.arcade.games[+key] = v
      else archive('game.' + key, v)
    }
  }
  const f = source.friends
  if (f) {
    const history: typeof f.history = []
    for (const m of Array.isArray(f.history) ? f.history : []) {
      if (validFriends({ history: [...history, m], runs: {} })) history.push(m)
      else archive('memory', m)
    }
    s.friends = { history, runs: {} }
    for (const [id, r] of Object.entries(f.runs ?? {})) {
      if (validFriends({ history, runs: { [id]: r } })) s.friends.runs[+id] = r
      else archive('talk.' + id, r)
    }
  }
  for (const [id, v] of Object.entries(source.passport ?? {})) {
    const check = () => safe(() => validPassport({ [id]: v }))
    if (!check() && v?.run) {
      archive('visit.run.' + id, v.run)
      delete v.run
    }
    if (check()) (s.passport ??= {})[id] = v
    else archive('visit.' + id, v)
  }
  const courses: NonNullable<Study['awards']>['courses'] = {}
  for (const [id, v] of Object.entries(source.awards?.courses ?? {})) {
    if (
      idOk(id) &&
      v &&
      nat(v.score) &&
      nat(v.total) &&
      v.total > 0 &&
      v.score <= v.total &&
      v.score >= Math.ceil(0.8 * v.total)
    )
      courses[id] = v
    else archive('award.' + id, v)
  }
  if (legacy)
    for (const [id, total] of Object.entries(originalTotals)) {
      const score = source.best[id]
      if (nat(score) && score <= total && score >= Math.ceil(total * 0.8)) courses[id] = { score, total }
    }
  const keys = source.awards?.stations
  s.awards = {
    courses,
    stations: Array.isArray(keys)
      ? [...new Set(keys.filter((k) => typeof k === 'string' && idOk(k)))]
      : [],
  }
  rememberAwards(s)
  return s
}
export function unpack(raw: string): Save {
  if (raw.length > maxSize) throw Error('文件超出存档大小限制')
  const data = JSON.parse(raw)
  if (!object(data)) throw Error('无法识别存档')
  if (
    Object.keys(version).some((k) => k in data) &&
    Object.entries(version).some(([k, v]) => data[k] !== v)
  )
    throw new Incompatible('存档版本不兼容，请使用对应版本打开')
  const { study, ...rest } = data
  if (study !== undefined && (!object(study) || !object(study.records) || !object(study.best)))
    throw Error('学习记录不完整')
  const p = rest.progress ?? rest.game?.progress
  const removed: unknown[] = []
  if (object(p?.cards)) {
    for (const [key, card] of Object.entries(p.cards)) {
      if (
        shelf.includes(key as Id) &&
        safe(
          () =>
            !!decode(
              JSON.stringify({
                game: start({ coins: 0, shifts: 0, cards: { [key]: card } }),
                muted: false,
              }),
            ),
        )
      )
        continue
      removed.push({ key: 'cards.' + key, value: card })
      delete p.cards[key]
    }
  }
  const save = decode(JSON.stringify(rest))
  if (study) save.study = repair(study, !('schema' in data))
  if (removed.length) ((save.study ??= fresh()).archived ??= []).push(...removed)
  return save
}
export function pack(save: Save) {
  if (save.study) rememberAwards(save.study)
  const raw = JSON.stringify({ ...version, game: save.game, muted: save.muted, study: save.study })
  if (raw.length > maxSize) throw Error('存档太大')
  return raw
}
interface Storage {
  get: (k: string) => string | null
  set: (k: string, v: string) => void
}
export function vault(store: Storage, suffix = '') {
  const key = 'nihongo-town:v2' + suffix,
    legacy = 'nihongo-town:v1' + suffix,
    previous = key + ':previous',
    undo = key + ':undo'
  let seen: string | null = null,
    blocked = true,
    status = '',
    damaged: string | undefined
  function set(k: string, v: string) {
    store.set(k, v)
    if (store.get(k) !== v) throw Error('写入校验失败')
  }
  function commit(raw: string, restore = false) {
    if (blocked || store.get(key) !== seen) throw Error('存档已变化或受保护，请重新打开游戏')
    if (raw === seen) return
    if (seen && damaged === undefined) set(restore ? undo : previous, seen)
    set(key, raw)
    seen = raw
  }
  function read(): Save {
    blocked = true
    damaged = undefined
    seen = store.get(key)
    const raw = seen ?? store.get(legacy)
    let save: Save
    try {
      save = raw === null ? { game: start(), muted: false } : unpack(raw)
    } catch (e) {
      if (raw !== null && raw.length <= maxSize && !(e instanceof Incompatible)) damaged = raw
      throw e
    }
    blocked = false
    if (raw !== null && seen === null) {
      if (write(save)) status = '已升级存档，原版进度已保留'
    }
    return save
  }
  function write(save: Save) {
    try {
      commit(pack(save))
      status = ''
      return true
    } catch {
      status = blocked ? '原档受保护，本次练习不会写入' : '保存失败，请导出备份后重新打开游戏'
      return false
    }
  }
  return {
    read,
    write,
    notice: () => status,
    protected: () => blocked,
    snapshot: (slot: 'previous' | 'undo' | 'legacy' | 'original') =>
      store.get(
        slot === 'previous' ? previous : slot === 'undo' ? undo : slot === 'legacy' ? legacy : key,
      ) ?? (slot === 'original' ? store.get(legacy) : null),
    restore: (raw: string, current: Save) => {
      const replacement = pack(unpack(raw))
      if (blocked) {
        // 仅经明确确认后恢复损坏的档案。未知版本绝不改写。
        const original = store.get(key) ?? store.get(legacy)
        if (damaged === undefined || original !== damaged || seen !== store.get(key))
          throw Error('原档受保护，请使用对应版本打开')
        set(key + ':damaged', original)
        blocked = false
        try {
          commit(replacement, true)
          damaged = undefined
        } catch (e) {
          blocked = true
          throw e
        }
      } else {
        if (!write(current)) throw Error(status)
        commit(replacement, true)
      }
    },
  }
}
