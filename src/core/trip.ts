import { phrase, words, type Id } from './words.ts'
import { byItem } from './course.ts'

// 改换角色，使用学过的词完成新的组合。三步共享同一张购物清单。
const goods: Id[] = ['rice', 'apple', 'tea', 'water']
export interface Trip {
  product: Id
  qty: number
  bag: boolean
  card: boolean
  answers: number[]
  help: boolean
  order: number[]
}
export interface Trips {
  current?: Trip
  firstDay?: number
  firstOrder?: string
  confirmed?: boolean
}
export const orderKey = (t: Trip) => t.product + '-' + t.qty
export function newTrip(previous?: string, random = Math.random, first?: string): Trip {
  const pool = goods
    .flatMap((product) => [1, 2, 3].map((qty) => ({ product, qty })))
    .filter((o) => o.product + '-' + o.qty !== previous && o.product + '-' + o.qty !== first)
  return {
    ...pool[Math.floor(random() * pool.length)],
    bag: random() < 0.5,
    card: random() < 0.5,
    answers: [],
    help: false,
    order: [0, 1, 2].map(() => Math.floor(random() * 6)),
  }
}
export const validTrips = (r: Trips) => {
  const t = r.current
  return (
    (r.firstDay === undefined ||
      (Number.isSafeInteger(r.firstDay) && typeof r.firstOrder === 'string')) &&
    (r.confirmed === undefined || typeof r.confirmed === 'boolean') &&
    (!t ||
      (goods.includes(t.product) &&
        [1, 2, 3].includes(t.qty) &&
        typeof t.bag === 'boolean' &&
        typeof t.card === 'boolean' &&
        typeof t.help === 'boolean' &&
        Array.isArray(t.order) &&
        t.order.length === 3 &&
        t.order.every((n) => Number.isInteger(n) && n >= 0 && n < 6) &&
        Array.isArray(t.answers) &&
        t.answers.length <= 3 &&
        t.answers.every((n) => [0, 1, 2].includes(n))))
  )
}
export function turns(t: Trip) {
  const { product, qty, bag, card } = t
  const other = goods[goods.indexOf(product) ^ 1]
  const order = phrase(product, qty)
  const first = byItem.get('pay-0')!
  const questions = [
    {
      cue: 'いらっしゃいませ。',
      meaning: '欢迎光临。先向店员点单。',
      voice: 'welcome.mp3',
      model: order.clip,
      options: [order.jpLine, phrase(product, (qty % 3) + 1).jpLine, phrase(other, qty).jpLine],
      tip:
        words[product].kana +
        ' 是' +
        words[product].zh +
        '，' +
        order.count +
        ' 读 ' +
        order.reading +
        '。',
    },
    {
      cue: first.jp,
      meaning: first.zh,
      voice: first.clip,
      model: bag ? 'yes.mp3' : 'no.mp3',
      options: [
        bag ? 'はい、お願いします。' : 'いいえ、いりません。',
        bag ? 'いいえ、いりません。' : 'はい、お願いします。',
        'レシートはいりません。',
      ],
      tip: '「袋」是袋子。はい 表示同意，いりません 表示不需要，レシート 指小票。',
    },
    {
      cue: 'お支払いは？',
      meaning: '您怎么付款？',
      voice: 'payment.mp3',
      model: card ? 'pay-3.mp3' : 'cash.mp3',
      options: [
        card ? 'カードでお願いします。' : '現金でお願いします。',
        card ? '現金でお願いします。' : 'カードでお願いします。',
        'いくらですか。',
      ],
      tip: '「現金」是现金，「カード」是卡。「いくらですか」在问价格。',
    },
  ]
  const permutations = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ]
  return questions.map((q, i) => ({ ...q, choices: permutations[t.order[i]] }))
}
export function submitTrip(r: Trips, choice: number, day: number) {
  const t = r.current
  if (!t || t.answers.length === 3 || ![0, 1, 2].includes(choice)) return
  t.answers.push(choice)
  if (t.answers.length === 3 && !t.help && t.answers.every((n) => n === 0)) {
    if (r.firstDay === undefined) {
      r.firstDay = day
      r.firstOrder = orderKey(t)
    } else if (day > r.firstDay && orderKey(t) !== r.firstOrder) r.confirmed = true
  }
}
export const dialogue = [
  ['welcome', 'いらっしゃいませ。'],
  ['yes', 'はい、お願いします。'],
  ['no', 'いいえ、いりません。'],
  ['payment', 'おしはらいは？'],
  ['cash', 'げんきんでおねがいします。'],
].map(([name, spoken]) => ({ clip: name + '.mp3', spoken }))
