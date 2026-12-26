import { lessons } from './course.ts'

// 两种字形共享同一条录音，按课程编号取行。
export const rows = lessons
  .filter((l) => /^hira\d+$/.test(l.id))
  .map((l) => ({
    beat: l.id === 'hira0' ? 0.265 : 0.264,
    offset: l.id === 'hira0' ? 0.007 : 0.065,
    clip: 'row-' + l.id.slice(4) + '.mp3',
    spoken: l.items.map((i) => i.spoken).join(''),
  }))
export function readingFor(id: string) {
  const match = /^(?:hira|kata)(\d+)$/.exec(id)
  return match ? rows[Number(match[1])] : undefined
}

// 使用音频的实际播放位置，慢听、缓冲和切回页面时不会与声音错位。
export function letterAt(row: (typeof rows)[number], seconds: number) {
  return Math.max(0, Math.min(row.spoken.length - 1, Math.floor((seconds - row.offset) / row.beat)))
}
