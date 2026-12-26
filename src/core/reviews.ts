import { practiceTalks } from './friends.ts'
import { pendingGames } from './play.ts'
import { dueStops } from './passport.ts'
import { today, type Study } from './study.ts'

export function reviewSummary(s: Study, items: number) {
  const groups = [
    [items, ' 道词句题'],
    [practiceTalks(s, today()).length, ' 段对话'],
    [pendingGames(s).length, ' 场游戏'],
    [dueStops(s, today()).length, ' 站复测'],
  ] as const
  return groups
    .filter(([n]) => n > 0)
    .map(([n, label]) => n + label)
    .join(' · ')
}
