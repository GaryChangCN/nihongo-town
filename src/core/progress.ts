import type { Id } from './words.ts'

export interface RecordCard {
  level: number
  misses: number
  seen: number
  due: boolean
}
export interface Progress {
  stamps?: Id[]
  shifts: number
  coins: number
  cards: Partial<Record<Id, RecordCard>>
}

export function reviewOrder(shelf: readonly Id[], progress: Progress, random: () => number) {
  const cards = progress.cards
  const order = shelf.map((id) => ({ id, tie: random() }))
  // 先复习，再选接触少的商品。
  order.sort((a, b) => {
    const x = cards[a.id],
      y = cards[b.id]
    return (
      Number(!!y?.due) - Number(!!x?.due) ||
      (x?.seen ?? 0) - (y?.seen ?? 0) ||
      (x?.level ?? 0) - (y?.level ?? 0) ||
      a.tie - b.tie
    )
  })
  const ids = order.map((o) => o.id)
  return ids
}

// 同一个题目只记一次 miss，之后的修正只增加接触次数，不清除复习标记。
export function recordAttempt(
  p: Progress,
  id: Id,
  result: 'miss' | 'correct' | 'corrected' | 'assisted',
): Progress {
  const card = p.cards[id] ?? { level: 0, seen: 0, misses: 0, due: false }
  const miss = result === 'miss'
  const correct = result === 'correct'
  const updated = {
    seen: card.seen + Number(!miss),
    level: Math.max(0, Math.min(3, card.level + Number(correct) - Number(miss))),
    misses: card.misses + Number(miss),
    due: !correct,
  }
  return { ...p, cards: { ...p.cards, [id]: updated } }
}
