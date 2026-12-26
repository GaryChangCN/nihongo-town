import { readdirSync } from 'node:fs'
import { lessons } from '../src/core/course.ts'
import { mainLessons } from '../src/core/journey.ts'
const extra = new Set(
  lessons.filter((l) => !mainLessons.includes(l)).flatMap((l) => l.items.map((x) => x.clip)),
)
export const voices = readdirSync('public/voice')
  .filter((f) => f.endsWith('.mp3') && !extra.has(f))
  .sort()
if (voices.length !== 795) throw Error('首发语音表变化，请核对使用范围和署名')
